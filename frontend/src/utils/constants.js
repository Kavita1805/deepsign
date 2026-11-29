export const API_BASE_URL = 'http://127.0.0.1:8000/api';

export const GESTURE_CONFIG = {
  "THUMBS_UP": {
    label: "Thumbs Up",
    phrase: "Good",
    meaning: "Positive / Good",
    icon: "👍",
    instruction: "Point thumb straight UP with fingers curled into a fist."
  },
  "THUMBS_DOWN": {
    label: "Thumbs Down",
    phrase: "Bad",
    meaning: "Negative / Dislike",
    icon: "👎",
    instruction: "Point thumb straight DOWN with fingers curled into a fist."
  },
  "I_LOVE_YOU": {
    label: "I Love You",
    phrase: "I Love You",
    meaning: "I Love You",
    icon: "🤟",
    instruction: "Extend Thumb, Index, and Pinky fingers; curl Middle and Ring fingers."
  },
  "OPEN_PALM": {
    label: "Hello / Stop",
    phrase: "Hello",
    meaning: "Hello or Stop",
    icon: "✋",
    instruction: "Extend all 5 fingers straight up with palm facing forward."
  },
  "PEACE": {
    label: "Peace",
    phrase: "Peace",
    meaning: "Peace / Victory",
    icon: "✌️",
    instruction: "Extend Index and Middle fingers in a V shape; curl Ring and Pinky fingers."
  },
  "OK_SIGN": {
    label: "OK",
    phrase: "Okay",
    meaning: "Okay / Fine",
    icon: "👌",
    instruction: "Touch Thumb tip to Index tip in a circle; extend Middle, Ring, and Pinky fingers."
  },
  "FIST": {
    label: "Fist",
    phrase: "Yes",
    meaning: "Yes / Confirm",
    icon: "✊",
    instruction: "Curl all 4 fingers into your palm with thumb folded across."
  },
  "CALL_ME": {
    label: "Call Me",
    phrase: "Call Me",
    meaning: "Call Me",
    icon: "🤙",
    instruction: "Extend Thumb and Pinky fingers outwards; curl Index, Middle, and Ring fingers."
  }
};

export const SUPPORTED_GESTURES = Object.keys(GESTURE_CONFIG);

export const ALPHABET_LIST = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i));

export const WORD_LIST = Object.values(GESTURE_CONFIG).map(g => g.phrase);

export const DEFAULT_CONFIDENCE_THRESHOLD = 0.60;
