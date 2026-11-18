"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
AI Microservice API Router Aggregator (v1)
"""

from fastapi import APIRouter
from app.api.v1.endpoints import health, risk_scoring, study_planner, advisory

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health Probe"])
api_router.include_router(risk_scoring.router, tags=["Predictive Student Risk"])
api_router.include_router(study_planner.router, tags=["Personalized Study Planning"])
api_router.include_router(advisory.router, tags=["RAG Academic Advisory"])

