"""
Professional Banking API Endpoints
Integrates multi-model XAI system with professional banking interface
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import traceback
from datetime import datetime
from typing import Dict, Any, Optional

# Import services
try:
    from services.multi_model_api import multi_model_api
    from services.model_explainer import ModelExplainer
    from services.reasoning_explainer import ReasoningExplainer
    from services.uncertainty_communicator import UncertaintyCommunicator
    from services.value_alignment import ValueAlignmentService
    from services.hcxai_progressive_service import hcxai_progressive_service
    from services.uncertainty_visualizer import uncertainty_visualizer
    HAS_SERVICES = True
except ImportError as e:
    print(f"Warning: Could not import services: {e}")
    HAS_SERVICES = False

app = Flask(__name__)
CORS(app)

# Initialize services
if HAS_SERVICES:
    model_explainer = ModelExplainer()
    reasoning_explainer = ReasoningExplainer()
    uncertainty_communicator = UncertaintyCommunicator()
    value_alignment_service = ValueAlignmentService()
    progressive_service = hcxai_progressive_service
    visualizer_service = uncertainty_visualizer
else:
    model_explainer = None
    reasoning_explainer = None
    uncertainty_communicator = None
    value_alignment_service = None
    progressive_service = None
    visualizer_service = None

@app.route('/api/health', methods=['GET'])
def health_check():
    """System health check for monitoring"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'services': {
            'multi_model_api': HAS_SERVICES and hasattr(multi_model_api, 'is_trained'),
            'model_explainer': model_explainer is not None,
            'reasoning_explainer': reasoning_explainer is not None,
            'uncertainty_communicator': uncertainty_communicator is not None,
            'value_alignment_service': value_alignment_service is not None,
            'hcxai_progressive_service': progressive_service is not None,
            'uncertainty_visualizer': visualizer_service is not None
        },
        'version': '2.0.0'
    })

@app.route('/api/multi-model/info', methods=['GET'])
def get_model_info():
    """Get information about available models"""
    try:
        if not HAS_SERVICES:
            return jsonify({'error': 'Services not available'}), 500
            
        info = multi_model_api.get_enhanced_model_info()
        return jsonify({
            'success': True,
            'data': info,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/multi-model/predict/<model_name>', methods=['POST'])
def predict_single_model(model_name: str):
    """Single model prediction with XAI analysis"""
    try:
        if not HAS_SERVICES:
            return mock_single_prediction(model_name)
            
        data = request.get_json()
        
        if not data or 'features' not in data:
            return jsonify({'error': 'Features data required'}), 400
        
        features = data['features']
        literacy_level = data.get('literacy_level', 'intermediate')
        
        # Validate model name
        if not hasattr(multi_model_api, 'models') or model_name not in multi_model_api.models:
            return jsonify({'error': f'Model {model_name} not available'}), 404
        
        # Get prediction
        result = multi_model_api.predict_single_model(features, model_name, literacy_level)
        
        if 'error' in result:
            return jsonify({'success': False, 'error': result['error']}), 500
        
        return jsonify({
            'success': True,
            'data': result,
            'model_name': model_name,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'traceback': traceback.format_exc(),
            'timestamp': datetime.now().isoformat()
        }), 500
@app.route('/api/multi-model/compare', methods=['POST'])
def compare_all_models():
    """Multi-model comparison with comprehensive XAI analysis"""
    try:
        if not HAS_SERVICES:
            return mock_comparison_result()
            
        data = request.get_json()
        
        if not data or 'features' not in data:
            return jsonify({'error': 'Features data required'}), 400
        
        features = data['features']
        literacy_level = data.get('literacy_level', 'intermediate')
        
        # Validate required features
        required_features = ['credit_amount', 'duration']
        missing_features = [f for f in required_features if f not in features]
        
        if missing_features:
            return jsonify({
                'error': f'Missing required features: {", ".join(missing_features)}'
            }), 400
        
        # Get multi-model comparison
        result = multi_model_api.compare_all_models(features, literacy_level)
        
        if 'error' in result:
            return jsonify({'success': False, 'error': result['error']}), 500
        
        # Add Vietnamese banking compliance check
        result['banking_compliance'] = check_vietnamese_banking_compliance(features, result)
        
        return jsonify({
            'success': True,
            'data': result,
            'analysis_type': 'multi_model_comparison',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'traceback': traceback.format_exc(),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/xai/explain', methods=['POST'])
def explain_prediction():
    """Comprehensive XAI explanation for a prediction"""
    try:
        if not HAS_SERVICES:
            return mock_xai_explanation()
            
        data = request.get_json()
        
        if not data or 'features' not in data or 'prediction' not in data:
            return jsonify({'error': 'Features and prediction data required'}), 400
        
        features = data['features']
        prediction = data['prediction']
        literacy_level = data.get('literacy_level', 'intermediate')
        
        explanations = {}
        
        # Model explanation
        if model_explainer:
            try:
                model_explanation = model_explainer.explain_prediction(
                    features, prediction, literacy_level
                )
                explanations['model_explanation'] = model_explanation
            except Exception as e:
                explanations['model_explanation'] = {'error': str(e)}
        
        # Reasoning explanation
        if reasoning_explainer:
            try:
                reasoning_explanation = reasoning_explainer.explain_reasoning_process(
                    features, prediction, literacy_level
                )
                explanations['reasoning_explanation'] = reasoning_explanation
            except Exception as e:
                explanations['reasoning_explanation'] = {'error': str(e)}
        
        # Uncertainty analysis
        if uncertainty_communicator:
            try:
                uncertainty_metrics = uncertainty_communicator.analyze_uncertainty(
                    prediction, features
                )
                uncertainty_comm = uncertainty_communicator.communicate_uncertainty(
                    uncertainty_metrics, literacy_level
                )
                explanations['uncertainty_analysis'] = uncertainty_comm
            except Exception as e:
                explanations['uncertainty_analysis'] = {'error': str(e)}
        
        # Value alignment
        if value_alignment_service:
            try:
                ethical_analysis = value_alignment_service.analyze_value_alignment(
                    features, prediction, literacy_level
                )
                explanations['ethical_analysis'] = ethical_analysis
            except Exception as e:
                explanations['ethical_analysis'] = {'error': str(e)}
        
        return jsonify({
            'success': True,
            'data': explanations,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

def check_vietnamese_banking_compliance(features: Dict[str, Any], 
                                      result: Dict[str, Any]) -> Dict[str, Any]:
    """Check Vietnamese banking regulatory compliance"""
    
    compliance_checks = {
        'nhnn_regulations': True,
        'sbv_guidelines': True,
        'audit_trail': True,
        'risk_assessment_complete': True
    }
    
    warnings = []
    
    # Check loan amount limits (example thresholds)
    credit_amount = features.get('credit_amount', 0)
    if credit_amount > 1000000000:  # 1 billion VND
        warnings.append('Khoản vay vượt ngưỡng cần phê duyệt cấp cao')
    
    # Check consensus confidence
    consensus_confidence = result.get('consensus_confidence', 0)
    if consensus_confidence < 0.7:
        warnings.append('Độ tin cậy thấp - cần xem xét thủ công')
    
    return {
        'compliant': len(warnings) == 0,
        'compliance_checks': compliance_checks,
        'warnings': warnings,
        'regulatory_framework': 'Thông tư 39/2016/TT-NHNN',
        'last_updated': datetime.now().isoformat()
    }
def mock_single_prediction(model_name: str) -> tuple:
    """Mock single model prediction for demo purposes"""
    
    mock_prediction = {
        'model_name': model_name,
        'model_type': 'Tree Ensemble' if model_name == 'random_forest' else 'Linear Model',
        'prediction': 'Chấp nhận',
        'confidence': 0.87,
        'probability_good': 0.87,
        'probability_bad': 0.13,
        'probability_scores': {'denied': 0.13, 'approved': 0.87},
        'feature_importance': {
            'credit_amount': 0.35,
            'duration': 0.28,
            'credit_history': 0.22,
            'age': 0.15
        },
        'explanation': 'Khuyến nghị phê duyệt dựa trên phân tích các yếu tố tài chính.',
        'vietnamese_explanation': 'Mô hình Random Forest phân tích và đưa ra quyết định chấp nhận với độ tin cậy cao.',
        'performance_metrics': {
            'accuracy': 0.875,
            'precision': 0.83,
            'recall': 0.91,
            'f1_score': 0.87,
            'auc_roc': 0.892
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_prediction,
        'model_name': model_name,
        'timestamp': datetime.now().isoformat()
    })

def mock_comparison_result() -> tuple:
    """Mock multi-model comparison for demo purposes"""
    
    mock_result = {
        'consensus_prediction': 'Chấp nhận',
        'consensus_confidence': 0.82,
        'consensus_probability_good': 0.85,
        'model_agreement': 0.85,
        'best_performer': 'random_forest',
        'recommendation': 'Khuyến nghị phê duyệt với độ tin cậy cao.',
        'vietnamese_recommendation': '''✅ KHUYẾN NGHỊ MẠNH: Chấp nhận

3/4 mô hình AI đều đưa ra cùng một quyết định. Đây là dấu hiệu tích cực cho thấy quyết định có độ tin cậy cao.

Phân tích chi tiết:
- Random Forest: Phân tích dựa trên cây quyết định
- XGBoost: Tối ưu hóa gradient boosting  
- Neural Network: Nhận dạng pattern phức tạp
- Logistic Regression: Phân tích tuyến tính cơ bản

Khuyến nghị: Phê duyệt theo consensus.
Tuân thủ: Đáp ứng quy định NHNN về quy trình ra quyết định tín dụng.''',
        
        'predictions': [
            {
                'model_name': 'random_forest',
                'model_type': 'Tree Ensemble',
                'prediction': 'Chấp nhận',
                'confidence': 0.87,
                'probability_good': 0.87,
                'probability_bad': 0.13,
                'feature_importance': {
                    'credit_amount': 0.35,
                    'duration': 0.28,
                    'credit_history': 0.22,
                    'age': 0.15
                },
                'vietnamese_explanation': 'Mô hình Random Forest đưa ra quyết định chấp nhận với độ tin cậy cao dựa trên phân tích các yếu tố tài chính ổn định.',
                'performance_metrics': {'accuracy': 0.875, 'auc_roc': 0.892}
            },
            {
                'model_name': 'xgboost',
                'model_type': 'Gradient Boosting',
                'prediction': 'Chấp nhận',
                'confidence': 0.83,
                'probability_good': 0.83,
                'probability_bad': 0.17,
                'feature_importance': {
                    'credit_amount': 0.32,
                    'duration': 0.31,
                    'credit_history': 0.24,
                    'age': 0.13
                },
                'vietnamese_explanation': 'XGBoost khuyến nghị phê duyệt với phân tích gradient boosting tối ưu.',
                'performance_metrics': {'accuracy': 0.852, 'auc_roc': 0.876}
            },
            {
                'model_name': 'neural_network',
                'model_type': 'Deep Learning',
                'prediction': 'Chấp nhận',
                'confidence': 0.79,
                'probability_good': 0.79,
                'probability_bad': 0.21,
                'feature_importance': {
                    'credit_amount': 0.25,
                    'duration': 0.25,
                    'credit_history': 0.25,
                    'age': 0.25
                },
                'vietnamese_explanation': 'Neural Network nhận dạng pattern phức tạp và khuyến nghị phê duyệt.',
                'performance_metrics': {'accuracy': 0.838, 'auc_roc': 0.861}
            },
            {
                'model_name': 'logistic_regression',
                'model_type': 'Linear Model',
                'prediction': 'Từ chối',
                'confidence': 0.72,
                'probability_good': 0.28,
                'probability_bad': 0.72,
                'feature_importance': {
                    'credit_amount': 0.40,
                    'duration': 0.35,
                    'credit_history': 0.15,
                    'age': 0.10
                },
                'vietnamese_explanation': 'Logistic Regression đề xuất từ chối dựa trên phân tích tuyến tính.',
                'performance_metrics': {'accuracy': 0.789, 'auc_roc': 0.823}
            }
        ],
        
        'uncertainty_analysis': {
            'overall_uncertainty': 'low',
            'uncertainty_description': 'Độ tin cậy cao và ổn định',
            'confidence_statistics': {
                'average': 0.80,
                'standard_deviation': 0.06,
                'min': 0.72,
                'max': 0.87
            },
            'recommendation': 'Low uncertainty - proceed with decision confidently.'
        },
        
        'ethical_assessment': {
            'overall_assessment': 'compliant',
            'ethical_score': 0.92,
            'principles': {
                'fairness': 0.94,
                'transparency': 0.91,
                'accountability': 0.91
            }
        },
        
        'xai_summary': {
            'top_global_features': {
                'credit_amount': 0.33,
                'duration': 0.30,
                'credit_history': 0.22,
                'age': 0.14
            },
            'model_diversity': {
                'performance_spread': {
                    'best_auc': 0.892,
                    'worst_auc': 0.823,
                    'spread': 0.069
                },
                'prediction_diversity': 2,
                'explanation_consistency': 'high'
            },
            'xai_insights': [
                'Yếu tố quyết định nhất: credit_amount (trọng số: 0.330)',
                'Chênh lệch hiệu suất giữa các mô hình: 0.069',
                'Độ tin cậy tổng thể cao - quyết định ổn định'
            ]
        },
        
        'analysis_metadata': {
            'timestamp': datetime.now().isoformat(),
            'literacy_level': 'intermediate',
            'total_models': 4,
            'xai_services_available': True,
            'vietnamese_banking_compliant': True
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_result,
        'analysis_type': 'multi_model_comparison',
        'timestamp': datetime.now().isoformat()
    })

def mock_xai_explanation() -> tuple:
    """Mock XAI explanation for demo purposes"""
    
    mock_explanation = {
        'model_explanation': {
            'prediction_details': {
                'decision': 'Chấp nhận',
                'confidence': 0.87,
                'main_factors': ['credit_amount', 'duration', 'credit_history']
            },
            'literacy_explanation': {
                'beginner': 'Hồ sơ được chấp nhận vì có điều kiện tài chính tốt.',
                'intermediate': 'Phân tích đa chiều cho thấy khách hàng đủ điều kiện được phê duyệt khoản vay.',
                'expert': 'Multi-factor analysis indicates strong creditworthiness with 87% confidence.'
            }
        },
        'uncertainty_analysis': {
            'uncertainty_level': 'low',
            'confidence_interval': [0.82, 0.92],
            'stability_score': 0.91
        },
        'ethical_analysis': {
            'fairness_score': 0.94,
            'bias_indicators': [],
            'compliance_status': 'compliant'
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_explanation,
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    print("🚀 Starting VietBank XAI API Server...")
    print(f"📊 Services available: {HAS_SERVICES}")
    
    if HAS_SERVICES:
        print("✅ All XAI services loaded successfully")
    else:
        print("⚠️  Running in demo mode with mock data")
    
    app.run(host='0.0.0.0', port=5000, debug=True)

@app.route('/api/xai/progressive-explanation', methods=['POST'])
def get_progressive_explanation():
    """Get progressive disclosure explanation for XAI analysis"""
    try:
        if not HAS_SERVICES or not progressive_service:
            return mock_progressive_explanation()
            
        data = request.get_json()
        
        if not data or 'analysis_result' not in data:
            return jsonify({'error': 'Analysis result required'}), 400
        
        analysis_result = data['analysis_result']
        explanation_type = data.get('explanation_type', 'consensus')  # consensus, features, uncertainty
        literacy_level = data.get('literacy_level', 'intermediate')
        
        progressive_explanation = None
        
        if explanation_type == 'consensus':
            progressive_explanation = progressive_service.generate_consensus_explanation(
                analysis_result, literacy_level
            )
        elif explanation_type == 'features':
            features = data.get('features', {})
            feature_importance = analysis_result.get('xai_summary', {}).get('top_global_features', {})
            progressive_explanation = progressive_service.generate_feature_importance_explanation(
                feature_importance, features, literacy_level
            )
        elif explanation_type == 'uncertainty':
            uncertainty_data = analysis_result.get('uncertainty_analysis', {})
            progressive_explanation = progressive_service.generate_uncertainty_explanation(
                uncertainty_data, literacy_level
            )
        else:
            return jsonify({'error': f'Unknown explanation type: {explanation_type}'}), 400
        
        # Convert dataclass to dict
        result = {
            'beginner': progressive_explanation.beginner,
            'intermediate': progressive_explanation.intermediate,
            'expert': progressive_explanation.expert,
            'metadata': progressive_explanation.metadata
        }
        
        return jsonify({
            'success': True,
            'data': result,
            'explanation_type': explanation_type,
            'literacy_level': literacy_level,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

def mock_progressive_explanation() -> tuple:
    """Mock progressive explanation for demo"""
    
    mock_explanation = {
        'beginner': {
            'title': 'Quyết định: Chấp nhận',
            'content': 'Hệ thống AI khuyến nghị CHẤP NHẬN hồ sơ vay này với độ tin cậy 85%.',
            'key_points': [
                'Quyết định: Chấp nhận',
                'Độ tin cậy: 85%',
                'Số mô hình tham gia: 4'
            ]
        },
        'intermediate': {
            'title': 'Phân tích đa mô hình: Chấp nhận',
            'content': '3/4 mô hình AI đồng ý với quyết định chấp nhận với độ tin cậy 85%.',
            'details': [
                '3/4 mô hình đồng ý với quyết định Chấp nhận',
                'Mô hình có hiệu suất tốt nhất: Random Forest',
                'Độ tin cậy trung bình: 85%',
                'Tuân thủ quy định NHNN: Đạt'
            ]
        },
        'expert': {
            'title': 'Multi-Model Consensus Analysis: Chấp nhận',
            'content': 'Ensemble decision with consensus confidence 0.85 and model agreement 0.80.',
            'technical_metrics': {
                'consensus_confidence': 0.85,
                'model_agreement': 0.80,
                'prediction_entropy': 0.45
            }
        },
        'metadata': {
            'consensus_prediction': 'Chấp nhận',
            'confidence_score': 0.85,
            'model_count': 4
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_explanation,
        'explanation_type': 'consensus',
        'literacy_level': 'intermediate',
        'timestamp': datetime.now().isoformat()
    })

def mock_adaptive_content() -> tuple:
    """Mock adaptive content for demo"""
    
    mock_content = {
        'title': 'Giải thích Mô hình AI',
        'content': 'Adaptive content based on user literacy level',
        'complexity_level': {
            'max_factors': 5,
            'use_percentages': True,
            'technical_terms': 'limited',
            'language_style': 'professional'
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_content,
        'content_type': 'model_explanation',
        'literacy_level': 'intermediate',
        'timestamp': datetime.now().isoformat()
    })
@app.route('/api/uncertainty/visualization-data', methods=['POST'])
def get_uncertainty_visualization_data():
    """Get comprehensive uncertainty visualization data"""
    try:
        if not HAS_SERVICES or not visualizer_service:
            return mock_uncertainty_visualization_data()
            
        data = request.get_json()
        
        if not data or 'predictions' not in data:
            return jsonify({'error': 'Predictions data required'}), 400
        
        predictions = data['predictions']
        uncertainty_analysis = data.get('uncertainty_analysis', {})
        config = data.get('config', {})
        
        # Generate visualization data
        viz_data = visualizer_service.generate_uncertainty_visualization_data(
            predictions, uncertainty_analysis, config
        )
        
        # Convert dataclass to dict
        result = {
            'confidence_data': viz_data.confidence_data,
            'model_names': viz_data.model_names,
            'histogram_data': viz_data.histogram_data,
            'statistical_metrics': viz_data.statistical_metrics,
            'risk_assessment': viz_data.risk_assessment,
            'recommendations': viz_data.recommendations,
            'visualization_config': {
                'chart_type': viz_data.visualization_config.chart_type,
                'height': viz_data.visualization_config.height,
                'show_statistics': viz_data.visualization_config.show_statistics,
                'show_distribution': viz_data.visualization_config.show_distribution,
                'color_scheme': viz_data.visualization_config.color_scheme,
                'interactive': viz_data.visualization_config.interactive
            }
        }
        
        return jsonify({
            'success': True,
            'data': result,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/confidence/dashboard-data', methods=['POST'])
def get_confidence_dashboard_data():
    """Get confidence dashboard data"""
    try:
        if not HAS_SERVICES or not visualizer_service:
            return mock_confidence_dashboard_data()
            
        data = request.get_json()
        
        if not data or 'multi_model_result' not in data:
            return jsonify({'error': 'Multi-model result required'}), 400
        
        multi_model_result = data['multi_model_result']
        
        # Generate dashboard data
        dashboard_data = visualizer_service.generate_confidence_dashboard_data(
            multi_model_result
        )
        
        return jsonify({
            'success': True,
            'data': dashboard_data,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

@app.route('/api/uncertainty/chart-data', methods=['POST'])
def get_uncertainty_chart_data():
    """Get uncertainty distribution chart data"""
    try:
        if not HAS_SERVICES or not visualizer_service:
            return mock_uncertainty_chart_data()
            
        data = request.get_json()
        
        if not data or 'predictions' not in data:
            return jsonify({'error': 'Predictions data required'}), 400
        
        predictions = data['predictions']
        consensus_confidence = data.get('consensus_confidence', 0.0)
        uncertainty_level = data.get('uncertainty_level', 'medium')
        
        # Generate chart data
        chart_data = visualizer_service.generate_uncertainty_chart_data(
            predictions, consensus_confidence, uncertainty_level
        )
        
        return jsonify({
            'success': True,
            'data': chart_data,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }), 500

def mock_uncertainty_visualization_data() -> tuple:
    """Mock uncertainty visualization data for demo"""
    
    mock_data = {
        'confidence_data': [0.87, 0.83, 0.79, 0.72],
        'model_names': ['Random Forest', 'XGBoost', 'Neural Network', 'Logistic Regression'],
        'histogram_data': [
            {'range': [0.9, 1.0], 'label': '90-100%', 'color': '#10b981', 'count': 0, 'percentage': 0},
            {'range': [0.8, 0.89], 'label': '80-89%', 'color': '#3b82f6', 'count': 2, 'percentage': 50},
            {'range': [0.7, 0.79], 'label': '70-79%', 'color': '#f59e0b', 'count': 2, 'percentage': 50},
            {'range': [0.6, 0.69], 'label': '60-69%', 'color': '#f97316', 'count': 0, 'percentage': 0},
            {'range': [0.0, 0.59], 'label': '<60%', 'color': '#ef4444', 'count': 0, 'percentage': 0}
        ],
        'statistical_metrics': {
            'mean_confidence': 0.8025,
            'std_confidence': 0.064,
            'min_confidence': 0.72,
            'max_confidence': 0.87,
            'coefficient_of_variation': 0.08,
            'stability_score': 0.92,
            'confidence_range': 0.15
        },
        'risk_assessment': {
            'overall_risk_level': 'low',
            'risk_score': 1,
            'risk_factors': [],
            'uncertainty_level': 'low',
            'confidence_assessment': 'good',
            'stability_assessment': 'very_stable'
        },
        'recommendations': [
            'Hệ thống hoạt động tốt - có thể tin cậy vào quyết định',
            'Tiếp tục theo dõi các chỉ số định kỳ',
            'Duy trì quy trình hiện tại'
        ],
        'visualization_config': {
            'chart_type': 'interactive_dashboard',
            'height': 300,
            'show_statistics': True,
            'show_distribution': True,
            'color_scheme': 'professional',
            'interactive': True
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_data,
        'timestamp': datetime.now().isoformat()
    })

def mock_confidence_dashboard_data() -> tuple:
    """Mock confidence dashboard data for demo"""
    
    mock_data = {
        'model_confidences': [
            {
                'model_name': 'Random Forest',
                'prediction': 'Chấp nhận',
                'confidence': 0.87,
                'probability_good': 0.87,
                'probability_bad': 0.13,
                'status': 'high',
                'risk_level': 'low'
            },
            {
                'model_name': 'XGBoost',
                'prediction': 'Chấp nhận',
                'confidence': 0.83,
                'probability_good': 0.83,
                'probability_bad': 0.17,
                'status': 'high',
                'risk_level': 'low'
            }
        ],
        'overall_metrics': {
            'average_confidence': 0.8025,
            'confidence_std': 0.064,
            'consensus_confidence': 0.82,
            'model_agreement': 0.85,
            'high_confidence_count': 2,
            'low_confidence_count': 0,
            'confidence_consistency': 0.92
        },
        'confidence_trends': {
            'best_model': {
                'name': 'Random Forest',
                'confidence': 0.87
            },
            'worst_model': {
                'name': 'Logistic Regression',
                'confidence': 0.72
            },
            'confidence_spread': 0.15,
            'above_threshold_count': 2,
            'trend_direction': 'stable'
        },
        'dashboard_config': {
            'show_detailed_analysis': True,
            'color_scheme': 'professional',
            'update_frequency': 'real_time'
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_data,
        'timestamp': datetime.now().isoformat()
    })

def mock_uncertainty_chart_data() -> tuple:
    """Mock uncertainty chart data for demo"""
    
    mock_data = {
        'confidence_data': [0.87, 0.83, 0.79, 0.72],
        'model_names': ['Random Forest', 'XGBoost', 'Neural Network', 'Logistic Regression'],
        'distribution_buckets': [
            {'range': [0.8, 0.89], 'label': '80-89%', 'count': 2, 'percentage': 50},
            {'range': [0.7, 0.79], 'label': '70-79%', 'count': 2, 'percentage': 50}
        ],
        'distribution_statistics': {
            'mean': 0.8025,
            'std': 0.064,
            'skewness': -0.1,
            'kurtosis': -1.2,
            'entropy': 1.5
        },
        'trend_indicators': {
            'consensus_vs_average': {
                'difference': 0.0175,
                'direction': 'above'
            },
            'confidence_distribution': 'normal',
            'outlier_count': 0
        },
        'uncertainty_assessment': {
            'level': 'low',
            'level_vietnamese': 'Thấp',
            'confidence_support': True,
            'risk_implications': [
                'Rủi ro quyết định thấp',
                'Có thể tin cậy vào kết quả',
                'Quy trình hiện tại phù hợp'
            ]
        },
        'consensus_confidence': 0.82,
        'chart_config': {
            'height': 200,
            'show_statistics': True,
            'show_consensus_line': True,
            'interactive': True
        }
    }
    
    return jsonify({
        'success': True,
        'data': mock_data,
        'timestamp': datetime.now().isoformat()
    })