import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../api'

interface AsyncState<T> {
  data: T | null
  error: string | null
  loading: boolean
  retry: () => void
}

// Centralizes the fetch → loading/error/data lifecycle so every level renderer
// gets a real error state (with retry) instead of hanging on a skeleton forever
// when a request fails.
export function useAsyncData<T>(fetcher: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetcherRef.current()
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Đã xảy ra lỗi không xác định.')
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt])

  return { data, error, loading, retry: () => setAttempt((a) => a + 1) }
}
