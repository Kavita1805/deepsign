# DeepSign: Deep Learning Based Sign Language Recognition and Communication System

DeepSign is an end-to-end, AI-powered sign language recognition application that utilizes computer vision and deep learning to recognize hand gestures from a live webcam feed or uploaded video file and convert recognized signs into readable text and spoken speech.

---

## 🌟 Key Features

- **Real-Time Webcam Recognition**: Live hand landmark tracking with MediaPipe Tasks API and Dense Neural Network (DNN) inference.
- **Landmark Overlay Canvas**: Visual HTML5 canvas skeleton rendering 21 3D hand keypoints and skeletal links per hand.
- **Alphabet Recognition Mode (A–Z)**: Character-by-character spelling and text composition.
- **Common Word Vocabulary Mode**: Whole-word recognition for 10 core gestures (`Hello`, `Thank You`, `Yes`, `No`, `Please`, `Help`, `Sorry`, `Good Morning`, `I Love You`, `Welcome`).
- **Sentence Construction Engine**: Append recognized signs, edit, insert punctuation (`.`, `,`, `!`, `?`), undo last word, clear, and copy.
- **Text-to-Speech Synthesis**: Native Web SpeechSynthesis API integration with voice selection, pause, resume, and stop controls.
- **Video File Upload Recognition**: Extracted video frame sequence analysis via OpenCV with timestamp timeline.
- **Interactive Learn & Practice Mode**: Browse sign library with real-time AI gesture matching and score feedback.
- **SQLite History Audit Log**: Persists recognition history locally in `deepsign_history.db`.
- **Model Retraining & Data Collector**: Collect custom landmark samples directly via webcam and trigger background Keras model retraining.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React.js 19 + Vite 8
- **Styling**: Tailwind CSS v4 + Custom Glassmorphism System
- **Icons**: Lucide React Icons
- **HTTP Client**: Axios
- **APIs**: Web MediaDevices API (Webcam), Web SpeechSynthesis API (TTS)

### Backend & AI/ML Pipeline
- **API Server**: Python 3.13 + FastAPI + Uvicorn
- **Computer Vision**: OpenCV + MediaPipe Tasks API (`HandLandmarker`)
- **Deep Learning**: TensorFlow 2.13+ / Keras (Dense DNN Classifier + Extensible LSTM Module)
- **Data & Preprocessing**: NumPy, Pandas, Scikit-learn, Joblib
- **Database**: SQLite3 (`deepsign_history.db`)

---

## 📂 Project Structure

```
c:/Users/kavit/deepseek/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/ (health.py, recognition.py, dataset.py, training.py, history.py)
│   │   ├── core/ (config.py, hand_tracker.py, preprocessing.py, predictor.py, sentence_builder.py, database.py)
│   │   ├── models/ (static_model.py, dynamic_model.py)
│   │   ├── services/ (recognition_service.py, dataset_service.py, history_service.py)
│   │   ├── schemas/ (recognition.py, dataset.py, history.py)
│   │   └── main.py
│   ├── data/
│   │   ├── raw/
│   │   ├── processed/ (dataset.csv)
│   │   ├── custom/
│   │   ├── reference/
│   │   ├── trained_models/ (sign_model.keras, label_encoder.json, model_meta.json, training_history.png)
│   │   ├── hand_landmarker.task
│   │   └── deepsign_history.db
│   ├── scripts/
│   │   ├── seed_synthetic_dataset.py
│   │   ├── train_static_model.py
│   │   ├── train_dynamic_model.py
│   │   └── evaluate_model.py
│   ├── tests/ (test_api.py)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/ (layout, recognition, sentence, dashboard, common)
│   │   ├── pages/ (Dashboard, LiveRecognition, Alphabet, WordRecognition, SentenceBuilderPage, VideoRecognition, LearnSigns, History, About, Settings)
│   │   ├── services/ (api.js, camera.js, speech.js)
│   │   ├── hooks/ (useWebcam.js, useRecognition.js)
│   │   ├── utils/ (constants.js, formatters.js)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Backend Setup & Startup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# (Optional) Seed baseline dataset and train initial model
python scripts/seed_synthetic_dataset.py
python scripts/train_static_model.py

# Start FastAPI server (Port 8000)
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend Setup & Startup

```bash
# Navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start Vite development server (Port 5173)
npm run dev
```

Open your browser at `http://localhost:5173` to interact with DeepSign.

---

## 📊 Model Architecture & Performance

### Static Gesture DNN Architecture
```
Input (126 features: 2 hands * 21 points * 3D coords)
  │
  ├── Dense Layer (128 units, ReLU)
  ├── Batch Normalization + Dropout (0.3)
  ├── Dense Layer (64 units, ReLU)
  ├── Batch Normalization + Dropout (0.3)
  ├── Dense Layer (32 units, ReLU)
  └── Softmax Output Layer (36 classes)
```

- **Metrics**: Evaluated on 1,440 normalized landmark samples.
- **Test Accuracy**: `71.8%` baseline accuracy across 36 classes (A–Z + 10 words).
- **Confusion Matrix & History Curves**: Saved automatically in `backend/data/trained_models/`.

---

## 📝 License & Academic Disclaimer

This application is built as a Computer Science Engineering project specializing in AI & ML. The recognition capabilities are strictly bounded to the trained vocabulary classes.
