/**
 * Progressive Content Service
 * Generates HCXAI progressive disclosure content from XAI analysis results
 */

import type { MultiModelAnalysis } from '../api/bankingApi';
import type { ProgressiveContent, LiteracyLevel } from '../components/HCXAIProgressiveDisclosure';

export class ProgressiveContentService {
  /**
   * Generate progressive content for model consensus decision
   */
  static generateConsensusContent(analysis: MultiModelAnalysis): ProgressiveContent {
    const decision = analysis.consensus_prediction;
    const confidence = Math.round(analysis.consensus_confidence * 100);
    const agreement = Math.round(analysis.model_agreement * 100);
    
    return {
      beginner: {
        title: `Quyết định: ${decision}`,
        content: `Hệ thống AI khuyến nghị ${decision.toLowerCase()} hồ sơ này với độ tin cậy ${confidence}%. Quyết định này dựa trên phân tích từ nhiều mô hình AI khác nhau.`,
        visual: this.generateSimpleVisual(decision, confidence)
      },
      
      intermediate: {
        title: `Phân tích đa mô hình: ${decision}`,
        content: `${analysis.predictions.length} mô hình AI đã phân tích hồ sơ và đưa ra quyết định đồng thuận với độ tin cậy ${confidence}%. Mức độ đồng thuận giữa các mô hình là ${agreement}%.`,
        details: [
          `${analysis.predictions.filter(p => p.prediction === decision).length}/${analysis.predictions.length} mô hình đồng ý với quyết định ${decision}`,
          `Mô hình có hiệu suất tốt nhất: ${analysis.best_performer}`,
          `Độ tin cậy trung bình: ${confidence}%`,
          `Mức độ đồng thuận: ${agreement}%`,
          `Tuân thủ quy định NHNN: ${analysis.banking_compliance?.compliant ? 'Đạt' : 'Cần xem xét'}`
        ],
        visual: this.generateIntermediateVisual(analysis)
      },
      
      expert: {
        title: `Multi-Model Consensus Analysis: ${decision}`,
        content: `Ensemble decision from ${analysis.predictions.length} heterogeneous models with consensus confidence ${analysis.consensus_confidence.toFixed(3)} and model agreement score ${analysis.model_agreement.toFixed(3)}.`,
        technical_details: [
          `consensus_prediction: ${decision}`,
          `consensus_confidence: ${analysis.consensus_confidence.toFixed(3)}`,
          `consensus_probability_good: ${analysis.consensus_probability_good.toFixed(3)}`,
          `model_agreement: ${analysis.model_agreement.toFixed(3)}`,
          `best_performer: ${analysis.best_performer}`,
          `prediction_diversity: ${analysis.xai_summary.model_diversity.prediction_diversity}`,
          `explanation_consistency: ${analysis.xai_summary.model_diversity.explanation_consistency}`,
          `performance_spread: ${analysis.xai_summary.model_diversity.performance_spread.spread.toFixed(3)}`
        ],
        metrics: {
          'AUC Best': analysis.xai_summary.model_diversity.performance_spread.best_auc,
          'AUC Worst': analysis.xai_summary.model_diversity.performance_spread.worst_auc,
          'Performance Spread': analysis.xai_summary.model_diversity.performance_spread.spread,
          'Consensus Confidence': analysis.consensus_confidence,
          'Model Agreement': analysis.model_agreement
        },
        visual: this.generateExpertVisual(analysis)
      }
    };
  }

  /**
   * Generate progressive content for uncertainty analysis
   */
  static generateUncertaintyContent(analysis: MultiModelAnalysis): ProgressiveContent {
    const uncertainty = analysis.uncertainty_analysis;
    const avgConfidence = Math.round(uncertainty.confidence_statistics.average * 100);
    const stdDev = Math.round(uncertainty.confidence_statistics.standard_deviation * 100);
    
    return {
      beginner: {
        title: 'Độ tin cậy của quyết định',
        content: `Quyết định này có độ tin cậy ${this.getUncertaintyLabel(uncertainty.overall_uncertainty)}. ${uncertainty.uncertainty_description}.`,
        visual: this.generateUncertaintyIndicator(uncertainty.overall_uncertainty)
      },
      
      intermediate: {
        title: 'Phân tích độ không chắc chắn',
        content: `Hệ thống đánh giá mức độ không chắc chắn là "${uncertainty.overall_uncertainty}" với độ tin cậy trung bình ${avgConfidence}%.`,
        details: [
          `Độ tin cậy trung bình: ${avgConfidence}%`,
          `Độ lệch chuẩn: ${stdDev}%`,
          `Độ tin cậy thấp nhất: ${Math.round(uncertainty.confidence_statistics.min * 100)}%`,
          `Độ tin cậy cao nhất: ${Math.round(uncertainty.confidence_statistics.max * 100)}%`,
          `Khuyến nghị: ${uncertainty.recommendation || 'Tiếp tục với quyết định hiện tại'}`
        ],
        visual: this.generateConfidenceChart(uncertainty.confidence_statistics)
      },
      
      expert: {
        title: 'Uncertainty Quantification Analysis',
        content: `Statistical uncertainty assessment with confidence interval analysis and stability metrics across model ensemble.`,
        technical_details: [
          `overall_uncertainty: ${uncertainty.overall_uncertainty}`,
          `mean_confidence: ${uncertainty.confidence_statistics.average.toFixed(3)}`,
          `std_confidence: ${uncertainty.confidence_statistics.standard_deviation.toFixed(3)}`,
          `confidence_range: [${uncertainty.confidence_statistics.min.toFixed(3)}, ${uncertainty.confidence_statistics.max.toFixed(3)}]`,
          `coefficient_of_variation: ${(uncertainty.confidence_statistics.standard_deviation / uncertainty.confidence_statistics.average).toFixed(3)}`,
          `uncertainty_category: ${uncertainty.overall_uncertainty}`,
          `stability_indicator: ${uncertainty.confidence_statistics.standard_deviation < 0.1 ? 'high' : 'medium'}`
        ],
        metrics: {
          'Mean Confidence': uncertainty.confidence_statistics.average,
          'Std Deviation': uncertainty.confidence_statistics.standard_deviation,
          'Coefficient of Variation': uncertainty.confidence_statistics.standard_deviation / uncertainty.confidence_statistics.average,
          'Min Confidence': uncertainty.confidence_statistics.min,
          'Max Confidence': uncertainty.confidence_statistics.max,
          'Range': uncertainty.confidence_statistics.max - uncertainty.confidence_statistics.min
        },
        visual: this.generateStatisticalPlot(uncertainty.confidence_statistics)
      }
    };
  }

  /**
   * Generate progressive content for feature importance
   */
  static generateFeatureImportanceContent(analysis: MultiModelAnalysis): ProgressiveContent {
    const features = analysis.xai_summary.top_global_features;
    const topFeatures = Object.entries(features).slice(0, 3);
    
    return {
      beginner: {
        title: 'Yếu tố quan trọng nhất',
        content: `Yếu tố ảnh hưởng mạnh nhất đến quyết định là "${this.translateFeatureName(topFeatures[0]?.[0])}". Điều này có nghĩa là thông tin này rất quan trọng trong việc đánh giá hồ sơ.`,
        visual: this.generateSimpleFeatureChart(topFeatures)
      },
      
      intermediate: {
        title: 'Phân tích yếu tố ảnh hưởng',
        content: `Hệ thống đã phân tích ${Object.keys(features).length} yếu tố khác nhau. Dưới đây là những yếu tố có ảnh hưởng lớn nhất đến quyết định.`,
        details: topFeatures.map(([feature, importance]) => 
          `${this.translateFeatureName(feature)}: ${Math.round(importance * 100)}% ảnh hưởng`
        ),
        visual: this.generateFeatureImportanceChart(features)
      },
      
      expert: {
        title: 'Global Feature Importance Analysis',
        content: `Aggregated feature importance scores from ensemble models using weighted averaging based on individual model performance.`,
        technical_details: [
          `feature_count: ${Object.keys(features).length}`,
          `top_feature: ${topFeatures[0]?.[0]} (${topFeatures[0]?.[1].toFixed(3)})`,
          `importance_distribution: normalized`,
          `aggregation_method: performance_weighted_average`,
          `feature_stability: ${this.assessFeatureStability(features)}`,
          `cumulative_top3: ${topFeatures.reduce((sum, [_, imp]) => sum + imp, 0).toFixed(3)}`
        ],
        metrics: Object.fromEntries(
          Object.entries(features).map(([key, value]) => [key, value])
        ),
        visual: this.generateDetailedFeatureAnalysis(features)
      }
    };
  }

  // Helper methods for visual generation
  private static generateSimpleVisual(decision: string, confidence: number) {
    return (
      <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 ${
            decision === 'Chấp nhận' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
          }`}>
            <span className="text-2xl">
              {decision === 'Chấp nhận' ? '✓' : '✗'}
            </span>
          </div>
          <div className="text-lg font-semibold">{decision}</div>
          <div className="text-sm text-gray-600">{confidence}% tin cậy</div>
        </div>
      </div>
    );
  }

  private static generateIntermediateVisual(analysis: MultiModelAnalysis) {
    return (
      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {Math.round(analysis.consensus_confidence * 100)}%
          </div>
          <div className="text-sm text-gray-600">Độ tin cậy</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">
            {Math.round(analysis.model_agreement * 100)}%
          </div>
          <div className="text-sm text-gray-600">Đồng thuận</div>
        </div>
      </div>
    );
  }

  private static generateExpertVisual(analysis: MultiModelAnalysis) {
    return (
      <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs">
        <div>ensemble_decision: {analysis.consensus_prediction}</div>
        <div>confidence_score: {analysis.consensus_confidence.toFixed(3)}</div>
        <div>model_agreement: {analysis.model_agreement.toFixed(3)}</div>
        <div>best_performer: {analysis.best_performer}</div>
      </div>
    );
  }

  private static generateUncertaintyIndicator(level: string) {
    const colors = {
      'low': 'bg-green-500',
      'medium': 'bg-yellow-500',
      'high': 'bg-red-500'
    };
    
    return (
      <div className="flex items-center justify-center p-4">
        <div className={`w-4 h-4 rounded-full ${colors[level as keyof typeof colors]} mr-2`}></div>
        <span>{this.getUncertaintyLabel(level)}</span>
      </div>
    );
  }

  private static generateConfidenceChart(stats: any) {
    return (
      <div className="p-4 bg-blue-50 rounded-lg">
        <div className="text-center text-sm text-blue-700">
          Confidence Distribution: {Math.round(stats.min * 100)}% - {Math.round(stats.max * 100)}%
        </div>
      </div>
    );
  }

  private static generateStatisticalPlot(stats: any) {
    return (
      <div className="bg-gray-100 p-4 rounded-lg font-mono text-xs">
        <div>μ = {stats.average.toFixed(3)}</div>
        <div>σ = {stats.standard_deviation.toFixed(3)}</div>
        <div>range = [{stats.min.toFixed(3)}, {stats.max.toFixed(3)}]</div>
      </div>
    );
  }

  private static generateSimpleFeatureChart(features: [string, number][]) {
    return (
      <div className="p-4 bg-blue-50 rounded-lg">
        <div className="text-center">
          <div className="text-lg font-semibold text-blue-800">
            {this.translateFeatureName(features[0]?.[0])}
          </div>
          <div className="text-sm text-blue-600">
            Quan trọng nhất: {Math.round((features[0]?.[1] || 0) * 100)}%
          </div>
        </div>
      </div>
    );
  }

  private static generateFeatureImportanceChart(features: Record<string, number>) {
    return (
      <div className="space-y-2 p-4 bg-blue-50 rounded-lg">
        {Object.entries(features).slice(0, 5).map(([feature, importance]) => (
          <div key={feature} className="flex items-center">
            <div className="w-20 text-xs text-blue-700 truncate">
              {this.translateFeatureName(feature)}
            </div>
            <div className="flex-1 mx-2 bg-blue-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${importance * 100}%` }}
              />
            </div>
            <div className="text-xs text-blue-800">
              {Math.round(importance * 100)}%
            </div>
          </div>
        ))}
      </div>
    );
  }

  private static generateDetailedFeatureAnalysis(features: Record<string, number>) {
    return (
      <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs">
        {Object.entries(features).map(([feature, importance]) => (
          <div key={feature}>
            {feature}: {importance.toFixed(3)}
          </div>
        ))}
      </div>
    );
  }

  // Helper methods
  private static getUncertaintyLabel(level: string): string {
    const labels = {
      'low': 'Tin cậy cao',
      'medium': 'Tin cậy trung bình',
      'high': 'Cần xem xét thêm'
    };
    return labels[level as keyof typeof labels] || 'Không xác định';
  }

  private static translateFeatureName(feature: string): string {
    const translations = {
      'credit_amount': 'Số tiền vay',
      'duration': 'Thời hạn vay',
      'age': 'Tuổi',
      'credit_history': 'Lịch sử tín dụng',
      'purpose': 'Mục đích vay',
      'employment': 'Tình trạng việc làm',
      'savings_status': 'Tình trạng tiết kiệm',
      'personal_status': 'Tình trạng cá nhân'
    };
    return translations[feature as keyof typeof translations] || feature;
  }

  private static assessFeatureStability(features: Record<string, number>): string {
    const values = Object.values(features);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const ratio = max / min;
    
    if (ratio < 2) return 'high';
    if (ratio < 5) return 'medium'; 
    return 'low';
  }
}

export default ProgressiveContentService;