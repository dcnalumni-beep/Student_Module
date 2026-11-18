"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
Academic Advisor Service (RAG Retrieval & Policy Grounded Dialogue)
"""

import json
import os
import re
import logging
from typing import List, Tuple
import requests

from app.config import settings
from app.models.pydantic_schemas import (
    AdvisoryQueryRequest,
    AdvisoryQueryResponse,
    RetrievedCitation
)

logger = logging.getLogger("ai_service.advisory")

_KNOWLEDGE_BASE = None


def get_knowledge_base():
    global _KNOWLEDGE_BASE
    if _KNOWLEDGE_BASE is None:
        if os.path.exists(settings.KB_PATH):
            with open(settings.KB_PATH, "r", encoding="utf-8") as f:
                _KNOWLEDGE_BASE = json.load(f)
        else:
            _KNOWLEDGE_BASE = []
    return _KNOWLEDGE_BASE


def retrieve_relevant_citations(query: str, top_k: int = 2) -> List[RetrievedCitation]:
    kb = get_knowledge_base()
    query_tokens = set(re.findall(r"\w+", query.lower()))

    scored_entries: List[Tuple[float, dict]] = []

    for entry in kb:
        score = 0.0
        # Check keyword matches
        keywords = [k.lower() for k in entry.get("keywords", [])]
        for kw in keywords:
            if kw in query.lower():
                score += 3.0
            elif any(token in kw for token in query_tokens):
                score += 1.0

        # Check title matches
        title_tokens = set(re.findall(r"\w+", entry.get("title", "").lower()))
        score += len(query_tokens.intersection(title_tokens)) * 2.0

        # Check content matches
        content_tokens = set(re.findall(r"\w+", entry.get("content", "").lower()))
        score += len(query_tokens.intersection(content_tokens)) * 0.5

        if score > 0.0:
            scored_entries.append((score, entry))

    scored_entries.sort(key=lambda x: x[0], reverse=True)

    citations = []
    for score, entry in scored_entries[:top_k]:
        norm_score = round(min(1.0, score / 10.0), 2)
        citations.append(RetrievedCitation(
            section=entry.get("section", "Institutional Policy"),
            title=entry.get("title", "Regulations"),
            content=entry.get("content", ""),
            relevance_score=norm_score
        ))

    return citations


def answer_advisory_query(req: AdvisoryQueryRequest) -> AdvisoryQueryResponse:
    citations = retrieve_relevant_citations(req.query, top_k=2)
    context_text = "\n\n".join([f"[{c.section} - {c.title}]: {c.content}" for c in citations])
    
    system_prompt = (
        "You are Sara, the official Institutional Academic Advisor for the university Student ERP system. "
        "Answer student questions empathetically, professionally, and accurately using the provided institutional regulations. "
        "If specific details are not in the context, guide the student to contact their Faculty Mentor or Head of Department (HOD).\n\n"
        f"Official Institutional Regulations:\n{context_text}"
    )

    # 1. Ollama Cloud Inference (Ollama Cloud API Engine)
    if settings.OLLAMA_API_KEY:
        try:
            cloud_url = f"{settings.OLLAMA_BASE_URL.rstrip('/')}/chat/completions"
            headers = {
                "Authorization": f"Bearer {settings.OLLAMA_API_KEY}",
                "Content-Type": "application/json"
            }
            messages = [{"role": "system", "content": system_prompt}]
            if req.conversation_history:
                for h in req.conversation_history[-4:]:
                    messages.append({"role": h.role, "content": h.content})
            messages.append({"role": "user", "content": req.query})

            payload = {
                "model": settings.OLLAMA_MODEL,
                "messages": messages,
                "stream": False
            }

            resp = requests.post(cloud_url, headers=headers, json=payload, timeout=12)
            if resp.status_code == 200:
                data = resp.json()
                ai_text = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                if ai_text:
                    usage = data.get("usage", {})
                    tokens = usage.get("total_tokens", len(ai_text.split()) + len(req.query.split()))
                    return AdvisoryQueryResponse(
                        response_text=ai_text,
                        citations=citations,
                        safety_rating="SAFE",
                        tokens_used=tokens
                    )
            else:
                logger.warning(f"Ollama Cloud HTTP {resp.status_code}: {resp.text[:200]}")
        except Exception as e:
            logger.warning(f"Ollama Cloud inference error: {e}")

    # 2. Local Ollama Engine Fallback (When local daemon is active)
    if settings.OLLAMA_LOCAL_URL:
        try:
            local_url = f"{settings.OLLAMA_LOCAL_URL.rstrip('/')}/v1/chat/completions"
            messages = [{"role": "system", "content": system_prompt}, {"role": "user", "content": req.query}]
            payload = {
                "model": settings.OLLAMA_MODEL,
                "messages": messages,
                "stream": False
            }
            resp = requests.post(local_url, json=payload, timeout=5)
            if resp.status_code == 200:
                data = resp.json()
                ai_text = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                if ai_text:
                    return AdvisoryQueryResponse(
                        response_text=ai_text,
                        citations=citations,
                        safety_rating="SAFE",
                        tokens_used=len(ai_text.split()) + len(req.query.split())
                    )
        except Exception:
            pass  # Local daemon offline or downloading model

    # 3. Grounded Deterministic Institutional Policy Synthesis
    if citations:
        primary = citations[0]
        secondary_text = f"\n\n**Additional Institutional Provision ({citations[1].title}):**\n{citations[1].content}" if len(citations) > 1 else ""
        response_text = (
            f"### Institutional Policy Advisory ({primary.title})\n\n"
            f"Under **{primary.section}**:\n\n"
            f"{primary.content}{secondary_text}\n\n"
            f"**Next Steps:** If you require official condonation forms, revaluation submission, or personalized academic dispensation, please consult your designated Faculty Mentor or Head of Department (HOD)."
        )
    else:
        response_text = (
            "Regarding your academic query, please refer to the Academic Regulations Handbook or consult your "
            "assigned faculty mentor and department coordinator for official institutional guidance."
        )

    tokens = len(response_text.split()) + len(req.query.split())
    return AdvisoryQueryResponse(
        response_text=response_text,
        citations=citations,
        safety_rating="SAFE",
        tokens_used=tokens
    )

