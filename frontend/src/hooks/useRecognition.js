import { useState, useEffect, useRef, useCallback } from 'react';
import { recognizeFrame } from '../services/api';
import { DEFAULT_CONFIDENCE_THRESHOLD } from '../utils/constants';

export function useRecognition(isStreaming, captureFrameBase64, mode = 'live', customThreshold = null) {
  const [currentPrediction, setCurrentPrediction] = useState({
    sign: 'Waiting for stream...',
    raw_sign: null,
    confidence: 0,
    is_certain: false,
    hand_detected: false,
    hand_count: 0,
    landmarks: [],
    all_probabilities: {}
  });

  const [predictionHistory, setPredictionHistory] = useState([]);
  const [isBackendConnected, setIsBackendConnected] = useState(true);
  const [backendError, setBackendError] = useState(null);
  const intervalRef = useRef(null);

  const processSingleFrame = useCallback(async () => {
    if (!isStreaming) return;
    const frameBase64 = captureFrameBase64();
    if (!frameBase64) return;

    try {
      const res = await recognizeFrame(
        frameBase64, 
        customThreshold || DEFAULT_CONFIDENCE_THRESHOLD, 
        mode, 
        false
      );

      setCurrentPrediction(res);
      setIsBackendConnected(true);
      setBackendError(null);

      // Add to prediction history ticker if valid high-confidence sign
      if (res.is_certain && res.sign && !['Uncertain Sign', 'No Hand Detected', 'Model Not Trained'].includes(res.sign)) {
        setPredictionHistory(prev => {
          if (prev.length > 0 && prev[0].sign === res.sign) return prev;
          return [{ sign: res.sign, confidence: res.confidence, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 15)];
        });
      }
    } catch (err) {
      console.warn("Backend recognition request failed:", err);
      setIsBackendConnected(false);
      setBackendError(err.message || "Failed to reach backend API server.");
    }
  }, [isStreaming, captureFrameBase64, customThreshold, mode]);

  useEffect(() => {
    if (isStreaming) {
      intervalRef.current = setInterval(processSingleFrame, 200); // 5 FPS
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setCurrentPrediction({
        sign: 'Camera Stopped',
        confidence: 0,
        is_certain: false,
        hand_detected: false,
        hand_count: 0,
        landmarks: [],
        all_probabilities: {}
      });
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isStreaming, processSingleFrame]);

  return {
    currentPrediction,
    predictionHistory,
    isBackendConnected,
    backendError,
    clearPredictionHistory: () => setPredictionHistory([])
  };
}
