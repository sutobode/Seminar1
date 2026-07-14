import React, { useState, useEffect } from 'react';
import { api } from '../api';

// Professional Banking Colors - Real Bank Standards
const BANK_COLORS = {
  navy: '#1B365D',      // Primary navy blue
  blue: '#2E5984',      // Secondary blue  
  gold: '#C9A96F',      // Gold accent
  green: '#0B7B3E',     // Success/Approved
  red: '#D73027',       // Danger/Rejected
  orange: '#FF8C00',    // Warning/Pending
  gray: {
    50: '#F8F9FA',
    100: '#F1F3F5',
    200: '#DEE2E6',
    300: '#CED4DA',
    400: '#6C757D',
    500: '#495057',
    600: '#343A40',
    700: '#212529'
  },
  white: '#FFFFFF'
};

interface LoanApplication {
  applicationId: string;
  customerName: string;
  customerCode: string;
  loanAmount: number;
  loanType: string;
  applicationDate: string;
  branch: string;
  officer: string;
  status: 'under_review' | 'approved' | 'rejected' | 'pending_docs';
  features?: Record<string, any>;
}

interface RiskAssessment {
  overallScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  creditScore: number;
  debtToIncomeRatio: number;
  collateralValue: number;
  recommendation: 'APPROVE' | 'REJECT' | 'REVIEW';
}

interface XAIExplanation {
  model_explanation?: any;
  reasoning_steps?: any;
  uncertainty_metrics?: any;
  value_alignment?: any;
  predictions?: any[];
}

interface ModelPrediction {
  model_type: string;
  prediction: string;
  confidence: number;
  probability_good: number;
  explanation: string;
  feature_importance: Record<string, number>;
}

const ProfessionalBankingInterface: React.FC = () => {
  const [currentApplication, setCurrentApplication] = useState<LoanApplication>({
    applicationId: 'LA240713001',
    customerName: 'Nguyễn Văn Minh',
    customerCode: 'CIF2024001547',
    loanAmount: 850000000, // 850M VND
    loanType: 'Thế chấp bất động sản',
    applicationDate: '13/07/2024',
    branch: 'Chi nhánh Hà Nội',
    officer: 'Trần Thu Hương',
    status: 'under_review',
    features: {
      credit_amount: 5000,
      duration: 36,
      credit_history: 'good',
      purpose: 'car',
      savings_status: 'good',
      employment: 'skilled',
      personal_status: 'single',
      age: 35,
      housing: 'own',
      existing_credits: 1
    }
  });

  const [riskAssessment] = useState<RiskAssessment>({
    overallScore: 782,
    riskLevel: 'LOW',
    creditScore: 785,
    debtToIncomeRatio: 0.32,
    collateralValue: 1200000000,
    recommendation: 'APPROVE'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [xaiExplanation, setXaiExplanation] = useState<XAIExplanation | null>(null);
  const [modelPredictions, setModelPredictions] = useState<ModelPrediction[]>([]);
  const [activeXaiTab, setActiveXaiTab] = useState<'overview' | 'reasoning' | 'uncertainty' | 'ethics'>('overview');
  const [literacyLevel, setLiteracyLevel] = useState<'beginner' | 'intermediate' | 'expert'>('intermediate');

  // Load XAI explanations when component mounts
  useEffect(() => {
    loadXAIExplanations();
  }, [currentApplication.features]);

  const loadXAIExplanations = async () => {
    if (!currentApplication.features) return;
    
    try {
      setIsLoading(true);
      
      // Get multi-model predictions
      const predictionsResponse = await api.multiModelPredict(currentApplication.features);
      setModelPredictions(predictionsResponse.predictions || []);
      
      // Get XAI explanations
      const explanationsPromise = Promise.all([
        api.getModelExplanation(literacyLevel),
        api.getReasoningExplanation(currentApplication.features, predictionsResponse.predictions?.[0] || {}, literacyLevel),
        api.getUncertaintyAnalysis(predictionsResponse.predictions?.[0] || {}, currentApplication.features),
        api.getValueAlignment(currentApplication.features, predictionsResponse.predictions?.[0] || {}, literacyLevel)
      ]);

      const [modelExplanation, reasoningSteps, uncertaintyMetrics, valueAlignment] = await explanationsPromise;
      
      setXaiExplanation({
        model_explanation: modelExplanation,
        reasoning_steps: reasoningSteps,
        uncertainty_metrics: uncertaintyMetrics,
        value_alignment: valueAlignment,
        predictions: predictionsResponse.predictions
      });
      
    } catch (error) {
      console.error('Error loading XAI explanations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('vi-VN').format(amount) + ' VND';
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'approved': return BANK_COLORS.green;
      case 'rejected': return BANK_COLORS.red;
      case 'pending_docs': return BANK_COLORS.orange;
      default: return BANK_COLORS.blue;
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'approved': return 'Đã phê duyệt';
      case 'rejected': return 'Từ chối';
      case 'pending_docs': return 'Chờ bổ sung hồ sơ';
      case 'under_review': return 'Đang xem xét';
      default: return 'Không xác định';
    }
  };

  const getRiskLevelColor = (level: string): string => {
    switch (level) {
      case 'LOW': return BANK_COLORS.green;
      case 'MEDIUM': return BANK_COLORS.orange;
      case 'HIGH': return BANK_COLORS.red;
      default: return BANK_COLORS.gray[400];
    }
  };

  const handleDecision = (action: 'approve' | 'reject' | 'request_docs' | 'escalate') => {
    setIsLoading(true);
    
    // Simulate processing time
    setTimeout(() => {
      switch (action) {
        case 'approve':
          setCurrentApplication(prev => ({ ...prev, status: 'approved' }));
          break;
        case 'reject':
          setCurrentApplication(prev => ({ ...prev, status: 'rejected' }));
          break;
        case 'request_docs':
          setCurrentApplication(prev => ({ ...prev, status: 'pending_docs' }));
          break;
        default:
          break;
      }
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: BANK_COLORS.gray[50],
      fontFamily: "'Segoe UI', 'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif"
    }}>
      {/* Professional Banking Header */}
      <header style={{
        backgroundColor: BANK_COLORS.navy,
        color: BANK_COLORS.white,
        padding: '1rem 2rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              letterSpacing: '-0.02em'
            }}>
              VietBank Corporate
            </div>
            <nav style={{ display: 'flex', gap: '2rem', fontSize: '0.95rem' }}>
              <a href="#" style={{ color: BANK_COLORS.white, textDecoration: 'none', opacity: 0.9 }}>
                Hồ sơ vay
              </a>
              <a href="#" style={{ color: BANK_COLORS.white, textDecoration: 'none', opacity: 0.9 }}>
                Khách hàng
              </a>
              <a href="#" style={{ color: BANK_COLORS.white, textDecoration: 'none', opacity: 0.9 }}>
                Báo cáo
              </a>
              <a href="#" style={{ color: BANK_COLORS.white, textDecoration: 'none', opacity: 0.9 }}>
                Cài đặt
              </a>
            </nav>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.9rem'
          }}>
            <span style={{ opacity: 0.8 }}>Cán bộ tín dụng:</span>
            <span style={{ fontWeight: '600' }}>{currentApplication.officer}</span>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        {/* Application Header */}
        <div style={{
          backgroundColor: BANK_COLORS.white,
          borderRadius: '8px',
          padding: '2rem',
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: `1px solid ${BANK_COLORS.gray[200]}`
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '1.5rem'
          }}>
            <div>
              <h1 style={{
                fontSize: '1.75rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: '0 0 0.5rem 0',
                letterSpacing: '-0.02em'
              }}>
                Hồ sơ vay số {currentApplication.applicationId}
              </h1>
              <p style={{
                fontSize: '1rem',
                color: BANK_COLORS.gray[500],
                margin: 0
              }}>
                Ngày nộp: {currentApplication.applicationDate} • Chi nhánh: {currentApplication.branch}
              </p>
            </div>
            <div style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              backgroundColor: getStatusColor(currentApplication.status),
              color: BANK_COLORS.white,
              fontSize: '0.9rem',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              {getStatusText(currentApplication.status)}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
            <div>
              <label style={{
                fontSize: '0.85rem',
                fontWeight: '500',
                color: BANK_COLORS.gray[500],
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Khách hàng
              </label>
              <p style={{
                fontSize: '1.1rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: '0.25rem 0 0 0'
              }}>
                {currentApplication.customerName}
              </p>
              <p style={{
                fontSize: '0.9rem',
                color: BANK_COLORS.gray[500],
                margin: '0.25rem 0 0 0'
              }}>
                CIF: {currentApplication.customerCode}
              </p>
            </div>
            <div>
              <label style={{
                fontSize: '0.85rem',
                fontWeight: '500',
                color: BANK_COLORS.gray[500],
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Số tiền vay
              </label>
              <p style={{
                fontSize: '1.25rem',
                fontWeight: '700',
                color: BANK_COLORS.navy,
                margin: '0.25rem 0 0 0'
              }}>
                {formatCurrency(currentApplication.loanAmount)}
              </p>
            </div>
            <div>
              <label style={{
                fontSize: '0.85rem',
                fontWeight: '500',
                color: BANK_COLORS.gray[500],
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Loại vay
              </label>
              <p style={{
                fontSize: '1.1rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: '0.25rem 0 0 0'
              }}>
                {currentApplication.loanType}
              </p>
            </div>
            <div>
              <label style={{
                fontSize: '0.85rem',
                fontWeight: '500',
                color: BANK_COLORS.gray[500],
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Tỷ lệ cho vay/Tài sản
              </label>
              <p style={{
                fontSize: '1.1rem',
                fontWeight: '600',
                color: BANK_COLORS.green,
                margin: '0.25rem 0 0 0'
              }}>
                70.8%
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Left Column - XAI Analysis Dashboard */}
          <div style={{
            backgroundColor: BANK_COLORS.white,
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: `1px solid ${BANK_COLORS.gray[200]}`
          }}>
            {/* XAI Header with Literacy Selector */}
            <div style={{
              padding: '1.5rem 2rem',
              borderBottom: `1px solid ${BANK_COLORS.gray[200]}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: 0
              }}>
                Phân tích AI & Giải thích quyết định
              </h2>
              
              {/* Literacy Level Selector */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {['beginner', 'intermediate', 'expert'].map(level => (
                  <button
                    key={level}
                    onClick={() => {
                      setLiteracyLevel(level as any);
                      loadXAIExplanations();
                    }}
                    style={{
                      padding: '0.375rem 0.75rem',
                      borderRadius: '6px',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      cursor: 'pointer',
                      backgroundColor: literacyLevel === level ? BANK_COLORS.navy : BANK_COLORS.gray[200],
                      color: literacyLevel === level ? BANK_COLORS.white : BANK_COLORS.gray[600],
                      transition: 'all 0.2s'
                    }}
                  >
                    {level === 'beginner' ? 'Cơ bản' : level === 'intermediate' ? 'Trung cấp' : 'Chuyên gia'}
                  </button>
                ))}
              </div>
            </div>

            {/* XAI Tab Navigation */}
            <div style={{
              padding: '0 2rem',
              borderBottom: `1px solid ${BANK_COLORS.gray[200]}`,
              display: 'flex',
              gap: '0rem'
            }}>
              {[
                { id: 'overview', label: 'Tổng quan', icon: '📊' },
                { id: 'reasoning', label: 'Quy trình', icon: '🧠' },
                { id: 'uncertainty', label: 'Độ tin cậy', icon: '📈' },
                { id: 'ethics', label: 'Đạo đức AI', icon: '⚖️' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveXaiTab(tab.id as any)}
                  style={{
                    padding: '1rem 1.5rem',
                    border: 'none',
                    backgroundColor: 'transparent',
                    borderBottom: activeXaiTab === tab.id ? `3px solid ${BANK_COLORS.navy}` : '3px solid transparent',
                    color: activeXaiTab === tab.id ? BANK_COLORS.navy : BANK_COLORS.gray[600],
                    fontSize: '0.9rem',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}
            </div>

            {/* XAI Content */}
            <div style={{ padding: '2rem' }}>
              {isLoading ? (
                <div style={{
                  textAlign: 'center',
                  padding: '2rem',
                  color: BANK_COLORS.gray[500]
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    border: `3px solid ${BANK_COLORS.gray[200]}`,
                    borderTop: `3px solid ${BANK_COLORS.navy}`,
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 1rem auto'
                  }} />
                  Đang phân tích bằng AI...
                </div>
              ) : (
                <>
                  {/* Overview Tab */}
                  {activeXaiTab === 'overview' && (
                    <div>
                      <h3 style={{
                        fontSize: '1.1rem',
                        fontWeight: '600',
                        color: BANK_COLORS.gray[700],
                        marginBottom: '1.5rem'
                      }}>
                        Kết quả từ 4 mô hình AI
                      </h3>
                      
                      {modelPredictions.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {modelPredictions.map((pred, index) => (
                            <div key={index} style={{
                              padding: '1rem',
                              borderRadius: '6px',
                              border: `1px solid ${BANK_COLORS.gray[200]}`,
                              backgroundColor: pred.prediction === 'Chấp nhận' ? `${BANK_COLORS.green}10` : `${BANK_COLORS.red}10`
                            }}>
                              <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '0.5rem'
                              }}>
                                <span style={{
                                  fontWeight: '600',
                                  color: BANK_COLORS.gray[700]
                                }}>
                                  {pred.model_type}
                                </span>
                                <span style={{
                                  padding: '0.25rem 0.5rem',
                                  borderRadius: '12px',
                                  fontSize: '0.8rem',
                                  fontWeight: '600',
                                  backgroundColor: pred.prediction === 'Chấp nhận' ? BANK_COLORS.green : BANK_COLORS.red,
                                  color: BANK_COLORS.white
                                }}>
                                  {pred.prediction}
                                </span>
                              </div>
                              
                              <div style={{
                                fontSize: '0.85rem',
                                color: BANK_COLORS.gray[600],
                                marginBottom: '0.5rem'
                              }}>
                                Độ tin cậy: {(pred.confidence * 100).toFixed(1)}% • 
                                Xác suất phê duyệt: {(pred.probability_good * 100).toFixed(1)}%
                              </div>
                              
                              <div style={{
                                fontSize: '0.85rem',
                                color: BANK_COLORS.gray[600]
                              }}>
                                {pred.explanation}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{
                          textAlign: 'center',
                          padding: '2rem',
                          color: BANK_COLORS.gray[500]
                        }}>
                          Chưa có dữ liệu phân tích từ các mô hình AI
                        </div>
                      )}
                    </div>
                  )}

                  {/* Reasoning Tab */}
                  {activeXaiTab === 'reasoning' && xaiExplanation?.reasoning_steps && (
                    <div>
                      <h3 style={{
                        fontSize: '1.1rem',
                        fontWeight: '600',
                        color: BANK_COLORS.gray[700],
                        marginBottom: '1.5rem'
                      }}>
                        Quy trình ra quyết định từng bước
                      </h3>
                      
                      {xaiExplanation.reasoning_steps.reasoning_steps?.map((step: any, index: number) => (
                        <div key={index} style={{
                          padding: '1rem',
                          marginBottom: '1rem',
                          borderLeft: `4px solid ${BANK_COLORS.navy}`,
                          backgroundColor: BANK_COLORS.gray[50],
                          borderRadius: '0 6px 6px 0'
                        }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            marginBottom: '0.5rem'
                          }}>
                            <div style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '50%',
                              backgroundColor: BANK_COLORS.navy,
                              color: BANK_COLORS.white,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.8rem',
                              fontWeight: 'bold',
                              marginRight: '0.75rem'
                            }}>
                              {step.step_number}
                            </div>
                            <h4 style={{
                              fontSize: '1rem',
                              fontWeight: '600',
                              color: BANK_COLORS.gray[700],
                              margin: 0
                            }}>
                              {step.step_name}
                            </h4>
                          </div>
                          
                          <p style={{
                            fontSize: '0.9rem',
                            color: BANK_COLORS.gray[600],
                            marginBottom: '0.5rem',
                            lineHeight: 1.4
                          }}>
                            {step.description}
                          </p>
                          
                          <div style={{
                            fontSize: '0.85rem',
                            color: BANK_COLORS.gray[600],
                            backgroundColor: BANK_COLORS.white,
                            padding: '0.75rem',
                            borderRadius: '4px',
                            border: `1px solid ${BANK_COLORS.gray[200]}`
                          }}>
                            {step.rationale}
                          </div>
                          
                          {step.confidence && (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              marginTop: '0.5rem',
                              fontSize: '0.8rem',
                              color: BANK_COLORS.gray[500]
                            }}>
                              Độ tin cậy: 
                              <div style={{
                                width: '100px',
                                height: '6px',
                                backgroundColor: BANK_COLORS.gray[200],
                                borderRadius: '3px',
                                margin: '0 0.5rem',
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  width: `${step.confidence * 100}%`,
                                  height: '100%',
                                  backgroundColor: step.confidence > 0.7 ? BANK_COLORS.green : BANK_COLORS.orange,
                                  borderRadius: '3px'
                                }} />
                              </div>
                              {(step.confidence * 100).toFixed(0)}%
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Uncertainty Tab */}
                  {activeXaiTab === 'uncertainty' && xaiExplanation?.uncertainty_metrics && (
                    <div>
                      <h3 style={{
                        fontSize: '1.1rem',
                        fontWeight: '600',
                        color: BANK_COLORS.gray[700],
                        marginBottom: '1.5rem'
                      }}>
                        Phân tích độ tin cậy và rủi ro
                      </h3>
                      
                      <div style={{
                        padding: '1.5rem',
                        backgroundColor: BANK_COLORS.gray[50],
                        borderRadius: '8px',
                        border: `1px solid ${BANK_COLORS.gray[200]}`,
                        marginBottom: '1.5rem'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          marginBottom: '1rem'
                        }}>
                          <span style={{
                            fontSize: '2rem',
                            marginRight: '1rem'
                          }}>
                            {xaiExplanation.uncertainty_metrics.icon}
                          </span>
                          <div>
                            <h4 style={{
                              fontSize: '1.1rem',
                              fontWeight: '600',
                              color: BANK_COLORS.gray[700],
                              margin: 0
                            }}>
                              {xaiExplanation.uncertainty_metrics.title}
                            </h4>
                            <p style={{
                              fontSize: '0.9rem',
                              color: BANK_COLORS.gray[600],
                              margin: '0.25rem 0 0 0'
                            }}>
                              {xaiExplanation.uncertainty_metrics.description}
                            </p>
                          </div>
                        </div>
                        
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(2, 1fr)',
                          gap: '1rem'
                        }}>
                          <div>
                            <span style={{
                              fontSize: '0.8rem',
                              color: BANK_COLORS.gray[500],
                              fontWeight: '500'
                            }}>
                              Độ tin cậy tổng thể
                            </span>
                            <div style={{
                              fontSize: '1.5rem',
                              fontWeight: '700',
                              color: xaiExplanation.uncertainty_metrics.color
                            }}>
                              {xaiExplanation.uncertainty_metrics.confidence_percentage}
                            </div>
                          </div>
                          
                          {xaiExplanation.uncertainty_metrics.confidence_interval && (
                            <div>
                              <span style={{
                                fontSize: '0.8rem',
                                color: BANK_COLORS.gray[500],
                                fontWeight: '500'
                              }}>
                                Khoảng tin cậy
                              </span>
                              <div style={{
                                fontSize: '0.9rem',
                                fontWeight: '600',
                                color: BANK_COLORS.gray[700]
                              }}>
                                {xaiExplanation.uncertainty_metrics.confidence_interval.lower} - {xaiExplanation.uncertainty_metrics.confidence_interval.upper}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div style={{
                          marginTop: '1rem',
                          padding: '1rem',
                          backgroundColor: BANK_COLORS.white,
                          borderRadius: '6px',
                          fontSize: '0.85rem',
                          color: BANK_COLORS.gray[600]
                        }}>
                          <strong>Khuyến nghị:</strong> {xaiExplanation.uncertainty_metrics.advice}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Ethics Tab */}
                  {activeXaiTab === 'ethics' && xaiExplanation?.value_alignment && (
                    <div>
                      <h3 style={{
                        fontSize: '1.1rem',
                        fontWeight: '600',
                        color: BANK_COLORS.gray[700],
                        marginBottom: '1.5rem'
                      }}>
                        Đánh giá đạo đức AI & Công bằng
                      </h3>
                      
                      <div style={{
                        padding: '1.5rem',
                        backgroundColor: BANK_COLORS.gray[50],
                        borderRadius: '8px',
                        border: `1px solid ${BANK_COLORS.gray[200]}`,
                        marginBottom: '1.5rem'
                      }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '1rem'
                        }}>
                          <span style={{
                            fontSize: '1rem',
                            fontWeight: '600',
                            color: BANK_COLORS.gray[700]
                          }}>
                            Điểm đạo đức tổng thể
                          </span>
                          <span style={{
                            fontSize: '1.5rem',
                            fontWeight: '700',
                            color: BANK_COLORS.green
                          }}>
                            {xaiExplanation.value_alignment.ethical_grade}
                          </span>
                        </div>
                        
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          marginBottom: '1rem'
                        }}>
                          <div style={{
                            flex: 1,
                            height: '8px',
                            backgroundColor: BANK_COLORS.gray[200],
                            borderRadius: '4px',
                            overflow: 'hidden'
                          }}>
                            <div style={{
                              width: `${xaiExplanation.value_alignment.overall_ethical_score * 100}%`,
                              height: '100%',
                              backgroundColor: BANK_COLORS.green,
                              borderRadius: '4px'
                            }} />
                          </div>
                          <span style={{
                            marginLeft: '0.75rem',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            color: BANK_COLORS.gray[700]
                          }}>
                            {(xaiExplanation.value_alignment.overall_ethical_score * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Ethics Principles */}
                      {xaiExplanation.value_alignment.principle_alignments?.map((principle: any, index: number) => (
                        <div key={index} style={{
                          padding: '1rem',
                          marginBottom: '1rem',
                          backgroundColor: BANK_COLORS.white,
                          borderRadius: '6px',
                          border: `1px solid ${BANK_COLORS.gray[200]}`
                        }}>
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '0.5rem'
                          }}>
                            <h4 style={{
                              fontSize: '1rem',
                              fontWeight: '600',
                              color: BANK_COLORS.gray[700],
                              margin: 0
                            }}>
                              {principle.title}
                            </h4>
                            <span style={{
                              padding: '0.25rem 0.5rem',
                              borderRadius: '12px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              backgroundColor: principle.status === 'good' ? BANK_COLORS.green : principle.status === 'needs_attention' ? BANK_COLORS.orange : BANK_COLORS.red,
                              color: BANK_COLORS.white
                            }}>
                              {principle.grade}
                            </span>
                          </div>
                          
                          <p style={{
                            fontSize: '0.85rem',
                            color: BANK_COLORS.gray[600],
                            marginBottom: '0.75rem'
                          }}>
                            {principle.description}
                          </p>
                          
                          {principle.evidence?.length > 0 && (
                            <div style={{
                              fontSize: '0.8rem',
                              color: BANK_COLORS.gray[600]
                            }}>
                              <strong>Bằng chứng:</strong>
                              <ul style={{ margin: '0.25rem 0', paddingLeft: '1.5rem' }}>
                                {principle.evidence.slice(0, 2).map((evidence: string, idx: number) => (
                                  <li key={idx}>{evidence}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Column - Decision Panel */}
          <div style={{
            backgroundColor: BANK_COLORS.white,
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            border: `1px solid ${BANK_COLORS.gray[200]}`
          }}>
            <div style={{
              padding: '1.5rem',
              borderBottom: `1px solid ${BANK_COLORS.gray[200]}`
            }}>
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: 0
              }}>
                Khuyến nghị quyết định
              </h3>
            </div>

            <div style={{ padding: '1.5rem' }}>
              {/* Recommendation */}
              <div style={{
                padding: '1.5rem',
                borderRadius: '8px',
                backgroundColor: riskAssessment.recommendation === 'APPROVE' ? 
                  `${BANK_COLORS.green}15` : `${BANK_COLORS.red}15`,
                border: `2px solid ${riskAssessment.recommendation === 'APPROVE' ? 
                  BANK_COLORS.green : BANK_COLORS.red}`,
                marginBottom: '2rem',
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  color: riskAssessment.recommendation === 'APPROVE' ? 
                    BANK_COLORS.green : BANK_COLORS.red,
                  marginBottom: '0.5rem'
                }}>
                  {riskAssessment.recommendation === 'APPROVE' ? 'PHÊTHUYỆT' : 'TỪ CHỐI'}
                </div>
                <p style={{
                  fontSize: '0.9rem',
                  color: BANK_COLORS.gray[600],
                  margin: 0
                }}>
                  Dựa trên phân tích tổng hợp các yếu tố rủi ro
                </p>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    backgroundColor: BANK_COLORS.green,
                    color: BANK_COLORS.white,
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => handleDecision('approve')}
                  disabled={isLoading}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0A6B35'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = BANK_COLORS.green}
                >
                  ✓ Phê duyệt hồ sơ
                </button>
                
                <button
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    backgroundColor: BANK_COLORS.orange,
                    color: BANK_COLORS.white,
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => handleDecision('request_docs')}
                  disabled={isLoading}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#E07600'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = BANK_COLORS.orange}
                >
                  📄 Yêu cầu bổ sung hồ sơ
                </button>
                
                <button
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    backgroundColor: BANK_COLORS.red,
                    color: BANK_COLORS.white,
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => handleDecision('reject')}
                  disabled={isLoading}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#C12821'}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = BANK_COLORS.red}
                >
                  ✕ Từ chối hồ sơ
                </button>
                
                <button
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    backgroundColor: 'transparent',
                    color: BANK_COLORS.navy,
                    border: `2px solid ${BANK_COLORS.navy}`,
                    borderRadius: '6px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onClick={() => handleDecision('escalate')}
                  disabled={isLoading}
                  onMouseOver={(e) => {
                    e.currentTarget.style.backgroundColor = BANK_COLORS.navy;
                    e.currentTarget.style.color = BANK_COLORS.white;
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = BANK_COLORS.navy;
                  }}
                >
                  ↗ Chuyển cấp trên
                </button>
              </div>

              {isLoading && (
                <div style={{
                  marginTop: '1rem',
                  textAlign: 'center',
                  color: BANK_COLORS.gray[500],
                  fontSize: '0.9rem'
                }}>
                  Đang xử lý quyết định...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section - Additional Information */}
        <div style={{
          marginTop: '2rem',
          backgroundColor: BANK_COLORS.white,
          borderRadius: '8px',
          padding: '2rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          border: `1px solid ${BANK_COLORS.gray[200]}`
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
            <div>
              <h4 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: '0 0 1rem 0'
              }}>
                Lịch sử tín dụng
              </h4>
              <div style={{ fontSize: '0.9rem', color: BANK_COLORS.gray[600], lineHeight: '1.5' }}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500' }}>Điểm CIC:</span> 785/1000
                </div>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500' }}>Nợ xấu:</span> Không
                </div>
                <div>
                  <span style={{ fontWeight: '500' }}>Lịch sử vay:</span> 2 khoản đã trả xong
                </div>
              </div>
            </div>
            
            <div>
              <h4 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: '0 0 1rem 0'
              }}>
                Thu nhập
              </h4>
              <div style={{ fontSize: '0.9rem', color: BANK_COLORS.gray[600], lineHeight: '1.5' }}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500' }}>Lương CB:</span> 45.000.000 VND
                </div>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500' }}>Thu nhập khác:</span> 15.000.000 VND
                </div>
                <div>
                  <span style={{ fontWeight: '500' }}>Tổng thu nhập:</span> 60.000.000 VND
                </div>
              </div>
            </div>
            
            <div>
              <h4 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: '0 0 1rem 0'
              }}>
                Cam kết
              </h4>
              <div style={{ fontSize: '0.9rem', color: BANK_COLORS.gray[600], lineHeight: '1.5' }}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500' }}>Thời hạn:</span> 15 năm
                </div>
                <div style={{ marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: '500' }}>Lãi suất:</span> 8.5%/năm
                </div>
                <div>
                  <span style={{ fontWeight: '500' }}>Trả góp:</span> 8.700.000 VND/tháng
                </div>
              </div>
            </div>
            
            <div>
              <h4 style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: BANK_COLORS.gray[700],
                margin: '0 0 1rem 0'
              }}>
                Tài liệu
              </h4>
              <div style={{ fontSize: '0.9rem', color: BANK_COLORS.gray[600], lineHeight: '1.5' }}>
                <div style={{ marginBottom: '0.5rem' }}>✓ CMND/CCCD</div>
                <div style={{ marginBottom: '0.5rem' }}>✓ Hợp đồng lao động</div>
                <div style={{ marginBottom: '0.5rem' }}>✓ Sổ đỏ BĐS</div>
                <div>✓ Báo cáo định giá</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Add CSS for animations */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default ProfessionalBankingInterface;