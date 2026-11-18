"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
AI Microservice Security & Internal mTLS/Key Authentication
"""

from fastapi import Header, HTTPException, status
from app.config import settings


async def verify_internal_key(x_internal_service_key: str = Header(..., alias="X-Internal-Service-Key")):
    """
    Verifies that incoming requests originate from the trusted Node.js core backend.
    """
    if x_internal_service_key != settings.INTERNAL_SERVICE_KEY:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Invalid or missing internal service authorization key."
        )
    return True

