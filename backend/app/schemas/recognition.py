from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class FrameRecognitionRequest(BaseModel):
    image_base64: str = Field(..., description="Base64 encoded webcam image frame")
    confidence_threshold: Optional[float] = Field(None, description="Confidence threshold override")
    mode: Optional[str] = Field("live", description="Recognition mode")
    save_to_history: Optional[bool] = Field(False, description="Save confirmed prediction to history")
    sentence: Optional[str] = Field(None, description="Current sentence context")

class LandmarkPoint(BaseModel):
    x: float
    y: float
    z: float
    pixel_x: int
    pixel_y: int

class HandLandmarks(BaseModel):
    hand_index: int
    landmarks: List[LandmarkPoint]

class FrameRecognitionResponse(BaseModel):
    gesture: str
    display_label: str
    meaning: str
    phrase: str
    confidence: float
    is_certain: bool
    hand_detected: bool
    hand_count: int
    status: str
    last_confirmed: Optional[str] = None
    landmarks: List[HandLandmarks]
    hand_features: Dict[str, Any]
    all_probabilities: Dict[str, float]
    threshold_used: float

class ModelStatusResponse(BaseModel):
    loaded: bool
    num_classes: int
    classes: List[str]
    confidence_threshold: float
    metadata: Dict[str, Any]
