from pydantic import BaseModel, Field
from typing import List, Optional

class HistoryEntryCreate(BaseModel):
    sign: str
    confidence: float
    mode: str
    sentence: Optional[str] = None

class HistoryEntryResponse(BaseModel):
    id: int
    sign: str
    confidence: float
    mode: str
    sentence: Optional[str] = None
    timestamp: str

class DeleteHistoryResponse(BaseModel):
    success: bool
    message: str
    count: Optional[int] = None
