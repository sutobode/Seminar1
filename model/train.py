import numpy as np
import pandas as pd
import pickle
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, roc_auc_score, confusion_matrix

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

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

model = RandomForestClassifier(n_estimators=200, max_depth=15, min_samples_leaf=2, random_state=42, n_jobs=-1)
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
y_proba = model.predict_proba(X_test)[:, 1]
acc = model.score(X_test, y_test)
auc = roc_auc_score(y_test, y_proba)
cm = confusion_matrix(y_test, y_pred).ravel()

cv = StratifiedKFold(5, shuffle=True, random_state=42)
cv_scores = cross_val_score(model, X, y, cv=cv, scoring='roc_auc')

importances = model.feature_importances_
top_idx = np.argsort(importances)[::-1][:10]

print(f'Test accuracy:     {acc:.3f}')
print(f'Test AUC-ROC:      {auc:.3f}')
print(f'5-fold CV AUC:     {cv_scores.mean():.3f} +/- {cv_scores.std():.3f}')
print(f'Confusion matrix:  TN={cm[0]} FP={cm[1]} FN={cm[2]} TP={cm[3]}')
print()
print(classification_report(y_test, y_pred, target_names=['Bad', 'Good']))
print('Top 10 feature importances:')
for i in top_idx:
    print(f'  {feature_cols[i]:<24} {importances[i]:.4f}')

with open('model/loan_model.pkl', 'wb') as f:
    pickle.dump({'model': model, 'feature_cols': feature_cols, 'encoders': encoders}, f)
print()
print('Model saved to model/loan_model.pkl')
