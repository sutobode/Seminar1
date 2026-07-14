# HCXAI Spectrum Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete HCXAI demo với FastAPI backend + SPA frontend (HTML/CSS/JS thuần)

**Architecture:** FastAPI server serving REST API endpoints + inline single-page HTML. Frontend gọi API fetch, render động, không dependency.

**Tech Stack:** Python + FastAPI, HTML5 + CSS3 + Vanilla JS, scikit-learn, SHAP

## Global Constraints

- Zero external frontend dependencies (no React, no Vue, no jQuery, no npm)
- Tất cả UI text bằng tiếng Việt
- Responsive: hoạt động trên 3 breakpoints (desktop 1440px, tablet 1024px, mobile 768px)
- Backend chạy `uvicorn server:app --host 0.0.0.0 --port 8502`

---

### Task 1: Backend API (server.py)

**Files:**
- Rewrite: `server.py` (full rewrite)

**Interfaces:**
- Produces: 5 REST endpoints + HTML serve

**API Endpoints:**
```
GET  /api/profiles          → Profile[]
POST /api/predict           → {prediction, label, confidence, probabilities}
POST /api/counterfactuals   → {scenarios: [{title, changes, logic}]}
POST /api/explain           → {expected, features: [{name, value, shap_value}]}
GET  /api/principles        → {levels, areas}
GET  /api/train             → {accuracy, auc_roc, cv_auc_mean, cv_auc_std, confusion_matrix, top_features}
GET  /                      → HTML page
```

**Steps:**

- [ ] **Step 1: Viết server.py với đầy đủ API endpoints**

Cấu trúc:
```python
import os, json, pickle, numpy as np, pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from pydantic import BaseModel

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

os.chdir(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = 'model/loan_model.pkl'

# Cache
_model_cache = None
_profiles_cache = None

def load_model():
    global _model_cache
    if _model_cache is not None: return _model_cache
    with open(MODEL_PATH, 'rb') as f:
        data = pickle.load(f)
    _model_cache = (data['model'], data['feature_cols'], data['encoders'])
    return _model_cache

def encode_features(features_dict, encoders):
    encoded = {}
    for col, val in features_dict.items():
        if col in encoders:
            encoded[col] = int(encoders[col].transform([str(val)])[0])
        else:
            encoded[col] = val
    return encoded

class PredictRequest(BaseModel): features: dict
class CFRequest(BaseModel): features: dict; prediction: int
class ExplainRequest(BaseModel): features: dict

@app.get("/api/profiles") ...
@app.post("/api/predict") ...
@app.post("/api/counterfactuals") ...
@app.post("/api/explain") ...
@app.get("/api/principles") ...
@app.get("/api/train") ...
@app.get("/") ...
```

- [ ] **Step 2: Kiểm tra server chạy được**

```bash
python server.py
# Uvicorn running on http://0.0.0.0:8502
```

- [ ] **Step 3: Test các API endpoint**

```bash
curl http://localhost:8502/api/profiles
curl -X POST http://localhost:8502/api/predict -H "Content-Type: application/json" -d '{"features":{...}}'
curl -X POST http://localhost:8502/api/explain -H "Content-Type: application/json" -d '{"features":{...}}'
```

### Task 2: Frontend HTML/CSS/JS

**Files:**
- A large portion of `server.py` will contain the HTML string

**Interfaces:**
- Consumes: all 6 API endpoints from Task 1

**Requirements:**
- Layout 3 columns: sidebar profiles | center content | right principles
- 4 pill-shaped tabs với icon + active state
- Profile cards với hover effect, active highlight
- Result display cho từng level
- SHAP visualization dạng horizontal bars
- What-if mode với comparison cards
- Skeleton loading khi đang fetch API
- Animations: fade-up, scale-in, hover transitions
- Responsive: 3 breakpoints
- Màu sắc: primary blue (#2563eb), success green (#10b981), danger red (#ef4444)
- Typography: Inter font từ Google Fonts

- [ ] **Step 1: Viết HTML structure**

```
Header: gradient dark blue, sticky, logo + title
Layout grid: 3 columns
Left panel: profile list + feature details
Center: tabs + content area
Right: principles panel
```

- [ ] **Step 2: Viết CSS**

```css
:root {
    --primary: #2563eb;
    --green: #10b981;
    --red: #ef4444;
    --bg: #f0f2f5;
    --surface: #fff;
    --border: #e2e6ef;
    --text: #1a1d29;
    --text-secondary: #6b7280;
    --shadow: 0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04);
    --radius: 12px;
}
```

- [ ] **Step 3: Viết JavaScript (render functions, API calls)**

```javascript
async function getJSON(url, body) { ... }
function renderProfiles() { ... }
function renderTabs() { ... }
function renderLevel0() { ... }
function renderLevel1(exp) { ... }
function renderLevel2() { ... }
function renderLevel3(cfs) { ... }
function renderPrinciples() { ... }
function renderFeatures() { ... }
async function applyWhatif(idx) { ... }
function resetWhatif() { ... }
```

- [ ] **Step 4: Thêm loading states và animations**

Skeleton shimmer effect, fade-up animation, tab switch transition.

- [ ] **Step 5: Kiểm tra toàn bộ UI flow**

1. Load trang → thấy 3 cột, profiles bên trái
2. Click profile → loading → show result
3. Đổi tab → mỗi tab hiển thị đúng nội dung
4. Level 3: click what-if → so sánh kết quả
5. Reset what-if → về ban đầu

### Task 3: Verify model training

**Files:**
- Check: `model/train.py`

**Steps:**

- [ ] **Step 1: Chạy training và kiểm tra output**

```bash
python model/train.py
# Accuracy, AUC-ROC, confusion matrix, top features
```

- [ ] **Step 2: Verify predictions match profiles**

```bash
python -c "
import json, pandas as pd
from model.train import ...
profiles = json.load(open('data/profiles.json', encoding='utf-8'))
# Test all 5 profiles
"
```
