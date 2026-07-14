import type { RoleId } from '../types'

export const ROLES: { id: RoleId; label: string }[] = [
  { id: 'customer', label: 'Khách hàng' },
  { id: 'officer', label: 'Nhân viên tín dụng' },
  { id: 'analyst', label: 'Chuyên viên phân tích' },
]

export const ROLE_FRAMING: Record<RoleId, { level2: string; level3: string }> = {
  customer: {
    level2: 'Đây là các yếu tố chính ảnh hưởng đến hồ sơ của bạn, diễn giải bằng ngôn ngữ đơn giản.',
    level3: 'Thử các kịch bản "Nếu...?" bên cạnh để xem điều gì có thể giúp hồ sơ được duyệt.',
  },
  officer: {
    level2: 'Tóm tắt các yếu tố chính để trao đổi với khách hàng — không thay thế quy trình thẩm định nội bộ.',
    level3: 'Dùng kịch bản what-if để tư vấn khách hàng điều kiện cần điều chỉnh trước khi nộp lại hồ sơ.',
  },
  analyst: {
    level2: 'Rút gọn từ top-4 SHAP values (xem đầy đủ ở Level 1) — dùng đối chiếu nhanh, không thay thế phân tích SHAP đầy đủ.',
    level3: 'Kịch bản what-if là kết quả bounded local search, verify qua predict_proba thật — chưa tối ưu đa biến (xem /api/counterfactuals).',
  },
}

export function roleLabel(id: RoleId): string {
  return ROLES.find((r) => r.id === id)?.label ?? id
}
