import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Package, Search, Store, Truck } from 'lucide-react'
import { useStore } from '../../store/store'
import { STATUS_LABEL } from '../../lib/format'

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, shipments, data } = useStore()
  const [q, setQ] = useState('')
  const nav = useNavigate()

  useEffect(() => {
    if (open) setQ('')
  }, [open])

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return { shipments: shipments.slice(0, 4), merchants: data.merchants.slice(0, 3), couriers: data.couriers.slice(0, 3) }
    return {
      shipments: shipments.filter((s) => `${s.awb} ${s.customerAr} ${s.customerEn} ${s.phone} ${s.areaAr}`.toLowerCase().includes(term)).slice(0, 5),
      merchants: data.merchants.filter((m) => `${m.nameAr} ${m.nameEn} ${m.contactAr}`.toLowerCase().includes(term)).slice(0, 3),
      couriers: data.couriers.filter((c) => `${c.nameAr} ${c.nameEn} ${c.phone}`.toLowerCase().includes(term)).slice(0, 3),
    }
  }, [q, shipments, data])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[55] flex items-start justify-center p-4 pt-[12vh]">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="anim-in relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-coal shadow-2xl">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <Search size={16} className="text-dim" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('app.search')}
            className="h-7 flex-1 bg-transparent text-[13px] text-white outline-none placeholder:text-dim"
          />
          <kbd className="rounded border border-line bg-panel2 px-1.5 py-0.5 text-[10px] text-dim">ESC</kbd>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-2">
          {results.shipments.length > 0 && (
            <>
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-dim">{t('nav.shipments')}</p>
              {results.shipments.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { nav(`/app/shipments?focus=${s.awb}`); onClose() }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-start hover:bg-white/5"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand/12 text-brand-400"><Package size={13} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-bold text-white">{s.awb}</span>
                    <span className="block truncate text-[10.5px] text-dim">{lang === 'ar' ? s.customerAr : s.customerEn} · {lang === 'ar' ? s.areaAr : s.areaEn}</span>
                  </span>
                  <span className="shrink-0 text-[10px] text-dim">{STATUS_LABEL[s.status][lang]}</span>
                </button>
              ))}
            </>
          )}
          {results.merchants.length > 0 && (
            <>
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-dim">{t('nav.merchants')}</p>
              {results.merchants.map((m) => (
                <button key={m.id} onClick={() => { nav(`/app/merchants?focus=${m.id}`); onClose() }} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-start hover:bg-white/5">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-info/12 text-info"><Store size={13} /></span>
                  <span className="truncate text-[12px] font-bold text-white">{lang === 'ar' ? m.nameAr : m.nameEn}</span>
                </button>
              ))}
            </>
          )}
          {results.couriers.length > 0 && (
            <>
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-dim">{t('nav.couriers')}</p>
              {results.couriers.map((c) => (
                <button key={c.id} onClick={() => { nav(`/app/couriers?focus=${c.id}`); onClose() }} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-start hover:bg-white/5">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-ok/12 text-ok"><Truck size={13} /></span>
                  <span className="truncate text-[12px] font-bold text-white">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                </button>
              ))}
            </>
          )}
          {results.shipments.length + results.merchants.length + results.couriers.length === 0 && (
            <p className="px-2 py-8 text-center text-[12px] text-dim">{t('app.empty')}</p>
          )}
        </div>
      </div>
    </div>
  )
}
