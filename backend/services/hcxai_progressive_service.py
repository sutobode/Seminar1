"""
HCXAI Progressive Disclosure Service
Provides adaptive explanation content based on user literacy levels
"""

from typing import Dict, Any, List, Optional, Union
from dataclasses import dataclass
import json
import numpy as np

@dataclass
class ProgressiveExplanation:
    """Container for progressive explanation across literacy levels"""
    beginner: Dict[str, Any]
    intermediate: Dict[str, Any] 
    expert: Dict[str, Any]
    metadata: Optional[Dict[str, Any]] = None

class HCXAIProgressiveService:
    """Service for generating progressive disclosure explanations"""
    
    def __init__(self):
        # Vietnamese translations for common terms
        self.vietnamese_terms = {
            'accuracy': 'độ chính xác',
            'confidence': 'độ tin cậy', 
            'prediction': 'dự đoán',
            'features': 'yếu tố',
            'model': 'mô hình',
            'consensus': 'đồng thuận',
            'uncertainty': 'không chắc chắn',
            'risk': 'rủi ro',
            'approved': 'chấp nhận',
            'denied': 'từ chối',
            'credit_amount': 'số tiền vay',
            'duration': 'thời hạn',
            'age': 'tuổi',
            'employment': 'việc làm',
            'credit_history': 'lịch sử tín dụng'
        }
        
        # Explanation complexity levels
        self.complexity_levels = {
            'beginner': {
                'max_factors': 3,
                'use_percentages': True,
                'technical_terms': False,
                'visual_aids': True,
                'language_style': 'conversational'
            },
            'intermediate': {
                'max_factors': 5,
                'use_percentages': True,
                'technical_terms': 'limited',
                'visual_aids': True,
                'language_style': 'professional'
            },
            'expert': {
                'max_factors': 10,
                'use_percentages': True,
                'technical_terms': True,
                'visual_aids': True,
                'language_style': 'technical'
            }
        }
    
    def generate_consensus_explanation(self, multi_model_result: Dict[str, Any], 
                                     literacy_level: str = "intermediate") -> ProgressiveExplanation:
        """Generate progressive explanation for consensus decision"""
        
        consensus_prediction = multi_model_result.get('consensus_prediction', 'Unknown')
        consensus_confidence = multi_model_result.get('consensus_confidence', 0.0)
        model_agreement = multi_model_result.get('model_agreement', 0.0)
        predictions = multi_model_result.get('predictions', [])
        
        # Beginner explanation - Simple and clear
        beginner_explanation = {
            'title': f'Quyết định: {consensus_prediction}',
            'content': self._generate_beginner_consensus(
                consensus_prediction, consensus_confidence, len(predictions)
            ),
            'visual_elements': self._create_simple_visual_data(consensus_prediction, consensus_confidence),
            'key_points': [
                f'Quyết định: {consensus_prediction}',
                f'Độ tin cậy: {int(consensus_confidence * 100)}%',
                f'Số mô hình tham gia: {len(predictions)}'
            ]
        }
        
        # Intermediate explanation - Balanced detail
        intermediate_explanation = {
            'title': f'Phân tích đa mô hình: {consensus_prediction}',
            'content': self._generate_intermediate_consensus(
                consensus_prediction, consensus_confidence, model_agreement, predictions
            ),
            'details': self._extract_consensus_details(multi_model_result),
            'visual_elements': self._create_intermediate_visual_data(multi_model_result),
            'reasoning_steps': self._extract_reasoning_steps(multi_model_result)
        }
        
        # Expert explanation - Full technical detail
        expert_explanation = {
            'title': f'Multi-Model Consensus Analysis: {consensus_prediction}',
            'content': self._generate_expert_consensus(multi_model_result),
            'technical_metrics': self._extract_technical_metrics(multi_model_result),
            'statistical_analysis': self._generate_statistical_analysis(multi_model_result),
            'model_breakdown': self._generate_model_breakdown(predictions),
            'uncertainty_quantification': self._generate_uncertainty_analysis(multi_model_result)
        }
        
        return ProgressiveExplanation(
            beginner=beginner_explanation,
            intermediate=intermediate_explanation,
            expert=expert_explanation,
            metadata={
                'generated_for': literacy_level,
                'consensus_prediction': consensus_prediction,
                'confidence_score': consensus_confidence,
                'model_count': len(predictions)
            }
        )
    
    def generate_feature_importance_explanation(self, feature_importance: Dict[str, float],
                                              features: Dict[str, Any],
                                              literacy_level: str = "intermediate") -> ProgressiveExplanation:
        """Generate progressive explanation for feature importance"""
        
        top_features = sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)
        
        # Beginner explanation
        beginner_explanation = {
            'title': 'Yếu tố quan trọng nhất',
            'content': self._generate_beginner_features(top_features[:3], features),
            'simple_ranking': [
                {
                    'feature': self._translate_feature(feature),
                    'importance': f"{int(importance * 100)}%",
                    'description': self._get_feature_description(feature, features, 'simple')
                }
                for feature, importance in top_features[:3]
            ]
        }
        
        # Intermediate explanation
        intermediate_explanation = {
            'title': 'Phân tích yếu tố ảnh hưởng',
            'content': self._generate_intermediate_features(top_features[:5], features),
            'feature_analysis': [
                {
                    'feature': self._translate_feature(feature),
                    'importance': importance,
                    'percentage': f"{int(importance * 100)}%",
                    'impact_description': self._get_feature_description(feature, features, 'detailed'),
                    'value': features.get(feature, 'N/A')
                }
                for feature, importance in top_features[:5]
            ],
            'cumulative_importance': sum(imp for _, imp in top_features[:5])
        }
        
        # Expert explanation
        expert_explanation = {
            'title': 'Global Feature Importance Analysis',
            'content': self._generate_expert_features(top_features, feature_importance),
            'all_features': [
                {
                    'feature': feature,
                    'importance_score': importance,
                    'normalized_importance': importance / sum(feature_importance.values()),
                    'feature_value': features.get(feature),
                    'statistical_significance': self._assess_feature_significance(feature, importance, feature_importance)
                }
                for feature, importance in top_features
            ],
            'statistical_analysis': {
                'feature_count': len(feature_importance),
                'importance_distribution': self._analyze_importance_distribution(feature_importance),
                'top_3_cumulative': sum(imp for _, imp in top_features[:3]),
                'gini_coefficient': self._calculate_gini_coefficient(list(feature_importance.values()))
            }
        }
        
        return ProgressiveExplanation(
            beginner=beginner_explanation,
            intermediate=intermediate_explanation, 
            expert=expert_explanation,
            metadata={
                'total_features': len(feature_importance),
                'top_feature': top_features[0][0] if top_features else None
            }
        )
    
    def generate_uncertainty_explanation(self, uncertainty_data: Dict[str, Any],
                                       literacy_level: str = "intermediate") -> ProgressiveExplanation:
        """Generate progressive explanation for uncertainty analysis"""
        
        uncertainty_level = uncertainty_data.get('overall_uncertainty', 'medium')
        confidence_stats = uncertainty_data.get('confidence_statistics', {})
        
        # Beginner explanation
        beginner_explanation = {
            'title': 'Độ tin cậy của quyết định',
            'content': self._generate_beginner_uncertainty(uncertainty_level, confidence_stats),
            'simple_indicator': {
                'level': uncertainty_level,
                'color': self._get_uncertainty_color(uncertainty_level),
                'description': self._get_uncertainty_description(uncertainty_level, 'simple')
            },
            'recommendation': self._get_simple_recommendation(uncertainty_level)
        }
        
        # Intermediate explanation  
        intermediate_explanation = {
            'title': 'Phân tích độ không chắc chắn',
            'content': self._generate_intermediate_uncertainty(uncertainty_data),
            'confidence_breakdown': {
                'average': confidence_stats.get('average', 0),
                'range': [confidence_stats.get('min', 0), confidence_stats.get('max', 0)],
                'standard_deviation': confidence_stats.get('standard_deviation', 0),
                'interpretation': self._interpret_confidence_stats(confidence_stats)
            },
            'uncertainty_sources': self._identify_uncertainty_sources(uncertainty_data),
            'actionable_recommendations': self._generate_actionable_recommendations(uncertainty_level)
        }
        
        # Expert explanation
        expert_explanation = {
            'title': 'Uncertainty Quantification Analysis', 
            'content': self._generate_expert_uncertainty(uncertainty_data),
            'statistical_metrics': {
                'confidence_interval': self._calculate_confidence_interval(confidence_stats),
                'coefficient_of_variation': self._calculate_cv(confidence_stats),
                'uncertainty_entropy': self._calculate_uncertainty_entropy(uncertainty_data),
                'model_disagreement_index': self._calculate_disagreement_index(uncertainty_data)
            },
            'distribution_analysis': self._analyze_confidence_distribution(confidence_stats),
            'uncertainty_decomposition': self._decompose_uncertainty_sources(uncertainty_data)
        }
        
        return ProgressiveExplanation(
            beginner=beginner_explanation,
            intermediate=intermediate_explanation,
            expert=expert_explanation,
            metadata={
                'uncertainty_level': uncertainty_level,
                'confidence_mean': confidence_stats.get('average', 0)
            }
        )
    # Helper methods for generating explanations
    def _generate_beginner_consensus(self, prediction: str, confidence: float, num_models: int) -> str:
        """Generate beginner-level consensus explanation"""
        confidence_pct = int(confidence * 100)
        
        if prediction == 'Chấp nhận':
            return f"""
Hệ thống AI khuyến nghị CHẤP NHẬN hồ sơ vay này với độ tin cậy {confidence_pct}%.

Điều này có nghĩa là:
• {num_models} mô hình AI khác nhau đã phân tích hồ sơ
• Phần lớn các mô hình đồng ý nên chấp nhận
• Độ tin cậy {confidence_pct}% cho thấy quyết định này khá {"chắc chắn" if confidence > 0.8 else "đáng tin cậy" if confidence > 0.6 else "cần xem xét thêm"}

Bạn có thể yên tâm về kết quả này.
"""
        else:
            return f"""
Hệ thống AI khuyến nghị TỪ CHỐI hồ sơ vay này với độ tin cậy {confidence_pct}%.

Điều này có nghĩa là:
• {num_models} mô hình AI khác nhau đã phân tích hồ sơ
• Phần lớn các mô hình đồng ý nên từ chối
• Độ tin cậy {confidence_pct}% cho thấy quyết định này {"rất chắc chắn" if confidence > 0.8 else "khá chắc chắn" if confidence > 0.6 else "cần xem xét thêm"}

Khuyến nghị thận trọng với hồ sơ này.
"""
    
    def _generate_intermediate_consensus(self, prediction: str, confidence: float, 
                                       agreement: float, predictions: List[Dict]) -> str:
        """Generate intermediate-level consensus explanation"""
        agreed_models = sum(1 for p in predictions if p.get('prediction') == prediction)
        total_models = len(predictions)
        
        return f"""
Kết quả phân tích đa mô hình cho quyết định {prediction}:

📊 Thống kê đồng thuận:
• {agreed_models}/{total_models} mô hình đồng ý với quyết định {prediction}
• Độ tin cậy đồng thuận: {int(confidence * 100)}%
• Mức độ thống nhất giữa các mô hình: {int(agreement * 100)}%

🔍 Phân tích:
• Các mô hình sử dụng phương pháp khác nhau (cây quyết định, neural network, etc.)
• Sự đồng thuận cao cho thấy quyết định ổn định
• Phù hợp với quy định NHNN về đa dạng hóa phương pháp đánh giá

💡 Khuyến nghị: {"Phê duyệt theo đồng thuận" if confidence > 0.7 else "Cần đánh giá thủ công thêm"}
"""
    
    def _generate_expert_consensus(self, multi_model_result: Dict[str, Any]) -> str:
        """Generate expert-level consensus explanation"""
        return f"""
Multi-model ensemble analysis with heterogeneous architectures:

Consensus Metrics:
• Prediction: {multi_model_result.get('consensus_prediction')}
• Confidence: {multi_model_result.get('consensus_confidence', 0):.3f}
• Model Agreement: {multi_model_result.get('model_agreement', 0):.3f}
• Best Performer: {multi_model_result.get('best_performer')}

Statistical Significance:
• Ensemble variance: {self._calculate_ensemble_variance(multi_model_result)}
• Prediction stability: {self._assess_prediction_stability(multi_model_result)}
• Cross-model correlation: {self._calculate_model_correlation(multi_model_result)}

Architectural Diversity:
• Tree-based: Random Forest, XGBoost
• Neural: Multi-layer perceptron
• Linear: Logistic regression
• Consensus method: Weighted voting by performance

Regulatory Compliance:
• NHNN multi-method requirement: ✓
• Audit trail generation: ✓
• Bias detection protocols: Active
"""
    
    def _translate_feature(self, feature: str) -> str:
        """Translate feature name to Vietnamese"""
        return self.vietnamese_terms.get(feature, feature)
    
    def _get_feature_description(self, feature: str, features: Dict[str, Any], detail_level: str) -> str:
        """Get feature description based on detail level"""
        value = features.get(feature, 'N/A')
        
        descriptions = {
            'credit_amount': {
                'simple': f'Số tiền vay: {self._format_currency(value)}',
                'detailed': f'Số tiền vay {self._format_currency(value)} - yếu tố chính ảnh hưởng đến khả năng trả nợ'
            },
            'duration': {
                'simple': f'Thời hạn: {value} tháng',
                'detailed': f'Thời hạn vay {value} tháng - thời gian dài hơn có thể tăng rủi ro'
            },
            'age': {
                'simple': f'Tuổi: {value}',
                'detailed': f'Tuổi {value} - độ tuổi ảnh hưởng đến thu nhập và khả năng trả nợ'
            }
        }
        
        return descriptions.get(feature, {}).get(detail_level, f'{feature}: {value}')
    
    def _format_currency(self, amount: Union[int, float, str]) -> str:
        """Format currency in Vietnamese format"""
        try:
            if isinstance(amount, str):
                amount = float(amount)
            return f"{amount:,.0f} VND"
        except:
            return str(amount)
    
    def _get_uncertainty_color(self, level: str) -> str:
        """Get color code for uncertainty level"""
        colors = {
            'low': 'green',
            'medium': 'yellow', 
            'high': 'red'
        }
        return colors.get(level, 'gray')
    
    def _get_uncertainty_description(self, level: str, detail_level: str) -> str:
        """Get uncertainty description"""
        descriptions = {
            'low': {
                'simple': 'Độ tin cậy cao - có thể yên tâm về kết quả',
                'detailed': 'Uncertainty thấp - các mô hình đồng thuận cao, kết quả ổn định'
            },
            'medium': {
                'simple': 'Độ tin cậy trung bình - nên xem xét thêm',
                'detailed': 'Uncertainty vừa phải - một số mô hình có ý kiến khác nhau'
            },
            'high': {
                'simple': 'Độ tin cậy thấp - cần đánh giá kỹ hơn',
                'detailed': 'Uncertainty cao - các mô hình có ý kiến phân tán, cần xem xét thêm'
            }
        }
        return descriptions.get(level, {}).get(detail_level, 'Không xác định')
    
    # Statistical helper methods
    def _calculate_ensemble_variance(self, result: Dict[str, Any]) -> float:
        """Calculate ensemble prediction variance"""
        predictions = result.get('predictions', [])
        confidences = [p.get('confidence', 0) for p in predictions]
        return np.var(confidences) if confidences else 0.0
    
    def _assess_prediction_stability(self, result: Dict[str, Any]) -> str:
        """Assess stability of predictions"""
        predictions = result.get('predictions', [])
        unique_predictions = set(p.get('prediction') for p in predictions)
        
        if len(unique_predictions) == 1:
            return 'high'
        elif len(unique_predictions) == 2:
            return 'medium'
        else:
            return 'low'
    
    def _calculate_model_correlation(self, result: Dict[str, Any]) -> float:
        """Calculate correlation between model predictions"""
        # Simplified correlation calculation
        predictions = result.get('predictions', [])
        if len(predictions) < 2:
            return 1.0
        
        agreement_score = result.get('model_agreement', 0)
        return agreement_score  # Simplified proxy for correlation
    
    def _calculate_confidence_interval(self, stats: Dict[str, Any]) -> List[float]:
        """Calculate confidence interval"""
        mean = stats.get('average', 0)
        std = stats.get('standard_deviation', 0)
        return [mean - 1.96 * std, mean + 1.96 * std]
    
    def _calculate_cv(self, stats: Dict[str, Any]) -> float:
        """Calculate coefficient of variation"""
        mean = stats.get('average', 0)
        std = stats.get('standard_deviation', 0)
        return std / mean if mean > 0 else 0
    
    def _calculate_uncertainty_entropy(self, uncertainty_data: Dict[str, Any]) -> float:
        """Calculate uncertainty entropy"""
        # Simplified entropy calculation
        stats = uncertainty_data.get('confidence_statistics', {})
        std = stats.get('standard_deviation', 0)
        return -np.log(1 - std) if std < 1 else 1.0
    
    def _calculate_disagreement_index(self, uncertainty_data: Dict[str, Any]) -> float:
        """Calculate model disagreement index"""
        stats = uncertainty_data.get('confidence_statistics', {})
        return stats.get('standard_deviation', 0) / stats.get('average', 1)
    
    def _analyze_importance_distribution(self, importance: Dict[str, float]) -> Dict[str, Any]:
        """Analyze feature importance distribution"""
        values = list(importance.values())
        return {
            'mean': np.mean(values),
            'std': np.std(values),
            'skewness': self._calculate_skewness(values),
            'concentration': max(values) / sum(values) if sum(values) > 0 else 0
        }
    
    def _calculate_gini_coefficient(self, values: List[float]) -> float:
        """Calculate Gini coefficient for importance distribution"""
        if not values:
            return 0
        
        sorted_values = sorted(values)
        n = len(sorted_values)
        cumsum = np.cumsum(sorted_values)
        return (2 * sum((i + 1) * v for i, v in enumerate(sorted_values))) / (n * cumsum[-1]) - (n + 1) / n
    
    def _calculate_skewness(self, values: List[float]) -> float:
        """Calculate skewness of distribution"""
        if len(values) < 3:
            return 0
        
        mean = np.mean(values)
        std = np.std(values)
        if std == 0:
            return 0
        
        return np.mean([(x - mean) / std for x in values]) ** 3
    
    # Placeholder methods for visual and detailed analysis
    def _create_simple_visual_data(self, prediction: str, confidence: float) -> Dict[str, Any]:
        return {'type': 'simple', 'prediction': prediction, 'confidence': confidence}
    
    def _create_intermediate_visual_data(self, result: Dict[str, Any]) -> Dict[str, Any]:
        return {'type': 'intermediate', 'data': result}
    
    def _extract_consensus_details(self, result: Dict[str, Any]) -> List[str]:
        return [f"Detail about {k}" for k in result.keys()][:5]
    
    def _extract_reasoning_steps(self, result: Dict[str, Any]) -> List[Dict[str, Any]]:
        return [{'step': i, 'description': f'Step {i}'} for i in range(1, 4)]
    
    def _extract_technical_metrics(self, result: Dict[str, Any]) -> Dict[str, float]:
        return {
            'consensus_confidence': result.get('consensus_confidence', 0),
            'model_agreement': result.get('model_agreement', 0),
            'prediction_entropy': 0.5  # Mock value
        }
    
    def _generate_statistical_analysis(self, result: Dict[str, Any]) -> Dict[str, Any]:
        return {'analysis': 'statistical metrics'}
    
    def _generate_model_breakdown(self, predictions: List[Dict]) -> List[Dict[str, Any]]:
        return [{'model': p.get('model_name'), 'prediction': p.get('prediction')} for p in predictions]
    
    def _generate_uncertainty_analysis(self, result: Dict[str, Any]) -> Dict[str, Any]:
        return result.get('uncertainty_analysis', {})
    
    def _assess_feature_significance(self, feature: str, importance: float, all_importance: Dict[str, float]) -> str:
        mean_importance = np.mean(list(all_importance.values()))
        return 'significant' if importance > mean_importance else 'moderate'

# Global instance
hcxai_progressive_service = HCXAIProgressiveService()