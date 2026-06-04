from pydantic import BaseModel, Field
from typing import List, Dict, Optional


class InterrogateResponse(BaseModel):
    lie_percentage: float = Field(..., ge=0.0, le=100.0)
    confidence: float = Field(..., ge=0.0, le=1.0)
    contradictions: List[Dict[str, str]]
    indicators: Dict[str, float]
    retrieved_context: List[Dict[str, str]]
    verdict: str


class ErrorResponse(BaseModel):
    detail: str
