import React from 'react'

export const CHART = {
  brand: '#FF6B00',
  brandSoft: 'rgba(255,107,0,0.18)',
  ok: '#2FBF71',
  okSoft: 'rgba(47,191,113,0.16)',
  info: '#4A9EFF',
  warn: '#F5B83D',
  bad: '#EF5350',
  muted: '#3A424E',
  grid: 'rgba(255,255,255,0.06)',
  axis: '#6B7484',
}

export function TooltipBox({ active, payload, label, formatter }: any) {
  if (!active || !payload?.length) return null
  return (
    <div dir="rtl" className="rounded-xl border border-line bg-coal/95 px-3 py-2 text-[11.5px] shadow-2xl backdrop-blur">
      {label !== undefined && <p className="mb-1 font-bold text-white">{label}</p>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-dim">{p.name}</span>
          <span className="num font-bold text-white">{formatter ? formatter(p.value, p.name) : p.value}</span>
        </div>
      ))}
    </div>
  )
}

export const axisProps = {
  tick: { fill: CHART.axis, fontSize: 11 },
  axisLine: false,
  tickLine: false,
} as const
