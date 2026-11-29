import os
import json
import threading
from fastapi import APIRouter, BackgroundTasks, HTTPException
from app.core.config import MODEL_META_PATH
from scripts.train_static_model import train_static_gesture_model
from app.services.recognition_service import recognition_service

router = APIRouter()

# Global Training Task State
training_state = {
    "is_training": False,
    "status": "idle",
    "progress": "",
    "error": None,
    "last_result": None
}

def run_training_job(epochs: int):
    global training_state
    training_state["is_training"] = True
    training_state["status"] = "training"
    training_state["error"] = None
    training_state["progress"] = "Training model on collected dataset..."

    try:
        meta = train_static_gesture_model(epochs=epochs)
        training_state["status"] = "completed"
        training_state["progress"] = f"Training finished successfully with Test Accuracy: {meta.get('test_accuracy', 0)*100:.1f}%"
        training_state["last_result"] = meta
        
        # Reload predictor model into memory
        recognition_service.predictor.load_model()
    except Exception as e:
        training_state["status"] = "failed"
        training_state["error"] = str(e)
        training_state["progress"] = f"Training failed: {str(e)}"
    finally:
        training_state["is_training"] = False

@router.post("/train", summary="Trigger Model Re-training Background Task")
def trigger_training(background_tasks: BackgroundTasks, epochs: int = 30):
    global training_state
    if training_state["is_training"]:
        return {
            "status": "already_running",
            "message": "A training job is already in progress.",
            "current_status": training_state
        }

    background_tasks.add_task(run_training_job, epochs)

    return {
        "status": "started",
        "message": f"Model training initiated in background with {epochs} epochs.",
        "training_state": training_state
    }

@router.get("/train/status", summary="Check Model Training Background Job Status")
def get_training_status():
    global training_state
    # Load metadata if available
    meta = None
    if os.path.exists(MODEL_META_PATH):
        try:
            with open(MODEL_META_PATH, 'r') as f:
                meta = json.load(f)
        except Exception:
            meta = None

    return {
        "training_state": training_state,
        "latest_model_metadata": meta
    }
