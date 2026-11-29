import os
import pandas as pd
from typing import Dict, Any, List
from app.core.config import DATASET_CSV, ALPHABET_VOCAB, WORD_VOCAB, PROCESSED_DATA_DIR

class DatasetService:
    def collect_sample(self, label: str, landmarks_vector: List[float]) -> Dict[str, Any]:
        """
        Appends a new sample (label + 126 landmark features) to the processed dataset CSV.
        """
        os.makedirs(PROCESSED_DATA_DIR, exist_ok=True)
        feature_cols = [f"f{i}" for i in range(126)]
        columns = ["label"] + feature_cols

        # Ensure landmarks_vector is length 126
        if len(landmarks_vector) < 126:
            landmarks_vector = landmarks_vector + [0.0] * (126 - len(landmarks_vector))
        elif len(landmarks_vector) > 126:
            landmarks_vector = landmarks_vector[:126]

        new_row = [label] + landmarks_vector

        if os.path.exists(DATASET_CSV):
            df_existing = pd.read_csv(DATASET_CSV)
            df_new = pd.DataFrame([new_row], columns=columns)
            df_combined = pd.concat([df_existing, df_new], ignore_index=True)
        else:
            df_combined = pd.DataFrame([new_row], columns=columns)

        df_combined.to_csv(DATASET_CSV, index=False)

        class_counts = df_combined["label"].value_counts().to_dict()
        label_count = class_counts.get(label, 0)
        total_samples = len(df_combined)

        return {
            "success": True,
            "label": label,
            "total_samples_for_label": label_count,
            "total_dataset_samples": total_samples,
            "message": f"Sample added successfully for sign '{label}'."
        }

    def get_dataset_stats(self) -> Dict[str, Any]:
        """
        Returns dataset sample count and class breakdown.
        """
        if not os.path.exists(DATASET_CSV):
            return {
                "total_samples": 0,
                "total_classes": 0,
                "class_counts": {},
                "classes": []
            }

        df = pd.read_csv(DATASET_CSV)
        if df.empty:
            return {
                "total_samples": 0,
                "total_classes": 0,
                "class_counts": {},
                "classes": []
            }

        counts = df["label"].value_counts().to_dict()
        classes = sorted(list(counts.keys()))

        return {
            "total_samples": len(df),
            "total_classes": len(classes),
            "class_counts": counts,
            "classes": classes,
            "supported_alphabet": ALPHABET_VOCAB,
            "supported_words": WORD_VOCAB
        }

dataset_service = DatasetService()
