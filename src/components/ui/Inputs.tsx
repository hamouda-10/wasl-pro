import React from 'react'
import { Search, X } from 'lucide-react'

export function SearchInput({
  value, onChange, placeholder, className = '',
}: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={15} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-dim start-3" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-xl border border-line bg-panel2 ps-9 pe-8 text-[13px] text-white placeholder:text-dim focus:border-brand/50 focus-ring"
      />
      {value && (
        <button onClick={() => onChange('')} aria-label="clear" className="absolute top-1/2 -translate-y-1/2 text-dim hover:text-white end-2.5">
          <X size={14} />
        </button>
      )}
    </div>
  )
}

export function Select({
  value, onChange, children, className = '', label,
}: { value: string; onChange: (v: string) => void; children: React.ReactNode; className?: string; label?: string }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-10 max-w-full rounded-xl border border-line bg-panel2 px-3 text-[12.5px] font-semibold text-white focus:border-brand/50 focus-ring ${className}`}
    >
      {children}
    </select>
  )
}

export function DateInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 rounded-xl border border-line bg-panel2 px-3 text-[12.5px] font-semibold text-white focus:border-brand/50 focus-ring [color-scheme:dark]"
    />
  )
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-brand' : 'bg-panel3'} focus-ring`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${checked ? 'start-[22px]' : 'start-0.5'}`} />
    </button>
  )
}
