import type { PredictResult } from '../types'

export function predClass(prediction: 0 | 1): 'approve' | 'reject' {
  return prediction === 1 ? 'approve' : 'reject'
}

interface StatusChipProps {
  result: Pick<PredictResult, 'prediction' | 'label' | 'confidence'>
  style?: React.CSSProperties
}

export function StatusChip({ result, style }: StatusChipProps) {
  return (
    <div className={`status-chip ${predClass(result.prediction)}`} style={style}>
      <span className="dot" />
      {result.label} · {(result.confidence * 100).toFixed(0)}%
    </div>
  )
}
