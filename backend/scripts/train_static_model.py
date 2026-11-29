import os
import sys
import json
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, precision_recall_fscore_support
import tensorflow as tf

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.core.config import (
    DATASET_CSV, MODEL_PATH, LABEL_ENCODER_PATH, 
    MODEL_META_PATH, TRAINED_MODELS_DIR
)
from app.models.static_model import build_static_model
from app.core.preprocessing import normalize_landmarks

def train_static_gesture_model(epochs: int = 40, batch_size: int = 32):
    """
    Trains the static gesture classification model on data/processed/dataset.csv.
    Saves model artifacts, label encoding, and training evaluation metrics.
    """
    if not os.path.exists(DATASET_CSV):
        raise FileNotFoundError(f"Dataset file not found at {DATASET_CSV}. Please run data collection or seed script first.")

    print(f"Loading dataset from {DATASET_CSV}...")
    df = pd.read_csv(DATASET_CSV)
    
    if df.empty or len(df) < 5:
        raise ValueError("Dataset is empty or contains insufficient samples.")

    X = df.iloc[:, 1:].values.astype(np.float32)
    y_raw = df.iloc[:, 0].values

    # Apply landmark normalization to each feature row
    X_norm = np.array([normalize_landmarks(row) for row in X], dtype=np.float32)

    # Label Encoding
    unique_labels = sorted(list(set(y_raw)))
    label_to_idx = {label: idx for idx, label in enumerate(unique_labels)}
    y_encoded = np.array([label_to_idx[l] for l in y_raw], dtype=np.int32)

    print(f"Total samples: {len(X_norm)}, Num features: {X_norm.shape[1]}, Num classes: {len(unique_labels)}")
    print(f"Classes: {unique_labels}")

    # Train / Val / Test Split
    X_train, X_temp, y_train, y_temp = train_test_split(X_norm, y_encoded, test_size=0.3, random_state=42, stratify=y_encoded)
    X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.5, random_state=42, stratify=y_temp)

    # Build model
    model = build_static_model(input_dim=X_norm.shape[1], num_classes=len(unique_labels))

    # Callbacks
    callbacks = [
        tf.keras.callbacks.EarlyStopping(monitor='val_loss', patience=8, restore_best_weights=True),
        tf.keras.callbacks.ReduceLROnPlateau(monitor='val_loss', factor=0.5, patience=4, min_lr=1e-5)
    ]

    print("Starting model training...")
    history = model.fit(
        X_train, y_train,
        validation_data=(X_val, y_val),
        epochs=epochs,
        batch_size=batch_size,
        callbacks=callbacks,
        verbose=1
    )

    # Save trained model
    os.makedirs(TRAINED_MODELS_DIR, exist_ok=True)
    model.save(MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

    # Save Label Encoder
    with open(LABEL_ENCODER_PATH, 'w') as f:
        json.dump(unique_labels, f, indent=2)
    print(f"Label encoder saved to {LABEL_ENCODER_PATH}")

    # Evaluation on Test set
    y_pred_probs = model.predict(X_test)
    y_pred = np.argmax(y_pred_probs, axis=1)

    acc = float(accuracy_score(y_test, y_pred))
    precision, recall, f1, _ = precision_recall_fscore_support(y_test, y_pred, average='weighted', zero_division=0)
    report = classification_report(y_test, y_pred, target_names=unique_labels, output_dict=True, zero_division=0)

    # Plot & Save Accuracy/Loss Curve
    plt.figure(figsize=(10, 4))
    plt.subplot(1, 2, 1)
    plt.plot(history.history['accuracy'], label='Train Accuracy')
    plt.plot(history.history['val_accuracy'], label='Val Accuracy')
    plt.title('Model Accuracy')
    plt.xlabel('Epoch')
    plt.ylabel('Accuracy')
    plt.legend()

    plt.subplot(1, 2, 2)
    plt.plot(history.history['loss'], label='Train Loss')
    plt.plot(history.history['val_loss'], label='Val Loss')
    plt.title('Model Loss')
    plt.xlabel('Epoch')
    plt.ylabel('Loss')
    plt.legend()

    acc_plot_path = os.path.join(TRAINED_MODELS_DIR, "training_history.png")
    plt.tight_layout()
    plt.savefig(acc_plot_path)
    plt.close()

    # Confusion Matrix
    cm = confusion_matrix(y_test, y_pred)
    plt.figure(figsize=(12, 10))
    sns.heatmap(cm, annot=False, fmt='d', cmap='Blues', xticklabels=unique_labels, yticklabels=unique_labels)
    plt.title('Confusion Matrix')
    plt.xlabel('Predicted')
    plt.ylabel('True')
    cm_plot_path = os.path.join(TRAINED_MODELS_DIR, "confusion_matrix.png")
    plt.tight_layout()
    plt.savefig(cm_plot_path)
    plt.close()

    # Save Model Metadata
    meta = {
        "num_samples": int(len(X_norm)),
        "num_classes": len(unique_labels),
        "classes": unique_labels,
        "test_accuracy": round(acc, 4),
        "precision": round(float(precision), 4),
        "recall": round(float(recall), 4),
        "f1_score": round(float(f1), 4),
        "epochs_trained": len(history.history['loss']),
        "plots": {
            "history": "training_history.png",
            "confusion_matrix": "confusion_matrix.png"
        }
    }
    with open(MODEL_META_PATH, 'w') as f:
        json.dump(meta, f, indent=2)

    print("--- Model Training Complete ---")
    print(f"Test Accuracy: {acc*100:.2f}% | Precision: {precision:.4f} | Recall: {recall:.4f} | F1: {f1:.4f}")
    return meta

if __name__ == "__main__":
    train_static_gesture_model()
