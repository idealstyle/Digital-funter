"""IDEAL SOURCE API."""
import time
from collections import defaultdict
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import httpx

from app.config import APP_NAME, AI_PROVIDER, GROQ_API_BASE_URL, GROQ_API_KEY, GROQ_MODEL, MAX_MESSAGE_LENGTH, OLLAMA_BASE_URL, OLLAMA_MODEL
from app.llm import generate_reply
from app.safety import basic_safety_check

app = FastAPI(title=f"{APP_NAME} API", description="Open-source assistant API", version="0.4.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "https://ideal-source.vercel.app"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],\n    expose_headers=["Retry-After"],
)

QUESTION_LIMIT = 4
WINDOW_SECONDS = 6 * 60 * 60
# Prototype fallback: in-process quota. For production multi-instance deployment,
# replace with shared persistent Redis/Supabase storage to make enforcement global.
quota_state: dict[str, dict[str, float | int]] = defaultdict(lambda: {"count": 0, "blocked_until": 0})


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)


def consume_question(client_key: str) -> None:
    now = time.time()
    state = quota_state[client_key]
    blocked_until = float(state["blocked_until"])
    if blocked_until > now:
        raise HTTPException(
            status_code=429,
            detail="The 4-question limit has been reached. Please wait until the 6-hour cooldown expires.",
            headers={"Retry-After": str(max(1, int(blocked_until - now)))},
        )
    if blocked_until and blocked_until <= now:
        state["count"] = 0
        state["blocked_until"] = 0
    count = int(state["count"])
    if count >= QUESTION_LIMIT:
        state["blocked_until"] = now + WINDOW_SECONDS
        raise HTTPException(status_code=429, detail="Question limit reached.", headers={"Retry-After": str(WINDOW_SECONDS)})
    count += 1
    state["count"] = count
    if count == QUESTION_LIMIT:
        # The cooldown starts exactly when the fourth question is accepted.
        state["blocked_until"] = now + WINDOW_SECONDS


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
                response = await client.get(f"{GROQ_API_BASE_URL}/models", headers={"Authorization": f"Bearer {GROQ_API_KEY}"})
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
async def chat(request: ChatRequest, http_request: Request) -> dict[str, str]:
    client_key = http_request.client.host if http_request.client else "unknown"
    consume_question(client_key)
    allowed, reason = basic_safety_check(request.message)
    if not allowed:
        return {"reply": reason, "status": "refused"}
    configured_model = GROQ_MODEL if AI_PROVIDER == "groq" else OLLAMA_MODEL
    try:
        return {"reply": await generate_reply(request.message), "status": "ok", "provider": AI_PROVIDER, "model": configured_model}
    except httpx.HTTPStatusError as exc:
        status = exc.response.status_code
        detail = "AI provider rejected the request. Check API key, model name, and provider limits."
        raise HTTPException(status_code=502 if status < 500 else 503, detail=detail) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail="Could not connect to the configured AI provider.") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
