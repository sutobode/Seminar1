const LEVEL_NAMES = ['Black Box', 'Technical XAI', 'Basic HCXAI', 'Full HCXAI']
const LEVEL_DESCS = [
  'Chỉ hiển thị kết quả, không giải thích',
  'Số liệu và biểu đồ kỹ thuật cho chuyên gia',
  'Giải thích tiếng Việt đơn giản, dễ hiểu',
  'Hội thoại, thích ứng, truy xuất',
]

interface LevelDialProps {
  activeLevel: number
  onChange: (level: number) => void
}

export function LevelDial({ activeLevel, onChange }: LevelDialProps) {
  return (
    <>
      <div className="dial">
        {LEVEL_NAMES.map((name, i) => (
          <button key={i} className={`dial-step${i === activeLevel ? ' active' : ''}`} onClick={() => onChange(i)}>
            <span className="dial-seal mono" data-lvl={i}>
              {i}
            </span>
            <span className="dial-label">{name}</span>
          </button>
        ))}
      </div>
      <div className="level-caption">{LEVEL_DESCS[activeLevel]}</div>
    </>
  )
}
