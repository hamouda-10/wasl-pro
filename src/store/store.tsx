import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DATASET, NOW_TS } from '../data/mock'
import { clearDB, exportDB, loadDB, parseImport, saveDB } from '../lib/storage'
import type { ActivityEvent, Courier, CourierStatus, Dataset, Lang, Merchant, Settlement, Shipment, ShipmentStatus } from '../data/types'
import { DICT, type TKey } from '../lib/i18n'

type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'brand'

export interface NewShipmentInput {
  merchantId: string
  customerName: string
  phone: string
  area: string
  address: string
  weight: number
  pieces: number
  cod: number
  payment: 'cod' | 'prepaid'
}

interface Toast { id: number; msg: string; tone: Tone }
interface Notif { id: string; titleAr: string; titleEn: string; bodyAr: string; bodyEn: string; at: string; read: boolean; kind: ActivityEvent['kind'] }

interface Ctx {
  lang: Lang
  dir: 'rtl' | 'ltr'
  setLang: (l: Lang) => void
  t: (key: TKey, vars?: Record<string, string | number>) => string
  data: Dataset
  branch: string
  setBranch: (b: string) => void
  toasts: Toast[]
  toast: (msg: string, tone?: Tone) => void
  activity: ActivityEvent[]
  shipments: Shipment[]
  couriers: Courier[]
  updateShipment: (id: string, patch: Partial<Shipment>, note?: { ar: string; en: string }) => void
  assignShipments: (ids: string[], courierId: string) => void
  setCourierStatus: (id: string, status: CourierStatus) => void
  approveSettlement: (id: string) => void
  paySettlement: (id: string) => void
  approveAllPending: () => number
  dispatchSmart: () => { n: number; c: number }
  createShipment: (input: NewShipmentInput) => Shipment
  rateShipment: (id: string, stars: number, review?: string) => void
  notifications: Notif[]
  readAll: () => void
  now: number
  merchants: Merchant[]
  settlements: Settlement[]
  addCourier: (input: Partial<Courier>) => Courier
  updateCourier: (id: string, patch: Partial<Courier>) => void
  deleteCourier: (id: string) => void
  addMerchant: (input: Partial<Merchant>) => Merchant
  updateMerchant: (id: string, patch: Partial<Merchant>) => void
  deleteMerchant: (id: string) => void
  deleteShipment: (id: string) => void
  addSettlement: (input: Partial<Settlement>) => Settlement
  updateSettlement: (id: string, patch: Partial<Settlement>) => void
  deleteSettlement: (id: string) => void
  exportData: () => void
  importData: (text: string) => boolean
  resetData: () => void
}

const StoreCtx = createContext<Ctx | null>(null)

const LIVE_POOL: { ar: string; en: string; kind: ActivityEvent['kind']; actorAr: string; actorEn: string }[] = [
  { ar: 'شحنة جديدة اتسجلت من بوابة التاجر في مدينة نصر', en: 'New shipment created from the merchant portal in Nasr City', kind: 'shipment', actorAr: 'دكان ستايل', actorEn: 'Dokkan Style' },
  { ar: 'تم تسليم شحنة وتحصيل COD بنجاح', en: 'Shipment delivered and COD collected', kind: 'shipment', actorAr: 'كريم فتحي', actorEn: 'Karim Fathy' },
  { ar: 'المندوب مصطفى حسن أنهى ورديته وسلّم النقدية للخزنة', en: 'Courier Mostafa Hassan closed his shift and handed over cash', kind: 'finance', actorAr: 'مصطفى حسن', actorEn: 'Mostafa Hassan' },
  { ar: 'تحديث تلقائي: إعادة حساب مسار التوصيل لمنطقة المعادي', en: 'Auto update: delivery route recalculated for Maadi', kind: 'system', actorAr: 'التوزيع الذكي', actorEn: 'Smart dispatch' },
  { ar: 'تاجر طلب تسوية مستحقاته الأسبوعية', en: 'Merchant requested weekly payout', kind: 'merchant', actorAr: 'سيلفا بيوتي', actorEn: 'Selva Beauty' },
  { ar: 'شحنة خرجت للتوصيل مع المندوب في فرع الجيزة', en: 'Shipment out for delivery with courier at Giza hub', kind: 'shipment', actorAr: 'عمر جمال', actorEn: 'Omar Gamal' },
  { ar: 'العميل قيّم تجربة التوصيل بـ ٥ نجوم', en: 'Customer rated the delivery 5 stars', kind: 'shipment', actorAr: 'العميل', actorEn: 'Customer' },
]

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const seed = useRef(loadDB())
  const [lang, setLang] = useState<Lang>('ar')
  const [branch, setBranch] = useState<string>('all')
  const [shipments, setShipments] = useState<Shipment[]>(seed.current.shipments)
  const [couriers, setCouriers] = useState<Courier[]>(seed.current.couriers)
  const [merchants, setMerchants] = useState<Merchant[]>(seed.current.merchants)
  const [settlements, setSettlements] = useState<Settlement[]>(seed.current.settlements)
  const [activity, setActivity] = useState<ActivityEvent[]>(seed.current.activity)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [now, setNow] = useState(NOW_TS)
  const toastId = useRef(1)
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  const [notifications, setNotifications] = useState<Notif[]>([
    { id: 'n1', titleAr: 'شحنة متأخرة في فرع القاهرة', titleEn: 'Delayed shipment at Cairo hub', bodyAr: 'شحنة WS-EG-482359 تجاوزت ٤٨ ساعة بدون تحديث', bodyEn: 'WS-EG-482359 exceeded 48h without an update', at: new Date(NOW_TS - 12 * 60000).toISOString(), read: false, kind: 'shipment' },
    { id: 'n2', titleAr: 'تسوية بانتظار الاعتماد', titleEn: 'Settlement awaiting approval', bodyAr: '٤ تسويات تجار بقيمة ٢٤١٬٠٠٠ ج.م', bodyEn: '4 merchant settlements worth 241,000 EGP', at: new Date(NOW_TS - 42 * 60000).toISOString(), read: false, kind: 'finance' },
    { id: 'n3', titleAr: 'مندوب جديد انضم', titleEn: 'New courier onboarded', bodyAr: 'باسم عادل — فرع المنصورة', bodyEn: 'Bassem Adel — Mansoura hub', at: new Date(NOW_TS - 3 * 3600000).toISOString(), read: true, kind: 'courier' },
  ])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
  }, [lang, dir])

  useEffect(() => {
    saveDB({ couriers, merchants, shipments, settlements, activity })
  }, [couriers, merchants, shipments, settlements, activity])

  const t = useCallback(
    (key: TKey, vars?: Record<string, string | number>) => {
      let s = DICT[lang][key] ?? key
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v))
      return s
    },
    [lang],
  )

  const toast = useCallback((msg: string, tone: Tone = 'ok') => {
    const id = toastId.current++
    setToasts((prev) => [...prev, { id, msg, tone }])
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3400)
  }, [])

  const pushActivity = useCallback((ev: Omit<ActivityEvent, 'id' | 'at'>) => {
    setActivity((prev) => [{ ...ev, id: `ac-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, at: new Date().toISOString() }, ...prev].slice(0, 40))
  }, [])

  const updateShipment = useCallback<Ctx['updateShipment']>(
    (id, patch, note) => {
      setShipments((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s
          const timeline = note
            ? [
                ...s.timeline,
                {
                  at: new Date().toISOString(),
                  code: (patch.status as ShipmentStatus) ?? 'note',
                  noteAr: note.ar,
                  noteEn: note.en,
                  byAr: 'سوبر أدمن',
                  byEn: 'Super admin',
                },
              ]
            : s.timeline
          return { ...s, ...patch, timeline, updatedAt: new Date().toISOString() }
        }),
      )
    },
    [],
  )

  const assignShipments = useCallback<Ctx['assignShipments']>((ids, courierId) => {
    const courier = couriers.find((c) => c.id === courierId)
    setShipments((prev) =>
      prev.map((s) =>
        ids.includes(s.id)
          ? {
              ...s,
              courierId,
              status: s.status === 'new' ? 'assigned' : s.status,
              updatedAt: new Date().toISOString(),
              timeline: [
                ...s.timeline,
                {
                  at: new Date().toISOString(),
                  code: 'assigned' as ShipmentStatus,
                  noteAr: `تم الإسناد للمندوب ${courier?.nameAr ?? ''}`,
                  noteEn: `Assigned to courier ${courier?.nameEn ?? ''}`,
                  byAr: 'سوبر أدمن',
                  byEn: 'Super admin',
                },
              ],
            }
          : s,
      ),
    )
  }, [couriers])

  const setCourierStatus = useCallback<Ctx['setCourierStatus']>((id, status) => {
    setCouriers((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)))
  }, [])

  const approveSettlement = useCallback((id: string) => {
    setSettlements((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'approved' } : s)))
  }, [])
  const paySettlement = useCallback((id: string) => {
    setSettlements((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'paid' } : s)))
  }, [])

  const approveAllPending = useCallback(() => {
    let n = 0
    setSettlements((prev) =>
      prev.map((s) => {
        if (s.status === 'pending') {
          n++
          return { ...s, status: 'approved' }
        }
        return s
      }),
    )
    return n
  }, [])

  const dispatchSmart = useCallback(() => {
    const unassigned = shipments.filter((s) => !s.courierId)
    if (!unassigned.length) return { n: 0, c: 0 }
    const load: Record<string, number> = {}
    couriers.forEach((c) => (load[c.id] = shipments.filter((s) => s.courierId === c.id && s.status !== 'delivered').length))
    const touched = new Set<string>()
    const assigns: Record<string, string> = {}
    for (const s of unassigned) {
      const pool = couriers
        .filter((c) => c.branchId === s.branchId && c.status !== 'offline')
        .sort((a, b) => load[a.id] / a.capacity - load[b.id] / b.capacity)
      const target = pool[0] ?? couriers.slice().sort((a, b) => load[a.id] / a.capacity - load[b.id] / b.capacity)[0]
      if (!target) break
      load[target.id] = (load[target.id] ?? 0) + 1
      assigns[s.id] = target.id
      touched.add(target.id)
    }
    setShipments((prev) =>
      prev.map((s) =>
        assigns[s.id]
          ? {
              ...s,
              courierId: assigns[s.id],
              status: s.status === 'new' ? 'assigned' : s.status,
              updatedAt: new Date().toISOString(),
              timeline: [
                ...s.timeline,
                {
                  at: new Date().toISOString(),
                  code: 'assigned' as ShipmentStatus,
                  noteAr: 'إسناد تلقائي بالتوزيع الذكي',
                  noteEn: 'Auto-assigned by smart dispatch',
                  byAr: 'التوزيع الذكي',
                  byEn: 'Smart dispatch',
                },
              ],
            }
          : s,
      ),
    )
    const n = Object.keys(assigns).length
    pushActivity({ kind: 'system', textAr: `التوزيع الذكي أسند ${n} شحنة على ${touched.size} مندوب`, textEn: `Smart dispatch assigned ${n} shipments across ${touched.size} couriers`, actorAr: 'التوزيع الذكي', actorEn: 'Smart dispatch' })
    return { n, c: touched.size }
  }, [shipments, couriers, pushActivity])

  const createShipment = useCallback<Ctx['createShipment']>((input) => {
    const merchant = DATASET.merchants.find((m) => m.id === input.merchantId) ?? DATASET.merchants[0]
    const branch = DATASET.branches.find((b) => b.id === merchant.branchId) ?? DATASET.branches[0]
    const fee = 45 + Math.ceil(input.weight) * 8 + (input.payment === 'cod' ? Math.round(input.cod * 0.015) : 0)
    const nowIso = new Date().toISOString()
    const seq = 5000 + Math.floor(Math.random() * 4000)
    const s: Shipment = {
      id: `shp-new-${seq}`,
      awb: `WS-EG-${seq}`,
      merchantId: merchant.id,
      branchId: branch.id,
      courierId: null,
      customerAr: input.customerName,
      customerEn: input.customerName,
      phone: input.phone,
      governorateAr: branch.governorateAr,
      governorateEn: branch.governorateEn,
      areaAr: input.area,
      areaEn: input.area,
      addressAr: input.address,
      addressEn: input.address,
      status: 'new',
      payment: input.payment,
      cod: input.payment === 'cod' ? input.cod + fee : 0,
      fee,
      weightKg: input.weight,
      pieces: input.pieces,
      createdAt: nowIso,
      updatedAt: nowIso,
      attempts: 0,
      pod: false,
      items: [{ nameAr: 'طلب من المتجر', nameEn: 'Store order', qty: input.pieces, price: input.cod }],
      timeline: [{ at: nowIso, code: 'new', noteAr: 'تم إنشاء الشحنة من بوابة التاجر', noteEn: 'Shipment created from merchant portal', byAr: merchant.nameAr, byEn: merchant.nameEn }],
    }
    setShipments((prev) => [s, ...prev])
    pushActivity({ kind: 'shipment', textAr: `شحنة جديدة ${s.awb} من ${merchant.nameAr} — ${input.area}`, textEn: `New shipment ${s.awb} from ${merchant.nameEn} — ${input.area}`, actorAr: merchant.nameAr, actorEn: merchant.nameEn })
    return s
  }, [pushActivity])

  const rateShipment = useCallback<Ctx['rateShipment']>((id, stars, review) => {
    setShipments((prev) => prev.map((s) => (s.id === id ? { ...s, rating: stars, review } : s)))
    pushActivity({ kind: 'shipment', textAr: `العميل قيّم التوصيل بـ ${stars} نجوم`, textEn: `Customer rated the delivery ${stars} stars`, actorAr: 'العميل', actorEn: 'Customer' })
  }, [pushActivity])

  const addCourier = useCallback<Ctx['addCourier']>((input) => {
    const c: Courier = {
      id: `cr-${Date.now()}`,
      nameAr: input.nameAr || 'مندوب جديد',
      nameEn: input.nameEn || input.nameAr || 'New courier',
      phone: input.phone || '',
      branchId: input.branchId || DATASET.branches[0].id,
      zoneAr: input.zoneAr || '',
      zoneEn: input.zoneEn || input.zoneAr || '',
      status: input.status || 'available',
      capacity: input.capacity ?? 20,
      deliveredToday: 0,
      successRate: 100,
      codInHand: 0,
      rating: 5,
      vehicleAr: input.vehicleAr || 'موتوسيكل',
      vehicleEn: input.vehicleEn || 'Motorbike',
      joinedAt: new Date().toISOString(),
    }
    setCouriers((prev) => [c, ...prev])
    pushActivity({ kind: 'courier', textAr: `مندوب جديد انضم: ${c.nameAr}`, textEn: `New courier joined: ${c.nameEn}`, actorAr: 'الإدارة', actorEn: 'Admin' })
    return c
  }, [pushActivity])

  const updateCourier = useCallback<Ctx['updateCourier']>((id, patch) => {
    setCouriers((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }, [])

  const deleteCourier = useCallback<Ctx['deleteCourier']>((id) => {
    setCouriers((prev) => prev.filter((c) => c.id !== id))
    setShipments((prev) => prev.map((s) => (s.courierId === id ? { ...s, courierId: null, status: s.status === 'delivered' ? s.status : 'new' } : s)))
  }, [])

  const addMerchant = useCallback<Ctx['addMerchant']>((input) => {
    const m: Merchant = {
      id: `mc-${Date.now()}`,
      nameAr: input.nameAr || 'تاجر جديد',
      nameEn: input.nameEn || input.nameAr || 'New merchant',
      contactAr: input.contactAr || '',
      contactEn: input.contactEn || input.contactAr || '',
      phone: input.phone || '',
      branchId: input.branchId || DATASET.branches[0].id,
      categoryAr: input.categoryAr || 'متجر',
      categoryEn: input.categoryEn || 'Store',
      rating: 5,
      cycleAr: input.cycleAr || 'أسبوعي',
      cycleEn: input.cycleEn || 'Weekly',
      joinedAt: new Date().toISOString(),
      codDue: input.codDue ?? 0,
      wallet: input.wallet ?? 0,
    }
    setMerchants((prev) => [m, ...prev])
    pushActivity({ kind: 'merchant', textAr: `تاجر جديد انضم: ${m.nameAr}`, textEn: `New merchant joined: ${m.nameEn}`, actorAr: 'الإدارة', actorEn: 'Admin' })
    return m
  }, [pushActivity])

  const updateMerchant = useCallback<Ctx['updateMerchant']>((id, patch) => {
    setMerchants((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  }, [])

  const deleteMerchant = useCallback<Ctx['deleteMerchant']>((id) => {
    setMerchants((prev) => prev.filter((m) => m.id !== id))
    setShipments((prev) => prev.filter((s) => s.merchantId !== id))
    setSettlements((prev) => prev.filter((s) => !(s.party === 'merchant' && s.partyId === id)))
  }, [])

  const deleteShipment = useCallback<Ctx['deleteShipment']>((id) => {
    setShipments((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const addSettlement = useCallback<Ctx['addSettlement']>((input) => {
    const gross = input.gross ?? 0
    const fees = input.fees ?? Math.round(gross * 0.06)
    const st: Settlement = {
      id: `st-${Date.now()}`,
      party: input.party || 'merchant',
      partyId: input.partyId || '',
      periodAr: input.periodAr || 'الفترة الحالية',
      periodEn: input.periodEn || 'Current period',
      gross,
      fees,
      net: gross - fees,
      status: input.status || 'pending',
      dueDate: input.dueDate || new Date().toISOString(),
      methodAr: input.methodAr || 'تحويل بنكي',
      methodEn: input.methodEn || 'Bank transfer',
    }
    setSettlements((prev) => [st, ...prev])
    pushActivity({ kind: 'finance', textAr: `تسوية جديدة بقيمة ${gross} ج.م`, textEn: `New settlement worth ${gross} EGP`, actorAr: 'الإدارة', actorEn: 'Admin' })
    return st
  }, [pushActivity])

  const updateSettlement = useCallback<Ctx['updateSettlement']>((id, patch) => {
    setSettlements((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }, [])

  const deleteSettlement = useCallback<Ctx['deleteSettlement']>((id) => {
    setSettlements((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const exportData = useCallback(() => {
    exportDB({ couriers, merchants, shipments, settlements, activity })
  }, [couriers, merchants, shipments, settlements, activity])

  const importData = useCallback<Ctx['importData']>((text) => {
    try {
      const db = parseImport(text)
      setCouriers(db.couriers)
      setMerchants(db.merchants)
      setShipments(db.shipments)
      setSettlements(db.settlements)
      setActivity(db.activity)
      return true
    } catch {
      return false
    }
  }, [])

  const resetData = useCallback(() => {
    clearDB()
    setCouriers(DATASET.couriers)
    setMerchants(DATASET.merchants)
    setShipments(DATASET.shipments)
    setSettlements(DATASET.settlements)
    setActivity(DATASET.activity)
  }, [])

  const readAll = useCallback(() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))), [])

  /* live simulation: a new activity event + a clock tick every 9s */
  useEffect(() => {
    const iv = setInterval(() => {
      setNow(Date.now())
      const item = LIVE_POOL[Math.floor(Math.random() * LIVE_POOL.length)]
      setActivity((prev) =>
        [{ id: `ac-live-${Date.now()}`, at: new Date().toISOString(), kind: item.kind, textAr: item.ar, textEn: item.en, actorAr: item.actorAr, actorEn: item.actorEn }, ...prev].slice(0, 40),
      )
    }, 9000)
    return () => clearInterval(iv)
  }, [])

  const value = useMemo<Ctx>(
    () => ({
      lang, dir, setLang, t,
      data: { ...DATASET, shipments, couriers, merchants, settlements, activity },
      branch, setBranch,
      toasts, toast, activity, shipments, couriers,
      updateShipment, assignShipments, setCourierStatus, approveSettlement, paySettlement, approveAllPending, dispatchSmart, createShipment, rateShipment,
      merchants, settlements, addCourier, updateCourier, deleteCourier, addMerchant, updateMerchant, deleteMerchant, deleteShipment, addSettlement, updateSettlement, deleteSettlement, exportData, importData, resetData,
      notifications, readAll, now,
    }),
    [lang, dir, t, shipments, couriers, settlements, activity, branch, toasts, toast, updateShipment, assignShipments, setCourierStatus, approveSettlement, paySettlement, approveAllPending, dispatchSmart, createShipment, rateShipment, merchants, settlements, addCourier, updateCourier, deleteCourier, addMerchant, updateMerchant, deleteMerchant, deleteShipment, addSettlement, updateSettlement, deleteSettlement, exportData, importData, resetData, notifications, readAll, now],
  )

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore outside provider')
  return ctx
}

export function useDerived() {
  const { data, branch, shipments, couriers, lang } = useStore()
  return useMemo(() => {
    const scoped = branch === 'all' ? shipments : shipments.filter((s) => s.branchId === branch)
    const couriersScoped = branch === 'all' ? couriers : couriers.filter((c) => c.branchId === branch)
    const delivered = scoped.filter((s) => s.status === 'delivered').length
    const failed = scoped.filter((s) => s.status === 'failed' || s.status === 'returned').length
    const open = scoped.filter((s) => !['delivered', 'returned'].includes(s.status)).length
    const deliveryRate = delivered + failed > 0 ? (delivered / (delivered + failed)) * 100 : 0
    const codCollected = scoped.filter((s) => s.status === 'delivered').reduce((a, s) => a + s.cod, 0)
    const codOpen = scoped.filter((s) => !['delivered', 'returned'].includes(s.status)).reduce((a, s) => a + s.cod, 0)
    const revenue = scoped.reduce((a, s) => a + s.fee, 0)
    const today = new Date(NOW_TS).toISOString().slice(0, 10)
    const todayShipments = scoped.filter((s) => s.createdAt.slice(0, 10) === today).length
    const delayed = scoped.filter((s) => {
      const age = (NOW_TS - new Date(s.createdAt).getTime()) / 3600000
      return age > 48 && !['delivered', 'returned', 'failed'].includes(s.status)
    }).length
    const activeCouriers = couriersScoped.filter((c) => c.status === 'on_route' || c.status === 'available').length
    return { scoped, couriersScoped, delivered, failed, open, deliveryRate, codCollected, codOpen, revenue, todayShipments, delayed, activeCouriers, lang, data }
  }, [data, branch, shipments, couriers, lang])
}
