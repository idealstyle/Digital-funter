"""IDEAL SOURCE API."""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx
from app.config import APP_NAME, MAX_MESSAGE_LENGTH, OLLAMA_BASE_URL, OLLAMA_MODEL
from app.llm import generate_reply
from app.safety import basic_safety_check

app = FastAPI(title=f"{APP_NAME} API", description="Open-source assistant API", version="0.2.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "https://ideal-source.vercel.app"], allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)

@app.get("/", tags=["meta"])
def root() -> dict[str, str]:
    return {"name": APP_NAME, "status": "mvp", "model": OLLAMA_MODEL}

@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}

@app.get("/health/model", tags=["health"])
async def model_health() -> dict[str, str]:
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            response.raise_for_status()
        return {"status": "reachable", "provider": "ollama", "model": OLLAMA_MODEL}
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail="Ollama is unavailable. Start Ollama and pull the configured model.") from exc

@app.post("/chat", tags=["chat"])
async def chat(request: ChatRequest) -> dict[str, str]:
    allowed, reason = basic_safety_check(request.message)
    if not allowed:
        return {"reply": reason, "status": "refused"}
    try:
        return {"reply": await generate_reply(request.message), "status": "ok", "model": OLLAMA_MODEL}
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail="Cannot reach Ollama. Check that it is running and the model is installed.") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
