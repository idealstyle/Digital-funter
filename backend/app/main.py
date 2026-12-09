"""Digital Funter API — MVP service entry point."""
import os
import time
from collections import defaultdict

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.config import (
    APP_NAME, AI_PROVIDER, GEMINI_API_BASE_URL, GEMINI_API_KEY, GEMINI_MODEL,
    GROQ_API_BASE_URL, GROQ_API_KEY, GROQ_MODEL, MAX_MESSAGE_LENGTH,
    OLLAMA_BASE_URL, OLLAMA_MODEL,
)
from app.llm import generate_reply
from app.safety import basic_safety_check
from app.research import router as research_router, search_arxiv

app = FastAPI(
    title=f"{APP_NAME} API",
    description="Open-source AI assistant API for responsible digital exploration.",
    version="0.7.0",
)

_default_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://ideal-source.vercel.app",
]
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", ",".join(_default_origins)).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization", "x-goog-api-key"],
    expose_headers=["Retry-After"],
)

QUESTION_LIMIT = 4
WINDOW_SECONDS = 6 * 60 * 60
# Prototype-only in-memory quota. Use a shared durable store before production scaling.
quota_state: dict[str, dict[str, float | int]] = defaultdict(
    lambda: {"count": 0, "blocked_until": 0}
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)


def consume_question(client_key: str) -> None:
    """Allow four messages; start the six-hour cooldown when the fourth is consumed."""
    now = time.time()
    state = quota_state[client_key]
    blocked_until = float(state["blocked_until"])

    if blocked_until > now:
        raise HTTPException(
            status_code=429,
            detail="The four-question limit has been reached.",
            headers={"Retry-After": str(max(1, int(blocked_until - now)))},
        )

    if blocked_until and blocked_until <= now:
        state["count"], state["blocked_until"] = 0, 0

    count = int(state["count"])
    if count >= QUESTION_LIMIT:
        state["blocked_until"] = now + WINDOW_SECONDS
        raise HTTPException(
            status_code=429,
            detail="Question limit reached.",
            headers={"Retry-After": str(WINDOW_SECONDS)},
        )

    count += 1
    state["count"] = count
    if count == QUESTION_LIMIT:
        state["blocked_until"] = now + WINDOW_SECONDS


def selected_model() -> str:
    return {
        "gemini": GEMINI_MODEL,
        "groq": GROQ_MODEL,
        "ollama": OLLAMA_MODEL,
    }.get(AI_PROVIDER, "unknown")


@app.get("/", tags=["meta"])
def root() -> dict[str, str]:
    return {"name": APP_NAME, "status": "mvp", "provider": AI_PROVIDER, "model": selected_model()}


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": APP_NAME}


@app.get("/health/model", tags=["health"])
async def model_health() -> dict[str, str]:
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            if AI_PROVIDER == "gemini":
                if not GEMINI_API_KEY:
                    raise HTTPException(status_code=503, detail="GEMINI_API_KEY is not configured.")
                response = await client.get(
                    f"{GEMINI_API_BASE_URL}/models/{GEMINI_MODEL}",
                    headers={"x-goog-api-key": GEMINI_API_KEY},
                )
            elif AI_PROVIDER == "groq":
                if not GROQ_API_KEY:
                    raise HTTPException(status_code=503, detail="GROQ_API_KEY is not configured.")
                response = await client.get(
                    f"{GROQ_API_BASE_URL}/models",
                    headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
                )
            elif AI_PROVIDER == "ollama":
                response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            else:
                raise HTTPException(status_code=503, detail="Unsupported AI_PROVIDER.")

            response.raise_for_status()
            return {"status": "reachable", "provider": AI_PROVIDER, "model": selected_model()}
    except HTTPException:
        raise
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"AI provider returned HTTP {exc.response.status_code}. Check the API key and model setting.",
        ) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail=f"AI provider is unavailable: {AI_PROVIDER}.") from exc


@app.post("/chat", tags=["chat"])
async def chat(request: ChatRequest, http_request: Request) -> dict:
    client_key = http_request.client.host if http_request.client else "unknown"
    allowed, reason = basic_safety_check(request.message)
    if not allowed:
        return {"reply": reason, "status": "refused"}

    consume_question(client_key)

    citations: list[dict[str, str]] = []
    research_intent = any(term in request.message.casefold() for term in (
        "research", "citation", "cite sources", "academic", "scholarly", "paper", "study", "literature review"
    ))
    prompt_for_model = request.message
    if research_intent:
        try:
            research_data = await search_arxiv(q=request.message[:200], limit=5)
            citations = [
                {"title": paper["title"], "url": paper["url"], "source": "arXiv"}
                for paper in research_data.get("results", []) if paper.get("url") and paper.get("title")
            ]
            if citations:
                evidence = "\n\nRetrieved arXiv sources and abstracts (only cite these URLs as retrieved sources):\n"
                evidence += "\n".join(
                    "- " + paper["title"] + " | " + paper.get("published", "") + " | " + paper.get("url", "") + "\nAbstract: " + paper.get("summary", "")[:1800]
                    for paper in research_data.get("results", [])
                )
                prompt_for_model = request.message + evidence + "\nDistinguish source-backed statements from general knowledge; note limitations."
        except (HTTPException, httpx.HTTPError):
            citations = []
    try:
        return {
            "reply": await generate_reply(prompt_for_model),
            "citations": citations,
            "status": "ok",
            "provider": AI_PROVIDER,
            "model": selected_model(),
        }
    except httpx.HTTPStatusError as exc:
        provider_detail = ""
        try:
            body = exc.response.json()
            error_info = body.get("error", {}) if isinstance(body, dict) else {}
            if isinstance(error_info, dict):
                provider_detail = str(error_info.get("message") or error_info.get("status") or "")
        except (ValueError, TypeError):
            provider_detail = ""

        detail = f"AI provider returned HTTP {exc.response.status_code}"
        detail += f": {provider_detail[:400]}" if provider_detail else ". Check API key, model name, and provider quota."
        raise HTTPException(
            status_code=502 if exc.response.status_code < 500 else 503,
            detail=detail,
        ) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=503, detail="Could not connect to the configured AI provider.") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
