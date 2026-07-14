"""
Multi-Model AI System for Loan Approval
Creates 4 different AI models for benchmark comparison and XAI analysis:
1. Random Forest (Tree-based, highly interpretable)
2. XGBoost (Gradient boosting, state-of-the-art performance)
3. Neural Network (Deep learning, complex patterns)
4. Logistic Regression (Linear, baseline interpretable)
"""

import numpy as np
import pandas as pd
import pickle
import warnings
from datetime import datetime
from pathlib import Path
import json

# Core ML libraries
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import LabelEncoder, StandardScaler, MinMaxScaler
from sklearn.metrics import (
    classification_report, roc_auc_score, confusion_matrix,
    accuracy_score, f1_score, precision_score, recall_score,
    precision_recall_curve, roc_curve, brier_score_loss
)
from sklearn.calibration import CalibratedClassifierCV

# XGBoost
try:
    import xgboost as xgb
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False
    print("XGBoost not installed - using GradientBoostingClassifier instead")
    from sklearn.ensemble import GradientBoostingClassifier

# SHAP for explainability
try:
    import shap
    HAS_SHAP = True
except ImportError:
    HAS_SHAP = False
    print("SHAP not installed - limited explainability features")

warnings.filterwarnings('ignore')

class MultiModelSystem:
    """Multi-model system with 4 different AI approaches"""
    
    def __init__(self, random_state=42):
        self.random_state = random_state
        self.models = {}
        self.scalers = {}
        self.metrics = {}
        self.explainers = {}
        
        # Data preparation
        self.feature_cols = None
        self.encoders = {}
        self.X_train = None
        self.X_test = None
        self.y_train = None
        self.y_test = None
        
    def prepare_data(self, data_path='data/german_credit.csv'):
        """Load and prepare data for all models"""
        print("📊 Loading and preparing data...")
        
        df = pd.read_csv(data_path)
        
        # Categorical columns
        categorical_cols = [
            'checking_status', 'credit_history', 'purpose', 'savings_status',
            'employment', 'personal_status', 'other_debtors', 'property',
            'other_installment_plans', 'housing', 'job', 'telephone', 'foreign_worker'
        ]
        
        # Encode categorical variables
        for col in categorical_cols:
            enc = LabelEncoder()
            df[col] = enc.fit_transform(df[col].astype(str))
            self.encoders[col] = enc
        
        # Target variable
        df['class'] = (df['class'] == 'good').astype(int)
        
        # Features and target
        self.feature_cols = [c for c in df.columns if c != 'class']
        X = df[self.feature_cols]
        y = df['class']
        
        # Train/test split
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            X, y, test_size=0.2, stratify=y, random_state=self.random_state
        )
        
        print(f"   Features: {len(self.feature_cols)}")
        print(f"   Training samples: {len(self.X_train)}")
        print(f"   Test samples: {len(self.X_test)}")
        print(f"   Positive class ratio: {y.mean():.3f}")
        
        return self
    
    def train_random_forest(self):
        """Train Random Forest Model"""
        print("\n🌲 Training Random Forest Model...")
        
        model = RandomForestClassifier(
            n_estimators=300,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            max_features='sqrt',
            random_state=self.random_state,
            n_jobs=-1,
            class_weight='balanced'
        )
        
        model.fit(self.X_train, self.y_train)
        self.models['random_forest'] = model
        
        # Feature importance
        feature_importance = dict(zip(self.feature_cols, model.feature_importances_))
        
        # Setup SHAP explainer
        if HAS_SHAP:
            try:
                explainer = shap.TreeExplainer(model)
                # Sample for speed
                sample_size = min(100, len(self.X_train))
                sample_idx = np.random.choice(len(self.X_train), sample_size, replace=False)
                shap_values = explainer.shap_values(self.X_train.iloc[sample_idx])
                
                self.explainers['random_forest'] = {
                    'explainer': explainer,
                    'sample_shap_values': shap_values,
                    'sample_data': self.X_train.iloc[sample_idx],
                    'feature_importance': feature_importance
                }
            except Exception as e:
                print(f"   SHAP setup failed: {e}")
        
        print("   ✅ Random Forest trained successfully")
        return self
    
    def train_xgboost(self):
        """Train XGBoost Model"""
        print("\n🚀 Training XGBoost Model...")
        
        if HAS_XGBOOST:
            model = xgb.XGBClassifier(
                n_estimators=200,
                max_depth=6,
                learning_rate=0.1,
                subsample=0.8,
                colsample_bytree=0.8,
                random_state=self.random_state,
                eval_metric='logloss',
                use_label_encoder=False
            )
        else:
            # Fallback to Gradient Boosting
            model = GradientBoostingClassifier(
                n_estimators=200,
                max_depth=6,
                learning_rate=0.1,
                subsample=0.8,
                random_state=self.random_state
            )
        
        model.fit(self.X_train, self.y_train)
        self.models['xgboost'] = model
        
        # Feature importance
        if hasattr(model, 'feature_importances_'):
            feature_importance = dict(zip(self.feature_cols, model.feature_importances_))
        else:
            feature_importance = {}
        
        # Setup SHAP explainer
        if HAS_SHAP:
            try:
                explainer = shap.TreeExplainer(model)
                sample_size = min(100, len(self.X_train))
                sample_idx = np.random.choice(len(self.X_train), sample_size, replace=False)
                shap_values = explainer.shap_values(self.X_train.iloc[sample_idx])
                
                self.explainers['xgboost'] = {
                    'explainer': explainer,
                    'sample_shap_values': shap_values,
                    'sample_data': self.X_train.iloc[sample_idx],
                    'feature_importance': feature_importance
                }
            except Exception as e:
                print(f"   SHAP setup failed: {e}")
        
        model_name = "XGBoost" if HAS_XGBOOST else "Gradient Boosting"
        print(f"   ✅ {model_name} trained successfully")
        return self
    
    def train_neural_network(self):
        """Train Neural Network Model"""
        print("\n🧠 Training Neural Network Model...")
        
        # Scale features for neural network
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(self.X_train)
        self.scalers['neural_network'] = scaler
        
        model = MLPClassifier(
            hidden_layer_sizes=(100, 50, 25),
            activation='relu',
            solver='adam',
            alpha=0.001,
            batch_size='auto',
            learning_rate='adaptive',
            learning_rate_init=0.001,
            max_iter=500,
            random_state=self.random_state,
            early_stopping=True,
            validation_fraction=0.1
        )
        
        model.fit(X_train_scaled, self.y_train)
        self.models['neural_network'] = model
        
        # Neural networks don't have native feature importance
        # We can use permutation importance or SHAP
        feature_importance = {}
        
        # Setup SHAP explainer (more complex for NN)
        if HAS_SHAP:
            try:
                # Use background data for SHAP
                background_size = min(50, len(self.X_train))
                background = shap.sample(X_train_scaled, background_size)
                explainer = shap.KernelExplainer(model.predict_proba, background)
                
                # Small sample for explanation
                sample_size = min(20, len(self.X_train))
                sample_idx = np.random.choice(len(self.X_train), sample_size, replace=False)
                sample_data = X_train_scaled[sample_idx]
                
                # This might take a while
                shap_values = explainer.shap_values(sample_data, nsamples=50)
                
                self.explainers['neural_network'] = {
                    'explainer': explainer,
                    'sample_shap_values': shap_values,
                    'sample_data': sample_data,
                    'feature_importance': feature_importance,
                    'scaler': scaler
                }
            except Exception as e:
                print(f"   SHAP setup failed: {e}")
        
        print("   ✅ Neural Network trained successfully")
        return self
    
    def train_logistic_regression(self):
        """Train Logistic Regression Model"""
        print("\n📈 Training Logistic Regression Model...")
        
        # Scale features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(self.X_train)
        self.scalers['logistic_regression'] = scaler
        
        model = LogisticRegression(
            random_state=self.random_state,
            max_iter=1000,
            C=1.0,
            class_weight='balanced',
            solver='liblinear'  # Good for small datasets
        )
        
        model.fit(X_train_scaled, self.y_train)
        self.models['logistic_regression'] = model
        
        # Feature importance from coefficients
        feature_importance = dict(zip(self.feature_cols, np.abs(model.coef_[0])))
        
        # Setup SHAP explainer
        if HAS_SHAP:
            try:
                explainer = shap.LinearExplainer(model, X_train_scaled)
                sample_size = min(100, len(self.X_train))
                sample_idx = np.random.choice(len(self.X_train), sample_size, replace=False)
                sample_data = X_train_scaled[sample_idx]
                shap_values = explainer.shap_values(sample_data)
                
                self.explainers['logistic_regression'] = {
                    'explainer': explainer,
                    'sample_shap_values': shap_values,
                    'sample_data': sample_data,
                    'feature_importance': feature_importance,
                    'scaler': scaler
                }
            except Exception as e:
                print(f"   SHAP setup failed: {e}")
        
        print("   ✅ Logistic Regression trained successfully")
        return self
    
    def evaluate_models(self):
        """Evaluate all models and compare performance"""
        print("\n📈 Evaluating Model Performance...")
        print("=" * 70)
        
        results = {}
        
        for model_name, model in self.models.items():
            print(f"\n🔍 Evaluating {model_name.replace('_', ' ').title()}...")
            
            # Prepare test data
            if model_name in self.scalers:
                X_test_processed = self.scalers[model_name].transform(self.X_test)
            else:
                X_test_processed = self.X_test
            
            # Predictions
            y_pred = model.predict(X_test_processed)
            y_proba = model.predict_proba(X_test_processed)[:, 1]
            
            # Calculate metrics
            metrics = {
                'accuracy': accuracy_score(self.y_test, y_pred),
                'precision': precision_score(self.y_test, y_pred),
                'recall': recall_score(self.y_test, y_pred),
                'f1_score': f1_score(self.y_test, y_pred),
                'auc_roc': roc_auc_score(self.y_test, y_proba),
                'brier_score': brier_score_loss(self.y_test, y_proba)
            }
            
            # Cross-validation
            if model_name in self.scalers:
                # For scaled models, we need to handle CV differently
                cv_scores = []
                skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=self.random_state)
                for train_idx, val_idx in skf.split(self.X_train, self.y_train):
                    X_cv_train = self.scalers[model_name].fit_transform(self.X_train.iloc[train_idx])
                    X_cv_val = self.scalers[model_name].transform(self.X_train.iloc[val_idx])
                    
                    model.fit(X_cv_train, self.y_train.iloc[train_idx])
                    y_cv_proba = model.predict_proba(X_cv_val)[:, 1]
                    cv_scores.append(roc_auc_score(self.y_train.iloc[val_idx], y_cv_proba))
                
                # Re-fit on full training data
                X_train_scaled = self.scalers[model_name].fit_transform(self.X_train)
                model.fit(X_train_scaled, self.y_train)
            else:
                cv_scores = cross_val_score(model, self.X_train, self.y_train, cv=5, scoring='roc_auc')
            
            metrics['cv_auc_mean'] = np.mean(cv_scores)
            metrics['cv_auc_std'] = np.std(cv_scores)
            
            # Store results
            results[model_name] = metrics
            self.metrics[model_name] = metrics
            
            # Print results
            print(f"   Accuracy:    {metrics['accuracy']:.3f}")
            print(f"   Precision:   {metrics['precision']:.3f}")
            print(f"   Recall:      {metrics['recall']:.3f}")
            print(f"   F1-Score:    {metrics['f1_score']:.3f}")
            print(f"   AUC-ROC:     {metrics['auc_roc']:.3f}")
            print(f"   Brier Score: {metrics['brier_score']:.3f}")
            print(f"   CV AUC:      {metrics['cv_auc_mean']:.3f} ± {metrics['cv_auc_std']:.3f}")
        
        # Summary comparison
        self._print_model_comparison(results)
        
        return results
    
    def _print_model_comparison(self, results):
        """Print comparative analysis of all models"""
        print("\n" + "=" * 70)
        print("🏆 MODEL COMPARISON SUMMARY")
        print("=" * 70)
        
        # Create comparison table
        metrics_to_compare = ['accuracy', 'auc_roc', 'f1_score', 'cv_auc_mean']
        
        print(f"{'Model':<20} {'Accuracy':<10} {'AUC-ROC':<10} {'F1-Score':<10} {'CV-AUC':<10}")
        print("-" * 70)
        
        for model_name, metrics in results.items():
            display_name = model_name.replace('_', ' ').title()[:19]
            print(f"{display_name:<20} "
                  f"{metrics['accuracy']:.3f}     "
                  f"{metrics['auc_roc']:.3f}     "
                  f"{metrics['f1_score']:.3f}     "
                  f"{metrics['cv_auc_mean']:.3f}")
        
        # Best model for each metric
        print(f"\n🥇 Best Models by Metric:")
        for metric in metrics_to_compare:
            best_model = max(results.keys(), key=lambda k: results[k][metric])
            best_score = results[best_model][metric]
            print(f"   {metric.replace('_', ' ').title():<15}: {best_model.replace('_', ' ').title()} ({best_score:.3f})")
        
        # Overall ranking (by AUC-ROC)
        ranked_models = sorted(results.keys(), key=lambda k: results[k]['auc_roc'], reverse=True)
        print(f"\n🏆 Overall Ranking (by AUC-ROC):")
        for i, model_name in enumerate(ranked_models, 1):
            auc_score = results[model_name]['auc_roc']
            print(f"   {i}. {model_name.replace('_', ' ').title()}: {auc_score:.3f}")
    
    def train_all_models(self):
        """Train all 4 models"""
        print("🚀 Starting Multi-Model Training Pipeline...")
        print("=" * 70)
        
        # Prepare data
        self.prepare_data()
        
        # Train each model
        self.train_random_forest()
        self.train_xgboost()
        self.train_neural_network()
        self.train_logistic_regression()
        
        # Evaluate and compare
        results = self.evaluate_models()
        
        print(f"\n✨ Multi-Model Training Complete!")
        print(f"   {len(self.models)} models trained and evaluated")
        print(f"   Ready for XAI and HCXAI analysis")
        
        return results
    
    def save_models(self, base_path='model/'):
        """Save all trained models"""
        print(f"\n💾 Saving models to {base_path}...")
        
        Path(base_path).mkdir(exist_ok=True)
        
        # Save individual models
        for model_name, model in self.models.items():
            model_data = {
                'model': model,
                'scaler': self.scalers.get(model_name),
                'metrics': self.metrics[model_name],
                'explainer_data': self.explainers.get(model_name),
                'feature_cols': self.feature_cols,
                'encoders': self.encoders,
                'training_timestamp': datetime.now().isoformat(),
                'model_type': model_name
            }
            
            model_path = Path(base_path) / f"{model_name}_model.pkl"
            with open(model_path, 'wb') as f:
                pickle.dump(model_data, f)
            
            print(f"   ✅ {model_name} saved to {model_path}")
        
        # Save comparison results
        comparison_data = {
            'metrics_comparison': self.metrics,
            'feature_columns': self.feature_cols,
            'encoders': self.encoders,
            'training_info': {
                'n_models': len(self.models),
                'training_samples': len(self.X_train),
                'test_samples': len(self.X_test),
                'timestamp': datetime.now().isoformat()
            }
        }
        
        comparison_path = Path(base_path) / 'model_comparison.json'
        with open(comparison_path, 'w', encoding='utf-8') as f:
            # Convert numpy types to JSON serializable
            def convert_numpy(obj):
                if isinstance(obj, np.ndarray):
                    return obj.tolist()
                elif isinstance(obj, np.floating):
                    return float(obj)
                elif isinstance(obj, np.integer):
                    return int(obj)
                return obj
            
            json.dump(comparison_data, f, indent=2, ensure_ascii=False, default=convert_numpy)
        
        print(f"   ✅ Model comparison saved to {comparison_path}")
        
        return True

def main():
    """Main training function"""
    
    print("🤖 Multi-Model AI System for Loan Approval")
    print("Training 4 different models for benchmark comparison")
    print("Models: Random Forest, XGBoost, Neural Network, Logistic Regression")
    print("=" * 70)
    
    # Create multi-model system
    multi_model = MultiModelSystem(random_state=42)
    
    # Train all models
    results = multi_model.train_all_models()
    
    # Save models
    multi_model.save_models()
    
    print("\n🎯 Multi-Model System Ready!")
    print("   Use different models for:")
    print("   • Performance benchmarking")
    print("   • XAI comparison (SHAP, feature importance)")
    print("   • HCXAI analysis (different explanation styles)")
    print("   • Model selection based on requirements")

if __name__ == "__main__":
    main()