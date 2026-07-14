"""
Test script for multi-model system
"""
import sys
import os
sys.path.append('backend/services')

# Test basic functionality
print("🧪 Testing Multi-Model System")
print("=" * 50)

try:
    from backend.services.multi_model_api import multi_model_api
    print("✅ Multi-model API imported successfully")
    
    # Get model info
    info = multi_model_api.get_model_info()
    print(f"📊 Models available: {info['total_models']}")
    print(f"🎯 Training status: {info['training_status']}")
    print(f"🔧 Capabilities: {list(info['capabilities'].keys())}")
    
    # Test features
    test_features = {
        'duration': 24,
        'credit_amount': 5000,
        'age': 35,
        'installment_commitment': 2,
        'residence_since': 3
    }
    
    print("\n🔮 Testing single model prediction...")
    result = multi_model_api.predict_single_model(test_features, 'random_forest')
    
    if 'error' in result:
        print(f"❌ Error: {result['error']}")
    else:
        print(f"✅ Prediction: {result['prediction']}")
        print(f"📈 Confidence: {result['confidence']:.3f}")
    
    print("\n🆚 Testing model comparison...")
    comparison = multi_model_api.compare_all_models(test_features)
    
    if 'error' in comparison:
        print(f"❌ Error: {comparison['error']}")
    else:
        print(f"🏆 Consensus: {comparison['consensus_prediction']}")
        print(f"🤝 Agreement: {comparison['model_agreement']:.3f}")
        print(f"📊 Models compared: {len(comparison['predictions'])}")
    
    print("\n✨ Multi-Model System Test Complete!")
    
except ImportError as e:
    print(f"❌ Import error: {e}")
    print("🔧 Installing required packages...")
    os.system('pip install scikit-learn pandas numpy')
    print("✅ Packages installed. Please run test again.")
    
except Exception as e:
    print(f"❌ Unexpected error: {e}")
    import traceback
    traceback.print_exc()

print("\n" + "=" * 50)