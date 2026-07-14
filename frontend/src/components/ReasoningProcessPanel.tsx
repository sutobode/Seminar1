import { useState, useEffect } from 'react'
import { api } from '../api'
import { ErrorBanner } from './ErrorBanner'
import { useUserLiteracyLevel } from './LiteracyLevelSelector'
import type { Features, PredictResult } from '../types'

interface ReasoningProcessPanelProps {
  features: Features | null
  prediction: PredictResult | null
  visible: boolean
  onClose: () => void
}

interface ReasoningStep {
  step_number: number
  step_name: string
  description: string
  score: number
  confidence: number
  rationale: string
  visual_data: any
  technical_details?: any
}

interface ReasoningExplanation {
  reasoning_steps: ReasoningStep[]
  process_summary: {
    text: string
    total_steps: number
    avg_confidence: number
    processing_time: string
  }
  decision_path: Array<{
    step: number
    name: string
    score: number
    status: string
    impact: string
  }>
  confidence_breakdown: any
  literacy_level: string
}

export function ReasoningProcessPanel({ features, prediction, visible, onClose }: ReasoningProcessPanelProps) {
  const [literacyLevel] = useUserLiteracyLevel()
  const [reasoning, setReasoning] = useState<ReasoningExplanation | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set([1]))

  useEffect(() => {
    if (visible && features && prediction) {
      fetchReasoningExplanation()
    }
  }, [visible, features, prediction, literacyLevel])

  const fetchReasoningExplanation = async () => {
    if (!features || !prediction) return

    setLoading(true)
    setError(null)

    try {
      const response = await api.getReasoningExplanation(features, prediction, literacyLevel)
      setReasoning(response)
    } catch (err: any) {
      setError(err.message || 'Không thể tải giải thích quá trình suy luận')
    } finally {
      setLoading(false)
    }
  }

  const toggleStep = (stepNumber: number) => {
    const newExpanded = new Set(expandedSteps)
    if (newExpanded.has(stepNumber)) {
      newExpanded.delete(stepNumber)
    } else {
      newExpanded.add(stepNumber)
    }
    setExpandedSteps(newExpanded)
  }

  const getStepStatusIcon = (score: number, confidence: number) => {
    if (confidence < 0.6) return { icon: '⚠️', color: '#f59e0b' }
    if (score < 0.5) return { icon: '❌', color: '#ef4444' }
    if (score > 0.8) return { icon: '✅', color: '#22c55e' }
    return { icon: '✔️', color: '#16a34a' }
  }

  const getConfidenceBarColor = (confidence: number) => {
    if (confidence >= 0.8) return '#22c55e'
    if (confidence >= 0.6) return '#16a34a' 
    if (confidence >= 0.4) return '#f59e0b'
    return '#ef4444'
  }

  if (!visible) return null

  return (
    <div className="reasoning-panel-overlay">
      <div className="reasoning-panel">
        <div className="reasoning-panel-header">
          <h2>🔍 Quá trình suy luận của AI</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="reasoning-panel-content">
          {loading && (
            <div className="reasoning-loading">
              <div className="loading-spinner"></div>
              <p>Đang phân tích quá trình suy luận...</p>
            </div>
          )}

          {error && (
            <ErrorBanner message={error} onRetry={fetchReasoningExplanation} />
          )}

          {reasoning && !loading && !error && (
            <>
              {/* Process Summary */}
              <div className="process-summary">
                <h3>📊 Tóm tắt quá trình</h3>
                <p className="summary-text">{reasoning.process_summary.text}</p>
                <div className="summary-metrics">
                  <div className="metric">
                    <span className="metric-value">{reasoning.process_summary.total_steps}</span>
                    <span className="metric-label">Bước thực hiện</span>
                  </div>
                  <div className="metric">
                    <span className="metric-value">{(reasoning.process_summary.avg_confidence * 100).toFixed(1)}%</span>
                    <span className="metric-label">Độ tin cậy TB</span>
                  </div>
                  <div className="metric">
                    <span className="metric-value">{reasoning.process_summary.processing_time}</span>
                    <span className="metric-label">Thời gian xử lý</span>
                  </div>
                </div>
              </div>

              {/* Decision Path Visualization */}
              <div className="decision-path">
                <h3>🛤️ Đường đi quyết định</h3>
                <div className="path-visualization">
                  {reasoning.decision_path.map((step, index) => (
                    <div key={step.step} className="path-step">
                      <div className={`path-node ${step.status}`}>
                        <span className="step-number">{step.step}</span>
                      </div>
                      {index < reasoning.decision_path.length - 1 && (
                        <div className={`path-arrow ${step.status}`}></div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed Steps */}
              <div className="reasoning-steps">
                <h3>⚙️ Chi tiết từng bước</h3>
                {reasoning.reasoning_steps.map((step) => {
                  const isExpanded = expandedSteps.has(step.step_number)
                  const statusIcon = getStepStatusIcon(step.score, step.confidence)
                  
                  return (
                    <div key={step.step_number} className={`reasoning-step ${isExpanded ? 'expanded' : ''}`}>
                      <div className="step-header" onClick={() => toggleStep(step.step_number)}>
                        <div className="step-info">
                          <div className="step-title">
                            <span className="step-icon" style={{ color: statusIcon.color }}>
                              {statusIcon.icon}
                            </span>
                            <span className="step-name">{step.step_name}</span>
                            <span className="step-number-badge">Bước {step.step_number}</span>
                          </div>
                          <div className="step-metrics">
                            <div className="score-bar">
                              <div className="score-fill" style={{ 
                                width: `${step.score * 100}%`,
                                backgroundColor: statusIcon.color 
                              }}></div>
                            </div>
                            <span className="confidence-text">{(step.confidence * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                        <div className="expand-icon">
                          {isExpanded ? '🔽' : '▶️'}
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="step-content">
                          <p className="step-description">{step.description}</p>
                          
                          <div className="step-details">
                            <div className="step-rationale">
                              <h4>💡 Giải thích:</h4>
                              <p>{step.rationale}</p>
                            </div>

                            <div className="step-metrics-detail">
                              <div className="metric-item">
                                <span className="metric-name">Điểm số:</span>
                                <div className="metric-bar">
                                  <div className="bar-fill" style={{
                                    width: `${step.score * 100}%`,
                                    backgroundColor: statusIcon.color
                                  }}></div>
                                  <span className="bar-text">{(step.score * 100).toFixed(1)}%</span>
                                </div>
                              </div>
                              
                              <div className="metric-item">
                                <span className="metric-name">Độ tin cậy:</span>
                                <div className="metric-bar">
                                  <div className="bar-fill" style={{
                                    width: `${step.confidence * 100}%`,
                                    backgroundColor: getConfidenceBarColor(step.confidence)
                                  }}></div>
                                  <span className="bar-text">{(step.confidence * 100).toFixed(1)}%</span>
                                </div>
                              </div>
                            </div>

                            {literacyLevel === 'expert' && step.technical_details && (
                              <div className="technical-details">
                                <h4>🔬 Chi tiết kỹ thuật:</h4>
                                <pre className="tech-details-content">
                                  {JSON.stringify(step.technical_details, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}