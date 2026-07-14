import type { Features, WhatifState } from '../types'
import { featureLabel, featureValue } from '../data/featureMeta'

interface FeatureDetailsProps {
  features: Features
  whatifData: WhatifState | null
}

export function FeatureDetails({ features, whatifData }: FeatureDetailsProps) {
  const changed = whatifData
    ? new Set(Object.keys(whatifData.origFeatures).filter((k) => whatifData.origFeatures[k] !== whatifData.newFeatures[k]))
    : new Set<string>()

  return (
    <div className="panel mt-1">
      <div className="panel-title">Chi tiết hồ sơ</div>
      <div className="panel-body">
        {Object.entries(features).map(([k, v]) => (
          <div className="feature-row" key={k}>
            <span className="feature-key">{featureLabel(k)}</span>
            <span className={`feature-val${changed.has(k) ? ' changed' : ''}`}>
              {changed.has(k) && whatifData && (
                <span className="old">{featureValue(k, whatifData.origFeatures[k])}</span>
              )}
              {featureValue(k, v)}
            </span>
          </div>
        ))}
        {whatifData && (
          <div style={{ paddingTop: '.5rem', fontSize: '.7rem', color: 'var(--brass-dark)', textAlign: 'center', fontWeight: 600 }}>
            Đang xem kịch bản What-If
          </div>
        )}
      </div>
    </div>
  )
}
