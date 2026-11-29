import numpy as np
from typing import List, Union

def normalize_landmarks(raw_vector: Union[List[float], np.ndarray]) -> np.ndarray:
    """
    Normalizes a 126-element landmark vector (2 hands * 21 landmarks * 3 coordinates).
    Translates wrist to (0,0,0) for each hand and scales by maximum Euclidean distance
    from the wrist to achieve translation and scale invariance.
    """
    vector = np.array(raw_vector, dtype=np.float32)
    if len(vector) != 126:
        # If vector is 63, pad to 126
        if len(vector) == 63:
            padded = np.zeros(126, dtype=np.float32)
            padded[:63] = vector
            vector = padded
        else:
            # Resize or pad
            vector = np.pad(vector[:126], (0, max(0, 126 - len(vector))), mode='constant')

    normalized_vector = np.zeros(126, dtype=np.float32)

    # Process hand 1 (indices 0 to 63)
    hand1 = vector[:63].reshape(21, 3)
    if np.any(hand1):
        wrist1 = hand1[0].copy()
        hand1_centered = hand1 - wrist1
        # Calculate maximum distance from wrist
        distances = np.linalg.norm(hand1_centered, axis=1)
        max_dist = np.max(distances)
        if max_dist > 1e-6:
            hand1_normalized = hand1_centered / max_dist
        else:
            hand1_normalized = hand1_centered
        normalized_vector[:63] = hand1_normalized.flatten()

    # Process hand 2 (indices 63 to 126)
    hand2 = vector[63:126].reshape(21, 3)
    if np.any(hand2):
        wrist2 = hand2[0].copy()
        hand2_centered = hand2 - wrist2
        distances2 = np.linalg.norm(hand2_centered, axis=1)
        max_dist2 = np.max(distances2)
        if max_dist2 > 1e-6:
            hand2_normalized = hand2_centered / max_dist2
        else:
            hand2_normalized = hand2_centered
        normalized_vector[63:126] = hand2_normalized.flatten()

    return normalized_vector

def preprocess_sequence(frames_vector: List[List[float]], sequence_length: int = 30) -> np.ndarray:
    """
    Preprocesses a temporal sequence of landmark vectors for dynamic LSTM prediction.
    Pads or truncates sequence to sequence_length x 126.
    """
    normalized_frames = [normalize_landmarks(f) for f in frames_vector]
    n_frames = len(normalized_frames)

    if n_frames == 0:
        return np.zeros((sequence_length, 126), dtype=np.float32)

    if n_frames >= sequence_length:
        # Uniform sampling across sequence
        indices = np.linspace(0, n_frames - 1, sequence_length, dtype=int)
        sampled = [normalized_frames[i] for i in indices]
        return np.array(sampled, dtype=np.float32)
    else:
        # Pad with last frame or zeroes
        arr = np.array(normalized_frames, dtype=np.float32)
        padding = np.zeros((sequence_length - n_frames, 126), dtype=np.float32)
        return np.vstack([arr, padding])
