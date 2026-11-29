import cv2
import numpy as np
import base64
import os
import urllib.request
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision
from typing import Tuple, List, Optional, Dict, Any

TASK_MODEL_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "data", "hand_landmarker.task"))

class HandTracker:
    def __init__(self, max_num_hands: int = 2, min_detection_confidence: float = 0.5):
        self.max_num_hands = max_num_hands
        self.landmarker = None
        self._init_landmarker(min_detection_confidence)

    def _init_landmarker(self, min_confidence: float):
        if not os.path.exists(TASK_MODEL_PATH):
            os.makedirs(os.path.dirname(TASK_MODEL_PATH), exist_ok=True)
            url = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
            try:
                urllib.request.urlretrieve(url, TASK_MODEL_PATH)
            except Exception as e:
                print(f"Error downloading hand_landmarker.task: {e}")

        if os.path.exists(TASK_MODEL_PATH):
            try:
                base_options = mp_python.BaseOptions(model_asset_path=TASK_MODEL_PATH)
                options = vision.HandLandmarkerOptions(
                    base_options=base_options,
                    running_mode=vision.RunningMode.IMAGE,
                    num_hands=self.max_num_hands,
                    min_hand_detection_confidence=min_confidence
                )
                self.landmarker = vision.HandLandmarker.create_from_options(options)
            except Exception as e:
                print(f"Error initializing MediaPipe HandLandmarker: {e}")
                self.landmarker = None

    def decode_base64_image(self, base64_str: str) -> Optional[np.ndarray]:
        try:
            if "," in base64_str:
                base64_str = base64_str.split(",")[1]
            image_bytes = base64.b64decode(base64_str)
            nparr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            return frame
        except Exception as e:
            print(f"Error decoding base64 image: {e}")
            return None

    def process_frame(self, frame: np.ndarray) -> Dict[str, Any]:
        """
        Processes a BGR image frame and extracts hand landmarks using MediaPipe Tasks API.
        Returns normalized landmark vectors (126 elements for 2 hands) and raw pixel landmarks.
        """
        h, w, c = frame.shape
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)

        raw_landmarks = []
        hand_count = 0
        landmarks_vector = np.zeros(126, dtype=np.float32)

        if self.landmarker is not None:
            try:
                results = self.landmarker.detect(mp_image)
                if results.hand_landmarks:
                    hand_count = len(results.hand_landmarks)
                    for hand_idx, hand_lms in enumerate(results.hand_landmarks):
                        if hand_idx >= 2:
                            break
                        hand_pts = []
                        coords = []
                        for lm in hand_lms:
                            coords.extend([lm.x, lm.y, lm.z])
                            hand_pts.append({
                                "x": float(lm.x),
                                "y": float(lm.y),
                                "z": float(lm.z),
                                "pixel_x": int(lm.x * w),
                                "pixel_y": int(lm.y * h)
                            })
                        raw_landmarks.append({
                            "hand_index": hand_idx,
                            "landmarks": hand_pts
                        })
                        start_offset = hand_idx * 63
                        landmarks_vector[start_offset:start_offset + 63] = coords
            except Exception as e:
                print(f"MediaPipe detection error: {e}")

        return {
            "hand_detected": hand_count > 0,
            "hand_count": hand_count,
            "landmarks_vector": landmarks_vector.tolist(),
            "raw_landmarks": raw_landmarks,
            "frame_shape": {"width": w, "height": h}
        }

    def close(self):
        if self.landmarker:
            try:
                self.landmarker.close()
            except Exception:
                pass
