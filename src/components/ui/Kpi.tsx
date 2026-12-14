import React from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

export function Money({ v, lang }: { v: number; lang: 'ar' | 'en' }) {
  const n = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(v))
  return (
    <span className="flex items-baseline gap-1 whitespace-nowrap">
      <span>{n}</span>
      <span className="text-[11px] font-bold text-muted">{lang === 'ar' ? 'ج.م' : 'EGP'}</span>
    </span>
  )
}

export function Kpi({
  label, value, sub, delta, icon, tone = 'brand', spark,
}: {
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  delta?: number
  icon?: React.ReactNode
  tone?: 'brand' | 'ok' | 'warn' | 'info' | 'bad'
  spark?: number[]
}) {
  const toneRing: Record<string, string> = {
    brand: 'text-brand-400 bg-brand/10 border-brand/25',
    ok: 'text-ok bg-ok/10 border-ok/25',
    warn: 'text-warn bg-warn/10 border-warn/25',
    info: 'text-info bg-info/10 border-info/25',
    bad: 'text-bad bg-bad/10 border-bad/25',
  }
  const up = (delta ?? 0) >= 0
  return (
    <div className="card card-pad relative overflow-hidden">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-semibold text-muted">{label}</p>
          <p className="num mt-1.5 flex flex-wrap items-baseline gap-x-1 text-[20px] font-extrabold leading-none text-white sm:text-[22px]">{value}</p>
        </div>
        {icon && <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border ${toneRing[tone]}`}>{icon}</span>}
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        {delta !== undefined ? (
          <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${up ? 'text-ok' : 'text-bad'}`}>
            {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            <span className="num">{Math.abs(delta).toFixed(1)}%</span>
          </span>
        ) : (
          <span />
        )}
        {sub && <span className="truncate text-[11px] text-dim">{sub}</span>}
      </div>
      {spark && <Sparkline data={spark} />}
    </div>
  )
}

export function Sparkline({ data, color = '#FF6B00' }: { data: number[]; color?: string }) {
  const w = 100
  const h = 26
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const pts = data.map((v, i) => {
    const x = (i / Math.max(data.length - 1, 1)) * w
    const y = h - ((v - min) / Math.max(max - min, 1)) * (h - 4) - 2
    return `${x.toFixed(2)},${y.toFixed(2)}`
  })
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="mt-2 h-7 w-full opacity-80">
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
