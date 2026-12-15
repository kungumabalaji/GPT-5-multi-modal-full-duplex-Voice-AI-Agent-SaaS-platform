from fastapi import FastAPI
from api.routes import api_router
app = FastAPI(
     title="MindSpeakAI",
     description="AN AI VOICE SAAS",
     version="1.0.0",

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
