import { useCallback, useState } from 'react'
import type { CounterfactualScenario, Features, PredictResult, RoleId, WhatifState } from '../../types'
import { api, ApiError } from '../../api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { FEATURE_META, featureLabel, featureValue } from '../../data/featureMeta'
import { reasonSentence } from '../../data/reasonTemplates'
import { ROLE_FRAMING, roleLabel } from '../../data/roleFraming'
import { StatusChip } from '../StatusChip'
import { SkeletonBlock } from '../Skeleton'
import { ErrorBanner } from '../ErrorBanner'

const TAGS = [
  'Adaptable', 'Conversational', 'Traceable', 'Interactive', 'Controllable',
  'Accurate', 'Time Sensitive', 'Appropriately Simple', 'Understandable', 'Consistent',
]

interface Level3Props {
  result: PredictResult
  originalResult: PredictResult
  originalFeatures: Features
  currentFeatures: Features
  role: RoleId
  profileNote?: string
  whatifData: WhatifState | null
  onApplyScenario: (scenario: CounterfactualScenario) => void
  onApplyCustom: (key: string, value: string | number) => void
  onReset: () => void
}

export function Level3({
  result, originalResult, originalFeatures, currentFeatures, role, profileNote,
  whatifData, onApplyScenario, onApplyCustom, onReset,
}: Level3Props) {
  const fetcher = useCallback(
    () => Promise.all([api.counterfactuals(originalFeatures, originalResult.prediction), api.explain(currentFeatures)]),
    [originalFeatures, originalResult.prediction, currentFeatures],
  )
  const { data, error, loading, retry } = useAsyncData(fetcher, [originalFeatures, originalResult.prediction, currentFeatures])

  const featureKeys = Object.keys(FEATURE_META)
  const [ctrlFeature, setCtrlFeature] = useState(featureKeys[0])
  const ctrlMeta = FEATURE_META[ctrlFeature]
  const [ctrlValue, setCtrlValue] = useState<string>(String(currentFeatures[ctrlFeature] ?? ''))

  function handleFeatureChange(key: string) {
    setCtrlFeature(key)
    setCtrlValue(String(currentFeatures[key] ?? ''))
  }
  function applyCustom() {
    const meta = FEATURE_META[ctrlFeature]
    const val = meta.values ? ctrlValue : Number(ctrlValue)
    onApplyCustom(ctrlFeature, val)
  }

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [askLoading, setAskLoading] = useState(false)
  const [askError, setAskError] = useState<string | null>(null)

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault()
    const q = question.trim()
    if (!q) return
    setAskLoading(true)
    setAskError(null)
    try {
      const r = await api.ask(currentFeatures, result.prediction, q)
      setAnswer(r.answer)
    } catch (err) {
      setAskError(err instanceof ApiError ? err.message : 'Không hỏi được câu này.')
    } finally {
      setAskLoading(false)
    }
  }

  if (loading) return <SkeletonBlock height={80} />
  if (error) return <ErrorBanner message={error} onRetry={retry} />
  if (!data) return null

  const [cfs, exp] = data
  const framing = ROLE_FRAMING[role]
  const top = exp.features[0]
  const altLabel = result.prediction === 1 ? 'Từ chối' : 'Chấp nhận'
  const changed = whatifData
    ? Object.keys(whatifData.origFeatures).filter((k) => whatifData.origFeatures[k] !== whatifData.newFeatures[k])
    : []

  return (
    <div className="anim-scale">
      <div className="text-center">
        <StatusChip result={result} />
        <div className="sceptic-note">⚠ Gợi ý của AI — cần xem xét độc lập trước khi quyết định.</div>
      </div>

      {top && (
        <div className="role-note" style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}>
          <strong>
            Vì sao "{result.label}" chứ không phải "{altLabel}"?
          </strong>{' '}
          Yếu tố ảnh hưởng mạnh nhất: {reasonSentence(top.name, currentFeatures[top.name], top.shap_value >= 0)}
        </div>
      )}

      <div className="grid-2">
        <div className="info-card">
          <h4>Truy xuất</h4>
          <p>
            {currentFeatures.existing_credits ?? 'N/A'} khoản vay trước, lịch sử:{' '}
            <strong>{currentFeatures.credit_history ? featureValue('credit_history', currentFeatures.credit_history) : 'N/A'}</strong>
          </p>
          {profileNote && (
            <p className="mono" style={{ fontSize: '.68rem', color: 'var(--ink-soft)', marginTop: '.5rem', lineHeight: 1.5 }}>
              {profileNote}
            </p>
          )}
        </div>

        <div className="info-card">
          <h4>Kiểm soát</h4>
          <p>Thử what-if:</p>
          <div style={{ marginTop: '.35rem' }}>
            {cfs.scenarios.map((cf, i) => (
              <button key={i} className="whatif-btn" onClick={() => onApplyScenario(cf)}>
                {cf.title}
              </button>
            ))}
          </div>
          <div className="control-custom mt-1">
            <div style={{ fontSize: '.72rem', color: 'var(--ink-soft)', marginBottom: '.3rem' }}>
              Hoặc tự chỉnh 1 yếu tố bất kỳ:
            </div>
            <select className="ctrl-select" value={ctrlFeature} onChange={(e) => handleFeatureChange(e.target.value)}>
              {featureKeys.map((k) => (
                <option key={k} value={k}>
                  {featureLabel(k)}
                </option>
              ))}
            </select>
            {ctrlMeta.values ? (
              <select className="ctrl-select" value={ctrlValue} onChange={(e) => setCtrlValue(e.target.value)}>
                {Object.entries(ctrlMeta.values).map(([v, label]) => (
                  <option key={v} value={v}>
                    {label}
                  </option>
                ))}
              </select>
            ) : (
              <input className="ctrl-input" type="number" value={ctrlValue} onChange={(e) => setCtrlValue(e.target.value)} />
            )}
            <button className="whatif-btn" onClick={applyCustom}>
              Áp dụng
            </button>
          </div>
        </div>

        <div className="info-card">
          <h4>Hội thoại</h4>
          <p>
            Nhấn nút <strong>"Nếu...?"</strong> để xem kịch bản thay thế, hoặc hỏi tự do:
          </p>
          <form onSubmit={handleAsk} style={{ display: 'flex', flexDirection: 'column', gap: '.4rem', marginTop: '.5rem' }}>
            <input
              className="ctrl-input"
              style={{ width: '100%' }}
              placeholder='Vd: "Vì sao hồ sơ này bị từ chối?"'
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button className="whatif-btn" type="submit" disabled={askLoading || !question.trim()} style={{ alignSelf: 'flex-start' }}>
              {askLoading ? 'Đang hỏi AI…' : 'Hỏi'}
            </button>
          </form>
          {askError && <div className="note-box warn mt-1">{askError}</div>}
          {answer && (
            <div className="note-box mt-1">
              <div className="mono" style={{ fontSize: '.6rem', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: '.35rem', opacity: 0.75 }}>
                Trả lời từ AI (DeepSeek) — dựa trên dữ liệu SHAP/what-if ở trên
              </div>
              {answer}
            </div>
          )}
        </div>

        <div className="info-card">
          <h4>Thích ứng</h4>
          <p>
            Đang xem theo vai trò <strong>{roleLabel(role)}</strong>: {framing.level3}
          </p>
        </div>
      </div>

      {whatifData && (
        <div className="mt-2" style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--line)' }}>
          <div style={{ fontWeight: 600, marginBottom: '1rem' }}>So sánh kết quả</div>
          <div className="compare">
            <div className="compare-card orig">
              <div className="mono compare-label" style={{ color: 'var(--ink-soft)' }}>
                Hồ sơ gốc
              </div>
              <StatusChip result={whatifData.origResult} style={{ margin: '.4rem 0 0' }} />
            </div>
            <div className="compare-arrow">→</div>
            <div className="compare-card whatif">
              <div className="mono compare-label" style={{ color: 'var(--brass-dark)' }}>
                Kịch bản What-If
              </div>
              <StatusChip result={whatifData.newResult} style={{ margin: '.4rem 0 0' }} />
            </div>
          </div>
          {changed.length > 0 && (
            <>
              <div style={{ fontWeight: 500, fontSize: '.82rem', margin: '.75rem 0 .35rem' }}>Yếu tố thay đổi</div>
              {changed.map((k) => (
                <div className="diff-row" key={k}>
                  <span className="k">{featureLabel(k)}</span>
                  <span className="mono">{featureValue(k, whatifData.origFeatures[k])}</span>
                  <span className="arrow">→</span>
                  <span className="new">{featureValue(k, whatifData.newFeatures[k])}</span>
                </div>
              ))}
            </>
          )}
          {whatifData.logic && <div className="note-box mt-1">{whatifData.logic}</div>}
          <button onClick={onReset} className="whatif-btn mt-1">
            ↩ Quay lại hồ sơ gốc
          </button>
        </div>
      )}

      <div className="mt-2" style={{ padding: '1.1rem 1.25rem', background: 'var(--surface-2)', borderRadius: 'var(--radius)', border: '1px solid var(--line)' }}>
        <div className="mono" style={{ fontSize: '.66rem', color: 'var(--ink-soft)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '.6rem' }}>
          10 đặc tính HCXAI
        </div>
        <div>
          {TAGS.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
