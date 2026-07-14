import type { RoleId } from '../types'
import { ROLES } from '../data/roleFraming'

interface RoleSwitchProps {
  role: RoleId
  onChange: (role: RoleId) => void
}

export function RoleSwitch({ role, onChange }: RoleSwitchProps) {
  return (
    <div className="role-switch">
      <span className="role-switch-label">Xem theo vai trò</span>
      {ROLES.map((r) => (
        <button key={r.id} className={`role-btn${r.id === role ? ' active' : ''}`} onClick={() => onChange(r.id)}>
          {r.label}
        </button>
      ))}
    </div>
  )
}
