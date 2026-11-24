import { useCallback, useEffect, useRef } from 'react'
import Icon from './Icon.jsx'
import IconButton from './IconButton.jsx'

const ICON = { info: 'info', success: 'check', error: 'cross', warning: 'warning' }
const LABEL = { info: 'Note', success: 'Done', error: 'Problem', warning: 'Careful' }

/**
 * One toast. It always has an icon, a text label and a close button.
 * Its timer stops while the pointer is over it or focus is inside it (WCAG 2.2.1).
 * Props: tone ('info' | 'success' | 'error' | 'warning'), children, onDismiss, durationMs (0 = stays).
 */
export function Toast({ tone = 'info', children, onDismiss, durationMs = 6000, ...rest }) {
  const timer = useRef(null)
  const dismissRef = useRef(onDismiss)
  useEffect(() => {
    dismissRef.current = onDismiss
  })
  const stop = () => clearTimeout(timer.current)
  const start = useCallback(() => {
    clearTimeout(timer.current)
    if (durationMs > 0) timer.current = setTimeout(() => dismissRef.current?.(), durationMs)
  }, [durationMs])
  useEffect(() => {
    start()
    return () => clearTimeout(timer.current)
  }, [start])
  return (
    <div className={`kc-toast kc-toast--${tone}`} onMouseEnter={stop} onMouseLeave={start} onFocus={stop} onBlur={start} {...rest}>
      <span className="kc-toast__icon">
        <Icon name={ICON[tone]} size="1.4em" />
      </span>
      <p className="kc-toast__text">
        <strong className="kc-toast__tone">{LABEL[tone]}: </strong>
        {children}
      </p>
      <IconButton icon="close" label="Dismiss message" variant="ghost" onClick={() => onDismiss?.()} />
    </div>
  )
}

/**
 * Live region that holds the toasts. Keep it in the page all the time, so screen readers announce new toasts.
 * Props: toasts [{ id, tone, text, durationMs? }], onDismiss(id).
 */
export function ToastRegion({ toasts, onDismiss }) {
  const ref = useRef(null)
  // The region is fixed at the bottom. Publish its height as --kc-toast-clearance on <html>: the page scrolls
  // focused controls above it and keeps room at the end, so a toast never covers the focus (WCAG 2.4.11).
  useEffect(() => {
    const el = ref.current
    const root = document.documentElement
    if (!el) return undefined
    const set = () => {
      const h = el.getBoundingClientRect().height
      root.style.setProperty('--kc-toast-clearance', h > 0 ? `calc(${Math.ceil(h)}px + 1.5rem)` : '0px')
    }
    set()
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(set)
    ro?.observe(el)
    return () => {
      ro?.disconnect()
      root.style.removeProperty('--kc-toast-clearance')
    }
  }, [])
  return (
    <div ref={ref} className="kc-toast-region" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <Toast key={t.id} tone={t.tone} durationMs={t.durationMs} onDismiss={() => onDismiss(t.id)} data-testid={`toast-${t.tone ?? 'info'}`}>
          {t.text}
        </Toast>
      ))}
    </div>
  )
}
