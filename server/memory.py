"""Lightweight in-memory memory store to track statements and detect contradictions.
This is a prototype: in production use a persistent store with richer NLP.
"""
from typing import List

# naive in-memory statement list
_statements: List[str] = []


def record_and_check(text: str) -> List[dict]:
    contradictions = []
    if not text:
        return contradictions

    # Very naive contradiction detection: if previous statement contains antonyms
    tokens = set(w.lower().strip(".,!?')(") for w in text.split())

    for prev in _statements:
        prev_tokens = set(w.lower().strip(".,!?')(") for w in prev.split())
        # simple contradictory pattern: "yes" vs "no"
        if ("yes" in tokens and "no" in prev_tokens) or ("no" in tokens and "yes" in prev_tokens):
            contradictions.append({"prev": prev, "current": text, "reason": "yes/no contradiction"})

    _statements.append(text)
    return contradictions
