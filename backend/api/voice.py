


from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.session import get_db
from models.agent import Agent
from agents.voiceagent import prepare_voice_agent
from service.openai_realtime import create_client_secret

router = APIRouter(prefix="/voice", tags=["Voice"])


@router.post("/session")
async def create_session(
    agent_id: UUID,
    db: Session = Depends(get_db)
):
    # 1. Find the selected agent in PostgreSQL
    agent = db.query(Agent).filter(
        Agent.id == agent_id
    ).first()

    if agent is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found"
        )

    # 2. Prepare the voice agent configuration
    try:
        session_config = prepare_voice_agent(agent)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc)
        )

    # 3. Request a temporary OpenAI client secret
    try:
        result = await create_client_secret(session_config)

    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc)
        )

    # 4. Return the temporary secret to the frontend
    return {
        "client_secret": result["value"],
        "expires_at": result["expires_at"]
    }
