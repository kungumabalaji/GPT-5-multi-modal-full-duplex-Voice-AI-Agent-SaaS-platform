import { useCallback, useEffect, useRef, useState } from "react";
import { api, API_BASE_URL } from "./api";

export type VoicePhase = "idle" | "connecting" | "connected" | "ending" | "error";
export type LiveLine = { speaker: "user" | "agent"; message: string };

// GPT-Live sends transcripts in small pieces and never says "this line is finished".
// A line is saved when the other person starts talking, when the call ends,
// or after this much quiet from the current speaker.
const LINE_PAUSE_MS = 2000;
// How long to wait for GPT-Live to confirm the call is closed before hanging up anyway
const CLOSE_TIMEOUT_MS = 3000;

// The first audio type this browser can record (Chrome/Edge/Firefox: webm, Safari: mp4)
function pickRecordingType(): string | undefined {
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(
    (type) => MediaRecorder.isTypeSupported(type),
  );
}

type ActiveRecording = {
  recorder: MediaRecorder;
  context: AudioContext;
  chunks: Blob[];
  startedAt: number;
};

function getAnswerSdp(body: unknown): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "sdp" in body &&
    typeof body.sdp === "string" &&
    body.sdp
  ) {
    return body.sdp;
  }
  throw new Error("The server did not return a connection answer.");
}

function responseErrorMessage(body: unknown): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "detail" in body &&
    typeof body.detail === "string"
  ) {
    return body.detail;
  }
  return "The server could not start your voice session.";
}

/**
 * Live voice call with an agent, using OpenAI GPT-Live (full duplex).
 * Each call is saved in the database: the call itself, every line of the
 * transcript, and the end time. `onCallEnded` runs after the call is closed.
 */
export function useVoiceSession(onCallEnded?: () => void) {
  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [error, setError] = useState("");
  const [lines, setLines] = useState<LiveLine[]>([]);
  // The line that is still being spoken (not saved yet)
  const [partialLine, setPartialLine] = useState<LiveLine | null>(null);
  const connectionRef = useRef<RTCPeerConnection | null>(null);
  const eventsRef = useRef<RTCDataChannel | null>(null);
  const microphoneRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const attemptRef = useRef(0);
  const callIdRef = useRef<string | null>(null);
  // Transcript lines are saved one after another, so their order is kept
  const saveQueueRef = useRef<Promise<unknown>>(Promise.resolve());
  // Pieces of the current line, joined together until the line is finished
  const bufferRef = useRef<LiveLine | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  // Called when GPT-Live confirms the session is closed
  const closedRef = useRef<(() => void) | null>(null);
  // Records both voices (microphone + agent) into one audio file
  const recordingRef = useRef<ActiveRecording | null>(null);
  const onCallEndedRef = useRef(onCallEnded);
  onCallEndedRef.current = onCallEnded;

  const finishCall = useCallback((status: "completed" | "failed", keepalive = false) => {
    const callId = callIdRef.current;
    callIdRef.current = null;
    if (!callId) return;
    if (keepalive) {
      // The page is closing: send the end request without waiting
      void api.endCall(callId, status, true).catch(() => undefined);
      return;
    }
    void saveQueueRef.current
      .then(() => api.endCall(callId, status))
      .catch(() => undefined)
      .finally(() => onCallEndedRef.current?.());
  }, []);

  const stopConnection = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    eventsRef.current = null;
    closedRef.current = null;
    connectionRef.current?.close();
    connectionRef.current = null;
    microphoneRef.current?.getTracks().forEach((track) => track.stop());
    microphoneRef.current = null;
    if (audioRef.current) {
      audioRef.current.srcObject = null;
    }
  }, []);

  const saveLine = useCallback((speaker: LiveLine["speaker"], message: string) => {
    const text = message.trim();
    const callId = callIdRef.current;
    if (!text || !callId) return;
    setLines((current) => [...current, { speaker, message: text }]);
    saveQueueRef.current = saveQueueRef.current
      .then(() => api.addTranscript(callId, speaker, text))
      .catch(() => undefined);
  }, []);

  // Save the line that is being built, if there is one
  const finishLine = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    const line = bufferRef.current;
    bufferRef.current = null;
    setPartialLine(null);
    if (line) saveLine(line.speaker, line.message);
  }, [saveLine]);

  // Add one small transcript piece to the current line
  const addPiece = useCallback((speaker: LiveLine["speaker"], piece: string) => {
    if (!piece) return;
    // The other person started talking: the previous line is finished
    if (bufferRef.current && bufferRef.current.speaker !== speaker) {
      finishLine();
    }
    const line = bufferRef.current ?? { speaker, message: "" };
    line.message += piece;
    bufferRef.current = line;
    setPartialLine({ ...line });

    // If this speaker goes quiet, finish the line so it shows up and is saved
    if (pauseTimerRef.current !== null) window.clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = window.setTimeout(finishLine, LINE_PAUSE_MS);
  }, [finishLine]);

  // Mix the caller's microphone and the agent's voice, and start recording the mix
  const startRecording = useCallback((microphone: MediaStream, agentAudio: MediaStream) => {
    if (recordingRef.current || typeof MediaRecorder === "undefined") return;
    try {
      const context = new AudioContext();
      const mix = context.createMediaStreamDestination();
      context.createMediaStreamSource(microphone).connect(mix);
      context.createMediaStreamSource(agentAudio).connect(mix);
      const mimeType = pickRecordingType();
      const recorder = new MediaRecorder(mix.stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.start(1000); // hand over audio every second, so little is lost if something breaks
      recordingRef.current = { recorder, context, chunks, startedAt: Date.now() };
    } catch {
      // Recording is extra: the call carries on without it
    }
  }, []);

  // Stop recording. Resolves with the finished audio file, or null if there is none.
  const stopRecording = useCallback((): Promise<{ audio: Blob; seconds: number } | null> => {
    const current = recordingRef.current;
    recordingRef.current = null;
    if (!current) return Promise.resolve(null);
    const { recorder, context, chunks, startedAt } = current;
    const seconds = (Date.now() - startedAt) / 1000;
    return new Promise((resolve) => {
      const finish = () => {
        void context.close().catch(() => undefined);
        const type = (recorder.mimeType || "audio/webm").split(";")[0];
        resolve(chunks.length > 0 ? { audio: new Blob(chunks, { type }), seconds } : null);
      };
      if (recorder.state === "inactive") {
        finish();
        return;
      }
      recorder.onstop = finish;
      recorder.stop();
    });
  }, []);

  // Everything that has to happen when a call is over, however it ended
  const endCall = useCallback((status: "completed" | "failed") => {
    attemptRef.current += 1;
    finishLine();
    const callId = callIdRef.current;
    // Stop the recorder before the microphone and connection are closed
    const recording = stopRecording();
    stopConnection();
    if (callId) {
      // Upload after the transcript lines, and before the call is marked as ended
      saveQueueRef.current = saveQueueRef.current
        .then(() => recording)
        .then((result) => result && api.uploadRecording(callId, result.audio, result.seconds))
        .catch((cause) => {
          // Show it in the test panel; the transcript is still saved
          setError(`The call recording was not saved: ${cause instanceof Error ? cause.message : "unknown error"}`);
        });
    }
    finishCall(status);
  }, [finishCall, finishLine, stopConnection, stopRecording]);

  useEffect(() => {
    const onPageClose = () => {
      finishLine();
      finishCall("completed", true);
    };
    window.addEventListener("pagehide", onPageClose);
    return () => {
      window.removeEventListener("pagehide", onPageClose);
      finishLine();
      void stopRecording();
      stopConnection();
      finishCall("completed", true);
    };
  }, [finishCall, finishLine, stopConnection, stopRecording]);

  const stop = useCallback(async () => {
    const events = eventsRef.current;
    if (events?.readyState === "open") {
      // Ask GPT-Live to close, then wait for "session.closed" (or give up after a few seconds)
      setPhase("ending");
      const attempt = attemptRef.current;
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, CLOSE_TIMEOUT_MS);
        closedRef.current = () => {
          window.clearTimeout(timer);
          resolve();
        };
        events.send(JSON.stringify({ type: "session.close" }));
      });
      // A new call was started while we were waiting: leave it alone
      if (attempt !== attemptRef.current) return;
    }
    endCall("completed");
    setError("");
    setPhase("idle");
  }, [endCall]);

  const start = useCallback(async (agentId: string) => {
    const trimmedAgentId = agentId.trim();
    if (!trimmedAgentId) {
      setError("Save this agent before starting a voice test.");
      setPhase("error");
      return;
    }

    const attempt = ++attemptRef.current;
    const controller = new AbortController();
    requestRef.current = controller;
    setError("");
    setLines([]);
    setPartialLine(null);
    bufferRef.current = null;
    setPhase("connecting");

    try {
      // 1. Record the call in the database
      const call = await api.startCall(trimmedAgentId);
      if (attempt !== attemptRef.current) {
        void api.endCall(call.id, "failed").catch(() => undefined);
        return;
      }
      callIdRef.current = call.id;

      // 2. Microphone
      const microphone = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (controller.signal.aborted) {
        microphone.getTracks().forEach((track) => track.stop());
        return;
      }
      microphoneRef.current = microphone;

      // 3. WebRTC connection: send our microphone, play the agent's voice
      const peerConnection = new RTCPeerConnection();
      connectionRef.current = peerConnection;
      microphone.getTracks().forEach((track) => {
        peerConnection.addTrack(track, microphone);
      });

      peerConnection.ontrack = (event) => {
        if (attempt !== attemptRef.current || !audioRef.current) {
          return;
        }
        audioRef.current.srcObject = event.streams[0];
        // The agent's voice has arrived: record it together with the microphone
        startRecording(microphone, event.streams[0]);
        void audioRef.current.play().catch(() => {
          if (attempt === attemptRef.current) {
            setError("Allow audio playback in your browser to hear the agent.");
          }
        });
      };

      peerConnection.onconnectionstatechange = () => {
        if (attempt !== attemptRef.current) {
          return;
        }
        if (peerConnection.connectionState === "connected") {
          setPhase("connected");
        } else if (peerConnection.connectionState === "failed") {
          setError("The voice connection failed. Please try again.");
          setPhase("error");
          endCall("failed");
        }
      };

      // 4. GPT-Live's messages (transcripts, start, end) arrive on this channel.
      //    It must be created before the offer.
      const events = peerConnection.createDataChannel("oai-events");
      eventsRef.current = events;
      events.onmessage = (message) => {
        if (attempt !== attemptRef.current) return;
        let event: { type?: string; delta?: string; error?: { message?: string } };
        try {
          event = JSON.parse(String(message.data));
        } catch {
          return;
        }
        if (event.type === "session.input_transcript.delta") {
          addPiece("user", event.delta ?? "");
        } else if (event.type === "session.output_transcript.delta") {
          addPiece("agent", event.delta ?? "");
        } else if (event.type === "session.closed") {
          if (closedRef.current) {
            // We asked to close (Stop button): stop() finishes the call
            closedRef.current();
          } else {
            // GPT-Live ended the call by itself
            endCall("completed");
            setPhase("idle");
          }
        } else if (event.type === "error") {
          setError(event.error?.message ?? "GPT-Live reported an error.");
        }
      };

      // 5. Send our connection offer to OUR backend. The backend passes it to
      //    GPT-Live with the agent's settings and returns GPT-Live's answer.
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      const sessionResponse = await fetch(`${API_BASE_URL}/voice/session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent_id: trimmedAgentId, sdp: offer.sdp }),
        signal: controller.signal,
      });
      const sessionBody: unknown = await sessionResponse.json().catch(() => null);
      if (!sessionResponse.ok) {
        throw new Error(responseErrorMessage(sessionBody));
      }

      await peerConnection.setRemoteDescription({
        type: "answer",
        sdp: getAnswerSdp(sessionBody),
      });
    } catch (cause) {
      if (controller.signal.aborted || attempt !== attemptRef.current) {
        return;
      }
      endCall("failed");
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong while starting your voice session.",
      );
      setPhase("error");
    }
  }, [addPiece, endCall, startRecording]);

  // Show saved lines plus the line that is still being spoken
  const shownLines = partialLine ? [...lines, partialLine] : lines;

  return { phase, error, lines: shownLines, audioRef, start, stop };
}
