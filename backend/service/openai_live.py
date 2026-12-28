import os

import httpx


# GPT-Live: our server creates the session with the real API key.
# The browser never receives any OpenAI key.
OPENAI_LIVE_SESSIONS_URL = "https://api.openai.com/v1/live/sessions"


def _openai_error_message(response: httpx.Response) -> str:
    """Pull OpenAI's own error message out of a failed response, if there is one."""
    try:
        error = response.json().get("error")
    except ValueError:
        return ""
    if isinstance(error, dict) and isinstance(error.get("message"), str):
        return error["message"]
    return ""


async def create_live_session(session_config: dict, offer_sdp: str) -> dict:
    """
    Start a GPT-Live voice session over WebRTC.

    The browser's SDP offer goes to OpenAI together with the agent's settings.
    OpenAI answers with its own SDP, which the browser needs to finish connecting.
    """

    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    payload = {
        "session": session_config,
        "transport": {
            "type": "webrtc",
            "sdp": offer_sdp
        }
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                OPENAI_LIVE_SESSIONS_URL,
                headers=headers,
                json=payload
            )

    except httpx.RequestError as exc:
        raise RuntimeError(
            "Could not connect to OpenAI GPT-Live"
        ) from exc

    if not response.is_success:
        if response.status_code == 429:
            raise RuntimeError(
                "OpenAI refused the call (HTTP 429). Check your OpenAI credit balance."
            )
        detail = _openai_error_message(response)
        raise RuntimeError(
            f"OpenAI GPT-Live returned HTTP {response.status_code}"
            + (f": {detail}" if detail else "")
        )

    data = response.json()

    # Success looks like:
    # {"session": {"id": "live_..."}, "transport": {"type": "webrtc", "sdp": "<answer>"}}
    answer_sdp = (data.get("transport") or {}).get("sdp")

    if not answer_sdp:
        raise RuntimeError(
            "OpenAI GPT-Live did not return an SDP answer"
        )

    return {
        "session_id": (data.get("session") or {}).get("id"),
        "sdp": answer_sdp
    }
