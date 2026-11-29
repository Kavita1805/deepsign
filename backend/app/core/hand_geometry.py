import numpy as np
from typing import Dict, Any, List, Optional, Tuple
from app.core.config import GESTURE_CONFIG

def analyze_hand_geometry(landmarks: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Analyzes 21 3D hand landmark coordinates (x, y, z) to compute explicit geometric features:
    - Finger extension states
    - Joint angles & Euclidean distances
    - Palm orientation & Thumb direction
    - Rule-based deterministic gesture classification
    """
    if not landmarks or len(landmarks) < 21:
        return {
            "gesture": "NO_HAND",
            "display_label": "No Hand Detected",
            "meaning": "Show your hand to the camera",
            "phrase": "",
            "confidence": 0.0,
            "is_certain": False,
            "hand_features": {}
        }

    # Extract landmark coordinates into NumPy array (21 x 3)
    pts = np.array([[lm["x"], lm["y"], lm.get("z", 0.0)] for lm in landmarks[:21]], dtype=np.float32)

    wrist = pts[0]
    thumb_cmc, thumb_mcp, thumb_ip, thumb_tip = pts[1], pts[2], pts[3], pts[4]
    index_mcp, index_pip, index_dip, index_tip = pts[5], pts[6], pts[7], pts[8]
    middle_mcp, middle_pip, middle_dip, middle_tip = pts[9], pts[10], pts[11], pts[12]
    ring_mcp, ring_pip, ring_dip, ring_tip = pts[13], pts[14], pts[15], pts[16]
    pinky_mcp, pinky_pip, pinky_dip, pinky_tip = pts[17], pts[18], pts[19], pts[20]

    # Hand scale (distance from wrist to middle MCP)
    hand_size = np.linalg.norm(middle_mcp - wrist) + 1e-6

    # Function to check if a finger is extended relative to its MCP joint
    def is_finger_extended(tip, dip, pip, mcp):
        dist_tip_wrist = np.linalg.norm(tip - wrist)
        dist_pip_wrist = np.linalg.norm(pip - wrist)
        # Finger is extended if tip is significantly further from wrist than PIP
        return dist_tip_wrist > dist_pip_wrist * 1.05 and tip[1] < pip[1] + 0.05

    index_ext = is_finger_extended(index_tip, index_dip, index_pip, index_mcp)
    middle_ext = is_finger_extended(middle_tip, middle_dip, middle_pip, middle_mcp)
    ring_ext = is_finger_extended(ring_tip, ring_dip, ring_pip, ring_mcp)
    pinky_ext = is_finger_extended(pinky_tip, pinky_dip, pinky_pip, pinky_mcp)

    # Thumb extension: tip distance to index MCP / wrist
    dist_thumb_index_mcp = np.linalg.norm(thumb_tip - index_mcp)
    thumb_ext = dist_thumb_index_mcp > hand_size * 0.45

    # Distance between Thumb tip and Index tip (for OK sign)
    dist_thumb_index_tips = np.linalg.norm(thumb_tip - index_tip) / hand_size

    # Thumb direction (Y-axis: smaller Y means higher up in screen coordinates)
    thumb_pointing_up = thumb_tip[1] < thumb_ip[1] and thumb_ip[1] < thumb_mcp[1]
    thumb_pointing_down = thumb_tip[1] > thumb_ip[1] and thumb_ip[1] > thumb_mcp[1]

    hand_features = {
        "thumb_ext": bool(thumb_ext),
        "index_ext": bool(index_ext),
        "middle_ext": bool(middle_ext),
        "ring_ext": bool(ring_ext),
        "pinky_ext": bool(pinky_ext),
        "dist_thumb_index_tips": float(dist_thumb_index_tips),
        "thumb_pointing_up": bool(thumb_pointing_up),
        "thumb_pointing_down": bool(thumb_pointing_down)
    }

    # Count extended fingers among 4 main fingers
    num_fingers_ext = sum([index_ext, middle_ext, ring_ext, pinky_ext])

    # Rule-Based Deterministic Classification
    classified_gesture = "UNKNOWN"
    confidence = 0.50

    # 1. THUMBS_UP: Thumb pointing UP, all 4 fingers folded
    if thumb_pointing_up and num_fingers_ext == 0:
        classified_gesture = "THUMBS_UP"
        confidence = 0.95

    # 2. THUMBS_DOWN: Thumb pointing DOWN, all 4 fingers folded
    elif thumb_pointing_down and num_fingers_ext == 0:
        classified_gesture = "THUMBS_DOWN"
        confidence = 0.95

    # 3. OK_SIGN: Thumb tip and Index tip touching (distance < 0.25), and Middle, Ring, Pinky extended
    elif dist_thumb_index_tips < 0.35 and middle_ext and ring_ext and pinky_ext:
        classified_gesture = "OK_SIGN"
        confidence = 0.92

    # 4. PEACE: Index & Middle extended, Ring & Pinky folded
    elif index_ext and middle_ext and not ring_ext and not pinky_ext:
        classified_gesture = "PEACE"
        confidence = 0.94

    # 5. I_LOVE_YOU: Thumb, Index, Pinky extended; Middle & Ring folded
    elif thumb_ext and index_ext and pinky_ext and not middle_ext and not ring_ext:
        classified_gesture = "I_LOVE_YOU"
        confidence = 0.95

    # 6. OPEN_PALM: All 4 fingers extended (and thumb extended or out)
    elif num_fingers_ext >= 4:
        classified_gesture = "OPEN_PALM"
        confidence = 0.96

    # 7. CALL_ME: Thumb & Pinky extended; Index, Middle, Ring folded
    elif thumb_ext and pinky_ext and not index_ext and not middle_ext and not ring_ext:
        classified_gesture = "CALL_ME"
        confidence = 0.93

    # 8. FIST: All 4 fingers folded, thumb tucked or neutral
    elif num_fingers_ext == 0 and not thumb_pointing_up and not thumb_pointing_down:
        classified_gesture = "FIST"
        confidence = 0.90

    # Format result output
    if classified_gesture in GESTURE_CONFIG:
        cfg = GESTURE_CONFIG[classified_gesture]
        return {
            "gesture": classified_gesture,
            "display_label": cfg["label"],
            "meaning": cfg["meaning"],
            "phrase": cfg["phrase"],
            "confidence": confidence,
            "is_certain": True,
            "hand_features": hand_features
        }
    else:
        return {
            "gesture": "UNKNOWN",
            "display_label": "Unknown Gesture",
            "meaning": "Gesture not recognized",
            "phrase": "",
            "confidence": 0.40,
            "is_certain": False,
            "hand_features": hand_features
        }
