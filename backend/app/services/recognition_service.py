import os
import cv2
import tempfile
import numpy as np
from typing import Dict, Any, List, Optional
from app.core.hand_tracker import HandTracker
from app.core.predictor import Predictor
from app.core.database import add_history_entry

class RecognitionService:
    def __init__(self):
        self.tracker = HandTracker()
        self.predictor = Predictor()

    def recognize_frame(
        self, 
        base64_image: str, 
        confidence_threshold: Optional[float] = None,
        mode: str = "live",
        save_to_history: bool = False,
        sentence: Optional[str] = None
    ) -> Dict[str, Any]:
        if confidence_threshold is not None:
            self.predictor.confidence_threshold = confidence_threshold

        frame = self.tracker.decode_base64_image(base64_image)
        if frame is None:
            return {
                "gesture": "NO_HAND",
                "display_label": "Invalid Frame",
                "meaning": "Error decoding frame",
                "phrase": "",
                "confidence": 0.0,
                "is_certain": False,
                "hand_detected": False,
                "hand_count": 0,
                "status": "No Hand Detected",
                "last_confirmed": None,
                "landmarks": [],
                "hand_features": {},
                "all_probabilities": {},
                "threshold_used": self.predictor.confidence_threshold
            }

        # Step 1: Hand Tracking
        tracking_res = self.tracker.process_frame(frame)

        # Step 2: Prediction Pipeline
        pred_res = self.predictor.predict_frame(tracking_res)
        pred_res["landmarks"] = tracking_res["raw_landmarks"]

        # Auto-save high confidence confirmed predictions
        if save_to_history and pred_res.get("is_certain") and pred_res.get("phrase"):
            add_history_entry(
                sign=pred_res["display_label"],
                confidence=pred_res["confidence"],
                mode=mode,
                sentence=sentence
            )

        return pred_res

    def recognize_video_file(self, video_bytes: bytes, filename: str) -> Dict[str, Any]:
        suffix = os.path.splitext(filename)[1] or ".mp4"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_video:
            temp_video.write(video_bytes)
            temp_video_path = temp_video.name

        try:
            cap = cv2.VideoCapture(temp_video_path)
            if not cap.isOpened():
                return {"success": False, "error": "Could not open video file."}

            fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            frame_interval = max(1, int(fps / 5))
            frame_idx = 0
            sequence_predictions = []

            self.predictor.reset_window()

            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                if frame_idx % frame_interval == 0:
                    tracking_res = self.tracker.process_frame(frame)
                    if tracking_res["hand_detected"]:
                        pred = self.predictor.predict_frame(tracking_res)
                        if pred["is_certain"] and pred["phrase"]:
                            timestamp_sec = round(frame_idx / fps, 2)
                            sequence_predictions.append({
                                "timestamp": f"{timestamp_sec}s",
                                "gesture": pred["display_label"],
                                "phrase": pred["phrase"],
                                "confidence": pred["confidence"]
                            })

                frame_idx += 1

            cap.release()

            summary_phrases = []
            for item in sequence_predictions:
                if not summary_phrases or summary_phrases[-1] != item["phrase"]:
                    summary_phrases.append(item["phrase"])

            composed_text = " ".join(summary_phrases)

            if composed_text:
                add_history_entry(
                    sign=composed_text,
                    confidence=0.90,
                    mode="video_upload",
                    sentence=composed_text
                )

            return {
                "success": True,
                "total_frames": total_frames,
                "duration_seconds": round(total_frames / fps, 2),
                "sequence": sequence_predictions,
                "unique_signs": summary_phrases,
                "composed_text": composed_text
            }

        except Exception as e:
            return {"success": False, "error": str(e)}
        finally:
            if os.path.exists(temp_video_path):
                os.remove(temp_video_path)

    def get_model_status(self) -> Dict[str, Any]:
        return {
            "loaded": self.predictor.is_loaded,
            "num_classes": len(self.predictor.label_mapping),
            "classes": self.predictor.label_mapping,
            "confidence_threshold": self.predictor.confidence_threshold,
            "metadata": self.predictor.model_meta
        }

recognition_service = RecognitionService()
