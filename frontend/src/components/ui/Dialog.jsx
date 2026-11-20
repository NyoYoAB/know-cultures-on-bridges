import { useEffect, useId, useRef } from 'react'
import IconButton from './IconButton.jsx'

/**
 * Modal dialog on the native <dialog> element: the browser traps focus, makes the rest of the page inert,
 * closes on Escape and returns focus to the control that opened it.
 * Props: open, onClose, title, children, footer (buttons), variant ('dialog' | 'sheet'), dismissible.
 * The sheet variant is the same dialog, shown as a panel that slides up from the bottom on small screens.
 */
export default function Dialog({ open, onClose, title, children, footer, variant = 'dialog', dismissible = true, ...rest }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`kc-dialog kc-dialog--${variant}`}
      aria-labelledby={titleId}
      onClose={() => onClose?.()}
      onCancel={(e) => {
        if (!dismissible) e.preventDefault()
      }}
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (dismissible && e.target === ref.current) onClose?.()
      }}
      {...rest}
    >
      <div className="kc-dialog__surface">
        <header className="kc-dialog__head">
          <h2 id={titleId} className="kc-dialog__title">
            {title}
          </h2>
          {dismissible ? <IconButton icon="close" label="Close" variant="ghost" onClick={() => onClose?.()} /> : null}
        </header>
        <div className="kc-dialog__body">{children}</div>
        {footer ? <footer className="kc-dialog__foot">{footer}</footer> : null}
      </div>
    </dialog>
  )
}
