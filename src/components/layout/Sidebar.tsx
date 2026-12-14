import { NavLink } from 'react-router-dom'
import { BarChart3, LayoutDashboard, Package, Settings, Store, Truck, Wallet, X, LifeBuoy } from 'lucide-react'
import { useStore } from '../../store/store'
import { SurfaceSwitcher } from '../SurfaceSwitcher'

export const NAV = [
  { section: 'nav.section.main', items: [
    { to: '/app', key: 'nav.overview', icon: LayoutDashboard, end: true },
    { to: '/app/shipments', key: 'nav.shipments', icon: Package, badge: 'open' },
    { to: '/app/couriers', key: 'nav.couriers', icon: Truck },
  ]},
  { section: 'nav.section.business', items: [
    { to: '/app/merchants', key: 'nav.merchants', icon: Store },
    { to: '/app/finance', key: 'nav.finance', icon: Wallet, badge: 'pending' },
  ]},
  { section: 'nav.section.insights', items: [
    { to: '/app/reports', key: 'nav.reports', icon: BarChart3 },
    { to: '/app/settings', key: 'nav.settings', icon: Settings },
  ]},
] as const

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand shadow-[0_10px_30px_-12px_rgba(255,107,0,0.9)]">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
          <path d="M3 17V8.5l4.6 5.2L12 7l4.4 6.7L21 8.5V17" stroke="#0B0B0C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-[15px] font-extrabold tracking-tight text-white">WASL <span className="text-brand-400">PRO</span></span>
          <span className="mt-0.5 block text-[10px] font-semibold text-dim">Logistics OS</span>
        </span>
      )}
    </div>
  )
}

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const { t, shipments, data, lang } = useStore()
  const openCount = shipments.filter((s) => !['delivered', 'returned'].includes(s.status)).length
  const pendingCount = data.settlements.filter((s) => s.status === 'pending').length

  return (
    <div className="flex h-full w-[248px] flex-col border-e border-line bg-coal">
      <div className="flex items-center justify-between px-4 py-4">
        <Logo />
        {onClose && (
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg text-muted lg:hidden" aria-label="close menu">
            <X size={16} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 pb-3">
        {NAV.map((group) => (
          <div key={group.section} className="mb-3">
            <p className="px-2.5 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-widest text-dim/80">{t(group.section as any)}</p>
            {group.items.map((item) => {
              const Icon = item.icon
              const badge = 'badge' in item ? (item.badge === 'open' ? openCount : pendingCount) : undefined
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={'end' in item ? (item.end as boolean) : false}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group relative mb-0.5 flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[12.5px] font-semibold transition ${
                      isActive ? 'bg-brand/12 text-white' : 'text-muted hover:bg-white/[0.04] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={`absolute inset-y-1.5 start-0 w-[3px] rounded-full bg-brand transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`} />
                      <Icon size={17} className={isActive ? 'text-brand-400' : 'text-dim group-hover:text-white'} />
                      <span className="flex-1 truncate">{t(item.key as any)}</span>
                      {!!badge && (
                        <span className="num rounded-md bg-white/8 px-1.5 py-0.5 text-[10px] font-bold text-muted">{badge}</span>
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="mx-2.5 mb-2"><SurfaceSwitcher /></div>
      <div className="mx-2.5 mb-3 rounded-xl border border-line bg-panel p-3">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand/15 text-brand-400"><LifeBuoy size={14} /></span>
          <div className="min-w-0">
            <p className="truncate text-[11.5px] font-bold text-white">{t('app.role')}</p>
            <p className="truncate text-[10px] text-dim">Enterprise · RBAC</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-dim">
          <span className="h-1.5 w-1.5 rounded-full bg-ok live-dot" />
          <span>{t('app.live')} · {data.branches.length} {lang === 'ar' ? 'فروع' : 'hubs'}</span>
        </div>
      </div>
    </div>
  )
}
