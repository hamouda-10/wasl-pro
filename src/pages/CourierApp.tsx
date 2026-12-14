import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Camera, CheckCircle2, ChevronLeft, MapPin, Navigation, Phone, Star, Truck, Wallet, X, XCircle, Zap,
} from 'lucide-react'
import { useStore } from '../store/store'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { LiveMap } from '../components/LiveMap'
import { Modal } from '../components/ui/Overlay'
import { Progress } from '../components/ui/Misc'
import { DemoBadge } from '../components/ui/DemoBadge'
import { COURIER_LABEL, COURIER_TONE, egp, num, STATUS_LABEL, STATUS_TONE, timeShort } from '../lib/format'
import type { Shipment } from '../data/types'

export function CourierApp() {
  const { t, lang, data, shipments, updateShipment, setCourierStatus, toast, now } = useStore()
  const [courierId, setCourierId] = useState(data.couriers[1].id)
  const [tab, setTab] = useState<'tasks' | 'map' | 'wallet' | 'profile'>('tasks')
  const [pod, setPod] = useState<Shipment | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [otp, setOtp] = useState('')
  const [detail, setDetail] = useState<Shipment | null>(null)

  const courier = data.couriers.find((c) => c.id === courierId) ?? data.couriers[0]
  const mine = useMemo(() => shipments.filter((s) => s.courierId === courier.id), [shipments, courier.id])
  const active = mine.filter((s) => ['assigned', 'picked_up', 'in_transit', 'out_for_delivery'].includes(s.status))
  const doneToday = mine.filter((s) => s.status === 'delivered')
  const earnings = doneToday.length * 15 + 45
  const cash = mine.filter((s) => s.status === 'delivered').reduce((a, s) => a + s.cod, 0) + courier.codInHand

  const week = useMemo(
    () => [6, 5, 4, 3, 2, 1, 0].map((i) => {
      const d0 = new Date(now - i * 86400000)
      const key = d0.toISOString().slice(0, 10)
      return {
        day: new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'short' }).format(d0),
        v: shipments.filter((s) => s.courierId === courier.id && s.status === 'delivered' && s.updatedAt.slice(0, 10) === key).length || (i === 0 ? doneToday.length : 0),
      }
    }),
    [shipments, courier.id, now, lang, doneToday.length],
  )
  const maxWeek = Math.max(...week.map((w) => w.v), 1)

  return (
    <div className="min-h-screen bg-[#07080A] py-0 sm:py-6">
      <div className="relative mx-auto min-h-screen w-full max-w-[430px] overflow-hidden border-line bg-ink sm:min-h-[860px] sm:rounded-[32px] sm:border sm:shadow-[0_40px_80px_-40px_rgba(0,0,0,1)]">
        {/* header */}
        <header className="sticky top-0 z-30 border-b border-line bg-coal/95 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-600 text-[11px] font-extrabold text-black">
              {(lang === 'ar' ? courier.nameAr : courier.nameEn).slice(0, 2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-extrabold text-white">{lang === 'ar' ? courier.nameAr : courier.nameEn}</p>
              <p className="flex items-center gap-1 text-[10px] text-dim">
                <span className={`h-1.5 w-1.5 rounded-full ${courier.status === 'available' ? 'bg-ok' : courier.status === 'on_route' ? 'bg-brand' : 'bg-muted'}`} />
                {COURIER_LABEL[courier.status][lang]} · {lang === 'ar' ? courier.zoneAr : courier.zoneEn}
              </p>
            </div>
            <select
              value={courierId}
              onChange={(e) => setCourierId(e.target.value)}
              aria-label="courier"
              className="max-w-[90px] rounded-lg border border-line bg-panel2 px-1.5 py-1 text-[10px] font-bold text-white"
            >
              {data.couriers.slice(0, 8).map((c) => (
                <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="mt-2 flex justify-center"><DemoBadge /></div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[
              [num(active.length), lang === 'ar' ? 'مهام' : 'tasks'],
              [egp(earnings, lang), lang === 'ar' ? 'أرباح النهاردة' : 'earnings'],
              [egp(cash, lang), lang === 'ar' ? 'نقدية معاك' : 'cash'],
            ].map(([v, l]) => (
              <div key={l as string} className="rounded-xl border border-line bg-panel px-2 py-1.5">
                <p className="num text-[12px] font-extrabold text-white">{v}</p>
                <p className="text-[9px] text-dim">{l}</p>
              </div>
            ))}
          </div>
        </header>

        <main className="px-3 pb-24 pt-3">
          {tab === 'tasks' && (
            <div className="space-y-2.5">
              {active.length === 0 && (
                <div className="rounded-2xl border border-line bg-panel p-6 text-center">
                  <CheckCircle2 size={26} className="mx-auto text-ok" />
                  <p className="mt-2 text-[13px] font-bold text-white">{lang === 'ar' ? 'مفيش مهام مفتوحة' : 'No open tasks'}</p>
                  <p className="mt-1 text-[11px] text-dim">{lang === 'ar' ? 'كل الشحنات اتسلّمت. استنى إسناد جديد من الفرع.' : 'All shipments delivered. Waiting for new dispatch.'}</p>
                </div>
              )}
              {active.map((s) => (
                <div key={s.id} className="rounded-2xl border border-line bg-panel p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[11.5px] font-extrabold text-white">{s.awb}</p>
                      <p className="mt-0.5 truncate text-[11px] text-white/80">{lang === 'ar' ? s.customerAr : s.customerEn} · {lang === 'ar' ? s.areaAr : s.areaEn}</p>
                    </div>
                    <Badge tone={STATUS_TONE[s.status]} dot={false}>{STATUS_LABEL[s.status][lang]}</Badge>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-[10.5px] text-dim">
                    <MapPin size={11} /> <span className="truncate">{lang === 'ar' ? s.addressAr : s.addressEn}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between rounded-xl bg-white/[0.04] px-2.5 py-2">
                    <span className="text-[10px] text-dim">COD</span>
                    <span className="num text-[12.5px] font-extrabold text-brand-400">{egp(s.cod, lang)}</span>
                  </div>
                  <div className="mt-2.5 flex gap-1.5">
                    {s.status === 'assigned' && (
                      <>
                        <Button size="sm" variant="primary" className="flex-1" onClick={() => { updateShipment(s.id, { status: 'picked_up' }, { ar: 'تم استلام الشحنة من الفرع', en: 'Picked up from hub' }); toast(lang === 'ar' ? 'تم قبول المهمة' : 'Task accepted') }}>
                          <CheckCircle2 size={13} /> {lang === 'ar' ? 'قبول' : 'Accept'}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => { updateShipment(s.id, { status: 'new', courierId: null }, { ar: 'المندوب رفض المهمة — رجعت للتوزيع', en: 'Courier rejected the task — back to dispatch' }); toast(lang === 'ar' ? 'تم رفض المهمة' : 'Task rejected', 'warn') }}>
                          <XCircle size={13} /> {lang === 'ar' ? 'رفض' : 'Reject'}
                        </Button>
                      </>
                    )}
                    {s.status === 'picked_up' && (
                      <Button size="sm" variant="primary" className="flex-1" onClick={() => { updateShipment(s.id, { status: 'out_for_delivery' }, { ar: 'خرجت للتوصيل', en: 'Out for delivery' }); toast(lang === 'ar' ? 'خرجت للتوصيل' : 'Out for delivery') }}>
                        <Navigation size={13} /> {lang === 'ar' ? 'خرجت للتوصيل' : 'Start delivery'}
                      </Button>
                    )}
                    {(s.status === 'out_for_delivery' || s.status === 'in_transit') && (
                      <>
                        <Button size="sm" variant="primary" className="flex-1" onClick={() => { setPod(s); setPhoto(null); setOtp('') }}>
                          <Camera size={13} /> {lang === 'ar' ? 'تم التسليم' : 'Delivered'}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => { updateShipment(s.id, { status: 'failed', attempts: s.attempts + 1 }, { ar: 'محاولة تسليم فاشلة — العميل مش بيرد', en: 'Failed attempt — customer unreachable' }); toast(lang === 'ar' ? 'تم تسجيل تعذّر التسليم' : 'Failed attempt recorded', 'warn') }}>
                          <X size={13} />
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setDetail(s)}><ChevronLeft size={13} /></Button>
                  </div>
                </div>
              ))}

              <div className="rounded-2xl border border-line bg-panel p-3">
                <p className="mb-2 text-[11.5px] font-bold text-white">{lang === 'ar' ? 'تم تسليمها النهاردة' : 'Delivered today'}</p>
                <div className="space-y-1.5">
                  {doneToday.slice(0, 4).map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-2.5 py-2">
                      <span className="min-w-0">
                        <span className="block font-mono text-[10.5px] font-bold text-white">{s.awb}</span>
                        <span className="block truncate text-[9.5px] text-dim">{lang === 'ar' ? s.areaAr : s.areaEn} · {timeShort(s.updatedAt, lang)}</span>
                      </span>
                      <span className="num text-[10.5px] font-bold text-ok">+{egp(s.cod, lang)}</span>
                    </div>
                  ))}
                  {doneToday.length === 0 && <p className="py-3 text-center text-[11px] text-dim">{t('app.empty')}</p>}
                </div>
              </div>
            </div>
          )}

          {tab === 'map' && (
            <div className="space-y-2.5">
              <LiveMap couriers={[courier]} shipments={active} height={300} activeCourierId={courier.id} />
              <div className="rounded-2xl border border-line bg-panel p-3">
                <p className="mb-2 text-[11.5px] font-bold text-white">{lang === 'ar' ? 'ترتيب المسار' : 'Route order'} ({active.length})</p>
                <div className="space-y-1.5">
                  {active.map((s, i) => (
                    <div key={s.id} className="flex items-center gap-2 rounded-xl bg-white/[0.03] px-2.5 py-2">
                      <span className="num grid h-5 w-5 place-items-center rounded-lg bg-brand text-[9px] font-extrabold text-black">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold text-white">{lang === 'ar' ? s.areaAr : s.areaEn}</span>
                        <span className="block truncate text-[9.5px] text-dim">{lang === 'ar' ? s.addressAr : s.addressEn}</span>
                      </span>
                      <a href={`tel:${s.phone}`} className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-panel2 text-muted"><Phone size={12} /></a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'wallet' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-brand/30 bg-gradient-to-br from-brand/15 to-transparent p-4">
                <p className="text-[10.5px] font-semibold text-brand-400">{lang === 'ar' ? 'أرباح النهاردة' : "Today's earnings"}</p>
                <p className="num mt-1 text-[26px] font-extrabold text-white">{egp(earnings, lang)}</p>
                <div className="mt-2 flex items-center gap-3 text-[10.5px] text-muted">
                  <span>{num(doneToday.length)} {lang === 'ar' ? 'تسليم' : 'deliveries'}</span>
                  <span>·</span>
                  <span>{lang === 'ar' ? '١٥ ج.م لكل تسليم' : '15 EGP per delivery'}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-line bg-panel p-3">
                  <p className="text-[10px] text-dim">{lang === 'ar' ? 'نقدية COD معاك' : 'COD in hand'}</p>
                  <p className="num mt-1 text-[15px] font-extrabold text-white">{egp(cash, lang)}</p>
                </div>
                <div className="rounded-2xl border border-line bg-panel p-3">
                  <p className="text-[10px] text-dim">{lang === 'ar' ? 'التقييم' : 'Rating'}</p>
                  <p className="mt-1 flex items-center gap-1 text-[15px] font-extrabold text-warn"><Star size={13} fill="currentColor" />{courier.rating}</p>
                </div>
              </div>
              <div className="rounded-2xl border border-line bg-panel p-3">
                <p className="mb-2 text-[11.5px] font-bold text-white">{lang === 'ar' ? 'آخر ٧ أيام' : 'Last 7 days'}</p>
                <div className="flex h-24 items-end gap-1.5">
                  {week.map((w, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1">
                      <div className="flex w-full items-end justify-center" style={{ height: 72 }}>
                        <div className="w-full rounded-t-md bg-brand/80" style={{ height: `${(w.v / maxWeek) * 100}%`, minHeight: 3 }} />
                      </div>
                      <span className="text-[8.5px] text-dim">{w.day}</span>
                    </div>
                  ))}
                </div>
              </div>
              <Button variant="primary" className="w-full" onClick={() => toast(lang === 'ar' ? 'تم إرسال طلب تحويل النقدية للخزنة' : 'Cash handover requested')}>
                <Wallet size={14} /> {lang === 'ar' ? 'تسليم النقدية للخزنة' : 'Hand over cash'}
              </Button>
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-2.5">
              <div className="rounded-2xl border border-line bg-panel p-4 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-600 text-[16px] font-extrabold text-black">
                  {(lang === 'ar' ? courier.nameAr : courier.nameEn).slice(0, 2)}
                </span>
                <p className="mt-2 text-[13.5px] font-extrabold text-white">{lang === 'ar' ? courier.nameAr : courier.nameEn}</p>
                <p className="text-[10.5px] text-dim">{courier.phone} · {lang === 'ar' ? courier.vehicleAr : courier.vehicleEn}</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    [num(courier.deliveredToday), lang === 'ar' ? 'تسليم' : 'delivered'],
                    [`${courier.successRate}%`, lang === 'ar' ? 'نجاح' : 'success'],
                    [`${courier.rating}★`, lang === 'ar' ? 'تقييم' : 'rating'],
                  ].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-white/[0.04] py-2">
                      <p className="num text-[12.5px] font-extrabold text-white">{v}</p>
                      <p className="text-[9px] text-dim">{l}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-line bg-panel p-3">
                <p className="mb-2 text-[11.5px] font-bold text-white">{lang === 'ar' ? 'حالة الحضور' : 'Availability'}</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['available', 'on_route', 'offline'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => { setCourierStatus(courier.id, s); toast(t('co.statusChanged')) }}
                      className={`rounded-xl border px-2 py-2 text-[10.5px] font-bold ${courier.status === s ? 'border-brand/60 bg-brand/15 text-brand-400' : 'border-line bg-panel2 text-muted'}`}
                    >
                      {COURIER_LABEL[s][lang]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-line bg-panel p-3">
                <p className="mb-2 text-[11.5px] font-bold text-white">{lang === 'ar' ? 'الحِمل الحالي' : 'Current load'}</p>
                <div className="mb-1 flex items-center justify-between text-[10.5px] text-dim"><span>{active.length} / {courier.capacity}</span><span>{Math.round((active.length / courier.capacity) * 100)}%</span></div>
                <Progress value={(active.length / courier.capacity) * 100} tone="brand" />
              </div>
              <div className="rounded-2xl border border-line bg-panel p-3 text-[10.5px] leading-relaxed text-dim">
                <p className="flex items-center gap-1.5 font-bold text-white"><Zap size={12} className="text-brand-400" /> {lang === 'ar' ? 'ثبّت التطبيق' : 'Install the app'}</p>
                <p className="mt-1">{lang === 'ar' ? 'من قائمة المتصفح اختار "إضافة إلى الشاشة الرئيسية" — بيشتغل زي تطبيق بالظبط بدون متجر.' : 'From your browser menu choose "Add to Home Screen" — it runs like an app, no store needed.'}</p>
              </div>
            </div>
          )}
        </main>

        {/* bottom nav */}
        <nav className="fixed bottom-0 z-30 w-full max-w-[430px] border-t border-line bg-coal/95 backdrop-blur-xl sm:absolute">
          <div className="grid grid-cols-4">
            {[
              { id: 'tasks', icon: Truck, ar: 'مهامي', en: 'Tasks', badge: active.length },
              { id: 'map', icon: MapPin, ar: 'الخريطة', en: 'Map' },
              { id: 'wallet', icon: Wallet, ar: 'المحفظة', en: 'Wallet' },
              { id: 'profile', icon: Star, ar: 'حسابي', en: 'Profile' },
            ].map((it) => {
              const Icon = it.icon
              const on = tab === (it.id as any)
              return (
                <button key={it.id} onClick={() => setTab(it.id as any)} className={`relative flex flex-col items-center gap-1 py-2.5 text-[9.5px] font-bold ${on ? 'text-brand-400' : 'text-dim'}`}>
                  <Icon size={17} />
                  {lang === 'ar' ? it.ar : it.en}
                  {!!it.badge && <span className="absolute top-1 end-1/3 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[8.5px] font-extrabold text-black">{it.badge}</span>}
                </button>
              )
            })}
          </div>
        </nav>
      </div>

      {/* POD modal */}
      <Modal
        open={!!pod}
        onClose={() => setPod(null)}
        title={lang === 'ar' ? 'إثبات التسليم' : 'Proof of delivery'}
        sub={pod ? `${pod.awb} · COD ${egp(pod.cod, lang)}` : ''}
        footer={
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setPod(null)}>{t('app.cancel')}</Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!photo || otp.length < 4}
              onClick={() => {
                if (!pod) return
                updateShipment(pod.id, { status: 'delivered', pod: true, attempts: pod.attempts + 1 }, { ar: `تم التسليم وتحصيل ${egp(pod.cod, lang)} — إثبات بالصورة + رمز ${otp}`, en: `Delivered, ${egp(pod.cod, lang)} collected — photo proof + code ${otp}` })
                toast(lang === 'ar' ? 'تم تأكيد التسليم' : 'Delivery confirmed')
                setPod(null)
              }}
            >
              <CheckCircle2 size={14} /> {lang === 'ar' ? 'تأكيد التسليم' : 'Confirm'}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold text-dim">{lang === 'ar' ? 'صورة إثبات التسليم' : 'Photo proof'}</span>
            <div className="relative flex h-32 items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-panel2">
              {photo ? (
                <img src={photo} alt="proof" className="h-full w-full object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-1 text-[11px] text-dim"><Camera size={20} /> {lang === 'ar' ? 'افتح الكاميرا وصوّر الباب أو الشحنة' : 'Open camera and shoot the door or package'}</span>
              )}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (!f) return
                  const r = new FileReader()
                  r.onload = () => setPhoto(String(r.result))
                  r.readAsDataURL(f)
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold text-dim">{lang === 'ar' ? 'رمز التسليم من العميل (٤ أرقام)' : 'Customer delivery code (4 digits)'}</span>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="----"
              inputMode="numeric"
              className="h-11 w-full rounded-xl border border-line bg-panel2 px-3 text-center font-mono text-[16px] tracking-[0.4em] text-white focus:border-brand/50"
            />
          </label>
          <p className="rounded-xl border border-line bg-panel2 p-2.5 text-[10.5px] leading-relaxed text-dim">
            {lang === 'ar' ? 'للتجربة: اكتب أي ٤ أرقام وارفع صورة.' : 'Demo: type any 4 digits and attach a photo.'}
          </p>
        </div>
      </Modal>

      {/* task detail */}
      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail?.awb ?? ''} sub={detail ? (lang === 'ar' ? detail.addressAr : detail.addressEn) : ''} wide>
        {detail && (
          <div className="space-y-3">
            <LiveMap couriers={[courier]} shipments={[detail]} height={200} />
            <div className="grid grid-cols-2 gap-2 text-[11.5px]">
              <div className="rounded-xl border border-line bg-panel2 p-2.5"><p className="text-[9.5px] text-dim">{lang === 'ar' ? 'المستلم' : 'Receiver'}</p><p className="mt-0.5 font-bold text-white">{lang === 'ar' ? detail.customerAr : detail.customerEn}</p></div>
              <div className="rounded-xl border border-line bg-panel2 p-2.5"><p className="text-[9.5px] text-dim">COD</p><p className="num mt-0.5 font-bold text-brand-400">{egp(detail.cod, lang)}</p></div>
              <div className="rounded-xl border border-line bg-panel2 p-2.5"><p className="text-[9.5px] text-dim">{lang === 'ar' ? 'القطع' : 'Pieces'}</p><p className="mt-0.5 font-bold text-white">{detail.pieces}</p></div>
              <div className="rounded-xl border border-line bg-panel2 p-2.5"><p className="text-[9.5px] text-dim">{lang === 'ar' ? 'الوزن' : 'Weight'}</p><p className="mt-0.5 font-bold text-white">{detail.weightKg} kg</p></div>
            </div>
            <div className="flex gap-2">
              <a href={`tel:${detail.phone}`} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand text-[12px] font-extrabold text-black"><Phone size={13} /> {detail.phone}</a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((lang === 'ar' ? detail.addressAr : detail.addressEn) + ', Egypt')}`} target="_blank" rel="noreferrer" className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-panel2 text-[12px] font-bold text-white"><Navigation size={13} /> {lang === 'ar' ? 'ملاحة' : 'Navigate'}</a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
