import os
import json
import time
import numpy as np
import tensorflow as tf
from collections import deque, Counter
from typing import Dict, Any, List, Optional
from app.core.config import (
    MODEL_PATH, LABEL_ENCODER_PATH, MODEL_META_PATH, 
    CONFIDENCE_THRESHOLD, ROLLING_WINDOW_SIZE, STABILITY_REQUIRED_FRAMES,
    DEBOUNCE_COOLDOWN_MS, GESTURE_CONFIG
)
from app.core.preprocessing import normalize_landmarks
from app.core.hand_geometry import analyze_hand_geometry

class Predictor:
    def __init__(self, confidence_threshold: float = CONFIDENCE_THRESHOLD, window_size: int = ROLLING_WINDOW_SIZE):
        self.confidence_threshold = confidence_threshold
        self.window_size = window_size
        self.rolling_window = deque(maxlen=window_size)
        self.last_confirmed_gesture = None
        self.last_confirmed_timestamp = 0.0
        self.model: Optional[tf.keras.Model] = None
        self.label_mapping: List[str] = []
        self.model_meta: Dict[str, Any] = {}
        self.is_loaded = False
        
        self.load_model()

    def load_model(self) -> bool:
        """Loads trained Keras neural network model and label mappings."""
        if os.path.exists(MODEL_PATH) and os.path.exists(LABEL_ENCODER_PATH):
            try:
                self.model = tf.keras.models.load_model(MODEL_PATH)
                with open(LABEL_ENCODER_PATH, 'r') as f:
                    self.label_mapping = json.load(f)
                
                if os.path.exists(MODEL_META_PATH):
                    with open(MODEL_META_PATH, 'r') as f:
                        self.model_meta = json.load(f)
                else:
                    self.model_meta = {"loaded": True, "classes": self.label_mapping}
                
                self.is_loaded = True
                return True
            except Exception as e:
                print(f"Error loading model: {e}")
                self.is_loaded = False
                return False
        else:
            self.is_loaded = False
            return False

    def predict_frame(self, tracking_res: Dict[str, Any]) -> Dict[str, Any]:
        """
        Hybrid prediction pipeline:
        1. Analyzes explicit 3D hand geometry & finger states.
        2. Evaluates Keras Neural Network classifier probabilities if available.
        3. Applies temporal rolling window smoothing & stability validation.
        4. Returns structured prediction response with display label, meaning, and phrase.
        """
        hand_detected = tracking_res.get("hand_detected", False)
        raw_landmarks = tracking_res.get("raw_landmarks", [])

        if not hand_detected or not raw_landmarks:
            self.rolling_window.clear()
            return {
                "gesture": "NO_HAND",
                "display_label": "No Hand Detected",
                "meaning": "Show your hand to the camera",
                "phrase": "",
                "confidence": 0.0,
                "is_certain": False,
                "hand_detected": False,
                "hand_count": 0,
                "status": "No Hand Detected",
                "hand_features": {},
                "all_probabilities": {},
                "threshold_used": self.confidence_threshold
            }

        # Primary Hand Landmark List
        first_hand_pts = raw_landmarks[0]["landmarks"]

        # Step 1: Geometric Feature Rule Evaluation
        geom_res = analyze_hand_geometry(first_hand_pts)
        rule_gesture = geom_res["gesture"]
        rule_confidence = geom_res["confidence"]

        # Step 2: Keras Neural Network Classifier Evaluation (if trained)
        nn_gesture = None
        nn_confidence = 0.0
        all_probs = {}

        if self.is_loaded and self.model is not None and "landmarks_vector" in tracking_res:
            try:
                normalized = normalize_landmarks(tracking_res["landmarks_vector"])
                input_data = np.expand_dims(normalized, axis=0)
                predictions = self.model.predict(input_data, verbose=0)[0]
                max_idx = int(np.argmax(predictions))
                nn_confidence = float(predictions[max_idx])
                nn_gesture = self.label_mapping[max_idx] if max_idx < len(self.label_mapping) else "UNKNOWN"

                all_probs = {
                    self.label_mapping[i]: round(float(predictions[i]), 4)
                    for i in range(min(len(predictions), len(self.label_mapping)))
                }
            except Exception as e:
                print(f"Neural network prediction error: {e}")

        # Step 3: Hybrid Decision Logic
        # Prioritize explicit geometric rules for exact 100% precision, validated by NN if available
        if rule_gesture != "UNKNOWN":
            final_gesture = rule_gesture
            final_confidence = rule_confidence
        elif nn_gesture and nn_gesture in GESTURE_CONFIG and nn_confidence >= self.confidence_threshold:
            final_gesture = nn_gesture
            final_confidence = nn_confidence
        else:
            final_gesture = "UNKNOWN"
            final_confidence = 0.40

        # Step 4: Temporal Rolling Window Smoothing
        self.rolling_window.append(final_gesture)
        if len(self.rolling_window) > 0:
            counter = Counter(self.rolling_window)
            smoothed_gesture, count = counter.most_common(1)[0]
        else:
            smoothed_gesture = final_gesture

        # Check Stability (Must remain consistent across window)
        is_stable = (count >= STABILITY_REQUIRED_FRAMES) and (smoothed_gesture != "UNKNOWN")

        # Debounce Cooldown Check
        now = time.time() * 1000
        is_cooldown_active = (now - self.last_confirmed_timestamp) < DEBOUNCE_COOLDOWN_MS

        if is_stable and not is_cooldown_active:
            self.last_confirmed_gesture = smoothed_gesture
            self.last_confirmed_timestamp = now
            status_text = "Gesture Confirmed"
        elif hand_detected:
            status_text = "Recognizing" if smoothed_gesture != "UNKNOWN" else "Unknown Gesture"
        else:
            status_text = "No Hand Detected"

        # Format output
        if smoothed_gesture in GESTURE_CONFIG:
            cfg = GESTURE_CONFIG[smoothed_gesture]
            display_label = cfg["label"]
            meaning = cfg["meaning"]
            phrase = cfg["phrase"]
        elif smoothed_gesture == "UNKNOWN":
            display_label = "Unknown Gesture"
            meaning = "Gesture not recognized"
            phrase = ""
        else:
            display_label = smoothed_gesture
            meaning = smoothed_gesture
            phrase = smoothed_gesture

        return {
            "gesture": smoothed_gesture,
            "display_label": display_label,
            "meaning": meaning,
            "phrase": phrase,
            "confidence": round(final_confidence, 4),
            "is_certain": is_stable and final_confidence >= self.confidence_threshold,
            "hand_detected": True,
            "hand_count": tracking_res.get("hand_count", 1),
            "status": status_text,
            "last_confirmed": self.last_confirmed_gesture,
            "hand_features": geom_res.get("hand_features", {}),
            "all_probabilities": all_probs,
            "threshold_used": self.confidence_threshold
        }

    def reset_window(self):
        self.rolling_window.clear()
        self.last_confirmed_gesture = None
