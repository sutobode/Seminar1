import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  AlertCircle, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Info,
  BarChart3,
  Activity,
  Target,
  Zap
} from 'lucide-react';

export interface ConfidenceStatistics {
  average: number;
  standard_deviation: number;
  min: number;
  max: number;
}

export interface UncertaintyData {
  overall_uncertainty: 'low' | 'medium' | 'high';
  uncertainty_description: string;
  confidence_statistics: ConfidenceStatistics;
  recommendation?: string;
}

interface UncertaintyVisualizationProps {
  uncertaintyData: UncertaintyData;
  modelPredictions?: Array<{
    model_name: string;
    confidence: number;
    prediction: string;
  }>;
  showDetails?: boolean;
  compact?: boolean;
  className?: string;
}

const UncertaintyVisualization: React.FC<UncertaintyVisualizationProps> = ({
  uncertaintyData,
  modelPredictions = [],
  showDetails = true,
  compact = false,
  className = ''
}) => {
  const [activeView, setActiveView] = useState<'overview' | 'distribution' | 'models'>('overview');

  // Calculate visualization metrics
  const visualMetrics = useMemo(() => {
    const stats = uncertaintyData.confidence_statistics;
    
    return {
      confidenceRange: stats.max - stats.min,
      variationCoefficient: stats.standard_deviation / stats.average,
      stabilityScore: 1 - (stats.standard_deviation / stats.average),
      consensusStrength: stats.average,
      riskLevel: uncertaintyData.overall_uncertainty
    };
  }, [uncertaintyData]);

  const getUncertaintyColor = (level: string) => {
    const colors = {
      'low': 'text-green-600 bg-green-50 border-green-200',
      'medium': 'text-yellow-600 bg-yellow-50 border-yellow-200', 
      'high': 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[level as keyof typeof colors] || 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getUncertaintyIcon = (level: string) => {
    switch (level) {
      case 'low': return <Target className="w-4 h-4" />;
      case 'medium': return <Activity className="w-4 h-4" />;
      case 'high': return <AlertCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getConfidenceLabel = (confidence: number): string => {
    if (confidence >= 0.9) return 'Rất cao';
    if (confidence >= 0.8) return 'Cao';
    if (confidence >= 0.7) return 'Tốt';
    if (confidence >= 0.6) return 'Trung bình';
    return 'Thấp';
  };

  const getStabilityIndicator = (stability: number) => {
    if (stability >= 0.9) return { icon: <Target className="w-4 h-4 text-green-600" />, label: 'Ổn định cao', color: 'text-green-600' };
    if (stability >= 0.7) return { icon: <TrendingUp className="w-4 h-4 text-blue-600" />, label: 'Ổn định tốt', color: 'text-blue-600' };
    if (stability >= 0.5) return { icon: <Minus className="w-4 h-4 text-yellow-600" />, label: 'Ổn định vừa', color: 'text-yellow-600' };
    return { icon: <TrendingDown className="w-4 h-4 text-red-600" />, label: 'Không ổn định', color: 'text-red-600' };
  };

  if (compact) {
    return (
      <div className={`flex items-center space-x-3 p-3 bg-gray-50 rounded-lg ${className}`}>
        <div className={`p-2 rounded-full ${getUncertaintyColor(uncertaintyData.overall_uncertainty)}`}>
          {getUncertaintyIcon(uncertaintyData.overall_uncertainty)}
        </div>
        <div className="flex-1">
          <div className="font-medium">
            Uncertainty: {uncertaintyData.overall_uncertainty === 'low' ? 'Thấp' : 
                          uncertaintyData.overall_uncertainty === 'medium' ? 'Trung bình' : 'Cao'}
          </div>
          <div className="text-sm text-gray-600">
            Độ tin cậy: {Math.round(uncertaintyData.confidence_statistics.average * 100)}%
          </div>
        </div>
        <Badge variant="outline">
          {getConfidenceLabel(uncertaintyData.confidence_statistics.average)}
        </Badge>
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Phân tích Độ tin cậy & Uncertainty
          </CardTitle>
          <Badge 
            variant="outline" 
            className={getUncertaintyColor(uncertaintyData.overall_uncertainty)}
          >
            {getUncertaintyIcon(uncertaintyData.overall_uncertainty)}
            <span className="ml-1">
              {uncertaintyData.overall_uncertainty === 'low' ? 'Tin cậy cao' :
               uncertaintyData.overall_uncertainty === 'medium' ? 'Tin cậy vừa' : 'Cần xem xét'}
            </span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* View Toggle */}
        {showDetails && (
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <Button
              variant={activeView === 'overview' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('overview')}
              className="flex-1"
            >
              Tổng quan
            </Button>
            <Button
              variant={activeView === 'distribution' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('distribution')}
              className="flex-1"
            >
              Phân bố
            </Button>
            <Button
              variant={activeView === 'models' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('models')}
              className="flex-1"
            >
              Từng mô hình
            </Button>
          </div>
        )}

        {/* Overview */}
        {activeView === 'overview' && (
          <div className="space-y-4">
            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {Math.round(uncertaintyData.confidence_statistics.average * 100)}%
                </div>
                <div className="text-xs text-blue-700 mt-1">Độ tin cậy TB</div>
              </div>
              
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  ±{Math.round(uncertaintyData.confidence_statistics.standard_deviation * 100)}%
                </div>
                <div className="text-xs text-purple-700 mt-1">Độ lệch chuẩn</div>
              </div>
              
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {Math.round(visualMetrics.stabilityScore * 100)}%
                </div>
                <div className="text-xs text-green-700 mt-1">Độ ổn định</div>
              </div>
              
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.round(visualMetrics.confidenceRange * 100)}%
                </div>
                <div className="text-xs text-orange-700 mt-1">Khoảng biến thiên</div>
              </div>
            </div>

            {/* Confidence Range Visualization */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Khoảng tin cậy
              </h4>
              
              <div className="relative">
                {/* Confidence Bar */}
                <div className="w-full h-6 bg-gray-200 rounded-full relative overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-red-400 via-yellow-400 to-green-400 rounded-full"
                    style={{ width: '100%' }}
                  />
                  
                  {/* Min-Max Range Indicator */}
                  <div 
                    className="absolute top-0 h-full bg-blue-500 opacity-30"
                    style={{ 
                      left: `${uncertaintyData.confidence_statistics.min * 100}%`,
                      width: `${visualMetrics.confidenceRange * 100}%`
                    }}
                  />
                  
                  {/* Average Indicator */}
                  <div 
                    className="absolute top-0 w-1 h-full bg-blue-800"
                    style={{ left: `${uncertaintyData.confidence_statistics.average * 100}%` }}
                  />
                </div>
                
                {/* Scale Labels */}
                <div className="flex justify-between text-xs text-gray-600 mt-1">
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
                
                {/* Range Labels */}
                <div className="flex justify-between text-xs mt-2">
                  <span className="text-red-600">
                    Min: {Math.round(uncertaintyData.confidence_statistics.min * 100)}%
                  </span>
                  <span className="text-blue-800 font-semibold">
                    TB: {Math.round(uncertaintyData.confidence_statistics.average * 100)}%
                  </span>
                  <span className="text-green-600">
                    Max: {Math.round(uncertaintyData.confidence_statistics.max * 100)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Stability Indicator */}
            <div className="flex items-center justify-between p-3 bg-white border rounded-lg">
              <div className="flex items-center space-x-3">
                {getStabilityIndicator(visualMetrics.stabilityScore).icon}
                <div>
                  <div className="font-medium">Độ ổn định dự đoán</div>
                  <div className="text-sm text-gray-600">
                    {getStabilityIndicator(visualMetrics.stabilityScore).label}
                  </div>
                </div>
              </div>
              <div className={`text-right ${getStabilityIndicator(visualMetrics.stabilityScore).color}`}>
                <div className="font-bold">
                  {Math.round(visualMetrics.stabilityScore * 100)}%
                </div>
                <div className="text-xs">stability</div>
              </div>
            </div>

            {/* Description */}
            <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
              <p className="text-blue-800 leading-relaxed">
                {uncertaintyData.uncertainty_description}
              </p>
              {uncertaintyData.recommendation && (
                <p className="text-blue-700 mt-2 font-medium">
                  💡 {uncertaintyData.recommendation}
                </p>
              )}
            </div>
          </div>
        )}
        {/* Distribution View */}
        {activeView === 'distribution' && (
          <div className="space-y-4">
            {/* Statistical Distribution */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Phân bố độ tin cậy
              </h4>
              
              {/* Histogram-like visualization */}
              <div className="space-y-2">
                {[
                  { label: '90-100%', range: [0.9, 1.0], color: 'bg-green-500' },
                  { label: '80-89%', range: [0.8, 0.89], color: 'bg-blue-500' },
                  { label: '70-79%', range: [0.7, 0.79], color: 'bg-yellow-500' },
                  { label: '60-69%', range: [0.6, 0.69], color: 'bg-orange-500' },
                  { label: '< 60%', range: [0.0, 0.59], color: 'bg-red-500' }
                ].map((bucket, index) => {
                  const modelsInRange = modelPredictions.filter(m => 
                    m.confidence >= bucket.range[0] && m.confidence <= bucket.range[1]
                  ).length;
                  const percentage = modelPredictions.length > 0 ? (modelsInRange / modelPredictions.length) * 100 : 0;
                  
                  return (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-16 text-sm text-gray-600">{bucket.label}</div>
                      <div className="flex-1 bg-gray-200 rounded-full h-4 relative">
                        <div 
                          className={`h-full rounded-full ${bucket.color}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="w-12 text-sm text-right">
                        {modelsInRange}/{modelPredictions.length}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Statistical Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white border rounded-lg">
                <h5 className="font-semibold mb-2">Thống kê mô tả</h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Trung bình:</span>
                    <span className="font-mono">{uncertaintyData.confidence_statistics.average.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Độ lệch chuẩn:</span>
                    <span className="font-mono">{uncertaintyData.confidence_statistics.standard_deviation.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hệ số biến thiên:</span>
                    <span className="font-mono">{visualMetrics.variationCoefficient.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Khoảng giá trị:</span>
                    <span className="font-mono">{visualMetrics.confidenceRange.toFixed(3)}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white border rounded-lg">
                <h5 className="font-semibold mb-2">Đánh giá rủi ro</h5>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Uncertainty Level:</span>
                    <Badge className={getUncertaintyColor(uncertaintyData.overall_uncertainty)}>
                      {uncertaintyData.overall_uncertainty.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Độ ổn định:</span>
                    <span className={`text-sm font-semibold ${getStabilityIndicator(visualMetrics.stabilityScore).color}`}>
                      {getStabilityIndicator(visualMetrics.stabilityScore).label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Khuyến nghị:</span>
                    <span className="text-sm text-right max-w-32">
                      {visualMetrics.stabilityScore > 0.8 ? 'Tin cậy cao' : 
                       visualMetrics.stabilityScore > 0.6 ? 'Cần xem xét' : 'Cần đánh giá thêm'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Individual Models View */}
        {activeView === 'models' && modelPredictions.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-semibold flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Độ tin cậy từng mô hình
            </h4>
            
            <div className="grid gap-3">
              {modelPredictions
                .sort((a, b) => b.confidence - a.confidence)
                .map((model, index) => (
                  <div key={index} className="p-4 bg-white border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium">{model.model_name}</div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={model.prediction === 'Chấp nhận' ? 'default' : 'secondary'}>
                          {model.prediction}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {Math.round(model.confidence * 100)}%
                        </span>
                      </div>
                    </div>
                    
                    {/* Confidence Bar */}
                    <div className="relative">
                      <div className="w-full h-3 bg-gray-200 rounded-full">
                        <div 
                          className={`h-full rounded-full ${
                            model.confidence >= 0.8 ? 'bg-green-500' :
                            model.confidence >= 0.6 ? 'bg-blue-500' :
                            model.confidence >= 0.4 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${model.confidence * 100}%` }}
                        />
                      </div>
                      
                      {/* Comparison to average */}
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>0%</span>
                        <div className="flex items-center space-x-1">
                          {model.confidence > uncertaintyData.confidence_statistics.average ? (
                            <TrendingUp className="w-3 h-3 text-green-500" />
                          ) : model.confidence < uncertaintyData.confidence_statistics.average ? (
                            <TrendingDown className="w-3 h-3 text-red-500" />
                          ) : (
                            <Minus className="w-3 h-3 text-gray-400" />
                          )}
                          <span>
                            {model.confidence > uncertaintyData.confidence_statistics.average ? 'Trên' : 
                             model.confidence < uncertaintyData.confidence_statistics.average ? 'Dưới' : 'Bằng'} TB
                          </span>
                        </div>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            
            {/* Model Agreement Analysis */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <h5 className="font-semibold mb-2 text-blue-800">Phân tích đồng thuận</h5>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-blue-700">Mô hình đồng ý:</span>
                  <div className="font-mono text-blue-900">
                    {modelPredictions.filter(m => m.prediction === modelPredictions[0]?.prediction).length}/{modelPredictions.length}
                  </div>
                </div>
                <div>
                  <span className="text-blue-700">Độ tin cậy trung bình:</span>
                  <div className="font-mono text-blue-900">
                    {Math.round(modelPredictions.reduce((sum, m) => sum + m.confidence, 0) / modelPredictions.length * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UncertaintyVisualization;