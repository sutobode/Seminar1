"""
Simple test script for multi-model API
"""
import requests
import json

API_BASE = "http://localhost:8502"

def test_health():
    """Test health endpoint"""
    print("🏥 Testing health endpoint...")
    try:
        response = requests.get(f"{API_BASE}/api/models/health")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error: {e}")
        return False

def test_model_info():
    """Test model info endpoint"""
    print("\n📋 Testing model info endpoint...")
    try:
        response = requests.get(f"{API_BASE}/api/models/info")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Total models: {data.get('total_models', 0)}")
            print(f"Training status: {data.get('training_status', False)}")
            print(f"Available models: {list(data.get('available_models', {}).keys())}")
        else:
            print(f"Error: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error: {e}")
        return False

def test_benchmark():
    """Test benchmark endpoint"""
    print("\n📊 Testing benchmark endpoint...")
    try:
        response = requests.get(f"{API_BASE}/api/models/benchmark")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            models = data.get('models', [])
            print(f"Models in benchmark: {len(models)}")
            for model in models:
                print(f"  {model['rank']}. {model['display_name']}: AUC={model['metrics']['auc_roc']}")
        else:
            print(f"Error: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error: {e}")
        return False

def test_prediction():
    """Test single model prediction"""
    print("\n🔮 Testing single model prediction...")
    try:
        test_features = {
            'duration': 24,
            'credit_amount': 5000,
            'age': 35,
            'installment_commitment': 2,
            'residence_since': 3,
            'existing_credits': 1,
            'num_dependents': 1
        }
        
        response = requests.post(
            f"{API_BASE}/api/models/predict/random_forest",
            json={'features': test_features, 'literacy_level': 'intermediate'}
        )
        
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Prediction: {data.get('prediction')}")
            print(f"Confidence: {data.get('confidence', 0):.3f}")
        else:
            print(f"Error: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error: {e}")
        return False

def test_comparison():
    """Test multi-model comparison"""
    print("\n🆚 Testing multi-model comparison...")
    try:
        test_features = {
            'duration': 24,
            'credit_amount': 5000,
            'age': 35,
            'installment_commitment': 2,
            'residence_since': 3,
            'existing_credits': 1,
            'num_dependents': 1
        }
        
        response = requests.post(
            f"{API_BASE}/api/models/compare",
            json={'features': test_features, 'literacy_level': 'intermediate'}
        )
        
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Consensus prediction: {data.get('consensus_prediction')}")
            print(f"Model agreement: {data.get('model_agreement', 0):.3f}")
            predictions = data.get('predictions', [])
            print(f"Individual predictions:")
            for pred in predictions:
                print(f"  {pred['model_name']}: {pred['prediction']} (conf: {pred['confidence']:.3f})")
        else:
            print(f"Error: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error: {e}")
        return False

def main():
    print("🤖 Multi-Model API Test Suite")
    print("=" * 50)
    
    tests = [
        ("Health Check", test_health),
        ("Model Info", test_model_info),
        ("Benchmark", test_benchmark),
        ("Single Prediction", test_prediction),
        ("Model Comparison", test_comparison),
    ]
    
    results = []
    for name, test_func in tests:
        success = test_func()
        results.append((name, success))
    
    print("\n" + "=" * 50)
    print("🏆 Test Results")
    print("=" * 50)
    
    for name, success in results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{name}: {status}")
    
    passed = sum(1 for _, success in results if success)
    total = len(results)
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Multi-model system is working.")
    else:
        print("⚠️  Some tests failed. Check the issues above.")

if __name__ == "__main__":
    main()