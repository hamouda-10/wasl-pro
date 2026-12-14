import React from 'react'
import { Check, X } from 'lucide-react'

export function Progress({ value, tone = 'brand', className = '' }: { value: number; tone?: 'brand' | 'ok' | 'warn' | 'bad' | 'info'; className?: string }) {
  const colors = { brand: 'bg-brand', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad', info: 'bg-info' }
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-white/8 ${className}`}>
      <div className={`h-full rounded-full ${colors[tone]} transition-all duration-500`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

export function Tabs({
  tabs, active, onChange,
}: { tabs: { id: string; label: string; count?: number }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div className="scroll-x flex gap-1 rounded-xl border border-line bg-panel2 p-1">
      {tabs.map((tb) => (
        <button
          key={tb.id}
          onClick={() => onChange(tb.id)}
          className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-bold transition ${active === tb.id ? 'bg-brand text-black' : 'text-muted hover:text-white'}`}
        >
          {tb.label}
          {tb.count !== undefined && (
            <span className={`num rounded px-1 text-[10px] ${active === tb.id ? 'bg-black/20' : 'bg-white/10'}`}>{tb.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}

export function Toasts({ toasts }: { toasts: { id: number; msg: string; tone: string }[] }) {
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="anim-in pointer-events-auto flex items-center gap-2 rounded-xl border border-line bg-panel3/95 px-3.5 py-2.5 text-[12.5px] font-semibold text-white shadow-2xl backdrop-blur"
        >
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${t.tone === 'bad' ? 'bg-bad/20 text-bad' : 'bg-ok/20 text-ok'}`}>
            {t.tone === 'bad' ? <X size={12} /> : <Check size={12} />}
          </span>
          <span className="min-w-0">{t.msg}</span>
        </div>
      ))}
    </div>
  )
}

export function StatRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line/60 py-2 text-[12.5px] last:border-0">
      <span className="text-dim">{label}</span>
      <span className="num font-bold text-white">{value}</span>
    </div>
  )
}

export function Empty({ title, hint, icon }: { title: string; hint?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
      {icon && <span className="grid h-10 w-10 place-items-center rounded-2xl border border-line bg-panel2 text-dim">{icon}</span>}
      <p className="text-[13px] font-bold text-white">{title}</p>
      {hint && <p className="max-w-xs text-[11.5px] text-dim">{hint}</p>}
    </div>
  )
}
