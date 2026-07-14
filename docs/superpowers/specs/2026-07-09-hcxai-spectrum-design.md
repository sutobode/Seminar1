# HCXAI Spectrum — Design Spec

## Overview

Demo trực quan 4 cấp độ của Human-Centred Explainable AI (HCXAI) dựa trên paper
"Design Principles for Human-Centred Explainable AI: A Scoping Review" (Hughes et al., 2026).
Ứng dụng phê duyệt khoản vay sử dụng German Credit Dataset.

## Architecture

```
Frontend (SPA) ──HTTP──> FastAPI Backend ──> Python ML modules
   HTML/CSS/JS                server.py          model/train.py
                                                  xai/explainer.py
                                                  principles/
```

## Backend API

| Method | Endpoint | Input | Output |
|--------|----------|-------|--------|
| GET | `/api/profiles` | — | Danh sách profile |
| POST | `/api/predict` | `{features}` | Prediction + confidence |
| POST | `/api/counterfactuals` | `{features, prediction}` | Danh sách what-if scenarios |
| POST | `/api/explain` | `{features}` | Top-5 SHAP values |
| GET | `/api/principles` | — | Level principles + areas |
| GET | `/api/train` | — | Train model + metrics |
| GET | `/` | — | Trả về HTML frontend |

## Frontend (SPA)

- **Layout**: 3 columns (sidebar profiles | center content | right principles)
- **No frameworks**: Vanilla JS, CSS variables, responsive
- **Animations**: fade-up, skeleton loading, hover transitions
- **4 tabs**: Black Box (🚫), Technical XAI (📊), Basic HCXAI (💬), Full HCXAI (🧠)
- **States**: empty (no profile), loading (skeleton), content, what-if mode

## Data Flow

1. User chọn profile → `POST /api/predict` → hiển thị kết quả
2. User đổi tab → gọi API tương ứng (explain, counterfactuals)
3. User nhấn what-if → modify features → `POST /api/predict` → so sánh

## Model

- RandomForestClassifier: n_estimators=200, max_depth=15, min_samples_leaf=2
- Stratified train/test split, 5-fold CV
- Metrics: AUC-ROC, accuracy, precision/recall/F1

## Files

| File | Role |
|------|------|
| `server.py` | FastAPI server + inline HTML |
| `model/train.py` | Training script |
| `data/profiles.json` | 5 profiles from real dataset |
| `principles/principles_data.py` | Level → principles mapping |
| `xai/`, `hcxai/` | ML modules (kept from original) |
