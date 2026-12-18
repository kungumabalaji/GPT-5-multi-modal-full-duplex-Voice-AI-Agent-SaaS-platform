
import os

import jwt
from jwt import PyJWKClient
from jwt.exceptions import PyJWKClientError, PyJWTError

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer


router = APIRouter()

# Read Bearer token from request header
bearer_scheme = HTTPBearer(auto_error=False)


# Microsoft configuration
MICROSOFT_TENANT_ID = os.getenv("MICROSOFT_TENANT_ID")
MICROSOFT_API_AUDIENCE = os.getenv("MICROSOFT_API_AUDIENCE")

MICROSOFT_ISSUER = (
    f"https://login.microsoftonline.com/{MICROSOFT_TENANT_ID}/v2.0"
    if MICROSOFT_TENANT_ID else None
)

MICROSOFT_JWKS_URL = (
    f"https://login.microsoftonline.com/{MICROSOFT_TENANT_ID}/discovery/v2.0/keys"
    if MICROSOFT_TENANT_ID else None
)

# Microsoft public signing keys
jwks_client = (
    PyJWKClient(MICROSOFT_JWKS_URL)
    if MICROSOFT_JWKS_URL else None
)


# Verify Microsoft access token
def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication token is required"
        )

    if not MICROSOFT_TENANT_ID or not MICROSOFT_API_AUDIENCE:
        raise HTTPException(
            status_code=500,
            detail="Microsoft authentication configuration is missing"
        )

    token = credentials.credentials

    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token)

        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["RS256"],
            audience=MICROSOFT_API_AUDIENCE,
            issuer=MICROSOFT_ISSUER
        )

        if payload.get("tid") != MICROSOFT_TENANT_ID:
            raise HTTPException(
                status_code=401,
                detail="Invalid tenant"
            )

        if not payload.get("oid"):
            raise HTTPException(
                status_code=401,
                detail="User identity is missing"
            )

        return {
            "user_id": payload["oid"],
            "tenant_id": payload["tid"],
            "name": payload.get("name"),
            "email": payload.get("preferred_username"),
            # App roles assigned in Entra ID (App registration > App roles)
            "roles": payload.get("roles", [])
        }

    except HTTPException:
        raise

    except (PyJWTError, PyJWKClientError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired Microsoft access token"
        )


# API 01 - Get authenticated user
@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
    return {
        "message": "Authenticated user",
        "user": current_user
    }


# API 02 - Get user permissions
@router.get("/permissions")
async def get_permissions(current_user=Depends(get_current_user)):
    return {
        "user_id": current_user["user_id"],
        "tenant_id": current_user["tenant_id"],
        "roles": current_user["roles"],
    }


# API 03 - Authentication status
@router.get("/status")
async def auth_status():
    return {
        "service": "Authentication Service",
        "status": "available"
    }
