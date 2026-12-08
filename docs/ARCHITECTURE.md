# Digital Funter — Architecture Overview

## System context

The MVP is composed of a browser-based Next.js application and a FastAPI service. The service sends the user message to one configured inference provider. Browser-to-API communication uses JSON over HTTPS in hosted deployments or HTTP on localhost for development.

```mermaid
flowchart LR
  User[User / Browser] --> Web[Next.js + TypeScript]
  Web -->|POST /chat| API[FastAPI service]
  API --> Safety[Starter safety filter + redaction]
  Safety --> Provider{Configured AI provider}
  Provider --> Gemini[Gemini API]
  Provider --> Groq[Groq API]
  Provider --> Ollama[Ollama local endpoint]
```

## Main components
- **Frontend:** route pages, chat UX, local theme preference, and client-side quota indicator.
- **Backend:** request validation, health checks, provider selection, basic safety check, and prototype quota enforcement.
- **Provider adapters:** provider-specific HTTP request formatting is centralized in `backend/app/llm.py`.
- **Tests:** pytest API/safety tests; GitHub Actions frontend lint and build checks.

## Trust boundaries and current caveats
- Browser content is untrusted; API input is validated with Pydantic and basic phrase checks.
- Provider credentials must be configured only in backend environment variables.
- Prompts are transmitted to the selected AI provider for inference.
- Current API quota state is process-local; this is not reliable for horizontally scaled/serverless deployments.
- The current filter is phrase-based, not a comprehensive content classifier.
- No persistent user account or conversation database is currently wired into the MVP.

## Planned evolution
Durable shared rate limiting, stronger safety evaluation, search/retrieval with source citations, optional privacy-aware persistence, and production deployment hardening are roadmap items. See [ROADMAP.md](ROADMAP.md).
