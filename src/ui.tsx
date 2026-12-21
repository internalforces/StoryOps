import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

export type View = 'overview' | 'content' | 'lore' | 'continuity' | 'evaluation'
export type EntityKind = 'work' | 'episode' | 'character' | 'lore'

interface DialogProps {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
  footer?: ReactNode
}

export function Dialog({ title, onClose, children, wide, footer }: DialogProps) {
  const element = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useEffect(() => {
    const dialog = element.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={element} className={wide ? 'dialog dialog-wide' : 'dialog'}
      aria-labelledby={heading} onCancel={event => { event.preventDefault(); onClose() }}>
      <header>
        <h2 id={heading}>{title}</h2>
        <button type="button" className="icon-btn" aria-label="닫기" onClick={onClose}><X size={21} /></button>
      </header>
      <div className="dialog-content">{children}</div>
      {footer && <footer>{footer}</footer>}
    </dialog>
  )
}
