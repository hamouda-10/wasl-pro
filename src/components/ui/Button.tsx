import React from 'react'

type Variant = 'primary' | 'outline' | 'ghost' | 'danger' | 'soft'
type Size = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-black hover:bg-brand-400 font-bold shadow-[0_8px_24px_-12px_rgba(255,107,0,0.9)]',
  outline: 'border border-line bg-panel2 text-white hover:border-brand/50 hover:text-brand-400',
  ghost: 'text-muted hover:text-white hover:bg-white/5',
  danger: 'border border-bad/40 bg-bad/10 text-bad hover:bg-bad/20',
  soft: 'bg-white/5 text-white hover:bg-white/10 border border-white/5',
}
const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-[12px] rounded-lg gap-1.5',
  md: 'h-10 px-4 text-[13px] rounded-xl gap-2',
  lg: 'h-12 px-6 text-[15px] rounded-xl gap-2',
}

export function Button({
  variant = 'outline', size = 'md', className = '', children, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none focus-ring ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
    >
      {children}
    </button>
  )
}

export function IconButton({ className = '', children, label, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-panel2 text-muted transition hover:text-white hover:border-brand/40 focus-ring ${className}`}
    >
      {children}
    </button>
  )
}
