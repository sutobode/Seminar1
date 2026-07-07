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
