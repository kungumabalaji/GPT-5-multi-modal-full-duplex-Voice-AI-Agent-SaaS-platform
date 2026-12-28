"""
Call recordings in Supabase Storage.

Files live in a PRIVATE bucket. The database only keeps the file's path;
Call History gets a temporary signed link each time a call is opened.

Needs in the environment:
  SUPABASE_URL               e.g. https://<project>.supabase.co
  SUPABASE_SERVICE_ROLE_KEY  Supabase > Project Settings > API keys (secret, server only)
  RECORDINGS_BUCKET          optional, default "call-recordings"
"""

import os

import httpx


SIGNED_URL_SECONDS = 60 * 60  # links in Call History work for one hour


def _settings() -> tuple[str, str, str]:
    url = (os.getenv("SUPABASE_URL") or "").rstrip("/")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or ""
    bucket = os.getenv("RECORDINGS_BUCKET") or "call-recordings"
    if not url or not key:
        raise RuntimeError(
            "Recording storage is not configured (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)"
        )
    return url, key, bucket


def _headers(key: str) -> dict:
    return {"Authorization": f"Bearer {key}", "apikey": key}


_bucket_ready = False


async def _ensure_bucket(client: httpx.AsyncClient, url: str, key: str, bucket: str) -> None:
    """Create the private bucket the first time it is needed."""
    global _bucket_ready
    if _bucket_ready:
        return
    response = await client.get(f"{url}/storage/v1/bucket/{bucket}", headers=_headers(key))
    if response.status_code != 200:
        created = await client.post(
            f"{url}/storage/v1/bucket",
            headers=_headers(key),
            json={"id": bucket, "name": bucket, "public": False},
        )
        # 409 / "already exists" means another request created it first: fine
        if not created.is_success and "already exists" not in created.text.lower():
            raise RuntimeError(f"Could not create storage bucket (HTTP {created.status_code})")
    _bucket_ready = True


async def upload_recording(path: str, audio: bytes, content_type: str) -> None:
    """Upload one call's audio file. Uploading the same path again replaces it."""
    url, key, bucket = _settings()
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            await _ensure_bucket(client, url, key, bucket)
            response = await client.post(
                f"{url}/storage/v1/object/{bucket}/{path}",
                headers={**_headers(key), "Content-Type": content_type, "x-upsert": "true"},
                content=audio,
            )
    except httpx.RequestError as exc:
        raise RuntimeError("Could not reach Supabase Storage") from exc

    if not response.is_success:
        raise RuntimeError(f"Supabase Storage returned HTTP {response.status_code}")


def signed_recording_url(path: str) -> str | None:
    """A temporary link to play a recording. None if it cannot be made."""
    try:
        url, key, bucket = _settings()
        response = httpx.post(
            f"{url}/storage/v1/object/sign/{bucket}/{path}",
            headers=_headers(key),
            json={"expiresIn": SIGNED_URL_SECONDS},
            timeout=10.0,
        )
        response.raise_for_status()
        signed = response.json().get("signedURL") or response.json().get("signedUrl")
    except (RuntimeError, httpx.HTTPError, ValueError):
        return None
    if not signed:
        return None
    return f"{url}/storage/v1{signed}"
