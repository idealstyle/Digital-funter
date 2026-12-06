import os
APP_NAME=os.getenv("APP_NAME","IDEAL SOURCE")
OLLAMA_BASE_URL=os.getenv("OLLAMA_BASE_URL","http://localhost:11434").rstrip("/")
OLLAMA_MODEL=os.getenv("OLLAMA_MODEL","qwen2.5:3b")
REQUEST_TIMEOUT_SECONDS=float(os.getenv("REQUEST_TIMEOUT_SECONDS","120"))
MAX_MESSAGE_LENGTH=int(os.getenv("MAX_MESSAGE_LENGTH","4000"))
