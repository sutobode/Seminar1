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
