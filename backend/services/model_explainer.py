"""
Enhanced Model Explainer Service - Mental Model Explanation
Provides comprehensive literacy-adaptive explanations of the loan approval model
Implements HCXAI principles with Vietnamese banking context
"""

from typing import Dict, Any, List, Optional, Tuple
import json
import numpy as np
from datetime import datetime


class ModelExplainer:
    """Service for generating literacy-appropriate model explanations"""
    
    def __init__(self):
        self.literacy_templates = self._initialize_templates()
        self.feature_explanations = self._initialize_feature_explanations()
        self.vietnamese_banking_context = self._initialize_vietnamese_context()
        self.model_architectures = self._initialize_model_architectures()
        
    def _initialize_vietnamese_context(self) -> Dict[str, Any]:
        """Initialize Vietnamese banking specific context and terminology"""
        return {
            "regulatory_framework": {
                "sbd_circular": "Thông tư 39/2016/TT-NHNN về quản lý rủi ro tín dụng",
                "credit_rating": "Xếp hạng tín dụng theo quy định NHNN",
                "collateral_law": "Luật Giao dịch đảm bảo 2017"
            },
            "banking_terminology": {
                "cif": "Mã số khách hàng (Customer Information File)",
                "car": "Tỷ lệ an toàn vốn (Capital Adequacy Ratio)", 
                "npl": "Nợ xấu (Non-Performing Loan)",
                "risk_weight": "Hệ số rủi ro theo Basel II",
                "provision": "Dự phòng rủi ro tín dụng"
            },
            "credit_categories": {
                "1": "Nợ đủ tiêu chuẩn",
                "2": "Nợ cần chú ý", 
                "3": "Nợ dưới tiêu chuẩn",
                "4": "Nợ nghi ngờ",
                "5": "Nợ có khả năng mất vốn"
            }
        }
        
    def _initialize_model_architectures(self) -> Dict[str, Dict[str, Any]]:
        """Initialize detailed model architecture information"""
        return {
            "random_forest": {
                "display_name": "Random Forest",
                "vietnamese_name": "Rừng ngẫu nhiên", 
                "description": "Ensemble của nhiều cây quyết định",
                "strengths": ["Ổn định", "Giải thích dễ", "Tránh overfitting"],
                "interpretability": "high",
                "explanation_method": "Feature importance từ Gini impurity"
            },
            "xgboost": {
                "display_name": "XGBoost",
                "vietnamese_name": "Gradient Boosting cải tiến",
                "description": "Thuật toán boosting tối ưu hóa gradient",
                "strengths": ["Độ chính xác cao", "Xử lý missing values", "Regularization"],
                "interpretability": "medium",
                "explanation_method": "SHAP values và feature importance"
            },
            "neural_network": {
                "display_name": "Neural Network", 
                "vietnamese_name": "Mạng nơ-ron nhân tạo",
                "description": "Mô phỏng mạng lưới nơ-ron của não",
                "strengths": ["Học pattern phức tạp", "Phi tuyến", "Linh hoạt"],
                "interpretability": "low",
                "explanation_method": "Gradient-based attribution và LIME"
            },
            "logistic_regression": {
                "display_name": "Logistic Regression",
                "vietnamese_name": "Hồi quy Logistic", 
                "description": "Mô hình tuyến tính cho classification",
                "strengths": ["Đơn giản", "Nhanh", "Giải thích trực tiếp"],
                "interpretability": "very_high",
                "explanation_method": "Hệ số hồi quy (coefficients)"
            }
        }
    
    def _initialize_templates(self) -> Dict[str, Dict[str, str]]:
        """Initialize explanation templates for different literacy levels"""
        return {
            "beginner": {
                "title": "Hệ thống quyết định cho vay như thế nào?",
                "overview": """
Hãy tưởng tượng hệ thống như một người chuyên gia tài chính có kinh nghiệm. 
Khi bạn nộp đơn xin vay, hệ thống sẽ xem xét nhiều yếu tố về tình hình tài chính của bạn, 
giống như một nhân viên ngân hàng sẽ làm.

Hệ thống học từ hàng nghìn hồ sơ vay trước đó để biết được những người như thế nào 
thường trả nợ tốt và những người nào có thể gặp khó khăn.
""",
                "process": """
**Quá trình đánh giá diễn ra như sau:**

1. **Thu thập thông tin**: Hệ thống nhìn vào thu nhập, tuổi tác, lịch sử tín dụng của bạn
2. **So sánh mẫu**: Tìm những người có hoàn cảnh tương tự trong quá khứ
3. **Tính điểm rủi ro**: Đánh giá khả năng bạn sẽ trả nợ đúng hạn
4. **Đưa ra quyết định**: Chấp thuận hoặc từ chối dựa trên mức rủi ro
""",
                "factors": """
**Những yếu tố quan trọng nhất:**
- Thu nhập và công việc ổn định
- Lịch sử trả nợ trước đây  
- Tuổi tác và kinh nghiệm tài chính
- Số tiền muốn vay so với thu nhập
- Mục đích vay tiền
"""
            },
            "intermediate": {
                "title": "Cách thức hoạt động của mô hình Machine Learning",
                "overview": """
Hệ thống sử dụng thuật toán Machine Learning được huấn luyện trên dữ liệu lịch sử 
của khách hàng để dự đoán xác suất trả nợ. Mô hình áp dụng phân tích rủi ro 
thông qua việc nhận dạng các pattern trong dữ liệu.

Quá trình này dựa trên statistical learning theory và sử dụng các feature engineering 
techniques để tối ưu hóa độ chính xác dự đoán.
""",
                "process": """
**Quy trình xử lý dữ liệu:**

1. **Data Preprocessing**: Chuẩn hóa và làm sạch dữ liệu đầu vào
2. **Feature Engineering**: Tạo các biến phái sinh và encoding categorical variables
3. **Model Inference**: Áp dụng trained model để tính probability score
4. **Risk Assessment**: Mapping probability thành risk categories
5. **Decision Logic**: Apply business rules và regulatory constraints
""",
                "factors": """
**Feature Importance Analysis:**
- Credit History Score (trọng số cao nhất)
- Income-to-Debt Ratio và Debt Service Coverage
- Employment Stability Index
- Age Demographics và Credit Length
- Purpose Category Risk Scoring
- Geographic và Socioeconomic Indicators
"""
            },
            "expert": {
                "title": "Technical Architecture & Model Implementation",
                "overview": """
The system employs a ensemble gradient boosting model (likely XGBoost/LightGBM) 
trained on historical loan performance data. The architecture implements 
a two-stage pipeline: risk scoring followed by business rule validation.

Model performance is optimized for both accuracy and regulatory compliance, 
with built-in bias detection and fairness constraints. The system uses 
calibrated probability outputs with confidence intervals.
""",
                "process": """
**Technical Implementation Flow:**

1. **Input Validation & Preprocessing**: Schema validation, missing value imputation, outlier detection
2. **Feature Pipeline**: Automated feature engineering with categorical encoding, numerical scaling, interaction terms
3. **Model Ensemble**: Stacked ensemble with cross-validation, hyperparameter optimization via Bayesian optimization
4. **Calibration Layer**: Platt scaling for probability calibration, uncertainty quantification
5. **Business Logic Integration**: Regulatory constraint checking, bias monitoring, decision audit logging
""",
                "factors": """
**Model Architecture Details:**
- Base Models: XGBoost, Random Forest, Neural Network (MLP)
- Feature Selection: Recursive Feature Elimination with Cross-Validation
- Regularization: L1/L2 penalties, early stopping, dropout
- Evaluation Metrics: AUC-ROC, Precision-Recall, Fairness metrics (Equalized Odds, Demographic Parity)
- Monitoring: Model drift detection, feature importance tracking, performance degradation alerts
"""
            }
        }
    
    def _initialize_feature_explanations(self) -> Dict[str, Dict[str, str]]:
        """Initialize feature-specific explanations for different literacy levels"""
        return {
            "credit_amount": {
                "beginner": "Số tiền bạn muốn vay - số tiền càng lớn thì rủi ro càng cao",
                "intermediate": "Loan amount - higher amounts increase default risk exponentially", 
                "expert": "Principal loan amount with logarithmic risk scaling and income ratio normalization"
            },
            "duration": {
                "beginner": "Thời gian trả nợ - thời gian dài có thể tăng rủi ro thay đổi hoàn cảnh",
                "intermediate": "Loan duration affects risk profile through time-based uncertainty factors",
                "expert": "Loan term with compound risk modeling for macroeconomic exposure"
            },
            "credit_history": {
                "beginner": "Lịch sử tín dụng của bạn - đã từng vay trả thế nào trước đây",
                "intermediate": "Credit history score based on previous loan performance patterns",
                "expert": "Composite credit scoring with weighted historical performance metrics"
            },
            "purpose": {
                "beginner": "Mục đích vay tiền - vay mua nhà thường an toàn hơn vay tiêu dùng",
                "intermediate": "Loan purpose category with associated risk profiles and recovery rates",
                "expert": "Purpose-based risk stratification with sector-specific default modeling"
            },
            "savings_status": {
                "beginner": "Tình trạng tiết kiệm - có tiền dự phòng sẽ giúp trả nợ tốt hơn",
                "intermediate": "Savings account status indicating financial stability and emergency funds",
                "expert": "Liquidity indicators with buffer capacity analysis for stress scenarios"
            },
            "employment": {
                "beginner": "Tình trạng việc làm - công việc ổn định giúp thu nhập đều đặn",
                "intermediate": "Employment status and duration affecting income predictability",
                "expert": "Employment stability index with sector volatility and tenure weighting"
            }
        }
    
    def get_model_explanation(self, literacy_level: str = "intermediate") -> Dict[str, Any]:
        """
        Get complete model explanation for specified literacy level
        
        Args:
            literacy_level: One of 'beginner', 'intermediate', 'expert'
            
        Returns:
            Dict containing structured explanation content
        """
        if literacy_level not in self.literacy_templates:
            literacy_level = "intermediate"
        
        template = self.literacy_templates[literacy_level]
        
        return {
            "literacy_level": literacy_level,
            "title": template["title"],
            "overview": template["overview"].strip(),
            "process": template["process"].strip(),
            "key_factors": template["factors"].strip(),
            "technical_level": self._get_technical_level_description(literacy_level),
            "feature_explanations": self._get_feature_explanations(literacy_level)
        }
    
    def _get_technical_level_description(self, literacy_level: str) -> str:
        """Get description of technical complexity level"""
        levels = {
            "beginner": "Giải thích đơn giản, dễ hiểu cho người mới",
            "intermediate": "Giải thích kỹ thuật vừa phải cho người có kiến thức cơ bản",
            "expert": "Chi tiết kỹ thuật đầy đủ cho chuyên gia"
        }
        return levels.get(literacy_level, levels["intermediate"])
    
    def _get_feature_explanations(self, literacy_level: str) -> Dict[str, str]:
        """Get feature explanations for specified literacy level"""
        result = {}
        for feature, explanations in self.feature_explanations.items():
            result[feature] = explanations.get(literacy_level, explanations["intermediate"])
        return result
    
    def explain_prediction(self, features: Dict[str, Any], prediction: Dict[str, Any], 
                          literacy_level: str = "intermediate") -> Dict[str, Any]:
        """
        Generate explanation for a specific prediction
        
        Args:
            features: Input features for the prediction
            prediction: Model prediction results
            literacy_level: Explanation complexity level
            
        Returns:
            Detailed prediction explanation
        """
        base_explanation = self.get_model_explanation(literacy_level)
        
        # Add prediction-specific details
        result = base_explanation.copy()
        result.update({
            "prediction_details": {
                "risk_score": prediction.get("risk_score", 0),
                "approval_probability": prediction.get("approval_probability", 0),
                "decision": prediction.get("decision", "unknown"),
                "confidence": prediction.get("confidence", 0)
            },
            "input_analysis": self._analyze_input_features(features, literacy_level),
            "decision_factors": self._get_decision_factors(features, prediction, literacy_level)
        })
        
        return result
    
    def _analyze_input_features(self, features: Dict[str, Any], literacy_level: str) -> Dict[str, Any]:
        """Analyze and explain input features"""
        analysis = {}
        
        for feature_name, value in features.items():
            if feature_name in self.feature_explanations:
                analysis[feature_name] = {
                    "value": value,
                    "explanation": self.feature_explanations[feature_name].get(
                        literacy_level, self.feature_explanations[feature_name]["intermediate"]
                    ),
                    "impact": self._assess_feature_impact(feature_name, value, literacy_level)
                }
        
        return analysis
    
    def _assess_feature_impact(self, feature_name: str, value: Any, literacy_level: str) -> str:
        """Assess impact of feature value on prediction"""
        # Simplified impact assessment - in real implementation, 
        # this would use SHAP values or similar
        impact_templates = {
            "beginner": {
                "positive": "Yếu tố này giúp tăng khả năng được duyệt vay",
                "negative": "Yếu tố này có thể làm giảm khả năng được duyệt",
                "neutral": "Yếu tố này có tác động trung bình"
            },
            "intermediate": {
                "positive": "Feature contributes positively to approval probability",
                "negative": "Feature increases risk score and reduces approval chance",
                "neutral": "Feature has moderate impact on risk assessment"
            },
            "expert": {
                "positive": "Positive SHAP contribution to model output logits",
                "negative": "Negative feature importance with risk amplification",
                "neutral": "Minimal feature importance with low variance contribution"
            }
        }
        
        # Simplified logic - replace with actual model interpretation
        impact_type = "neutral"  # Default
        if feature_name == "credit_amount" and isinstance(value, (int, float)):
            impact_type = "negative" if value > 5000 else "positive"
        elif feature_name == "credit_history":
            impact_type = "positive" if "good" in str(value).lower() else "negative"
        
        return impact_templates[literacy_level][impact_type]
    
    def _get_decision_factors(self, features: Dict[str, Any], prediction: Dict[str, Any], 
                            literacy_level: str) -> List[str]:
        """Get key factors that influenced the decision"""
        factors = []
        
        if literacy_level == "beginner":
            factors = [
                "Thông tin tài chính cá nhân của bạn",
                "Lịch sử tín dụng và trả nợ",
                "Mục đích sử dụng khoản vay",
                "Khả năng trả nợ dựa trên thu nhập"
            ]
        elif literacy_level == "intermediate":
            factors = [
                "Credit risk scoring based on historical patterns",
                "Income-to-debt ratio analysis",
                "Employment stability and duration factors",
                "Loan purpose and collateral assessment"
            ]
        else:  # expert
            factors = [
                "Multi-variate risk model with ensemble predictions",
                "Feature importance ranking via SHAP analysis",
                "Regulatory compliance and bias detection results",
                "Confidence intervals and uncertainty quantification"
            ]
        
        return factors
    
    def get_multi_model_explanation(self, model_predictions: List[Dict[str, Any]], 
                                   literacy_level: str = "intermediate") -> Dict[str, Any]:
        """
        Generate comprehensive explanation for multi-model predictions
        
        Args:
            model_predictions: List of predictions from different models
            literacy_level: Explanation complexity level
            
        Returns:
            Comprehensive multi-model explanation with consensus analysis
        """
        
        # Calculate consensus metrics
        consensus_data = self._calculate_consensus(model_predictions)
        
        # Generate model-specific explanations
        model_explanations = {}
        for pred in model_predictions:
            model_name = pred.get("model_name", "unknown")
            model_explanations[model_name] = self._explain_single_model(pred, literacy_level)
        
        # Generate comparative analysis
        comparative_analysis = self._generate_comparative_analysis(model_predictions, literacy_level)
        
        return {
            "literacy_level": literacy_level,
            "timestamp": datetime.now().isoformat(),
            "consensus_metrics": consensus_data,
            "model_explanations": model_explanations,
            "comparative_analysis": comparative_analysis,
            "overall_recommendation": self._generate_overall_recommendation(
                consensus_data, literacy_level
            ),
            "confidence_assessment": self._assess_multi_model_confidence(
                model_predictions, literacy_level
            )
        }
    
    def _calculate_consensus(self, model_predictions: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Calculate consensus metrics across all models"""
        if not model_predictions:
            return {}
            
        # Extract predictions and probabilities
        predictions = [p.get("prediction", 0) for p in model_predictions]
        probabilities = [p.get("probability_good", 0) for p in model_predictions]
        confidences = [p.get("confidence", 0) for p in model_predictions]
        
        # Calculate consensus metrics
        avg_probability = np.mean(probabilities) if probabilities else 0
        std_probability = np.std(probabilities) if probabilities else 0
        avg_confidence = np.mean(confidences) if confidences else 0
        
        # Calculate agreement rate
        approve_count = sum(1 for p in predictions if p == 1)
        agreement_rate = approve_count / len(predictions) if predictions else 0
        
        # Determine consensus decision
        consensus_decision = 1 if avg_probability > 0.5 else 0
        consensus_label = "Chấp nhận" if consensus_decision == 1 else "Từ chối"
        
        return {
            "consensus_decision": consensus_decision,
            "consensus_label": consensus_label,
            "average_probability": round(avg_probability, 4),
            "probability_std": round(std_probability, 4),
            "average_confidence": round(avg_confidence, 4),
            "agreement_rate": round(agreement_rate, 4),
            "model_count": len(model_predictions),
            "unanimous": agreement_rate in [0.0, 1.0]
        }
    
    def _explain_single_model(self, prediction: Dict[str, Any], literacy_level: str) -> Dict[str, Any]:
        """Generate explanation for a single model prediction"""
        model_name = prediction.get("model_name", "unknown")
        model_info = self.model_architectures.get(model_name, {})
        
        explanation = {
            "model_info": {
                "name": model_info.get("display_name", model_name),
                "vietnamese_name": model_info.get("vietnamese_name", model_name),
                "description": model_info.get("description", ""),
                "strengths": model_info.get("strengths", []),
                "interpretability": model_info.get("interpretability", "medium")
            },
            "prediction_result": {
                "decision": prediction.get("prediction", 0),
                "label": "Chấp nhận" if prediction.get("prediction", 0) == 1 else "Từ chối",
                "probability": prediction.get("probability_good", 0),
                "confidence": prediction.get("confidence", 0)
            },
            "explanation_method": model_info.get("explanation_method", "Feature importance"),
            "literacy_adapted_explanation": self._adapt_explanation_to_literacy(
                prediction, model_info, literacy_level
            )
        }
        
        return explanation
    
    def _adapt_explanation_to_literacy(self, prediction: Dict[str, Any], 
                                      model_info: Dict[str, Any], literacy_level: str) -> str:
        """Adapt explanation based on literacy level"""
        model_name = model_info.get("display_name", "Model")
        probability = prediction.get("probability_good", 0)
        
        if literacy_level == "beginner":
            return f"""
{model_info.get('vietnamese_name', model_name)} đánh giá hồ sơ này với xác suất 
được duyệt là {probability*100:.1f}%. 

Mô hình này {model_info.get('description', 'phân tích dữ liệu')} và có điểm mạnh là 
{', '.join(model_info.get('strengths', [])[:2])}.

Kết luận: {'Nên duyệt vay' if probability > 0.5 else 'Cần xem xét thêm'}.
"""
        elif literacy_level == "intermediate":
            return f"""
{model_name} sử dụng {model_info.get('explanation_method', 'feature analysis')} 
để đưa ra quyết định với confidence {prediction.get('confidence', 0)*100:.1f}%.

Đặc điểm mô hình:
- Phương pháp: {model_info.get('description', 'Machine Learning')}
- Độ diễn giải: {model_info.get('interpretability', 'medium')}
- Điểm mạnh: {', '.join(model_info.get('strengths', []))}

Xác suất phê duyệt: {probability*100:.2f}%
"""
        else:  # expert
            return f"""
Technical Analysis - {model_name}:

Architecture: {model_info.get('description', 'Standard ML model')}
Interpretability Level: {model_info.get('interpretability', 'medium')} 
Explanation Method: {model_info.get('explanation_method', 'Feature importance')}

Performance Metrics:
- Prediction: {prediction.get('prediction', 'N/A')}
- Probability (P(good)): {probability:.4f}
- Model Confidence: {prediction.get('confidence', 0):.4f}
- Feature Importance Available: {'Yes' if prediction.get('feature_importance') else 'No'}

Model Strengths: {', '.join(model_info.get('strengths', []))}
"""
    
    def _generate_comparative_analysis(self, model_predictions: List[Dict[str, Any]], 
                                     literacy_level: str) -> Dict[str, Any]:
        """Generate comparative analysis between models"""
        if len(model_predictions) < 2:
            return {"message": "Cần ít nhất 2 mô hình để so sánh"}
        
        # Find best and worst performing models
        best_model = max(model_predictions, key=lambda x: x.get("confidence", 0))
        worst_model = min(model_predictions, key=lambda x: x.get("confidence", 0))
        
        # Calculate diversity metrics
        probabilities = [p.get("probability_good", 0) for p in model_predictions]
        diversity = np.std(probabilities) if len(probabilities) > 1 else 0
        
        analysis = {
            "model_agreement": {
                "high_agreement": diversity < 0.1,
                "diversity_score": round(diversity, 4),
                "interpretation": self._interpret_diversity(diversity, literacy_level)
            },
            "best_performer": {
                "model": best_model.get("model_name", "unknown"),
                "confidence": best_model.get("confidence", 0),
                "reason": "Confidence cao nhất trong nhóm"
            },
            "most_uncertain": {
                "model": worst_model.get("model_name", "unknown"),  
                "confidence": worst_model.get("confidence", 0),
                "reason": "Cần thêm thông tin để quyết định chắc chắn"
            }
        }
        
        return analysis
    
    def _interpret_diversity(self, diversity: float, literacy_level: str) -> str:
        """Interpret model diversity based on literacy level"""
        if literacy_level == "beginner":
            if diversity < 0.05:
                return "Tất cả mô hình đều đồng ý - quyết định rất tin cậy"
            elif diversity < 0.15:
                return "Các mô hình có ý kiến gần giống nhau - khá tin cậy"
            else:
                return "Các mô hình có ý kiến khác nhau - cần xem xét kỹ"
        elif literacy_level == "intermediate":
            if diversity < 0.05:
                return "High consensus across models - reliable prediction"
            elif diversity < 0.15:
                return "Moderate agreement - acceptable uncertainty level"
            else:
                return "Significant disagreement - requires additional analysis"
        else:  # expert
            return f"Model diversity σ = {diversity:.4f}. " + (
                "Low variance ensemble" if diversity < 0.05 else
                "Moderate ensemble variance" if diversity < 0.15 else
                "High variance - potential model instability"
            )
    
    def _generate_overall_recommendation(self, consensus_data: Dict[str, Any], 
                                       literacy_level: str) -> Dict[str, Any]:
        """Generate overall recommendation based on consensus"""
        avg_prob = consensus_data.get("average_probability", 0)
        avg_conf = consensus_data.get("average_confidence", 0)
        agreement = consensus_data.get("agreement_rate", 0)
        
        # Determine recommendation strength
        if avg_conf > 0.8 and agreement > 0.75:
            strength = "Mạnh"
            explanation = "Độ tin cậy cao và các mô hình đồng thuận"
        elif avg_conf > 0.6 and agreement > 0.5:
            strength = "Vừa phải"
            explanation = "Độ tin cậy tốt với sự đồng thuận hợp lý"
        else:
            strength = "Yếu"
            explanation = "Cần xem xét thêm do độ tin cậy thấp hoặc mô hình không đồng thuận"
        
        recommendation = {
            "decision": consensus_data.get("consensus_label", "Không xác định"),
            "strength": strength,
            "explanation": explanation,
            "probability": f"{avg_prob*100:.1f}%",
            "confidence": f"{avg_conf*100:.1f}%",
            "next_steps": self._get_next_steps(avg_conf, agreement, literacy_level)
        }
        
        return recommendation
    
    def _get_next_steps(self, confidence: float, agreement: float, literacy_level: str) -> List[str]:
        """Get recommended next steps based on confidence and agreement"""
        steps = []
        
        if confidence < 0.6:
            if literacy_level == "beginner":
                steps.append("Thu thập thêm thông tin từ khách hàng")
                steps.append("Kiểm tra lại các giấy tờ")
            else:
                steps.append("Collect additional customer information")
                steps.append("Review documentation completeness")
        
        if agreement < 0.5:
            if literacy_level == "beginner":
                steps.append("Tham vấn ý kiến chuyên gia")
                steps.append("Xem xét thêm các yếu tố định tính")
            else:
                steps.append("Consult with senior credit analyst")
                steps.append("Consider qualitative factors")
        
        if confidence > 0.8 and agreement > 0.75:
            if literacy_level == "beginner":
                steps.append("Có thể tiến hành quyết định")
                steps.append("Chuẩn bị hồ sơ phê duyệt")
            else:
                steps.append("Proceed with decision")
                steps.append("Prepare approval documentation")
        
        return steps
    
    def _assess_multi_model_confidence(self, model_predictions: List[Dict[str, Any]], 
                                     literacy_level: str) -> Dict[str, Any]:
        """Assess overall confidence in multi-model prediction"""
        confidences = [p.get("confidence", 0) for p in model_predictions]
        
        if not confidences:
            return {"error": "No confidence data available"}
        
        min_conf = min(confidences)
        max_conf = max(confidences) 
        avg_conf = np.mean(confidences)
        std_conf = np.std(confidences)
        
        # Confidence assessment
        if avg_conf > 0.8 and std_conf < 0.1:
            level = "Rất cao"
            color = "#22c55e"  # Green
            icon = "🟢"
        elif avg_conf > 0.6 and std_conf < 0.2:
            level = "Cao"
            color = "#84cc16"  # Light green
            icon = "🟡"
        elif avg_conf > 0.4:
            level = "Trung bình"
            color = "#f59e0b"  # Orange
            icon = "🟡"
        else:
            level = "Thấp"
            color = "#ef4444"  # Red
            icon = "🔴"
        
        assessment = {
            "level": level,
            "color": color,
            "icon": icon,
            "average_confidence": round(avg_conf, 3),
            "confidence_range": {
                "min": round(min_conf, 3),
                "max": round(max_conf, 3),
                "std": round(std_conf, 3)
            },
            "interpretation": self._interpret_confidence_level(avg_conf, std_conf, literacy_level)
        }
        
        return assessment
    
    def _interpret_confidence_level(self, avg_conf: float, std_conf: float, literacy_level: str) -> str:
        """Interpret confidence level based on literacy"""
        if literacy_level == "beginner":
            if avg_conf > 0.8:
                return "Hệ thống rất tự tin về quyết định này"
            elif avg_conf > 0.6:
                return "Hệ thống khá tự tin, có thể tin tưởng"
            else:
                return "Hệ thống chưa chắc chắn, cần xem xét thêm"
        elif literacy_level == "intermediate":
            if avg_conf > 0.8 and std_conf < 0.1:
                return "High confidence with low variance - reliable prediction"
            elif avg_conf > 0.6:
                return "Moderate to high confidence - acceptable for decision making"
            else:
                return "Low confidence - requires additional validation"
        else:  # expert
            return f"Multi-model confidence: μ={avg_conf:.3f}, σ={std_conf:.3f}. " + (
                "High reliability ensemble" if avg_conf > 0.8 and std_conf < 0.1 else
                "Moderate reliability" if avg_conf > 0.6 else
                "Low reliability - recommend human review"
            )