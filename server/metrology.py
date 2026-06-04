"""Metrology: measure response features like sentiment, response time, and consistency.
Simple, dependency-free heuristics are provided as placeholders.
"""
import time
from typing import Dict


def measure_text_signals(text: str) -> Dict[str, float]:
    # Simple heuristics for demonstration purposes.
    length = len(text)
    words = text.split()
    word_count = len(words)

    # Naive sentiment score: positive words +1, negative -1
    positives = set(["good", "yes", "sure", "absolutely", "correct"])
    negatives = set(["no", "not", "never", "can't", "don't", "didn't"])
    score = 0
    for w in words:
        wl = w.lower().strip(".,!?')(")
        if wl in positives:
            score += 1
        if wl in negatives:
            score -= 1

    sentiment = max(-1.0, min(1.0, score / max(1, word_count)))

    # Placeholder for response latency (consumer should pass real timestamps)
    response_time_ms = 500 + (word_count * 30)

    # Consistency heuristic: short answers may be less consistent
    consistency = min(1.0, word_count / 10.0)

    return {
        "sentiment": sentiment,
        "response_time_ms": response_time_ms,
        "word_count": word_count,
        "consistency": consistency,
    }
