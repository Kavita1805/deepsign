from fastapi import APIRouter, HTTPException
from app.schemas.dataset import CollectSampleRequest, CollectSampleResponse, DatasetStatsResponse
from app.services.dataset_service import dataset_service

router = APIRouter()

@router.post("/dataset/collect", response_model=CollectSampleResponse, summary="Collect Single Hand Landmark Sample")
def collect_sample(request: CollectSampleRequest):
    if not request.label or not request.label.strip():
        raise HTTPException(status_code=400, detail="Sign label cannot be empty.")

    if not request.landmarks_vector or len(request.landmarks_vector) == 0:
        raise HTTPException(status_code=400, detail="Landmarks vector cannot be empty.")

    res = dataset_service.collect_sample(
        label=request.label.strip(),
        landmarks_vector=request.landmarks_vector
    )
    return res

@router.get("/dataset/stats", summary="Get Dataset Statistics and Class Distribution")
def get_dataset_stats():
    return dataset_service.get_dataset_stats()
