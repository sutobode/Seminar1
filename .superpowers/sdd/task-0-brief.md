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
