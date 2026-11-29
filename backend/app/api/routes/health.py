from fastapi import APIRouter
from app.services.recognition_service import recognition_service

router = APIRouter()

@router.get("/health", summary="Backend & System Health Check")
def health_check():
    model_status = recognition_service.get_model_status()
    return {
        "status": "online",
        "app_name": "DeepSign Sign Language Recognition System",
        "version": "1.0.0",
        "model_loaded": model_status["loaded"],
        "supported_classes": model_status["num_classes"]
    }
