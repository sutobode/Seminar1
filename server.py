import datetime
import json
import os
import pickle
from contextlib import asynccontextmanager

import httpx
import numpy as np
import pandas as pd
import shap
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.metrics import classification_report, roc_auc_score, confusion_matrix
from sklearn.neighbors import NearestNeighbors

# Import the new model explainer service
from backend.services.model_explainer import ModelExplainer
from backend.services.reasoning_explainer import ReasoningExplainer
from backend.services.uncertainty_communicator import UncertaintyCommunicator
from backend.services.value_alignment import ValueAlignmentService

# Import multi-model API
try:
    from backend.services.multi_model_api import multi_model_api
    HAS_MULTI_MODEL = True
except ImportError as e:
    print(f"Multi-model API not available: {e}")
    HAS_MULTI_MODEL = False

load_dotenv()

os.chdir(os.path.dirname(os.path.abspath(__file__)))

MODEL_PATH = 'model/loan_model.pkl'
CATEGORICAL_COLS = [
    'checking_status', 'credit_history', 'purpose', 'savings_status',
    'employment', 'personal_status', 'other_debtors', 'property',
    'other_installment_plans', 'housing', 'job', 'telephone', 'foreign_worker'
]

# ============================== model & caching ==============================
# Everything below is cached in module-level globals and rebuilt lazily (or
# pre-warmed at startup by `lifespan`) so no request pays for reloading the
# pickle, rebuilding the SHAP explainer, or rescanning the CSV. `_reset_caches()`
# is the single place that invalidates all of them after a retrain.

_model_cache = None
_profiles_cache = None
_explainer_cache = None
_metrics_cache = None
_similarity_cache = None
_model_explainer_cache = None
_reasoning_explainer_cache = None
_uncertainty_communicator_cache = None
_value_alignment_cache = None


def _reset_caches():
    global _model_cache, _explainer_cache, _metrics_cache, _similarity_cache, _model_explainer_cache, _reasoning_explainer_cache, _uncertainty_communicator_cache, _value_alignment_cache
    _model_cache = None
    _explainer_cache = None
    _metrics_cache = None
    _similarity_cache = None
    _model_explainer_cache = None
    _reasoning_explainer_cache = None
    _uncertainty_communicator_cache = None
    _value_alignment_cache = None


def load_model():
    global _model_cache
    if _model_cache is not None:
        return _model_cache
    with open(MODEL_PATH, 'rb') as f:
        data = pickle.load(f)
    _model_cache = (data['model'], data['feature_cols'], data['encoders'])
    return _model_cache


def get_explainer():
    global _explainer_cache
    if _explainer_cache is not None:
        return _explainer_cache
    model, _, _ = load_model()
    _explainer_cache = shap.TreeExplainer(model)
    return _explainer_cache


def get_model_explainer():
    """Get cached model explainer service"""
    global _model_explainer_cache
    if _model_explainer_cache is not None:
        return _model_explainer_cache
    _model_explainer_cache = ModelExplainer()
    return _model_explainer_cache


def get_reasoning_explainer():
    """Get cached reasoning explainer service"""
    global _reasoning_explainer_cache
    if _reasoning_explainer_cache is not None:
        return _reasoning_explainer_cache
    _reasoning_explainer_cache = ReasoningExplainer()
    return _reasoning_explainer_cache


def get_uncertainty_communicator():
    """Get cached uncertainty communicator service"""
    global _uncertainty_communicator_cache
    if _uncertainty_communicator_cache is not None:
        return _uncertainty_communicator_cache
    _uncertainty_communicator_cache = UncertaintyCommunicator()
    return _uncertainty_communicator_cache


def get_value_alignment_service():
    """Get cached value alignment service"""
    global _value_alignment_cache
    if _value_alignment_cache is not None:
        return _value_alignment_cache
    _value_alignment_cache = ValueAlignmentService()
    return _value_alignment_cache


def get_model_metrics():
    """Re-derives the same held-out test split used at training time (same
    random_state) and scores the already-trained model on it — no retraining.
    Also reports a basic subgroup fairness snapshot (Types of Bias): predicted
    approval rate broken down by gender (from personal_status) and age band,
    computed over the whole dataset with the trained model — not a full
    fairness audit (no equalized-odds/demographic-parity testing), but honest
    disclosure that age and personal_status are both live model inputs and
    among its top SHAP drivers."""
    global _metrics_cache
    if _metrics_cache is not None:
        return _metrics_cache
    model, feature_cols, encoders = load_model()
    raw_df = pd.read_csv('data/german_credit.csv')
    df = raw_df.copy()
    for col in encoders:
        df[col] = encoders[col].transform(df[col].astype(str))
    df['class'] = (df['class'] == 'good').astype(int)
    X, y = df[feature_cols], df['class']
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    importances = model.feature_importances_
    top_idx = np.argsort(importances)[::-1][:8]
    trained_at = datetime.datetime.fromtimestamp(os.path.getmtime(MODEL_PATH)).strftime('%d/%m/%Y %H:%M')

    preds_all = model.predict(X)
    gender = raw_df['personal_status'].apply(lambda s: 'Nữ' if s.startswith('female') else 'Nam')
    gender_rate = pd.Series(preds_all).groupby(gender).mean()
    age_bins = pd.cut(raw_df['age'], bins=[0, 25, 40, 60, 120], labels=['<25', '25-40', '40-60', '60+'], right=False)
    age_rate = pd.Series(preds_all).groupby(age_bins, observed=True).mean()

    _metrics_cache = {
        'accuracy': round(float(model.score(X_test, y_test)), 3),
        'auc_roc': round(float(roc_auc_score(y_test, y_proba)), 3),
        'n_train': len(X) - len(X_test),
        'n_test': len(X_test),
        'trained_at': trained_at,
        'top_features': [
            {'name': feature_cols[i], 'importance': round(float(importances[i]), 4)}
            for i in top_idx
        ],
        'fairness': {
            'by_gender': [{'group': k, 'approve_rate': round(float(v), 3)} for k, v in gender_rate.items()],
            'by_age': [{'group': str(k), 'approve_rate': round(float(v), 3)} for k, v in age_rate.items()]
        }
    }
    return _metrics_cache


def get_similarity_index():
    """k-NN index over the full labeled dataset for Case Similarity/Dissimilarity
    and Novelty/Abnormality flagging. Categorical columns are one-hot encoded
    (a mismatch always contributes the same unit distance) rather than using the
    model's LabelEncoder codes directly — LabelEncoder assigns integers in
    alphabetical order (e.g. purpose: business=0, car_new=1, car_used=2...), so
    Euclidean distance on those codes would treat alphabetically-adjacent
    categories as "similar" for no real reason. Numeric columns are z-scored.
    This is a simplified stand-in for proper Gower distance, disclosed as such."""
    global _similarity_cache
    if _similarity_cache is not None:
        return _similarity_cache
    model, feature_cols, encoders = load_model()
    raw_df = pd.read_csv('data/german_credit.csv')
    cat_cols = list(encoders.keys())
    num_cols = [c for c in feature_cols if c not in cat_cols]

    cat_categories = {col: list(encoders[col].classes_) for col in cat_cols}
    onehot_blocks = [
        raw_df[col].astype(str).apply(lambda v, cats=cat_categories[col]: [1.0 if v == c else 0.0 for c in cats]).tolist()
        for col in cat_cols
    ]
    cat_matrix = np.hstack([np.array(b) for b in onehot_blocks]) if onehot_blocks else np.zeros((len(raw_df), 0))

    num_matrix = raw_df[num_cols].astype(float).values
    scaler = StandardScaler().fit(num_matrix)
    num_scaled = scaler.transform(num_matrix)

    X_full = np.hstack([num_scaled, cat_matrix])
    labels = (raw_df['class'] == 'good').astype(int).values

    nn = NearestNeighbors(n_neighbors=2).fit(X_full)
    self_dists, _ = nn.kneighbors(X_full)
    novelty_threshold = float(np.percentile(self_dists[:, 1], 90))

    _similarity_cache = (X_full, scaler, labels, raw_df, num_cols, cat_cols, cat_categories, novelty_threshold)
    return _similarity_cache


def find_similar_cases(features, k=3):
    X_full, scaler, labels, raw_df, num_cols, cat_cols, cat_categories, novelty_threshold = get_similarity_index()
    num_vec = np.array([[float(features[c]) for c in num_cols]])
    num_scaled = scaler.transform(num_vec)[0]
    cat_vec = []
    for col in cat_cols:
        v = features.get(col)
        cat_vec.extend([1.0 if v == c else 0.0 for c in cat_categories[col]])
    x_full = np.concatenate([num_scaled, np.array(cat_vec)])
    dists = np.sqrt(((X_full - x_full) ** 2).sum(axis=1))
    # exclude near-zero-distance rows: the queried profile may itself be a real
    # dataset row, in which case its "nearest neighbor" would trivially be itself
    candidate_idx = np.argsort(dists)
    top_idx = [i for i in candidate_idx if dists[i] > 1e-6][:k]
    results = []
    for i in top_idx:
        row = raw_df.iloc[int(i)]
        results.append({
            'distance': round(float(dists[i]), 2),
            'label': 'Chấp nhận' if labels[i] == 1 else 'Từ chối',
            'prediction': int(labels[i]),
            'credit_amount': int(row['credit_amount']),
            'duration': int(row['duration']),
            'purpose': row['purpose'],
            'credit_history': row['credit_history']
        })
    is_novel = bool(top_idx and dists[top_idx[0]] > novelty_threshold)
    return results, is_novel


@asynccontextmanager
async def lifespan(app: FastAPI):
    if os.path.exists(MODEL_PATH):
        load_model()
        get_explainer()
        get_model_metrics()
        get_similarity_index()
        get_model_explainer()  # Initialize the model explainer service
        get_reasoning_explainer()  # Initialize reasoning explainer
        get_uncertainty_communicator()  # Initialize uncertainty communicator
        get_value_alignment_service()  # Initialize value alignment service
        
        # Initialize multi-model system
        if HAS_MULTI_MODEL:
            try:
                multi_model_api._initialize_models()
                print("✅ Multi-model system initialized")
            except Exception as e:
                print(f"⚠️  Multi-model system initialization failed: {e}")
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


def encode_features(features_dict, encoders):
    encoded = {}
    for col, val in features_dict.items():
        if col in encoders:
            encoded[col] = int(encoders[col].transform([str(val)])[0])
        else:
            encoded[col] = val
    return encoded


def load_profiles():
    global _profiles_cache
    if _profiles_cache is not None:
        return _profiles_cache
    with open('data/profiles.json', encoding='utf-8') as f:
        _profiles_cache = json.load(f)
    return _profiles_cache


# ==================================== request models ===========================

class PredictRequest(BaseModel):
    features: dict


class CounterfactualRequest(BaseModel):
    features: dict
    prediction: int


class ExplainRequest(BaseModel):
    features: dict


class AskRequest(BaseModel):
    features: dict
    prediction: int
    question: str


class PredictionExplanationRequest(BaseModel):
    features: dict
    prediction: dict
    literacy_level: str = "intermediate"


class ModelExplainerRequest(BaseModel):
    literacy_level: str = "intermediate"


class ReasoningRequest(BaseModel):
    features: dict
    prediction: dict
    literacy_level: str = "intermediate"


class UncertaintyRequest(BaseModel):
    prediction: dict
    features: dict = None
    literacy_level: str = "intermediate"


class ValueAlignmentRequest(BaseModel):
    features: dict
    prediction: dict
    literacy_level: str = "intermediate"


# Multi-model request models
class SingleModelRequest(BaseModel):
    features: dict
    literacy_level: str = "intermediate"


class ModelComparisonRequest(BaseModel):
    features: dict
    literacy_level: str = "intermediate"


# ==================================== api endpoints =============================

@app.get("/api/profiles")
def get_profiles():
    return load_profiles()


def compute_predict(features):
    model, feature_cols, encoders = load_model()
    encoded = encode_features(features, encoders)
    X = pd.DataFrame([encoded])[feature_cols]
    pred = int(model.predict(X)[0])
    proba = model.predict_proba(X)[0]
    return {
        'prediction': pred,
        'probability_good': round(float(proba[1]), 4),
        'probability_bad': round(float(proba[0]), 4),
        'label': 'Chấp nhận' if pred == 1 else 'Từ chối',
        'confidence': round(float(max(proba)), 4)
    }


@app.post("/api/predict")
def predict_endpoint(req: PredictRequest):
    return compute_predict(req.features)


def _good_proba(model, feature_cols, encoders, features):
    encoded = encode_features(features, encoders)
    X = pd.DataFrame([encoded])[feature_cols]
    return float(model.predict_proba(X)[0][1])


def _search_decrease(model, feature_cols, encoders, base, key, min_value):
    """Bounded local search: shrink base[key] until the model flips to approved.
    Every candidate is scored by an actual model.predict_proba call, not a fixed guess."""
    base_val = base.get(key)
    if base_val is None:
        return None
    factors = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3]
    last = None
    for factor in factors:
        new_val = max(min_value, int(base_val * factor))
        cand = dict(base)
        cand[key] = new_val
        p_good = _good_proba(model, feature_cols, encoders, cand)
        last = {'value': new_val, 'factor': factor, 'p_good': p_good}
        if p_good >= 0.5:
            return {**last, 'flipped': True}
    return {**last, 'flipped': False}


def _search_increase(model, feature_cols, encoders, base, key):
    """Boundary search: grow base[key] as far as possible while the model still approves."""
    base_val = base.get(key)
    if base_val is None:
        return None
    best = {'value': base_val, 'factor': 1.0, 'p_good': _good_proba(model, feature_cols, encoders, base)}
    for factor in [1.1, 1.2, 1.3, 1.5, 1.75, 2.0]:
        cand = dict(base)
        cand[key] = int(base_val * factor)
        p_good = _good_proba(model, feature_cols, encoders, cand)
        if p_good < 0.5:
            break
        best = {'value': cand[key], 'factor': factor, 'p_good': p_good}
    return best


def compute_counterfactuals(features, prediction):
    model, feature_cols, encoders = load_model()
    base = features
    scenarios = []

    if prediction == 0:
        r = _search_decrease(model, feature_cols, encoders, base, 'credit_amount', min_value=200)
        if r:
            note = '' if r['flipped'] else ' — vẫn chưa đủ để đảo chiều quyết định trong phạm vi thử.'
            scenarios.append({
                'title': 'Vay ít hơn',
                'changes': {'credit_amount': r['value']},
                'logic': f"Giảm còn {r['value']:,} € (còn {round(r['factor']*100)}% số tiền gốc) đưa xác suất duyệt lên {r['p_good']*100:.0f}%{note}"
            })
        r = _search_decrease(model, feature_cols, encoders, base, 'duration', min_value=6)
        if r:
            note = '' if r['flipped'] else ' — vẫn chưa đủ để đảo chiều quyết định trong phạm vi thử.'
            scenarios.append({
                'title': 'Rút ngắn thời gian',
                'changes': {'duration': r['value']},
                'logic': f"Rút ngắn còn {r['value']} tháng đưa xác suất duyệt lên {r['p_good']*100:.0f}%{note}"
            })
        cand = dict(base)
        cand['property'] = 'real_estate'
        p_good = _good_proba(model, feature_cols, encoders, cand)
        note = '' if p_good >= 0.5 else ' — vẫn chưa đủ để đảo chiều quyết định.'
        scenarios.append({
            'title': 'Thêm tài sản đảm bảo',
            'changes': {'property': 'real_estate'},
            'logic': f"Bổ sung bất động sản làm tài sản đảm bảo đưa xác suất duyệt lên {p_good*100:.0f}%{note}"
        })
    else:
        r = _search_increase(model, feature_cols, encoders, base, 'credit_amount')
        if r and r['factor'] > 1.0:
            scenarios.append({
                'title': 'Vay thêm',
                'changes': {'credit_amount': r['value']},
                'logic': f"Có thể vay tới {r['value']:,} € (tăng {round((r['factor']-1)*100)}%) và mô hình vẫn duyệt (xác suất {r['p_good']*100:.0f}%)"
            })
        else:
            scenarios.append({
                'title': 'Vay thêm',
                'changes': {'credit_amount': base.get('credit_amount', 0)},
                'logic': 'Hồ sơ đã ở ranh giới — mọi mức tăng thử nghiệm đều khiến mô hình chuyển sang từ chối.'
            })

    return scenarios


@app.post("/api/counterfactuals")
def counterfactuals_endpoint(req: CounterfactualRequest):
    return {'scenarios': compute_counterfactuals(req.features, req.prediction)}


@app.post("/api/similar")
def similar_endpoint(req: ExplainRequest):
    similar, is_novel = find_similar_cases(req.features)
    return {'similar': similar, 'is_novel': is_novel}


def compute_explain(features):
    model, feature_cols, encoders = load_model()
    encoded = encode_features(features, encoders)
    X = pd.DataFrame([encoded])[feature_cols]

    explainer = get_explainer()
    shap_values = explainer.shap_values(X)

    if isinstance(shap_values, list):
        shap_vals = shap_values[1] if len(shap_values) > 1 else shap_values[0]
        expected = explainer.expected_value[1] if isinstance(explainer.expected_value, list) else explainer.expected_value
    elif shap_values.ndim == 3:
        shap_vals = shap_values[0, :, 1]
        expected = explainer.expected_value[1] if isinstance(explainer.expected_value, np.ndarray) and explainer.expected_value.ndim > 0 else explainer.expected_value
    else:
        shap_vals = shap_values[0]
        expected = explainer.expected_value

    if isinstance(expected, np.ndarray) and expected.ndim > 0:
        expected = float(expected)

    shap_vals_1d = np.array(shap_vals).flatten()

    all_features = []
    for i, col in enumerate(feature_cols):
        all_features.append({
            'name': col,
            'value': int(X.iloc[0, i]) if isinstance(X.iloc[0, i], (np.integer,)) else float(X.iloc[0, i]) if isinstance(X.iloc[0, i], (np.floating,)) else str(X.iloc[0, i]),
            'shap_value': round(float(shap_vals_1d[i]), 4)
        })
    all_features.sort(key=lambda x: abs(x['shap_value']), reverse=True)

    return {
        'expected': round(float(expected), 4),
        'features': all_features[:5]
    }


@app.post("/api/explain")
def explain_endpoint(req: ExplainRequest):
    return compute_explain(req.features)


def _build_ask_context(features, pred, exp, similar, is_novel, cfs):
    """Renders every number the LLM is allowed to use into plain text. The system
    prompt instructs the model to answer only from this block — nothing here is
    generated by the LLM itself, it's all real computed values (Certainty/Confidence,
    Feature Importance, Case Similarity, Novelty/Abnormality, Why This Explanation)."""
    lines = [f"Kết quả: {pred['label']} (độ tin cậy {pred['confidence']*100:.0f}%)", "", "Hồ sơ vay:"]
    for k, v in features.items():
        lines.append(f"- {k}: {v}")
    lines.append("")
    lines.append(f"Xác suất nền (base rate) của mô hình: {exp['expected']*100:.1f}%")
    lines.append("Top yếu tố ảnh hưởng theo SHAP (dương = ủng hộ duyệt, âm = bất lợi):")
    for f in exp['features']:
        lines.append(f"- {f['name']} = {f['value']} → shap_value {f['shap_value']:+.3f}")
    lines.append("")
    if is_novel:
        lines.append("Lưu ý: hồ sơ này khá khác biệt so với dữ liệu huấn luyện (novelty/abnormality flag).")
    lines.append("3 hồ sơ thật tương tự nhất trong dữ liệu huấn luyện và kết quả thực tế của họ:")
    for s in similar:
        lines.append(f"- {s['label']}, {s['credit_amount']}€, {s['duration']} tháng, mục đích {s['purpose']}, khoảng cách {s['distance']}")
    lines.append("")
    lines.append("Các kịch bản what-if đã tính và verify qua model thật (không phải suy đoán):")
    for cf in cfs:
        lines.append(f"- {cf['title']}: {cf['logic']}")
    return "\n".join(lines)


ASK_SYSTEM_PROMPT = """Bạn là trợ lý giải thích quyết định duyệt vay của một mô hình AI (RandomForest) cho một ngân hàng tại Việt Nam.

Dưới đây là TOÀN BỘ dữ liệu thật đã được tính sẵn cho hồ sơ đang xem. Bạn CHỈ được dùng dữ liệu này để trả lời — không được bịa thêm số liệu hay lý do nào ngoài dữ liệu dưới đây:

{context}

Quy tắc bắt buộc:
- Trả lời ngắn gọn (dưới 120 từ), bằng tiếng Việt, ngôn ngữ đơn giản dễ hiểu, tránh thuật ngữ ML trừ khi người hỏi hỏi kỹ thuật.
- Nếu câu hỏi không thể trả lời từ dữ liệu ở trên, hãy nói rõ là không có đủ thông tin để trả lời — không suy đoán hay bịa thêm.
- Nếu câu hỏi liên quan tới quyết định duyệt/từ chối, luôn nhắc đây là diễn giải tự động của AI, không phải quyết định cuối cùng của ngân hàng."""


@app.post("/api/ask")
async def ask_endpoint(req: AskRequest):
    api_key = os.environ.get("DEEPSEEK_API_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="Chưa cấu hình DEEPSEEK_API_KEY trên server (xem .env.example).")

    pred = compute_predict(req.features)
    exp = compute_explain(req.features)
    similar, is_novel = find_similar_cases(req.features)
    cfs = compute_counterfactuals(req.features, req.prediction)
    context = _build_ask_context(req.features, pred, exp, similar, is_novel, cfs)

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://api.deepseek.com/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={
                    "model": "deepseek-v4-pro",
                    "messages": [
                        {"role": "system", "content": ASK_SYSTEM_PROMPT.format(context=context)},
                        {"role": "user", "content": req.question},
                    ],
                    "thinking": {"type": "enabled"},
                    "reasoning_effort": "high",
                    "stream": False,
                },
            )
        resp.raise_for_status()
        data = resp.json()
        answer = data["choices"][0]["message"]["content"]
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="DeepSeek API không phản hồi kịp thời — thử lại sau.")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=502, detail=f"DeepSeek API trả về lỗi ({e.response.status_code}).")
    except (httpx.RequestError, KeyError, IndexError, ValueError):
        raise HTTPException(status_code=502, detail="Không thể lấy phản hồi hợp lệ từ DeepSeek API.")

    return {"answer": answer.strip()}


@app.get("/api/principles")
def get_principles():
    from principles.principles_data import LEVEL_PRINCIPLES, ALL_AREAS
    return {'levels': LEVEL_PRINCIPLES, 'areas': ALL_AREAS}


@app.get("/api/model-info")
def model_info():
    return get_model_metrics()


@app.get("/api/model-explainer")
def get_model_explanation(literacy_level: str = "intermediate"):
    """
    Get model explanation adapted to user's literacy level
    
    Args:
        literacy_level: One of 'beginner', 'intermediate', 'expert'
    """
    explainer = get_model_explainer()
    
    # Validate literacy level
    valid_levels = ["beginner", "intermediate", "expert"]
    if literacy_level not in valid_levels:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid literacy_level. Must be one of: {valid_levels}"
        )
    
    try:
        explanation = explainer.get_model_explanation(literacy_level)
        return explanation
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating explanation: {str(e)}")


@app.post("/api/model-explainer/prediction")
def get_prediction_explanation(req: PredictionExplanationRequest):
    """
    Get explanation for a specific prediction with literacy adaptation
    
    Args:
        req: Request containing features, prediction, and literacy level
    """
    explainer = get_model_explainer()
    
    # Validate literacy level
    valid_levels = ["beginner", "intermediate", "expert"]
    if req.literacy_level not in valid_levels:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid literacy_level. Must be one of: {valid_levels}"
        )
    
    try:
        explanation = explainer.explain_prediction(
            req.features, 
            req.prediction, 
            req.literacy_level
        )
        return explanation
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating prediction explanation: {str(e)}")


@app.post("/api/reasoning/explain")
def explain_reasoning_process(req: ReasoningRequest):
    """
    Get step-by-step reasoning process explanation
    
    Args:
        req: Request containing features, prediction, and literacy level
    """
    reasoning_explainer = get_reasoning_explainer()
    
    # Validate literacy level
    valid_levels = ["beginner", "intermediate", "expert"]
    if req.literacy_level not in valid_levels:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid literacy_level. Must be one of: {valid_levels}"
        )
    
    try:
        reasoning = reasoning_explainer.explain_reasoning_process(
            req.features,
            req.prediction,
            req.literacy_level
        )
        return reasoning
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating reasoning explanation: {str(e)}")


@app.post("/api/uncertainty/analyze")
def analyze_uncertainty(req: UncertaintyRequest):
    """
    Analyze and communicate prediction uncertainty
    
    Args:
        req: Request containing prediction, optional features, and literacy level
    """
    uncertainty_communicator = get_uncertainty_communicator()
    
    # Validate literacy level
    valid_levels = ["beginner", "intermediate", "expert"]
    if req.literacy_level not in valid_levels:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid literacy_level. Must be one of: {valid_levels}"
        )
    
    try:
        # Analyze uncertainty metrics
        uncertainty_metrics = uncertainty_communicator.analyze_uncertainty(
            req.prediction,
            req.features
        )
        
        # Generate user-friendly communication
        uncertainty_communication = uncertainty_communicator.communicate_uncertainty(
            uncertainty_metrics,
            req.literacy_level
        )
        
        return uncertainty_communication
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing uncertainty: {str(e)}")


@app.post("/api/value-alignment/analyze")
def analyze_value_alignment(req: ValueAlignmentRequest):
    """
    Analyze ethical value alignment for a loan decision
    
    Args:
        req: Request containing features, prediction, and literacy level
    """
    value_service = get_value_alignment_service()
    
    # Validate literacy level
    valid_levels = ["beginner", "intermediate", "expert"]
    if req.literacy_level not in valid_levels:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid literacy_level. Must be one of: {valid_levels}"
        )
    
    try:
        # Analyze value alignment
        value_analysis = value_service.analyze_value_alignment(
            req.features,
            req.prediction,
            req.literacy_level
        )
        
        return value_analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing value alignment: {str(e)}")


# ============================= Multi-Model Endpoints =============================

@app.post("/api/multi-model/predict")
def multi_model_predict(req: SingleModelRequest):
    """Multi-model prediction endpoint for XAI"""
    if not HAS_MULTI_MODEL:
        raise HTTPException(status_code=503, detail="Multi-model service not available")
    
    try:
        if not req.features:
            raise HTTPException(status_code=400, detail="No features provided")
        
        result = multi_model_api.compare_all_models(req.features, req.literacy_level)
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Multi-model prediction failed: {str(e)}")


@app.get("/api/models/info")
def get_models_info():
    """Get information about available models"""
    if not HAS_MULTI_MODEL:
        raise HTTPException(status_code=503, detail="Multi-model service not available")
    
    try:
        info = multi_model_api.get_model_info()
        return info
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get model info: {str(e)}")


@app.post("/api/models/predict/{model_name}")
def predict_single_model(model_name: str, req: SingleModelRequest):
    """Make prediction using a specific model"""
    if not HAS_MULTI_MODEL:
        raise HTTPException(status_code=503, detail="Multi-model service not available")
    
    try:
        if not req.features:
            raise HTTPException(status_code=400, detail="No features provided")
        
        result = multi_model_api.predict_single_model(req.features, model_name, req.literacy_level)
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@app.post("/api/models/compare")
def compare_all_models(req: ModelComparisonRequest):
    """Compare predictions from all models"""
    if not HAS_MULTI_MODEL:
        raise HTTPException(status_code=503, detail="Multi-model service not available")
    
    try:
        if not req.features:
            raise HTTPException(status_code=400, detail="No features provided")
        
        result = multi_model_api.compare_all_models(req.features, req.literacy_level)
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Model comparison failed: {str(e)}")


@app.get("/api/models/benchmark")
def get_model_benchmark():
    """Get benchmark comparison of all models"""
    if not HAS_MULTI_MODEL:
        raise HTTPException(status_code=503, detail="Multi-model service not available")
    
    try:
        info = multi_model_api.get_model_info()
        
        # Format for benchmark display
        models = []
        for model_name, config in info['available_models'].items():
            metrics = info['performance_summary'].get(model_name, {})
            
            model_data = {
                'name': model_name,
                'display_name': config['name'],
                'type': config['type'],
                'description': config['description'],
                'strengths': config['strengths'],
                'use_cases': config['use_cases'],
                'metrics': {
                    'accuracy': round(metrics.get('accuracy', 0), 3),
                    'precision': round(metrics.get('precision', 0), 3),
                    'recall': round(metrics.get('recall', 0), 3),
                    'f1_score': round(metrics.get('f1_score', 0), 3),
                    'auc_roc': round(metrics.get('auc_roc', 0), 3)
                }
            }
            models.append(model_data)
        
        # Sort by AUC-ROC
        models.sort(key=lambda x: x['metrics']['auc_roc'], reverse=True)
        
        # Add rankings
        for i, model in enumerate(models):
            model['rank'] = i + 1
        
        # Best model for each metric
        best_models = {}
        for metric in ['accuracy', 'precision', 'recall', 'f1_score', 'auc_roc']:
            if models:
                best_model = max(models, key=lambda x: x['metrics'][metric])
                best_models[metric] = {
                    'model': best_model['name'],
                    'display_name': best_model['display_name'],
                    'score': best_model['metrics'][metric]
                }
        
        return {
            'models': models,
            'best_performers': best_models,
            'summary': {
                'total_models': len(models),
                'training_status': info['training_status'],
                'features_used': info['features_used'],
                'best_overall': models[0]['name'] if models else None
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Benchmark failed: {str(e)}")


@app.post("/api/models/xai-comparison")
def get_xai_comparison(req: ModelComparisonRequest):
    """Get XAI comparison across all models"""
    if not HAS_MULTI_MODEL:
        raise HTTPException(status_code=503, detail="Multi-model service not available")
    
    try:
        if not req.features:
            raise HTTPException(status_code=400, detail="No features provided")
        
        # Get all model predictions
        comparison = multi_model_api.compare_all_models(req.features, req.literacy_level)
        
        if "error" in comparison:
            raise HTTPException(status_code=400, detail=comparison["error"])
        
        # Format for XAI comparison
        xai_data = {}
        
        # Individual model explanations
        for pred in comparison['predictions']:
            xai_data[pred['model_name']] = {
                'explanation': pred['explanation'],
                'feature_importance': pred['feature_importance'],
                'confidence': pred['confidence'],
                'prediction': pred['prediction'],
                'model_type': pred['model_type']
            }
        
        # Cross-model analysis
        xai_data['cross_model_analysis'] = {
            'consensus': {
                'prediction': comparison['consensus_prediction'],
                'agreement': comparison['model_agreement'],
                'confidence': comparison['consensus_confidence']
            },
            'explanation_diversity': comparison['xai_summary']['model_diversity'],
            'global_insights': comparison['xai_summary']['xai_insights'],
            'top_features_consensus': comparison['xai_summary']['top_global_features']
        }
        
        # Explanation comparison by literacy level
        if req.literacy_level == 'beginner':
            xai_data['summary'] = {
                'simple_explanation': f"Quyết định: {comparison['consensus_prediction']}",
                'main_reason': f"Lý do chính dựa trên: {list(comparison['xai_summary']['top_global_features'].keys())[0]}",
                'confidence_level': 'cao' if comparison['consensus_confidence'] > 0.8 else 'trung bình'
            }
        elif req.literacy_level == 'expert':
            xai_data['technical_analysis'] = {
                'model_architectures': {pred['model_name']: pred['model_type'] for pred in comparison['predictions']},
                'performance_metrics': {pred['model_name']: pred['performance_metrics'] for pred in comparison['predictions']},
                'feature_importance_methods': {
                    'random_forest': 'Gini importance',
                    'xgboost': 'Gain-based importance',
                    'neural_network': 'Permutation importance',
                    'logistic_regression': 'Coefficient magnitude'
                }
            }
        
        return xai_data
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"XAI comparison failed: {str(e)}")


@app.post("/api/models/train")
def retrain_models():
    """Trigger model retraining (for development/testing)"""
    if not HAS_MULTI_MODEL:
        raise HTTPException(status_code=503, detail="Multi-model service not available")
    
    try:
        # Re-initialize models (will trigger training if needed)
        multi_model_api._initialize_models()
        
        return {
            "status": "success",
            "message": "Models retrained successfully",
            "models_trained": len(multi_model_api.models),
            "training_status": multi_model_api.is_trained
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")


@app.get("/api/models/health")
def multi_model_health_check():
    """Health check for multi-model system"""
    return {
        "status": "healthy",
        "multi_model_available": HAS_MULTI_MODEL,
        "models_trained": multi_model_api.is_trained if HAS_MULTI_MODEL else False,
        "total_models": len(multi_model_api.models) if HAS_MULTI_MODEL else 0
    }


@app.get("/test")
def banking_test_page():
    """Serve production test page"""
    return FileResponse("production_test.html")


@app.get("/api/train")
def train_model():
    df = pd.read_csv('data/german_credit.csv')
    encoders = {}
    for col in CATEGORICAL_COLS:
        enc = LabelEncoder()
        df[col] = enc.fit_transform(df[col].astype(str))
        encoders[col] = enc
    df['class'] = (df['class'] == 'good').astype(int)
    feature_cols = [c for c in df.columns if c != 'class']
    X, y = df[feature_cols], df['class']
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    model = RandomForestClassifier(n_estimators=200, max_depth=15, min_samples_leaf=2, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    cm = confusion_matrix(y_test, y_pred).ravel()
    importances = model.feature_importances_
    top_idx = np.argsort(importances)[::-1][:10]
    top_features = [{'name': feature_cols[i], 'importance': round(float(importances[i]), 4)} for i in top_idx]
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump({'model': model, 'feature_cols': feature_cols, 'encoders': encoders}, f)
    _reset_caches()
    cv = StratifiedKFold(5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(model, X, y, cv=cv, scoring='roc_auc')
    return {
        'accuracy': round(float(model.score(X_test, y_test)), 3),
        'auc_roc': round(float(roc_auc_score(y_test, y_proba)), 3),
        'cv_auc_mean': round(float(cv_scores.mean()), 3),
        'cv_auc_std': round(float(cv_scores.std()), 3),
        'classification_report': classification_report(y_test, y_pred, target_names=['Bad', 'Good']),
        'confusion_matrix': {
            'TN': int(cm[0]), 'FP': int(cm[1]), 'FN': int(cm[2]), 'TP': int(cm[3])
        },
        'top_features': top_features
    }


FRONTEND_DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'frontend', 'dist')
if os.path.isdir(FRONTEND_DIST):
    app.mount('/', StaticFiles(directory=FRONTEND_DIST, html=True), name='frontend')

if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8503)