import React, { useState, useEffect } from 'react';

// Professional Banking UI Colors & Theme
const BANKING_THEME = {
  primary: '#1e3a8a', // Deep blue
  secondary: '#3b82f6', // Blue
  success: '#059669', // Green
  warning: '#d97706', // Amber
  danger: '#dc2626', // Red
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827'
  }
};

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

const BankingModelDashboard: React.FC = () => {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [predictions, setPredictions] = useState<ModelPrediction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [riskLevel, setRiskLevel] = useState('standard');
  const [userRole, setUserRole] = useState('loan_officer');
  
  // Professional banking sample data
  const [currentApplication] = useState({
    applicationId: 'LA-2024-001547',
    customerName: 'Nguyễn Văn A',
    applicationDate: '2024-07-13',
    loanAmount: 500000000, // 500M VND
    purpose: 'Mua nhà ở',
    status: 'Under Review'
  });

  const [applicationFeatures] = useState({
    duration: 360, // 30 years
    credit_amount: 500000,
    installment_commitment: 3,
    age: 35,
    residence_since: 5,
    existing_credits: 1,
    num_dependents: 2,
    checking_status: '>=200',
    credit_history: 'existing paid',
    purpose: 'car',
    savings_status: '100<=X<500',
    employment: '4<=X<7',
    personal_status: 'male married',
    other_debtors: 'none',
    property: 'real_estate',
    other_installment_plans: 'none',
    housing: 'own',
    job: 'skilled',
    telephone: 'yes',
    foreign_worker: 'no'
  });

  useEffect(() => {
    loadModelData();
    runModelAnalysis();
  }, []);

  const loadModelData = async () => {
    try {
      const response = await fetch('/api/models/benchmark');
      const data = await response.json();
      
      if (!data.error) {
        setModels(data.models || []);
      }
    } catch (error) {
      console.error('Failed to load model data:', error);
    }
  };

  const runModelAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/models/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          features: applicationFeatures,
          literacy_level: 'expert'
        })
      });
      
      const data = await response.json();
      
      if (!data.error) {
        setPredictions(data.predictions || []);
      }
    } catch (error) {
      console.error('Failed to run analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const getDecisionColor = (prediction: string) => {
    return prediction === 'approved' ? BANKING_THEME.success : BANKING_THEME.danger;
  };

  const getConfidenceLevel = (confidence: number) => {
    if (confidence >= 0.9) return { level: 'Rất cao', color: BANKING_THEME.success };
    if (confidence >= 0.8) return { level: 'Cao', color: BANKING_THEME.primary };
    if (confidence >= 0.7) return { level: 'Trung bình', color: BANKING_THEME.warning };
    return { level: 'Thấp', color: BANKING_THEME.danger };
  };

  const getRiskAssessment = () => {
    const approvedCount = predictions.filter(p => p.prediction === 'approved').length;
    const totalCount = predictions.length;
    const agreement = totalCount > 0 ? approvedCount / totalCount : 0;

    if (agreement >= 0.8) return { level: 'Thấp', color: BANKING_THEME.success };
    if (agreement >= 0.6) return { level: 'Trung bình', color: BANKING_THEME.warning };
    return { level: 'Cao', color: BANKING_THEME.danger };
  };

  const renderHeader = () => (
    <div style={{
      backgroundColor: BANKING_THEME.primary,
      color: 'white',
      padding: '24px',
      borderRadius: '8px 8px 0 0',
      marginBottom: '0'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0 0 8px 0' }}>
            🏦 Hệ thống Phân tích Tín dụng AI
          </h1>
          <p style={{ fontSize: '16px', opacity: 0.9, margin: 0 }}>
            Phân tích đa mô hình cho quyết định cho vay chuyên nghiệp
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '14px', opacity: 0.8 }}>Người dùng</div>
          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
            {userRole === 'loan_officer' ? 'Cán bộ tín dụng' : 'Quản lý'}
          </div>
        </div>
      </div>
    </div>
  );

  const renderApplicationSummary = () => (
    <div style={{
      backgroundColor: 'white',
      border: `1px solid ${BANKING_THEME.gray[200]}`,
      borderRadius: '8px',
      padding: '24px',
      marginBottom: '24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <h2 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: BANKING_THEME.gray[800],
        borderBottom: `2px solid ${BANKING_THEME.primary}`,
        paddingBottom: '8px'
      }}>
        📋 Thông tin Hồ sơ Vay
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
        <div>
          <div style={{ marginBottom: '12px' }}>
            <strong>Mã hồ sơ:</strong> {currentApplication.applicationId}
          </div>
          <div style={{ marginBottom: '12px' }}>
            <strong>Khách hàng:</strong> {currentApplication.customerName}
          </div>
          <div style={{ marginBottom: '12px' }}>
            <strong>Ngày nộp:</strong> {currentApplication.applicationDate}
          </div>
        </div>
        <div>
          <div style={{ marginBottom: '12px' }}>
            <strong>Số tiền vay:</strong> {formatCurrency(currentApplication.loanAmount)}
          </div>
          <div style={{ marginBottom: '12px' }}>
            <strong>Mục đích:</strong> {currentApplication.purpose}
          </div>
          <div style={{ marginBottom: '12px' }}>
            <strong>Trạng thái:</strong> 
            <span style={{
              backgroundColor: BANKING_THEME.warning,
              color: 'white',
              padding: '4px 8px',
              borderRadius: '4px',
              fontSize: '12px',
              marginLeft: '8px'
            }}>
              {currentApplication.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderModelComparison = () => {
    const risk = getRiskAssessment();
    const consensus = predictions.filter(p => p.prediction === 'approved').length > predictions.length / 2 ? 'CHẤP THUẬN' : 'TỪ CHỐI';
    
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Consensus Decision */}
        <div style={{
          backgroundColor: 'white',
          border: `3px solid ${getDecisionColor(consensus.toLowerCase())}`,
          borderRadius: '12px',
          padding: '24px',
          textAlign: 'center',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ 
            fontSize: '18px', 
            fontWeight: 'bold', 
            marginBottom: '16px',
            color: BANKING_THEME.gray[800]
          }}>
            🎯 Quyết định Đồng thuận
          </h3>
          
          <div style={{
            fontSize: '36px',
            fontWeight: 'bold',
            color: getDecisionColor(consensus.toLowerCase()),
            marginBottom: '16px'
          }}>
            {consensus}
          </div>
          
          <div style={{ marginBottom: '12px' }}>
            <strong>Mức độ rủi ro:</strong> 
            <span style={{ color: risk.color, fontWeight: 'bold', marginLeft: '8px' }}>
              {risk.level}
            </span>
          </div>
          
          <div style={{ 
            fontSize: '14px', 
            color: BANKING_THEME.gray[600],
            padding: '12px',
            backgroundColor: BANKING_THEME.gray[50],
            borderRadius: '8px'
          }}>
            Dựa trên phân tích từ {predictions.length} mô hình AI độc lập
          </div>
        </div>

        {/* Risk Assessment */}
        <div style={{
          backgroundColor: 'white',
          border: `1px solid ${BANKING_THEME.gray[200]}`,
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ 
            fontSize: '18px', 
            fontWeight: 'bold', 
            marginBottom: '16px',
            color: BANKING_THEME.gray[800]
          }}>
            📊 Đánh giá Rủi ro Chi tiết
          </h3>
          
          {predictions.map((pred, index) => {
            const confidence = getConfidenceLevel(pred.confidence);
            return (
              <div key={pred.model_name} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                marginBottom: '8px',
                backgroundColor: BANKING_THEME.gray[50],
                borderRadius: '8px',
                border: `1px solid ${BANKING_THEME.gray[200]}`
              }}>
                <div>
                  <strong>{pred.model_name.replace('_', ' ').toUpperCase()}</strong>
                  <div style={{ fontSize: '12px', color: BANKING_THEME.gray[600] }}>
                    {pred.model_type}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{
                    color: getDecisionColor(pred.prediction),
                    fontWeight: 'bold',
                    fontSize: '14px'
                  }}>
                    {pred.prediction.toUpperCase()}
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: confidence.color,
                    fontWeight: 'bold'
                  }}>
                    {(pred.confidence * 100).toFixed(1)}% ({confidence.level})
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderDetailedAnalysis = () => (
    <div style={{ marginTop: '24px' }}>
      <h2 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: BANKING_THEME.gray[800],
        borderBottom: `2px solid ${BANKING_THEME.primary}`,
        paddingBottom: '8px'
      }}>
        🔍 Phân tích Chi tiết từng Mô hình
      </h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '24px' }}>
        {predictions.map((pred) => (
          <div key={pred.model_name} style={{
            backgroundColor: 'white',
            border: `1px solid ${BANKING_THEME.gray[200]}`,
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ 
                fontSize: '18px', 
                fontWeight: 'bold',
                color: BANKING_THEME.gray[800]
              }}>
                {pred.model_name.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </h3>
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 'bold',
                backgroundColor: getDecisionColor(pred.prediction),
                color: 'white'
              }}>
                {pred.prediction.toUpperCase()}
              </span>
            </div>

            <div style={{ marginBottom: '16px', fontSize: '14px', color: BANKING_THEME.gray[600] }}>
              <strong>Loại mô hình:</strong> {pred.model_type}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Độ tin cậy:</span>
                <strong style={{ color: getConfidenceLevel(pred.confidence).color }}>
                  {(pred.confidence * 100).toFixed(1)}%
                </strong>
              </div>
              <div style={{
                width: '100%',
                height: '8px',
                backgroundColor: BANKING_THEME.gray[200],
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${pred.confidence * 100}%`,
                  height: '100%',
                  backgroundColor: getConfidenceLevel(pred.confidence).color,
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <strong>Yếu tố quan trọng nhất:</strong>
              <div style={{ marginTop: '8px' }}>
                {Object.entries(pred.feature_importance).slice(0, 3).map(([feature, importance], index) => (
                  <div key={feature} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '4px 0',
                    fontSize: '14px'
                  }}>
                    <span>{feature}:</span>
                    <span style={{ fontWeight: 'bold' }}>{(importance as number).toFixed(3)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{
              padding: '12px',
              backgroundColor: BANKING_THEME.gray[50],
              borderRadius: '8px',
              fontSize: '14px',
              color: BANKING_THEME.gray[700],
              lineHeight: '1.4'
            }}>
              <strong>Giải thích:</strong><br />
              {pred.explanation}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPerformanceMetrics = () => (
    <div style={{ marginTop: '24px' }}>
      <h2 style={{ 
        fontSize: '20px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: BANKING_THEME.gray[800],
        borderBottom: `2px solid ${BANKING_THEME.primary}`,
        paddingBottom: '8px'
      }}>
        📈 Hiệu suất Mô hình (Historical Performance)
      </h2>
      
      <div style={{
        backgroundColor: 'white',
        border: `1px solid ${BANKING_THEME.gray[200]}`,
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflowX: 'auto'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: BANKING_THEME.gray[50] }}>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: `2px solid ${BANKING_THEME.gray[200]}` }}>Mô hình</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: `2px solid ${BANKING_THEME.gray[200]}` }}>Độ chính xác</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: `2px solid ${BANKING_THEME.gray[200]}` }}>Precision</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: `2px solid ${BANKING_THEME.gray[200]}` }}>Recall</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: `2px solid ${BANKING_THEME.gray[200]}` }}>F1-Score</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: `2px solid ${BANKING_THEME.gray[200]}` }}>AUC-ROC</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model, index) => (
              <tr key={model.name} style={{ 
                backgroundColor: index % 2 === 0 ? 'white' : BANKING_THEME.gray[50]
              }}>
                <td style={{ padding: '12px', fontWeight: 'bold' }}>
                  {model.display_name}
                  {model.rank === 1 && <span style={{ color: BANKING_THEME.warning, marginLeft: '8px' }}>🏆</span>}
                </td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{model.metrics.accuracy.toFixed(3)}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{model.metrics.precision.toFixed(3)}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{model.metrics.recall.toFixed(3)}</td>
                <td style={{ padding: '12px', textAlign: 'center' }}>{model.metrics.f1_score.toFixed(3)}</td>
                <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold' }}>
                  {model.metrics.auc_roc.toFixed(3)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderActionButtons = () => (
    <div style={{
      backgroundColor: 'white',
      border: `1px solid ${BANKING_THEME.gray[200]}`,
      borderRadius: '12px',
      padding: '24px',
      marginTop: '24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    }}>
      <h3 style={{ 
        fontSize: '18px', 
        fontWeight: 'bold', 
        marginBottom: '16px',
        color: BANKING_THEME.gray[800]
      }}>
        🎯 Hành động Khuyến nghị
      </h3>
      
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <button style={{
          backgroundColor: BANKING_THEME.success,
          color: 'white',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#047857'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = BANKING_THEME.success}
        >
          ✅ Phê duyệt Hồ sơ
        </button>
        
        <button style={{
          backgroundColor: BANKING_THEME.warning,
          color: 'white',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#b45309'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = BANKING_THEME.warning}
        >
          ⏳ Yêu cầu Bổ sung
        </button>
        
        <button style={{
          backgroundColor: BANKING_THEME.danger,
          color: 'white',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = BANKING_THEME.danger}
        >
          ❌ Từ chối Hồ sơ
        </button>
        
        <button style={{
          backgroundColor: BANKING_THEME.gray[600],
          color: 'white',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = BANKING_THEME.gray[700]}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = BANKING_THEME.gray[600]}
        >
          📄 Xuất Báo cáo
        </button>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px',
        fontSize: '18px',
        color: BANKING_THEME.gray[600]
      }}>
        <div>🔄 Đang phân tích hồ sơ vay...</div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: BANKING_THEME.gray[50],
      padding: '0'
    }}>
      {renderHeader()}
      
      <div style={{ padding: '24px' }}>
        {renderApplicationSummary()}
        {renderModelComparison()}
        {renderDetailedAnalysis()}
        {renderPerformanceMetrics()}
        {renderActionButtons()}
        
        {/* Footer */}
        <div style={{
          marginTop: '48px',
          padding: '24px',
          backgroundColor: 'white',
          border: `1px solid ${BANKING_THEME.gray[200]}`,
          borderRadius: '8px',
          textAlign: 'center',
          color: BANKING_THEME.gray[600],
          fontSize: '14px'
        }}>
          <div>🏦 Hệ thống Phân tích Tín dụng AI - Phiên bản 1.0</div>
          <div style={{ marginTop: '8px' }}>
            Được phát triển cho môi trường Production • Tuân thủ tiêu chuẩn ngân hàng
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankingModelDashboard;