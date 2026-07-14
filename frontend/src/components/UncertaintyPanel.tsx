import { useState, useEffect } from 'react'
import { api } from '../api'
import { ErrorBanner } from './ErrorBanner'
import { useUserLiteracyLevel } from './LiteracyLevelSelector'
import type { Features, PredictResult } from '../types'

interface UncertaintyPanelProps {
  prediction: PredictResult | null
  features: Features | null
  visible: boolean
}

interface UncertaintyCommunication {
  uncertainty_level: string
  confidence_score: number
  confidence_percentage: string
  title: string
  description: string
  advice: string
  icon: string
  color: string
  explanation: any
  confidence_interval: {
    lower: string
    upper: string
    width: string
  }
  metrics: {
    prediction_stability: string
    data_quality: string
    model_reliability: string
  }
  visual_data: any
  recommendations: Array<{
    type: string
    title: string
    description: string
  }>
  literacy_level: string
}

export function UncertaintyPanel({ prediction, features, visible }: UncertaintyPanelProps) {
  const [literacyLevel] = useUserLiteracyLevel()
  const [uncertainty, setUncertainty] = useState<UncertaintyCommunication | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'recommendations'>('overview')

  useEffect(() => {
    if (visible && prediction) {
      fetchUncertaintyAnalysis()
    }
  }, [visible, prediction, features, literacyLevel])

  const fetchUncertaintyAnalysis = async () => {
    if (!prediction) return

    setLoading(true)
    setError(null)

    try {
      const response = await api.analyzeUncertainty(prediction, features, literacyLevel)
      setUncertainty(response)
    } catch (err: any) {
      setError(err.message || 'Không thể phân tích độ không chắc chắn')
    } finally {
      setLoading(false)
    }
  }

  const getUncertaintyColorClass = (level: string) => {
    const levelMap: Record<string, string> = {
      'very_low': 'uncertainty-very-low',
      'low': 'uncertainty-low', 
      'medium': 'uncertainty-medium',
      'high': 'uncertainty-high',
      'very_high': 'uncertainty-very-high'
    }
    return levelMap[level] || 'uncertainty-medium'
  }

  const renderConfidenceGauge = () => {
    if (!uncertainty) return null
    
    const gaugeData = uncertainty.visual_data?.confidence_gauge
    if (!gaugeData) return null

    const angle = (gaugeData.value * 180) - 90 // Convert to gauge angle
    
    return (
      <div className="confidence-gauge">
        <svg width="200" height="120" viewBox="0 0 200 120">
          {/* Background arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="12"
          />
          
          {/* Confidence arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={uncertainty.color}
            strokeWidth="12"
            strokeDasharray={`${gaugeData.value * 251.2} 251.2`}
          />
          
          {/* Center text */}
          <text x="100" y="90" textAnchor="middle" className="gauge-text">
            <tspan fontSize="24" fontWeight="bold">{uncertainty.confidence_percentage}</tspan>
            <tspan x="100" dy="18" fontSize="12">Độ tin cậy</tspan>
          </text>
          
          {/* Needle */}
          <line
            x1="100"
            y1="100"
            x2={100 + 70 * Math.cos(angle * Math.PI / 180)}
            y2={100 + 70 * Math.sin(angle * Math.PI / 180)}
            stroke="#374151"
            strokeWidth="2"
          />
          <circle cx="100" cy="100" r="4" fill="#374151" />
        </svg>
      </div>
    )
  }

  const renderMetricsRadar = () => {
    if (!uncertainty?.visual_data?.uncertainty_breakdown) return null
    
    const metrics = uncertainty.visual_data.uncertainty_breakdown.metrics
    const keys = Object.keys(metrics)
    
    return (
      <div className="metrics-radar">
        <h4>📊 Phân tích chi tiết</h4>
        <div className="radar-metrics">
          {keys.map((key, index) => (
            <div key={key} className="metric-row">
              <span className="metric-label">{key}</span>
              <div className="metric-bar">
                <div 
                  className="metric-fill"
                  style={{ 
                    width: `${metrics[key] * 100}%`,
                    backgroundColor: uncertainty.color 
                  }}
                ></div>
                <span className="metric-value">{(metrics[key] * 100).toFixed(0)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!visible) return null

  return (
    <div className="uncertainty-panel">
      <div className="uncertainty-header">
        <div className="uncertainty-title">
          <span className="uncertainty-icon">{uncertainty?.icon || '🎯'}</span>
          <h3>Độ tin cậy & Không chắc chắn</h3>
        </div>
      </div>

      <div className="uncertainty-content">
        {loading && (
          <div className="uncertainty-loading">
            <div className="loading-spinner"></div>
            <p>Đang phân tích độ không chắc chắn...</p>
          </div>
        )}

        {error && (
          <ErrorBanner message={error} onRetry={fetchUncertaintyAnalysis} />
        )}

        {uncertainty && !loading && !error && (
          <>
            {/* Main Status */}
            <div className={`uncertainty-status ${getUncertaintyColorClass(uncertainty.uncertainty_level)}`}>
              <div className="status-main">
                <div className="status-icon">{uncertainty.icon}</div>
                <div className="status-info">
                  <h4 className="status-title">{uncertainty.title}</h4>
                  <p className="status-description">{uncertainty.description}</p>
                </div>
              </div>
              <div className="status-score" style={{ color: uncertainty.color }}>
                {uncertainty.confidence_percentage}
              </div>
            </div>

            {/* Advice Box */}
            <div className="uncertainty-advice">
              <div className="advice-content">
                <strong>💡 Khuyến nghị:</strong>
                <p>{uncertainty.advice}</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="uncertainty-tabs">
              <button 
                className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                Tổng quan
              </button>
              <button 
                className={`tab-button ${activeTab === 'metrics' ? 'active' : ''}`}
                onClick={() => setActiveTab('metrics')}
              >
                Chi tiết
              </button>
              <button 
                className={`tab-button ${activeTab === 'recommendations' ? 'active' : ''}`}
                onClick={() => setActiveTab('recommendations')}
              >
                Khuyến nghị
              </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {activeTab === 'overview' && (
                <div className="overview-tab">
                  {renderConfidenceGauge()}
                  
                  <div className="confidence-interval">
                    <h4>📏 Khoảng tin cậy</h4>
                    <div className="interval-display">
                      <span className="interval-range">
                        {uncertainty.confidence_interval.lower} - {uncertainty.confidence_interval.upper}
                      </span>
                      <span className="interval-width">
                        (Độ rộng: {uncertainty.confidence_interval.width})
                      </span>
                    </div>
                  </div>

                  {literacyLevel !== 'beginner' && uncertainty.explanation.key_metrics && (
                    <div className="key-metrics">
                      <h4>🔢 Chỉ số chính</h4>
                      {Object.entries(uncertainty.explanation.key_metrics).map(([key, value]) => (
                        <div key={key} className="metric-item">
                          <span className="metric-key">{key}:</span>
                          <span className="metric-val">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'metrics' && (
                <div className="metrics-tab">
                  {renderMetricsRadar()}
                  
                  <div className="detailed-metrics">
                    <div className="metric-card">
                      <h5>🎯 Ổn định dự đoán</h5>
                      <p>{uncertainty.metrics.prediction_stability}</p>
                    </div>
                    <div className="metric-card">
                      <h5>📊 Chất lượng dữ liệu</h5>
                      <p>{uncertainty.metrics.data_quality}</p>
                    </div>
                    <div className="metric-card">
                      <h5>⚙️ Độ tin cậy mô hình</h5>
                      <p>{uncertainty.metrics.model_reliability}</p>
                    </div>
                  </div>

                  {literacyLevel === 'expert' && uncertainty.explanation.technical_details && (
                    <div className="technical-uncertainty">
                      <h4>🔬 Chi tiết kỹ thuật</h4>
                      <pre className="technical-content">
                        {JSON.stringify(uncertainty.explanation.technical_details, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'recommendations' && (
                <div className="recommendations-tab">
                  <h4>💡 Khuyến nghị hành động</h4>
                  {uncertainty.recommendations.length > 0 ? (
                    <div className="recommendations-list">
                      {uncertainty.recommendations.map((rec, index) => (
                        <div key={index} className={`recommendation-item ${rec.type}`}>
                          <div className="rec-header">
                            <span className="rec-type">{rec.type}</span>
                            <h5 className="rec-title">{rec.title}</h5>
                          </div>
                          <p className="rec-description">{rec.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="no-recommendations">
                      Không có khuyến nghị đặc biệt cho mức độ tin cậy này.
                    </p>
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