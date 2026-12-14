import type {
  ActivityEvent,
  Branch,
  Courier,
  CourierStatus,
  Dataset,
  Merchant,
  Settlement,
  Shipment,
  ShipmentStatus,
  TimelineEntry,
} from './types'

/* ---------- deterministic PRNG so the demo is stable on every load ---------- */
function mulberry32(seed: number) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rnd = mulberry32(20261214)
const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)]
const int = (min: number, max: number) => Math.floor(rnd() * (max - min + 1)) + min
const chance = (p: number) => rnd() < p

const NOW = new Date('2026-12-14T09:30:00+02:00')
const HOUR = 3600 * 1000
const DAY = 24 * HOUR
const iso = (msAgo: number) => new Date(NOW.getTime() - msAgo).toISOString()

/* ---------------------------------- branches -------------------------------- */
export const BRANCHES: Branch[] = [
  { id: 'br-cai', nameAr: 'فرع القاهرة', nameEn: 'Cairo Hub', governorateAr: 'القاهرة', governorateEn: 'Cairo', managerAr: 'هشام الشريف', managerEn: 'Hesham El Sherif', capacity: 4200 },
  { id: 'br-giz', nameAr: 'فرع الجيزة', nameEn: 'Giza Hub', governorateAr: 'الجيزة', governorateEn: 'Giza', managerAr: 'نهى عبد العال', managerEn: 'Noha Abdel Aal', capacity: 3100 },
  { id: 'br-alx', nameAr: 'فرع الإسكندرية', nameEn: 'Alexandria Hub', governorateAr: 'الإسكندرية', governorateEn: 'Alexandria', managerAr: 'شريف منير', managerEn: 'Sherif Mounir', capacity: 2400 },
  { id: 'br-tnt', nameAr: 'فرع طنطا', nameEn: 'Tanta Hub', governorateAr: 'الغربية', governorateEn: 'Gharbia', managerAr: 'سامي الديب', managerEn: 'Samy El Deeb', capacity: 1500 },
  { id: 'br-mns', nameAr: 'فرع المنصورة', nameEn: 'Mansoura Hub', governorateAr: 'الدقهلية', governorateEn: 'Dakahlia', managerAr: 'مي فؤاد', managerEn: 'Mai Fouad', capacity: 1600 },
  { id: 'br-asy', nameAr: 'فرع أسيوط', nameEn: 'Assiut Hub', governorateAr: 'أسيوط', governorateEn: 'Assiut', managerAr: 'أيمن لطفي', managerEn: 'Ayman Lotfy', capacity: 900 },
]

const AREAS: Record<string, { ar: string; en: string }[]> = {
  'br-cai': [
    { ar: 'مدينة نصر', en: 'Nasr City' },
    { ar: 'المعادي', en: 'Maadi' },
    { ar: 'مصر الجديدة', en: 'Heliopolis' },
    { ar: 'حلوان', en: 'Helwan' },
    { ar: 'العباسية', en: 'Abbasia' },
    { ar: 'شبرا', en: 'Shubra' },
  ],
  'br-giz': [
    { ar: 'الدقي', en: 'Dokki' },
    { ar: 'المهندسين', en: 'Mohandessin' },
    { ar: '6 أكتوبر', en: '6th of October' },
    { ar: 'الشيخ زايد', en: 'Sheikh Zayed' },
    { ar: 'الهرم', en: 'Haram' },
  ],
  'br-alx': [
    { ar: 'سموحة', en: 'Smouha' },
    { ar: 'سيدي جابر', en: 'Sidi Gaber' },
    { ar: 'العجمي', en: 'Agami' },
    { ar: 'محرم بك', en: 'Moharam Bek' },
  ],
  'br-tnt': [
    { ar: 'طنطا', en: 'Tanta' },
    { ar: 'المحلة', en: 'Mahalla' },
    { ar: 'كفر الزيات', en: 'Kafr El Zayat' },
  ],
  'br-mns': [
    { ar: 'المنصورة', en: 'Mansoura' },
    { ar: 'طلخا', en: 'Talkha' },
    { ar: 'ميت غمر', en: 'Mit Ghamr' },
  ],
  'br-asy': [
    { ar: 'أسيوط', en: 'Assiut' },
    { ar: 'ديروط', en: 'Dairut' },
    { ar: 'أبنوب', en: 'Abnoub' },
  ],
}

/* ---------------------------------- couriers --------------------------------- */
const COURIER_NAMES = [
  ['محمود سيد', 'Mahmoud Sayed'], ['أحمد عبد الله', 'Ahmed Abdallah'], ['كريم فتحي', 'Karim Fathy'],
  ['مصطفى حسن', 'Mostafa Hassan'], ['عمر جمال', 'Omar Gamal'], ['يوسف إبراهيم', 'Youssef Ibrahim'],
  ['حسن علي', 'Hassan Ali'], ['طارق منصور', 'Tarek Mansour'], ['إسلام نبيل', 'Islam Nabil'],
  ['عبد الرحمن خالد', 'Abdelrahman Khaled'], ['وليد سمير', 'Walid Samir'], ['هاني رشاد', 'Hany Rashad'],
  ['عمرو يوسف', 'Amr Youssef'], ['سيد رجب', 'Sayed Ragab'], ['أيمن صابر', 'Ayman Saber'],
  ['نادر فوزي', 'Nader Fawzy'], ['شادي مجدي', 'Shady Magdy'], ['باسم عادل', 'Bassem Adel'],
]

const COURIER_STATUSES: CourierStatus[] = ['available', 'on_route', 'on_route', 'on_route', 'on_break', 'offline']

export const COURIERS: Courier[] = COURIER_NAMES.map(([ar, en], i) => {
  const branch = BRANCHES[i % BRANCHES.length]
  const area = AREAS[branch.id][i % AREAS[branch.id].length]
  const status = COURIER_STATUSES[i % COURIER_STATUSES.length]
  return {
    id: `cr-${100 + i}`,
    nameAr: ar,
    nameEn: en,
    phone: `+2010${int(10000000, 99999999)}`,
    branchId: branch.id,
    zoneAr: area.ar,
    zoneEn: area.en,
    status,
    capacity: int(18, 26),
    deliveredToday: status === 'offline' ? 0 : int(2, 16),
    successRate: int(78, 99),
    codInHand: status === 'offline' ? 0 : int(800, 14500),
    rating: Math.round((3.6 + rnd() * 1.4) * 10) / 10,
    vehicleAr: pick(['موتوسيكل', 'فان صغير', 'توك توك', 'عربية ربع نقل']),
    vehicleEn: pick(['Motorbike', 'Mini van', 'Tuk-tuk', 'Pickup']),
    joinedAt: iso(DAY * int(60, 900)),
  }
})

/* --------------------------------- merchants --------------------------------- */
const MERCHANT_ROWS: [string, string, string, string, string, string][] = [
  ['دكان ستايل', 'Dokkan Style', 'منى الشاذلي', 'Mona El Shazly', 'أزياء وموضة', 'Fashion'],
  ['سيلفا بيوتي', 'Selva Beauty', 'رامي حجازي', 'Ramy Hegazy', 'تجميل وعناية', 'Beauty'],
  ['تك زون', 'Tech Zone', 'أحمد صبري', 'Ahmed Sabry', 'إلكترونيات', 'Electronics'],
  ['أورجينال ستور', 'Original Store', 'سارة فتحي', 'Sara Fathy', 'أحذية وحقائب', 'Shoes & Bags'],
  ['فيتامين هاوس', 'Vitamin House', 'د. علي مسعود', 'Dr. Ali Masoud', 'صحة ومكملات', 'Health'],
  ['كيدز لاند', 'Kids Land', 'هبة منصور', 'Heba Mansour', 'ملابس أطفال', 'Kids'],
  ['بيت الأثاث', 'Home Furniture', 'خالد عبد الغني', 'Khaled Abdel Ghany', 'أثاث ومنزل', 'Home'],
  ['سبورت لاين', 'Sport Line', 'مروان زكي', 'Marwan Zaki', 'رياضة', 'Sports'],
  ['جولد بيوتي', 'Gold Beauty', 'نور الهدى', 'Nour El Hoda', 'عطور', 'Perfumes'],
  ['ميجا إلكترونيكس', 'Mega Electronics', 'إيهاب شوقي', 'Ehab Shawky', 'أجهزة منزلية', 'Appliances'],
]

export const MERCHANTS: Merchant[] = MERCHANT_ROWS.map(([ar, en, car, cen, catAr, catEn], i) => ({
  id: `mc-${200 + i}`,
  nameAr: ar,
  nameEn: en,
  contactAr: car,
  contactEn: cen,
  phone: `+2012${int(10000000, 99999999)}`,
  branchId: BRANCHES[i % BRANCHES.length].id,
  categoryAr: catAr,
  categoryEn: catEn,
  rating: Math.round((3.8 + rnd() * 1.2) * 10) / 10,
  cycleAr: pick(['أسبوعي', 'كل ١٥ يوم', 'شهري']),
  cycleEn: pick(['Weekly', 'Bi-weekly', 'Monthly']),
  joinedAt: iso(DAY * int(90, 800)),
  codDue: int(4000, 68000),
  wallet: int(0, 12000),
}))

/* --------------------------------- shipments --------------------------------- */
const CUSTOMER_NAMES = [
  ['أحمد محمود', 'Ahmed Mahmoud'], ['منة الله حسن', 'Mennatallah Hassan'], ['سلمى عادل', 'Salma Adel'],
  ['محمد الشربيني', 'Mohamed El Sherbiny'], ['ياسمين فؤاد', 'Yasmin Fouad'], ['عبد الله رامي', 'Abdallah Ramy'],
  ['نورهان سمير', 'Nourhan Samir'], ['كريم هشام', 'Karim Hesham'], ['دعاء إبراهيم', 'Duaa Ibrahim'],
  ['عمرو خالد', 'Amr Khaled'], ['مي عبد الرحمن', 'Mai Abdelrahman'], ['زياد فتحي', 'Ziad Fathy'],
  ['هبة الله سيد', 'Hebatallah Sayed'], ['شريف علاء', 'Sherif Alaa'], ['رانيا مصطفى', 'Rania Mostafa'],
  ['إياد طارق', 'Eyad Tarek'], ['فاطمة الزهراء', 'Fatma Elzahraa'], ['مروان أشرف', 'Marwan Ashraf'],
]

const ITEMS: [string, string, number][] = [
  ['تيشيرت قطن', 'Cotton T-shirt', 349], ['حقيبة ظهر', 'Backpack', 899], ['ساعة ذكية', 'Smart watch', 2450],
  ['سيروم فيتامين سي', 'Vitamin C serum', 420], ['سنيكرز رياضي', 'Sport sneakers', 1290],
  ['شاحن سريع 65 واط', '65W fast charger', 650], ['طقم مفارش', 'Bed sheet set', 1150],
  ['عطر أوود', 'Oud perfume', 1780], ['لعبة تعليمية', 'Educational toy', 560],
  ['مكواة بخار', 'Steam iron', 1390], ['حزام جلد', 'Leather belt', 275],
]

const STATUS_BY_AGE = (days: number): ShipmentStatus => {
  if (days <= 0) {
    const r = rnd()
    if (r < 0.22) return 'new'
    if (r < 0.4) return 'assigned'
    if (r < 0.62) return 'picked_up'
    if (r < 0.86) return 'in_transit'
    return 'out_for_delivery'
  }
  if (days <= 2) {
    const r = rnd()
    if (r < 0.45) return 'delivered'
    if (r < 0.62) return 'out_for_delivery'
    if (r < 0.74) return 'in_transit'
    if (r < 0.84) return 'postponed'
    return 'failed'
  }
  const r = rnd()
  if (r < 0.78) return 'delivered'
  if (r < 0.87) return 'failed'
  if (r < 0.94) return 'returned'
  return 'postponed'
}

const STATUS_ORDER: ShipmentStatus[] = ['new', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered']

function buildTimeline(status: ShipmentStatus, createdAtMs: number, courierName: [string, string], merchantName: [string, string]): TimelineEntry[] {
  const out: TimelineEntry[] = []
  const push = (code: ShipmentStatus | 'note', msAgo: number, noteAr: string, noteEn: string, byAr = 'النظام', byEn = 'System') =>
    out.push({ at: new Date(createdAtMs + msAgo).toISOString(), code, noteAr, noteEn, byAr, byEn })

  push('new', 0, 'تم إنشاء الشحنة من بوابة التاجر', 'Shipment created from merchant portal', merchantName[0], merchantName[1])
  let cursor = 40 * 60 * 1000
  push('assigned', cursor, `تم الإسناد للمندوب ${courierName[0]}`, `Assigned to courier ${courierName[1]}`, 'التوزيع الذكي', 'Smart dispatch')
  cursor += 55 * 60 * 1000
  push('picked_up', cursor, 'تم استلام الشحنة من مخزن التاجر', 'Picked up from merchant warehouse', courierName[0], courierName[1])
  cursor += 70 * 60 * 1000
  push('in_transit', cursor, 'الشحنة في الطريق لفرع التوزيع', 'In transit to delivery hub')
  const target = STATUS_ORDER.indexOf(status)
  if (status === 'new') return out.slice(0, 1)
  if (status === 'assigned') return out.slice(0, 2)
  if (status === 'picked_up') return out.slice(0, 3)
  if (target >= 3) {
    cursor += 45 * 60 * 1000
    push('out_for_delivery', cursor, 'خرجت للتوصيل مع المندوب', 'Out for delivery with courier', courierName[0], courierName[1])
  }
  if (status === 'delivered') {
    cursor += 90 * 60 * 1000
    push('delivered', cursor, 'تم التسليم وتحصيل المبلغ وإثبات التسليم بالصورة', 'Delivered, cash collected, photo proof attached', courierName[0], courierName[1])
  }
  if (status === 'failed') {
    cursor += 90 * 60 * 1000
    push('failed', cursor, 'محاولة تسليم فاشلة — العميل مش بيرد', 'Delivery attempt failed — customer unreachable', courierName[0], courierName[1])
  }
  if (status === 'postponed') {
    cursor += 90 * 60 * 1000
    push('postponed', cursor, 'العميل طلب تأجيل التسليم للغد', 'Customer asked to postpone to tomorrow', courierName[0], courierName[1])
  }
  if (status === 'returned') {
    cursor += 3 * 60 * 60 * 1000
    push('returned', cursor, 'مرتجع إلى مخزن التاجر بعد ٣ محاولات', 'Returned to merchant after 3 attempts')
  }
  return out
}

function makeShipment(i: number): Shipment {
  const merchant = MERCHANTS[i % MERCHANTS.length]
  const branch = BRANCHES.find((b) => b.id === merchant.branchId)!
  const area = pick(AREAS[branch.id])
  const courier = COURIERS.filter((c) => c.branchId === branch.id)[0] ?? COURIERS[i % COURIERS.length]
  const daysAgo = Math.min(27, Math.floor(Math.pow(rnd(), 1.25) * 28))
  const msAgo = daysAgo * DAY + int(0, 20) * HOUR
  const status = STATUS_BY_AGE(daysAgo)
  const payment = chance(0.82) ? 'cod' : 'prepaid'
  const itemCount = int(1, 2)
  const items = Array.from({ length: itemCount }, () => {
    const [nameAr, nameEn, price] = pick(ITEMS)
    return { nameAr, nameEn, qty: int(1, 2), price }
  })
  const goods = items.reduce((s, it) => s + it.price * it.qty, 0)
  const fee = int(45, 95)
  const courierName: [string, string] = [courier.nameAr, courier.nameEn]
  const customer = pick(CUSTOMER_NAMES)
  const createdMs = NOW.getTime() - msAgo
  const assigned = status !== 'new'

  return {
    id: `shp-${1000 + i}`,
    awb: `WS-EG-${String(482100 + i * 7)}`,
    merchantId: merchant.id,
    branchId: branch.id,
    courierId: assigned ? courier.id : null,
    customerAr: customer[0],
    customerEn: customer[1],
    phone: `+2011${int(10000000, 99999999)}`,
    governorateAr: branch.governorateAr,
    governorateEn: branch.governorateEn,
    areaAr: area.ar,
    areaEn: area.en,
    addressAr: `${area.ar} — شارع ${int(1, 40)}، عمارة ${int(1, 24)}، دور ${int(0, 9)}`,
    addressEn: `${area.en} — Street ${int(1, 40)}, Building ${int(1, 24)}, Floor ${int(0, 9)}`,
    status,
    payment,
    cod: payment === 'cod' ? goods + fee : 0,
    fee,
    weightKg: Math.round((0.4 + rnd() * 3.6) * 10) / 10,
    pieces: int(1, 3),
    createdAt: new Date(createdMs).toISOString(),
    updatedAt: new Date(createdMs + int(1, 40) * HOUR).toISOString(),
    attempts: status === 'failed' ? int(1, 3) : status === 'delivered' ? 1 : 0,
    pod: status === 'delivered' && chance(0.86),
    items,
    timeline: buildTimeline(status, createdMs, courierName, [merchant.nameAr, merchant.nameEn]),
  }
}

export const SHIPMENTS: Shipment[] = Array.from({ length: 240 }, (_, i) => makeShipment(i))

/* -------------------------------- settlements -------------------------------- */
const SETTLEMENTS: Settlement[] = [
  ...MERCHANTS.slice(0, 8).map((m, i): Settlement => {
    const gross = m.codDue
    const fees = Math.round(gross * 0.06)
    return {
      id: `st-${500 + i}`,
      party: 'merchant',
      partyId: m.id,
      periodAr: '١ – ١٤ ديسمبر ٢٠٢٦',
      periodEn: '1 – 14 Dec 2026',
      gross,
      fees,
      net: gross - fees,
      status: i < 3 ? 'pending' : i < 6 ? 'approved' : 'paid',
      dueDate: iso(-DAY * int(1, 6)),
      methodAr: i % 2 === 0 ? 'تحويل بنكي' : 'InstaPay',
      methodEn: i % 2 === 0 ? 'Bank transfer' : 'InstaPay',
    }
  }),
  ...COURIERS.slice(0, 6).map((c, i): Settlement => {
    const gross = c.codInHand
    const fees = Math.round(gross * 0.02)
    return {
      id: `st-${700 + i}`,
      party: 'courier',
      partyId: c.id,
      periodAr: '٨ – ١٤ ديسمبر ٢٠٢٦',
      periodEn: '8 – 14 Dec 2026',
      gross,
      fees,
      net: gross - fees,
      status: i < 2 ? 'pending' : i < 4 ? 'approved' : 'paid',
      dueDate: iso(-DAY * int(0, 4)),
      methodAr: 'محفظة إلكترونية',
      methodEn: 'Mobile wallet',
    }
  }),
]

/* --------------------------------- activity --------------------------------- */
const ACTIVITY: ActivityEvent[] = [
  { id: 'ac-1', at: iso(6 * 60 * 1000), kind: 'shipment', textAr: 'شحنة WS-EG-482422 تم تسليمها للعميل في مدينة نصر', textEn: 'Shipment WS-EG-482422 delivered to customer in Nasr City', actorAr: 'محمود سيد', actorEn: 'Mahmoud Sayed' },
  { id: 'ac-2', at: iso(18 * 60 * 1000), kind: 'finance', textAr: 'تمت الموافقة على تسوية ٣ تجار بقيمة ١٨٤٬٥٠٠ ج.م', textEn: 'Settlement approved for 3 merchants worth 184,500 EGP', actorAr: 'قسم المالية', actorEn: 'Finance desk' },
  { id: 'ac-3', at: iso(34 * 60 * 1000), kind: 'courier', textAr: 'المندوب كريم فتحي بدأ وردية جديدة في فرع الجيزة', textEn: 'Courier Karim Fathy started a shift at Giza hub', actorAr: 'النظام', actorEn: 'System' },
  { id: 'ac-4', at: iso(52 * 60 * 1000), kind: 'shipment', textAr: 'محاولة تسليم فاشلة لشحنة WS-EG-482359 — العميل مش بيرد', textEn: 'Failed delivery attempt for WS-EG-482359 — customer unreachable', actorAr: 'عمر جمال', actorEn: 'Omar Gamal' },
  { id: 'ac-5', at: iso(75 * 60 * 1000), kind: 'merchant', textAr: 'تاجر جديد انضم: سبورت لاين — فرع القاهرة', textEn: 'New merchant joined: Sport Line — Cairo hub', actorAr: 'قسم المبيعات', actorEn: 'Sales desk' },
  { id: 'ac-6', at: iso(96 * 60 * 1000), kind: 'system', textAr: 'تحديث تلقائي: إعادة توزيع ١٤ شحنة على مندوبين أقرب', textEn: 'Auto update: 14 shipments re-assigned to nearest couriers', actorAr: 'التوزيع الذكي', actorEn: 'Smart dispatch' },
  { id: 'ac-7', at: iso(140 * 60 * 1000), kind: 'finance', textAr: 'تحصيل COD بقيمة ٤٢٬٣٠٠ ج.م من فرع الإسكندرية', textEn: 'COD collection of 42,300 EGP from Alexandria hub', actorAr: 'شريف منير', actorEn: 'Sherif Mounir' },
  { id: 'ac-8', at: iso(3 * 60 * 60 * 1000), kind: 'shipment', textAr: 'شحنة WS-EG-482201 مرتجعة إلى التاجر بعد ٣ محاولات', textEn: 'Shipment WS-EG-482201 returned to merchant after 3 attempts', actorAr: 'النظام', actorEn: 'System' },
]

export const DATASET: Dataset = {
  branches: BRANCHES,
  couriers: COURIERS,
  merchants: MERCHANTS,
  shipments: SHIPMENTS,
  settlements: SETTLEMENTS,
  activity: ACTIVITY,
}

export const NOW_TS = NOW.getTime()
