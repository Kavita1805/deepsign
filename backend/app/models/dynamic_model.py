import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, BatchNormalization, Input

def build_dynamic_model(sequence_length: int = 30, feature_dim: int = 126, num_classes: int = 10) -> tf.keras.Model:
    """
    Builds an LSTM Recurrent Neural Network for dynamic gesture recognition.
    """
    model = Sequential([
        Input(shape=(sequence_length, feature_dim)),
        LSTM(64, return_sequences=True),
        Dropout(0.3),
        LSTM(32),
        Dropout(0.3),
        Dense(32, activation='relu'),
        BatchNormalization(),
        Dense(num_classes, activation='softmax')
    ], name="DeepSign_Dynamic_Gesture_LSTM")

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    return model
