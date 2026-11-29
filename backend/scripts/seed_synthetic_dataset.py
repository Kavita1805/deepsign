import os
import sys
import numpy as np
import pandas as pd

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.core.config import DATASET_CSV, PROCESSED_DATA_DIR, SUPPORTED_GESTURE_CLASSES

def generate_gesture_landmark_shape(gesture_key: str) -> np.ndarray:
    """
    Generates realistic 21-landmark (3D x, y, z) vector templates for target gesture classes.
    """
    landmarks = np.zeros((21, 3), dtype=np.float32)
    landmarks[0] = [0.0, 0.0, 0.0] # Wrist

    mcp_y, pip_y, dip_y, tip_y = 0.3, 0.5, 0.65, 0.8
    mcp_xs = [-0.15, -0.05, 0.05, 0.15]

    if gesture_key == "OPEN_PALM":
        landmarks[1:5] = [[-0.2, 0.1, 0.0], [-0.3, 0.2, 0.0], [-0.35, 0.3, 0.0], [-0.4, 0.4, 0.0]]
        for idx, finger in enumerate(range(4)):
            base = 5 + finger * 4
            x = mcp_xs[idx]
            landmarks[base] = [x, mcp_y, 0.0]
            landmarks[base+1] = [x * 1.1, pip_y, 0.0]
            landmarks[base+2] = [x * 1.15, dip_y, 0.0]
            landmarks[base+3] = [x * 1.2, tip_y, 0.0]

    elif gesture_key == "THUMBS_UP":
        landmarks[1:5] = [[-0.1, -0.15, 0.0], [-0.15, -0.3, 0.0], [-0.18, -0.45, 0.0], [-0.2, -0.6, 0.0]]
        for idx, finger in enumerate(range(4)):
            base = 5 + finger * 4
            x = mcp_xs[idx]
            landmarks[base] = [x, mcp_y, 0.0]
            landmarks[base+1] = [x, mcp_y + 0.1, 0.05]
            landmarks[base+2] = [x, mcp_y + 0.05, 0.08]
            landmarks[base+3] = [x, mcp_y, 0.1]

    elif gesture_key == "THUMBS_DOWN":
        landmarks[1:5] = [[-0.1, 0.15, 0.0], [-0.15, 0.3, 0.0], [-0.18, 0.45, 0.0], [-0.2, 0.6, 0.0]]
        for idx, finger in enumerate(range(4)):
            base = 5 + finger * 4
            x = mcp_xs[idx]
            landmarks[base] = [x, -mcp_y, 0.0]
            landmarks[base+1] = [x, -mcp_y - 0.1, 0.05]
            landmarks[base+2] = [x, -mcp_y - 0.05, 0.08]
            landmarks[base+3] = [x, -mcp_y, 0.1]

    elif gesture_key == "FIST":
        landmarks[1:5] = [[-0.1, 0.15, 0.0], [-0.05, 0.2, 0.05], [0.0, 0.2, 0.1], [0.05, 0.2, 0.1]]
        for idx, finger in enumerate(range(4)):
            base = 5 + finger * 4
            x = mcp_xs[idx]
            landmarks[base] = [x, mcp_y, 0.0]
            landmarks[base+1] = [x, mcp_y + 0.1, 0.05]
            landmarks[base+2] = [x, mcp_y + 0.05, 0.08]
            landmarks[base+3] = [x, mcp_y, 0.1]

    elif gesture_key == "PEACE":
        landmarks[1:5] = [[-0.1, 0.15, 0.0], [-0.05, 0.2, 0.05], [0.0, 0.2, 0.1], [0.05, 0.2, 0.1]]
        landmarks[5:9] = [[-0.1, mcp_y, 0.0], [-0.15, pip_y, 0.0], [-0.2, dip_y, 0.0], [-0.25, tip_y, 0.0]]
        landmarks[9:13] = [[0.0, mcp_y, 0.0], [0.05, pip_y, 0.0], [0.1, dip_y, 0.0], [0.15, tip_y, 0.0]]
        for finger in [2, 3]:
            base = 5 + finger * 4
            x = mcp_xs[finger]
            landmarks[base] = [x, mcp_y, 0.0]
            landmarks[base+1] = [x, mcp_y + 0.1, 0.05]
            landmarks[base+2] = [x, mcp_y + 0.05, 0.08]
            landmarks[base+3] = [x, mcp_y, 0.1]

    elif gesture_key == "OK_SIGN":
        landmarks[1:5] = [[-0.1, 0.2, 0.0], [-0.05, 0.35, 0.0], [0.0, 0.45, 0.0], [0.02, 0.5, 0.0]]
        landmarks[5:9] = [[-0.05, mcp_y, 0.0], [-0.02, 0.4, 0.0], [0.0, 0.48, 0.0], [0.02, 0.5, 0.0]]
        for idx, finger in enumerate([1, 2, 3]):
            base = 5 + finger * 4
            x = mcp_xs[finger]
            landmarks[base] = [x, mcp_y, 0.0]
            landmarks[base+1] = [x * 1.1, pip_y, 0.0]
            landmarks[base+2] = [x * 1.15, dip_y, 0.0]
            landmarks[base+3] = [x * 1.2, tip_y, 0.0]

    elif gesture_key == "I_LOVE_YOU":
        landmarks[1:5] = [[-0.2, 0.1, 0.0], [-0.3, 0.2, 0.0], [-0.35, 0.3, 0.0], [-0.4, 0.4, 0.0]]
        landmarks[5:9] = [[-0.05, mcp_y, 0.0], [-0.05, pip_y, 0.0], [-0.05, dip_y, 0.0], [-0.05, tip_y, 0.0]]
        for finger in [1, 2]:
            base = 5 + finger * 4
            x = mcp_xs[finger]
            landmarks[base] = [x, mcp_y, 0.0]
            landmarks[base+1] = [x, mcp_y + 0.1, 0.05]
            landmarks[base+2] = [x, mcp_y + 0.05, 0.08]
            landmarks[base+3] = [x, mcp_y, 0.1]
        landmarks[17:21] = [[0.15, mcp_y, 0.0], [0.2, pip_y, 0.0], [0.25, dip_y, 0.0], [0.3, tip_y, 0.0]]

    elif gesture_key == "CALL_ME":
        landmarks[1:5] = [[-0.2, 0.1, 0.0], [-0.3, 0.2, 0.0], [-0.35, 0.3, 0.0], [-0.4, 0.4, 0.0]]
        for finger in [0, 1, 2]:
            base = 5 + finger * 4
            x = mcp_xs[finger]
            landmarks[base] = [x, mcp_y, 0.0]
            landmarks[base+1] = [x, mcp_y + 0.1, 0.05]
            landmarks[base+2] = [x, mcp_y + 0.05, 0.08]
            landmarks[base+3] = [x, mcp_y, 0.1]
        landmarks[17:21] = [[0.15, mcp_y, 0.0], [0.2, pip_y, 0.0], [0.25, dip_y, 0.0], [0.3, tip_y, 0.0]]

    return landmarks.flatten()

def seed_synthetic_dataset(samples_per_class: int = 60):
    os.makedirs(PROCESSED_DATA_DIR, exist_ok=True)
    rows = []

    print(f"Generating synthetic baseline dataset for {len(SUPPORTED_GESTURE_CLASSES)} gesture classes...")

    for cls in SUPPORTED_GESTURE_CLASSES:
        base_vector = generate_gesture_landmark_shape(cls)
        full_base = np.zeros(126, dtype=np.float32)
        full_base[:63] = base_vector

        for _ in range(samples_per_class):
            noise = np.random.normal(0, 0.015, size=126).astype(np.float32)
            noise[0:3] = np.random.normal(0, 0.003, size=3)
            sample_vec = full_base + noise
            rows.append([cls] + sample_vec.tolist())

    feature_cols = [f"f{i}" for i in range(126)]
    columns = ["label"] + feature_cols
    df = pd.DataFrame(rows, columns=columns)
    df.to_csv(DATASET_CSV, index=False)
    print(f"Successfully saved seed dataset at {DATASET_CSV} with {len(df)} total samples.")

if __name__ == "__main__":
    seed_synthetic_dataset()
