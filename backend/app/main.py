"""Minimal IDEAL SOURCE API foundation."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="IDEAL SOURCE API",
    description="An open-source, safety-aware assistant API.",
    version="0.1.0",
)

# Development CORS policy for the local Next.js frontend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


@app.get("/", tags=["meta"])
def root() -> dict[str, str]:
    """Return basic service information."""
    return {
        "name": "IDEAL SOURCE API",
        "status": "foundation",
        "message": "The API scaffold is running. The AI engine is not configured yet.",
    }


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    """Simple health-check endpoint."""
    return {"status": "ok"}


@app.post("/chat", tags=["chat"])
def chat(request: ChatRequest) -> dict[str, str]:
    """Development endpoint to verify frontend-to-backend connectivity."""
    return {
        "reply": (
            "IDEAL SOURCE API received your message. The chat interface is connected, "
            "but an AI model has not been configured yet."
        ),
        "received_message": request.message,
        "status": "prototype",
    }
