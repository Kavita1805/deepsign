from typing import List, Dict, Any
from app.core.database import get_history_entries, delete_history_entry, clear_all_history, add_history_entry

class HistoryService:
    def list_history(self, limit: int = 50) -> List[Dict[str, Any]]:
        return get_history_entries(limit=limit)

    def delete_entry(self, entry_id: int) -> bool:
        return delete_history_entry(entry_id)

    def clear_history(self) -> int:
        return clear_all_history()

    def create_entry(self, sign: str, confidence: float, mode: str, sentence: str = None) -> Dict[str, Any]:
        return add_history_entry(sign, confidence, mode, sentence)

history_service = HistoryService()
