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
