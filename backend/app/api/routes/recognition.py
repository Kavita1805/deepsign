from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from typing import Optional
from app.schemas.recognition import (
    FrameRecognitionRequest, FrameRecognitionResponse, ModelStatusResponse
)
from app.services.recognition_service import recognition_service
from app.core.config import ALPHABET_VOCAB, WORD_VOCAB

router = APIRouter()

@router.post("/recognize", response_model=FrameRecognitionResponse, summary="Recognize Sign from Single Frame")
def recognize_frame(request: FrameRecognitionRequest):
    try:
        res = recognition_service.recognize_frame(
            base64_image=request.image_base64,
            confidence_threshold=request.confidence_threshold,
            mode=request.mode or "live",
            save_to_history=request.save_to_history or False,
            sentence=request.sentence
        )
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Frame recognition error: {str(e)}")

@router.post("/recognize/video", summary="Recognize Sign Sequence from Uploaded Video File")
async def recognize_video(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(('.mp4', '.avi', '.mov', '.webm', '.mkv')):
        raise HTTPException(status_code=400, detail="Unsupported video format. Please upload MP4, AVI, MOV, WEBM, or MKV.")

    contents = await file.read()
    if len(contents) > 50 * 1024 * 1024: # 50 MB limit
        raise HTTPException(status_code=400, detail="Video file exceeds 50MB size limit.")

    res = recognition_service.recognize_video_file(contents, file.filename)
    if not res.get("success"):
        raise HTTPException(status_code=500, detail=res.get("error", "Failed to process video"))

    return res

@router.get("/model/status", response_model=ModelStatusResponse, summary="Get Model Status & Metadata")
def get_model_status():
    return recognition_service.get_model_status()

@router.get("/model/classes", summary="Get Model Supported Vocabulary Classes")
def get_model_classes():
    status = recognition_service.get_model_status()
    trained_classes = status["classes"]
    
    alphabet_available = [c for c in ALPHABET_VOCAB if c in trained_classes]
    words_available = [c for c in WORD_VOCAB if c in trained_classes]

    return {
        "all_trained_classes": trained_classes,
        "alphabet_classes": alphabet_available,
        "word_classes": words_available,
        "alphabet_coverage": f"{len(alphabet_available)}/{len(ALPHABET_VOCAB)}",
        "word_coverage": f"{len(words_available)}/{len(WORD_VOCAB)}"
    }
