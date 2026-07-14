import { useState, useEffect } from 'react'

interface LiteracyLevelSelectorProps {
  currentLevel: 'beginner' | 'intermediate' | 'expert'
  onLevelChange: (level: 'beginner' | 'intermediate' | 'expert') => void
  showDetectionPrompt?: boolean
}

const LITERACY_DESCRIPTIONS = {
  beginner: {
    title: 'Đơn giản',
    description: 'Giải thích dễ hiểu, ít thuật ngữ kỹ thuật',
    icon: '🎯'
  },
  intermediate: {
    title: 'Trung bình', 
    description: 'Cân bằng giữa đơn giản và chi tiết kỹ thuật',
    icon: '⚖️'
  },
  expert: {
    title: 'Chuyên gia',
    description: 'Chi tiết kỹ thuật đầy đủ, thuật ngữ chuyên môn',
    icon: '🔬'
  }
}

export function LiteracyLevelSelector({ currentLevel, onLevelChange, showDetectionPrompt = true }: LiteracyLevelSelectorProps) {
  const [showAutoDetection, setShowAutoDetection] = useState(showDetectionPrompt)
  const [detectedLevel, setDetectedLevel] = useState<'beginner' | 'intermediate' | 'expert' | null>(null)

  // Simple literacy detection based on user interactions
  useEffect(() => {
    if (showAutoDetection) {
      detectUserLiteracy()
    }
  }, [showAutoDetection])

  const detectUserLiteracy = () => {
    // This is a simplified detection. In a real app, you'd track user behavior:
    // - Time spent reading explanations
    // - Questions asked
    // - Interaction patterns
    // - Self-reported background
    
    // For now, we'll use browser language and some heuristics
    const browserLang = navigator.language.toLowerCase()
    const userAgent = navigator.userAgent.toLowerCase()
    
    // Simple heuristics (replace with ML model in production)
    let detectedLevel: 'beginner' | 'intermediate' | 'expert' = 'intermediate'
    
    // Check if user has technical background indicators
    if (userAgent.includes('developer') || userAgent.includes('code')) {
      detectedLevel = 'expert'
    } else if (localStorage.getItem('hasUsedTechnicalFeatures')) {
      detectedLevel = 'expert'  
    } else if (localStorage.getItem('preferSimpleExplanations')) {
      detectedLevel = 'beginner'
    }
    
    setDetectedLevel(detectedLevel)
  }

  const handleAcceptDetection = () => {
    if (detectedLevel) {
      onLevelChange(detectedLevel)
      localStorage.setItem('userLiteracyLevel', detectedLevel)
    }
    setShowAutoDetection(false)
  }

  const handleRejectDetection = () => {
    setShowAutoDetection(false)
  }

  const handleManualSelection = (level: 'beginner' | 'intermediate' | 'expert') => {
    onLevelChange(level)
    localStorage.setItem('userLiteracyLevel', level)
    localStorage.setItem('literacyLevelManuallySet', 'true')
  }

  return (
    <div className="literacy-level-selector">
      {showAutoDetection && detectedLevel && detectedLevel !== currentLevel && (
        <div className="literacy-auto-detect">
          <div className="literacy-auto-detect-content">
            <h4>🤖 Tự động phát hiện mức độ hiểu biết</h4>
            <p>
              Dựa trên cách bạn sử dụng hệ thống, chúng tôi nghĩ bạn phù hợp với mức{' '}
              <strong>{LITERACY_DESCRIPTIONS[detectedLevel].title}</strong>: {LITERACY_DESCRIPTIONS[detectedLevel].description}
            </p>
            <div className="literacy-auto-detect-actions">
              <button 
                className="btn-primary" 
                onClick={handleAcceptDetection}
              >
                Đồng ý
              </button>
              <button 
                className="btn-secondary" 
                onClick={handleRejectDetection}
              >
                Tự chọn
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="literacy-manual-selector">
        <div className="literacy-selector-header">
          <h4>Chọn mức độ giải thích phù hợp với bạn:</h4>
        </div>
        
        <div className="literacy-options">
          {Object.entries(LITERACY_DESCRIPTIONS).map(([level, info]) => (
            <div
              key={level}
              className={`literacy-option ${currentLevel === level ? 'active' : ''}`}
              onClick={() => handleManualSelection(level as any)}
            >
              <div className="literacy-option-icon">{info.icon}</div>
              <div className="literacy-option-content">
                <div className="literacy-option-title">{info.title}</div>
                <div className="literacy-option-description">{info.description}</div>
              </div>
              <div className="literacy-option-radio">
                <input 
                  type="radio" 
                  name="literacy-level" 
                  checked={currentLevel === level}
                  onChange={() => {}}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="literacy-adaptive-note">
          <p>
            💡 <strong>Adaptive Learning:</strong> Hệ thống sẽ theo dõi cách bạn tương tác và 
            tự động điều chỉnh độ phức tạp giải thích cho phù hợp hơn theo thời gian.
          </p>
        </div>
      </div>
    </div>
  )
}

// Hook to get user's literacy level from localStorage or default
export function useUserLiteracyLevel(): [
  'beginner' | 'intermediate' | 'expert',
  (level: 'beginner' | 'intermediate' | 'expert') => void
] {
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'expert'>(() => {
    const saved = localStorage.getItem('userLiteracyLevel')
    if (saved && ['beginner', 'intermediate', 'expert'].includes(saved)) {
      return saved as 'beginner' | 'intermediate' | 'expert'
    }
    return 'intermediate'
  })

  const updateLevel = (newLevel: 'beginner' | 'intermediate' | 'expert') => {
    setLevel(newLevel)
    localStorage.setItem('userLiteracyLevel', newLevel)
  }

  return [level, updateLevel]
}