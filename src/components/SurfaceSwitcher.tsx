import { Link } from 'react-router-dom'
import { BarChart3, MapPin, Store, Truck } from 'lucide-react'
import { useStore } from '../store/store'
import { IS_ADMIN, PUBLIC_URL } from '../config'

export function SurfaceSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang } = useStore()
  const items = [
    { to: '/app', icon: BarChart3, ar: 'السوبر أدمن', en: 'Super admin' },
    { to: '/merchant', icon: Store, ar: 'بوابة التاجر', en: 'Merchant' },
    { to: '/courier', icon: Truck, ar: 'تطبيق المندوب', en: 'Courier' },
    { to: IS_ADMIN ? `${PUBLIC_URL}/#/track` : '/track', icon: MapPin, ar: 'تتبع العميل', en: 'Tracking' },
  ]
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? '' : 'rounded-xl border border-line bg-panel p-1.5'}`}>
      {items.map((it) => {
        const Icon = it.icon
        return (
          <Link
            key={it.to}
            to={it.to}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-muted transition hover:bg-white/5 hover:text-white"
          >
            <Icon size={13} /> {lang === 'ar' ? it.ar : it.en}
          </Link>
        )
      })}
    </div>
  )
}
