interface ErrorBannerProps {
  message: string
  onRetry: () => void
}

// Failure state per the interface's own voice: says exactly what happened and
// gives one action to recover — never a vague "Something went wrong" toast.
export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="error-banner">
      <div className="icon">⚠</div>
      <div className="msg">Không tải được dữ liệu</div>
      <div className="detail">{message}</div>
      <button className="retry-btn" onClick={onRetry}>
        ↻ Thử lại
      </button>
    </div>
  )
}
