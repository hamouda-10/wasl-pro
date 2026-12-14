import React from 'react'

type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'brand' | 'muted'

const TONES: Record<Tone, string> = {
  ok: 'bg-ok/12 text-ok border-ok/30',
  warn: 'bg-warn/12 text-warn border-warn/30',
  bad: 'bg-bad/12 text-bad border-bad/30',
  info: 'bg-info/12 text-info border-info/30',
  brand: 'bg-brand/12 text-brand-400 border-brand/30',
  muted: 'bg-white/5 text-muted border-white/10',
}
const DOTS: Record<Tone, string> = {
  ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad', info: 'bg-info', brand: 'bg-brand', muted: 'bg-muted',
}

export function Badge({ tone = 'muted', children, dot = true, className = '' }: { tone?: Tone; children: React.ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none whitespace-nowrap ${TONES[tone]} ${className}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} />}
      {children}
    </span>
  )
}

export function Chip({ children, onRemove }: { children: React.ReactNode; onRemove?: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-panel2 px-2 py-1 text-[11px] text-muted">
      {children}
      {onRemove && (
        <button onClick={onRemove} className="text-dim hover:text-white" aria-label="remove">
          ×
        </button>
      )}
    </span>
  )
}
