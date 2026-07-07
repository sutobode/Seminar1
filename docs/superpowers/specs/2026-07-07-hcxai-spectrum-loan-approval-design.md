# HCXAI Spectrum — Loan Approval App Design

> **Paper:** "Design Principles for Human-Centred Explainable AI: A Scoping Review" (Hughes et al., 2026, ACM TiiS)

**Goal:** Build a Streamlit web app that demonstrates HCXAI principles in action through a loan approval use case, using the German Credit dataset. Users select a loan profile and toggle between 4 levels of explanation depth to see how HCXAI transforms an AI system.

**Core idea:** One AI model, 4 levels of explanation — from Black Box to Full HCXAI — proving HCXAI is a *design process*, not just an XAI technique.

---

## Dataset

**German Credit Dataset** (UCI Statlog)
- 1,000 samples, 20 features, binary target (good/bad credit risk)
- Source: https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data
- Pre-loaded with 5 curated profiles for demo

---

## Architecture

```
Project/Seminar1/
├── app.py                          # Streamlit entry point
├── requirements.txt                # Dependencies
├── data/
│   ├── german_credit.csv           # Raw dataset
│   └── profiles.json               # 5 curated profiles
├── model/
│   ├── train.py                    # Train Random Forest classifier
│   └── loan_model.pkl              # Trained model
├── xai/
│   ├── explainer.py                # SHAP + explanation generators
│   └── counterfactual.py           # Simple counterfactual rules
├── hcxai/
│   ├── level_0_blackbox.py         # Level 0: raw prediction
│   ├── level_1_technical.py        # Level 1: SHAP + feature importance
│   ├── level_2_basic_hcxai.py      # Level 2: simple NL explanation
│   └── level_3_full_hcxai.py       # Level 3: full HCXAI (conversational, traceable, adaptable)
├── principles/
│   └── principles_data.py          # 330 principles data from paper
└── docs/
    └── superpowers/
        └── specs/
            └── 2026-07-07-hcxai-spectrum-loan-approval-design.md
```

### Component Responsibilities

| File | Role |
|------|------|
| `app.py` | Streamlit UI: profile selector, 4 tabs, principle sidebar |
| `data/german_credit.csv` | Raw German Credit dataset |
| `data/profiles.json` | 5 curated profiles with feature values + labels |
| `model/train.py` | Train and save Random Forest model |
| `model/loan_model.pkl` | Trained model artifact |
| `xai/explainer.py` | SHAP feature importance, prediction probability |
| `xai/counterfactual.py` | Rule-based "what if" counterfactual generation |
| `hcxai/level_*.py` | Each level's explanation logic |
| `principles/principles_data.py` | Paper's 43 codes, 4 areas, 330 principles mapped to levels |

---

## UI Flow

Single page, 3 zones:

```
┌──────────────────────────────────────────────────────────┐
│  HCXAI Spectrum — Loan Approval                          │
├────────────────┬─────────────────────────┬───────────────┤
│  Select Profile│  Prediction Result       │  Principles   │
│                 │                          │  Applied      │
│  [P1] Loan 6k   │  ┌───┬───┬────┬────┐   │               │
│  [P2] Loan 15k  │  │ B │ T │ BH │ FH │   │  • Feature    │
│  [P3] Loan 8k   │  └───┴───┴────┴────┘   │    Importance │
│  [P4] Loan 20k  │                          │  • Confidence │
│  [P5] Loan 5k   │  [Explanation content]   │  • Traceable  │
│                 │                          │  • ...        │
└────────────────┴─────────────────────────┴───────────────┘
```

### 4 Levels

#### Level 0: Black Box
- Display: "❌ Từ chối" or "✅ Chấp nhận" + probability
- No explanation whatsoever
- Principle mapping: *(none)*

#### Level 1: Technical XAI
- Display: SHAP waterfall/bar chart showing feature contributions
- Show similarity to other profiles in dataset (nearest neighbors)
- Predictive probability with threshold line
- Principle mapping: *Feature Importance (12 principles), Case Similarity/Dissimilarity (12), Certainty/Confidence (8)*

#### Level 2: Basic HCXAI
- Display: Natural language explanation in Vietnamese
  - "Khoản vay của bạn bị từ chối vì 3 lý do chính: (1) Dư nợ hiện tại quá cao, (2) Thời gian vay đề nghị quá dài, (3) Thu nhập không đủ so với số tiền vay."
  - "Mức độ tin cậy: 87%"
- Concise, simple language, no technical jargon
- Principle mapping: *Appropriately Simple (13), Understandable (5), Cognitive Load (4), Certainty/Confidence (8)*

#### Level 3: Full HCXAI
- Display: Multi-faceted explanation
  - **Traceable:** "Lý do từ chối dựa trên các hồ sơ tương tự trong quá khứ..." + show similar historical cases
  - **Controllable/Conversational:** Buttons: "Nếu vay ít hơn?", "Nếu rút ngắn thời gian?", "Nếu có tài sản đảm bảo?" → counterfactual results
  - **Adaptable:** Toggle between "Giải thích cho khách hàng" vs. "Giải thích cho nhân viên ngân hàng"
  - **Interactive:** Progress bar showing which principles are satisfied
- Principle mapping: *Adaptable (15), Conversational (7), Traceable (10), Interactive (8), Controllable (7), Why This Explanation (5), User Knowledge (6), User Scepticism (8)*

---

## Principles Sidebar

Each level shows a live list of HCXAI principles (from the paper's 43 codes) that are being demonstrated, with:
- Code name
- Short excerpt from paper
- Count of principles active at this level

---

## Model

- Algorithm: Random Forest (interpretable enough + good baseline)
- Train on German Credit (800 train / 200 test)
- Feature processing: encode categoricals, normalize numerics
- Save as `loan_model.pkl`

---

## Constraints

- Streamlit web app (single file entry point)
- All data local, no external API calls
- Vietnamese explanations for Basic HCXAI level
- Train model once, pre-save; app loads model on startup
- Must run on local machine without internet
