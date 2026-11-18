"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
RAG Academic Advisor Chat Endpoint
"""

from fastapi import APIRouter, Depends
from app.core.security import verify_internal_key
from app.models.pydantic_schemas import AdvisoryQueryRequest, AdvisoryQueryResponse
from app.services.advisory_service import answer_advisory_query

router = APIRouter()


@router.post(
    "/chat",
    response_model=AdvisoryQueryResponse,
    summary="Context-Aware Institutional Advisory Chat Query",
    dependencies=[Depends(verify_internal_key)]
)
async def advisory_chat(payload: AdvisoryQueryRequest):
    return answer_advisory_query(payload)

