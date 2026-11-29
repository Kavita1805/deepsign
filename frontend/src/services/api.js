import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getModelStatus = async () => {
  const response = await api.get('/model/status');
  return response.data;
};

export const getModelClasses = async () => {
  const response = await api.get('/model/classes');
  return response.data;
};

export const recognizeFrame = async (image_base64, confidence_threshold = null, mode = "live", save_to_history = false, sentence = null) => {
  const response = await api.post('/recognize', {
    image_base64,
    confidence_threshold,
    mode,
    save_to_history,
    sentence
  });
  return response.data;
};

export const recognizeVideo = async (formData) => {
  const response = await axios.post(`${API_BASE_URL}/recognize/video`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 60000, // 60s for video processing
  });
  return response.data;
};

export const collectSample = async (label, landmarks_vector) => {
  const response = await api.post('/dataset/collect', { label, landmarks_vector });
  return response.data;
};

export const getDatasetStats = async () => {
  const response = await api.get('/dataset/stats');
  return response.data;
};

export const triggerTraining = async (epochs = 30) => {
  const response = await api.post(`/train?epochs=${epochs}`);
  return response.data;
};

export const getTrainingStatus = async () => {
  const response = await api.get('/train/status');
  return response.data;
};

export const getHistory = async (limit = 50) => {
  const response = await api.get(`/history?limit=${limit}`);
  return response.data;
};

export const deleteHistoryEntry = async (id) => {
  const response = await api.delete(`/history/${id}`);
  return response.data;
};

export const clearHistory = async () => {
  const response = await api.delete('/history');
  return response.data;
};

export default api;
