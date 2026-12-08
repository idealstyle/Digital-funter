# Digital Funter — Windows MVP Installation

## Prerequisites
Install Python 3.12, Node.js 20 LTS, Git, and Ollama for Windows. Download or clone the Digital Funter repository.

## Install and pull a local model
In PowerShell:

```powershell
ollama pull qwen2.5:3b
```

## Start the backend (PowerShell window 1)
From repository root:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:PYTHONPATH="."
$env:AI_PROVIDER="ollama"
$env:OLLAMA_BASE_URL="http://localhost:11434"
$env:OLLAMA_MODEL="qwen2.5:3b"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Check http://localhost:8000/health, http://localhost:8000/health/model, and http://localhost:8000/docs.

## Start frontend (PowerShell window 2)
From repository root:

```powershell
cd frontend
npm install
```

Create `frontend/.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`, then run:

```powershell
npm run dev
```

Open http://localhost:3000.

## Run backend tests
From repository root:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
$env:PYTHONPATH="."
pytest
```

The phrase-based safety checks are starter controls only. Local model performance depends on your hardware. The project is an MVP and is not a production-grade safety-critical service. Keep all API credentials out of GitHub.
