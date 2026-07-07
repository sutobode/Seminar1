import pickle
import numpy as np
import pandas as pd

MODEL_PATH = 'model/loan_model.pkl'

def load_model():
    with open(MODEL_PATH, 'rb') as f:
        data = pickle.load(f)
    return data['model'], data['feature_cols'], data['encoders']

def encode_features(features_dict, encoders):
    encoded = {}
    for col, val in features_dict.items():
        if col in encoders:
            encoded[col] = encoders[col].transform([str(val)])[0]
        else:
            encoded[col] = val
    return encoded

def predict(features_dict):
    model, feature_cols, encoders = load_model()
    encoded = encode_features(features_dict, encoders)
    X = pd.DataFrame([encoded])[feature_cols]
    pred = model.predict(X)[0]
    proba = model.predict_proba(X)[0]
    return {
        'prediction': int(pred),
        'probability_good': float(proba[1]),
        'probability_bad': float(proba[0]),
        'label': 'Chấp nhận' if pred == 1 else 'Từ chối',
        'confidence': float(max(proba))
    }
