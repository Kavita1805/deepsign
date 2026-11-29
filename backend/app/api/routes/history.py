from fastapi import APIRouter, HTTPException, Query
from typing import List
from app.schemas.history import HistoryEntryCreate, HistoryEntryResponse, DeleteHistoryResponse
from app.services.history_service import history_service

router = APIRouter()

@router.get("/history", response_model=List[HistoryEntryResponse], summary="Get Recognition History")
def get_history(limit: int = Query(50, ge=1, le=200)):
    return history_service.list_history(limit=limit)

@router.post("/history", response_model=HistoryEntryResponse, summary="Manually Log Recognition Entry")
def create_history_entry(entry: HistoryEntryCreate):
    res = history_service.create_entry(
        sign=entry.sign,
        confidence=entry.confidence,
        mode=entry.mode,
        sentence=entry.sentence
    )
    return res

@router.delete("/history/{entry_id}", response_model=DeleteHistoryResponse, summary="Delete History Entry")
def delete_entry(entry_id: int):
    deleted = history_service.delete_entry(entry_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="History entry not found.")
    return {"success": True, "message": f"Entry {entry_id} deleted successfully."}

@router.delete("/history", response_model=DeleteHistoryResponse, summary="Clear All Recognition History")
def clear_history():
    count = history_service.clear_history()
    return {"success": True, "message": f"Cleared {count} history records.", "count": count}
