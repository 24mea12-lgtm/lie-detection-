"""Aggregate signals from agents to compute a final lie probability and verdict.
This uses transparent heuristics as a starting point.
"""
from typing import Dict, List


def aggregate_signals(signals: Dict[str, float], retrieved: List[dict], contradictions: List[dict]) -> Dict[str, float]:
    # Base score from sentiment and consistency
    sentiment = signals.get("sentiment", 0.0)
    consistency = signals.get("consistency", 1.0)
    response_time = signals.get("response_time_ms", 500)

    # Heuristic mapping: negative sentiment increases lie score slightly
    score = 0.0
    score += max(0.0, -sentiment) * 30.0

    # Low consistency increases score
    score += (1.0 - consistency) * 40.0

    # Long response times can indicate thinking/distortion
    if response_time > 1000:
        score += min(30.0, (response_time - 1000) / 50.0)

    # Contradictions are strong signal
    score += min(30.0, len(contradictions) * 15.0)

    # Knowledge mismatch: if retrieved context contradicts answer, increase score (placeholder)
    if retrieved:
        # placeholder: assume some retrieved context increases suspicion
        score += 5.0

    lie_percentage = max(0.0, min(100.0, score))

    # Confidence heuristic: based on amount of evidence
    evidence = len(contradictions) + (1 if retrieved else 0) + (0 if consistency > 0.8 else 1)
    confidence = min(0.99, 0.2 + 0.3 * evidence)

    if lie_percentage < 30:
        verdict = "Truth"
    elif lie_percentage < 70:
        verdict = "Possible Lie"
    else:
        verdict = "High Risk Lie"

    return {
        "lie_percentage": round(lie_percentage, 2),
        "confidence": round(confidence, 2),
        "verdict": verdict,
    }
