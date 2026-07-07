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
