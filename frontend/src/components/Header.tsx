interface HeaderProps {
  modelPanelOpen: boolean
  onToggleModelPanel: () => void
}

export function Header({ modelPanelOpen, onToggleModelPanel }: HeaderProps) {
  return (
    <div className="header">
      <div className="header-left">
        <span className="header-mark">HC</span>
        <div>
          <div className="header-title">HCXAI Spectrum</div>
          <div className="header-sub">Phê duyệt khoản vay · Hughes et al. (2026)</div>
        </div>
      </div>
      <div className="header-right">
        <button className={`model-info-btn${modelPanelOpen ? ' active' : ''}`} onClick={onToggleModelPanel}>
          Tổng quan mô hình
        </button>
        <span className="header-badge mono">4 mức giải thích</span>
      </div>
    </div>
  )
}
