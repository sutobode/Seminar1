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
