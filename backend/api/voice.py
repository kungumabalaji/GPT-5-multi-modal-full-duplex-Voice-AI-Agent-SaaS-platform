import os, httpx
from fastapi import APIRouter
router = APIRouter(prefix="/voice")

@router.post("/session")
async def create_session(agent_id: str):
    # load the agent from the DB (prompt, voice, temperature, tools)
    cfg = {"session": {
        "type": "realtime",
        "model": "gpt-realtime",
        "instructions": "You are a helpful agent...",  # agent.system_prompt
        "audio": {
          "input": {"turn_detection": {"type": "semantic_vad",
                     "interrupt_response": True, "create_response": True},
                    "transcription": {"model": "gpt-4o-transcribe"}},
          "output": {"voice": "marin"}},
        "tools": []}}
    async with httpx.AsyncClient() as c:
        r = await c.post("https://api.openai.com/v1/realtime/client_secrets",
            headers={"Authorization": f"Bearer {os.environ['OPENAI_API_KEY']}"},
            json=cfg)
    r.raise_for_status()
    return {"client_secret": r.json()["value"]}