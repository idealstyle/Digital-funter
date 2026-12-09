<p align="center">
  <img src="frontend/public/digital-funter-mark.svg" alt="Digital Funter" width="560" />
</p>

<p align="center"><strong>Explore. Learn. Grow.</strong> · Open-source AI assistant</p>

# Digital Funter

[![CI](https://github.com/idealstyle/Digital-funter/actions/workflows/ci.yml/badge.svg)](https://github.com/idealstyle/Digital-funter/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-Community%20Driven-536a82)](CONTRIBUTING.md)

**Digital Funter** is an open-source AI assistant project focused on accessible learning, research, planning, and responsible everyday assistance.

**Project maintainer:** [@idealstyle](https://github.com/idealstyle) · **Repository:** [GitHub](https://github.com/idealstyle/Digital-funter) Its long-term direction spans modern digital technology—from Web 2.0 to Web 3.0—including AI, software engineering, cloud, DevOps, blockchain, and emerging technology.

> This repository is an evolving MVP foundation. Do not interpret it as a fully production-hardened AI service.

## Project vision

Build an approachable, modular, privacy-conscious assistant that helps people explore knowledge, understand technology, and solve everyday problems responsibly.

## Current MVP

- Responsive Next.js + TypeScript chat interface
- Light and dark appearance
- Mobile-friendly navigation and new-chat control
- FastAPI backend with health and model-health endpoints
- Configurable Gemini, Groq, and Ollama provider adapters
- Starter input safety checks and credential-like string redaction
- Backend-enforced four-question usage cap with a six-hour cooldown (in-memory prototype)
- Docker scaffolding and Windows-first local setup guides
- Basic backend tests and GitHub Actions CI

## Architecture

| Component | Technology |
| --- | --- |
| Web application | Next.js 16, React 19.3, TypeScript |
| API | Python, FastAPI, Pydantic |
| AI providers | Gemini API, Groq API, Ollama |
| Testing | pytest, Next.js build |
| CI | GitHub Actions |
| Containers | Docker Compose |

## Repository layout

```text
.
├── .github/workflows/ci.yml
├── backend/
│   ├── app/                 # API, provider adapters, safety helpers
│   └── tests/               # API and safety tests
├── frontend/
│   └── app/                 # Next.js app and informational pages
├── docs/                    # Installation and roadmap
├── docker-compose.yml
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
```

## Quick start (Windows)

### Prerequisites
- Python 3.12+
- Node.js 20+
- Git
- Ollama (for local inference) or credentials for a supported remote provider

### 1. Start the backend

In PowerShell, from the repository root:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
$env:AI_PROVIDER="ollama"
$env:OLLAMA_MODEL="qwen2.5:3b"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Install and start Ollama separately, then pull a model:

```powershell
ollama pull qwen2.5:3b
```

Backend checks: [http://localhost:8000/health](http://localhost:8000/health), [API docs](http://localhost:8000/docs).

### 2. Start the frontend

Open a second PowerShell window from the repository root:

```powershell
cd frontend
npm install
```

Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Then run:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For more detailed steps, see [Windows installation](docs/COMPLETE_WINDOWS_INSTALL.md) and [local development](docs/LOCAL_SETUP_WINDOWS.md).

## Configuration

The backend reads provider configuration from environment variables. See [backend/.env.example](backend/.env.example). Set secrets only in your local environment or hosting provider's secret manager—never in source code or committed files.

| Variable | Purpose |
| --- | --- |
| `AI_PROVIDER` | `gemini`, `groq`, or `ollama` |
| `GEMINI_API_KEY` | Gemini credential |
| `GEMINI_MODEL` | Gemini model identifier |
| `GROQ_API_KEY` | Groq credential |
| `GROQ_MODEL` | Groq model identifier |
| `OLLAMA_BASE_URL` | Local/hosted Ollama endpoint |
| `OLLAMA_MODEL` | Ollama model identifier |
| `REQUEST_TIMEOUT_SECONDS` | Provider request timeout |

## Security, privacy, and limitations

- The starter safety checks are phrase-based and incomplete; they are not a comprehensive safety classifier.
- AI output can be wrong. Verify consequential medical, legal, financial, and safety information with qualified sources.
- Avoid sending secrets, credentials, or sensitive personal data to the service.
- The backend quota is tracked in memory per client IP; serverless scaling/restarts can affect enforcement. A durable shared rate-limit store is a future hardening milestone.
- Remote AI providers may process prompts under their own terms and policies.
- Search retrieval with auditable citations, user accounts, durable chat history, and production-grade security are not yet implemented.

Read [SECURITY.md](SECURITY.md), [Privacy](frontend/app/privacy/page.tsx), and [Safety](frontend/app/safety/page.tsx).

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md). Priority milestones include durable rate limiting, robust safety evaluation, source-grounded research, privacy-aware account/persistence options, and improved multilingual accessibility.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) first. Bug reports should include reproducible steps and avoid sensitive data.

## License

Digital Funter is released under the [Apache License 2.0](LICENSE).
