import React from 'react'

export function Card({ className = '', children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={`card ${className}`}>
      {children}
    </div>
  )
}

export function SectionCard({
  title, sub, action, children, className = '', bodyClass = '',
}: {
  title: React.ReactNode
  sub?: React.ReactNode
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClass?: string
}) {
  return (
    <div className={`card ${className}`}>
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h3 className="truncate text-[14px] font-bold text-white">{title}</h3>
          {sub && <p className="mt-0.5 truncate text-[11px] text-dim">{sub}</p>}
        </div>
        {action}
      </div>
      <div className={bodyClass || 'p-4 sm:p-5'}>{children}</div>
    </div>
  )
}
