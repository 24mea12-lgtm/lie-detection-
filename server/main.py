from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncio

import agents
from schemas import InterrogateResponse, ErrorResponse

app = FastAPI(title="Lie Detection Orchestrator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/interrogate", response_model=InterrogateResponse, responses={400: {"model": ErrorResponse}})
async def interrogate(text: str = Form(None), file: UploadFile = File(None)):
    """Accepts either `text` (form field) or an uploaded audio file.
    Returns a JSON object with lie probability and diagnostics.
    """
    voice_bytes = None
    if file:
        # basic MIME check
        if file.content_type and not file.content_type.startswith("audio/"):
            raise HTTPException(status_code=400, detail="Uploaded file must be audio/*")
        voice_bytes = await file.read()
        # limit file size to 5 MB
        if len(voice_bytes) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Uploaded file too large (max 5 MB)")

    if not text and not voice_bytes:
        raise HTTPException(status_code=400, detail="Either 'text' or an audio file must be provided")

    try:
        result = await agents.orchestrate_interrogation(text=text, voice_bytes=voice_bytes)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal error: {e}")

    return result


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
