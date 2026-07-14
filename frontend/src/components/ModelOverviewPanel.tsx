import type { ModelInfo } from '../types'
import { featureLabel } from '../data/featureMeta'
import { ErrorBanner } from './ErrorBanner'
import { useAsyncData } from '../hooks/useAsyncData'
import { api } from '../api'
import { LiteracyLevelSelector, useUserLiteracyLevel } from './LiteracyLevelSelector'

interface ModelOverviewPanelProps {
  open: boolean
  info: ModelInfo | null
  error: string | null
  loading: boolean
  onRetry: () => void
}

export function ModelOverviewPanel({ open, info, error, loading, onRetry }: ModelOverviewPanelProps) {
  const [literacyLevel, setLiteracyLevel] = useUserLiteracyLevel()
  
  // Fetch model explanation based on literacy level
  const { data: modelExplanation, loading: explanationLoading, error: explanationError, refetch: refetchExplanation } = useAsyncData(
    () => api.getModelExplanation(literacyLevel),
    [literacyLevel]
  )
  return (
    <div className={`model-panel${open ? ' open' : ''}`}>
      <div className="model-panel-inner">
        {loading && <div className="text-muted text-sm">Đang tải...</div>}
        {error && (
          <div style={{ gridColumn: '1 / -1' }}>
            <ErrorBanner message={error} onRetry={onRetry} />
          </div>
        )}
        {info && !error && (
          <>
            {/* Mental Model Explanation Section */}
            <div>
              <div className="mp-title">🧠 Mental Model Explanation - Cách mô hình hoạt động</div>
              
              {/* Literacy Level Selector */}
              <LiteracyLevelSelector 
                currentLevel={literacyLevel}
                onLevelChange={setLiteracyLevel}
                showDetectionPrompt={!localStorage.getItem('literacyLevelManuallySet')}
              />

              {/* Model Explanation Content */}
              {explanationLoading && <div className="text-muted text-sm">Đang tải giải thích...</div>}
              {explanationError && (
                <ErrorBanner message={explanationError} onRetry={refetchExplanation} />
              )}
              {modelExplanation && !explanationError && (
                <div className="model-explanation">
                  <h3 className="explanation-title">{modelExplanation.title}</h3>
                  
                  <div className="explanation-section">
                    <h4>Tổng quan</h4>
                    <div className="explanation-content">
                      {modelExplanation.overview.split('\n\n').map((paragraph: string, index: number) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>
                  </div>

                  <div className="explanation-section">
                    <h4>Quy trình hoạt động</h4>
                    <div className="explanation-content" dangerouslySetInnerHTML={{ __html: modelExplanation.process.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} />
                  </div>

                  <div className="explanation-section">
                    <h4>Yếu tố chính</h4>
                    <div className="explanation-content" dangerouslySetInnerHTML={{ __html: modelExplanation.key_factors.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>') }} />
                  </div>

                  <div className="technical-level-note">
                    <em>Mức độ kỹ thuật: {modelExplanation.technical_level}</em>
                  </div>
                </div>
              )}
            </div>

            {/* Original Model Info Section */}
            <div>
              <div className="mp-title">Đánh giá mô hình (test set giữ riêng)</div>
              <div className="mp-stats">
                <div className="mp-stat">
                  <span className="n mono">{(info.accuracy * 100).toFixed(0)}%</span>
                  <span className="l">Độ chính xác</span>
                </div>
                <div className="mp-stat">
                  <span className="n mono">{info.auc_roc.toFixed(2)}</span>
                  <span className="l">AUC-ROC</span>
                </div>
              </div>
              <div className="mp-note">
                RandomForest (200 cây, depth 15), train/test 80/20 chia phân tầng (stratified), n_train=
                {info.n_train}, n_test={info.n_test}. Đây là giải thích ở cấp độ toàn mô hình (global) — bổ sung
                cho các giải thích theo từng hồ sơ (local) ở 4 cấp độ bên dưới.
              </div>
              <div className="mp-note" style={{ marginTop: '.6rem' }}>
                <strong>⏱ Time Sensitive:</strong> Mô hình huấn luyện lúc <span className="mono">{info.trained_at}</span>{' '}
                trên dữ liệu tại thời điểm đó — độ chính xác có thể suy giảm theo thời gian nếu hành vi vay thực tế
                thay đổi, cần huấn luyện lại định kỳ.
              </div>
            </div>
            <div>
              <div className="mp-title">Feature importance toàn cục (top 8)</div>
              {(() => {
                const maxImp = Math.max(...info.top_features.map((f) => f.importance))
                return info.top_features.map((f) => (
                  <div className="imp-row" key={f.name}>
                    <span>{featureLabel(f.name)}</span>
                    <div className="imp-track">
                      <div className="imp-fill" style={{ width: `${(f.importance / maxImp) * 100}%` }} />
                    </div>
                    <span className="imp-val">{f.importance.toFixed(3)}</span>
                  </div>
                ))
              })()}
            </div>
            <div className="mp-fairness">
              <div className="mp-title">⚖ Types of Bias — tỷ lệ duyệt dự đoán theo nhóm (toàn bộ dữ liệu)</div>
              <div className="mp-fairness-grid">
                <div>
                  {info.fairness.by_gender.map((r) => (
                    <div className="feature-row" key={r.group}>
                      <span className="feature-key">{r.group}</span>
                      <span className="feature-val">{(r.approve_rate * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
                <div>
                  {info.fairness.by_age.map((r) => (
                    <div className="feature-row" key={r.group}>
                      <span className="feature-key">{r.group}</span>
                      <span className="feature-val">{(r.approve_rate * 100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mp-note" style={{ marginTop: '.6rem' }}>
                Tuổi và tình trạng hôn nhân đều là input trực tiếp của mô hình (xem feature importance) — chênh
                lệch tỷ lệ duyệt giữa các nhóm ở đây là quan sát thô, <strong>không phải</strong> một audit
                fairness đầy đủ (chưa kiểm tra equalized odds / demographic parity có kiểm soát các yếu tố khác).
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
