"""
Uncertainty Visualization Service
Generates data and configurations for uncertainty and confidence visualizations
"""

from typing import Dict, Any, List, Optional, Tuple
import numpy as np
from dataclasses import dataclass
import json

@dataclass
class VisualizationConfig:
    """Configuration for uncertainty visualization components"""
    chart_type: str
    height: int
    show_statistics: bool
    show_distribution: bool
    color_scheme: str
    interactive: bool

@dataclass
class UncertaintyVisualizationData:
    """Structured data for uncertainty visualization"""
    confidence_data: List[float]
    model_names: List[str] 
    histogram_data: List[Dict[str, Any]]
    statistical_metrics: Dict[str, float]
    risk_assessment: Dict[str, Any]
    recommendations: List[str]
    visualization_config: VisualizationConfig

class UncertaintyVisualizer:
    """Service for generating uncertainty visualization data"""
    
    def __init__(self):
        self.color_schemes = {
            'professional': {
                'low_risk': '#10b981',      # green
                'medium_risk': '#f59e0b',   # amber  
                'high_risk': '#ef4444',     # red
                'neutral': '#6b7280',       # gray
                'accent': '#3b82f6'         # blue
            },
            'banking': {
                'low_risk': '#059669',      # emerald
                'medium_risk': '#d97706',   # orange
                'high_risk': '#dc2626',     # red
                'neutral': '#64748b',       # slate
                'accent': '#1e40af'         # blue
            }
        }
        
        # Vietnamese labels for uncertainty levels
        self.uncertainty_labels = {
            'low': 'Thấp',
            'medium': 'Trung bình', 
            'high': 'Cao'
        }
        
        # Risk thresholds
        self.risk_thresholds = {
            'confidence': {
                'high': 0.8,
                'medium': 0.6
            },
            'stability': {
                'high': 0.85,
                'medium': 0.7
            },
            'agreement': {
                'high': 0.8,
                'medium': 0.6
            }
        }

    def generate_uncertainty_visualization_data(
        self, 
        predictions: List[Dict[str, Any]], 
        uncertainty_analysis: Dict[str, Any],
        config: Optional[Dict[str, Any]] = None
    ) -> UncertaintyVisualizationData:
        """Generate comprehensive uncertainty visualization data"""
        
        # Extract confidence values
        confidence_data = [p.get('confidence', 0) for p in predictions]
        model_names = [p.get('model_name', f'Model_{i}') for i, p in enumerate(predictions)]
        
        # Generate histogram data for distribution
        histogram_data = self._generate_histogram_data(confidence_data)
        
        # Calculate statistical metrics
        statistical_metrics = self._calculate_statistical_metrics(
            confidence_data, uncertainty_analysis
        )
        
        # Generate risk assessment
        risk_assessment = self._generate_risk_assessment(
            confidence_data, uncertainty_analysis, statistical_metrics
        )
        
        # Generate recommendations
        recommendations = self._generate_recommendations(risk_assessment)
        
        # Create visualization configuration
        viz_config = self._create_visualization_config(config)
        
        return UncertaintyVisualizationData(
            confidence_data=confidence_data,
            model_names=model_names,
            histogram_data=histogram_data,
            statistical_metrics=statistical_metrics,
            risk_assessment=risk_assessment,
            recommendations=recommendations,
            visualization_config=viz_config
        )

    def generate_confidence_dashboard_data(
        self,
        multi_model_result: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate data for confidence dashboard"""
        
        predictions = multi_model_result.get('predictions', [])
        consensus_confidence = multi_model_result.get('consensus_confidence', 0)
        model_agreement = multi_model_result.get('model_agreement', 0)
        
        # Calculate model confidence metrics
        model_confidences = []
        for pred in predictions:
            confidence = pred.get('confidence', 0)
            status = self._assess_confidence_status(confidence)
            
            model_confidences.append({
                'model_name': pred.get('model_name'),
                'prediction': pred.get('prediction'),
                'confidence': confidence,
                'probability_good': pred.get('probability_good', confidence),
                'probability_bad': pred.get('probability_bad', 1 - confidence),
                'status': status,
                'risk_level': self._assess_risk_level(confidence)
            })
        
        # Calculate overall metrics
        overall_metrics = self._calculate_overall_confidence_metrics(
            model_confidences, consensus_confidence, model_agreement
        )
        
        # Generate confidence trends
        confidence_trends = self._analyze_confidence_trends(model_confidences)
        
        return {
            'model_confidences': model_confidences,
            'overall_metrics': overall_metrics,
            'confidence_trends': confidence_trends,
            'dashboard_config': {
                'show_detailed_analysis': True,
                'color_scheme': 'professional',
                'update_frequency': 'real_time'
            }
        }

    def generate_uncertainty_chart_data(
        self,
        predictions: List[Dict[str, Any]],
        consensus_confidence: float,
        uncertainty_level: str
    ) -> Dict[str, Any]:
        """Generate data for uncertainty distribution chart"""
        
        confidence_data = [p.get('confidence', 0) for p in predictions]
        model_names = [p.get('model_name', f'Model_{i}') for i, p in enumerate(predictions)]
        
        # Generate distribution buckets
        distribution_buckets = self._create_confidence_buckets(confidence_data)
        
        # Calculate distribution statistics
        distribution_stats = self._calculate_distribution_statistics(confidence_data)
        
        # Generate trend indicators
        trend_indicators = self._generate_trend_indicators(
            confidence_data, consensus_confidence
        )
        
        # Assessment and recommendations
        uncertainty_assessment = self._assess_uncertainty_level(
            confidence_data, uncertainty_level
        )
        
        return {
            'confidence_data': confidence_data,
            'model_names': model_names,
            'distribution_buckets': distribution_buckets,
            'distribution_statistics': distribution_stats,
            'trend_indicators': trend_indicators,
            'uncertainty_assessment': uncertainty_assessment,
            'consensus_confidence': consensus_confidence,
            'chart_config': {
                'height': 200,
                'show_statistics': True,
                'show_consensus_line': True,
                'interactive': True
            }
        }

    def _generate_histogram_data(self, confidence_data: List[float]) -> List[Dict[str, Any]]:
        """Generate histogram data for confidence distribution"""
        
        buckets = [
            {'range': [0.9, 1.0], 'label': '90-100%', 'color': self.color_schemes['professional']['low_risk']},
            {'range': [0.8, 0.89], 'label': '80-89%', 'color': '#3b82f6'},  # blue
            {'range': [0.7, 0.79], 'label': '70-79%', 'color': self.color_schemes['professional']['medium_risk']},
            {'range': [0.6, 0.69], 'label': '60-69%', 'color': '#f97316'},  # orange
            {'range': [0.0, 0.59], 'label': '<60%', 'color': self.color_schemes['professional']['high_risk']}
        ]
        
        histogram_data = []
        total_count = len(confidence_data)
        
        for bucket in buckets:
            count = sum(1 for conf in confidence_data 
                       if bucket['range'][0] <= conf <= bucket['range'][1])
            percentage = (count / total_count * 100) if total_count > 0 else 0
            
            histogram_data.append({
                'range': bucket['range'],
                'label': bucket['label'],
                'color': bucket['color'],
                'count': count,
                'percentage': percentage,
                'description': self._get_bucket_description(bucket['label'])
            })
        
        return histogram_data

    def _calculate_statistical_metrics(
        self,
        confidence_data: List[float],
        uncertainty_analysis: Dict[str, Any]
    ) -> Dict[str, float]:
        """Calculate comprehensive statistical metrics"""
        
        if not confidence_data:
            return {}
        
        conf_array = np.array(confidence_data)
        
        # Basic statistics
        mean_conf = np.mean(conf_array)
        std_conf = np.std(conf_array)
        min_conf = np.min(conf_array)
        max_conf = np.max(conf_array)
        
        # Advanced metrics
        coefficient_of_variation = std_conf / mean_conf if mean_conf > 0 else 0
        stability_score = 1 - coefficient_of_variation
        confidence_range = max_conf - min_conf
        
        # Percentiles
        percentiles = np.percentile(conf_array, [25, 50, 75])
        
        # Risk metrics
        high_conf_ratio = sum(1 for c in confidence_data if c >= 0.8) / len(confidence_data)
        low_conf_ratio = sum(1 for c in confidence_data if c < 0.6) / len(confidence_data)
        
        return {
            'mean_confidence': float(mean_conf),
            'std_confidence': float(std_conf),
            'min_confidence': float(min_conf),
            'max_confidence': float(max_conf),
            'coefficient_of_variation': float(coefficient_of_variation),
            'stability_score': float(stability_score),
            'confidence_range': float(confidence_range),
            'q25': float(percentiles[0]),
            'median': float(percentiles[1]),
            'q75': float(percentiles[2]),
            'high_confidence_ratio': float(high_conf_ratio),
            'low_confidence_ratio': float(low_conf_ratio),
            'iqr': float(percentiles[2] - percentiles[0])
        }

    def _generate_risk_assessment(
        self,
        confidence_data: List[float],
        uncertainty_analysis: Dict[str, Any],
        statistical_metrics: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Generate comprehensive risk assessment"""
        
        # Overall uncertainty level
        overall_uncertainty = uncertainty_analysis.get('overall_uncertainty', 'medium')
        
        # Risk factors analysis
        risk_factors = []
        risk_score = 0
        
        # Confidence level risk
        mean_conf = statistical_metrics.get('mean_confidence', 0)
        if mean_conf < 0.6:
            risk_factors.append('Low average confidence')
            risk_score += 3
        elif mean_conf < 0.8:
            risk_factors.append('Moderate confidence levels')
            risk_score += 1
        
        # Variability risk
        cv = statistical_metrics.get('coefficient_of_variation', 0)
        if cv > 0.2:
            risk_factors.append('High prediction variability')
            risk_score += 2
        elif cv > 0.1:
            risk_factors.append('Moderate prediction variability')
            risk_score += 1
        
        # Low confidence models risk
        low_conf_ratio = statistical_metrics.get('low_confidence_ratio', 0)
        if low_conf_ratio > 0.3:
            risk_factors.append('Multiple low-confidence models')
            risk_score += 2
        elif low_conf_ratio > 0.1:
            risk_factors.append('Some low-confidence models')
            risk_score += 1
        
        # Determine overall risk level
        if risk_score >= 5:
            risk_level = 'high'
        elif risk_score >= 2:
            risk_level = 'medium'
        else:
            risk_level = 'low'
        
        return {
            'overall_risk_level': risk_level,
            'risk_score': risk_score,
            'risk_factors': risk_factors,
            'uncertainty_level': overall_uncertainty,
            'confidence_assessment': self._assess_confidence_quality(statistical_metrics),
            'stability_assessment': self._assess_stability(statistical_metrics),
            'recommendation_priority': self._determine_recommendation_priority(risk_level)
        }

    def _generate_recommendations(self, risk_assessment: Dict[str, Any]) -> List[str]:
        """Generate actionable recommendations based on risk assessment"""
        
        recommendations = []
        risk_level = risk_assessment.get('overall_risk_level', 'medium')
        risk_factors = risk_assessment.get('risk_factors', [])
        
        if risk_level == 'low':
            recommendations.extend([
                'Hệ thống hoạt động tốt - có thể tin cậy vào quyết định',
                'Tiếp tục theo dõi các chỉ số định kỳ',
                'Duy trì quy trình hiện tại'
            ])
        elif risk_level == 'medium':
            recommendations.extend([
                'Cần xem xét kỹ các chỉ số cảnh báo',
                'Có thể cần tham khảo ý kiến chuyên gia',
                'Tăng cường giám sát cho các trường hợp tương tự'
            ])
            
            if 'High prediction variability' in risk_factors:
                recommendations.append('Xem xét điều chỉnh tham số mô hình')
            if 'Low average confidence' in risk_factors:
                recommendations.append('Thu thập thêm dữ liệu đào tạo')
                
        else:  # high risk
            recommendations.extend([
                'Khuyến nghị mạnh: Cần đánh giá thủ công',
                'Không nên dựa hoàn toàn vào quyết định tự động',
                'Xem xét thu thập thêm thông tin',
                'Tham khảo nhiều chuyên gia trước khi quyết định'
            ])
        
        # Add specific recommendations based on metrics
        if len(risk_factors) > 2:
            recommendations.append('Xem xét tái đào tạo hoặc điều chỉnh hệ thống')
        
        return recommendations[:5]  # Limit to top 5 recommendations

    def _create_visualization_config(self, config: Optional[Dict[str, Any]]) -> VisualizationConfig:
        """Create visualization configuration with defaults"""
        
        default_config = {
            'chart_type': 'interactive_dashboard',
            'height': 300,
            'show_statistics': True,
            'show_distribution': True,
            'color_scheme': 'professional',
            'interactive': True
        }
        
        if config:
            default_config.update(config)
        
        return VisualizationConfig(**default_config)

    # Helper methods
    def _assess_confidence_status(self, confidence: float) -> str:
        """Assess confidence status"""
        if confidence >= 0.8:
            return 'high'
        elif confidence >= 0.6:
            return 'medium'
        else:
            return 'low'

    def _assess_risk_level(self, confidence: float) -> str:
        """Assess risk level based on confidence"""
        if confidence >= 0.8:
            return 'low'
        elif confidence >= 0.6:
            return 'medium'
        else:
            return 'high'

    def _calculate_overall_confidence_metrics(
        self,
        model_confidences: List[Dict[str, Any]],
        consensus_confidence: float,
        model_agreement: float
    ) -> Dict[str, Any]:
        """Calculate overall confidence metrics"""
        
        confidences = [m['confidence'] for m in model_confidences]
        
        return {
            'average_confidence': np.mean(confidences),
            'confidence_std': np.std(confidences),
            'consensus_confidence': consensus_confidence,
            'model_agreement': model_agreement,
            'high_confidence_count': sum(1 for c in confidences if c >= 0.8),
            'low_confidence_count': sum(1 for c in confidences if c < 0.6),
            'confidence_consistency': 1 - (np.std(confidences) / np.mean(confidences)) if np.mean(confidences) > 0 else 0
        }

    def _analyze_confidence_trends(self, model_confidences: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Analyze confidence trends across models"""
        
        confidences = [m['confidence'] for m in model_confidences]
        model_names = [m['model_name'] for m in model_confidences]
        
        # Find best and worst performing models
        best_model_idx = np.argmax(confidences)
        worst_model_idx = np.argmin(confidences)
        
        return {
            'best_model': {
                'name': model_names[best_model_idx],
                'confidence': confidences[best_model_idx]
            },
            'worst_model': {
                'name': model_names[worst_model_idx],
                'confidence': confidences[worst_model_idx]
            },
            'confidence_spread': max(confidences) - min(confidences),
            'above_threshold_count': sum(1 for c in confidences if c >= 0.7),
            'trend_direction': 'stable'  # Could be enhanced with time series analysis
        }

    def _create_confidence_buckets(self, confidence_data: List[float]) -> List[Dict[str, Any]]:
        """Create confidence distribution buckets"""
        return self._generate_histogram_data(confidence_data)

    def _calculate_distribution_statistics(self, confidence_data: List[float]) -> Dict[str, float]:
        """Calculate distribution statistics"""
        if not confidence_data:
            return {}
        
        conf_array = np.array(confidence_data)
        
        return {
            'mean': float(np.mean(conf_array)),
            'std': float(np.std(conf_array)),
            'skewness': float(self._calculate_skewness(conf_array)),
            'kurtosis': float(self._calculate_kurtosis(conf_array)),
            'entropy': float(self._calculate_entropy(confidence_data))
        }

    def _generate_trend_indicators(
        self,
        confidence_data: List[float],
        consensus_confidence: float
    ) -> Dict[str, Any]:
        """Generate trend indicators"""
        
        mean_confidence = np.mean(confidence_data)
        
        return {
            'consensus_vs_average': {
                'difference': consensus_confidence - mean_confidence,
                'direction': 'above' if consensus_confidence > mean_confidence else 'below' if consensus_confidence < mean_confidence else 'equal'
            },
            'confidence_distribution': 'normal',  # Could be enhanced with actual distribution testing
            'outlier_count': sum(1 for c in confidence_data if abs(c - mean_confidence) > 2 * np.std(confidence_data))
        }

    def _assess_uncertainty_level(
        self,
        confidence_data: List[float],
        uncertainty_level: str
    ) -> Dict[str, Any]:
        """Assess uncertainty level with detailed analysis"""
        
        return {
            'level': uncertainty_level,
            'level_vietnamese': self.uncertainty_labels.get(uncertainty_level, 'Không xác định'),
            'confidence_support': self._validate_uncertainty_with_confidence(confidence_data, uncertainty_level),
            'risk_implications': self._get_risk_implications(uncertainty_level)
        }

    def _get_bucket_description(self, label: str) -> str:
        """Get Vietnamese description for confidence bucket"""
        descriptions = {
            '90-100%': 'Độ tin cậy rất cao',
            '80-89%': 'Độ tin cậy cao',
            '70-79%': 'Độ tin cậy tốt',
            '60-69%': 'Độ tin cậy vừa phải',
            '<60%': 'Độ tin cậy thấp'
        }
        return descriptions.get(label, 'Không xác định')

    def _assess_confidence_quality(self, metrics: Dict[str, float]) -> str:
        """Assess overall confidence quality"""
        mean_conf = metrics.get('mean_confidence', 0)
        cv = metrics.get('coefficient_of_variation', 0)
        
        if mean_conf >= 0.8 and cv <= 0.1:
            return 'excellent'
        elif mean_conf >= 0.7 and cv <= 0.15:
            return 'good'
        elif mean_conf >= 0.6 and cv <= 0.2:
            return 'acceptable'
        else:
            return 'concerning'

    def _assess_stability(self, metrics: Dict[str, float]) -> str:
        """Assess prediction stability"""
        stability = metrics.get('stability_score', 0)
        
        if stability >= 0.9:
            return 'very_stable'
        elif stability >= 0.8:
            return 'stable'
        elif stability >= 0.7:
            return 'moderately_stable'
        else:
            return 'unstable'

    def _determine_recommendation_priority(self, risk_level: str) -> str:
        """Determine priority level for recommendations"""
        priority_map = {
            'low': 'normal',
            'medium': 'high',
            'high': 'critical'
        }
        return priority_map.get(risk_level, 'normal')

    def _calculate_skewness(self, data: np.ndarray) -> float:
        """Calculate skewness of distribution"""
        if len(data) < 3:
            return 0
        
        mean = np.mean(data)
        std = np.std(data)
        
        if std == 0:
            return 0
        
        return np.mean(((data - mean) / std) ** 3)

    def _calculate_kurtosis(self, data: np.ndarray) -> float:
        """Calculate kurtosis of distribution"""
        if len(data) < 4:
            return 0
        
        mean = np.mean(data)
        std = np.std(data)
        
        if std == 0:
            return 0
        
        return np.mean(((data - mean) / std) ** 4) - 3

    def _calculate_entropy(self, data: List[float]) -> float:
        """Calculate entropy of confidence distribution"""
        if not data:
            return 0
        
        # Create bins for entropy calculation
        hist, _ = np.histogram(data, bins=10, range=(0, 1))
        hist = hist[hist > 0]  # Remove empty bins
        
        if len(hist) == 0:
            return 0
        
        # Normalize to probabilities
        probs = hist / np.sum(hist)
        
        # Calculate entropy
        return -np.sum(probs * np.log2(probs))

    def _validate_uncertainty_with_confidence(
        self,
        confidence_data: List[float],
        uncertainty_level: str
    ) -> bool:
        """Validate if uncertainty level matches confidence data"""
        
        mean_conf = np.mean(confidence_data)
        cv = np.std(confidence_data) / mean_conf if mean_conf > 0 else 0
        
        if uncertainty_level == 'low':
            return mean_conf >= 0.8 and cv <= 0.1
        elif uncertainty_level == 'medium':
            return 0.6 <= mean_conf < 0.8 or 0.1 < cv <= 0.2
        else:  # high
            return mean_conf < 0.6 or cv > 0.2

    def _get_risk_implications(self, uncertainty_level: str) -> List[str]:
        """Get risk implications for uncertainty level"""
        
        implications = {
            'low': [
                'Rủi ro quyết định thấp',
                'Có thể tin cậy vào kết quả',
                'Quy trình hiện tại phù hợp'
            ],
            'medium': [
                'Rủi ro quyết định vừa phải',
                'Cần theo dõi chặt chẽ',
                'Có thể cần tham khảo thêm ý kiến'
            ],
            'high': [
                'Rủi ro quyết định cao',
                'Cần đánh giá thủ công',
                'Thu thập thêm thông tin trước khi quyết định'
            ]
        }
        
        return implications.get(uncertainty_level, ['Không xác định'])


# Global service instance
uncertainty_visualizer = UncertaintyVisualizer()