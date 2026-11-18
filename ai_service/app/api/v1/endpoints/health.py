"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
AI Microservice Health Probe Endpoint
"""

import os
from datetime import datetime
from fastapi import APIRouter
from app.config import settings

router = APIRouter()


@router.get("/health", summary="Probe AI Microservice Health & ML Model Status")
async def health_check():
    model_loaded = os.path.exists(settings.MODEL_PATH)
    kb_loaded = os.path.exists(settings.KB_PATH)

    return {
        "status": "HEALTHY",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "timestamp": datetime.utcnow().isoformat(),
        "model_loaded": model_loaded,
        "knowledge_base_loaded": kb_loaded
    }

