import type { FeatureValue } from '../types'
import { featureLabel, featureValue } from './featureMeta'

const REASON_TEMPLATES: Record<string, { pos: string; neg: string }> = {
  checking_status: { pos: 'Tài khoản thanh toán đang ở trạng thái tốt', neg: 'Tài khoản thanh toán đang ở trạng thái bất lợi' },
  credit_history: { pos: 'Lịch sử tín dụng tốt', neg: 'Lịch sử tín dụng có vấn đề' },
  savings_status: { pos: 'Tài khoản tiết kiệm ở mức tốt', neg: 'Tài khoản tiết kiệm còn hạn chế' },
  credit_amount: { pos: 'Số tiền vay ở mức phù hợp', neg: 'Số tiền vay khá cao so với hồ sơ' },
  duration: { pos: 'Thời hạn vay ở mức hợp lý', neg: 'Thời hạn vay tương đối dài' },
  employment: { pos: 'Thâm niên công tác ổn định', neg: 'Thâm niên công tác còn ngắn' },
  purpose: { pos: 'Mục đích vay phù hợp với chính sách', neg: 'Mục đích vay thuộc nhóm rủi ro cao hơn' },
  property: { pos: 'Có tài sản đảm bảo tốt', neg: 'Thiếu tài sản đảm bảo' },
  age: { pos: 'Độ tuổi là yếu tố thuận lợi', neg: 'Độ tuổi là yếu tố bất lợi nhẹ' },
  other_debtors: { pos: 'Có người đồng vay / bảo lãnh hỗ trợ', neg: 'Không có người đồng vay / bảo lãnh' },
  housing: { pos: 'Tình trạng nhà ở ổn định', neg: 'Tình trạng nhà ở kém ổn định hơn' },
  job: { pos: 'Nghề nghiệp ổn định', neg: 'Nghề nghiệp có mức ổn định thấp hơn' },
  installment_rate: { pos: 'Tỷ lệ trả góp ở mức an toàn', neg: 'Tỷ lệ trả góp khá cao so với thu nhập' },
  existing_credits: { pos: 'Số khoản vay hiện có ở mức an toàn', neg: 'Đang có nhiều khoản vay khác' },
  residence_since: { pos: 'Thời gian cư trú ổn định', neg: 'Thời gian cư trú còn ngắn' },
  personal_status: { pos: 'Tình trạng hôn nhân là yếu tố thuận lợi', neg: 'Tình trạng hôn nhân là yếu tố bất lợi nhẹ' },
  other_installment_plans: { pos: 'Không có khoản trả góp nơi khác', neg: 'Đang có khoản trả góp nơi khác' },
  num_dependents: { pos: 'Số người phụ thuộc ở mức phù hợp', neg: 'Số người phụ thuộc khá cao' },
  telephone: { pos: 'Có thông tin liên hệ rõ ràng', neg: 'Thiếu thông tin liên hệ đăng ký' },
  foreign_worker: { pos: 'Yếu tố lao động nước ngoài thuận lợi', neg: 'Yếu tố lao động nước ngoài bất lợi nhẹ' },
}

export function reasonSentence(name: string, rawVal: FeatureValue, isPos: boolean): string {
  const t = REASON_TEMPLATES[name]
  const base = t ? (isPos ? t.pos : t.neg) : `${featureLabel(name)}${isPos ? ' đang là điểm cộng' : ' đang ảnh hưởng bất lợi'}`
  return `${base} (${featureValue(name, rawVal)}).`
}
