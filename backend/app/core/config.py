import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Data Paths
DATA_DIR = os.path.join(BASE_DIR, "data")
RAW_DATA_DIR = os.path.join(DATA_DIR, "raw")
PROCESSED_DATA_DIR = os.path.join(DATA_DIR, "processed")
CUSTOM_DATA_DIR = os.path.join(DATA_DIR, "custom")
REFERENCE_DATA_DIR = os.path.join(DATA_DIR, "reference")
TRAINED_MODELS_DIR = os.path.join(DATA_DIR, "trained_models")

# File Paths
DATASET_CSV = os.path.join(PROCESSED_DATA_DIR, "dataset.csv")
MODEL_PATH = os.path.join(TRAINED_MODELS_DIR, "sign_model.keras")
LABEL_ENCODER_PATH = os.path.join(TRAINED_MODELS_DIR, "label_encoder.json")
MODEL_META_PATH = os.path.join(TRAINED_MODELS_DIR, "model_meta.json")
DB_PATH = os.path.join(DATA_DIR, "deepsign_history.db")

# Ensure directories exist
for path in [RAW_DATA_DIR, PROCESSED_DATA_DIR, CUSTOM_DATA_DIR, REFERENCE_DATA_DIR, TRAINED_MODELS_DIR]:
    os.makedirs(path, exist_ok=True)

# Default ML Parameters
CONFIDENCE_THRESHOLD = 0.60
ROLLING_WINDOW_SIZE = 5
STABILITY_REQUIRED_FRAMES = 3 # Consecutive frames needed for stable prediction
DEBOUNCE_COOLDOWN_MS = 1500 # Cooldown to prevent duplicate auto-appends
NUM_HAND_LANDMARKS = 21
NUM_FEATURES_PER_HAND = 63 # 21 points * (x, y, z)
TOTAL_FEATURES = 126 # Support 2 hands (63 * 2)

# Gesture Vocabulary Configuration
GESTURE_CONFIG = {
    "THUMBS_UP": {
        "label": "Thumbs Up",
        "phrase": "Good",
        "meaning": "Positive / Good",
        "instruction": "Point thumb straight UP with fingers curled into a fist."
    },
    "THUMBS_DOWN": {
        "label": "Thumbs Down",
        "phrase": "Bad",
        "meaning": "Negative / Dislike",
        "instruction": "Point thumb straight DOWN with fingers curled into a fist."
    },
    "I_LOVE_YOU": {
        "label": "I Love You",
        "phrase": "I Love You",
        "meaning": "I Love You",
        "instruction": "Extend Thumb, Index, and Pinky fingers; curl Middle and Ring fingers."
    },
    "OPEN_PALM": {
        "label": "Hello / Stop",
        "phrase": "Hello",
        "meaning": "Hello or Stop",
        "instruction": "Extend all 5 fingers straight up with palm facing forward."
    },
    "PEACE": {
        "label": "Peace",
        "phrase": "Peace",
        "meaning": "Peace / Victory",
        "instruction": "Extend Index and Middle fingers in a V shape; curl Ring and Pinky fingers."
    },
    "OK_SIGN": {
        "label": "OK",
        "phrase": "Okay",
        "meaning": "Okay / Fine",
        "instruction": "Touch Thumb tip to Index tip in a circle; extend Middle, Ring, and Pinky fingers."
    },
    "FIST": {
        "label": "Fist",
        "phrase": "Yes",
        "meaning": "Yes / Confirm",
        "instruction": "Curl all 4 fingers into your palm with thumb folded across."
    },
    "CALL_ME": {
        "label": "Call Me",
        "phrase": "Call Me",
        "meaning": "Call Me",
        "instruction": "Extend Thumb and Pinky fingers outwards; curl Index, Middle, and Ring fingers."
    }
}

SUPPORTED_GESTURE_CLASSES = list(GESTURE_CONFIG.keys())

ALPHABET_VOCAB = [chr(i) for i in range(ord('A'), ord('Z') + 1)]
WORD_VOCAB = [cfg["phrase"] for cfg in GESTURE_CONFIG.values()]
