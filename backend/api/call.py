"""
Calls and transcripts (Phase 4).

Flow for a browser voice call:
  1. POST /calls/start            -> creates the call row
  2. POST /calls/{id}/transcripts -> one row per thing the caller or agent said
  3. POST /calls/{id}/recording   -> the whole call's audio, stored in Supabase Storage
  4. POST /calls/{id}/end         -> sets end time, duration and analytics
"""

import logging
from datetime import datetime, timezone
from typing import Literal, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from database.session import get_db
from models.agent import Agent
from models.call import Call
from models.call_analytics import CallAnalytics
from models.call_summary import CallSummary
from models.recordings import Recording
from models.transcript import Transcript
from service.voicecallstorage_service import signed_recording_url, upload_recording

logger = logging.getLogger(__name__)

# Audio types the browser recorder produces, and the file extension for each
RECORDING_FORMATS = {"audio/webm": "webm", "audio/mp4": "m4a", "audio/ogg": "ogg"}
MAX_RECORDING_BYTES = 50 * 1024 * 1024  # about 3 hours of voice audio

router = APIRouter(prefix="/calls", tags=["Calls"])


# ---------- Request bodies ----------

class CallStart(BaseModel):
    agent_id: UUID
    direction: Literal["inbound", "outbound"] = "inbound"
    caller_number: Optional[str] = None


class TranscriptCreate(BaseModel):
    speaker: Literal["user", "agent"]
    message: str


class CallEnd(BaseModel):
    status: Literal["completed", "failed"] = "completed"


# ---------- Helpers ----------

def _call_row(call: Call, agent_name: Optional[str], message_count: int) -> dict:
    return {
        "id": call.id,
        "tenant_id": call.tenant_id,
        "agent_id": call.agent_id,
        "agent_name": agent_name,
        "direction": call.direction,
        "caller_number": call.caller_number,
        "status": call.status,
        "started_at": call.started_at,
        "ended_at": call.ended_at,
        "duration_seconds": call.duration_seconds,
        "message_count": message_count,
        "created_at": call.created_at,
    }


def _get_call(db: Session, call_id: UUID) -> Call:
    call = db.get(Call, call_id)
    if call is None:
        raise HTTPException(status_code=404, detail="Call not found")
    return call


# ---------- Routes ----------

@router.get("/")
def list_calls(tenant_id: UUID, limit: int = 200, db: Session = Depends(get_db)):
    """Newest calls first, with the agent name and number of transcript lines."""
    message_counts = (
        db.query(Transcript.call_id, func.count(Transcript.id).label("n"))
        .group_by(Transcript.call_id)
        .subquery()
    )
    rows = (
        db.query(Call, Agent.name, func.coalesce(message_counts.c.n, 0))
        .join(Agent, Agent.id == Call.agent_id)
        .outerjoin(message_counts, message_counts.c.call_id == Call.id)
        .filter(Call.tenant_id == tenant_id)
        .order_by(Call.created_at.desc())
        .limit(min(limit, 1000))
        .all()
    )
    return [_call_row(call, agent_name, count) for call, agent_name, count in rows]


@router.get("/{call_id}")
def get_call(call_id: UUID, db: Session = Depends(get_db)):
    """One call with its full transcript, summary, analytics and recording."""
    call = _get_call(db, call_id)
    agent = db.get(Agent, call.agent_id)
    transcripts = (
        db.query(Transcript)
        .filter(Transcript.call_id == call_id)
        .order_by(Transcript.sequence_number)
        .all()
    )
    summary = db.query(CallSummary).filter(CallSummary.call_id == call_id).first()
    analytics = db.query(CallAnalytics).filter(CallAnalytics.call_id == call_id).first()
    recording = db.query(Recording).filter(Recording.call_id == call_id).first()

    return {
        **_call_row(call, agent.name if agent else None, len(transcripts)),
        "transcripts": [
            {
                "id": line.id,
                "speaker": line.speaker,
                "message": line.message,
                "sequence_number": line.sequence_number,
                "created_at": line.created_at,
            }
            for line in transcripts
        ],
        "summary": None if summary is None else {
            "summary": summary.summary,
            "outcome": summary.outcome,
            "sentiment": summary.sentiment,
        },
        "analytics": None if analytics is None else {
            "total_messages": analytics.total_messages,
            "user_messages": analytics.user_messages,
            "agent_messages": analytics.agent_messages,
            "average_response_time": analytics.average_response_time,
            "success": analytics.success,
        },
        "recording": _recording_row(recording),
    }


def _recording_row(recording: Optional[Recording]) -> Optional[dict]:
    """The database keeps the storage path; the browser gets a temporary link."""
    if recording is None:
        return None
    link = signed_recording_url(recording.recording_url)
    if link is None:
        logger.warning("Could not create a playback link for recording %s", recording.id)
        return None
    return {
        "recording_url": link,
        "duration_seconds": recording.duration_seconds,
        "format": recording.format,
        "status": recording.status,
    }


@router.post("/{call_id}/recording", status_code=status.HTTP_201_CREATED)
async def save_recording(
    call_id: UUID,
    request: Request,
    duration_seconds: Optional[int] = None,
    db: Session = Depends(get_db),
):
    """The browser uploads the whole call's audio (both voices) when the call ends."""
    call = _get_call(db, call_id)

    content_type = (request.headers.get("content-type") or "").split(";")[0].strip()
    extension = RECORDING_FORMATS.get(content_type)
    if extension is None:
        raise HTTPException(status_code=415, detail="Recording must be webm, mp4 or ogg audio")

    audio = await request.body()
    if not audio:
        raise HTTPException(status_code=400, detail="Recording is empty")
    if len(audio) > MAX_RECORDING_BYTES:
        raise HTTPException(status_code=413, detail="Recording is too large")

    # One folder per business, one file per call
    path = f"{call.tenant_id}/{call.id}.{extension}"
    try:
        await upload_recording(path, audio, content_type)
    except RuntimeError as exc:
        logger.exception("Failed to upload recording")
        raise HTTPException(status_code=502, detail=str(exc))

    recording = db.query(Recording).filter(Recording.call_id == call.id).first()
    if recording is None:
        recording = Recording(call_id=call.id, recording_url=path)
        db.add(recording)
    recording.recording_url = path
    recording.format = extension
    recording.file_size = len(audio)
    recording.duration_seconds = duration_seconds
    recording.status = "available"
    db.commit()
    return {"id": recording.id, "format": extension, "file_size": len(audio)}


@router.post("/start", status_code=status.HTTP_201_CREATED)
def start_call(body: CallStart, db: Session = Depends(get_db)):
    agent = db.get(Agent, body.agent_id)
    if agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")

    call = Call(
        tenant_id=agent.tenant_id,
        agent_id=agent.id,
        direction=body.direction,
        caller_number=body.caller_number,
        status="in_progress",
        started_at=datetime.now(timezone.utc),
    )
    db.add(call)
    db.commit()
    db.refresh(call)
    return _call_row(call, agent.name, 0)


@router.post("/{call_id}/transcripts", status_code=status.HTTP_201_CREATED)
def add_transcript(call_id: UUID, body: TranscriptCreate, db: Session = Depends(get_db)):
    call = _get_call(db, call_id)
    text = body.message.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Message is empty")

    last = (
        db.query(func.max(Transcript.sequence_number))
        .filter(Transcript.call_id == call.id)
        .scalar()
    )
    started = call.started_at or datetime.now(timezone.utc)
    line = Transcript(
        call_id=call.id,
        speaker=body.speaker,
        message=text,
        sequence_number=(last or 0) + 1,
        start_time=(datetime.now(timezone.utc) - started).total_seconds(),
    )
    db.add(line)
    db.commit()
    return {"id": line.id, "sequence_number": line.sequence_number}


@router.post("/{call_id}/end")
def end_call(call_id: UUID, body: CallEnd, db: Session = Depends(get_db)):
    call = _get_call(db, call_id)
    if call.ended_at is not None:
        return {"id": call.id, "status": call.status, "duration_seconds": call.duration_seconds}

    now = datetime.now(timezone.utc)
    call.ended_at = now
    call.status = body.status
    if call.started_at is not None:
        call.duration_seconds = int((now - call.started_at).total_seconds())

    # Simple analytics from the saved transcript
    lines = db.query(Transcript.speaker).filter(Transcript.call_id == call.id).all()
    user_messages = sum(1 for (speaker,) in lines if speaker == "user")
    agent_messages = sum(1 for (speaker,) in lines if speaker == "agent")
    analytics = db.query(CallAnalytics).filter(CallAnalytics.call_id == call.id).first()
    if analytics is None:
        analytics = CallAnalytics(call_id=call.id)
        db.add(analytics)
    analytics.total_messages = len(lines)
    analytics.user_messages = user_messages
    analytics.agent_messages = agent_messages
    analytics.success = body.status == "completed" and agent_messages > 0

    try:
        db.commit()
    except Exception:
        db.rollback()
        logger.exception("Failed to end call")
        raise HTTPException(status_code=500, detail="Failed to end call")

    return {"id": call.id, "status": call.status, "duration_seconds": call.duration_seconds}
