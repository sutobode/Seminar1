import type { Profile } from '../types'

interface ProfileListProps {
  profiles: Profile[]
  selectedId: number | null
  onSelect: (id: number) => void
}

export function ProfileList({ profiles, selectedId, onSelect }: ProfileListProps) {
  return (
    <div className="panel">
      <div className="panel-title">Hồ sơ vay</div>
      <div className="panel-body stagger">
        {profiles.map((p) => (
          <button
            key={p.id}
            className={`profile-btn${selectedId === p.id ? ' active' : ''}`}
            onClick={() => onSelect(p.id)}
          >
            <div className="pid mono">HS-{String(p.id).padStart(3, '0')}</div>
            <div className="name">{p.name}</div>
            <div className="desc">{p.description}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
