import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, ChevronDown, Globe, Menu, Search, Truck } from 'lucide-react'
import { useStore } from '../../store/store'
import { timeAgo } from '../../lib/format'
import { DemoBadge } from '../ui/DemoBadge'

const TITLES: Record<string, any> = {
  '/app': 'ov.title',
  '/app/shipments': 'sh.title',
  '/app/couriers': 'co.title',
  '/app/merchants': 'me.title',
  '/app/finance': 'fi.title',
  '/app/reports': 're.title',
  '/app/settings': 'nav.settings',
}

export function Topbar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  const { t, lang, setLang, branch, setBranch, data, notifications, readAll, now } = useStore()
  const [openNotif, setOpenNotif] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const loc = useLocation()
  const nav = useNavigate()
  const unread = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpenNotif(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-3 sm:px-5">
        <button onClick={onMenu} className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-panel2 text-muted lg:hidden" aria-label={t('app.menu')}>
          <Menu size={17} />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[15px] font-extrabold leading-tight text-white sm:text-[17px]">{t(TITLES[loc.pathname] ?? 'ov.title')}</h1>
          <p className="hidden items-center gap-2 truncate text-[11px] text-dim sm:flex">{t('app.tagline')} <DemoBadge /></p>
        </div>

        <button
          onClick={onSearch}
          className="hidden h-9 items-center gap-2 rounded-xl border border-line bg-panel2 px-3 text-[12px] text-dim transition hover:border-brand/40 hover:text-white md:flex"
        >
          <Search size={14} />
          <span>{t('app.search')}</span>
        </button>

        <div className="relative hidden sm:block">
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            aria-label={t('app.branch')}
            className="h-9 max-w-[150px] appearance-none rounded-xl border border-line bg-panel2 ps-3 pe-7 text-[12px] font-semibold text-white focus:border-brand/50 focus-ring"
          >
            <option value="all">{t('app.allBranches')}</option>
            {data.branches.map((b) => (
              <option key={b.id} value={b.id}>{lang === 'ar' ? b.nameAr : b.nameEn}</option>
            ))}
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-dim end-2" />
        </div>

        <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-panel2 text-muted transition hover:text-white" aria-label="language" title={t('app.lang')}>
          <Globe size={16} />
        </button>

        <div className="relative" ref={ref}>
          <button onClick={() => setOpenNotif((v) => !v)} className="relative grid h-9 w-9 place-items-center rounded-xl border border-line bg-panel2 text-muted transition hover:text-white" aria-label={t('app.notifications')}>
            <Bell size={16} />
            {unread > 0 && <span className="absolute -top-1 -end-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-extrabold text-black">{unread}</span>}
          </button>
          {openNotif && (
            <div className="anim-in absolute top-11 z-40 w-[min(340px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-line bg-coal shadow-2xl end-0">
              <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
                <p className="text-[12.5px] font-bold text-white">{t('app.notifications')}</p>
                <button onClick={readAll} className="flex items-center gap-1 text-[10.5px] font-semibold text-brand-400 hover:text-brand">
                  <CheckCheck size={12} /> {t('app.markAllRead')}
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className={`border-b border-line/60 px-3.5 py-2.5 last:border-0 ${n.read ? 'opacity-60' : ''}`}>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand/12 text-brand-400"><Truck size={12} /></span>
                      <div className="min-w-0">
                        <p className="text-[12px] font-bold text-white">{lang === 'ar' ? n.titleAr : n.titleEn}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-dim">{lang === 'ar' ? n.bodyAr : n.bodyEn}</p>
                        <p className="mt-1 text-[10px] text-dim/70">{timeAgo(n.at, lang, now)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => { setOpenNotif(false); nav('/app/shipments') }} className="w-full bg-panel2 py-2.5 text-[11.5px] font-bold text-brand-400 hover:bg-panel3">
                {t('app.viewAll')}
              </button>
            </div>
          )}
        </div>

        <div className="ms-1 flex items-center gap-2 rounded-xl border border-line bg-panel2 py-1 ps-1 pe-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-brand to-brand-600 text-[11px] font-extrabold text-black">AH</span>
          <div className="hidden leading-none sm:block">
            <p className="text-[11px] font-bold text-white">Abdelrahman H.</p>
            <p className="mt-0.5 text-[9.5px] text-dim">{t('app.role')}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
