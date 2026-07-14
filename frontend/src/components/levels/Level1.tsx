import { useCallback } from 'react'
import type { Features } from '../../types'
import { api } from '../../api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { featureLabel, featureValue } from '../../data/featureMeta'
import { predClass } from '../StatusChip'
import { SkeletonBlock, SkeletonText } from '../Skeleton'
import { ErrorBanner } from '../ErrorBanner'

interface Level1Props {
  features: Features
}

export function Level1({ features }: Level1Props) {
  const fetcher = useCallback(
    () => Promise.all([api.explain(features), api.similar(features)]),
    [features],
  )
  const { data, error, loading, retry } = useAsyncData(fetcher, [features])

  if (loading) {
    return (
      <>
        <SkeletonBlock />
        <SkeletonText />
        <SkeletonText width="40%" />
      </>
    )
  }
  if (error) return <ErrorBanner message={error} onRetry={retry} />
  if (!data) return null

  const [exp, sim] = data
  const maxAbs = Math.max(...exp.features.map((f) => Math.abs(f.shap_value)))
  const expPct = (exp.expected * 100).toFixed(1)

  return (
    <div className="anim-scale">
      <div className="display" style={{ fontWeight: 600, fontSize: '1.05rem' }}>
        Phân tích Feature Importance
      </div>
      <div className="text-muted text-sm" style={{ marginBottom: '.5rem' }}>
        Xác suất nền: {expPct}% — các yếu tố đẩy kết quả lên (đen) hoặc xuống (đỏ)
      </div>

      {exp.features.map((f) => {
        const pct = (Math.abs(f.shap_value) / maxAbs) * 100
        const isPos = f.shap_value >= 0
        const rawVal = features[f.name] !== undefined ? features[f.name] : f.value
        return (
          <div className="shap-row anim-fade" key={f.name}>
            <div className="shap-row-head">
              <span>{featureLabel(f.name)}</span>
              <span className="fval mono">{featureValue(f.name, rawVal)}</span>
            </div>
            <div className="shap-track">
              <div className={`shap-fill ${isPos ? 'pos' : 'neg'}`} style={{ width: `${pct}%` }} />
            </div>
            <div className={`shap-amt ${isPos ? 'pos' : 'neg'}`}>
              {isPos ? '+' : '−'} {Math.abs(f.shap_value).toFixed(3)}
            </div>
          </div>
        )
      })}

      {sim.similar.length > 0 && (
        <>
          <div className="display" style={{ fontWeight: 600, fontSize: '1.05rem', marginTop: '1.5rem' }}>
            Hồ sơ tương tự trong dữ liệu
          </div>
          <div className="text-muted text-sm" style={{ marginBottom: '.5rem' }}>
            3 hồ sơ thật gần nhất (one-hot cho biến phân loại + chuẩn hoá cho biến số) và kết quả thực tế của họ
          </div>
          {sim.is_novel && (
            <div className="note-box warn" style={{ marginBottom: '.75rem' }}>
              <strong>⚠ Novelty/Abnormality:</strong> Hồ sơ này khá khác biệt so với dữ liệu huấn luyện (xa hơn
              90% các hồ sơ khác so với hàng xóm gần nhất của chúng) — nên thận trọng hơn khi diễn giải kết quả.
            </div>
          )}
          {sim.similar.map((s, i) => (
            <div className="similar-row" key={i}>
              <span className="similar-rank mono">#{i + 1}</span>
              <span className={`status-chip ${predClass(s.prediction)}`} style={{ margin: 0 }}>
                <span className="dot" />
                {s.label}
              </span>
              <span className="similar-detail">
                {Number(s.credit_amount).toLocaleString('en-US')}€ · {s.duration} tháng ·{' '}
                {featureValue('purpose', s.purpose)}
              </span>
              <span className="similar-dist mono">Δ {s.distance}</span>
            </div>
          ))}
        </>
      )}

      <div className="note-box mt-2">
        <strong>Lưu ý:</strong> Giải thích kỹ thuật này dành cho chuyên gia ML — cần hiểu về SHAP values để diễn giải.
      </div>
    </div>
  )
}
