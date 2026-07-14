"""
Enhanced ML Model Training with Advanced Techniques
- Hyperparameter tuning with Optuna
- Ensemble methods and model stacking
- Advanced feature engineering
- Comprehensive bias detection and fairness metrics
- Model explainability with SHAP
- Uncertainty quantification
"""

import numpy as np
import pandas as pd
import pickle
import warnings
from datetime import datetime
from pathlib import Path

# Core ML libraries
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.model_selection import (
    train_test_split, StratifiedKFold, cross_val_score, 
    GridSearchCV, RandomizedSearchCV
)
from sklearn.preprocessing import LabelEncoder, StandardScaler, RobustScaler
from sklearn.metrics import (
    classification_report, roc_auc_score, confusion_matrix,
    precision_recall_curve, roc_curve, brier_score_loss,
    calibration_curve, accuracy_score, f1_score
)
from sklearn.calibration import CalibratedClassifierCV
from sklearn.base import BaseEstimator, ClassifierMixin
from sklearn.utils.validation import check_X_y, check_array

# Advanced libraries (optional - will handle gracefully if not installed)
try:
    import optuna
    from optuna.samplers import TPESampler
    HAS_OPTUNA = True
except ImportError:
    HAS_OPTUNA = False
    print("Optuna not installed - using grid search instead")

try:
    import shap
    HAS_SHAP = True
except ImportError:
    HAS_SHAP = False
    print("SHAP not installed - skipping explainability analysis")

warnings.filterwarnings('ignore')

class EnhancedLoanModel:
    """Enhanced loan approval model with advanced ML techniques"""
    
    def __init__(self, use_ensemble=True, calibrate=True, random_state=42):
        self.use_ensemble = use_ensemble
        self.calibrate = calibrate
        self.random_state = random_state
        
        # Model components
        self.models = {}
        self.ensemble_model = None
        self.feature_cols = None
        self.encoders = {}
        self.scaler = None
        
        # Performance metrics
        self.metrics = {}
        self.fairness_metrics = {}
        self.feature_importance = {}
        
        # Explainability
        self.shap_explainer = None
        self.shap_values = None
        
    def _enhanced_feature_engineering(self, df):
        """Create advanced features from raw data"""
        df_enhanced = df.copy()
        
        # Interaction features
        df_enhanced['amount_duration_ratio'] = df_enhanced['credit_amount'] / df_enhanced['duration']
        df_enhanced['amount_per_month'] = df_enhanced['credit_amount'] / (df_enhanced['duration'] + 1)
        
        # Age groups
        df_enhanced['age_group'] = pd.cut(df_enhanced['age'], 
                                        bins=[0, 25, 35, 50, 100], 
                                        labels=['young', 'adult', 'middle', 'senior'])
        
        # Credit amount categories
        df_enhanced['amount_category'] = pd.cut(df_enhanced['credit_amount'],
                                              bins=[0, 2000, 5000, 10000, float('inf')],
                                              labels=['low', 'medium', 'high', 'very_high'])
        
        # Duration categories
        df_enhanced['duration_category'] = pd.cut(df_enhanced['duration'],
                                                bins=[0, 12, 24, 36, float('inf')],
                                                labels=['short', 'medium', 'long', 'very_long'])
        
        # Risk indicators
        df_enhanced['high_amount_long_duration'] = (
            (df_enhanced['credit_amount'] > df_enhanced['credit_amount'].quantile(0.75)) & 
            (df_enhanced['duration'] > df_enhanced['duration'].quantile(0.75))
        ).astype(int)
        
        df_enhanced['young_high_amount'] = (
            (df_enhanced['age'] < 25) & 
            (df_enhanced['credit_amount'] > df_enhanced['credit_amount'].median())
        ).astype(int)
        
        return df_enhanced
    
    def _prepare_data(self, df):
        """Prepare data with encoding and feature engineering"""
        df_processed = self._enhanced_feature_engineering(df)
        
        # Identify categorical columns (including new ones)
        categorical_cols = ['checking_status', 'credit_history', 'purpose', 'savings_status',
                          'employment', 'personal_status', 'other_debtors', 'property',
                          'other_installment_plans', 'housing', 'job', 'telephone', 
                          'foreign_worker', 'age_group', 'amount_category', 'duration_category']
        
        # Encode categorical variables
        for col in categorical_cols:
            if col in df_processed.columns:
                if col not in self.encoders:
                    self.encoders[col] = LabelEncoder()
                    df_processed[col] = self.encoders[col].fit_transform(df_processed[col].astype(str))
                else:
                    df_processed[col] = self.encoders[col].transform(df_processed[col].astype(str))
        
        # Prepare target variable
        if 'class' in df_processed.columns:
            df_processed['class'] = (df_processed['class'] == 'good').astype(int)
        
        return df_processed
    
    def _optimize_hyperparameters(self, X_train, y_train):
        """Optimize hyperparameters using Optuna or Grid Search"""
        
        if HAS_OPTUNA:
            return self._optuna_optimization(X_train, y_train)
        else:
            return self._grid_search_optimization(X_train, y_train)
    
    def _optuna_optimization(self, X_train, y_train):
        """Use Optuna for advanced hyperparameter optimization"""
        
        def objective(trial):
            # Random Forest parameters
            n_estimators = trial.suggest_int('n_estimators', 100, 500)
            max_depth = trial.suggest_int('max_depth', 5, 30)
            min_samples_split = trial.suggest_int('min_samples_split', 2, 20)
            min_samples_leaf = trial.suggest_int('min_samples_leaf', 1, 10)
            max_features = trial.suggest_categorical('max_features', ['sqrt', 'log2', None])
            
            model = RandomForestClassifier(
                n_estimators=n_estimators,
                max_depth=max_depth,
                min_samples_split=min_samples_split,
                min_samples_leaf=min_samples_leaf,
                max_features=max_features,
                random_state=self.random_state,
                n_jobs=-1
            )
            
            # Cross-validation score
            cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring='roc_auc')
            return cv_scores.mean()
        
        study = optuna.create_study(
            direction='maximize',
            sampler=TPESampler(seed=self.random_state)
        )
        study.optimize(objective, n_trials=50)
        
        return study.best_params
    
    def _grid_search_optimization(self, X_train, y_train):
        """Fallback to Grid Search if Optuna not available"""
        
        param_grid = {
            'n_estimators': [100, 200, 300],
            'max_depth': [10, 15, 20, 25],
            'min_samples_split': [2, 5, 10],
            'min_samples_leaf': [1, 2, 4]
        }
        
        rf = RandomForestClassifier(random_state=self.random_state, n_jobs=-1)
        grid_search = GridSearchCV(rf, param_grid, cv=5, scoring='roc_auc', n_jobs=-1)
        grid_search.fit(X_train, y_train)
        
        return grid_search.best_params_
    
    def _train_base_models(self, X_train, y_train, best_params):
        """Train multiple base models for ensemble"""
        
        models = {}
        
        # Optimized Random Forest
        models['rf'] = RandomForestClassifier(**best_params, random_state=self.random_state, n_jobs=-1)
        
        # Gradient Boosting
        models['gb'] = GradientBoostingClassifier(
            n_estimators=200, max_depth=6, learning_rate=0.1,
            random_state=self.random_state
        )
        
        # Logistic Regression with scaling
        if self.scaler is None:
            self.scaler = RobustScaler()
            X_train_scaled = self.scaler.fit_transform(X_train)
        else:
            X_train_scaled = self.scaler.transform(X_train)
            
        models['lr'] = LogisticRegression(
            random_state=self.random_state, max_iter=1000, C=0.1
        )
        
        # Train all models
        for name, model in models.items():
            if name == 'lr':
                model.fit(X_train_scaled, y_train)
            else:
                model.fit(X_train, y_train)
        
        return models
    
    def _create_ensemble(self, models, X_train, y_train):
        """Create ensemble model with stacking"""
        
        class StackingEnsemble(BaseEstimator, ClassifierMixin):
            def __init__(self, base_models, meta_model, scaler=None):
                self.base_models = base_models
                self.meta_model = meta_model
                self.scaler = scaler
                
            def fit(self, X, y):
                # Train base models and collect predictions
                base_preds = []
                for name, model in self.base_models.items():
                    if name == 'lr' and self.scaler is not None:
                        X_scaled = self.scaler.transform(X)
                        model.fit(X_scaled, y)
                        preds = model.predict_proba(X_scaled)[:, 1]
                    else:
                        model.fit(X, y)
                        preds = model.predict_proba(X)[:, 1]
                    base_preds.append(preds)
                
                # Train meta model on base predictions
                meta_features = np.column_stack(base_preds)
                self.meta_model.fit(meta_features, y)
                return self
            
            def predict_proba(self, X):
                # Get base model predictions
                base_preds = []
                for name, model in self.base_models.items():
                    if name == 'lr' and self.scaler is not None:
                        X_scaled = self.scaler.transform(X)
                        preds = model.predict_proba(X_scaled)[:, 1]
                    else:
                        preds = model.predict_proba(X)[:, 1]
                    base_preds.append(preds)
                
                # Meta model prediction
                meta_features = np.column_stack(base_preds)
                return self.meta_model.predict_proba(meta_features)
            
            def predict(self, X):
                return (self.predict_proba(X)[:, 1] > 0.5).astype(int)
        
        # Meta model (simple logistic regression)
        meta_model = LogisticRegression(random_state=self.random_state)
        
        ensemble = StackingEnsemble(models, meta_model, self.scaler)
        ensemble.fit(X_train, y_train)
        
        return ensemble
    
    def _calculate_fairness_metrics(self, X_test, y_test, y_pred, y_proba):
        """Calculate comprehensive fairness metrics"""
        
        # Reconstruct original data for sensitive attributes
        df_test = pd.DataFrame(X_test, columns=self.feature_cols)
        
        fairness_results = {}
        
        # Gender analysis (from personal_status)
        if 'personal_status' in self.encoders:
            try:
                # Decode personal status
                personal_status_decoded = self.encoders['personal_status'].inverse_transform(
                    df_test['personal_status'].astype(int)
                )
                
                # Create gender groups
                is_female = pd.Series(personal_status_decoded).str.contains('female', case=False, na=False)
                
                # Calculate metrics by gender
                female_mask = is_female.values
                male_mask = ~female_mask
                
                if female_mask.sum() > 0 and male_mask.sum() > 0:
                    # Demographic parity
                    female_approval_rate = y_pred[female_mask].mean()
                    male_approval_rate = y_pred[male_mask].mean()
                    demographic_parity = min(female_approval_rate, male_approval_rate) / max(female_approval_rate, male_approval_rate)
                    
                    # Equalized odds
                    female_tpr = y_pred[female_mask & (y_test == 1)].mean() if (female_mask & (y_test == 1)).sum() > 0 else 0
                    male_tpr = y_pred[male_mask & (y_test == 1)].mean() if (male_mask & (y_test == 1)).sum() > 0 else 0
                    
                    female_fpr = y_pred[female_mask & (y_test == 0)].mean() if (female_mask & (y_test == 0)).sum() > 0 else 0
                    male_fpr = y_pred[male_mask & (y_test == 0)].mean() if (male_mask & (y_test == 0)).sum() > 0 else 0
                    
                    fairness_results['gender'] = {
                        'demographic_parity': demographic_parity,
                        'female_approval_rate': female_approval_rate,
                        'male_approval_rate': male_approval_rate,
                        'female_tpr': female_tpr,
                        'male_tpr': male_tpr,
                        'female_fpr': female_fpr,
                        'male_fpr': male_fpr
                    }
            except Exception as e:
                print(f"Could not analyze gender fairness: {e}")
        
        # Age group analysis
        age_quartiles = np.quantile(df_test['age'], [0.25, 0.5, 0.75])
        age_groups = pd.cut(df_test['age'], 
                           bins=[0, age_quartiles[0], age_quartiles[1], age_quartiles[2], 100],
                           labels=['young', 'young_adult', 'middle_age', 'older'])
        
        age_fairness = {}
        for group in age_groups.cat.categories:
            mask = (age_groups == group).values
            if mask.sum() > 0:
                age_fairness[group] = {
                    'approval_rate': y_pred[mask].mean(),
                    'count': mask.sum(),
                    'avg_score': y_proba[mask].mean()
                }
        
        fairness_results['age_groups'] = age_fairness
        
        return fairness_results
    
    def _calculate_model_uncertainty(self, X_test, y_proba):
        """Calculate uncertainty metrics"""
        
        uncertainty_metrics = {}
        
        # Prediction entropy (uncertainty)
        entropy = -np.sum(y_proba * np.log(y_proba + 1e-10), axis=1) if len(y_proba.shape) > 1 else \
                 -(y_proba * np.log(y_proba + 1e-10) + (1-y_proba) * np.log(1-y_proba + 1e-10))
        
        uncertainty_metrics['mean_entropy'] = entropy.mean()
        uncertainty_metrics['std_entropy'] = entropy.std()
        
        # Confidence (max probability)
        if len(y_proba.shape) > 1:
            confidence = np.max(y_proba, axis=1)
        else:
            confidence = np.maximum(y_proba, 1 - y_proba)
        
        uncertainty_metrics['mean_confidence'] = confidence.mean()
        uncertainty_metrics['low_confidence_ratio'] = (confidence < 0.7).mean()
        
        return uncertainty_metrics
    
    def _setup_explainability(self, X_train):
        """Setup SHAP explainer if available"""
        
        if not HAS_SHAP:
            return None
            
        try:
            # Use the best single model for SHAP (Random Forest)
            if self.use_ensemble and 'rf' in self.models:
                self.shap_explainer = shap.TreeExplainer(self.models['rf'])
                self.shap_values = self.shap_explainer.shap_values(X_train[:100])  # Sample for speed
            return True
        except Exception as e:
            print(f"Could not setup SHAP explainer: {e}")
            return None
    
    def train(self, data_path='data/german_credit.csv'):
        """Main training pipeline"""
        
        print("🚀 Starting Enhanced Model Training...")
        print("=" * 60)
        
        # Load and prepare data
        print("📊 Loading and preprocessing data...")
        df = pd.read_csv(data_path)
        df_processed = self._prepare_data(df)
        
        # Prepare features and target
        self.feature_cols = [c for c in df_processed.columns if c != 'class']
        X = df_processed[self.feature_cols]
        y = df_processed['class']
        
        print(f"   Features: {len(self.feature_cols)}")
        print(f"   Samples: {len(X)}")
        print(f"   Positive class ratio: {y.mean():.3f}")
        
        # Train/test split
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, stratify=y, random_state=self.random_state
        )
        
        # Hyperparameter optimization
        print("\n🔧 Optimizing hyperparameters...")
        best_params = self._optimize_hyperparameters(X_train, y_train)
        print(f"   Best parameters: {best_params}")
        
        # Train base models
        print("\n🤖 Training base models...")
        self.models = self._train_base_models(X_train, y_train, best_params)
        print(f"   Trained {len(self.models)} base models")
        
        # Create ensemble
        if self.use_ensemble:
            print("\n🎯 Creating ensemble model...")
            self.ensemble_model = self._create_ensemble(self.models, X_train, y_train)
            final_model = self.ensemble_model
        else:
            final_model = self.models['rf']
        
        # Model calibration
        if self.calibrate:
            print("\n⚖️ Calibrating model...")
            final_model = CalibratedClassifierCV(final_model, method='isotonic', cv=3)
            final_model.fit(X_train, y_train)
        
        # Evaluation
        print("\n📈 Evaluating model performance...")
        y_pred = final_model.predict(X_test)
        y_proba = final_model.predict_proba(X_test)
        
        if len(y_proba.shape) > 1:
            y_proba_pos = y_proba[:, 1]
        else:
            y_proba_pos = y_proba
        
        # Performance metrics
        self.metrics = {
            'accuracy': accuracy_score(y_test, y_pred),
            'auc_roc': roc_auc_score(y_test, y_proba_pos),
            'f1_score': f1_score(y_test, y_pred),
            'brier_score': brier_score_loss(y_test, y_proba_pos),
            'n_train': len(X_train),
            'n_test': len(X_test)
        }
        
        # Cross-validation
        cv_scores = cross_val_score(self.models['rf'], X, y, cv=5, scoring='roc_auc')
        self.metrics['cv_auc_mean'] = cv_scores.mean()
        self.metrics['cv_auc_std'] = cv_scores.std()
        
        # Feature importance
        if hasattr(self.models['rf'], 'feature_importances_'):
            importance_data = list(zip(self.feature_cols, self.models['rf'].feature_importances_))
            importance_data.sort(key=lambda x: x[1], reverse=True)
            self.feature_importance = {name: float(importance) for name, importance in importance_data[:10]}
        
        # Fairness analysis
        print("\n⚖️ Analyzing fairness metrics...")
        self.fairness_metrics = self._calculate_fairness_metrics(X_test, y_test, y_pred, y_proba_pos)
        
        # Uncertainty analysis
        print("\n🎯 Analyzing prediction uncertainty...")
        uncertainty_metrics = self._calculate_model_uncertainty(X_test, y_proba)
        self.metrics.update(uncertainty_metrics)
        
        # Setup explainability
        print("\n🔍 Setting up model explainability...")
        self._setup_explainability(X_train)
        
        # Store final model
        self.final_model = final_model
        
        self._print_results()
        
        return self
    
    def _print_results(self):
        """Print comprehensive training results"""
        
        print("\n" + "=" * 60)
        print("🎉 TRAINING COMPLETED - RESULTS SUMMARY")
        print("=" * 60)
        
        # Performance metrics
        print(f"\n📊 Performance Metrics:")
        print(f"   Accuracy:        {self.metrics['accuracy']:.3f}")
        print(f"   AUC-ROC:         {self.metrics['auc_roc']:.3f}")
        print(f"   F1 Score:        {self.metrics['f1_score']:.3f}")
        print(f"   Brier Score:     {self.metrics['brier_score']:.3f}")
        print(f"   CV AUC:          {self.metrics['cv_auc_mean']:.3f} ± {self.metrics['cv_auc_std']:.3f}")
        
        # Uncertainty metrics
        print(f"\n🎯 Uncertainty Analysis:")
        print(f"   Mean Confidence: {self.metrics['mean_confidence']:.3f}")
        print(f"   Low Confidence:  {self.metrics['low_confidence_ratio']:.3f}")
        print(f"   Mean Entropy:    {self.metrics['mean_entropy']:.3f}")
        
        # Feature importance
        print(f"\n🔍 Top 5 Feature Importance:")
        for i, (feature, importance) in enumerate(list(self.feature_importance.items())[:5]):
            print(f"   {i+1}. {feature:<20} {importance:.4f}")
        
        # Fairness summary
        if 'gender' in self.fairness_metrics:
            gender_metrics = self.fairness_metrics['gender']
            print(f"\n⚖️ Fairness Analysis (Gender):")
            print(f"   Demographic Parity: {gender_metrics['demographic_parity']:.3f}")
            print(f"   Female Approval:    {gender_metrics['female_approval_rate']:.3f}")
            print(f"   Male Approval:      {gender_metrics['male_approval_rate']:.3f}")
        
        if 'age_groups' in self.fairness_metrics:
            print(f"\n👥 Age Group Analysis:")
            for group, metrics in self.fairness_metrics['age_groups'].items():
                print(f"   {group:<12}: {metrics['approval_rate']:.3f} (n={metrics['count']})")
    
    def save_model(self, path='model/enhanced_loan_model.pkl'):
        """Save the enhanced model"""
        
        model_data = {
            'final_model': self.final_model,
            'base_models': self.models,
            'feature_cols': self.feature_cols,
            'encoders': self.encoders,
            'scaler': self.scaler,
            'metrics': self.metrics,
            'fairness_metrics': self.fairness_metrics,
            'feature_importance': self.feature_importance,
            'training_timestamp': datetime.now().isoformat(),
            'model_config': {
                'use_ensemble': self.use_ensemble,
                'calibrate': self.calibrate,
                'random_state': self.random_state
            }
        }
        
        # Add SHAP data if available
        if hasattr(self, 'shap_explainer') and self.shap_explainer is not None:
            model_data['shap_explainer'] = self.shap_explainer
        
        Path(path).parent.mkdir(exist_ok=True)
        
        with open(path, 'wb') as f:
            pickle.dump(model_data, f)
        
        print(f"\n💾 Enhanced model saved to: {path}")
        print(f"   Model size: {Path(path).stat().st_size / 1024:.1f} KB")


def main():
    """Main training function"""
    
    # Create and train enhanced model
    enhanced_model = EnhancedLoanModel(
        use_ensemble=True,
        calibrate=True,
        random_state=42
    )
    
    # Train the model
    enhanced_model.train('data/german_credit.csv')
    
    # Save the model
    enhanced_model.save_model('model/enhanced_loan_model.pkl')
    
    print("\n✨ Enhanced model training complete!")
    print("   Use 'python model/enhanced_train.py' to retrain")
    print("   Model ready for deployment and testing")


if __name__ == "__main__":
    main()