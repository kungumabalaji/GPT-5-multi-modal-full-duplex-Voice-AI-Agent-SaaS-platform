import os

# Load .env BEFORE importing routes: api/auth.py reads env vars at import time
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import api_router

# /docs, /redoc and /openapi.json list every endpoint. They are off unless
# ENABLE_API_DOCS=true (set it in your local .env, never in Azure).
docs_enabled = os.getenv("ENABLE_API_DOCS", "false").lower() == "true"

app = FastAPI(
     title="MindSpeakAI",
     description="AN AI VOICE SAAS",
     version="1.0.0",
     docs_url="/docs" if docs_enabled else None,
     redoc_url="/redoc" if docs_enabled else None,
     openapi_url="/openapi.json" if docs_enabled else None,
)

cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in cors_origins.split(",") if origin.strip()],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {
        "message": "welcome to mindspeak ai "
    }

@app.get("/health")
async def health_check():
    return{
        "status": "healthy",
        "application": "MindSpeak AI"
    }
