import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';

interface ConfidenceMetric {
  name: string;
  value: number;
  threshold?: number;
  status: 'good' | 'warning' | 'critical';
  description: string;
}

interface ModelConfidence {
  model_name: string;
  prediction: string;
  confidence: number;
  probability_good: number;
  probability_bad: number;
  status: 'high' | 'medium' | 'low';
}

interface ConfidenceDashboardProps {
  modelConfidences: ModelConfidence[];
  overallConfidence: number;
  consensusPrediction: string;
  consensusConfidence: number;
  modelAgreement: number;
  showDetailedAnalysis?: boolean;
  className?: string;
}

const ConfidenceDashboard: React.FC<ConfidenceDashboardProps> = ({
  modelConfidences,
  overallConfidence,
  consensusPrediction,
  consensusConfidence,
  modelAgreement,
  showDetailedAnalysis = true,
  className = ''
}) => {
  const [activeView, setActiveView] = useState<'overview' | 'models' | 'analysis'>('overview');

  // Calculate confidence metrics
  const confidenceMetrics = useMemo(() => {
    const confidences = modelConfidences.map(m => m.confidence);
    const mean = confidences.reduce((sum, c) => sum + c, 0) / confidences.length;
    const variance = confidences.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / confidences.length;
    const stdDev = Math.sqrt(variance);
    
    const metrics: ConfidenceMetric[] = [
      {
        name: 'Consensus Confidence',
        value: consensusConfidence,
        threshold: 0.7,
        status: consensusConfidence >= 0.8 ? 'good' : consensusConfidence >= 0.6 ? 'warning' : 'critical',
        description: 'Độ tin cậy quyết định đồng thuận'
      },
      {
        name: 'Model Agreement',
        value: modelAgreement,
        threshold: 0.75,
        status: modelAgreement >= 0.8 ? 'good' : modelAgreement >= 0.6 ? 'warning' : 'critical',
        description: 'Mức độ đồng thuận giữa các mô hình'
      },
      {
        name: 'Stability Score',
        value: 1 - (stdDev / mean),
        threshold: 0.8,
        status: (1 - (stdDev / mean)) >= 0.8 ? 'good' : (1 - (stdDev / mean)) >= 0.6 ? 'warning' : 'critical',
        description: 'Độ ổn định dự đoán'
      },
      {
        name: 'Risk Assessment',
        value: overallConfidence,
        threshold: 0.75,
        status: overallConfidence >= 0.8 ? 'good' : overallConfidence >= 0.65 ? 'warning' : 'critical',
        description: 'Đánh giá rủi ro tổng thể'
      }
    ];

    return metrics;
  }, [modelConfidences, overallConfidence, consensusConfidence, modelAgreement]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'critical': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Target className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getModelStatusBadge = (confidence: number) => {
    if (confidence >= 0.8) return { variant: 'default' as const, label: 'Cao', color: 'bg-green-100 text-green-800' };
    if (confidence >= 0.6) return { variant: 'secondary' as const, label: 'Trung bình', color: 'bg-blue-100 text-blue-800' };
    return { variant: 'outline' as const, label: 'Thấp', color: 'bg-red-100 text-red-800' };
  };

  const getOverallAssessment = () => {
    const goodMetrics = confidenceMetrics.filter(m => m.status === 'good').length;
    const totalMetrics = confidenceMetrics.length;
    
    if (goodMetrics === totalMetrics) {
      return { 
        status: 'excellent', 
        label: 'Xuất sắc', 
        description: 'Tất cả các chỉ số đều ở mức tốt',
        icon: <CheckCircle className="w-5 h-5 text-green-600" />,
        color: 'text-green-800 bg-green-100 border-green-200'
      };
    } else if (goodMetrics >= totalMetrics * 0.75) {
      return { 
        status: 'good', 
        label: 'Tốt', 
        description: 'Hầu hết các chỉ số đều ở mức tốt',
        icon: <Target className="w-5 h-5 text-blue-600" />,
        color: 'text-blue-800 bg-blue-100 border-blue-200'
      };
    } else if (goodMetrics >= totalMetrics * 0.5) {
      return { 
        status: 'moderate', 
        label: 'Vừa phải', 
        description: 'Một số chỉ số cần chú ý',
        icon: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
        color: 'text-yellow-800 bg-yellow-100 border-yellow-200'
      };
    } else {
      return { 
        status: 'concerning', 
        label: 'Cần chú ý', 
        description: 'Nhiều chỉ số ở mức cảnh báo',
        icon: <XCircle className="w-5 h-5 text-red-600" />,
        color: 'text-red-800 bg-red-100 border-red-200'
      };
    }
  };

  const overallAssessment = getOverallAssessment();

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Dashboard Độ tin cậy
          </CardTitle>
          <div className={`px-3 py-1 rounded-lg border flex items-center gap-2 ${overallAssessment.color}`}>
            {overallAssessment.icon}
            <span className="font-medium">{overallAssessment.label}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* View Toggle */}
        {showDetailedAnalysis && (
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <Button
              variant={activeView === 'overview' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('overview')}
              className="flex-1"
            >
              <Eye className="w-4 h-4 mr-1" />
              Tổng quan
            </Button>
            <Button
              variant={activeView === 'models' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('models')}
              className="flex-1"
            >
              <PieChart className="w-4 h-4 mr-1" />
              Mô hình
            </Button>
            <Button
              variant={activeView === 'analysis' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('analysis')}
              className="flex-1"
            >
              <Activity className="w-4 h-4 mr-1" />
              Phân tích
            </Button>
          </div>
        )}

        {/* Overview */}
        {activeView === 'overview' && (
          <div className="space-y-4">
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {confidenceMetrics.map((metric, index) => (
                <div key={index} className="p-4 bg-white border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(metric.status)}
                      <span className="font-medium">{metric.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold">
                        {Math.round(metric.value * 100)}%
                      </div>
                    </div>
                  </div>
                  
                  <Progress 
                    value={metric.value * 100} 
                    className="mb-2"
                  />
                  
                  <div className="text-sm text-gray-600">
                    {metric.description}
                  </div>
                  
                  {metric.threshold && (
                    <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                      <span>Ngưỡng: {Math.round(metric.threshold * 100)}%</span>
                      <Badge variant="outline" className={getStatusColor(metric.status)}>
                        {metric.status === 'good' ? 'Đạt' : 
                         metric.status === 'warning' ? 'Cảnh báo' : 'Chưa đạt'}
                      </Badge>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Overall Assessment */}
            <div className={`p-4 rounded-lg border ${overallAssessment.color}`}>
              <div className="flex items-start space-x-3">
                {overallAssessment.icon}
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">
                    Đánh giá tổng thể: {overallAssessment.label}
                  </h4>
                  <p className="text-sm mb-2">{overallAssessment.description}</p>
                  
                  <div className="text-sm">
                    <strong>Quyết định:</strong> {consensusPrediction} với độ tin cậy {Math.round(consensusConfidence * 100)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Models View */}
        {activeView === 'models' && (
          <div className="space-y-4">
            <div className="grid gap-4">
              {modelConfidences.map((model, index) => {
                const statusBadge = getModelStatusBadge(model.confidence);
                
                return (
                  <div key={index} className="p-4 bg-white border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-medium">{model.model_name}</div>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          variant={model.prediction === 'Chấp nhận' ? 'default' : 'secondary'}
                        >
                          {model.prediction}
                        </Badge>
                        <Badge className={statusBadge.color}>
                          {statusBadge.label}
                        </Badge>
                      </div>
                    </div>
                    
                    {/* Confidence Visualization */}
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Độ tin cậy tổng thể</span>
                          <span className="font-mono">{Math.round(model.confidence * 100)}%</span>
                        </div>
                        <Progress value={model.confidence * 100} />
                      </div>
                      
                      {/* Probability Breakdown */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="text-center p-2 bg-green-50 rounded">
                          <div className="text-sm text-green-700">Chấp nhận</div>
                          <div className="font-bold text-green-800">
                            {Math.round(model.probability_good * 100)}%
                          </div>
                        </div>
                        <div className="text-center p-2 bg-red-50 rounded">
                          <div className="text-sm text-red-700">Từ chối</div>
                          <div className="font-bold text-red-800">
                            {Math.round(model.probability_bad * 100)}%
                          </div>
                        </div>
                      </div>
                      
                      {/* Comparison to Consensus */}
                      <div className="text-xs text-gray-600 flex items-center justify-between">
                        <span>So với consensus:</span>
                        <div className="flex items-center space-x-1">
                          {model.confidence > consensusConfidence ? (
                            <>
                              <TrendingUp className="w-3 h-3 text-green-500" />
                              <span className="text-green-600">
                                +{Math.round((model.confidence - consensusConfidence) * 100)}%
                              </span>
                            </>
                          ) : model.confidence < consensusConfidence ? (
                            <>
                              <TrendingDown className="w-3 h-3 text-red-500" />
                              <span className="text-red-600">
                                {Math.round((model.confidence - consensusConfidence) * 100)}%
                              </span>
                            </>
                          ) : (
                            <span className="text-gray-500">Bằng consensus</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Model Comparison Summary */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold mb-3 text-blue-800">Tóm tắt so sánh mô hình</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {modelConfidences.length}
                  </div>
                  <div className="text-sm text-blue-700">Tổng số mô hình</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {modelConfidences.filter(m => m.status === 'high').length}
                  </div>
                  <div className="text-sm text-green-700">Tin cậy cao</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {modelConfidences.filter(m => m.status === 'medium').length}
                  </div>
                  <div className="text-sm text-yellow-700">Tin cậy vừa</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {modelConfidences.filter(m => m.status === 'low').length}
                  </div>
                  <div className="text-sm text-red-700">Tin cậy thấp</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analysis View */}
        {activeView === 'analysis' && (
          <div className="space-y-4">
            {/* Statistical Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white border rounded-lg">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  Phân tích thống kê
                </h4>
                <div className="space-y-3 text-sm">
                  {(() => {
                    const confidences = modelConfidences.map(m => m.confidence);
                    const mean = confidences.reduce((sum, c) => sum + c, 0) / confidences.length;
                    const variance = confidences.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / confidences.length;
                    const stdDev = Math.sqrt(variance);
                    const min = Math.min(...confidences);
                    const max = Math.max(...confidences);
                    
                    return (
                      <>
                        <div className="flex justify-between">
                          <span>Trung bình:</span>
                          <span className="font-mono">{mean.toFixed(3)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Độ lệch chuẩn:</span>
                          <span className="font-mono">{stdDev.toFixed(3)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Min - Max:</span>
                          <span className="font-mono">{min.toFixed(3)} - {max.toFixed(3)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Khoảng biến thiên:</span>
                          <span className="font-mono">{(max - min).toFixed(3)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Hệ số biến thiên:</span>
                          <span className="font-mono">{(stdDev / mean).toFixed(3)}</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="p-4 bg-white border rounded-lg">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  Đánh giá đồng thuận
                </h4>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Model Agreement:</span>
                    <span className="font-mono">{modelAgreement.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Consensus Confidence:</span>
                    <span className="font-mono">{consensusConfidence.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Prediction Consistency:</span>
                    <span className="font-mono">
                      {Math.round(modelConfidences.filter(m => m.prediction === consensusPrediction).length / modelConfidences.length * 100)}%
                    </span>
                  </div>
                  
                  {/* Consensus Strength Indicator */}
                  <div className="mt-4 p-2 bg-gray-50 rounded">
                    <div className="text-xs text-gray-600 mb-1">Độ mạnh đồng thuận</div>
                    <Progress value={modelAgreement * 100} />
                    <div className="text-xs text-gray-500 mt-1">
                      {modelAgreement >= 0.8 ? 'Đồng thuận mạnh' :
                       modelAgreement >= 0.6 ? 'Đồng thuận vừa' : 'Đồng thuận yếu'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Assessment Matrix */}
            <div className="p-4 bg-white border rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Ma trận đánh giá rủi ro
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Tiêu chí</th>
                      <th className="text-center p-2">Giá trị</th>
                      <th className="text-center p-2">Ngưỡng</th>
                      <th className="text-center p-2">Trạng thái</th>
                      <th className="text-center p-2">Rủi ro</th>
                    </tr>
                  </thead>
                  <tbody>
                    {confidenceMetrics.map((metric, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">{metric.name}</td>
                        <td className="text-center p-2 font-mono">
                          {Math.round(metric.value * 100)}%
                        </td>
                        <td className="text-center p-2 font-mono">
                          {metric.threshold ? `${Math.round(metric.threshold * 100)}%` : 'N/A'}
                        </td>
                        <td className="text-center p-2">
                          <Badge className={getStatusColor(metric.status)}>
                            {metric.status === 'good' ? 'Tốt' : 
                             metric.status === 'warning' ? 'Cảnh báo' : 'Kém'}
                          </Badge>
                        </td>
                        <td className="text-center p-2">
                          <span className={`text-xs ${
                            metric.status === 'good' ? 'text-green-600' :
                            metric.status === 'warning' ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {metric.status === 'good' ? 'Thấp' : 
                             metric.status === 'warning' ? 'Vừa' : 'Cao'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recommendations */}
            <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
              <h4 className="font-semibold mb-2 text-yellow-800">Khuyến nghị</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                {overallAssessment.status === 'excellent' ? (
                  <>
                    <li>• Tất cả chỉ số đều tốt - có thể tiến hành quyết định</li>
                    <li>• Duy trì quy trình hiện tại</li>
                  </>
                ) : overallAssessment.status === 'good' ? (
                  <>
                    <li>• Hệ thống hoạt động tốt - có thể tin cậy vào quyết định</li>
                    <li>• Theo dõi các chỉ số cảnh báo</li>
                  </>
                ) : overallAssessment.status === 'moderate' ? (
                  <>
                    <li>• Cần xem xét các chỉ số cảnh báo</li>
                    <li>• Có thể cần đánh giá thêm từ chuyên gia</li>
                    <li>• Tăng cường giám sát</li>
                  </>
                ) : (
                  <>
                    <li>• Nhiều chỉ số ở mức cảnh báo - cần xem xét kỹ</li>
                    <li>• Khuyến nghị đánh giá thủ công</li>
                    <li>• Xem xét thu thập thêm dữ liệu</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ConfidenceDashboard;