"""
STUDENT MODULE — AI-POWERED STUDENT MANAGEMENT SYSTEM
AI Microservice Configuration
"""

import os
from dotenv import load_dotenv
from pydantic import BaseModel

# Load root .env file if present
root_env = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))
if os.path.exists(root_env):
    load_dotenv(dotenv_path=root_env, override=True)


class Settings(BaseModel):
    PROJECT_NAME: str = "Student Module AI Microservice"
    VERSION: str = "1.0.0"
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    INTERNAL_SERVICE_KEY: str = os.getenv("INTERNAL_SERVICE_KEY", "sec_int_key_99381749284719284719")
    OLLAMA_API_KEY: str = os.getenv("OLLAMA_API_KEY", "")
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "https://ollama.com/v1")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "glm-5.3-flash")
    OLLAMA_LOCAL_URL: str = os.getenv("OLLAMA_LOCAL_URL", "http://127.0.0.1:11434")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    MODEL_PATH: str = os.path.join(os.path.dirname(__file__), "models", "risk_classifier.joblib")
    KB_PATH: str = os.path.join(os.path.dirname(__file__), "knowledge_base", "regulations.json")


settings = Settings()
