import { useState, ReactNode } from 'react'

interface ProgressiveDisclosureProps {
  title: string
  summary: string
  children: ReactNode
  level?: 'basic' | 'detailed' | 'expert'
  icon?: string
  defaultExpanded?: boolean
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
}

export function ProgressiveDisclosure({ 
  title, 
  summary, 
  children, 
  level = 'basic',
  icon = '📋',
  defaultExpanded = false,
  theme = 'default'
}: ProgressiveDisclosureProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  const getThemeClasses = (theme: string) => {
    const themes = {
      default: {
        container: 'disclosure-default',
        header: 'header-default',
        badge: 'badge-default'
      },
      primary: {
        container: 'disclosure-primary',
        header: 'header-primary', 
        badge: 'badge-primary'
      },
      success: {
        container: 'disclosure-success',
        header: 'header-success',
        badge: 'badge-success'
      },
      warning: {
        container: 'disclosure-warning',
        header: 'header-warning',
        badge: 'badge-warning'
      },
      danger: {
        container: 'disclosure-danger',
        header: 'header-danger',
        badge: 'badge-danger'
      }
    }
    return themes[theme as keyof typeof themes] || themes.default
  }

  const themeClasses = getThemeClasses(theme)

  const levelConfig = {
    basic: { label: 'Cơ bản', color: '#22c55e' },
    detailed: { label: 'Chi tiết', color: '#3b82f6' },
    expert: { label: 'Chuyên gia', color: '#8b5cf6' }
  }

  return (
    <div className={`progressive-disclosure ${themeClasses.container}`}>
      <div 
        className={`disclosure-header ${themeClasses.header} ${isExpanded ? 'expanded' : ''}`}
        onClick={() => setIsExpanded(!isExpanded)}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            setIsExpanded(!isExpanded)
          }
        }}
      >
        <div className="header-content">
          <div className="header-main">
            <div className="header-icon">{icon}</div>
            <div className="header-text">
              <h3 className="header-title">{title}</h3>
              <p className="header-summary">{summary}</p>
            </div>
          </div>
          
          <div className="header-meta">
            <div 
              className={`level-badge ${themeClasses.badge}`}
              style={{ backgroundColor: levelConfig[level].color }}
            >
              {levelConfig[level].label}
            </div>
            <div className="expand-indicator">
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 20 20" 
                className={`expand-icon ${isExpanded ? 'expanded' : ''}`}
              >
                <path 
                  d="M5 7l5 5 5-5" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  fill="none"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className={`disclosure-content ${isExpanded ? 'expanded' : ''}`}>
        <div className="content-inner">
          {children}
        </div>
      </div>
    </div>
  )
}

// Specialized components for different content types
interface DataVisualizationProps {
  title: string
  data: Record<string, any>
  chart?: 'bar' | 'line' | 'pie' | 'gauge'
  theme?: string
}

export function DataVisualization({ title, data, chart = 'bar', theme = 'default' }: DataVisualizationProps) {
  return (
    <ProgressiveDisclosure
      title={title}
      summary={`Hiển thị ${Object.keys(data).length} điểm dữ liệu`}
      level="detailed"
      icon="📊"
      theme={theme as any}
    >
      <div className="data-visualization">
        <div className="chart-container">
          {/* This would integrate with a charting library like Chart.js or D3 */}
          <div className="chart-placeholder">
            <div className="chart-type">{chart.toUpperCase()} CHART</div>
            <div className="chart-data">
              {Object.entries(data).map(([key, value]) => (
                <div key={key} className="data-row">
                  <span className="data-key">{key}</span>
                  <span className="data-value">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </ProgressiveDisclosure>
  )
}

interface TechnicalDetailsProps {
  title: string
  details: Record<string, any>
  codeSnippet?: string
  documentation?: string
}

export function TechnicalDetails({ title, details, codeSnippet, documentation }: TechnicalDetailsProps) {
  return (
    <ProgressiveDisclosure
      title={title}
      summary="Chi tiết kỹ thuật cho developers và data scientists"
      level="expert"
      icon="🔬"
      theme="primary"
    >
      <div className="technical-details">
        {Object.entries(details).length > 0 && (
          <div className="details-section">
            <h4>Thông số kỹ thuật</h4>
            <div className="details-grid">
              {Object.entries(details).map(([key, value]) => (
                <div key={key} className="detail-item">
                  <span className="detail-label">{key}</span>
                  <span className="detail-value">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {codeSnippet && (
          <div className="code-section">
            <h4>Mã nguồn tham khảo</h4>
            <pre className="code-block">
              <code>{codeSnippet}</code>
            </pre>
          </div>
        )}

        {documentation && (
          <div className="docs-section">
            <h4>Tài liệu</h4>
            <div className="docs-content" dangerouslySetInnerHTML={{ __html: documentation }} />
          </div>
        )}
      </div>
    </ProgressiveDisclosure>
  )
}

interface StepByStepGuideProps {
  title: string
  steps: Array<{
    title: string
    description: string
    status?: 'pending' | 'active' | 'completed' | 'error'
    details?: string
  }>
}

export function StepByStepGuide({ title, steps }: StepByStepGuideProps) {
  const [activeStep, setActiveStep] = useState(0)

  return (
    <ProgressiveDisclosure
      title={title}
      summary={`Hướng dẫn ${steps.length} bước`}
      level="detailed"
      icon="📋"
      theme="success"
      defaultExpanded={true}
    >
      <div className="step-guide">
        <div className="steps-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="steps-list">
          {steps.map((step, index) => (
            <div 
              key={index}
              className={`step-item ${step.status || (index === activeStep ? 'active' : index < activeStep ? 'completed' : 'pending')}`}
              onClick={() => setActiveStep(index)}
            >
              <div className="step-marker">
                <div className="step-number">{index + 1}</div>
              </div>
              
              <div className="step-content">
                <h4 className="step-title">{step.title}</h4>
                <p className="step-description">{step.description}</p>
                
                {step.details && index === activeStep && (
                  <div className="step-details">
                    <p>{step.details}</p>
                  </div>
                )}
              </div>
              
              <div className="step-status">
                {step.status === 'completed' && <span className="status-icon">✅</span>}
                {step.status === 'error' && <span className="status-icon">❌</span>}
                {step.status === 'active' && <span className="status-icon">⏳</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </ProgressiveDisclosure>
  )
}