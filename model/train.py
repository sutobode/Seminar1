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
