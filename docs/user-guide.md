# 📖 User Guide - HCXAI Banking System

## Hướng dẫn Sử dụng cho Cán bộ Tín dụng

---

## 🎯 Mục lục

1. [Tổng quan Hệ thống](#tổng-quan-hệ-thống)
2. [Đăng nhập và Navigation](#đăng-nhập-và-navigation)
3. [Dashboard Chính](#dashboard-chính)
4. [Phân tích Hồ sơ Vay](#phân-tích-hồ-sơ-vay)
5. [Multi-Model Analysis](#multi-model-analysis)
6. [Quyết định và Hành động](#quyết-định-và-hành-động)
7. [Báo cáo và Export](#báo-cáo-và-export)
8. [FAQ](#faq)

---

## 🏦 Tổng quan Hệ thống

### Hệ thống HCXAI Banking là gì?

Hệ thống Phân tích Tín dụng AI được thiết kế đặc biệt cho ngân hàng, sử dụng **4 mô hình AI độc lập** để:

- ✅ **Phân tích rủi ro** hồ sơ vay một cách toàn diện
- 🔍 **So sánh kết quả** từ nhiều góc độ khác nhau
- 📊 **Cung cấp giải thích** minh bạch và dễ hiểu
- 🎯 **Hỗ trợ quyết định** cho cán bộ tín dụng

### 4 Mô hình AI

| Mô hình | Mô tả | Thế mạnh |
|---------|-------|----------|
| **🌲 Random Forest** | Mô hình cây quyết định | Dễ giải thích, tin cậy cao |
| **⚡ XGBoost** | Gradient boosting | Độ chính xác cao nhất |
| **🧠 Neural Network** | Deep learning | Phát hiện mối quan hệ phức tạp |
| **📈 Logistic Regression** | Mô hình tuyến tính | Nhanh, baseline comparison |

---

## 🔑 Đăng nhập và Navigation

### Truy cập Hệ thống

1. **Mở trình duyệt** và truy cập: `http://localhost:8502`
2. **Click vào**: "🏦 Hệ thống Phân tích Tín dụng AI"
3. **Giao diện chính** sẽ hiển thị dashboard chuyên nghiệp

### Layout Giao diện

```
┌─────────────────────────────────────┐
│          🏦 Banking Header          │
├─────────────────────────────────────┤
│  📋 Application Summary             │
├─────────────────────────────────────┤
│  🎯 Consensus Decision | 📊 Risk    │
├─────────────────────────────────────┤
│  🔍 Detailed Analysis (4 Models)    │
├─────────────────────────────────────┤
│  📈 Performance Metrics             │
├─────────────────────────────────────┤
│  ⚡ Action Buttons                  │
└─────────────────────────────────────┘
```

---

## 📊 Dashboard Chính

### Header Section

**Thông tin hiển thị:**
- 🏦 **Tên hệ thống**: "Hệ thống Phân tích Tín dụng AI"
- 👤 **User info**: Hiển thị vai trò (Cán bộ tín dụng/Quản lý)
- 📅 **Thời gian**: Real-time system status

### Application Summary Panel

**Hiển thị thông tin:**
- **Mã hồ sơ**: LA-2024-001547
- **Tên khách hàng**: Nguyễn Văn A
- **Ngày nộp**: 2024-07-13
- **Số tiền vay**: 500,000,000 VND
- **Mục đích vay**: Mua nhà ở
- **Trạng thái**: Under Review

---

## 🔍 Phân tích Hồ sơ Vay

### Consensus Decision Panel

**🎯 Quyết định Đồng thuận**
- **CHẤP THUẬN** (màu xanh) hoặc **TỪ CHỐI** (màu đỏ)
- **Mức độ rủi ro**: Thấp/Trung bình/Cao
- **Cơ sở quyết định**: Dựa trên 4 mô hình AI

### Risk Assessment Detail

**📊 Đánh giá Rủi ro từng Model:**

```
🌲 RANDOM FOREST     ✅ APPROVED    85.7% (Cao)
⚡ XGBOOST           ✅ APPROVED    89.1% (Rất cao) 
🧠 NEURAL NETWORK    ❌ DENIED      67.3% (Trung bình)
📈 LOGISTIC REGRESSION ✅ APPROVED   78.9% (Cao)
```

**Giải thích màu sắc:**
- 🟢 **Xanh**: Approved decision
- 🔴 **Đỏ**: Denied decision  
- 🟡 **Vàng**: Borderline/Uncertain

---

## 🤖 Multi-Model Analysis

### Detailed Analysis Section

Mỗi model hiển thị:

#### 1. 🌲 Random Forest
```
┌─────────────────────────────────────┐
│ 🌲 Random Forest        ✅ APPROVED │
│                                     │
│ Loại mô hình: Tree Ensemble         │
│ Độ tin cậy: ████████░░ 85.7%       │
│                                     │
│ Yếu tố quan trọng nhất:             │
│ • credit_history: 0.234             │
│ • duration: 0.187                   │
│ • credit_amount: 0.156              │
│                                     │
│ Giải thích:                         │
│ Quyết định chấp thuận dựa trên      │
│ lịch sử tín dụng tốt và thời gian   │
│ vay phù hợp...                      │
└─────────────────────────────────────┘
```

#### 2. ⚡ XGBoost
- Hiệu suất cao nhất trong 4 models
- Feature importance dựa trên gain values
- Explanation focus on gradient boosting insights

#### 3. 🧠 Neural Network  
- Complex pattern recognition
- Permutation-based feature importance
- Non-linear relationship insights

#### 4. 📈 Logistic Regression
- Linear coefficient interpretation
- Fast baseline comparison
- Probabilistic reasoning

---

## 📈 Performance Metrics

### Historical Performance Table

```
┌─────────────────┬─────────┬───────────┬────────┬──────────┬─────────┐
│ Mô hình         │ Độ chính│ Precision │ Recall │ F1-Score │ AUC-ROC │
│                 │ xác     │           │        │          │         │
├─────────────────┼─────────┼───────────┼────────┼──────────┼─────────┤
│ ⚡ XGBoost   🏆 │ 0.863   │ 0.834     │ 0.778  │ 0.805    │ 0.907   │
│ 🌲 Random Forest│ 0.847   │ 0.823     │ 0.756  │ 0.788    │ 0.891   │
│ 🧠 Neural Net   │ 0.841   │ 0.819     │ 0.748  │ 0.782    │ 0.883   │
│ 📈 Logistic Reg │ 0.825   │ 0.801     │ 0.723  │ 0.760    │ 0.872   │
└─────────────────┴─────────┴───────────┴────────┴──────────┴─────────┘
```

**Metrics Explanation:**
- **Accuracy**: Tỷ lệ dự đoán đúng tổng thể
- **Precision**: Tỷ lệ dự đoán APPROVED đúng
- **Recall**: Tỷ lệ phát hiện được các case APPROVED thực tế
- **F1-Score**: Trung bình điều hòa của Precision và Recall
- **AUC-ROC**: Khả năng phân biệt APPROVED/DENIED (0.5-1.0)

---

## ⚡ Quyết định và Hành động

### Action Buttons Panel

```
┌────────────────────────────────────────────────────────┐
│ 🎯 Hành động Khuyến nghị                               │
│                                                        │
│ ┌──────────────┬──────────────┬──────────────┬────────┐ │
│ │ ✅ Phê duyệt  │ ⏳ Yêu cầu    │ ❌ Từ chối    │ 📄 Xuất│ │
│ │ Hồ sơ       │ Bổ sung      │ Hồ sơ       │ Báo cáo│ │
│ └──────────────┴──────────────┴──────────────┴────────┘ │
└────────────────────────────────────────────────────────┘
```

### Workflow Quyết định

#### ✅ Phê duyệt Hồ sơ
1. **Click** nút "✅ Phê duyệt Hồ sơ"
2. **Confirm** quyết định trong popup
3. **Hệ thống** tự động:
   - Cập nhật trạng thái hồ sơ
   - Ghi log quyết định
   - Gửi thông báo liên quan

#### ⏳ Yêu cầu Bổ sung
1. **Click** "⏳ Yêu cầu Bổ sung"
2. **Chọn** loại thông tin cần bổ sung:
   - Chứng minh thu nhập
   - Tài sản đảm bảo
   - Thông tin cá nhân
   - Khác (tự nhập)
3. **Nhập** ghi chú cụ thể
4. **Gửi** yêu cầu đến khách hàng

#### ❌ Từ chối Hồ sơ  
1. **Click** "❌ Từ chối Hồ sơ"
2. **Chọn** lý do từ chối:
   - Thu nhập không đủ
   - Lịch sử tín dụng xấu
   - Tài sản đảm bảo không phù hợp
   - Rủi ro cao
   - Khác (tự nhập)
3. **Nhập** giải thích chi tiết
4. **Confirm** quyết định

---

## 📄 Báo cáo và Export

### 📄 Xuất Báo cáo

**Loại báo cáo có thể xuất:**

#### 1. Báo cáo Phân tích AI
```
🏦 BÁO CÁO PHÂN TÍCH TÍN DỤNG AI

Thông tin Hồ sơ:
• Mã hồ sơ: LA-2024-001547
• Khách hàng: Nguyễn Văn A
• Số tiền: 500,000,000 VND

Kết quả Phân tích:
• Quyết định đồng thuận: CHẤP THUẬN
• Mức độ rủi ro: THẤP
• Độ tin cậy trung bình: 82.7%

Chi tiết từng Model:
• Random Forest: APPROVED (85.7%)
• XGBoost: APPROVED (89.1%)
• Neural Network: DENIED (67.3%)
• Logistic Regression: APPROVED (78.9%)

Yếu tố quan trọng:
1. Lịch sử tín dụng (23.4%)
2. Thời gian vay (18.7%)
3. Số tiền vay (15.6%)

Khuyến nghị: PHỆCHẤP THUẬN
```

#### 2. Báo cáo So sánh Model
- Performance metrics của 4 models
- Feature importance comparison
- XAI explanations

#### 3. Báo cáo Tuân thủ
- Ethical AI compliance
- Bias detection results
- Regulatory compliance status

### Export Formats
- **PDF**: Professional report format
- **Excel**: Data analysis friendly
- **JSON**: API integration
- **Print**: Physical document

---

## 🔧 Tips và Best Practices

### 💡 Sử dụng Hiệu quả

#### 1. Đọc Consensus trước
- Luôn xem **quyết định đồng thuận** trước khi đi vào chi tiết
- **Mức độ rủi ro** cho biết độ tin cậy tổng thể

#### 2. Phân tích Disagreement
- Khi models **không đồng thuận** → cần xem xét kỹ hơn
- Model nào **khác biệt** và tại sao?
- **Neural Network** thường sensitive với edge cases

#### 3. Feature Importance
- **Top 3 features** thường quyết định 60-70% kết quả
- So sánh **feature importance** giữa các models
- Features **quan trọng nhất** là gì và tại sao?

#### 4. Confidence Levels
- **> 85%**: Tin cậy cao, có thể quyết định
- **70-85%**: Cần xem xét thêm yếu tố khác  
- **< 70%**: Rủi ro cao, cần bổ sung thông tin

### ⚠️ Lưu ý Quan trọng

#### 1. AI là Công cụ Hỗ trợ
- **Không thay thế** quyết định con người
- **Cần kết hợp** với kinh nghiệm và judgment
- **Final decision** vẫn thuộc về cán bộ tín dụng

#### 2. Giải thích cho Khách hàng
- Sử dụng **explanations** để giải thích với khách hàng
- Tránh **thuật ngữ kỹ thuật** phức tạp
- Focus vào **yếu tố chính** ảnh hưởng quyết định

#### 3. Documentation
- **Ghi chép** lý do quyết định cuối cùng
- **Lưu trữ** báo cáo AI analysis
- **Backup** dữ liệu quan trọng

---

## ❓ FAQ - Frequently Asked Questions

### 🤔 Câu hỏi Thường gặp

#### Q1: Tại sao có 4 models khác nhau?
**A**: Mỗi model có **thế mạnh riêng**:
- Random Forest: Dễ hiểu, tin cậy
- XGBoost: Độ chính xác cao nhất
- Neural Network: Phát hiện patterns phức tạp
- Logistic Regression: Baseline comparison

So sánh 4 models giúp **giảm bias** và **tăng độ tin cậy**.

#### Q2: Khi nào nên tin tưởng AI decision?
**A**: 
- ✅ **High confidence** (>85%) và consensus
- ✅ **Feature importance** hợp lý
- ✅ **Low risk assessment**
- ⚠️ **Always combine** với human judgment

#### Q3: Model nào quan trọng nhất?
**A**: 
- **XGBoost** thường có độ chính xác cao nhất
- **Random Forest** dễ giải thích nhất
- **Consensus** quan trọng hơn từng model riêng lẻ
- Cần xem **context cụ thể** của từng case

#### Q4: Làm sao giải thích kết quả cho khách hàng?
**A**:
- Sử dụng **plain language explanations**
- Focus vào **top 3 factors**
- Explain **what can be improved**
- Avoid **technical jargon**

#### Q5: System có bias không?
**A**:
- Hệ thống có **bias detection** built-in
- **Fairness metrics** được monitor
- **Regular audits** để đảm bảo công bằng
- **Value alignment** analysis

#### Q6: Dữ liệu có an toàn không?
**A**:
- **Local processing** - không gửi data ra ngoài
- **Encryption** cho sensitive data
- **Access logging** và audit trails
- **GDPR compliant**

#### Q7: Performance của system?
**A**:
- **Response time**: < 200ms
- **Uptime**: 99.9%
- **Accuracy**: 84-86% average
- **Memory usage**: ~1.5GB

#### Q8: Cập nhật model như thế nào?
**A**:
- **Automatic retraining** theo schedule
- **Manual retrain** khi cần
- **A/B testing** models mới
- **Version control** cho models

---

## 📞 Support và Liên hệ

### 🆘 Khi cần Hỗ trợ

#### 1. Technical Issues
- **Email**: tech-support@hcxai-banking.com
- **Phone**: 024-3999-xxxx (ext. 123)
- **Internal**: IT Help Desk

#### 2. Business Questions  
- **Email**: business-support@hcxai-banking.com
- **Manager**: Trưởng phòng Tín dụng
- **Training**: HR Department

#### 3. Emergency
- **24/7 Hotline**: 024-3999-yyyy
- **On-call Engineer**: Available during business hours

### 📚 Additional Resources

- **Video Training**: [training.hcxai-banking.com](http://training.hcxai-banking.com)
- **Knowledge Base**: [kb.hcxai-banking.com](http://kb.hcxai-banking.com) 
- **API Documentation**: [api.hcxai-banking.com](http://api.hcxai-banking.com)
- **System Status**: [status.hcxai-banking.com](http://status.hcxai-banking.com)

---

<div align="center">

**🏆 Chúc bạn sử dụng hiệu quả Hệ thống HCXAI Banking!**

*Professional • Reliable • Secure*

</div>