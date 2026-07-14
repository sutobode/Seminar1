import type { FeatureValue } from '../types'

interface FeatureMetaEntry {
  label: string
  values?: Record<string, string>
  unit?: (v: FeatureValue) => string
}

export const FEATURE_META: Record<string, FeatureMetaEntry> = {
  checking_status: {
    label: 'Tài khoản thanh toán',
    values: { '<0': 'Đang âm (nợ)', '0<=x<200': '0 – 200 €', '>=200': 'Trên 200 €', no_checking: 'Không có tài khoản' },
  },
  duration: { label: 'Thời hạn vay', unit: (v) => `${v} tháng` },
  credit_history: {
    label: 'Lịch sử tín dụng',
    values: {
      no_credits: 'Chưa từng vay',
      all_paid: 'Chưa vay hoặc đã trả hết mọi khoản',
      all_paid_this_bank: 'Đã trả hết các khoản vay tại ngân hàng này',
      existing_paid: 'Đang trả đúng hạn',
      delay: 'Từng trễ hạn',
      critical: 'Có nợ xấu / quá hạn',
    },
  },
  purpose: {
    label: 'Mục đích vay',
    values: {
      car_new: 'Mua xe mới',
      car_used: 'Mua xe cũ',
      furniture: 'Nội thất',
      domestic: 'Thiết bị gia dụng',
      radio_tv: 'Đồ điện tử',
      repairs: 'Sửa chữa',
      education: 'Giáo dục',
      retraining: 'Đào tạo lại',
      business: 'Kinh doanh',
      others: 'Khác',
    },
  },
  credit_amount: { label: 'Số tiền vay', unit: (v) => `${Number(v).toLocaleString('en-US')} €` },
  savings_status: {
    label: 'Tài khoản tiết kiệm',
    values: {
      '<100': 'Dưới 100 €',
      '100<=x<500': '100 – 500 €',
      '500<=x<1000': '500 – 1.000 €',
      '>=1000': 'Trên 1.000 €',
      unknown: 'Không có / không rõ',
    },
  },
  employment: {
    label: 'Thâm niên công tác',
    values: { unemployed: 'Thất nghiệp', '<1': 'Dưới 1 năm', '1<=x<4': '1 – 4 năm', '4<=x<7': '4 – 7 năm', '>=7': 'Trên 7 năm' },
  },
  installment_rate: { label: 'Tỷ lệ trả góp', unit: (v) => `Bậc ${v}/4` },
  personal_status: {
    label: 'Tình trạng hôn nhân',
    values: {
      male_divorced: 'Nam, ly hôn',
      female_divorced: 'Nữ, ly hôn / độc thân',
      male_single: 'Nam, độc thân',
      male_married: 'Nam, đã kết hôn',
      female_single: 'Nữ, độc thân',
    },
  },
  other_debtors: {
    label: 'Người đồng vay / bảo lãnh',
    values: { none: 'Không có', co_applicant: 'Đồng vay', guarantor: 'Có người bảo lãnh' },
  },
  residence_since: { label: 'Thời gian cư trú', unit: (v) => `${v} năm` },
  property: {
    label: 'Tài sản đảm bảo',
    values: { real_estate: 'Bất động sản', building_society: 'Sổ tiết kiệm / bảo hiểm', car: 'Xe hơi / tài sản khác', unknown: 'Không có tài sản' },
  },
  age: { label: 'Tuổi', unit: (v) => `${v} tuổi` },
  other_installment_plans: {
    label: 'Khoản trả góp khác',
    values: { bank: 'Vay ngân hàng khác', stores: 'Trả góp cửa hàng', none: 'Không có' },
  },
  housing: { label: 'Tình trạng nhà ở', values: { rent: 'Thuê nhà', own: 'Nhà riêng', free: 'Ở nhờ' } },
  existing_credits: { label: 'Số khoản vay hiện có', unit: (v) => `${v} khoản` },
  job: {
    label: 'Nghề nghiệp',
    values: {
      unemployed_non_resident: 'Lao động phổ thông (không cư trú)',
      unskilled_resident: 'Lao động phổ thông',
      skilled: 'Lao động có tay nghề',
      management: 'Quản lý / chuyên môn cao',
    },
  },
  num_dependents: { label: 'Số người phụ thuộc', unit: (v) => `${v} người` },
  telephone: { label: 'Có số điện thoại đăng ký', values: { yes: 'Có', none: 'Không' } },
  foreign_worker: { label: 'Lao động nước ngoài', values: { yes: 'Có', no: 'Không' } },
}

export function featureLabel(key: string): string {
  return FEATURE_META[key]?.label ?? key
}

export function featureValue(key: string, value: FeatureValue): string {
  const meta = FEATURE_META[key]
  if (!meta) return String(value)
  if (meta.values) return meta.values[String(value)] ?? String(value)
  if (meta.unit) return meta.unit(value)
  return String(value)
}
