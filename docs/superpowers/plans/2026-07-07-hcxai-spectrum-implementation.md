# HCXAI Spectrum — Loan Approval Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Streamlit web app demonstrating HCXAI principles through 4 levels of explanation for a loan approval AI.

**Architecture:** Single Streamlit app loading a pre-trained Random Forest model. Data flows: user selects profile → model predicts → level-specific explanation renders. Principles data from paper mapped to each level.

**Tech Stack:** Python 3.10+, Streamlit, scikit-learn, SHAP, pandas, matplotlib

## Global Constraints

- No external API calls — everything runs locally
- Vietnamese explanations for Level 2 (Basic HCXAI)
- Model pre-trained and saved; app only loads, never retrains
- German Credit Dataset from UCI
- All files under Project/Seminar1/

---
### Task 0: Project Setup & Dataset

**Files:**
- Create: `Project/Seminar1/requirements.txt`
- Create: `Project/Seminar1/data/` directory
- Create: `Project/Seminar1/model/` directory
- Create: `Project/Seminar1/xai/` directory
- Create: `Project/Seminar1/hcxai/` directory
- Create: `Project/Seminar1/principles/` directory
- Create: `__init__.py` in each sub-package

**Interfaces:**
- Consumes: (nothing yet)
- Produces: project skeleton ready for development

- [ ] **Step 1: Create directory structure and `requirements.txt`**

```bash
mkdir -p Project/Seminar1/{data,model,xai,hcxai,principles}
for d in data model xai hcxai principles; do
  touch Project/Seminar1/$d/__init__.py
done
```

Write `requirements.txt`:

```
streamlit>=1.28
scikit-learn>=1.3
pandas>=2.0
matplotlib>=3.7
shap>=0.41
numpy>=1.24
```

- [ ] **Step 2: Download German Credit dataset**

Write script or download manually from UCI. Create `Project/Seminar1/data/german_credit.csv`:

```
checking_status,duration,credit_history,purpose,credit_amount,savings_status,employment,installment_rate,personal_status,other_debtors,residence_since,property,age,other_installment_plans,housing,existing_credits,job,num_dependents,telephone,foreign_worker,class
<0,6,existing_paid,radio_tv,1169,<100,>=7,4,male_single,none,4,real_estate,67,none,own,2,skilled,1,none,yes,good
0<=x<200,48,existing_paid,radio_tv,5951,<100,1<=x<4,2,female_divorced,none,2,real_estate,22,none,own,1,skilled,1,none,yes,bad
```

(Full 1000 rows from UCI German Credit — download from `https://archive.ics.uci.edu/static/public/144/statlog+german+credit+data.zip`)

- [ ] **Step 3: Create profiles.json**

Create `Project/Seminar1/data/profiles.json` with 5 curated profiles:

```json
[
  {
    "id": 1,
    "name": "Nguyễn Văn A",
    "description": "Vay 6,000€, thu nhập cao, không nợ",
    "features": {
      "checking_status": "0<=x<200",
      "duration": 12,
      "credit_history": "existing_paid",
      "purpose": "car_new",
      "credit_amount": 6000,
      "savings_status": ">=1000",
      "employment": ">=7",
      "installment_rate": 2,
      "personal_status": "male_single",
      "other_debtors": "none",
      "residence_since": 4,
      "property": "real_estate",
      "age": 35,
      "other_installment_plans": "none",
      "housing": "own",
      "existing_credits": 1,
      "job": "skilled",
      "num_dependents": 2,
      "telephone": "yes",
      "foreign_worker": "yes"
    }
  },
  {
    "id": 2,
    "name": "Trần Thị B",
    "description": "Vay 15,000€, thu nhập thấp, nhiều nợ",
    "features": {
      "checking_status": "<0",
      "duration": 36,
      "credit_history": "critical",
      "purpose": "furniture",
      "credit_amount": 15000,
      "savings_status": "<100",
      "employment": "<1",
      "installment_rate": 4,
      "personal_status": "female_single",
      "other_debtors": "guarantor",
      "residence_since": 2,
      "property": "car",
      "age": 28,
      "other_installment_plans": "stores",
      "housing": "rent",
      "existing_credits": 2,
      "job": "unskilled_resident",
      "num_dependents": 3,
      "telephone": "none",
      "foreign_worker": "yes"
    }
  },
  {
    "id": 3,
    "name": "Lê Văn C",
    "description": "Vay 8,000€, thu nhập TB, nợ TB — sát ngưỡng",
    "features": {
      "checking_status": "0<=x<200",
      "duration": 24,
      "credit_history": "existing_paid",
      "purpose": "radio_tv",
      "credit_amount": 8000,
      "savings_status": "100<=x<500",
      "employment": "4<=x<7",
      "installment_rate": 3,
      "personal_status": "male_married",
      "other_debtors": "none",
      "residence_since": 3,
      "property": "building_society",
      "age": 40,
      "other_installment_plans": "none",
      "housing": "own",
      "existing_credits": 1,
      "job": "skilled",
      "num_dependents": 2,
      "telephone": "yes",
      "foreign_worker": "yes"
    }
  },
  {
    "id": 4,
    "name": "Phạm Văn D",
    "description": "Vay 20,000€, thu nhập cao, mục đích kinh doanh",
    "features": {
      "checking_status": ">=200",
      "duration": 48,
      "credit_history": "all_paid",
      "purpose": "business",
      "credit_amount": 20000,
      "savings_status": ">=1000",
      "employment": ">=7",
      "installment_rate": 1,
      "personal_status": "male_married",
      "other_debtors": "none",
      "residence_since": 6,
      "property": "real_estate",
      "age": 50,
      "other_installment_plans": "none",
      "housing": "own",
      "existing_credits": 1,
      "job": "management",
      "num_dependents": 4,
      "telephone": "yes",
      "foreign_worker": "no"
    }
  },
  {
    "id": 5,
    "name": "Hoàng Thị E",
    "description": "Vay 5,000€, thu nhập thấp, nợ cũ chưa trả",
    "features": {
      "checking_status": "<0",
      "duration": 6,
      "credit_history": "delay",
      "purpose": "car_used",
      "credit_amount": 5000,
      "savings_status": "<100",
      "employment": "1<=x<4",
      "installment_rate": 4,
      "personal_status": "female_divorced",
      "other_debtors": "none",
      "residence_since": 1,
      "property": "unknown",
      "age": 32,
      "other_installment_plans": "bank",
      "housing": "rent",
      "existing_credits": 3,
      "job": "unskilled_resident",
      "num_dependents": 1,
      "telephone": "none",
      "foreign_worker": "yes"
    }
  }
]
```

- [ ] **Step 4: Commit project skeleton**

```bash
git add -A && git commit -m "chore: scaffold project structure with dataset and profiles"
```

---
### Task 1: Train Model

**Files:**
- Create: `Project/Seminar1/model/train.py`
- Produces: `Project/Seminar1/model/loan_model.pkl`

**Interfaces:**
- Consumes: `data/german_credit.csv`
- Produces: pickled sklearn Random Forest + feature names list

- [ ] **Step 1: Write train.py**

```python
import pandas as pd
import numpy as np
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

df = pd.read_csv('data/german_credit.csv')

categorical_cols = ['checking_status', 'credit_history', 'purpose', 'savings_status',
                    'employment', 'personal_status', 'other_debtors', 'property',
                    'other_installment_plans', 'housing', 'job', 'telephone', 'foreign_worker']

encoders = {}
for col in categorical_cols:
    enc = LabelEncoder()
    df[col] = enc.fit_transform(df[col].astype(str))
    encoders[col] = enc

df['class'] = (df['class'] == 'good').astype(int)

feature_cols = [c for c in df.columns if c != 'class']
X = df[feature_cols]
y = df['class']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
model.fit(X_train, y_train)

acc = model.score(X_test, y_test)
print(f'Test accuracy: {acc:.3f}')

with open('model/loan_model.pkl', 'wb') as f:
    pickle.dump({'model': model, 'feature_cols': feature_cols, 'encoders': encoders}, f)
print('Model saved to model/loan_model.pkl')
```

- [ ] **Step 2: Run train.py**

```bash
pip install -r requirements.txt
python model/train.py
```

Expected output: `Test accuracy: ~0.78`, `Model saved to model/loan_model.pkl`

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: train Random Forest on German Credit, save model"
```

---
### Task 2: Principles Data Module

**Files:**
- Create: `Project/Seminar1/principles/principles_data.py`

**Interfaces:**
- Consumes: nothing
- Produces: `LEVEL_PRINCIPLES` dict mapping level index to list of principle dicts

- [ ] **Step 1: Write principles_data.py**

```python
LEVEL_PRINCIPLES = {
    0: {
        "name": "Black Box",
        "icon": "🚫",
        "principles": [],
        "description": "Không có giải thích — chỉ hiển thị kết quả AI."
    },
    1: {
        "name": "Technical XAI",
        "icon": "📊",
        "description": "Giải thích bằng số liệu và biểu đồ kỹ thuật.",
        "principles": [
            {
                "code": "Feature Importance",
                "count": 12,
                "summary": "Xác định feature nào ảnh hưởng nhiều nhất đến quyết định."
            },
            {
                "code": "Case Similarity/Dissimilarity",
                "count": 12,
                "summary": "So sánh hồ sơ hiện tại với các hồ sơ tương tự."
            },
            {
                "code": "Certainty/Confidence",
                "count": 8,
                "summary": "Hiển thị mức độ chắc chắn của AI về quyết định."
            }
        ]
    },
    2: {
        "name": "Basic HCXAI",
        "icon": "💬",
        "description": "Giải thích bằng ngôn ngữ tự nhiên, dễ hiểu.",
        "principles": [
            {
                "code": "Appropriately Simple",
                "count": 13,
                "summary": "Giải thích ở mức độ phù hợp, không quá phức tạp."
            },
            {
                "code": "Understandable",
                "count": 5,
                "summary": "Người dùng không cần kiến thức ML vẫn hiểu được."
            },
            {
                "code": "Cognitive Load",
                "count": 4,
                "summary": "Không đưa quá nhiều thông tin cùng lúc."
            },
            {
                "code": "Certainty/Confidence",
                "count": 8,
                "summary": "Cung cấp mức độ tin cậy cho giải thích."
            }
        ]
    },
    3: {
        "name": "Full HCXAI",
        "icon": "🧠",
        "description": "Hội thoại, thích ứng, truy xuất — đúng chuẩn HCXAI.",
        "principles": [
            {
                "code": "Adaptable",
                "count": 15,
                "summary": "Thích ứng giải thích theo đối tượng (khách hàng vs nhân viên)."
            },
            {
                "code": "Conversational",
                "count": 7,
                "summary": "Cho phép đặt câu hỏi tiếp theo (what-if)."
            },
            {
                "code": "Traceable",
                "count": 10,
                "summary": "Hiển thị căn cứ và dữ liệu dẫn đến quyết định."
            },
            {
                "code": "Interactive",
                "count": 8,
                "summary": "Người dùng tương tác được với giải thích."
            },
            {
                "code": "Controllable",
                "count": 7,
                "summary": "Người dùng kiểm soát quá trình giải thích."
            },
            {
                "code": "Why This Explanation",
                "count": 5,
                "summary": "Giải thích tại sao lại đưa ra kết quả này thay vì kết quả khác."
            },
            {
                "code": "User Knowledge",
                "count": 6,
                "summary": "Cân nhắc kiến thức nền của người dùng."
            },
            {
                "code": "User Scepticism",
                "count": 8,
                "summary": "Khuyến khích người dùng kiểm tra lại kết quả AI."
            }
        ]
    }
}

ALL_AREAS = [
    {"name": "The Human-Centred in HCXAI", "principles": 54, "codes": ["User Knowledge", "Mental Model", "User Engagement", "Encourage Learning", "Types of Bias", "Novelty/Abnormality", "Cognitive Load", "Consider the User", "Consider the Wider Context", "Consider the Task"]},
    {"name": "Design Aspects of HCXAI", "principles": 51, "codes": ["Involve Users and Stakeholders", "Presentation", "Evaluation", "Involve Multidisciplinary Experts", "Iterative Design", "Is Explanation Needed", "Goal of Explanation", "Tradeoffs"]},
    {"name": "The XAI in HCXAI", "principles": 137, "codes": ["Information Used in Explanation", "Feature Importance", "Case Similarity/Dissimilarity", "Types of Explanation", "Use Case Specific Information", "Contextual Information", "Why System Exists", "General System Explanation", "Explain System Strengths/Weaknesses", "Explain Capabilities Statement", "Certainty/Confidence", "User Scepticism", "Why This Explanation", "Combine Explanations", "Examples of Combined Explanation"]},
    {"name": "Characteristics of HCXAI", "principles": 88, "codes": ["Adaptable", "Appropriately Simple", "Traceable", "Interactive", "Accurate", "Time Sensitive", "Controllable", "Consistent", "Conversational", "Understandable"]}
]
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: add principles data module from paper"
```

---
### Task 3: XAI Explainer Module

**Files:**
- Create: `Project/Seminar1/xai/explainer.py`
- Create: `Project/Seminar1/xai/counterfactual.py`

**Interfaces:**
- Consumes: `model/loan_model.pkl`, profile features dict
- Produces: prediction, probability, SHAP values, counterfactual results

- [ ] **Step 1: Write explainer.py**

```python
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
```

- [ ] **Step 2: Write counterfactual.py**

```python
import copy

def generate_counterfactuals(features_dict, result):
    cf_scenarios = []

    if result['label'] == 'Từ chối':
        cf_scenarios.append({
            'title': 'Nếu vay ít hơn?',
            'changes': {'credit_amount': int(features_dict['credit_amount'] * 0.5)},
            'logic': 'Giảm 50% số tiền vay có thể giảm rủi ro'
        })
        cf_scenarios.append({
            'title': 'Nếu rút ngắn thời gian?',
            'changes': {'duration': max(6, int(features_dict['duration'] * 0.5))},
            'logic': 'Thời gian vay ngắn hơn giúp giảm rủi ro'
        })
        cf_scenarios.append({
            'title': 'Nếu có tài sản đảm bảo?',
            'changes': {'property': 'real_estate'},
            'logic': 'Tài sản đảm bảo làm tăng độ tin cậy'
        })
    else:
        cf_scenarios.append({
            'title': 'Nếu muốn vay thêm?',
            'changes': {'credit_amount': int(features_dict['credit_amount'] * 0.3)},
            'logic': 'Có thể vay thêm với hồ sơ hiện tại'
        })

    return cf_scenarios

def what_if(features_dict, changes):
    modified = copy.deepcopy(features_dict)
    for k, v in changes.items():
        modified[k] = v
    return modified
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: add XAI explainer and counterfactual modules"
```

---
### Task 4: Level 0 — Black Box

**Files:**
- Create: `Project/Seminar1/hcxai/level_0_blackbox.py`

**Interfaces:**
- Consumes: prediction result dict
- Produces: HTML string for Streamlit display

- [ ] **Step 1: Write level_0_blackbox.py**

```python
def render_level_0(result):
    label = result['label']
    confidence = result['confidence']

    if label == 'Chấp nhận':
        emoji = "✅"
        color = "#1a7d36"
    else:
        emoji = "❌"
        color = "#c41e1e"

    html = f"""
    <div style="text-align:center; padding:2rem;">
        <div style="font-size:5rem;">{emoji}</div>
        <div style="font-size:2.5rem; font-weight:700; color:{color}; margin:1rem 0;">
            {label}
        </div>
        <div style="font-size:1rem; color:#666;">
            Độ tin cậy: {confidence:.1%}
        </div>
        <div style="margin-top:2rem; padding:1rem; background:#f0f0f0; border-radius:8px; color:#888; font-style:italic;">
            Không có giải thích — Black Box
        </div>
    </div>
    """
    return html
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Level 0 Black Box renderer"
```

---
### Task 5: Level 1 — Technical XAI

**Files:**
- Create: `Project/Seminar1/hcxai/level_1_technical.py`

**Interfaces:**
- Consumes: prediction result, features dict
- Produces: HTML string + SHAP chart for Streamlit

- [ ] **Step 1: Write level_1_technical.py**

```python
import shap
import pickle
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import io
import base64

MODEL_PATH = 'model/loan_model.pkl'

def render_level_1(result, features_dict):
    with open(MODEL_PATH, 'rb') as f:
        data = pickle.load(f)
    model = data['model']
    feature_cols = data['feature_cols']
    encoders = data['encoders']

    encoded = {}
    for col, val in features_dict.items():
        if col in encoders:
            encoded[col] = encoders[col].transform([str(val)])[0]
        else:
            encoded[col] = val
    X = pd.DataFrame([encoded])[feature_cols]

    explainer = shap.TreeExplainer(model)
    shap_values = explainer.shap_values(X)

    if isinstance(shap_values, list):
        shap_vals = shap_values[1] if len(shap_values) > 1 else shap_values[0]
    else:
        shap_vals = shap_values

    shap_vals_2d = np.array(shap_vals).reshape(1, -1)
    X_2d = X.values.reshape(1, -1)

    plt.figure(figsize=(10, 6))
    shap.summary_plot(shap_vals_2d, X_2d, feature_names=feature_cols, show=False)
    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight', dpi=100)
    plt.close()
    buf.seek(0)
    img_b64 = base64.b64encode(buf.read()).decode('utf-8')

    features_sorted = sorted(zip(feature_cols, X.iloc[0].values),
                           key=lambda x: abs(shap_vals[0][feature_cols.index(x[0])]),
                           reverse=True)[:5]

    html = f"""
    <div style="padding:1rem;">
        <h3>📊 Phân tích Feature Importance</h3>
        <p>Dưới đây là các yếu tố quan trọng nhất ảnh hưởng đến quyết định:</p>
        <img src="data:image/png;base64,{img_b64}" style="width:100%; max-width:600px;" />
        <h4 style="margin-top:1.5rem;">Top 5 yếu tố ảnh hưởng:</h4>
        <table style="width:100%; border-collapse:collapse;">
            <tr style="background:#f0f2f6;"><th>Yếu tố</th><th>Giá trị</th><th>Mức ảnh hưởng</th></tr>
    """
    for feat, val in features_sorted:
        idx = feature_cols.index(feat)
        shap_val = shap_vals[0][idx]
        arrow = "↑" if shap_val > 0 else "↓"
        html += f"<tr><td>{feat}</td><td>{val}</td><td>{arrow} {abs(shap_val):.3f}</td></tr>"

    html += """
        </table>
        <div style="margin-top:1rem; padding:0.75rem; background:#fff3cd; border-radius:8px;">
            <strong>⚙ Technical:</strong> Đây là giải thích kỹ thuật dành cho chuyên gia. Yêu cầu kiến thức về ML.
        </div>
    </div>
    """
    return html
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Level 1 Technical XAI renderer with SHAP"
```

---
### Task 6: Level 2 — Basic HCXAI

**Files:**
- Create: `Project/Seminar1/hcxai/level_2_basic_hcxai.py`

**Interfaces:**
- Consumes: prediction result, features dict
- Produces: HTML string with Vietnamese NL explanation

- [ ] **Step 1: Write level_2_basic_hcxai.py**

```python
def render_level_2(result, features_dict):
    label = result['label']
    confidence = result['confidence']
    prob_good = result['probability_good']

    if label == 'Chấp nhận':
        emoji = "✅"
        color = "#1a7d36"
        lines = [
            f"Hồ sơ vay của bạn đã được <strong>chấp nhận</strong>.",
            f"Thu nhập và lịch sử tín dụng của bạn đáp ứng yêu cầu.",
            f"Tỷ lệ nợ trên thu nhập ở mức an toàn.",
            f"Mục đích vay phù hợp với chính sách của ngân hàng."
        ]
    else:
        emoji = "❌"
        color = "#c41e1e"
        reasons = []
        if features_dict.get('checking_status') == '<0':
            reasons.append("Tài khoản hiện tại đang âm")
        if features_dict.get('credit_history') in ('critical', 'delay'):
            reasons.append("Lịch sử tín dụng có vấn đề (nợ quá hạn)")
        if features_dict.get('credit_amount', 0) > 10000 and features_dict.get('employment') in ('<1', '1<=x<4'):
            reasons.append("Số tiền vay cao so với thời gian làm việc")
        if features_dict.get('savings_status') == '<100':
            reasons.append("Không có tiết kiệm")

        if not reasons:
            reasons.append("Rủi ro tín dụng tổng thể cao")

        lines = [
            f"Hồ sơ vay của bạn đã bị <strong>từ chối</strong>.",
            f"Các lý do chính:",
        ]
        for i, r in enumerate(reasons, 1):
            lines.append(f"({i}) {r}")
        lines.append(f"Mức độ rủi ro cao hơn ngưỡng cho phép.")

    html = f"""
    <div style="padding:1rem;">
        <div style="text-align:center; font-size:3rem;">{emoji}</div>
        <div style="text-align:center; font-size:1.8rem; font-weight:700; color:{color};">
            {label}
        </div>
        <div style="text-align:center; margin:0.5rem 0; color:#666;">
            Mức độ tin cậy: {confidence:.0%}
        </div>
        <div style="background:#f0f8ff; padding:1.5rem; border-radius:12px; margin-top:1rem; font-size:1.1rem; line-height:1.8;">
            {"<br>".join(lines)}
        </div>
        <div style="margin-top:1rem; padding:0.75rem; background:#d4edda; border-radius:8px;">
            <strong>💡 Vì sao đây là HCXAI?</strong> Giải thích bằng ngôn ngữ đơn giản,
            không thuật ngữ kỹ thuật, có confidence score, không gây quá tải nhận thức.
        </div>
    </div>
    """
    return html
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Level 2 Basic HCXAI renderer with Vietnamese NL"
```

---
### Task 7: Level 3 — Full HCXAI

**Files:**
- Create: `Project/Seminar1/hcxai/level_3_full_hcxai.py`

**Interfaces:**
- Consumes: prediction result, features dict, counterfactual scenarios
- Produces: HTML string with full HCXAI experience

- [ ] **Step 1: Write level_3_full_hcxai.py**

```python
def render_level_3(result, features_dict, counterfactuals):
    label = result['label']
    confidence = result['confidence']

    if label == 'Chấp nhận':
        emoji = "✅"
        color = "#1a7d36"
    else:
        emoji = "❌"
        color = "#c41e1e"

    cf_buttons = ""
    for cf in counterfactuals:
        cf_buttons += f"""
        <button onclick="alert('Giả lập: {cf['title']} — {cf['logic']}')"
                style="margin:0.3rem; padding:0.5rem 1rem; background:#e8f4fd; border:1px solid #90caf9; border-radius:20px; cursor:pointer;">
            🔄 {cf['title']}
        </button>
        """

    html = f"""
    <div style="padding:1rem;">
        <div style="text-align:center; font-size:3rem;">{emoji}</div>
        <div style="text-align:center; font-size:1.8rem; font-weight:700; color:{color};">
            {label}
        </div>
        <div style="text-align:center; margin:0.5rem 0; color:#666;">
            Độ tin cậy: {confidence:.0%}
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-top:1.5rem;">

            <div style="background:#fff8e1; padding:1rem; border-radius:12px; border-left:4px solid #ff9800;">
                <h4>🔍 Truy xuất (Traceable)</h4>
                <p>Quyết định dựa trên phân tích {features_dict.get('existing_credits', 'N/A')} khoản vay trước đây
                và lịch sử tín dụng: <strong>{features_dict.get('credit_history', 'N/A')}</strong>.</p>
            </div>

            <div style="background:#e8f5e9; padding:1rem; border-radius:12px; border-left:4px solid #4caf50;">
                <h4>🎯 Có thể kiểm soát (Controllable)</h4>
                <p>Bạn có thể thay đổi các tham số và xem ảnh hưởng:</p>
                <div>{cf_buttons}</div>
            </div>

            <div style="background:#e3f2fd; padding:1rem; border-radius:12px; border-left:4px solid #2196f3;">
                <h4>💬 Hội thoại (Conversational)</h4>
                <p>Hãy thử đặt câu hỏi "Nếu...?" ở trên để xem các kịch bản thay thế.</p>
            </div>

            <div style="background:#fce4ec; padding:1rem; border-radius:12px; border-left:4px solid #e91e63;">
                <h4>🔄 Thích ứng (Adaptable)</h4>
                <p><em>Chế độ hiện tại: Giải thích cho nhân viên ngân hàng</em></p>
                <p><a href="#" style="color:#1565c0;">→ Chuyển sang chế độ khách hàng</a></p>
            </div>

        </div>

        <div style="margin-top:1.5rem; padding:1rem; background:#e8f5e9; border-radius:12px;">
            <h4>🧠 10 Đặc tính HCXAI đã áp dụng tại Level này:</h4>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-top:0.5rem;">
                <span style="background:#4caf50; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Adaptable</span>
                <span style="background:#4caf50; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Conversational</span>
                <span style="background:#4caf50; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Traceable</span>
                <span style="background:#4caf50; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Interactive</span>
                <span style="background:#4caf50; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Controllable</span>
                <span style="background:#ff9800; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Accurate</span>
                <span style="background:#ff9800; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Time Sensitive</span>
                <span style="background:#9e9e9e; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Simple</span>
                <span style="background:#9e9e9e; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Understandable</span>
                <span style="background:#9e9e9e; color:white; padding:0.25rem 0.75rem; border-radius:15px;">Consistent</span>
            </div>
        </div>
    </div>
    """
    return html
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Level 3 Full HCXAI renderer"
```

---
### Task 8: Main Streamlit App

**Files:**
- Create: `Project/Seminar1/app.py`

**Interfaces:**
- Consumes: all previous modules
- Produces: runnable Streamlit web app

- [ ] **Step 1: Write app.py**

```python
import streamlit as st
import json
from xai.explainer import predict
from xai.counterfactual import generate_counterfactuals
from hcxai.level_0_blackbox import render_level_0
from hcxai.level_1_technical import render_level_1
from hcxai.level_2_basic_hcxai import render_level_2
from hcxai.level_3_full_hcxai import render_level_3
from principles.principles_data import LEVEL_PRINCIPLES, ALL_AREAS

st.set_page_config(page_title="HCXAI Spectrum — Loan Approval", layout="wide")

st.title("🧠 HCXAI Spectrum — Phê duyệt khoản vay")
st.markdown("Dựa trên paper: *Design Principles for Human-Centred Explainable AI: A Scoping Review* (Hughes et al., 2026)")

with open('data/profiles.json') as f:
    profiles = json.load(f)

left_col, center_col, right_col = st.columns([1.5, 4, 2.5])

with left_col:
    st.subheader("👤 Chọn hồ sơ vay")
    selected_id = None
    for p in profiles:
        btn_label = f"{p['name']}\n{p['description']}"
        if st.button(f"{p['name']}: {p['description']}", key=f"profile_{p['id']}", use_container_width=True):
            selected_id = p['id']

    if selected_id is None:
        selected_id = 1

    profile = next(p for p in profiles if p['id'] == selected_id)

    st.divider()
    st.caption("**Chi tiết hồ sơ:**")
    for k, v in profile['features'].items():
        st.text(f"{k}: {v}")

if selected_id:
    profile = next(p for p in profiles if p['id'] == selected_id)
    result = predict(profile['features'])
    cfs = generate_counterfactuals(profile['features'], result)

    with center_col:
        st.subheader("📊 Kết quả thẩm định")

        tabs = st.tabs(["🚫 Black Box", "📊 Technical XAI", "💬 Basic HCXAI", "🧠 Full HCXAI"])

        with tabs[0]:
            st.markdown(render_level_0(result), unsafe_allow_html=True)

        with tabs[1]:
            st.markdown(render_level_1(result, profile['features']), unsafe_allow_html=True)

        with tabs[2]:
            st.markdown(render_level_2(result, profile['features']), unsafe_allow_html=True)

        with tabs[3]:
            st.markdown(render_level_3(result, profile['features'], cfs), unsafe_allow_html=True)

    with right_col:
        st.subheader("📜 Principles đang áp dụng")
        current_tab = st.session_state.get('active_tab', 0)
        level_data = LEVEL_PRINCIPLES.get(current_tab, LEVEL_PRINCIPLES[0])

        st.markdown(f"### {level_data['icon']} Level {current_tab}: {level_data['name']}")
        st.caption(level_data['description'])

        for p in level_data['principles']:
            with st.expander(f"📌 {p['code']} ({p['count']} principles)"):
                st.write(p['summary'])

        if current_tab == 0:
            st.info("Level này không áp dụng principle nào — đây là baseline.")

        st.divider()
        st.subheader("📚 Tổng quan 4 Areas từ paper")

        for area in ALL_AREAS:
            with st.expander(f"{area['name']} ({area['principles']} principles)"):
                st.write(", ".join(area['codes']))
```

- [ ] **Step 2: Run the app to verify it starts**

```bash
streamlit run app.py
```

Expected: App opens in browser, profiles load, clicking tabs changes explanation.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: add main Streamlit app with 4-level HCXAI spectrum"
```

---
### Task 9: Final Polish & Readme

**Files:**
- Modify: `Project/Seminar1/README.md`
- Modify: `Project/Seminar1/app.py` (final tweaks)

- [ ] **Step 1: Add app state tracking for active tab**

Add to `app.py` after `st.set_page_config`:

```python
if 'active_tab' not in st.session_state:
    st.session_state.active_tab = 0

# Update active tab when user clicks a tab
st.markdown("""
<script>
const tabs = document.querySelectorAll('[data-baseweb="tab"]');
tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
        window.parent.postMessage({type: 'streamlit:tab_change', index: i}, '*');
    });
});
</script>
""", unsafe_allow_html=True)
```

- [ ] **Step 2: Write README.md**

```markdown
# HCXAI Spectrum — Loan Approval Demo

Demo trực quan 4 cấp độ của Human-Centred Explainable AI (HCXAI) dựa trên paper:

> **"Design Principles for Human-Centred Explainable AI: A Scoping Review"** (Hughes et al., 2026)

## Dataset

German Credit Dataset (UCI) — 1,000 hồ sơ vay, 20 features.

## Cách chạy

```bash
pip install -r requirements.txt
python model/train.py
streamlit run app.py
```

## 4 Levels

| Level | Mô tả |
|-------|-------|
| 🚫 Black Box | Chỉ hiển thị kết quả, không giải thích |
| 📊 Technical XAI | SHAP feature importance, số liệu kỹ thuật |
| 💬 Basic HCXAI | Giải thích tiếng Việt đơn giản, có confidence |
| 🧠 Full HCXAI | Hội thoại, thích ứng, truy xuất — đúng chuẩn HCXAI |
```

- [ ] **Step 3: Final commit and push**

```bash
git add -A && git commit -m "docs: add README and final polish"
git push origin main
```
