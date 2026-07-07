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
