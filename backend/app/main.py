"""IDEAL SOURCE API."""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx

from app.config import (
    APP_NAME,
    AI_PROVIDER,
    GROQ_API_BASE_URL,
    GROQ_API_KEY,
    GROQ_MODEL,
    MAX_MESSAGE_LENGTH,
    OLLAMA_BASE_URL,
    OLLAMA_MODEL,
)
from app.llm import generate_reply
from app.safety import basic_safety_check

app = FastAPI(title=f"{APP_NAME} API", description="Open-source assistant API", version="0.3.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://ideal-source.vercel.app",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)


@app.get("/", tags=["meta"])
def root() -> dict[str, str]:
    configured_model = GROQ_MODEL if AI_PROVIDER == "groq" else OLLAMA_MODEL
    return {"name": APP_NAME, "status": "mvp", "provider": AI_PROVIDER, "model": configured_model}


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/model", tags=["health"])
async def model_health() -> dict[str, str]:
    try:
        async with httpx.AsyncClient(timeout=8) as client:
            if AI_PROVIDER == "groq":
                if not GROQ_API_KEY:
                    raise HTTPException(status_code=503, detail="GROQ_API_KEY is not configured.")
                response = await client.get(
                    f"{GROQ_API_BASE_URL}/models",
                    headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                )
                response.raise_for_status()
                return {"status": "reachable", "provider": "groq", "model": GROQ_MODEL}
            if AI_PROVIDER == "ollama":
                response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
                response.raise_for_status()
                return {"status": "reachable", "provider": "ollama", "model": OLLAMA_MODEL}
            raise HTTPException(status_code=503, detail="Unsupported AI_PROVIDER.")
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail=f"AI provider is unavailable: {AI_PROVIDER}.") from exc


@app.post("/chat", tags=["chat"])
async def chat(request: ChatRequest) -> dict[str, str]:
    allowed, reason = basic_safety_check(request.message)
    if not allowed:
        return {"reply": reason, "status": "refused"}
    configured_model = GROQ_MODEL if AI_PROVIDER == "groq" else OLLAMA_MODEL
    try:
        return {
            "reply": await generate_reply(request.message),
            "status": "ok",
            "provider": AI_PROVIDER,
            "model": configured_model,
        }
    except httpx.HTTPStatusError as exc:
        status = exc.response.status_code
        detail = "AI provider rejected the request. Check API key, model name, and provider limits."
        raise HTTPException(status_code=502 if status < 500 else 503, detail=detail) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail="Could not connect to the configured AI provider.") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
