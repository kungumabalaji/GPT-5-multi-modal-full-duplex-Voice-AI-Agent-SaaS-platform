from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.session import get_db
from models.agent import Agent
from schemas.agent import AgentCreate, AgentResponse

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.post(
    "/",
    response_model=AgentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_agent(
    agent_data: AgentCreate,
    tenant_id: UUID,
    created_by: UUID,
    db: Session = Depends(get_db)
):
    new_agent = Agent(
        tenant_id=tenant_id,
        created_by=created_by,
        name=agent_data.name,
        description=agent_data.description,
        agent_type=agent_data.agent_type,
        model=agent_data.model,
        voice=agent_data.voice,
        system_prompt=agent_data.system_prompt,
        language=agent_data.language,
        temperature=agent_data.temperature,
        status="draft",
        version=1,
    )

    try:
        db.add(new_agent)
        db.commit()
        db.refresh(new_agent)
        return new_agent

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to create agent"
        )