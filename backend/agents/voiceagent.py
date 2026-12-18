from models.agent import Agent


def prepare_voice_agent(agent: Agent) -> dict:
    """
    Prepare voice configuration using the saved agent details.
    """

    if agent.agent_type != "voice":
        raise ValueError("Selected agent is not a voice agent")

    return {
        "type": "realtime",
        "model": agent.model,
        "instructions": agent.system_prompt,
        "audio": {
            "output": {
                "voice": agent.voice or "marin"
            }
        }
    }