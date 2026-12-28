from models.agent import Agent


# The only voice model MindSpeak AI uses: OpenAI GPT-Live (full duplex).
GPT_LIVE_MODEL = "gpt-live-1.2"

# Voices GPT-Live accepts (API names from OpenAI's GPT-Live docs).
GPT_LIVE_VOICES = {
    "marin", "quartz", "ripple", "vesper", "willow", "stone", "gleam",
    "meridian", "bossa", "tempo", "beacon", "delta", "cinder", "pearl",
    "halo", "yomna", "nader", "aabha", "calandria", "compas", "hornero",
    "luciernaga", "destello", "senda", "lino", "nuri", "juni", "flitz",
    "brise", "sillage", "nira", "harema", "shida", "noeul", "sandeul",
    "bailin", "tanyang", "yaz", "orkun",
}
DEFAULT_VOICE = "marin"

# Sent as the first message so the agent speaks first instead of waiting.
# What it actually says comes from the agent's own instructions.
OPENING_MESSAGE = (
    "The call has just connected. Speak first: greet the person, introduce "
    "yourself as described in your instructions, then pause and listen."
)


def prepare_voice_agent(agent: Agent) -> dict:
    """
    Build the GPT-Live session settings from the saved agent.
    """

    if agent.agent_type != "voice":
        raise ValueError("Selected agent is not a voice agent")

    if not agent.model.startswith("gpt-live"):
        raise ValueError(
            f"This agent is saved with the old model '{agent.model}'. "
            f"Open it, choose {GPT_LIVE_MODEL} and save it again."
        )

    voice = agent.voice if agent.voice in GPT_LIVE_VOICES else DEFAULT_VOICE

    return {
        "model": agent.model,
        "instructions": agent.system_prompt,
        "audio": {
            "output": {
                "voice": voice
            }
        },
        # GPT-Live sends transcripts of both sides by itself,
        # so no transcription settings are needed here.
        "input": [
            {
                "type": "message",
                "role": "developer",
                "content": [
                    {"type": "input_text", "text": OPENING_MESSAGE}
                ]
            }
        ]
    }
