"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
Predictive Student Risk Scoring Endpoint
"""

from fastapi import APIRouter, Depends
from app.core.security import verify_internal_key
from app.models.pydantic_schemas import StudentRiskInput, StudentRiskOutput
from app.services.risk_service import predict_student_risk

router = APIRouter()


@router.post(
    "/risk-score",
    response_model=StudentRiskOutput,
    summary="Compute Academic Risk Score & Explainability Features",
    dependencies=[Depends(verify_internal_key)]
)
async def compute_risk_score(payload: StudentRiskInput):
    return predict_student_risk(payload)

