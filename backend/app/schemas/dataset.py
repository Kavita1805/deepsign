from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class CollectSampleRequest(BaseModel):
    label: str = Field(..., description="Target sign label for the landmark sample")
    landmarks_vector: List[float] = Field(..., description="126-element landmark vector")

class CollectSampleResponse(BaseModel):
    success: bool
    label: str
    total_samples_for_label: int
    total_dataset_samples: int
    message: str

class DatasetStatsResponse(BaseModel):
    total_samples: int
    total_classes: int
    class_counts: Dict[str, int]
    classes: List[str]
