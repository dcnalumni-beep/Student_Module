"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
Pydantic Data Models & Validation Schemas for AI Microservice
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


# ------------------------------------------------------------------------------
# 1. PREDICTIVE STUDENT RISK SCHEMAS
# ------------------------------------------------------------------------------

class StudentRiskInput(BaseModel):
    student_uuid: str = Field(..., description="Sanitized transient student UUID (PII-free)")
    cumulative_attendance_pct: float = Field(..., ge=0.0, le=100.0, description="Cumulative attendance percentage")
    attendance_delta_3wk: float = Field(0.0, description="Attendance change over prior 3 weeks (% change)")
    internal_exam_avg: float = Field(..., ge=0.0, le=100.0, description="Average marks across internal assessments")
    internal_exam_variance: float = Field(0.0, ge=0.0, description="Variance across subject exam marks")
    assignment_completion_pct: float = Field(100.0, ge=0.0, le=100.0, description="Percentage of coursework submitted")
    assignment_ontime_ratio: float = Field(1.0, ge=0.0, le=1.0, description="Ratio of on-time coursework submissions")
    fee_overdue_flag: int = Field(0, ge=0, le=1, description="1 if student has overdue fees, 0 otherwise")
    library_borrow_count: int = Field(0, ge=0, description="Number of library books checked out")


class RiskFeatureContribution(BaseModel):
    feature_name: str
    value: float
    impact: str  # 'ELEVATES_RISK', 'LOWERS_RISK', 'NEUTRAL'
    weight: float
    description: str


class StudentRiskOutput(BaseModel):
    student_uuid: str
    risk_score: float = Field(..., ge=0.0, le=1.0, description="Computed dropout / detention risk probability")
    risk_level: str = Field(..., description="LOW, MODERATE, HIGH, or CRITICAL")
    primary_contributing_factors: List[RiskFeatureContribution]
    recommendations: List[str]
    generated_at: str


# ------------------------------------------------------------------------------
# 2. PERSONALIZED EXAM STUDY PLAN SCHEMAS
# ------------------------------------------------------------------------------

class StudyPlanSubject(BaseModel):
    subject_code: str
    subject_name: str
    current_score: float = Field(..., ge=0.0, le=100.0)
    priority: str = Field("MEDIUM", description="HIGH, MEDIUM, or LOW")
    exam_date: str


class StudyPlanRequest(BaseModel):
    student_uuid: str
    daily_study_hours: float = Field(..., ge=1.0, le=12.0)
    subjects: List[StudyPlanSubject]
    weak_topics: Optional[List[str]] = Field(default_factory=list)


class DayStudySession(BaseModel):
    subject_code: str
    subject_name: str
    duration_hours: float
    topic: str
    activity_type: str  # 'CORE_CONCEPTS', 'PRACTICE_PROBLEMS', 'MOCK_TEST', 'REVISION'
    focus_notes: str


class DailyPlan(BaseModel):
    day: int
    date: str
    total_hours: float
    sessions: List[DayStudySession]


class StudyPlanResponse(BaseModel):
    student_uuid: str
    daily_study_hours: float
    total_days: int
    schedule: List[DailyPlan]
    strategic_advice: List[str]


# ------------------------------------------------------------------------------
# 3. RAG ACADEMIC ADVISOR & CHAT SCHEMAS
# ------------------------------------------------------------------------------

class ChatTurn(BaseModel):
    role: str  # 'user' | 'assistant' | 'system'
    content: str


class AdvisoryQueryRequest(BaseModel):
    student_uuid: str
    query: str
    conversation_history: Optional[List[ChatTurn]] = Field(default_factory=list)
    student_context: Optional[Dict[str, Any]] = Field(default_factory=dict)


class RetrievedCitation(BaseModel):
    section: str
    title: str
    content: str
    relevance_score: float


class AdvisoryQueryResponse(BaseModel):
    response_text: str
    citations: List[RetrievedCitation]
    safety_rating: str = "SAFE"
    tokens_used: int = 0

