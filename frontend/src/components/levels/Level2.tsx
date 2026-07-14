import { useCallback } from 'react'
import type { Features, PredictResult, RoleId } from '../../types'
import { api } from '../../api'
import { useAsyncData } from '../../hooks/useAsyncData'
import { reasonSentence } from '../../data/reasonTemplates'
import { ROLE_FRAMING, roleLabel } from '../../data/roleFraming'
import { StatusChip } from '../StatusChip'
import { SkeletonBlock, SkeletonText } from '../Skeleton'
import { ErrorBanner } from '../ErrorBanner'

interface Level2Props {
  result: PredictResult
  features: Features
  role: RoleId
}

export function Level2({ result, features, role }: Level2Props) {
  const fetcher = useCallback(() => api.explain(features), [features])
  const { data: exp, error, loading, retry } = useAsyncData(fetcher, [features])

  if (loading) {
    return (
      <>
        <SkeletonBlock />
        <SkeletonText />
      </>
    )
  }
  if (error) return <ErrorBanner message={error} onRetry={retry} />

  let reasons: string[] = []
  if (exp && exp.features.length) {
    const top = [...exp.features].sort((a, b) => Math.abs(b.shap_value) - Math.abs(a.shap_value)).slice(0, 4)
    reasons = top.map((f) => {
      const rawVal = features[f.name] !== undefined ? features[f.name] : f.value
      return reasonSentence(f.name, rawVal, f.shap_value >= 0)
    })
  }
  if (!reasons.length) reasons = ['Không đủ dữ liệu để giải thích chi tiết.']
  const framing = ROLE_FRAMING[role]

  return (
    <div className="anim-scale">
      <div className="text-center">
        <StatusChip result={result} />
        <div className="sceptic-note">⚠ Gợi ý của AI — cần xem xét độc lập trước khi quyết định.</div>
      </div>
      <div className="role-note">
        Đang xem theo vai trò <strong>{roleLabel(role)}</strong>: {framing.level2}
      </div>
      <div className="mt-1">
        <div style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: '.35rem' }}>Các yếu tố ảnh hưởng chính</div>
        {reasons.map((r, i) => (
          <div className="reason-row" key={i}>
            <span className="reason-num mono">{i + 1}.</span>
            <span>{r}</span>
          </div>
        ))}
      </div>
      <div className="note-box mt-2">
        <strong>Vì sao đây là HCXAI?</strong> Đây là cùng một giải thích SHAP như ở Level 1, diễn đạt lại bằng ngôn
        ngữ đơn giản — không thêm hay bớt lý do.
      </div>
    </div>
  )
}
