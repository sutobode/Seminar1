import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from './api'
import type { CounterfactualScenario, FeatureValue, PredictResult, RoleId, WhatifState } from './types'
import { useAsyncData } from './hooks/useAsyncData'
import { featureLabel, featureValue } from './data/featureMeta'
import { Header } from './components/Header'
import { ModelOverviewPanel } from './components/ModelOverviewPanel'
import { ProfileList } from './components/ProfileList'
import { FeatureDetails } from './components/FeatureDetails'
import { RoleSwitch } from './components/RoleSwitch'
import { LevelDial } from './components/LevelDial'
import { PrinciplesPanel } from './components/PrinciplesPanel'
import { ErrorBanner } from './components/ErrorBanner'
import VietBankXAIDashboard from './components/VietBankXAIDashboard'
import { Level0 } from './components/levels/Level0'
import { Level1 } from './components/levels/Level1'
import { Level2 } from './components/levels/Level2'
import { Level3 } from './components/levels/Level3'

function App() {
  const profilesQ = useAsyncData(api.getProfiles, [])
  const principlesQ = useAsyncData(api.getPrinciples, [])
  const modelInfoQ = useAsyncData(api.getModelInfo, [])

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [activeLevel, setActiveLevel] = useState(0)
  const [role, setRole] = useState<RoleId>('customer')
  const [modelPanelOpen, setModelPanelOpen] = useState(false)
  const [showMultiModel, setShowMultiModel] = useState(true) // Default to Banking UI

  const [originalResult, setOriginalResult] = useState<PredictResult | null>(null)
  const [predictLoading, setPredictLoading] = useState(false)
  const [predictError, setPredictError] = useState<string | null>(null)
  const [whatifData, setWhatifData] = useState<WhatifState | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const profiles = profilesQ.data ?? []
  const selectedProfile = profiles.find((p) => p.id === selectedId) ?? null

  const runPredict = useCallback(() => {
    if (!selectedProfile) return
    let cancelled = false
    setPredictLoading(true)
    setPredictError(null)
    api
      .predict(selectedProfile.features)
      .then((r) => {
        if (!cancelled) {
          setOriginalResult(r)
          setPredictLoading(false)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setPredictError(err instanceof ApiError ? err.message : 'Lỗi không xác định.')
          setPredictLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProfile?.id])

  useEffect(() => {
    if (!selectedProfile) return
    setWhatifData(null)
    setActiveLevel(0)
    setActionError(null)
    return runPredict()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProfile?.id])

  function selectProfile(id: number) {
    setSelectedId(id)
  }

  async function applyScenario(scenario: CounterfactualScenario) {
    if (!selectedProfile || !originalResult) return
    setActionError(null)
    const mod = { ...selectedProfile.features, ...scenario.changes }
    try {
      const nr = await api.predict(mod)
      setWhatifData({ origFeatures: selectedProfile.features, newFeatures: mod, origResult: originalResult, newResult: nr, logic: scenario.logic })
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Không áp dụng được kịch bản này.')
    }
  }

  async function applyCustom(key: string, value: FeatureValue) {
    if (!selectedProfile || !originalResult) return
    setActionError(null)
    const mod = { ...selectedProfile.features, [key]: value }
    try {
      const nr = await api.predict(mod)
      setWhatifData({
        origFeatures: selectedProfile.features,
        newFeatures: mod,
        origResult: originalResult,
        newResult: nr,
        logic: `Tự chỉnh: ${featureLabel(key)} → ${featureValue(key, value)}`,
      })
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Không áp dụng được thay đổi này.')
    }
  }

  const currentFeatures = whatifData ? whatifData.newFeatures : selectedProfile?.features ?? null
  const currentResult = whatifData ? whatifData.newResult : originalResult
  const levelData = principlesQ.data?.levels[String(activeLevel)] ?? null
  const areas = principlesQ.data?.areas ?? []

  return (
    <>
      <Header modelPanelOpen={modelPanelOpen} onToggleModelPanel={() => setModelPanelOpen((o) => !o)} />
      <ModelOverviewPanel open={modelPanelOpen} info={modelInfoQ.data} error={modelInfoQ.error} loading={modelInfoQ.loading} onRetry={modelInfoQ.retry} />

      {showMultiModel ? (
        <div style={{ minHeight: '100vh' }}>
          <div style={{ 
            position: 'absolute',
            top: '20px',
            left: '20px',
            zIndex: 1000
          }}>
            <button 
              onClick={() => setShowMultiModel(false)}
              style={{ 
                padding: '10px 20px', 
                background: 'rgba(0,0,0,0.7)', 
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: 'bold',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.9)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.7)'}
            >
              ← Quay lại Dashboard chính
            </button>
          </div>
          <VietBankXAIDashboard />
        </div>
      ) : (
        <>
          <div className="layout">
            <div className="anim-fade" style={{ animationDelay: '.05s' }}>
              {profilesQ.error ? (
                <div className="panel">
                  <ErrorBanner message={profilesQ.error} onRetry={profilesQ.retry} />
                </div>
              ) : (
                <ProfileList profiles={profiles} selectedId={selectedId} onSelect={selectProfile} />
              )}
              {currentFeatures && <FeatureDetails features={currentFeatures} whatifData={whatifData} />}
            </div>

            <div className="anim-fade" style={{ animationDelay: '.1s' }}>
              {!selectedProfile ? (
                <div className="content" style={{ borderRadius: 'var(--radius)', border: '1px solid var(--line)' }}>
                  <div className="empty-state">
                    <div className="seal">○</div>
                    <div className="msg">Chọn hồ sơ vay từ cột bên trái</div>
                    <div className="text-sm">để xem kết quả qua 4 cấp độ giải thích AI</div>
                    <div style={{ marginTop: '20px' }}>
                      <button 
                        onClick={() => setShowMultiModel(true)}
                        style={{ 
                          padding: '16px 32px', 
                          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)', 
                          color: 'white', 
                          border: 'none', 
                          borderRadius: '12px', 
                          cursor: 'pointer',
                          fontSize: '18px',
                          fontWeight: 'bold',
                          boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
                          transition: 'all 0.3s ease',
                          transform: 'translateY(0)',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.4)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = '0 4px 15px rgba(59, 130, 246, 0.3)';
                        }}
                      >
                        <span style={{ position: 'relative', zIndex: 1 }}>
                          🏦 Hệ thống Phân tích Tín dụng AI
                        </span>
                        <div style={{
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
                          zIndex: 0
                        }}></div>
                      </button>
                      <div style={{ 
                        marginTop: '12px', 
                        fontSize: '14px', 
                        color: '#666',
                        textAlign: 'center'
                      }}>
                        Production-ready Banking UI • 4 AI Models Analysis
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <RoleSwitch role={role} onChange={setRole} />
                  <LevelDial activeLevel={activeLevel} onChange={setActiveLevel} />
                  <div className="content">
                    {predictLoading && <div className="skeleton skeleton-block" style={{ margin: 0 }} />}
                    {predictError && <ErrorBanner message={predictError} onRetry={() => runPredict()} />}
                    {currentResult && currentFeatures && !predictLoading && !predictError && (
                      <>
                        {actionError && <div className="note-box warn mt-1">{actionError}</div>}
                        <div style={{ marginBottom: '10px' }}>
                          <button 
                            onClick={() => setShowMultiModel(true)}
                            style={{ 
                              padding: '8px 16px', 
                              background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)', 
                              color: 'white', 
                              border: 'none', 
                              borderRadius: '6px', 
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1.0)'}
                          >
                            🏦 Banking AI Analysis
                          </button>
                        </div>
                        {activeLevel === 0 && <Level0 result={currentResult} />}
                        {activeLevel === 1 && <Level1 features={currentFeatures} />}
                        {activeLevel === 2 && <Level2 result={currentResult} features={currentFeatures} role={role} />}
                        {activeLevel === 3 && originalResult && (
                          <Level3
                            result={currentResult}
                            originalResult={originalResult}
                            originalFeatures={selectedProfile.features}
                            currentFeatures={currentFeatures}
                            role={role}
                            profileNote={selectedProfile.note}
                            whatifData={whatifData}
                            onApplyScenario={applyScenario}
                            onApplyCustom={applyCustom}
                            onReset={() => setWhatifData(null)}
                          />
                        )}
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="anim-fade" style={{ animationDelay: '.15s' }}>
              <div className="panel">
                <div className="panel-title">Nguyên tắc HCXAI</div>
                {principlesQ.error ? (
                  <ErrorBanner message={principlesQ.error} onRetry={principlesQ.retry} />
                ) : (
                  selectedProfile && <PrinciplesPanel levelData={levelData} activeLevel={activeLevel} areas={areas} />
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default App
