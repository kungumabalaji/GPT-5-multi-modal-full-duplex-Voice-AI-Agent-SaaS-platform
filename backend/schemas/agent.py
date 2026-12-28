from datetime import datetime
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


AgentType = Literal["voice", "text_chat", "text_to_sql"]
AgentStatus = Literal["draft", "published", "archived"]


class AgentCreate(BaseModel):
    name: str
    description: Optional[str] = None
    agent_type: AgentType
    model: str
    voice: Optional[str] = None
    system_prompt: str
    language: str = "en-GB"
    temperature: float = Field(default=0.7, ge=0, le=1)


class AgentUpdate(BaseModel):
    """Every field is optional: only the fields sent are changed."""
    name: Optional[str] = None
    description: Optional[str] = None
    agent_type: Optional[AgentType] = None
    model: Optional[str] = None
    voice: Optional[str] = None
    system_prompt: Optional[str] = None
    language: Optional[str] = None
    temperature: Optional[float] = Field(default=None, ge=0, le=1)
    status: Optional[AgentStatus] = None


class AgentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    tenant_id: UUID
    name: str
    description: Optional[str]
    agent_type: str
    model: str
    voice: Optional[str]
    system_prompt: str
    language: str
    temperature: float
    status: str
    version: int
    created_at: datetime
    updated_at: datetime
