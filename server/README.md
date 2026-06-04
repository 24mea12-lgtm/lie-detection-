# Lie Detection Backend (FastAPI)

Minimal scaffold for the multi-agent lie detection backend.

Run locally (create virtualenv first):

```bash
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Endpoints:
- `POST /interrogate` - accept `text` (form) or `file` (multipart audio). Returns JSON with lie metrics.
