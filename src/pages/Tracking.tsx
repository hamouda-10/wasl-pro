import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Clock, MapPin, Package, Phone, Search, Star, Truck, ArrowLeft } from 'lucide-react'
import { useStore } from '../store/store'
import { LiveMap } from '../components/LiveMap'
import { Badge } from '../components/ui/Badge'
import { DemoBadge } from '../components/ui/DemoBadge'
import { Button } from '../components/ui/Button'
import { STATUS_LABEL, STATUS_TONE, dateTime, egp, timeAgo } from '../lib/format'
import type { Shipment, ShipmentStatus } from '../data/types'

const STEPS: { key: ShipmentStatus; ar: string; en: string }[] = [
  { key: 'new', ar: 'تم الإنشاء', en: 'Created' },
  { key: 'picked_up', ar: 'تم الاستلام', en: 'Picked up' },
  { key: 'in_transit', ar: 'في الطريق', en: 'In transit' },
  { key: 'out_for_delivery', ar: 'خرج للتوصيل', en: 'Out for delivery' },
  { key: 'delivered', ar: 'تم التسليم', en: 'Delivered' },
]

export function Tracking() {
  const { awb } = useParams()
  const { lang, data, shipments, rateShipment, toast } = useStore()
  const [q, setQ] = useState(awb ?? '')
  const [found, setFound] = useState<Shipment | null>(null)
  const [stars, setStars] = useState(0)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (awb) {
      const s = shipments.find((x) => x.awb.toUpperCase() === awb.toUpperCase())
      if (s) setFound(s)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awb])

  useEffect(() => {
    if (!found) return
    const fresh = shipments.find((s) => s.id === found.id)
    if (fresh && fresh !== found) setFound(fresh)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shipments])

  const search = (value?: string) => {
    const term = (value ?? q).trim().toUpperCase()
    const s = shipments.find((x) => x.awb.toUpperCase() === term)
    setFound(s ?? null)
    if (!s) toast(lang === 'ar' ? 'مفيش شحنة بالرقم ده' : 'No shipment with that number', 'warn')
    setStars(0)
    setSent(false)
  }

  const courier = found ? data.couriers.find((c) => c.id === found.courierId) : null
  const idx = found ? Math.max(0, STEPS.findIndex((s) => s.key === found.status)) : 0
  const isDelivered = found?.status === 'delivered'

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none"><path d="M3 17V8.5l4.6 5.2L12 7l4.4 6.7L21 8.5V17" stroke="#0B0B0C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="text-[14px] font-extrabold text-slate-900">WASL <span className="text-brand">PRO</span></span>
          </Link>
          <span className="text-[11px] font-semibold text-slate-400">/ {lang === 'ar' ? 'تتبع الشحنة' : 'Track shipment'}</span>
          <DemoBadge />
          <Link to="/app" className="ms-auto inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-500 hover:text-slate-900">
            <ArrowLeft size={13} /> {lang === 'ar' ? 'لوحة الإدارة' : 'Admin'}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-[24px] font-extrabold tracking-tight">{lang === 'ar' ? 'فين شحنتك دلوقتي؟' : 'Where is your shipment?'}</h1>
        <p className="mt-1 text-[12.5px] text-slate-600">{lang === 'ar' ? 'اكتب رقم الشحنة اللي وصلك في رسالة من التاجر.' : 'Enter the tracking number you received from the merchant.'}</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search()}
            placeholder="WS-EG-482100"
            className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3 font-mono text-[13px] outline-none focus:border-brand"
          />
          <Button variant="primary" className="h-11" onClick={() => search()}>
            <Search size={15} /> {lang === 'ar' ? 'تتبع' : 'Track'}
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[10.5px] text-slate-400">{lang === 'ar' ? 'أرقام للتجربة:' : 'Demo numbers:'}</span>
          {data.shipments.slice(0, 4).map((s) => (
            <button key={s.id} onClick={() => { setQ(s.awb); search(s.awb) }} className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-[10.5px] text-slate-600 hover:border-brand hover:text-brand-600">
              {s.awb}
            </button>
          ))}
        </div>

        {found && (
          <div className="mt-6 space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[13px] font-extrabold">{found.awb}</p>
                  <p className="mt-0.5 text-[11.5px] text-slate-500">{lang === 'ar' ? found.addressAr : found.addressEn}</p>
                </div>
                <Badge tone={STATUS_TONE[found.status]}>{STATUS_LABEL[found.status][lang]}</Badge>
              </div>

              <div className="mt-5 flex items-center gap-1">
                {STEPS.map((s, i) => (
                  <div key={s.key} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex w-full items-center">
                      <span className={`h-1 flex-1 rounded ${i === 0 ? 'bg-transparent' : i <= idx ? 'bg-brand' : 'bg-slate-200'}`} />
                      <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9px] font-bold ${i <= idx ? 'bg-brand text-black' : 'bg-slate-200 text-slate-500'}`}>
                        {i <= idx ? <CheckCircle2 size={12} /> : i + 1}
                      </span>
                      <span className={`h-1 flex-1 rounded ${i === STEPS.length - 1 ? 'bg-transparent' : i < idx ? 'bg-brand' : 'bg-slate-200'}`} />
                    </div>
                    <span className={`text-center text-[9.5px] font-bold ${i <= idx ? 'text-slate-900' : 'text-slate-400'}`}>{lang === 'ar' ? s.ar : s.en}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { icon: Clock, label: lang === 'ar' ? 'الوقت المتوقع' : 'ETA', value: isDelivered ? (lang === 'ar' ? 'تم التسليم' : 'Delivered') : lang === 'ar' ? 'غدًا قبل ٦ م' : 'Tomorrow 6 PM' },
                  { icon: Package, label: lang === 'ar' ? 'القطع' : 'Pieces', value: String(found.pieces) },
                  { icon: MapPin, label: lang === 'ar' ? 'المنطقة' : 'Area', value: lang === 'ar' ? found.areaAr : found.areaEn },
                  { icon: Truck, label: 'COD', value: found.cod ? egp(found.cod, lang) : '—' },
                ].map((k) => {
                  const Icon = k.icon
                  return (
                    <div key={k.label} className="rounded-xl border border-slate-200 bg-[#FBFBFC] p-2.5">
                      <p className="flex items-center gap-1 text-[9.5px] text-slate-500"><Icon size={11} /> {k.label}</p>
                      <p className="mt-0.5 truncate text-[11.5px] font-extrabold text-slate-900">{k.value}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0C0E] p-2">
              <LiveMap couriers={courier ? [courier] : []} shipments={[found]} height={260} activeCourierId={courier?.id ?? null} />
            </div>

            {courier && (
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-[12px] font-extrabold text-brand-400">{(lang === 'ar' ? courier.nameAr : courier.nameEn).slice(0, 2)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-extrabold">{lang === 'ar' ? courier.nameAr : courier.nameEn}</p>
                  <p className="text-[10.5px] text-slate-500">{lang === 'ar' ? 'مندوب التوصيل' : 'Delivery courier'} · {lang === 'ar' ? courier.vehicleAr : courier.vehicleEn}</p>
                </div>
                <a href={`tel:${courier.phone}`} className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 text-slate-600"><Phone size={15} /></a>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="mb-3 text-[12px] font-extrabold">{lang === 'ar' ? 'خط سير الشحنة' : 'Shipment timeline'}</p>
              <ol className="relative space-y-3 ps-4">
                <span className="absolute inset-y-1 start-[5px] w-px bg-slate-200" />
                {found.timeline.slice().reverse().map((e, i) => (
                  <li key={i} className="relative">
                    <span className={`absolute -start-4 top-1 h-2.5 w-2.5 rounded-full border-2 border-white ${i === 0 ? 'bg-brand' : 'bg-slate-300'}`} />
                    <p className="text-[11.5px] font-semibold text-slate-800">{lang === 'ar' ? e.noteAr : e.noteEn}</p>
                    <p className="text-[10px] text-slate-400">{dateTime(e.at, lang)} · {timeAgo(e.at, lang)}</p>
                  </li>
                ))}
              </ol>
            </div>

            {isDelivered && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[12px] font-extrabold">{lang === 'ar' ? 'قيّم تجربة التوصيل' : 'Rate your delivery'}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{lang === 'ar' ? 'تقييمك بيساعدنا نحسّن الخدمة.' : 'Your rating helps us improve.'}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => setStars(n)} aria-label={`${n} stars`} className={`grid h-9 w-9 place-items-center rounded-xl border ${n <= stars ? 'border-brand bg-brand/10 text-brand' : 'border-slate-200 text-slate-300'}`}>
                      <Star size={16} fill={n <= stars ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                  {found.rating ? <span className="ms-2 text-[11px] font-bold text-slate-500">{lang === 'ar' ? `تقييمك: ${found.rating} نجوم` : `You rated ${found.rating} stars`}</span> : null}
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  className="mt-3"
                  disabled={!stars || sent}
                  onClick={() => { rateShipment(found.id, stars); setSent(true); toast(lang === 'ar' ? 'شكرًا لتقييمك' : 'Thanks for your rating') }}
                >
                  {lang === 'ar' ? 'إرسال التقييم' : 'Submit rating'}
                </Button>
              </div>
            )}
          </div>
        )}

        {!found && (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <Package size={26} className="mx-auto text-slate-300" />
            <p className="mt-2 text-[12.5px] font-bold text-slate-700">{lang === 'ar' ? 'ادخل رقم الشحنة لعرض حالتها' : 'Enter a tracking number to see its status'}</p>
            <p className="mt-1 text-[11px] text-slate-400">{lang === 'ar' ? 'الرقم بيبدأ بـ WS-EG-' : 'Numbers start with WS-EG-'}</p>
          </div>
        )}
      </main>
    </div>
  )
}
