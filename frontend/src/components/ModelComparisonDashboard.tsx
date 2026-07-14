import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

// Simple icon components
const AlertTriangle = ({ className }: { className?: string }) => <span className={className}>⚠️</span>;
const CheckCircle = ({ className }: { className?: string }) => <span className={className}>✅</span>;
const BarChart3 = ({ className }: { className?: string }) => <span className={className}>📊</span>;
const Brain = ({ className }: { className?: string }) => <span className={className}>🧠</span>;
const Zap = ({ className }: { className?: string }) => <span className={className}>⚡</span>;
const Target = ({ className }: { className?: string }) => <span className={className}>🎯</span>;

interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  auc_roc: number;
}

interface ModelInfo {
  name: string;
  display_name: string;
  type: string;
  description: string;
  strengths: string[];
  use_cases: string[];
  metrics: ModelMetrics;
  rank: number;
}

interface ModelPrediction {
  model_name: string;
  model_type: string;
  prediction: string;
  confidence: number;
  probability_scores: { denied: number; approved: number };
  feature_importance: { [key: string]: number };
  explanation: string;
  performance_metrics: ModelMetrics;
}

interface XAIData {
  [key: string]: {
    explanation: string;
    feature_importance: { [key: string]: number };
    confidence: number;
    prediction: string;
    model_type: string;
  };
  cross_model_analysis?: {
    consensus: {
      prediction: string;
      agreement: number;
      confidence: number;
    };
    explanation_diversity: any;
    global_insights: string[];
    top_features_consensus: { [key: string]: number };
  };
}

const ModelComparisonDashboard: React.FC = () => {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [predictions, setPredictions] = useState<ModelPrediction[]>([]);
  const [xaiData, setXaiData] = useState<XAIData>({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('benchmark');
  const [literacyLevel, setLiteracyLevel] = useState('intermediate');
  
  // Mock features for demonstration
  const [features] = useState({
    duration: 24,
    credit_amount: 5000,
    installment_commitment: 2,
    age: 35,
    residence_since: 3,
    existing_credits: 1,
    num_dependents: 1,
    checking_status: '0<=X<200',
    credit_history: 'existing paid',
    purpose: 'car',
    savings_status: '<100',
    employment: '1<=X<4',
    personal_status: 'male single',
    other_debtors: 'none',
    property: 'car',
    other_installment_plans: 'none',
    housing: 'own',
    job: 'skilled',
    telephone: 'yes',
    foreign_worker: 'yes'
  });

  useEffect(() => {
    loadModelBenchmark();
  }, []);

  const loadModelBenchmark = async () => {
    try {
      const response = await fetch('/api/models/benchmark');
      const data = await response.json();
      
      if (data.error) {
        console.error('Benchmark error:', data.error);
        return;
      }
      
      setModels(data.models || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load benchmark:', error);
      setLoading(false);
    }
  };

  const runModelComparison = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/models/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          features,
          literacy_level: literacyLevel
        })
      });
      
      const data = await response.json();
      
      if (data.error) {
        console.error('Comparison error:', data.error);
        return;
      }
      
      setPredictions(data.predictions || []);
      setActiveTab('predictions');
    } catch (error) {
      console.error('Failed to run comparison:', error);
    } finally {
      setLoading(false);
    }
  };

  const runXAIAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/models/xai-comparison', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          features,
          literacy_level: literacyLevel
        })
      });
      
      const data = await response.json();
      
      if (data.error) {
        console.error('XAI error:', data.error);
        return;
      }
      
      setXaiData(data);
      setActiveTab('xai');
    } catch (error) {
      console.error('Failed to run XAI analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const getModelIcon = (modelType: string) => {
    switch (modelType.toLowerCase()) {
      case 'tree ensemble': return <BarChart3 className="w-5 h-5" />;
      case 'gradient boosting': return <Zap className="w-5 h-5" />;
      case 'deep learning': return <Brain className="w-5 h-5" />;
      case 'linear model': return <Target className="w-5 h-5" />;
      default: return <CheckCircle className="w-5 h-5" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const renderBenchmarkTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold">Model Performance Benchmark</h3>
          <p className="text-gray-600">Compare 4 AI models for loan approval prediction</p>
        </div>
        <Badge variant="secondary">{models.length} Models Trained</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {models.map((model) => (
          <Card key={model.name} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getModelIcon(model.type)}
                  <CardTitle className="text-lg">{model.display_name}</CardTitle>
                </div>
                <Badge variant={model.rank === 1 ? "default" : "secondary"}>
                  #{model.rank}
                </Badge>
              </div>
              <p className="text-sm text-gray-600">{model.type}</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-sm">Accuracy:</span>
                  <span className="font-mono">{model.metrics.accuracy.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">AUC-ROC:</span>
                  <span className="font-mono">{model.metrics.auc_roc.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">F1-Score:</span>
                  <span className="font-mono">{model.metrics.f1_score.toFixed(3)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Strengths:</p>
                <div className="flex flex-wrap gap-1">
                  {model.strengths.slice(0, 2).map((strength, idx) => (
                    <Badge key={idx} variant="outline" className="text-xs">
                      {strength}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-4">
        <Button onClick={runModelComparison} disabled={loading}>
          {loading ? 'Running...' : 'Run Model Comparison'}
        </Button>
        <Button variant="outline" onClick={runXAIAnalysis} disabled={loading}>
          XAI Analysis
        </Button>
      </div>
    </div>
  );

  const renderPredictionsTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold">Multi-Model Predictions</h3>
        <div className="flex gap-2">
          <select
            value={literacyLevel}
            onChange={(e) => setLiteracyLevel(e.target.value)}
            className="px-3 py-1 border rounded"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {predictions.map((pred) => (
          <Card key={pred.model_name}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {getModelIcon(pred.model_type)}
                  <CardTitle>{pred.model_name.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</CardTitle>
                </div>
                <Badge 
                  variant={pred.prediction === 'approved' ? 'default' : 'destructive'}
                >
                  {pred.prediction}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Confidence:</span>
                  <span className={`font-bold ${getConfidenceColor(pred.confidence)}`}>
                    {(pred.confidence * 100).toFixed(1)}%
                  </span>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Explanation:</p>
                  <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                    {pred.explanation}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Top Features:</p>
                  <div className="space-y-1">
                    {Object.entries(pred.feature_importance).slice(0, 3).map(([feature, importance]) => (
                      <div key={feature} className="flex justify-between">
                        <span className="text-sm">{feature}:</span>
                        <span className="text-sm font-mono">{(importance as number).toFixed(3)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="block text-gray-500">Accuracy</span>
                      <span className="font-mono">{pred.performance_metrics.accuracy?.toFixed(3) || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500">Precision</span>
                      <span className="font-mono">{pred.performance_metrics.precision?.toFixed(3) || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="block text-gray-500">AUC-ROC</span>
                      <span className="font-mono">{pred.performance_metrics.auc_roc?.toFixed(3) || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderXAITab = () => {
    if (!xaiData.cross_model_analysis) return null;

    return (
      <div className="space-y-6">
        <h3 className="text-2xl font-bold">XAI Cross-Model Analysis</h3>

        <Card>
          <CardHeader>
            <CardTitle>Consensus Decision</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <span className="block text-sm text-gray-500">Decision</span>
                <Badge 
                  variant={xaiData.cross_model_analysis.consensus.prediction === 'approved' ? 'default' : 'destructive'}
                  className="mt-1"
                >
                  {xaiData.cross_model_analysis.consensus.prediction}
                </Badge>
              </div>
              <div>
                <span className="block text-sm text-gray-500">Agreement</span>
                <span className="text-lg font-bold">
                  {(xaiData.cross_model_analysis.consensus.agreement * 100).toFixed(0)}%
                </span>
              </div>
              <div>
                <span className="block text-sm text-gray-500">Confidence</span>
                <span className="text-lg font-bold">
                  {(xaiData.cross_model_analysis.consensus.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Consensus Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(xaiData.cross_model_analysis.top_features_consensus).map(([feature, importance]) => (
                <div key={feature} className="flex justify-between items-center">
                  <span className="text-sm">{feature}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(importance as number) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-mono w-12 text-right">
                      {(importance as number).toFixed(3)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Key Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {xaiData.cross_model_analysis.global_insights.map((insight, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{insight}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="border-b">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold">AI Model Comparison Dashboard</h2>
            <p className="text-gray-600">Benchmark, compare, and analyze 4 different AI models</p>
          </div>
          <div className="flex items-center gap-2">
            {loading && <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>}
            <Badge variant="outline">Multi-Model HCXAI</Badge>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="benchmark">Model Benchmark</TabsTrigger>
            <TabsTrigger value="predictions">Predictions</TabsTrigger>
            <TabsTrigger value="xai">XAI Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="benchmark">{renderBenchmarkTab()}</TabsContent>
          <TabsContent value="predictions">{renderPredictionsTab()}</TabsContent>
          <TabsContent value="xai">{renderXAITab()}</TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ModelComparisonDashboard;