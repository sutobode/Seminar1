import { useState } from 'react'
import type { AreaEntry, LevelPrinciples } from '../types'

interface PrinciplesPanelProps {
  levelData: LevelPrinciples | null
  activeLevel: number
  areas: AreaEntry[]
}

export function PrinciplesPanel({ levelData, activeLevel, areas }: PrinciplesPanelProps) {
  const [openSet, setOpenSet] = useState<Set<number>>(new Set())

  function toggle(i: number) {
    setOpenSet((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  if (!levelData) return <div className="principles" />

  const has = levelData.principles.length > 0

  return (
    <div className="principles">
      <div style={{ marginBottom: '1rem' }}>
        <div className="display" style={{ fontSize: '1rem', fontWeight: 600 }}>
          Cấp {activeLevel} · {levelData.name}
        </div>
        <span className="p-badge" style={{ display: 'inline-block', marginTop: '.5rem' }}>
          {has ? levelData.principles.length : 0} nguyên tắc áp dụng
        </span>
      </div>
      {has ? (
        levelData.principles.map((p, i) => (
          <div className="p-item" key={p.code}>
            <button className="p-summary" onClick={() => toggle(i)}>
              <span className="idx">{String(i + 1).padStart(2, '0')}</span>
              <span>
                {p.code} <span style={{ color: 'var(--ink-soft)', fontWeight: 400 }}>({p.count})</span>
              </span>
            </button>
            <div className={`p-detail${openSet.has(i) ? '' : ' hidden'}`}>{p.summary}</div>
          </div>
        ))
      ) : (
        <div className="text-muted text-sm">Level baseline — không áp dụng nguyên tắc nào.</div>
      )}
      {areas.length > 0 && (
        <div className="mt-2" style={{ paddingTop: '1rem', borderTop: '1px solid var(--line)' }}>
          <div className="mono" style={{ fontSize: '.66rem', color: 'var(--ink-soft)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '.5rem' }}>
            4 vùng nguyên tắc (paper)
          </div>
          {areas.map((a) => (
            <div className="feature-row" key={a.name}>
              <span className="feature-key">{a.name}</span>
              <span className="feature-val">{a.principles}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
