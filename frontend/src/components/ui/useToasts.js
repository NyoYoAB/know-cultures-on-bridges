import { useCallback, useState } from 'react'

/** Small helper for pages that do not need their own store. Returns { toasts, push, dismiss }. */
export function useToasts() {
  const [toasts, setToasts] = useState([])
  const dismiss = useCallback((id) => setToasts((l) => l.filter((t) => t.id !== id)), [])
  const push = useCallback((text, tone = 'info', durationMs) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((l) => [...l.slice(-3), { id, text, tone, durationMs }])
    return id
  }, [])
  return { toasts, push, dismiss }
}
