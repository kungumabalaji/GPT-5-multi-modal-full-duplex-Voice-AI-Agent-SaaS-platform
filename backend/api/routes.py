from fastapi import APIRouter
from api import auth, voice, agent, call, workspace

api_router = APIRouter()


@api_router.get("/test")
async def test_api():
    return {"message": "API is working!"}


api_router.include_router(auth.router, prefix="/auth")
api_router.include_router(workspace.router)
api_router.include_router(voice.router)
api_router.include_router(agent.router)
api_router.include_router(call.router)
