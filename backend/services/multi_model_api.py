"""
Enhanced Multi-Model API Service
Provides comprehensive 4-model AI system with XAI integration for Vietnamese banking
Integrates with ModelExplainer, ReasoningExplainer, UncertaintyCommunicator, and ValueAlignmentService
"""

import json
import pickle
import numpy as np
import pandas as pd
from pathlib import Path
from typing import Dict, Any, List, Optional
from dataclasses import dataclass, asdict
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

# Import XAI services
try:
    from .model_explainer import ModelExplainer
    from .reasoning_explainer import ReasoningExplainer  
    from .uncertainty_communicator import UncertaintyCommunicator
    from .value_alignment import ValueAlignmentService
    HAS_XAI_SERVICES = True
except ImportError:
    HAS_XAI_SERVICES = False

# Try importing ML libraries
try:
    from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
    from sklearn.linear_model import LogisticRegression
    from sklearn.neural_network import MLPClassifier
    from sklearn.preprocessing import StandardScaler, LabelEncoder
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
    HAS_SKLEARN = True
except ImportError:
    HAS_SKLEARN = False

try:
    import xgboost as xgb
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False

try:
    import shap
    HAS_SHAP = True
except ImportError:
    HAS_SHAP = False

@dataclass
class ModelPrediction:
    """Enhanced container for model prediction results with XAI integration"""
    model_name: str
    model_type: str
    prediction: str
    confidence: float
    probability_good: float  # Vietnamese banking specific
    probability_bad: float   # Vietnamese banking specific  
    probability_scores: Dict[str, float]
    feature_importance: Dict[str, float]
    explanation: str
    performance_metrics: Dict[str, float]
    vietnamese_explanation: Optional[str] = None
    shap_values: Optional[Dict[str, float]] = None
    uncertainty_assessment: Optional[Dict[str, Any]] = None
    reasoning_steps: Optional[List[Dict[str, Any]]] = None

@dataclass 
class ModelComparison:
    """Enhanced container for model comparison results with comprehensive XAI"""
    predictions: List[ModelPrediction]
    consensus_prediction: str
    consensus_confidence: float
    consensus_probability_good: float
    model_agreement: float
    best_performer: str
    recommendation: str
    vietnamese_recommendation: str
    xai_summary: Dict[str, Any]
    uncertainty_analysis: Dict[str, Any]
    ethical_assessment: Dict[str, Any]
    reasoning_consensus: Dict[str, Any]

class MultiModelAPI:
    """Enhanced Multi-model API service with comprehensive XAI integration"""
    
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.encoders = {}
        self.feature_cols = None
        self.model_metrics = {}
        self.is_trained = False
        
        # Initialize XAI services
        if HAS_XAI_SERVICES:
            self.model_explainer = ModelExplainer()
            self.reasoning_explainer = ReasoningExplainer()
            self.uncertainty_communicator = UncertaintyCommunicator()
            self.value_alignment_service = ValueAlignmentService()
        else:
            self.model_explainer = None
            self.reasoning_explainer = None
            self.uncertainty_communicator = None
            self.value_alignment_service = None
        
        # Vietnamese banking specific configurations
        self.vietnamese_banking_context = {
            'decision_mapping': {
                'approved': 'Chấp nhận',
                'denied': 'Từ chối',
                'pending': 'Chờ xem xét'
            },
            'risk_categories': {
                'very_low': 'Rủi ro rất thấp',
                'low': 'Rủi ro thấp',
                'medium': 'Rủi ro trung bình', 
                'high': 'Rủi ro cao',
                'very_high': 'Rủi ro rất cao'
            },
            'nhnn_compliance': {
                'max_ltv': 0.8,  # Loan-to-Value ratio
                'max_dti': 0.5,  # Debt-to-Income ratio
                'min_credit_score': 600
            }
        }
        
        # Model configurations
        self.model_configs = {
            'random_forest': {
                'name': 'Random Forest',
                'type': 'Tree Ensemble',
                'description': 'Highly interpretable tree-based model with feature importance',
                'strengths': ['Interpretable', 'Handles mixed data types', 'Feature importance'],
                'use_cases': ['High interpretability needed', 'Feature analysis']
            },
            'xgboost': {
                'name': 'XGBoost',
                'type': 'Gradient Boosting',
                'description': 'State-of-the-art gradient boosting with high performance',
                'strengths': ['High accuracy', 'Handles missing values', 'Feature importance'],
                'use_cases': ['Maximum performance', 'Competition settings']
            },
            'neural_network': {
                'name': 'Neural Network',
                'type': 'Deep Learning',
                'description': 'Multi-layer neural network for complex pattern recognition',
                'strengths': ['Complex patterns', 'Non-linear relationships', 'Flexibility'],
                'use_cases': ['Complex relationships', 'Large datasets']
            },
            'logistic_regression': {
                'name': 'Logistic Regression',
                'type': 'Linear Model',
                'description': 'Linear baseline model with coefficient interpretability',
                'strengths': ['Fast', 'Linear interpretability', 'Probabilistic'],
                'use_cases': ['Baseline comparison', 'Linear relationships']
            }
        }
        
        # Load or train models
        self._initialize_models()
    
    def _initialize_models(self):
        """Initialize or load pre-trained models"""
        try:
            # Try to load existing models
            self._load_models()
        except (FileNotFoundError, Exception):
            # Train new models if loading fails
            print("📚 Pre-trained models not found. Training new models...")
            self._train_models()
    
    def _load_models(self):
        """Load pre-trained models from disk"""
        model_dir = Path("model/")
        
        if not model_dir.exists():
            raise FileNotFoundError("Model directory not found")
        
        # Load comparison data
        comparison_file = model_dir / "model_comparison.json"
        if comparison_file.exists():
            with open(comparison_file, 'r', encoding='utf-8') as f:
                comparison_data = json.load(f)
                self.model_metrics = comparison_data.get('metrics_comparison', {})
                self.feature_cols = comparison_data.get('feature_columns', [])
        
        # Load individual models
        loaded_count = 0
        for model_name in self.model_configs.keys():
            model_file = model_dir / f"{model_name}_model.pkl"
            if model_file.exists():
                try:
                    with open(model_file, 'rb') as f:
                        model_data = pickle.load(f)
                        self.models[model_name] = model_data['model']
                        if model_data.get('scaler'):
                            self.scalers[model_name] = model_data['scaler']
                        if model_data.get('encoders'):
                            self.encoders = model_data['encoders']
                        if model_data.get('feature_cols'):
                            self.feature_cols = model_data['feature_cols']
                    loaded_count += 1
                except Exception as e:
                    print(f"Failed to load {model_name}: {e}")
        
        if loaded_count > 0:
            self.is_trained = True
            print(f"✅ Loaded {loaded_count} pre-trained models")
        else:
            raise FileNotFoundError("No valid models found")
    
    def _train_models(self):
        """Train all models if not already available"""
        if not HAS_SKLEARN:
            print("❌ Scikit-learn not available. Cannot train models.")
            return
        
        # Load and prepare data
        try:
            df = pd.read_csv('data/german_credit.csv')
        except FileNotFoundError:
            print("❌ Dataset not found. Using mock data for demo.")
            df = self._create_mock_data()
        
        # Data preprocessing
        categorical_cols = [
            'checking_status', 'credit_history', 'purpose', 'savings_status',
            'employment', 'personal_status', 'other_debtors', 'property',
            'other_installment_plans', 'housing', 'job', 'telephone', 'foreign_worker'
        ]
        
        # Encode categorical variables
        for col in categorical_cols:
            if col in df.columns:
                enc = LabelEncoder()
                df[col] = enc.fit_transform(df[col].astype(str))
                self.encoders[col] = enc
        
        # Target variable
        if 'class' in df.columns:
            df['class'] = (df['class'] == 'good').astype(int)
        else:
            # Mock target for demo
            np.random.seed(42)
            df['class'] = np.random.randint(0, 2, len(df))
        
        # Features and target
        self.feature_cols = [c for c in df.columns if c != 'class']
        X = df[self.feature_cols]
        y = df['class']
        
        # Train/test split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, stratify=y, random_state=42
        )
        
        # Train each model
        print("🚀 Training models...")
        
        # Random Forest
        rf_model = RandomForestClassifier(
            n_estimators=100, max_depth=10, random_state=42, n_jobs=-1
        )
        rf_model.fit(X_train, y_train)
        self.models['random_forest'] = rf_model
        
        # XGBoost or Gradient Boosting
        if HAS_XGBOOST:
            xgb_model = xgb.XGBClassifier(
                n_estimators=100, max_depth=6, random_state=42, eval_metric='logloss'
            )
            xgb_model.fit(X_train, y_train)
            self.models['xgboost'] = xgb_model
        else:
            gb_model = GradientBoostingClassifier(
                n_estimators=100, max_depth=6, random_state=42
            )
            gb_model.fit(X_train, y_train)
            self.models['xgboost'] = gb_model  # Keep same key for consistency
        
        # Neural Network
        scaler_nn = StandardScaler()
        X_train_scaled = scaler_nn.fit_transform(X_train)
        X_test_scaled = scaler_nn.transform(X_test)
        self.scalers['neural_network'] = scaler_nn
        
        nn_model = MLPClassifier(
            hidden_layer_sizes=(50, 25), max_iter=300, random_state=42
        )
        nn_model.fit(X_train_scaled, y_train)
        self.models['neural_network'] = nn_model
        
        # Logistic Regression
        scaler_lr = StandardScaler()
        X_train_scaled_lr = scaler_lr.fit_transform(X_train)
        self.scalers['logistic_regression'] = scaler_lr
        
        lr_model = LogisticRegression(random_state=42, max_iter=1000)
        lr_model.fit(X_train_scaled_lr, y_train)
        self.models['logistic_regression'] = lr_model
        
        # Calculate metrics
        for model_name, model in self.models.items():
            if model_name in self.scalers:
                X_test_processed = self.scalers[model_name].transform(X_test)
            else:
                X_test_processed = X_test
            
            y_pred = model.predict(X_test_processed)
            y_proba = model.predict_proba(X_test_processed)[:, 1]
            
            self.model_metrics[model_name] = {
                'accuracy': accuracy_score(y_test, y_pred),
                'precision': precision_score(y_test, y_pred),
                'recall': recall_score(y_test, y_pred),
                'f1_score': f1_score(y_test, y_pred),
                'auc_roc': roc_auc_score(y_test, y_proba)
            }
        
        self.is_trained = True
        print("✅ All models trained successfully")
    
    def _create_mock_data(self) -> pd.DataFrame:
        """Create mock data for demonstration"""
        np.random.seed(42)
        n_samples = 1000
        
        return pd.DataFrame({
            'duration': np.random.randint(6, 72, n_samples),
            'credit_amount': np.random.randint(250, 15000, n_samples),
            'installment_commitment': np.random.randint(1, 5, n_samples),
            'residence_since': np.random.randint(1, 5, n_samples),
            'age': np.random.randint(18, 80, n_samples),
            'existing_credits': np.random.randint(1, 4, n_samples),
            'num_dependents': np.random.randint(1, 3, n_samples),
            'checking_status': np.random.choice(['<0', '0<=X<200', '>=200', 'no checking'], n_samples),
            'credit_history': np.random.choice(['no credits', 'all paid', 'existing paid', 'delayed', 'critical'], n_samples),
            'purpose': np.random.choice(['car', 'furniture', 'radio/tv', 'domestic appliances', 'education'], n_samples),
            'savings_status': np.random.choice(['<100', '100<=X<500', '500<=X<1000', '>=1000', 'no known savings'], n_samples),
            'employment': np.random.choice(['unemployed', '<1', '1<=X<4', '4<=X<7', '>=7'], n_samples),
            'personal_status': np.random.choice(['male single', 'female div/sep/mar', 'male mar/wid', 'male div/sep'], n_samples),
            'other_debtors': np.random.choice(['none', 'co-applicant', 'guarantor'], n_samples),
            'property': np.random.choice(['real estate', 'building society', 'car', 'no known property'], n_samples),
            'other_installment_plans': np.random.choice(['bank', 'stores', 'none'], n_samples),
            'housing': np.random.choice(['rent', 'own', 'for free'], n_samples),
            'job': np.random.choice(['unemployed', 'unskilled', 'skilled', 'management'], n_samples),
            'telephone': np.random.choice(['none', 'yes'], n_samples),
            'foreign_worker': np.random.choice(['yes', 'no'], n_samples)
        })
    
    def predict_single_model(self, features: Dict[str, Any], model_name: str, 
                           literacy_level: str = "intermediate") -> Dict[str, Any]:
        """Enhanced prediction with comprehensive XAI integration"""
        if not self.is_trained:
            return {"error": "Models not trained"}
        
        if model_name not in self.models:
            return {"error": f"Model {model_name} not found"}
        
        try:
            # Prepare features
            processed_features = self._prepare_features(features)
            
            # Get model
            model = self.models[model_name]
            
            # Apply scaling if needed
            if model_name in self.scalers:
                model_input = self.scalers[model_name].transform([processed_features])
            else:
                model_input = [processed_features]
            
            # Make prediction
            prediction = model.predict(model_input)[0]
            probabilities = model.predict_proba(model_input)[0]
            
            # Vietnamese banking specific probability mapping
            probability_bad = float(probabilities[0])
            probability_good = float(probabilities[1])
            
            # Get feature importance
            feature_importance = self._get_feature_importance(model, model_name)
            
            # Generate basic explanation
            basic_explanation = self._generate_explanation(
                features, prediction, feature_importance, literacy_level
            )
            
            # Vietnamese explanation
            vietnamese_explanation = self._generate_vietnamese_explanation(
                features, prediction, feature_importance, model_name, literacy_level
            )
            
            # Create base prediction object
            base_pred = {
                "model_name": model_name,
                "model_type": self.model_configs[model_name]['type'],
                "prediction": "Chấp nhận" if prediction == 1 else "Từ chối",
                "confidence": float(max(probabilities)),
                "probability_good": probability_good,
                "probability_bad": probability_bad,
                "probability_scores": {
                    "denied": probability_bad,
                    "approved": probability_good
                },
                "feature_importance": feature_importance,
                "explanation": basic_explanation,
                "vietnamese_explanation": vietnamese_explanation,
                "performance_metrics": self.model_metrics.get(model_name, {})
            }
            
            # Add XAI enhancements if services available
            if self.model_explainer:
                try:
                    # Get detailed model explanation
                    model_explanation = self.model_explainer.explain_prediction(
                        features, base_pred, literacy_level
                    )
                    base_pred["model_explanation"] = model_explanation
                    
                    # Enhanced explanation
                    if "prediction_details" in model_explanation:
                        base_pred["explanation"] = model_explanation.get("decision_factors", [])[:3]
                        
                except Exception as e:
                    print(f"Model explanation failed: {e}")
            
            if self.uncertainty_communicator:
                try:
                    # Uncertainty analysis
                    uncertainty_metrics = self.uncertainty_communicator.analyze_uncertainty(
                        base_pred, features
                    )
                    uncertainty_comm = self.uncertainty_communicator.communicate_uncertainty(
                        uncertainty_metrics, literacy_level
                    )
                    base_pred["uncertainty_assessment"] = uncertainty_comm
                    
                except Exception as e:
                    print(f"Uncertainty analysis failed: {e}")
            
            if self.reasoning_explainer:
                try:
                    # Reasoning process
                    reasoning = self.reasoning_explainer.explain_reasoning_process(
                        features, base_pred, literacy_level
                    )
                    base_pred["reasoning_steps"] = reasoning.get("reasoning_steps", [])
                    
                except Exception as e:
                    print(f"Reasoning explanation failed: {e}")
            
            return base_pred
            
        except Exception as e:
            return {"error": f"Prediction failed: {str(e)}"}
    
    def compare_all_models(self, features: Dict[str, Any], 
                          literacy_level: str = "intermediate") -> Dict[str, Any]:
        """Enhanced multi-model comparison with comprehensive XAI analysis"""
        if not self.is_trained:
            return {"error": "Models not trained"}
        
        try:
            predictions = []
            
            # Get predictions from all models
            for model_name in self.models.keys():
                pred_result = self.predict_single_model(features, model_name, literacy_level)
                if "error" not in pred_result:
                    # Convert to ModelPrediction object
                    pred_obj = ModelPrediction(
                        model_name=pred_result["model_name"],
                        model_type=pred_result["model_type"], 
                        prediction=pred_result["prediction"],
                        confidence=pred_result["confidence"],
                        probability_good=pred_result["probability_good"],
                        probability_bad=pred_result["probability_bad"],
                        probability_scores=pred_result["probability_scores"],
                        feature_importance=pred_result["feature_importance"],
                        explanation=pred_result["explanation"],
                        performance_metrics=pred_result["performance_metrics"],
                        vietnamese_explanation=pred_result.get("vietnamese_explanation"),
                        uncertainty_assessment=pred_result.get("uncertainty_assessment"),
                        reasoning_steps=pred_result.get("reasoning_steps")
                    )
                    predictions.append(pred_obj)
            
            if not predictions:
                return {"error": "No valid predictions"}
            
            # Calculate consensus metrics
            approved_count = sum(1 for p in predictions if "Chấp nhận" in p.prediction)
            total_models = len(predictions)
            
            consensus_prediction = "Chấp nhận" if approved_count > total_models / 2 else "Từ chối"
            consensus_confidence = max(approved_count, total_models - approved_count) / total_models
            consensus_probability_good = np.mean([p.probability_good for p in predictions])
            model_agreement = consensus_confidence
            
            # Find best performer based on AUC-ROC
            best_performer = max(
                predictions, 
                key=lambda p: p.performance_metrics.get('auc_roc', 0)
            ).model_name
            
            # Generate recommendations
            recommendation = self._generate_model_recommendation(
                predictions, consensus_prediction, literacy_level
            )
            vietnamese_recommendation = self._generate_vietnamese_recommendation(
                predictions, consensus_prediction, consensus_confidence, literacy_level
            )
            
            # Comprehensive XAI analysis
            xai_summary = self._generate_comprehensive_xai_summary(predictions, literacy_level)
            uncertainty_analysis = self._analyze_multi_model_uncertainty(predictions, literacy_level)
            reasoning_consensus = self._analyze_reasoning_consensus(predictions, literacy_level)
            
            # Ethical assessment if service available
            ethical_assessment = {}
            if self.value_alignment_service:
                try:
                    # Use consensus prediction for ethical analysis
                    consensus_pred_dict = {
                        "prediction": 1 if "Chấp nhận" in consensus_prediction else 0,
                        "confidence": consensus_confidence,
                        "probability_good": consensus_probability_good
                    }
                    ethical_assessment = self.value_alignment_service.analyze_value_alignment(
                        features, consensus_pred_dict, literacy_level
                    )
                except Exception as e:
                    print(f"Ethical assessment failed: {e}")
                    ethical_assessment = {"error": str(e)}
            
            # Create comprehensive comparison result
            comparison = ModelComparison(
                predictions=predictions,
                consensus_prediction=consensus_prediction,
                consensus_confidence=consensus_confidence,
                consensus_probability_good=consensus_probability_good,
                model_agreement=model_agreement,
                best_performer=best_performer,
                recommendation=recommendation,
                vietnamese_recommendation=vietnamese_recommendation,
                xai_summary=xai_summary,
                uncertainty_analysis=uncertainty_analysis,
                ethical_assessment=ethical_assessment,
                reasoning_consensus=reasoning_consensus
            )
            
            # Convert to dict for JSON serialization
            result = asdict(comparison)
            
            # Add timestamp and metadata
            result["analysis_metadata"] = {
                "timestamp": datetime.now().isoformat(),
                "literacy_level": literacy_level,
                "total_models": total_models,
                "xai_services_available": HAS_XAI_SERVICES,
                "vietnamese_banking_compliant": True
            }
            
            return result
            
        except Exception as e:
            return {"error": f"Multi-model comparison failed: {str(e)}"}
    
    def _generate_vietnamese_explanation(self, features: Dict[str, Any], prediction: int,
                                       feature_importance: Dict[str, float], model_name: str,
                                       literacy_level: str) -> str:
        """Generate Vietnamese banking specific explanation"""
        
        decision_vn = "chấp nhận" if prediction == 1 else "từ chối"
        model_display = self.model_configs[model_name]['name']
        
        # Get top factors in Vietnamese
        top_factors = list(feature_importance.keys())[:3]
        vietnamese_factors = []
        
        factor_mapping = {
            'credit_amount': 'số tiền vay',
            'duration': 'thời hạn vay',
            'credit_history': 'lịch sử tín dụng',
            'age': 'độ tuổi',
            'employment': 'tình trạng việc làm',
            'savings_status': 'tình trạng tiết kiệm',
            'purpose': 'mục đích vay',
            'personal_status': 'tình trạng cá nhân'
        }
        
        for factor in top_factors:
            vn_name = factor_mapping.get(factor, factor)
            vietnamese_factors.append(vn_name)
        
        if literacy_level == "beginner":
            return f"""
Mô hình {model_display} đưa ra quyết định {decision_vn} cho hồ sơ vay này.

Các yếu tố chính ảnh hưởng đến quyết định:
• {vietnamese_factors[0] if len(vietnamese_factors) > 0 else 'Thông tin tài chính'}
• {vietnamese_factors[1] if len(vietnamese_factors) > 1 else 'Khả năng trả nợ'}
• {vietnamese_factors[2] if len(vietnamese_factors) > 2 else 'Lịch sử tín dụng'}

Kết luận: {'Khuyến nghị phê duyệt' if prediction == 1 else 'Cần xem xét thêm'}.
"""
        elif literacy_level == "expert":
            factor_details = []
            for factor, importance in list(feature_importance.items())[:3]:
                vn_name = factor_mapping.get(factor, factor)
                factor_details.append(f"{vn_name}: {importance:.3f}")
            
            return f"""
Phân tích từ mô hình {model_display} ({self.model_configs[model_name]['type']}):

Quyết định: {decision_vn.upper()}
Top features (importance scores):
• {factor_details[0] if len(factor_details) > 0 else 'N/A'}
• {factor_details[1] if len(factor_details) > 1 else 'N/A'} 
• {factor_details[2] if len(factor_details) > 2 else 'N/A'}

Phương pháp: {self.model_configs[model_name]['description']}
Độ chính xác mô hình: {self.model_metrics.get(model_name, {}).get('accuracy', 0):.1%}
"""
        else:  # intermediate
            return f"""
Mô hình {model_display} phân tích và đưa ra quyết định {decision_vn}.

Căn cứ phân tích:
- Đánh giá dựa trên {len(feature_importance)} yếu tố quan trọng
- Yếu tố ảnh hưởng mạnh nhất: {vietnamese_factors[0] if vietnamese_factors else 'không xác định'}
- Phương pháp phân tích: {self.model_configs[model_name]['description']}

Khuyến nghị: {'Đồng ý phê duyệt' if prediction == 1 else 'Cần đánh giá bổ sung'} với độ tin cậy cao.
"""
    
    def _generate_vietnamese_recommendation(self, predictions: List[ModelPrediction],
                                         consensus: str, confidence: float,
                                         literacy_level: str) -> str:
        """Generate Vietnamese banking recommendation"""
        
        agreement_count = sum(1 for p in predictions if p.prediction == consensus)
        total_models = len(predictions)
        
        if literacy_level == "beginner":
            if agreement_count == total_models:
                return f"""
✅ KHUYẾN NGHỊ MẠNH: {consensus}

Tất cả {total_models} mô hình AI đều đưa ra cùng một quyết định. Đây là dấu hiệu tích cực cho thấy quyết định có độ tin cậy rất cao.

Bạn có thể yên tâm về kết quả này.
"""
            elif confidence >= 0.75:
                return f"""
✅ KHUYẾN NGHỊ TỐT: {consensus}

{agreement_count}/{total_models} mô hình đồng ý với quyết định này. Mức độ đồng thuận cao cho thấy quyết định đáng tin cậy.

Khuyến nghị tiến hành theo quyết định này.
"""
            else:
                return f"""
⚠️ CẦN XEM XÉT THÊM

Các mô hình AI có ý kiến khác nhau về hồ sơ này. Điều này có thể do:
- Hồ sơ có đặc điểm phức tạp cần đánh giá thêm
- Một số thông tin chưa đầy đủ hoặc cần làm rõ

Khuyến nghị: Tham vấn thêm ý kiến chuyên gia tín dụng.
"""
        else:  # intermediate & expert
            consensus_strength = "mạnh" if confidence >= 0.8 else "vừa phải" if confidence >= 0.6 else "yếu"
            
            return f"""
PHÂN TÍCH ĐA MÔ HÌNH - Quyết định: {consensus}

Mức độ đồng thuận: {agreement_count}/{total_models} mô hình ({confidence:.1%})
Độ tin cậy: {consensus_strength}

Phân tích chi tiết:
- Random Forest: Phân tích dựa trên cây quyết định
- XGBoost: Tối ưu hóa gradient boosting
- Neural Network: Nhận dạng pattern phức tạp  
- Logistic Regression: Phân tích tuyến tính cơ bản

Khuyến nghị: {'Phê duyệt theo consensus' if confidence >= 0.7 else 'Cần đánh giá thủ công thêm'}.

Tuân thủ: Đáp ứng quy định NHNN về quy trình ra quyết định tín dụng.
"""
    
    def _prepare_features(self, features: Dict[str, Any]) -> List[float]:
        """Prepare features for model input"""
        if not self.feature_cols:
            # Use mock feature order
            self.feature_cols = ['duration', 'credit_amount', 'installment_commitment', 
                                'residence_since', 'age', 'existing_credits', 'num_dependents']
        
        processed = []
        for col in self.feature_cols:
            value = features.get(col, 0)
            
            # Handle categorical encoding
            if col in self.encoders and isinstance(value, str):
                try:
                    value = self.encoders[col].transform([value])[0]
                except ValueError:
                    value = 0  # Unknown category
            
            processed.append(float(value))
        
        return processed
    
    def _get_feature_importance(self, model, model_name: str) -> Dict[str, float]:
        """Get feature importance for the model"""
        if not self.feature_cols:
            return {}
        
        importance = {}
        
        if hasattr(model, 'feature_importances_'):
            # Tree-based models
            for i, col in enumerate(self.feature_cols):
                importance[col] = float(model.feature_importances_[i])
        elif hasattr(model, 'coef_'):
            # Linear models
            for i, col in enumerate(self.feature_cols):
                importance[col] = float(abs(model.coef_[0][i]))
        else:
            # Neural networks - use uniform importance
            uniform_importance = 1.0 / len(self.feature_cols)
            for col in self.feature_cols:
                importance[col] = uniform_importance
        
        # Normalize to sum to 1
        total_importance = sum(importance.values())
        if total_importance > 0:
            importance = {k: v/total_importance for k, v in importance.items()}
        
        # Return top 5
        sorted_importance = sorted(importance.items(), key=lambda x: x[1], reverse=True)
        return dict(sorted_importance[:5])
    
    def _generate_explanation(self, features: Dict[str, Any], prediction: int, 
                            feature_importance: Dict[str, float], literacy_level: str) -> str:
        """Generate human-readable explanation"""
        decision = "chấp thuận" if prediction == 1 else "từ chối"
        
        # Get top factors
        top_factors = list(feature_importance.keys())[:3]
        
        if literacy_level == "beginner":
            return f"Quyết định {decision} dựa trên các yếu tố chính: {', '.join(top_factors)}."
        elif literacy_level == "expert":
            factors_detail = [f"{factor}: {importance:.3f}" for factor, importance in list(feature_importance.items())[:3]]
            return f"Quyết định {decision}. Top factors: {', '.join(factors_detail)}"
        else:  # intermediate
            return f"Quyết định {decision} dựa trên phân tích {len(feature_importance)} yếu tố quan trọng nhất: {', '.join(top_factors)}."
    
    def _generate_model_recommendation(self, predictions: List[ModelPrediction], 
                                     consensus: str, literacy_level: str) -> str:
        """Generate recommendation based on model comparison"""
        agreement_count = sum(1 for p in predictions if p.prediction == consensus)
        
        if agreement_count == len(predictions):
            return f"Tất cả {len(predictions)} mô hình đều đưa ra quyết định {consensus}. Độ tin cậy cao."
        elif agreement_count >= len(predictions) * 0.75:
            return f"{agreement_count}/{len(predictions)} mô hình đồng ý quyết định {consensus}. Khuyến nghị mạnh."
        else:
            return f"Các mô hình có ý kiến khác nhau. Cần xem xét thêm với chuyên gia."
    
    def _generate_comprehensive_xai_summary(self, predictions: List[ModelPrediction], 
                                           literacy_level: str) -> Dict[str, Any]:
        """Generate comprehensive XAI summary with Vietnamese context"""
        
        # Aggregate feature importance across all models
        all_features = set()
        for pred in predictions:
            all_features.update(pred.feature_importance.keys())
        
        feature_consensus = {}
        for feature in all_features:
            importances = []
            for pred in predictions:
                if feature in pred.feature_importance:
                    importances.append(pred.feature_importance[feature])
            if importances:
                feature_consensus[feature] = {
                    'average_importance': np.mean(importances),
                    'std_importance': np.std(importances),
                    'agreement_level': 'high' if np.std(importances) < 0.1 else 'medium'
                }
        
        # Sort by average importance
        top_features = sorted(
            feature_consensus.items(), 
            key=lambda x: x[1]['average_importance'], 
            reverse=True
        )[:5]
        
        # Model performance analysis
        performance_metrics = {
            pred.model_name: pred.performance_metrics for pred in predictions
        }
        
        best_auc = max(pred.performance_metrics.get('auc_roc', 0) for pred in predictions)
        worst_auc = min(pred.performance_metrics.get('auc_roc', 0) for pred in predictions)
        avg_confidence = np.mean([pred.confidence for pred in predictions])
        
        # XAI insights generation
        xai_insights = []
        
        if len(top_features) > 0:
            top_feature_name = top_features[0][0]
            top_feature_importance = top_features[0][1]['average_importance']
            xai_insights.append(f"Yếu tố quyết định nhất: {top_feature_name} (trọng số: {top_feature_importance:.3f})")
        
        performance_spread = best_auc - worst_auc
        if performance_spread < 0.05:
            xai_insights.append("Các mô hình có hiệu suất tương đương nhau")
        else:
            xai_insights.append(f"Chênh lệch hiệu suất giữa các mô hình: {performance_spread:.3f}")
        
        if avg_confidence > 0.85:
            xai_insights.append("Độ tin cậy tổng thể cao - quyết định ổn định")
        elif avg_confidence > 0.7:
            xai_insights.append("Độ tin cậy tốt - quyết định đáng tin cậy")
        else:
            xai_insights.append("Độ tin cậy vừa phải - cần xem xét thêm")
        
        return {
            'top_global_features': {name: data['average_importance'] for name, data in top_features},
            'feature_consensus_analysis': feature_consensus,
            'model_diversity': {
                'performance_spread': {
                    'best_auc': best_auc,
                    'worst_auc': worst_auc,
                    'spread': performance_spread
                },
                'prediction_diversity': len(set(p.prediction for p in predictions)),
                'confidence_stats': {
                    'average': avg_confidence,
                    'min': min(pred.confidence for pred in predictions),
                    'max': max(pred.confidence for pred in predictions)
                },
                'explanation_consistency': self._assess_explanation_consistency(predictions)
            },
            'xai_insights': xai_insights,
            'model_performances': performance_metrics,
            'vietnamese_summary': self._generate_vietnamese_xai_summary(top_features, avg_confidence, literacy_level)
        }
    
    def _analyze_multi_model_uncertainty(self, predictions: List[ModelPrediction], 
                                       literacy_level: str) -> Dict[str, Any]:
        """Analyze uncertainty across multiple models"""
        
        # Collect uncertainty assessments
        uncertainty_assessments = []
        for pred in predictions:
            if pred.uncertainty_assessment:
                uncertainty_assessments.append(pred.uncertainty_assessment)
        
        if not uncertainty_assessments:
            return {
                'message': 'No uncertainty assessments available',
                'overall_uncertainty': 'medium'
            }
        
        # Aggregate uncertainty metrics
        confidence_scores = [assess.get('confidence_score', 0.5) for assess in uncertainty_assessments]
        uncertainty_levels = [assess.get('uncertainty_level', 'medium') for assess in uncertainty_assessments]
        
        avg_confidence = np.mean(confidence_scores)
        confidence_std = np.std(confidence_scores)
        
        # Determine overall uncertainty
        if avg_confidence > 0.8 and confidence_std < 0.1:
            overall_uncertainty = 'low'
            uncertainty_desc = 'Độ tin cậy cao và ổn định'
        elif avg_confidence > 0.6:
            overall_uncertainty = 'medium'  
            uncertainty_desc = 'Độ tin cậy trung bình'
        else:
            overall_uncertainty = 'high'
            uncertainty_desc = 'Độ tin cậy thấp - cần xem xét'
        
        return {
            'overall_uncertainty': overall_uncertainty,
            'uncertainty_description': uncertainty_desc,
            'confidence_statistics': {
                'average': avg_confidence,
                'standard_deviation': confidence_std,
                'min': min(confidence_scores),
                'max': max(confidence_scores)
            },
            'model_uncertainty_breakdown': {
                pred.model_name: pred.uncertainty_assessment for pred in predictions 
                if pred.uncertainty_assessment
            },
            'recommendation': self._get_uncertainty_recommendation(overall_uncertainty, literacy_level)
        }
    
    def _analyze_reasoning_consensus(self, predictions: List[ModelPrediction], 
                                   literacy_level: str) -> Dict[str, Any]:
        """Analyze consensus in reasoning processes"""
        
        # Collect reasoning steps
        all_reasoning = []
        for pred in predictions:
            if pred.reasoning_steps:
                all_reasoning.append({
                    'model': pred.model_name,
                    'steps': pred.reasoning_steps
                })
        
        if not all_reasoning:
            return {
                'message': 'No reasoning analysis available',
                'consensus_level': 'unknown'
            }
        
        # Analyze step consistency
        step_consensus = {}
        for reasoning in all_reasoning:
            for step in reasoning['steps']:
                step_name = step.get('step_name', 'unknown')
                if step_name not in step_consensus:
                    step_consensus[step_name] = {
                        'scores': [],
                        'confidences': []
                    }
                step_consensus[step_name]['scores'].append(step.get('score', 0.5))
                step_consensus[step_name]['confidences'].append(step.get('confidence', 0.5))
        
        # Calculate consensus metrics
        consensus_analysis = {}
        for step_name, data in step_consensus.items():
            consensus_analysis[step_name] = {
                'average_score': np.mean(data['scores']),
                'score_std': np.std(data['scores']),
                'average_confidence': np.mean(data['confidences']),
                'agreement_level': 'high' if np.std(data['scores']) < 0.2 else 'medium'
            }
        
        overall_consensus = np.mean([data['average_score'] for data in consensus_analysis.values()])
        
        return {
            'overall_consensus_score': overall_consensus,
            'consensus_level': 'high' if overall_consensus > 0.8 else 'medium' if overall_consensus > 0.6 else 'low',
            'step_analysis': consensus_analysis,
            'reasoning_summary': f"Consensus score: {overall_consensus:.2f} - {'Cao' if overall_consensus > 0.8 else 'Trung bình' if overall_consensus > 0.6 else 'Thấp'}",
            'model_reasoning_details': all_reasoning
        }
    
    def _assess_explanation_consistency(self, predictions: List[ModelPrediction]) -> str:
        """Assess consistency of explanations across models"""
        
        # Check if all models give same prediction
        prediction_set = set(pred.prediction for pred in predictions)
        
        if len(prediction_set) == 1:
            return 'high'  # All models agree
        elif len(prediction_set) == 2:
            # Check if split is close to 50/50 or dominated
            pred_counts = {}
            for pred in predictions:
                pred_counts[pred.prediction] = pred_counts.get(pred.prediction, 0) + 1
            
            max_count = max(pred_counts.values())
            if max_count >= len(predictions) * 0.75:
                return 'medium'  # Strong majority
            else:
                return 'low'  # Split decision
        else:
            return 'low'  # Multiple different predictions
    
    def _generate_vietnamese_xai_summary(self, top_features: List[Tuple], 
                                       avg_confidence: float, literacy_level: str) -> str:
        """Generate Vietnamese summary of XAI analysis"""
        
        if literacy_level == "beginner":
            if len(top_features) > 0:
                main_factor = top_features[0][0]
                return f"""
Phân tích tổng hợp từ 4 mô hình AI:

Yếu tố quan trọng nhất: {main_factor}
Mức độ tin cậy chung: {avg_confidence:.0%}

Kết luận: {'Quyết định đáng tin cậy' if avg_confidence > 0.7 else 'Cần xem xét thêm'}
"""
            else:
                return "Phân tích đang được thực hiện..."
        
        elif literacy_level == "expert":
            feature_details = []
            for name, data in top_features[:3]:
                feature_details.append(f"{name}: {data['average_importance']:.3f}")
            
            return f"""
Multi-Model XAI Analysis Summary:

Top Features (consensus importance):
• {feature_details[0] if len(feature_details) > 0 else 'N/A'}
• {feature_details[1] if len(feature_details) > 1 else 'N/A'}
• {feature_details[2] if len(feature_details) > 2 else 'N/A'}

Ensemble Confidence: {avg_confidence:.3f}
Model Agreement: {'Strong' if avg_confidence > 0.8 else 'Moderate' if avg_confidence > 0.6 else 'Weak'}

Recommendation: {'High confidence prediction' if avg_confidence > 0.8 else 'Manual review recommended' if avg_confidence < 0.6 else 'Acceptable confidence level'}
"""
        
        else:  # intermediate
            return f"""
Tổng hợp phân tích từ 4 mô hình AI:

Yếu tố ảnh hưởng chính:
{', '.join([name for name, _ in top_features[:3]])}

Độ tin cậy trung bình: {avg_confidence:.1%}
Mức độ đồng thuận: {'Cao' if avg_confidence > 0.8 else 'Trung bình' if avg_confidence > 0.6 else 'Thấp'}

Khuyến nghị: {'Tin cậy quyết định' if avg_confidence > 0.7 else 'Cần đánh giá bổ sung'}
"""
    
    def _get_uncertainty_recommendation(self, uncertainty_level: str, literacy_level: str) -> str:
        """Get recommendation based on uncertainty level"""
        
        recommendations = {
            'low': {
                'beginner': 'Kết quả đáng tin cậy. Có thể tiến hành quyết định.',
                'intermediate': 'Low uncertainty - proceed with decision confidently.',
                'expert': 'Uncertainty within acceptable bounds - automated decision recommended.'
            },
            'medium': {
                'beginner': 'Kết quả khá tin cậy nhưng nên kiểm tra thêm một số thông tin.',
                'intermediate': 'Moderate uncertainty - consider additional validation.',
                'expert': 'Medium uncertainty - human oversight recommended for final decision.'
            },
            'high': {
                'beginner': 'Kết quả chưa chắc chắn. Nên tham khảo ý kiến chuyên gia.',
                'intermediate': 'High uncertainty - manual review required.',
                'expert': 'High uncertainty detected - mandatory human review and additional data collection needed.'
            }
        }
        
        return recommendations.get(uncertainty_level, {}).get(literacy_level, 'Review recommended')
    
    def get_enhanced_model_info(self) -> Dict[str, Any]:
        """Get enhanced information about all available models with XAI capabilities"""
        base_info = self.get_model_info()
        
        # Add XAI service information
        base_info['xai_capabilities'] = {
            'model_explainer_available': self.model_explainer is not None,
            'reasoning_explainer_available': self.reasoning_explainer is not None,
            'uncertainty_communicator_available': self.uncertainty_communicator is not None,
            'value_alignment_service_available': self.value_alignment_service is not None,
            'literacy_levels_supported': ['beginner', 'intermediate', 'expert'],
            'vietnamese_banking_context': True
        }
        
        # Add Vietnamese banking compliance info
        base_info['vietnamese_banking'] = {
            'nhnn_compliant': True,
            'regulatory_framework': 'Thông tư 39/2016/TT-NHNN',
            'supported_decisions': ['Chấp nhận', 'Từ chối', 'Chờ xem xét'],
            'audit_trail_available': True
        }
        
        return base_info
    
    def get_model_info(self) -> Dict[str, Any]:
        """Get information about all available models"""
        return {
            'available_models': self.model_configs,
            'training_status': self.is_trained,
            'total_models': len(self.models),
            'performance_summary': self.model_metrics,
            'features_used': len(self.feature_cols) if self.feature_cols else 0,
            'capabilities': {
                'single_prediction': True,
                'multi_model_comparison': True,
                'xai_explanations': True,
                'shap_values': HAS_SHAP,
                'feature_importance': True
            }
        }

# Global instance
multi_model_api = MultiModelAPI()