import asyncio
from typing import Optional

import rag
import metrology
import memory
import aggregator


async def orchestrate_interrogation(text: Optional[str], voice_bytes: Optional[bytes]):
    # Transcription (placeholder)
    if voice_bytes and not text:
        text = "[transcribed speech placeholder]"

    # Run independent tasks in parallel with timeouts
    async def _run_rag(q):
        return rag.retrieve_knowledge(q)

    async def _run_metrology(q):
        return metrology.measure_text_signals(q)

    async def _run_memory(q):
        return memory.record_and_check(q)

    q = text or ""

    try:
        tasks = [
            asyncio.create_task(_run_rag(q)),
            asyncio.create_task(_run_metrology(q)),
            asyncio.create_task(_run_memory(q)),
        ]

        done, pending = await asyncio.wait(tasks, timeout=5.0)

        results = [t.result() for t in done]
        # cancel any pending
        for p in pending:
            p.cancel()

        # map results defensively (rag, metrology, memory)
        retrieved = results[0] if len(results) > 0 else []
        signals = results[1] if len(results) > 1 else {}
        contradictions = results[2] if len(results) > 2 else []

    except Exception as e:
        # fail gracefully and return defaults
        retrieved = []
        signals = {}
        contradictions = []

    result = aggregator.aggregate_signals(signals=signals, retrieved=retrieved, contradictions=contradictions)

    response = {
        "lie_percentage": result.get("lie_percentage", 0.0),
        "confidence": result.get("confidence", 0.0),
        "contradictions": contradictions,
        "indicators": signals,
        "retrieved_context": retrieved,
        "verdict": result.get("verdict", "Unknown"),
    }

    return response
