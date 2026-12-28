from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.session import get_db
from models.agent import Agent
from agents.voiceagent import prepare_voice_agent
from service.openai_live import create_live_session

router = APIRouter(prefix="/voice", tags=["Voice"])


class VoiceSessionRequest(BaseModel):
    agent_id: UUID
    # The browser's WebRTC connection offer
    sdp: str = Field(min_length=1)


@router.post("/session")
async def create_session(
    body: VoiceSessionRequest,
    db: Session = Depends(get_db)
):
    # 1. Find the selected agent in PostgreSQL
    agent = db.query(Agent).filter(
        Agent.id == body.agent_id
    ).first()

    if agent is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found"
        )

    # 2. Build the GPT-Live session settings
    try:
        session_config = prepare_voice_agent(agent)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        )

    # 3. Send the browser's offer to OpenAI GPT-Live
    try:
        result = await create_live_session(session_config, body.sdp)

    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc)
        )

    # 4. Give OpenAI's answer back to the browser
    return {
        "sdp": result["sdp"],
        "session_id": result["session_id"]
    }
