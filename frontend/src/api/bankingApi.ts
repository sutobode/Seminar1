/**
 * VietBank XAI API Client
 * Professional banking API integration with comprehensive XAI services
 */

export interface CreditFeatures {
  credit_amount: number;
  duration: number;
  age?: number;
  purpose?: string;
  employment?: string;
  credit_history?: string;
  savings_status?: string;
  personal_status?: string;
  [key: string]: any;
}

export interface ModelPrediction {
  model_name: string;
  model_type: string;
  prediction: string;
  confidence: number;
  probability_good: number;
  probability_bad: number;
  feature_importance: Record<string, number>;
  vietnamese_explanation: string;
  performance_metrics: Record<string, number>;
}

export interface MultiModelAnalysis {
  consensus_prediction: string;
  consensus_confidence: number;
  consensus_probability_good: number;
  model_agreement: number;
  best_performer: string;
  vietnamese_recommendation: string;
  predictions: ModelPrediction[];
  uncertainty_analysis: {
    overall_uncertainty: string;
    uncertainty_description: string;
    confidence_statistics: {
      average: number;
      standard_deviation: number;
      min: number;
      max: number;
    };
  };
  ethical_assessment: {
    overall_assessment: string;
    ethical_score: number;
    principles?: Record<string, number>;
  };
  xai_summary: {
    top_global_features: Record<string, number>;
    model_diversity: {
      performance_spread: {
        best_auc: number;
        worst_auc: number;
        spread: number;
      };
      prediction_diversity: number;
      explanation_consistency: string;
    };
    xai_insights: string[];
  };
  banking_compliance?: {
    compliant: boolean;
    warnings: string[];
    regulatory_framework: string;
  };
}

export interface BankingApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

class BankingApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = 'http://localhost:5000') {
    this.baseUrl = baseUrl;
  }

  private async fetchWithErrorHandling<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<BankingApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error for ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown API error',
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Health check for API status
   */
  async getHealth(): Promise<BankingApiResponse<any>> {
    return this.fetchWithErrorHandling('/api/health');
  }

  /**
   * Get model information and capabilities
   */
  async getModelInfo(): Promise<BankingApiResponse<any>> {
    return this.fetchWithErrorHandling('/api/multi-model/info');
  }

  /**
   * Single model prediction
   */
  async predictSingleModel(
    modelName: string,
    features: CreditFeatures,
    literacyLevel: 'beginner' | 'intermediate' | 'expert' = 'intermediate'
  ): Promise<BankingApiResponse<ModelPrediction>> {
    return this.fetchWithErrorHandling(`/api/multi-model/predict/${modelName}`, {
      method: 'POST',
      body: JSON.stringify({
        features,
        literacy_level: literacyLevel
      })
    });
  }

  /**
   * Multi-model comparison with comprehensive XAI analysis
   */
  async compareAllModels(
    features: CreditFeatures,
    literacyLevel: 'beginner' | 'intermediate' | 'expert' = 'intermediate'
  ): Promise<BankingApiResponse<MultiModelAnalysis>> {
    return this.fetchWithErrorHandling('/api/multi-model/compare', {
      method: 'POST',
      body: JSON.stringify({
        features,
        literacy_level: literacyLevel
      })
    });
  }

  /**
   * Get comprehensive XAI explanation for a prediction
   */
  async getXAIExplanation(
    features: CreditFeatures,
    prediction: any,
    literacyLevel: 'beginner' | 'intermediate' | 'expert' = 'intermediate'
  ): Promise<BankingApiResponse<any>> {
    return this.fetchWithErrorHandling('/api/xai/explain', {
      method: 'POST',
      body: JSON.stringify({
        features,
        prediction,
        literacy_level: literacyLevel
      })
    });
  }

  /**
   * Helper to format Vietnamese currency
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  }

  /**
   * Helper to validate required features
   */
  validateFeatures(features: CreditFeatures): { valid: boolean; missing: string[] } {
    const required = ['credit_amount', 'duration'];
    const missing = required.filter(field => !(field in features) || features[field] == null);
    
    return {
      valid: missing.length === 0,
      missing
    };
  }

  /**
   * Get uncertainty visualization data
   */
  async getUncertaintyVisualizationData(
    predictions: any[],
    uncertaintyAnalysis: any,
    config?: any
  ): Promise<BankingApiResponse<any>> {
    return this.fetchWithErrorHandling('/api/uncertainty/visualization-data', {
      method: 'POST',
      body: JSON.stringify({
        predictions,
        uncertainty_analysis: uncertaintyAnalysis,
        config
      })
    });
  }

  /**
   * Get confidence dashboard data
   */
  async getConfidenceDashboardData(
    multiModelResult: any
  ): Promise<BankingApiResponse<any>> {
    return this.fetchWithErrorHandling('/api/confidence/dashboard-data', {
      method: 'POST',
      body: JSON.stringify({
        multi_model_result: multiModelResult
      })
    });
  }

  /**
   * Get uncertainty chart data
   */
  async getUncertaintyChartData(
    predictions: any[],
    consensusConfidence: number,
    uncertaintyLevel: string
  ): Promise<BankingApiResponse<any>> {
    return this.fetchWithErrorHandling('/api/uncertainty/chart-data', {
      method: 'POST',
      body: JSON.stringify({
        predictions,
        consensus_confidence: consensusConfidence,
        uncertainty_level: uncertaintyLevel
      })
    });
  }
}

// Export singleton instance
export const bankingApi = new BankingApiClient();
export default bankingApi;