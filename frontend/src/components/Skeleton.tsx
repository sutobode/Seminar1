export function SkeletonBlock({ height }: { height?: number }) {
  return <div className="skeleton skeleton-block" style={height ? { height, margin: 0 } : undefined} />
}

export function SkeletonText({ width }: { width?: string }) {
  return <div className="skeleton skeleton-text" style={width ? { width } : undefined} />
}
