import os
import sys
import json
import numpy as np
import pandas as pd
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_recall_fscore_support
import tensorflow as tf

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.core.config import DATASET_CSV, MODEL_PATH, LABEL_ENCODER_PATH
from app.core.preprocessing import normalize_landmarks

def evaluate():
    if not os.path.exists(MODEL_PATH) or not os.path.exists(LABEL_ENCODER_PATH):
        print("Model or label encoder files not found.")
        return

    if not os.path.exists(DATASET_CSV):
        print(f"Dataset not found at {DATASET_CSV}.")
        return

    print("Loading model and dataset for evaluation...")
    model = tf.keras.models.load_model(MODEL_PATH)
    with open(LABEL_ENCODER_PATH, 'r') as f:
        unique_labels = json.load(f)

    df = pd.read_csv(DATASET_CSV)
    X = df.iloc[:, 1:].values.astype(np.float32)
    y_raw = df.iloc[:, 0].values

    X_norm = np.array([normalize_landmarks(row) for row in X], dtype=np.float32)
    label_to_idx = {label: idx for idx, label in enumerate(unique_labels)}
    
    # Filter only known labels
    valid_indices = [i for i, l in enumerate(y_raw) if l in label_to_idx]
    if not valid_indices:
        print("No valid labels found matching model classes.")
        return

    X_norm = X_norm[valid_indices]
    y_true = np.array([label_to_idx[y_raw[i]] for i in valid_indices], dtype=np.int32)

    preds_prob = model.predict(X_norm)
    y_pred = np.argmax(preds_prob, axis=1)

    acc = accuracy_score(y_true, y_pred)
    prec, rec, f1, _ = precision_recall_fscore_support(y_true, y_pred, average='weighted', zero_division=0)

    print("\n================ EVALUATION SUMMARY ================")
    print(f"Total Samples Evaluated: {len(y_true)}")
    print(f"Accuracy : {acc*100:.2f}%")
    print(f"Precision: {prec:.4f}")
    print(f"Recall   : {rec:.4f}")
    print(f"F1-Score : {f1:.4f}")
    print("====================================================\n")

if __name__ == "__main__":
    evaluate()
