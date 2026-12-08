# Digital Funter — Local Development Setup (Windows)

This guide helps run the current MVP locally. The web interface connects to the FastAPI backend, which can use a configured remote AI provider or a local Ollama model.

## Requirements
- Python 3.12+
- Node.js 20+ and npm
- Git (or download the repository ZIP)
- Ollama if using local inference, or a valid API credential for a remote provider

## 1. Backend API
Open PowerShell at the repository root:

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

If using Ollama, install it and pull the model in another terminal:

```powershell
ollama pull qwen2.5:3b
```

If PowerShell blocks virtual environment activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` for the current terminal and activate again.

Check [health](http://localhost:8000/health), [model health](http://localhost:8000/health/model), and [interactive API docs](http://localhost:8000/docs).

## 2. Frontend
Open a second PowerShell window at repository root:

```powershell
cd frontend
npm install
```

Create `frontend/.env.local` with:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Run the frontend:

```powershell
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

## 3. Run checks
From repository root:

```powershell
cd backend
$env:PYTHONPATH="."
pytest
```

In another terminal:

```powershell
cd frontend
npm run lint
npm run build
```

## Troubleshooting
- Confirm the API process is running and `NEXT_PUBLIC_API_BASE_URL` points to it.
- Restart Next.js after changing `.env.local`.
- Check the API provider's key, model name, and quota if model health reports a failure.
- Never commit secrets or private tokens.
