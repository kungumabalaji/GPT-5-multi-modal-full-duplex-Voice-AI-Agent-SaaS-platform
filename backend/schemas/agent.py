from pydantic import BaseModel, Field
from typing import Optional


class AgentCreate(BaseModel):
    name: str
    description: Optional[str] = None
    agent_type: str
    model: str
    voice: Optional[str] = None
    system_prompt: str
    language: str = "en-GB"
    temperature: float = Field(default=0.7, ge=0, le=1)


class AgentResponse(BaseModel):
    id: str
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

    class Config:
        from_attributes = True