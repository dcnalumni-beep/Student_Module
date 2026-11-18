"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
Personalized Study Plan Generator Endpoint
"""

from fastapi import APIRouter, Depends
from app.core.security import verify_internal_key
from app.models.pydantic_schemas import StudyPlanRequest, StudyPlanResponse
from app.services.study_plan_service import generate_personalized_study_plan

router = APIRouter()


@router.post(
    "/study-plan",
    response_model=StudyPlanResponse,
    summary="Generate Personalized Day-by-Day Exam Study Schedule",
    dependencies=[Depends(verify_internal_key)]
)
async def create_study_plan(payload: StudyPlanRequest):
    return generate_personalized_study_plan(payload)

