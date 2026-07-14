"""
Uncertainty Communication Service - Confidence and Risk Visualization
Provides clear communication of model uncertainty and confidence intervals
"""

from typing import Dict, Any, List, Tuple
import numpy as np
from dataclasses import dataclass
from enum import Enum


class UncertaintyLevel(Enum):
    """Uncertainty levels for easy interpretation"""
    VERY_HIGH = "very_high"
    HIGH = "high" 
    MEDIUM = "medium"
    LOW = "low"
    VERY_LOW = "very_low"


@dataclass
class UncertaintyMetrics:
    """Container for uncertainty-related metrics"""
    confidence_score: float
    uncertainty_level: UncertaintyLevel
    confidence_interval: Tuple[float, float]
    prediction_stability: float
    data_quality_score: float
    model_reliability: float


class UncertaintyCommunicator:
    """Service for communicating model uncertainty and confidence"""
    
    def __init__(self):
        self.uncertainty_thresholds = {
            UncertaintyLevel.VERY_LOW: 0.05,
            UncertaintyLevel.LOW: 0.15,
            UncertaintyLevel.MEDIUM: 0.25,
            UncertaintyLevel.HIGH: 0.35,
            UncertaintyLevel.VERY_HIGH: 1.0
        }
        
        self.communication_templates = self._initialize_communication_templates()
    
    def _initialize_communication_templates(self) -> Dict[str, Dict[str, str]]:
        """Initialize templates for uncertainty communication"""
        return {
            "beginner": {
                UncertaintyLevel.VERY_LOW: {
                    "title": "Độ tin cậy rất cao",
                    "description": "Hệ thống rất chắc chắn về quyết định này",
                    "advice": "Bạn có thể tin tưởng vào kết quả này",
                    "icon": "🎯",
                    "color": "#22c55e"
                },
                UncertaintyLevel.LOW: {
                    "title": "Độ tin cậy cao",
                    "description": "Hệ thống khá chắc chắn về quyết định này",
                    "advice": "Kết quả đáng tin cậy với mức rủi ro thấp",
                    "icon": "✅",
                    "color": "#16a34a"
                },
                UncertaintyLevel.MEDIUM: {
                    "title": "Độ tin cậy trung bình",
                    "description": "Hệ thống có một số băn khoăn về quyết định này",
                    "advice": "Nên xem xét thêm thông tin hoặc tham khảo chuyên gia",
                    "icon": "⚠️",
                    "color": "#f59e0b"
                },
                UncertaintyLevel.HIGH: {
                    "title": "Độ tin cậy thấp",
                    "description": "Hệ thống không chắc chắn về quyết định này",
                    "advice": "Cần đánh giá kỹ lưỡng thêm trước khi quyết định",
                    "icon": "🤔",
                    "color": "#f97316"
                },
                UncertaintyLevel.VERY_HIGH: {
                    "title": "Độ tin cậy rất thấp",
                    "description": "Hệ thống rất không chắc chắn về quyết định này",
                    "advice": "Bắt buộc phải có đánh giá thủ công từ chuyên gia",
                    "icon": "⚡",
                    "color": "#ef4444"
                }
            },
            "intermediate": {
                UncertaintyLevel.VERY_LOW: {
                    "title": "High Confidence Prediction",
                    "description": "Model có độ tin cậy cao với confidence interval hẹp",
                    "advice": "Prediction ổn định với variance thấp",
                    "icon": "🎯",
                    "color": "#22c55e"
                },
                UncertaintyLevel.LOW: {
                    "title": "Good Confidence Level",
                    "description": "Model confidence tốt với uncertainty được kiểm soát",
                    "advice": "Acceptable prediction quality cho business decision",
                    "icon": "✅", 
                    "color": "#16a34a"
                },
                UncertaintyLevel.MEDIUM: {
                    "title": "Moderate Uncertainty",
                    "description": "Model uncertainty ở mức trung bình, cần cẩn trọng",
                    "advice": "Recommend thêm feature engineering hoặc data validation",
                    "icon": "⚠️",
                    "color": "#f59e0b"
                },
                UncertaintyLevel.HIGH: {
                    "title": "High Uncertainty",
                    "description": "Model confidence thấp, prediction có thể không ổn định",
                    "advice": "Cần human review hoặc collect thêm data",
                    "icon": "🤔",
                    "color": "#f97316"
                },
                UncertaintyLevel.VERY_HIGH: {
                    "title": "Very High Uncertainty",
                    "description": "Model confidence rất thấp với high variance",
                    "advice": "Mandatory manual review, không nên automated decision",
                    "icon": "⚡",
                    "color": "#ef4444"
                }
            },
            "expert": {
                UncertaintyLevel.VERY_LOW: {
                    "title": "Low Epistemic Uncertainty",
                    "description": "σ² < 0.05, narrow confidence intervals, high prediction stability",
                    "advice": "Robust prediction with minimal model uncertainty",
                    "icon": "🎯",
                    "color": "#22c55e"
                },
                UncertaintyLevel.LOW: {
                    "title": "Acceptable Aleatoric Uncertainty",
                    "description": "Confidence interval width < 0.15, good calibration metrics",
                    "advice": "Within acceptable uncertainty bounds for production use",
                    "icon": "✅",
                    "color": "#16a34a"
                },
                UncertaintyLevel.MEDIUM: {
                    "title": "Moderate Prediction Variance",
                    "description": "Ensemble disagreement 15-25%, calibration slope deviation detected",
                    "advice": "Consider uncertainty quantification techniques or model recalibration",
                    "icon": "⚠️",
                    "color": "#f59e0b"
                },
                UncertaintyLevel.HIGH: {
                    "title": "High Model Uncertainty",
                    "description": "Wide confidence intervals, low bootstrap stability",
                    "advice": "Implement uncertainty-aware decision framework",
                    "icon": "🤔",
                    "color": "#f97316"
                },
                UncertaintyLevel.VERY_HIGH: {
                    "title": "Critical Uncertainty Level",
                    "description": "Prediction variance > 0.35, poor calibration, out-of-distribution alert",
                    "advice": "Human-in-the-loop required, potential model failure mode",
                    "icon": "⚡",
                    "color": "#ef4444"
                }
            }
        }
    
    def analyze_uncertainty(self, prediction: Dict[str, Any], features: Dict[str, Any] = None) -> UncertaintyMetrics:
        """
        Analyze uncertainty metrics for a prediction
        
        Args:
            prediction: Model prediction results
            features: Input features (optional, for additional analysis)
            
        Returns:
            UncertaintyMetrics object with comprehensive uncertainty analysis
        """
        confidence = prediction.get('confidence', 0.5)
        probability_good = prediction.get('probability_good', 0.5)
        
        # Calculate uncertainty score (inverse of confidence)
        uncertainty_score = 1.0 - confidence
        
        # Determine uncertainty level
        uncertainty_level = self._categorize_uncertainty(uncertainty_score)
        
        # Calculate confidence interval based on prediction probability
        ci_width = uncertainty_score * 0.3  # Simplified CI calculation
        ci_lower = max(0.0, probability_good - ci_width/2)
        ci_upper = min(1.0, probability_good + ci_width/2)
        confidence_interval = (ci_lower, ci_upper)
        
        # Calculate prediction stability (simulation)
        prediction_stability = self._calculate_prediction_stability(prediction, features)
        
        # Assess data quality
        data_quality_score = self._assess_data_quality(features) if features else 0.8
        
        # Model reliability score
        model_reliability = self._calculate_model_reliability(prediction)
        
        return UncertaintyMetrics(
            confidence_score=confidence,
            uncertainty_level=uncertainty_level,
            confidence_interval=confidence_interval,
            prediction_stability=prediction_stability,
            data_quality_score=data_quality_score,
            model_reliability=model_reliability
        )
    
    def communicate_uncertainty(self, uncertainty_metrics: UncertaintyMetrics, 
                              literacy_level: str = "intermediate") -> Dict[str, Any]:
        """
        Generate user-friendly uncertainty communication
        
        Args:
            uncertainty_metrics: Analyzed uncertainty metrics
            literacy_level: User literacy level for adapted communication
            
        Returns:
            Structured uncertainty communication
        """
        template = self.communication_templates[literacy_level][uncertainty_metrics.uncertainty_level]
        
        # Generate explanation based on literacy level
        explanation = self._generate_uncertainty_explanation(uncertainty_metrics, literacy_level)
        
        # Create visualization data
        visual_data = self._generate_uncertainty_visualizations(uncertainty_metrics)
        
        # Generate actionable recommendations
        recommendations = self._generate_recommendations(uncertainty_metrics, literacy_level)
        
        return {
            "uncertainty_level": uncertainty_metrics.uncertainty_level.value,
            "confidence_score": uncertainty_metrics.confidence_score,
            "confidence_percentage": f"{uncertainty_metrics.confidence_score * 100:.1f}%",
            "title": template["title"],
            "description": template["description"],
            "advice": template["advice"],
            "icon": template["icon"],
            "color": template["color"],
            "explanation": explanation,
            "confidence_interval": {
                "lower": f"{uncertainty_metrics.confidence_interval[0] * 100:.1f}%",
                "upper": f"{uncertainty_metrics.confidence_interval[1] * 100:.1f}%",
                "width": f"{(uncertainty_metrics.confidence_interval[1] - uncertainty_metrics.confidence_interval[0]) * 100:.1f}%"
            },
            "metrics": {
                "prediction_stability": f"{uncertainty_metrics.prediction_stability * 100:.1f}%",
                "data_quality": f"{uncertainty_metrics.data_quality_score * 100:.1f}%",
                "model_reliability": f"{uncertainty_metrics.model_reliability * 100:.1f}%"
            },
            "visual_data": visual_data,
            "recommendations": recommendations,
            "literacy_level": literacy_level
        }
    
    def _categorize_uncertainty(self, uncertainty_score: float) -> UncertaintyLevel:
        """Categorize uncertainty score into levels"""
        for level, threshold in self.uncertainty_thresholds.items():
            if uncertainty_score <= threshold:
                return level
        return UncertaintyLevel.VERY_HIGH
    
    def _calculate_prediction_stability(self, prediction: Dict[str, Any], features: Dict[str, Any] = None) -> float:
        """Calculate prediction stability score"""
        # In a real implementation, this would use ensemble variance, 
        # bootstrap sampling, or cross-validation stability
        base_confidence = prediction.get('confidence', 0.5)
        
        # Simulate stability based on prediction characteristics
        probability_good = prediction.get('probability_good', 0.5)
        
        # More extreme probabilities tend to be more stable
        extremeness = abs(probability_good - 0.5) * 2
        stability = base_confidence * (0.7 + 0.3 * extremeness)
        
        return min(1.0, stability)
    
    def _assess_data_quality(self, features: Dict[str, Any]) -> float:
        """Assess data quality score based on input features"""
        if not features:
            return 0.5
            
        total_features = len(features)
        missing_count = sum(1 for v in features.values() if v is None or v == '')
        
        # Basic data quality assessment
        completeness_score = (total_features - missing_count) / total_features
        
        # Check for reasonable ranges (simplified)
        validity_score = 1.0
        if 'age' in features:
            age = features.get('age', 25)
            if not (18 <= age <= 100):
                validity_score -= 0.2
                
        if 'credit_amount' in features:
            amount = features.get('credit_amount', 0)
            if not (100 <= amount <= 100000):
                validity_score -= 0.2
        
        return min(1.0, (completeness_score + validity_score) / 2)
    
    def _calculate_model_reliability(self, prediction: Dict[str, Any]) -> float:
        """Calculate overall model reliability score"""
        # In production, this would use model performance metrics,
        # drift detection, calibration scores, etc.
        
        confidence = prediction.get('confidence', 0.5)
        
        # Simulate reliability based on historical performance
        base_reliability = 0.85  # Assume good model performance
        
        # Adjust based on prediction confidence
        confidence_adjustment = confidence * 0.15
        
        return min(1.0, base_reliability + confidence_adjustment)
    
    def _generate_uncertainty_explanation(self, metrics: UncertaintyMetrics, literacy_level: str) -> Dict[str, Any]:
        """Generate detailed uncertainty explanation"""
        if literacy_level == "beginner":
            return {
                "main_message": f"Hệ thống tin tưởng {metrics.confidence_score * 100:.0f}% vào quyết định này",
                "factors": [
                    "Chất lượng thông tin bạn cung cấp",
                    "Độ tương tự với các trường hợp đã biết",
                    "Tính ổn định của mô hình phân tích"
                ],
                "what_it_means": "Điểm tin cậy cho biết mức độ chắc chắn của hệ thống khi đưa ra quyết định"
            }
        elif literacy_level == "expert":
            return {
                "main_message": f"Model confidence: {metrics.confidence_score:.3f} with {metrics.uncertainty_level.value} uncertainty",
                "technical_details": {
                    "epistemic_uncertainty": "Model parameter uncertainty from limited training data",
                    "aleatoric_uncertainty": "Inherent data noise and feature variability", 
                    "calibration_quality": f"Prediction stability: {metrics.prediction_stability:.3f}",
                    "confidence_interval": f"[{metrics.confidence_interval[0]:.3f}, {metrics.confidence_interval[1]:.3f}]"
                },
                "uncertainty_sources": [
                    "Feature noise and missing values",
                    "Model ensemble disagreement",
                    "Distribution shift from training data"
                ]
            }
        else:  # intermediate
            return {
                "main_message": f"Độ tin cậy: {metrics.confidence_score * 100:.1f}% với uncertainty level: {metrics.uncertainty_level.value}",
                "key_metrics": {
                    "Confidence Score": f"{metrics.confidence_score:.2f}",
                    "Prediction Stability": f"{metrics.prediction_stability:.2f}",
                    "Data Quality": f"{metrics.data_quality_score:.2f}"
                },
                "uncertainty_breakdown": [
                    "Chất lượng dữ liệu đầu vào",
                    "Độ ổn định của model prediction",
                    "Confidence interval width"
                ]
            }
    
    def _generate_uncertainty_visualizations(self, metrics: UncertaintyMetrics) -> Dict[str, Any]:
        """Generate visualization data for uncertainty"""
        return {
            "confidence_gauge": {
                "type": "gauge",
                "value": metrics.confidence_score,
                "min": 0.0,
                "max": 1.0,
                "ranges": [
                    {"min": 0.0, "max": 0.5, "color": "#ef4444"},
                    {"min": 0.5, "max": 0.7, "color": "#f59e0b"},
                    {"min": 0.7, "max": 0.85, "color": "#16a34a"},
                    {"min": 0.85, "max": 1.0, "color": "#22c55e"}
                ]
            },
            "confidence_interval": {
                "type": "interval",
                "lower": metrics.confidence_interval[0],
                "upper": metrics.confidence_interval[1],
                "point_estimate": (metrics.confidence_interval[0] + metrics.confidence_interval[1]) / 2
            },
            "uncertainty_breakdown": {
                "type": "radar",
                "metrics": {
                    "Prediction Confidence": metrics.confidence_score,
                    "Stability": metrics.prediction_stability,
                    "Data Quality": metrics.data_quality_score,
                    "Model Reliability": metrics.model_reliability
                }
            },
            "uncertainty_timeline": {
                "type": "line",
                "description": "Simulated uncertainty evolution over time",
                "data": self._generate_uncertainty_timeline()
            }
        }
    
    def _generate_uncertainty_timeline(self) -> List[Dict[str, float]]:
        """Generate simulated uncertainty timeline data"""
        # In production, this would use actual historical uncertainty data
        timeline = []
        for i in range(10):
            timeline.append({
                "time_point": i,
                "confidence": 0.7 + 0.2 * np.sin(i * 0.5) + np.random.normal(0, 0.05),
                "uncertainty": 0.3 - 0.2 * np.sin(i * 0.5) + np.random.normal(0, 0.05)
            })
        return timeline
    
    def _generate_recommendations(self, metrics: UncertaintyMetrics, literacy_level: str) -> List[Dict[str, str]]:
        """Generate actionable recommendations based on uncertainty"""
        recommendations = []
        
        if metrics.uncertainty_level in [UncertaintyLevel.HIGH, UncertaintyLevel.VERY_HIGH]:
            if literacy_level == "beginner":
                recommendations.extend([
                    {
                        "type": "action",
                        "title": "Cần xem xét thêm",
                        "description": "Hãy kiểm tra lại thông tin hoặc tham khảo ý kiến chuyên gia"
                    },
                    {
                        "type": "info", 
                        "title": "Tại sao không chắc chắn?",
                        "description": "Có thể do thiếu thông tin hoặc trường hợp của bạn ít gặp"
                    }
                ])
            else:
                recommendations.extend([
                    {
                        "type": "technical",
                        "title": "Manual Review Required",
                        "description": "High uncertainty requires human oversight before final decision"
                    },
                    {
                        "type": "improvement",
                        "title": "Data Enhancement",
                        "description": "Consider collecting additional features to reduce uncertainty"
                    }
                ])
        
        if metrics.data_quality_score < 0.7:
            recommendations.append({
                "type": "data",
                "title": "Cải thiện chất lượng dữ liệu",
                "description": "Cung cấp thêm thông tin để tăng độ chính xác"
            })
        
        return recommendations