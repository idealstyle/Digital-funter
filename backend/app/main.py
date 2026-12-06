"""Minimal IDEAL SOURCE API foundation."""

from fastapi import FastAPI

app = FastAPI(
    title="IDEAL SOURCE API",
    description="An open-source, safety-aware assistant API.",
    version="0.1.0",
)


@app.get("/", tags=["meta"])
def root() -> dict[str, str]:
    """Return basic service information."""
    return {
        "name": "IDEAL SOURCE API",
        "status": "foundation",
        "message": "The API scaffold is running. Assistant features are not implemented yet.",
    }


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    """Simple health-check endpoint."""
    return {"status": "ok"}
