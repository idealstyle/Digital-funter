# Local Development Setup (Windows)

This guide is for the initial prototype. The chat UI and API connectivity endpoint exist, but no AI model is connected yet.

## Requirements

- Python 3.11 or newer
- Node.js 20 or newer (includes npm)
- Git (optional if you use GitHub's download ZIP)

## 1. Run the Backend API

Open PowerShell in the repository folder, then:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

If PowerShell blocks virtual environment activation, use this command for the current terminal only:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Check the API:
- Health check: http://localhost:8000/health
- Interactive API docs: http://localhost:8000/docs

Expected health response: `{"status":"ok"}`

## 2. Run the Frontend

Open a **second** PowerShell window in the repository folder:

```powershell
cd frontend
npm install
```

Create a local environment file named `.env.local` inside the `frontend` folder with this content:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Then start the web app:

```powershell
npm run dev
```

Open http://localhost:3000 in your browser.

## 3. Test the Connection

Type a short message in the IDEAL SOURCE chat and press Send. The API should return a prototype response confirming it received the message.

This is a connection test only. An AI model and real answer generation have not been configured.

## Troubleshooting

- If the web app cannot contact the API, confirm the backend terminal is running and the URL in `frontend/.env.local` is correct.
- If you change `NEXT_PUBLIC_API_BASE_URL`, restart the frontend development server.
- If package installation fails, check your Node.js and Python versions.
- Never add API keys, passwords, or private tokens to GitHub.
