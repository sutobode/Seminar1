import type { PredictResult } from '../../types'
import { predClass } from '../StatusChip'

export function Level0({ result }: { result: PredictResult }) {
  return (
    <div className="stamp-wrap">
      <div className={`stamp ${predClass(result.prediction)}`}>
        {result.prediction === 1 ? 'ĐÃ DUYỆT' : 'TỪ CHỐI'}
      </div>
      <div>
        <span className="stamp-confidence mono">Độ tin cậy {(result.confidence * 100).toFixed(0)}%</span>
      </div>
      <div className="stamp-footer">Không có giải thích — mô hình Black Box thuần tuý</div>
      <div className="sceptic-note">⚠ Đây là dự đoán của mô hình AI — không phải quyết định cuối cùng.</div>
    </div>
  )
}
