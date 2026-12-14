import React, { useEffect } from 'react'
import { X } from 'lucide-react'

export function Drawer({
  open, onClose, title, sub, children, footer, width = 'max-w-xl',
}: {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  sub?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  width?: string
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <aside className={`drawer-in relative z-10 flex h-full w-full ${width} flex-col border-line bg-coal shadow-2xl border-s ms-auto`}>
        <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-extrabold text-white">{title}</h2>
            {sub && <p className="mt-0.5 truncate text-[11.5px] text-dim">{sub}</p>}
          </div>
          <button onClick={onClose} aria-label="close" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line bg-panel2 text-muted hover:text-white">
            <X size={15} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
        {footer && <footer className="border-t border-line bg-panel/60 p-3">{footer}</footer>}
      </aside>
    </div>
  )
}

export function Modal({
  open, onClose, title, sub, children, footer, wide,
}: {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  sub?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={`anim-in relative z-10 w-full ${wide ? 'max-w-2xl' : 'max-w-md'} rounded-t-2xl border border-line bg-coal shadow-2xl sm:rounded-2xl`}>
        <header className="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5">
          <div>
            <h2 className="text-[15px] font-extrabold text-white">{title}</h2>
            {sub && <p className="mt-0.5 text-[11.5px] text-dim">{sub}</p>}
          </div>
          <button onClick={onClose} aria-label="close" className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-panel2 text-muted hover:text-white">
            <X size={15} />
          </button>
        </header>
        <div className="max-h-[70vh] overflow-y-auto p-4">{children}</div>
        {footer && <footer className="border-t border-line p-3">{footer}</footer>}
      </div>
    </div>
  )
}
