import { useState, useEffect } from 'react'
import { api } from '../api'
import { ErrorBanner } from './ErrorBanner'
import { useUserLiteracyLevel } from './LiteracyLevelSelector'
import type { Features, PredictResult } from '../types'

interface ValueAlignmentPanelProps {
  features: Features | null
  prediction: PredictResult | null
  visible: boolean
}

interface EthicalPrinciple {
  principle: string
  title: string
  description: string
  score: number
  grade: string
  evidence: string[]
  concerns: string[]
  recommendations: string[]
  status: 'good' | 'needs_attention' | 'critical'
}

interface ValueAlignmentData {
  overall_ethical_score: number
  ethical_grade: string
  principle_alignments: EthicalPrinciple[]
  bias_analysis: {
    detected_biases: Record<string, any>
    bias_risk_level: string
    fairness_metrics: Record<string, number>
  }
  recommendations: Array<{
    type: string
    priority: string
    title: string
    description: string
  }>
  risk_assessment: {
    overall_risk: string
    critical_areas: string[]
    needs_attention: string[]
    risk_summary: string
  }
  compliance_status: {
    overall_compliance: number
    compliance_grade: string
    regulatory_notes: string[]
  }
  transparency_report: any
}

export function ValueAlignmentPanel({ features, prediction, visible }: ValueAlignmentPanelProps) {
  const [literacyLevel] = useUserLiteracyLevel()
  const [alignmentData, setAlignmentData] = useState<ValueAlignmentData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'principles' | 'bias' | 'compliance'>('overview')

  useEffect(() => {
    if (visible && features && prediction) {
      fetchValueAlignment()
    }
  }, [visible, features, prediction, literacyLevel])

  const fetchValueAlignment = async () => {
    if (!features || !prediction) return

    setLoading(true)
    setError(null)

    try {
      const response = await api.analyzeValueAlignment(features, prediction, literacyLevel)
      setAlignmentData(response)
    } catch (err: any) {
      setError(err.message || 'Không thể tải phân tích đạo đức AI')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number): string => {
    if (score >= 0.9) return '#22c55e'      // Green - Excellent
    if (score >= 0.8) return '#16a34a'      // Dark green - Good  
    if (score >= 0.7) return '#eab308'      // Yellow - Acceptable
    if (score >= 0.6) return '#f59e0b'      // Orange - Needs attention
    return '#ef4444'                        // Red - Critical
  }

  const getStatusIcon = (status: string): string => {
    switch (status) {
      case 'good': return '✅'
      case 'needs_attention': return '⚠️'
      case 'critical': return '🚨'
      default: return '❓'
    }
  }

  const getRiskLevelColor = (level: string): string => {
    switch (level) {
      case 'low': return '#22c55e'
      case 'low-medium': return '#eab308'
      case 'medium': return '#f59e0b'
      case 'high': return '#ef4444'
      default: return '#6b7280'
    }
  }

  if (!visible) return null

  return (
    <div className="value-alignment-panel">
      <div className="panel-header">
        <div className="header-content">
          <div className="header-icon">⚖️</div>
          <div className="header-text">
            <h2 className="header-title">Đạo đức AI & Giá trị</h2>
            <p className="header-subtitle">Phân tích tính công bằng và các cân nhắc đạo đức</p>
          </div>
        </div>
      </div>

      <div className="panel-content">
        {loading && (
          <div className="loading-state">
            <div className="loading-spinner-advanced"></div>
            <h3>Đang phân tích đạo đức AI...</h3>
            <p>Kiểm tra tính công bằng, minh bạch và tuân thủ</p>
          </div>
        )}

        {error && (
          <ErrorBanner message={error} onRetry={fetchValueAlignment} />
        )}

        {alignmentData && !loading && !error && (
          <>
            {/* Overall Score Card */}
            <div className="score-card-container">
              <div className="overall-score-card">
                <div className="score-visual">
                  <div className="score-circle">
                    <svg width="120" height="120" viewBox="0 0 120 120">
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        fill="none"
                        stroke={getScoreColor(alignmentData.overall_ethical_score)}
                        strokeWidth="8"
                        strokeDasharray={`${alignmentData.overall_ethical_score * 314.16} 314.16`}
                        strokeDashoffset="78.54"
                        transform="rotate(-90 60 60)"
                      />
                    </svg>
                    <div className="score-content">
                      <div className="score-number">{alignmentData.ethical_grade}</div>
                      <div className="score-label">Điểm đạo đức</div>
                    </div>
                  </div>
                </div>
                
                <div className="score-details">
                  <h3>Tổng quan đạo đức AI</h3>
                  <div className="score-metrics">
                    <div className="metric">
                      <span className="metric-value">{(alignmentData.overall_ethical_score * 100).toFixed(0)}%</span>
                      <span className="metric-label">Điểm tổng</span>
                    </div>
                    <div className="metric">
                      <span 
                        className="metric-value risk-badge"
                        style={{ backgroundColor: getRiskLevelColor(alignmentData.risk_assessment.overall_risk) }}
                      >
                        {alignmentData.risk_assessment.overall_risk.toUpperCase()}
                      </span>
                      <span className="metric-label">Mức rủi ro</span>
                    </div>
                    <div className="metric">
                      <span className="metric-value">{alignmentData.compliance_status.compliance_grade}</span>
                      <span className="metric-label">Tuân thủ</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="alignment-tabs">
              <button 
                className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <span className="tab-icon">📊</span>
                Tổng quan
              </button>
              <button 
                className={`tab-btn ${activeTab === 'principles' ? 'active' : ''}`}
                onClick={() => setActiveTab('principles')}
              >
                <span className="tab-icon">⚖️</span>
                Nguyên tắc đạo đức
              </button>
              <button 
                className={`tab-btn ${activeTab === 'bias' ? 'active' : ''}`}
                onClick={() => setActiveTab('bias')}
              >
                <span className="tab-icon">🔍</span>
                Phân tích Bias
              </button>
              <button 
                className={`tab-btn ${activeTab === 'compliance' ? 'active' : ''}`}
                onClick={() => setActiveTab('compliance')}
              >
                <span className="tab-icon">📋</span>
                Tuân thủ
              </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content-area">
              {activeTab === 'overview' && (
                <div className="overview-content">
                  {/* Risk Assessment */}
                  <div className="risk-assessment-card">
                    <h3>🛡️ Đánh giá rủi ro</h3>
                    <div className="risk-summary">
                      <div 
                        className="risk-indicator"
                        style={{ backgroundColor: getRiskLevelColor(alignmentData.risk_assessment.overall_risk) }}
                      >
                        {alignmentData.risk_assessment.overall_risk}
                      </div>
                      <p>{alignmentData.risk_assessment.risk_summary}</p>
                    </div>

                    {alignmentData.risk_assessment.critical_areas.length > 0 && (
                      <div className="critical-areas">
                        <h4>🚨 Vùng nguy cơ cao:</h4>
                        <ul>
                          {alignmentData.risk_assessment.critical_areas.map((area, index) => (
                            <li key={index} className="critical-item">{area}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Key Recommendations */}
                  {alignmentData.recommendations.length > 0 && (
                    <div className="recommendations-overview">
                      <h3>💡 Khuyến nghị chính</h3>
                      <div className="recommendations-grid">
                        {alignmentData.recommendations.slice(0, 3).map((rec, index) => (
                          <div key={index} className={`recommendation-card ${rec.priority}`}>
                            <div className="rec-priority">{rec.priority}</div>
                            <h4>{rec.title}</h4>
                            <p>{rec.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'principles' && (
                <div className="principles-content">
                  <div className="principles-grid">
                    {alignmentData.principle_alignments.map((principle, index) => (
                      <div key={index} className={`principle-card ${principle.status}`}>
                        <div className="principle-header">
                          <div className="principle-title">
                            <span className="principle-icon">{getStatusIcon(principle.status)}</span>
                            <h4>{principle.title}</h4>
                          </div>
                          <div className="principle-score">
                            <div 
                              className="score-badge"
                              style={{ backgroundColor: getScoreColor(principle.score) }}
                            >
                              {principle.grade}
                            </div>
                          </div>
                        </div>

                        <p className="principle-description">{principle.description}</p>

                        {principle.evidence.length > 0 && (
                          <div className="evidence-section">
                            <h5>✅ Bằng chứng tích cực:</h5>
                            <ul>
                              {principle.evidence.map((item, i) => (
                                <li key={i} className="evidence-item">{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {principle.concerns.length > 0 && (
                          <div className="concerns-section">
                            <h5>⚠️ Điểm cần lưu ý:</h5>
                            <ul>
                              {principle.concerns.map((item, i) => (
                                <li key={i} className="concern-item">{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === 'bias' && (
                <div className="bias-content">
                  <div className="bias-overview">
                    <h3>🔍 Phân tích Bias</h3>
                    <div className="bias-risk-summary">
                      <div className="bias-risk-level">
                        <span 
                          className="risk-badge large"
                          style={{ backgroundColor: getRiskLevelColor(alignmentData.bias_analysis.bias_risk_level) }}
                        >
                          {alignmentData.bias_analysis.bias_risk_level}
                        </span>
                        <span className="risk-label">Mức độ rủi ro bias</span>
                      </div>
                    </div>
                  </div>

                  {/* Fairness Metrics */}
                  <div className="fairness-metrics">
                    <h4>📊 Chỉ số công bằng</h4>
                    <div className="metrics-grid">
                      {Object.entries(alignmentData.bias_analysis.fairness_metrics).map(([metric, value]) => (
                        <div key={metric} className="metric-card">
                          <div className="metric-header">
                            <span className="metric-name">{metric}</span>
                            <span 
                              className="metric-score"
                              style={{ color: getScoreColor(value) }}
                            >
                              {(value * 100).toFixed(0)}%
                            </span>
                          </div>
                          <div className="metric-bar">
                            <div 
                              className="metric-fill"
                              style={{ 
                                width: `${value * 100}%`,
                                backgroundColor: getScoreColor(value)
                              }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Detected Biases */}
                  {Object.keys(alignmentData.bias_analysis.detected_biases).length > 0 && (
                    <div className="detected-biases">
                      <h4>⚠️ Bias đã phát hiện</h4>
                      <div className="biases-list">
                        {Object.entries(alignmentData.bias_analysis.detected_biases).map(([biasType, details]: [string, any]) => (
                          <div key={biasType} className={`bias-item ${details.risk}`}>
                            <div className="bias-header">
                              <span className="bias-type">{biasType}</span>
                              <span className={`bias-risk ${details.risk}`}>{details.risk}</span>
                            </div>
                            <p className="bias-description">{details.description}</p>
                            <div className="bias-mitigation">
                              <strong>Giải pháp:</strong> {details.mitigation}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'compliance' && (
                <div className="compliance-content">
                  <div className="compliance-overview">
                    <h3>📋 Tuân thủ quy định</h3>
                    <div className="compliance-score">
                      <div className="compliance-circle">
                        <div className="compliance-percentage">
                          {(alignmentData.compliance_status.overall_compliance * 100).toFixed(0)}%
                        </div>
                        <div className="compliance-grade">
                          Điểm {alignmentData.compliance_status.compliance_grade}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="regulatory-notes">
                    <h4>📜 Ghi chú tuân thủ</h4>
                    <ul className="notes-list">
                      {alignmentData.compliance_status.regulatory_notes.map((note, index) => (
                        <li key={index} className="note-item">
                          <span className="note-check">✓</span>
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {literacyLevel === 'expert' && alignmentData.transparency_report && (
                    <div className="transparency-report">
                      <h4>🔬 Báo cáo minh bạch</h4>
                      <div className="report-sections">
                        <div className="report-section">
                          <h5>Tổng kết quyết định</h5>
                          <div className="report-data">
                            <div className="data-row">
                              <span>Kết quả:</span>
                              <span>{alignmentData.transparency_report.decision_summary?.outcome}</span>
                            </div>
                            <div className="data-row">
                              <span>Độ tin cậy:</span>
                              <span>{(alignmentData.transparency_report.decision_summary?.confidence * 100).toFixed(0)}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="report-section">
                          <h5>Chi tiết thuật toán</h5>
                          <div className="report-data">
                            <div className="data-row">
                              <span>Loại mô hình:</span>
                              <span>{alignmentData.transparency_report.algorithmic_details?.model_type}</span>
                            </div>
                            <div className="data-row">
                              <span>Dữ liệu huấn luyện:</span>
                              <span>{alignmentData.transparency_report.algorithmic_details?.training_data}</span>
                            </div>
                            <div className="data-row">
                              <span>Cập nhật lần cuối:</span>
                              <span>{alignmentData.transparency_report.algorithmic_details?.last_updated}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}