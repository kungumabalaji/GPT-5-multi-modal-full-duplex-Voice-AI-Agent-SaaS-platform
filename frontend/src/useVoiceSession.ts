import { useCallback, useEffect, useRef, useState } from "react";

export type VoicePhase = "idle" | "connecting" | "connected" | "error";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1";

function getClientSecret(body: unknown): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "client_secret" in body &&
    typeof body.client_secret === "string" &&
    body.client_secret
  ) {
    return body.client_secret;
  }
  throw new Error("The server did not return a voice session key.");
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

export function useVoiceSession() {
  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [error, setError] = useState("");
  const connectionRef = useRef<RTCPeerConnection | null>(null);
  const microphoneRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const attemptRef = useRef(0);

  const stopConnection = useCallback(() => {
    requestRef.current?.abort();
    requestRef.current = null;
    connectionRef.current?.close();
    connectionRef.current = null;
    microphoneRef.current?.getTracks().forEach((track) => track.stop());
    microphoneRef.current = null;
    if (audioRef.current) {
      audioRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => stopConnection, [stopConnection]);

  const stop = useCallback(() => {
    attemptRef.current += 1;
    stopConnection();
    setError("");
    setPhase("idle");
  }, [stopConnection]);

  const start = useCallback(async (agentId: string) => {
    const trimmedAgentId = agentId.trim();
    if (!trimmedAgentId) {
      setError("Enter your voice agent ID to continue.");
      setPhase("error");
      return;
    }

    const attempt = ++attemptRef.current;
    const controller = new AbortController();
    requestRef.current = controller;
    setError("");
    setPhase("connecting");

    try {
      const sessionResponse = await fetch(
        `${API_BASE_URL}/voice/session?agent_id=${encodeURIComponent(trimmedAgentId)}`,
        { method: "POST", signal: controller.signal },
      );
      const sessionBody: unknown = await sessionResponse.json();
      if (!sessionResponse.ok) {
        throw new Error(responseErrorMessage(sessionBody));
      }

      const clientSecret = getClientSecret(sessionBody);
      const microphone = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      if (controller.signal.aborted) {
        microphone.getTracks().forEach((track) => track.stop());
        return;
      }
      microphoneRef.current = microphone;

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
          stopConnection();
        }
      };

      peerConnection.createDataChannel("oai-events");
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      const sdpResponse = await fetch("https://api.openai.com/v1/realtime/calls", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${clientSecret}`,
          "Content-Type": "application/sdp",
        },
        body: offer.sdp,
        signal: controller.signal,
      });
      if (!sdpResponse.ok) {
        throw new Error(
          `Could not connect to OpenAI Realtime (HTTP ${sdpResponse.status}).`,
        );
      }

      await peerConnection.setRemoteDescription({
        type: "answer",
        sdp: await sdpResponse.text(),
      });
    } catch (cause) {
      if (controller.signal.aborted || attempt !== attemptRef.current) {
        return;
      }
      stopConnection();
      setError(
        cause instanceof Error
          ? cause.message
          : "Something went wrong while starting your voice session.",
      );
      setPhase("error");
    }
  }, [stopConnection]);

  return { phase, error, audioRef, start, stop };
}
