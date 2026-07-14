# 🔌 API Reference - HCXAI Banking System

## RESTful API Documentation

**Base URL**: `http://localhost:8502`
**Version**: 1.0.0
**Content-Type**: `application/json`

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Health & Status](#health--status)
3. [Model Management](#model-management)
4. [Predictions](#predictions)
5. [XAI Analysis](#xai-analysis)
6. [Data Schemas](#data-schemas)
7. [Error Codes](#error-codes)
8. [Rate Limiting](#rate-limiting)

---

## 🔐 Authentication

### Development Mode
Currently running in development mode with no authentication required.

### Production Authentication (Future)
```http
Authorization: Bearer {access_token}
```

**Token Scopes:**
- `read:models` - Read model information
- `write:predictions` - Make predictions
- `admin:train` - Retrain models

---

## 🏥 Health & Status

### GET /api/models/health
Check system health status.

**Response:**
```json
{
  "status": "healthy",
  "multi_model_available": true,
  "models_trained": true,
  "total_models": 4,
  "timestamp": "2024-07-13T10:30:00Z"
}
```

**Status Codes:**
- `200` - System healthy
- `503` - System unavailable

---

## 🤖 Model Management

### GET /api/models/info
Get comprehensive model information.

**Response:**
```json
{
  "total_models": 4,
  "training_status": true,
  "features_used": 20,
  "available_models": {
    "random_forest": {
      "name": "Random Forest",
      "type": "Tree Ensemble",
      "description": "Highly interpretable tree-based model",
      "strengths": ["Interpretable", "Handles mixed data", "Feature importance"],
      "use_cases": ["High interpretability needed", "Feature analysis"]
    },
    "xgboost": {
      "name": "XGBoost", 
      "type": "Gradient Boosting",
      "description": "State-of-the-art gradient boosting",
      "strengths": ["High accuracy", "Handles missing values", "Feature importance"],
      "use_cases": ["Maximum performance", "Competition settings"]
    }
  },
  "performance_summary": {
    "random_forest": {
      "accuracy": 0.847,
      "precision": 0.823,
      "recall": 0.756,
      "f1_score": 0.788,
      "auc_roc": 0.891
    }
  },
  "capabilities": {
    "single_prediction": true,
    "multi_model_comparison": true,
    "xai_explanations": true,
    "shap_values": true,
    "feature_importance": true
  }
}
```

### GET /api/models/benchmark
Get model performance comparison.

**Response:**
```json
{
  "models": [
    {
      "name": "xgboost",
      "display_name": "XGBoost",
      "type": "Gradient Boosting", 
      "rank": 1,
      "metrics": {
        "accuracy": 0.863,
        "precision": 0.834,
        "recall": 0.778,
        "f1_score": 0.805,
        "auc_roc": 0.907
      }
    }
  ],
  "best_performers": {
    "accuracy": {
      "model": "xgboost",
      "display_name": "XGBoost",
      "score": 0.863
    },
    "auc_roc": {
      "model": "xgboost", 
      "display_name": "XGBoost",
      "score": 0.907
    }
  },
  "summary": {
    "total_models": 4,
    "training_status": true,
    "features_used": 20,
    "best_overall": "xgboost"
  }
}
```

### POST /api/models/train
Trigger model retraining (Admin only).

**Response:**
```json
{
  "status": "success",
  "message": "Models retrained successfully",
  "models_trained": 4,
  "training_status": true,
  "training_time": "00:03:45",
  "new_performance": {
    "accuracy_improvement": 0.023,
    "best_model": "xgboost"
  }
}
```

---

## 🔮 Predictions

### POST /api/models/predict/{model_name}
Make prediction using a specific model.

**Path Parameters:**
- `model_name` (string): One of `random_forest`, `xgboost`, `neural_network`, `logistic_regression`

**Request Body:**
```json
{
  "features": {
    "duration": 24,
    "credit_amount": 5000,
    "installment_commitment": 2,
    "age": 35,
    "residence_since": 3,
    "existing_credits": 1,
    "num_dependents": 1,
    "checking_status": "0<=X<200",
    "credit_history": "existing paid",
    "purpose": "car",
    "savings_status": "<100",
    "employment": "1<=X<4",
    "personal_status": "male single",
    "other_debtors": "none",
    "property": "car",
    "other_installment_plans": "none", 
    "housing": "own",
    "job": "skilled",
    "telephone": "yes",
    "foreign_worker": "yes"
  },
  "literacy_level": "intermediate"
}
```

**Response:**
```json
{
  "model_name": "random_forest",
  "model_type": "Tree Ensemble",
  "prediction": "approved",
  "confidence": 0.847,
  "probability_scores": {
    "denied": 0.153,
    "approved": 0.847
  },
  "feature_importance": {
    "credit_history": 0.234,
    "duration": 0.187,
    "credit_amount": 0.156,
    "age": 0.124,
    "employment": 0.089
  },
  "explanation": "Quyết định chấp thuận dựa trên phân tích 5 yếu tố quan trọng nhất: credit_history, duration, credit_amount.",
  "performance_metrics": {
    "accuracy": 0.847,
    "precision": 0.823,
    "recall": 0.756,
    "f1_score": 0.788,
    "auc_roc": 0.891
  },
  "shap_values": {
    "credit_history": 0.125,
    "duration": -0.032,
    "credit_amount": 0.078
  }
}
```

### POST /api/models/compare
Compare predictions from all models.

**Request Body:**
```json
{
  "features": {
    // Same as single prediction
  },
  "literacy_level": "expert"
}
```

**Response:**
```json
{
  "predictions": [
    {
      "model_name": "random_forest",
      "model_type": "Tree Ensemble",
      "prediction": "approved",
      "confidence": 0.847,
      "probability_scores": {
        "denied": 0.153,
        "approved": 0.847
      },
      "feature_importance": {
        "credit_history": 0.234,
        "duration": 0.187
      },
      "explanation": "Random Forest analysis...",
      "performance_metrics": {
        "accuracy": 0.847,
        "auc_roc": 0.891
      }
    }
  ],
  "consensus_prediction": "approved",
  "consensus_confidence": 0.82,
  "model_agreement": 0.75,
  "best_performer": "xgboost",
  "recommendation": "3/4 mô hình đồng ý quyết định approved. Khuyến nghị mạnh.",
  "xai_summary": {
    "top_global_features": {
      "credit_history": 0.245,
      "duration": 0.178,
      "credit_amount": 0.156
    },
    "model_diversity": {
      "performance_spread": {
        "best_auc": 0.907,
        "worst_auc": 0.872,
        "avg_confidence": 0.823
      },
      "prediction_diversity": 2,
      "explanation_consistency": "high"
    },
    "xai_insights": [
      "Yếu tố quan trọng nhất: credit_history",
      "Độ chênh lệch performance: 0.035",
      "Mức độ đồng thuận: cao"
    ]
  }
}
```

---

## 🧠 XAI Analysis

### POST /api/models/xai-comparison
Get detailed XAI comparison across models.

**Request Body:**
```json
{
  "features": {
    // Feature set
  },
  "literacy_level": "expert"
}
```

**Response:**
```json
{
  "random_forest": {
    "explanation": "Detailed RF explanation...",
    "feature_importance": {
      "credit_history": 0.234,
      "duration": 0.187
    },
    "confidence": 0.847,
    "prediction": "approved",
    "model_type": "Tree Ensemble"
  },
  "xgboost": {
    "explanation": "XGBoost analysis shows...",
    "feature_importance": {
      "credit_history": 0.278,
      "duration": 0.165
    },
    "confidence": 0.891,
    "prediction": "approved", 
    "model_type": "Gradient Boosting"
  },
  "cross_model_analysis": {
    "consensus": {
      "prediction": "approved",
      "agreement": 0.75,
      "confidence": 0.82
    },
    "explanation_diversity": {
      "performance_spread": {
        "best_auc": 0.907,
        "worst_auc": 0.872,
        "avg_confidence": 0.823
      },
      "prediction_diversity": 1,
      "explanation_consistency": "high"
    },
    "global_insights": [
      "Yếu tố quan trọng nhất: credit_history",
      "Độ chênh lệch performance: 0.035",
      "Mức độ đồng thuận: cao"
    ],
    "top_features_consensus": {
      "credit_history": 0.245,
      "duration": 0.178,
      "credit_amount": 0.156
    }
  },
  "summary": {
    "simple_explanation": "Quyết định: approved",
    "main_reason": "Lý do chính dựa trên: credit_history",
    "confidence_level": "cao"
  },
  "technical_analysis": {
    "model_architectures": {
      "random_forest": "Tree Ensemble",
      "xgboost": "Gradient Boosting",
      "neural_network": "Deep Learning",
      "logistic_regression": "Linear Model"
    },
    "performance_metrics": {
      "random_forest": {
        "accuracy": 0.847,
        "auc_roc": 0.891
      }
    },
    "feature_importance_methods": {
      "random_forest": "Gini importance",
      "xgboost": "Gain-based importance",
      "neural_network": "Permutation importance",
      "logistic_regression": "Coefficient magnitude"
    }
  }
}
```

---

## 📊 Data Schemas

### Feature Schema
```typescript
interface LoanFeatures {
  // Numerical features
  duration: number;              // Loan duration in months
  credit_amount: number;         // Credit amount in currency units
  installment_commitment: number; // Installment as % of income (1-4)
  age: number;                   // Age in years
  residence_since: number;       // Years at current residence
  existing_credits: number;      // Number of existing credits (1-4)
  num_dependents: number;        // Number of dependents (1-2)
  
  // Categorical features
  checking_status: "no checking" | "<0" | "0<=X<200" | ">=200";
  credit_history: "no credits" | "all paid" | "existing paid" | "delayed" | "critical";
  purpose: "car" | "furniture" | "radio/tv" | "domestic appliances" | "education" | "business" | "other";
  savings_status: "no known savings" | "<100" | "100<=X<500" | "500<=X<1000" | ">=1000";
  employment: "unemployed" | "<1" | "1<=X<4" | "4<=X<7" | ">=7";
  personal_status: "male single" | "female div/sep/mar" | "male mar/wid" | "male div/sep";
  other_debtors: "none" | "co-applicant" | "guarantor";
  property: "real estate" | "building society" | "car" | "no known property";
  other_installment_plans: "bank" | "stores" | "none";
  housing: "rent" | "own" | "for free";
  job: "unemployed" | "unskilled" | "skilled" | "management";
  telephone: "none" | "yes";
  foreign_worker: "yes" | "no";
}
```

### Prediction Response Schema
```typescript
interface PredictionResponse {
  model_name: string;
  model_type: string;
  prediction: "approved" | "denied";
  confidence: number;            // 0.0 - 1.0
  probability_scores: {
    denied: number;
    approved: number;
  };
  feature_importance: Record<string, number>;
  explanation: string;
  performance_metrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1_score: number;
    auc_roc: number;
  };
  shap_values?: Record<string, number>;
}
```

### Model Comparison Schema
```typescript
interface ModelComparisonResponse {
  predictions: PredictionResponse[];
  consensus_prediction: "approved" | "denied";
  consensus_confidence: number;
  model_agreement: number;
  best_performer: string;
  recommendation: string;
  xai_summary: {
    top_global_features: Record<string, number>;
    model_diversity: {
      performance_spread: {
        best_auc: number;
        worst_auc: number;
        avg_confidence: number;
      };
      prediction_diversity: number;
      explanation_consistency: "high" | "medium" | "low";
    };
    xai_insights: string[];
  };
}
```

---

## ❌ Error Codes

### HTTP Status Codes

| Code | Description | Example |
|------|-------------|---------|
| `200` | Success | Request completed successfully |
| `400` | Bad Request | Invalid features or parameters |
| `404` | Not Found | Model not found |
| `422` | Validation Error | Feature validation failed |
| `500` | Internal Error | Model prediction failed |
| `503` | Service Unavailable | Models not trained |

### Error Response Format
```json
{
  "error": "Model not found",
  "code": 404,
  "details": "random_forest model is not available",
  "timestamp": "2024-07-13T10:30:00Z",
  "request_id": "req_12345"
}
```

### Common Errors

#### 400 - Invalid Features
```json
{
  "error": "Validation failed",
  "code": 400,
  "details": {
    "age": ["Value must be between 18 and 80"],
    "credit_amount": ["Value must be positive"]
  }
}
```

#### 404 - Model Not Found
```json
{
  "error": "Model not found",
  "code": 404,
  "details": "Available models: random_forest, xgboost, neural_network, logistic_regression"
}
```

#### 503 - Service Unavailable
```json
{
  "error": "Multi-model service not available",
  "code": 503,
  "details": "Models are currently training. Please retry in 2-3 minutes.",
  "retry_after": 180
}
```

---

## 🚦 Rate Limiting

### Development Mode
- **No rate limits** during development
- **Unlimited requests** for testing

### Production Limits (Future)
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1625140800
```

**Limits by Endpoint:**
- `/api/models/health`: 1000/hour
- `/api/models/info`: 500/hour  
- `/api/models/predict/*`: 100/hour
- `/api/models/compare`: 50/hour
- `/api/models/train`: 5/hour (Admin only)

### Rate Limit Response
```json
{
  "error": "Rate limit exceeded",
  "code": 429,
  "details": "Too many requests. Limit: 100/hour",
  "retry_after": 3600
}
```

---

## 📝 Code Examples

### Python Client
```python
import requests
import json

# Configuration
API_BASE = "http://localhost:8502"
headers = {"Content-Type": "application/json"}

# Health check
response = requests.get(f"{API_BASE}/api/models/health")
print(f"Health: {response.json()['status']}")

# Single model prediction
features = {
    "duration": 24,
    "credit_amount": 5000,
    "age": 35,
    "installment_commitment": 2,
    # ... other features
}

payload = {
    "features": features,
    "literacy_level": "intermediate"
}

response = requests.post(
    f"{API_BASE}/api/models/predict/random_forest",
    headers=headers,
    json=payload
)

result = response.json()
print(f"Prediction: {result['prediction']}")
print(f"Confidence: {result['confidence']:.3f}")

# Multi-model comparison
response = requests.post(
    f"{API_BASE}/api/models/compare",
    headers=headers, 
    json=payload
)

comparison = response.json()
print(f"Consensus: {comparison['consensus_prediction']}")
print(f"Agreement: {comparison['model_agreement']:.3f}")
```

### JavaScript/TypeScript Client
```typescript
interface LoanFeatures {
  duration: number;
  credit_amount: number;
  age: number;
  // ... other features
}

class HCXAIClient {
  private baseUrl = 'http://localhost:8502';
  
  async checkHealth(): Promise<{status: string}> {
    const response = await fetch(`${this.baseUrl}/api/models/health`);
    return response.json();
  }
  
  async predict(
    modelName: string, 
    features: LoanFeatures,
    literacyLevel: 'beginner' | 'intermediate' | 'expert' = 'intermediate'
  ) {
    const response = await fetch(
      `${this.baseUrl}/api/models/predict/${modelName}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ features, literacy_level: literacyLevel })
      }
    );
    
    if (!response.ok) {
      throw new Error(`Prediction failed: ${response.statusText}`);
    }
    
    return response.json();
  }
  
  async compareModels(
    features: LoanFeatures,
    literacyLevel: 'beginner' | 'intermediate' | 'expert' = 'intermediate'  
  ) {
    const response = await fetch(
      `${this.baseUrl}/api/models/compare`,
      {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ features, literacy_level: literacyLevel })
      }
    );
    
    if (!response.ok) {
      throw new Error(`Comparison failed: ${response.statusText}`);
    }
    
    return response.json();
  }
}

// Usage
const client = new HCXAIClient();

const features: LoanFeatures = {
  duration: 24,
  credit_amount: 5000,
  age: 35,
  // ... other features
};

// Single prediction
const prediction = await client.predict('random_forest', features, 'expert');
console.log(`${prediction.model_name}: ${prediction.prediction} (${prediction.confidence})`);

// Multi-model comparison
const comparison = await client.compareModels(features, 'expert');
console.log(`Consensus: ${comparison.consensus_prediction}`);
console.log(`Agreement: ${comparison.model_agreement}`);
```

### cURL Examples
```bash
# Health check
curl -X GET http://localhost:8502/api/models/health

# Model info
curl -X GET http://localhost:8502/api/models/info

# Single prediction
curl -X POST http://localhost:8502/api/models/predict/random_forest \
  -H "Content-Type: application/json" \
  -d '{
    "features": {
      "duration": 24,
      "credit_amount": 5000,
      "age": 35,
      "installment_commitment": 2,
      "residence_since": 3,
      "existing_credits": 1,
      "num_dependents": 1,
      "checking_status": "0<=X<200",
      "credit_history": "existing paid",
      "purpose": "car"
    },
    "literacy_level": "intermediate"
  }'

# Model comparison
curl -X POST http://localhost:8502/api/models/compare \
  -H "Content-Type: application/json" \
  -d '{
    "features": {
      "duration": 24,
      "credit_amount": 5000,
      "age": 35
    },
    "literacy_level": "expert"
  }'
```

---

## 🔄 Webhooks (Future)

### Event Types
```typescript
interface WebhookEvent {
  type: 'prediction.completed' | 'model.retrained' | 'error.occurred';
  data: any;
  timestamp: string;
  id: string;
}
```

### Configuration
```json
{
  "webhook_url": "https://your-app.com/webhooks/hcxai",
  "events": ["prediction.completed", "model.retrained"],
  "secret": "your_webhook_secret"
}
```

---

## 📊 Monitoring & Metrics

### Available Metrics
```json
{
  "api_metrics": {
    "total_requests": 1532,
    "avg_response_time": 187,
    "error_rate": 0.02,
    "requests_per_minute": 25.3
  },
  "model_metrics": {
    "predictions_made": 1450,
    "avg_confidence": 0.823,
    "consensus_rate": 0.78,
    "model_performance": {
      "random_forest": {"accuracy": 0.847, "uptime": 0.999},
      "xgboost": {"accuracy": 0.863, "uptime": 0.998}
    }
  },
  "system_metrics": {
    "memory_usage": "1.2GB",
    "cpu_usage": "15%",
    "disk_usage": "2.1GB"
  }
}
```

---

<div align="center">

**🏆 Complete API Reference for HCXAI Banking System**

*RESTful • Documented • Production-Ready*

</div>