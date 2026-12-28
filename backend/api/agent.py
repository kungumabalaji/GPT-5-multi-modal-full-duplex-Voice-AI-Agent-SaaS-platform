import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.session import get_db
from models.agent import Agent
from schemas.agent import AgentCreate, AgentResponse, AgentUpdate

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/agents", tags=["Agents"])


@router.get("/", response_model=list[AgentResponse])
def list_agents(tenant_id: UUID, db: Session = Depends(get_db)):
    """List every agent that belongs to one tenant (business)."""
    return (
        db.query(Agent)
        .filter(Agent.tenant_id == tenant_id)
        .order_by(Agent.created_at.desc())
        .all()
    )


@router.get("/{agent_id}", response_model=AgentResponse)
def get_agent(agent_id: UUID, db: Session = Depends(get_db)):
    agent = db.get(Agent, agent_id)
    if agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")
    return agent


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

    except Exception as exc:
        db.rollback()
        logger.exception("Failed to create agent")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to create agent: {exc.__class__.__name__}"
        )


@router.put("/{agent_id}", response_model=AgentResponse)
def update_agent(
    agent_id: UUID,
    changes: AgentUpdate,
    db: Session = Depends(get_db)
):
    agent = db.get(Agent, agent_id)
    if agent is None:
        raise HTTPException(status_code=404, detail="Agent not found")

    updates = changes.model_dump(exclude_unset=True)

    # Editing a published agent starts a new draft version
    content_changed = any(
        field != "status" and getattr(agent, field) != value
        for field, value in updates.items()
    )
    if content_changed and agent.status == "published":
        agent.version += 1
        if "status" not in updates:
            updates["status"] = "draft"

    for field, value in updates.items():
        setattr(agent, field, value)

    try:
        db.commit()
        db.refresh(agent)
        return agent
    except Exception as exc:
        db.rollback()
        logger.exception("Failed to update agent")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to update agent: {exc.__class__.__name__}"
        )
