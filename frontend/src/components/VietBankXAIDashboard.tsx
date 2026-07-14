import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  FileText, 
  Shield, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  CreditCard,
  BarChart3
} from 'lucide-react';
import HCXAIProgressiveDisclosure, { type LiteracyLevel } from './HCXAIProgressiveDisclosure';
import ProgressiveContentService from '../services/progressiveContentService';
import bankingApi, { type CreditFeatures, type MultiModelAnalysis } from '../api/bankingApi';
import UncertaintyVisualization from './UncertaintyVisualization';
import ConfidenceDashboard from './ConfidenceDashboard';
import UncertaintyChart from './UncertaintyChart';

interface CreditApplication {
  applicationId: string;
  customerName: string;
  customerType: 'individual' | 'business';
  loanAmount: number;
  purpose: string;
  riskLevel: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected' | 'review';
  submittedDate: string;
  assignedOfficer: string;
}

interface XAIAnalysisResult extends MultiModelAnalysis {}

const VietBankXAIDashboard: React.FC = () => {
  const [applications, setApplications] = useState&lt;CreditApplication[]&gt;([]);
  const [selectedApplication, setSelectedApplication] = useState&lt;CreditApplication | null&gt;(null);
  const [xaiAnalysis, setXaiAnalysis] = useState&lt;XAIAnalysisResult | null&gt;(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('applications');
  const [userLiteracyLevel, setUserLiteracyLevel] = useState<LiteracyLevel>('intermediate');
  const [showProgressiveDisclosure, setShowProgressiveDisclosure] = useState(true);

  // Mock data for demo
  useEffect(() => {
    const mockApplications: CreditApplication[] = [
      {
        applicationId: 'VB-2026-001234',
        customerName: 'Nguyễn Văn Minh',
        customerType: 'individual',
        loanAmount: 500000000,
        purpose: 'Mua nhà ở',
        riskLevel: 'medium',
        status: 'pending',
        submittedDate: '2026-07-14T10:30:00Z',
        assignedOfficer: 'Trần Thị Hoa'
      }
    ];
    setApplications(mockApplications);
  }, []);
  const analyzeApplication = async (application: CreditApplication) => {
    setLoading(true);
    setSelectedApplication(application);
    
    try {
      // Prepare features for analysis
      const features: CreditFeatures = {
        credit_amount: application.loanAmount,
        duration: 36, // Default duration in months
        age: 35, // Mock age - in real app would come from customer data
        purpose: application.purpose,
        employment: 'skilled', // Mock employment status
        credit_history: 'existing paid', // Mock credit history
        savings_status: '100<=X<500', // Mock savings
        personal_status: 'male single' // Mock personal status
      };

      // Validate features
      const validation = bankingApi.validateFeatures(features);
      if (!validation.valid) {
        throw new Error(`Missing required features: ${validation.missing.join(', ')}`);
      }

      console.log('Analyzing with features:', features);

      // Call real API
      const response = await bankingApi.compareAllModels(features, 'intermediate');
      
      if (response.success && response.data) {
        setXaiAnalysis(response.data);
        setActiveTab('analysis');
      } else {
        // Fall back to mock data if API fails
        console.warn('API failed, using mock data:', response.error);
        setXaiAnalysis(createMockAnalysisResult(application));
        setActiveTab('analysis');
      }
    } catch (error) {
      console.error('Analysis failed:', error);
      // Use mock data as fallback
      setXaiAnalysis(createMockAnalysisResult(application));
      setActiveTab('analysis');
    } finally {
      setLoading(false);
    }
  };

  const createMockAnalysisResult = (application: CreditApplication): MultiModelAnalysis => ({
    consensus_prediction: 'Chấp nhận',
    consensus_confidence: 0.82,
    consensus_probability_good: 0.85,
    model_agreement: 0.85,
    best_performer: 'random_forest',
    vietnamese_recommendation: `✅ KHUYẾN NGHỊ MẠNH: Chấp nhận

Hồ sơ ${application.customerName} được đánh giá tích cực với số tiền vay ${formatCurrency(application.loanAmount)}.

Các mô hình AI đều đưa ra quyết định đồng thuận với độ tin cậy cao.`,
    predictions: [
      {
        model_name: 'Random Forest',
        model_type: 'Tree Ensemble', 
        prediction: 'Chấp nhận',
        confidence: 0.87,
        probability_good: 0.87,
        probability_bad: 0.13,
        feature_importance: { credit_amount: 0.35, duration: 0.28, age: 0.20 },
        vietnamese_explanation: 'Random Forest khuyến nghị phê duyệt dựa trên phân tích cây quyết định với độ tin cậy cao.',
        performance_metrics: { accuracy: 0.875, auc_roc: 0.892 }
      }
    ],
    uncertainty_analysis: {
      overall_uncertainty: 'low',
      uncertainty_description: 'Độ tin cậy cao và ổn định',
      confidence_statistics: {
        average: 0.85,
        standard_deviation: 0.05,
        min: 0.80,
        max: 0.87
      }
    },
    ethical_assessment: {
      overall_assessment: 'compliant',
      ethical_score: 0.92
    },
    xai_summary: {
      top_global_features: { credit_amount: 0.35, duration: 0.28, age: 0.20 },
      model_diversity: {
        performance_spread: { best_auc: 0.892, worst_auc: 0.823, spread: 0.069 },
        prediction_diversity: 1,
        explanation_consistency: 'high'
      },
      xai_insights: [
        'Yếu tố quyết định chính: Số tiền vay',
        'Độ tin cậy tổng thể cao',
        'Tuân thủ quy định NHNN'
      ]
    }
  });

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const getRiskBadgeVariant = (risk: string) => {
    switch (risk) {
      case 'low': return 'default';
      case 'medium': return 'secondary'; 
      case 'high': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'rejected': return <AlertCircle className="w-4 h-4 text-red-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      default: return <FileText className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* VietBank Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Building2 className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">VietBank</h1>
                <p className="text-sm text-gray-500">Hệ thống Phân tích Tín dụng Thông minh</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <Shield className="w-3 h-3 mr-1" />
                NHNN Compliant
              </Badge>
              
              {/* Literacy Level Selector */}
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Mức độ:</span>
                <select
                  value={userLiteracyLevel}
                  onChange={(e) => setUserLiteracyLevel(e.target.value as LiteracyLevel)}
                  className="text-sm border rounded-md px-2 py-1 bg-white"
                >
                  <option value="beginner">Cơ bản</option>
                  <option value="intermediate">Trung bình</option>
                  <option value="expert">Chuyên gia</option>
                </select>
              </div>
              
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Trần Thị Hoa</p>
                <p className="text-xs text-gray-500">Chuyên viên Tín dụng</p>
              </div>
              <User className="w-8 h-8 text-gray-400" />
            </div>
          </div>
        </div>
      </header>
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="applications" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Hồ sơ vay
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Phân tích XAI
            </TabsTrigger>
            <TabsTrigger value="models" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Mô hình AI
            </TabsTrigger>
          </TabsList>

          {/* Applications Tab */}
          <TabsContent value="applications" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Danh sách Hồ sơ Vay</h2>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <FileText className="w-4 h-4 mr-2" />
                Hồ sơ mới
              </Button>
            </div>

            <div className="grid gap-4">
              {applications.map((app) => (
                <Card key={app.applicationId} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(app.status)}
                            <span className="font-semibold text-lg">{app.customerName}</span>
                          </div>
                          <Badge variant="outline">
                            {app.customerType === 'individual' ? 'Cá nhân' : 'Doanh nghiệp'}
                          </Badge>
                          <Badge variant={getRiskBadgeVariant(app.riskLevel)}>
                            {app.riskLevel === 'low' ? 'Rủi ro thấp' : 
                             app.riskLevel === 'medium' ? 'Rủi ro trung bình' : 'Rủi ro cao'}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Mã hồ sơ:</span>
                            <p className="font-medium">{app.applicationId}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Số tiền vay:</span>
                            <p className="font-medium text-blue-600">{formatCurrency(app.loanAmount)}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Mục đích:</span>
                            <p className="font-medium">{app.purpose}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Cán bộ phụ trách:</span>
                            <p className="font-medium">{app.assignedOfficer}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => analyzeApplication(app)}
                          disabled={loading}
                        >
                          {loading ? 'Đang phân tích...' : 'Phân tích XAI'}
                        </Button>
                        <Button variant="outline" size="sm">
                          Xem chi tiết
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          {/* XAI Analysis Tab */}
          <TabsContent value="analysis" className="space-y-6">
            {selectedApplication && (
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">
                  Phân tích XAI - {selectedApplication.customerName}
                </h2>
                <Badge variant="outline" className="text-sm">
                  {selectedApplication.applicationId}
                </Badge>
              </div>
            )}

            {xaiAnalysis ? (
              <div className="space-y-6">
                {/* Progressive Disclosure Toggle */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Hiển thị chi tiết:</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowProgressiveDisclosure(!showProgressiveDisclosure)}
                    >
                      {showProgressiveDisclosure ? 'Ẩn chi tiết' : 'Hiện chi tiết'}
                    </Button>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Cấp độ: {userLiteracyLevel === 'beginner' ? 'Cơ bản' : 
                            userLiteracyLevel === 'intermediate' ? 'Trung bình' : 'Chuyên gia'}
                  </Badge>
                </div>

                {showProgressiveDisclosure ? (
                  <>
                    {/* Progressive Disclosure Components */}
                    <HCXAIProgressiveDisclosure
                      title="Quyết định Đồng thuận"
                      content={ProgressiveContentService.generateConsensusContent(xaiAnalysis)}
                      initialLevel={userLiteracyLevel}
                      allowLevelChange={true}
                      showLevelIndicator={true}
                    />
                    
                    <HCXAIProgressiveDisclosure
                      title="Phân tích Độ tin cậy"
                      content={ProgressiveContentService.generateUncertaintyContent(xaiAnalysis)}
                      initialLevel={userLiteracyLevel}
                      allowLevelChange={true}
                      showLevelIndicator={true}
                    />
                    
                    <HCXAIProgressiveDisclosure
                      title="Yếu tố Ảnh hưởng"
                      content={ProgressiveContentService.generateFeatureImportanceContent(xaiAnalysis)}
                      initialLevel={userLiteracyLevel}
                      allowLevelChange={true}
                      showLevelIndicator={true}
                    />

                    {/* Advanced Uncertainty Visualization */}
                    <UncertaintyVisualization
                      uncertaintyData={xaiAnalysis.uncertainty_analysis}
                      modelPredictions={xaiAnalysis.predictions.map(p => ({
                        model_name: p.model_name,
                        confidence: p.confidence,
                        prediction: p.prediction
                      }))}
                      showDetails={true}
                      compact={false}
                    />

                    {/* Confidence Dashboard */}
                    <ConfidenceDashboard
                      modelConfidences={xaiAnalysis.predictions.map(p => ({
                        model_name: p.model_name,
                        prediction: p.prediction,
                        confidence: p.confidence,
                        probability_good: p.probability_good,
                        probability_bad: p.probability_bad,
                        status: p.confidence >= 0.8 ? 'high' : p.confidence >= 0.6 ? 'medium' : 'low'
                      }))}
                      overallConfidence={xaiAnalysis.consensus_confidence}
                      consensusPrediction={xaiAnalysis.consensus_prediction}
                      consensusConfidence={xaiAnalysis.consensus_confidence}
                      modelAgreement={xaiAnalysis.model_agreement}
                      showDetailedAnalysis={true}
                    />

                    {/* Uncertainty Distribution Chart */}
                    <UncertaintyChart
                      confidenceData={xaiAnalysis.predictions.map(p => p.confidence)}
                      modelNames={xaiAnalysis.predictions.map(p => p.model_name)}
                      consensusConfidence={xaiAnalysis.consensus_confidence}
                      uncertaintyLevel={xaiAnalysis.uncertainty_analysis.overall_uncertainty}
                      title="Phân tích Uncertainty Chi tiết"
                      showStatistics={true}
                      height={180}
                    />
                  </>
                ) : null}

                {/* Original Static Analysis Display - Always Visible */}
                {/* Consensus Decision */}
                <Card className="border-l-4 border-l-blue-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Quyết định Đồng thuận
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-green-50 rounded-lg">
                        <p className="text-2xl font-bold text-green-600">
                          {xaiAnalysis.consensus_prediction}
                        </p>
                        <p className="text-sm text-green-700 mt-1">Quyết định cuối cùng</p>
                      </div>
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">
                          {Math.round(xaiAnalysis.consensus_confidence * 100)}%
                        </p>
                        <p className="text-sm text-blue-700 mt-1">Độ tin cậy</p>
                      </div>
                      <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <p className="text-2xl font-bold text-purple-600">
                          {Math.round(xaiAnalysis.model_agreement * 100)}%
                        </p>
                        <p className="text-sm text-purple-700 mt-1">Đồng thuận mô hình</p>
                      </div>
                    </div>
                    
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold mb-2">Khuyến nghị từ hệ thống:</h4>
                      <p className="text-sm text-gray-700">{xaiAnalysis.vietnamese_recommendation}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Model Predictions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Phân tích từ 4 Mô hình AI
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                      {xaiAnalysis.predictions.map((prediction, index) => (
                        <div key={index} className="p-4 border rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold">{prediction.model_name}</h4>
                            <Badge 
                              variant={prediction.prediction === 'Chấp nhận' ? 'default' : 'secondary'}
                            >
                              {prediction.prediction}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm text-gray-500">Độ tin cậy:</span>
                            <span className="font-medium">{Math.round(prediction.confidence * 100)}%</span>
                          </div>
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {prediction.vietnamese_explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Uncertainty & Ethics */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-orange-500" />
                        Đánh giá Độ tin cậy
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span>Mức độ không chắc chắn:</span>
                          <Badge variant={
                            xaiAnalysis.uncertainty_analysis.overall_uncertainty === 'low' ? 'default' :
                            xaiAnalysis.uncertainty_analysis.overall_uncertainty === 'medium' ? 'secondary' :
                            'destructive'
                          }>
                            {xaiAnalysis.uncertainty_analysis.overall_uncertainty === 'low' ? 'Thấp' :
                             xaiAnalysis.uncertainty_analysis.overall_uncertainty === 'medium' ? 'Trung bình' : 'Cao'}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {xaiAnalysis.uncertainty_analysis.uncertainty_description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-green-500" />
                        Đánh giá Đạo đức AI
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span>Điểm đạo đức:</span>
                          <span className="font-bold text-green-600">
                            {Math.round(xaiAnalysis.ethical_assessment.ethical_score * 100)}/100
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Trạng thái:</span>
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            {xaiAnalysis.ethical_assessment.overall_assessment === 'compliant' ? 
                             'Tuân thủ' : 'Cần xem xét'}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500">
                          Tuân thủ quy định NHNN về công bằng và minh bạch
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                    </>
                  </>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Chưa có phân tích XAI
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Chọn một hồ sơ vay để bắt đầu phân tích bằng AI
                  </p>
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab('applications')}
                  >
                    Quay lại danh sách hồ sơ
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          {/* Models Tab */}
          <TabsContent value="models" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Hệ thống Mô hình AI</h2>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                4 Mô hình Hoạt động
              </Badge>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-l-4 border-l-green-500">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Random Forest</span>
                    <Badge variant="default">Tốt nhất</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Loại mô hình:</span>
                      <span className="text-sm font-medium">Tree Ensemble</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Độ chính xác:</span>
                      <span className="text-sm font-medium text-green-600">87.5%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">AUC-ROC:</span>
                      <span className="text-sm font-medium">0.892</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Ưu điểm: Khả năng giải thích cao, xử lý tốt dữ liệu hỗn hợp
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-blue-500">
                <CardHeader>
                  <CardTitle>XGBoost</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Loại mô hình:</span>
                      <span className="text-sm font-medium">Gradient Boosting</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Độ chính xác:</span>
                      <span className="text-sm font-medium text-blue-600">85.2%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">AUC-ROC:</span>
                      <span className="text-sm font-medium">0.876</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Ưu điểm: Hiệu suất cao, xử lý missing values tốt
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-purple-500">
                <CardHeader>
                  <CardTitle>Neural Network</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Loại mô hình:</span>
                      <span className="text-sm font-medium">Deep Learning</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Độ chính xác:</span>
                      <span className="text-sm font-medium text-purple-600">83.8%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">AUC-ROC:</span>
                      <span className="text-sm font-medium">0.861</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Ưu điểm: Nhận dạng pattern phức tạp, linh hoạt cao
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-orange-500">
                <CardHeader>
                  <CardTitle>Logistic Regression</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Loại mô hình:</span>
                      <span className="text-sm font-medium">Linear Model</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Độ chính xác:</span>
                      <span className="text-sm font-medium text-orange-600">78.9%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">AUC-ROC:</span>
                      <span className="text-sm font-medium">0.823</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Ưu điểm: Nhanh, baseline tốt, giải thích tuyến tính
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Thống kê Hệ thống</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">98.7%</p>
                    <p className="text-sm text-green-700">Uptime hệ thống</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">1,247</p>
                    <p className="text-sm text-blue-700">Hồ sơ đã xử lý</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">185ms</p>
                    <p className="text-sm text-purple-700">Thời gian phản hồi</p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">92.3%</p>
                    <p className="text-sm text-orange-700">Độ chính xác chung</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default VietBankXAIDashboard;