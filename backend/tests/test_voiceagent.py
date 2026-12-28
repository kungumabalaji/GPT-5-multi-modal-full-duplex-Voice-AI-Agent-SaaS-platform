from agents.voiceagent import prepare_voice_agent
from models.agent import Agent


def make_agent(model="gpt-live-1.2", voice="marin"):
    # A fake agent in memory: nothing is saved to the database
    return Agent(
        agent_type="voice",
        model=model,
        voice=voice,
        system_prompt="You are a sales agent for Maara AI.",
    )


def test_uses_gpt_live_model():
    settings = prepare_voice_agent(make_agent())
    assert settings["model"] == "gpt-live-1.2"


def test_sends_the_agent_instructions():
    settings = prepare_voice_agent(make_agent())
    # TODO: check that settings["instructions"] is the system_prompt above