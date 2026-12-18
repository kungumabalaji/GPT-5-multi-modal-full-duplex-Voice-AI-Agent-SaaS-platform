
import os

import httpx


OPENAI_REALTIME_URL = (
    "https://api.openai.com/v1/realtime/client_secrets"
)


async def create_client_secret(session_config: dict) -> dict:
    """
    Create a temporary client secret for an OpenAI Realtime session.
    """

    api_key = os.getenv("OPENAI_API_KEY")

    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    payload = {
        "session": session_config
    }

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                OPENAI_REALTIME_URL,
                headers=headers,
                json=payload
            )

            response.raise_for_status()
            data = response.json()

    except httpx.HTTPStatusError as exc:
        raise RuntimeError(
            f"OpenAI Realtime API returned HTTP {exc.response.status_code}"
        ) from exc

    except httpx.RequestError as exc:
        raise RuntimeError(
            "Could not connect to OpenAI Realtime API"
        ) from exc

    client_secret = data.get("value")

    if not client_secret:
        raise RuntimeError(
            "OpenAI did not return a client secret"
        )

    return {
        "value": client_secret,
        "expires_at": data.get("expires_at")
    }
