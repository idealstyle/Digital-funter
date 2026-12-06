# IDEAL SOURCE — Windows Install Guide
## Install software
Install Python 3.12, Node.js 20 LTS, and Ollama for Windows. Download/extract this repository.
## Download local model
Open PowerShell and run:
```powershell
ollama pull qwen2.5:3b
```
## Start backend (PowerShell window 1)
From repository root:
```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:PYTHONPATH="."
$env:OLLAMA_BASE_URL="http://localhost:11434"
$env:OLLAMA_MODEL="qwen2.5:3b"
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in this session then activate again.
Check http://localhost:8000/health and http://localhost:8000/health/model. API docs: http://localhost:8000/docs.
## Start frontend (PowerShell window 2)
From repository root:
```powershell
cd frontend
npm install
```
Create frontend/.env.local with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`, then:
```powershell
npm run dev
```
Visit http://localhost:3000 and test a prompt.
## Test API
From root:
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
$env:PYTHONPATH="."
pytest
```
Notes: model performance depends on hardware. Starter phrase-based safety is incomplete, and this MVP is not a public production deployment. Keep secrets out of GitHub.
