import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Code2, FlaskConical } from 'lucide-react'
import {
  ArrowLeft, ArrowRight, BarChart3, CheckCircle2, ChevronLeft, Globe, Layers, MapPin, Menu, Package,
  Search, ShieldCheck, Smartphone, Sparkles, Store, Truck, Wallet, X, Zap,
} from 'lucide-react'
import { useStore } from '../store/store'
import { ADMIN_URL, PUBLIC_URL, REPO_URL } from '../config'
import { LiveMap } from '../components/LiveMap'
import { Badge } from '../components/ui/Badge'
import { STATUS_LABEL, STATUS_TONE, dateTime, egp, num } from '../lib/format'
import type { ShipmentStatus } from '../data/types'

const L = {
  ar: {
    nav: { features: 'المميزات', platforms: 'المنصات', how: 'كيف يعمل', pricing: 'الأسعار', track: 'تتبع شحنة', open: 'افتح لوحة التحكم' },
    badge: 'Enterprise Logistics Platform',
    h1: 'نظام واحد بيشغّل شركة الشحن بالكامل',
    h1b: 'من أول طلب التاجر لحد إثبات التسليم.',
    sub: 'WASL PRO بتربط التاجر، الفرع، المندوب والعميل في منصة واحدة: توزيع ذكي، تتبع لحظي على الخريطة، تحصيل COD، وتسويات مالية دقيقة بالجنيه المصري.',
    cta1: 'افتح لوحة السوبر أدمن',
    cta2: 'جرّب تتبع شحنة',
    stats: [['٦', 'فروع متصلة'], ['٢٤٠', 'شحنة يوميًا'], ['٩٨٪', 'دقة تسوية'], ['<٣ث', 'زمن تحديث الحالة']],
    heroCard: 'لوحة التحكم اللحظية',
    live: 'مباشر',
    platformsTitle: 'كل الأدوار… منصة واحدة',
    platformsSub: 'كل مستخدم بيشوف اللي يخصه بس، بنفس الهوية ونفس البيانات في نفس اللحظة.',
    platforms: [
      ['لوحة السوبر أدمن', 'تحكم كامل في الشحنات، المندوبين، التجار، العمليات المالية والتقارير.', 'دخول مباشر', '/app'],
      ['بوابة التاجر', 'إنشاء شحنات، طباعة بوليصات، متابعة الحالات، والمرتجعات والمستحقات.', 'دخول', '/merchant'],
      ['تطبيق المندوب PWA', 'استلام ورفض المهام، ملاحة، تحديث الحالة، وإثبات تسليم بالصورة.', 'دخول', '/courier'],
      ['تتبع العميل', 'رقم الشحنة يفتح خريطة ومراحل التوصيل والوقت المتوقع.', 'دخول', '/track'],
    ],
    featuresTitle: 'مميزات المستوى المؤسسي',
    features: [
      ['تتبع لحظي على الخريطة', 'مواقع المندوبين ومسارات الشحنات على خريطة تفاعلية حقيقية.'],
      ['توزيع ذكي', 'النظام بيرشح أقرب مندوب وأقلهم حِملًا حسب الفرع والمنطقة.'],
      ['تحصيل COD وتسويات', 'كل جنيه متحصّل أو مستحق متسجل: عمولات، صافي، ودورة تسوية.'],
      ['بوابة تاجر كاملة', 'شحنات، بوليصات، مرتجعات، وكشف حساب قابل للتصدير.'],
      ['تطبيق مندوب ويب', 'يفتح من المتصفح، يتثبت على الشاشة، ويشتغل بكاميرا وGPS.'],
      ['تقارير وتحليلات', 'أداء الفروع والمندوبين، أسباب فشل التسليم، والإيرادات.'],
    ],
    howTitle: 'دورة الشحنة في ٤ خطوات',
    how: [
      ['التاجر يطلب', 'ينشئ الشحنة من بوابته ويطبع البوليصة.'],
      ['التوزيع الذكي', 'النظام يختار المندوب الأنسب حسب المنطقة والحِمل.'],
      ['المندوب ينفّذ', 'يستلم، يحدّث الحالة، ويصوّر إثبات التسليم.'],
      ['التسوية المالية', 'COD يتسجل، عمولة المنصة تُخصم، والمستحقات تتحول.'],
    ],
    pricingTitle: 'أسعار واضحة بالجنيه',
    pricingSub: 'من غير عقود طويلة — كل خطة بتشمل التحديثات والدعم.',
    plans: [
      ['Starter', '١٬٥٠٠', 'ج.م / شهريًا', ['فرع واحد', 'حتى ١٠ مندوبين', '٢٬٠٠٠ شحنة شهريًا', 'دعم واتساب'], false],
      ['Growth', '٣٬٥٠٠', 'ج.م / شهريًا', ['حتى ٥ فروع', 'مندوبين غير محدودين', '١٥٬٠٠٠ شحنة شهريًا', 'بوابة تاجر + تقارير'], true],
      ['Enterprise', 'حسب الطلب', '', ['فروع غير محدودة', 'تكامل مع أنظمتك (API)', 'SLA ومدير حساب', 'تدريب الفريق'], false],
    ],
    popular: 'الأكثر اختيارًا',
    choose: 'ابدأ',
    trackTitle: 'تتبّع شحنتك',
    trackSub: 'اكتب رقم الشحنة اللي وصلك من التاجر وشوف حالتها لحظة بلحظة.',
    trackPh: 'مثال: WS-EG-482100',
    trackBtn: 'تتبع',
    notFound: 'مفيش شحنة بالرقم ده. جرّب WS-EG-482100',
    ctaTitle: 'جاهز تشوف النظام شغال؟',
    ctaSub: 'ادخل لوحة السوبر أدمن ببيانات تجريبية كاملة — كل شاشة وكل فلتر شغال.',
    ctaBtn: 'افتح الداشبورد',
    footer: 'منصة لوجستية متعددة الأدوار — عرض تجريبي ببيانات وهمية.',
    steps: ['تم الإنشاء', 'تم الاستلام', 'في الطريق', 'خرج للتوصيل', 'تم التسليم'],
    statusLabel: 'حالة الشحنة',
    eta: 'الوقت المتوقع للتوصيل',
    tomorrow: 'غدًا قبل ٦ مساءً',
  },
  en: {
    nav: { features: 'Features', platforms: 'Platforms', how: 'How it works', pricing: 'Pricing', track: 'Track', open: 'Open dashboard' },
    badge: 'Enterprise Logistics Platform',
    h1: 'One system that runs the whole delivery company',
    h1b: 'From the merchant order to photo proof of delivery.',
    sub: 'WASL PRO connects merchant, hub, courier and customer in one platform: smart dispatch, live map tracking, COD collection and precise EGP settlements.',
    cta1: 'Open super admin',
    cta2: 'Try shipment tracking',
    stats: [['6', 'connected hubs'], ['240', 'shipments / day'], ['98%', 'settlement accuracy'], ['<3s', 'status refresh']],
    heroCard: 'Live control room',
    live: 'Live',
    platformsTitle: 'Every role, one platform',
    platformsSub: 'Each user sees exactly what they need, with the same identity and the same data in real time.',
    platforms: [
      ['Super admin', 'Full control over shipments, couriers, merchants, finance and reports.', 'Open', '/app'],
      ['Merchant portal', 'Create shipments, print labels, track status, returns and payouts.', 'Open', '/merchant'],
      ['Courier PWA', 'Accept or reject tasks, navigate, update status, photo proof of delivery.', 'Open', '/courier'],
      ['Customer tracking', 'AWB opens a live map, delivery stages and ETA.', 'Open', '/track'],
    ],
    featuresTitle: 'Enterprise-grade capabilities',
    features: [
      ['Live map tracking', 'Courier positions and shipment routes on a real interactive map.'],
      ['Smart dispatch', 'Suggests the closest, least loaded courier per hub and zone.'],
      ['COD & settlements', 'Every pound collected or due: fees, net payout, settlement cycle.'],
      ['Merchant portal', 'Shipments, labels, returns and exportable statements.'],
      ['Courier web app', 'Runs in the browser, installs to home screen, uses camera and GPS.'],
      ['Reports & analytics', 'Hub and courier performance, failure reasons, revenue.'],
    ],
    howTitle: 'The shipment lifecycle in 4 steps',
    how: [
      ['Merchant orders', 'Creates the shipment from the portal and prints the label.'],
      ['Smart dispatch', 'The system picks the best courier by zone and load.'],
      ['Courier executes', 'Picks up, updates status, captures proof of delivery.'],
      ['Settlement', 'COD recorded, platform fee deducted, payout transferred.'],
    ],
    pricingTitle: 'Clear EGP pricing',
    pricingSub: 'No long contracts — every plan includes updates and support.',
    plans: [
      ['Starter', '1,500', 'EGP / month', ['1 hub', 'Up to 10 couriers', '2,000 shipments / month', 'WhatsApp support'], false],
      ['Growth', '3,500', 'EGP / month', ['Up to 5 hubs', 'Unlimited couriers', '15,000 shipments / month', 'Merchant portal + reports'], true],
      ['Enterprise', 'Custom', '', ['Unlimited hubs', 'API integration', 'SLA + account manager', 'Team training'], false],
    ],
    popular: 'Most popular',
    choose: 'Start',
    trackTitle: 'Track your shipment',
    trackSub: 'Enter the AWB your merchant sent you and follow it live.',
    trackPh: 'e.g. WS-EG-482100',
    trackBtn: 'Track',
    notFound: 'No shipment with that number. Try WS-EG-482100',
    ctaTitle: 'Want to see the system running?',
    ctaSub: 'Open the super admin dashboard with full demo data — every screen and filter works.',
    ctaBtn: 'Open dashboard',
    footer: 'Multi-role logistics platform — demo with mock data.',
    steps: ['Created', 'Picked up', 'In transit', 'Out for delivery', 'Delivered'],
    statusLabel: 'Shipment status',
    eta: 'Estimated delivery',
    tomorrow: 'Tomorrow before 6 PM',
  },
}

const STEP_ORDER: ShipmentStatus[] = ['new', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered']

export function Landing() {
  const { lang, setLang, data } = useStore()
  const c = L[lang]
  const to = (h: string) => (h.startsWith('/track') ? h : `${ADMIN_URL}/#${h}`)
  const [menu, setMenu] = useState(false)
  const [awb, setAwb] = useState('')
  const [result, setResult] = useState<'idle' | 'none' | 'found'>('idle')
  const [found, setFound] = useState<any>(null)

  const track = () => {
    const q = awb.trim().toUpperCase()
    const s = data.shipments.find((x) => x.awb.toUpperCase() === q)
    if (s) {
      setFound(s)
      setResult('found')
      setTimeout(() => document.getElementById('track-result')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
    } else {
      setResult('none')
    }
  }

  const activeStep = found ? Math.max(0, STEP_ORDER.indexOf(found.status as ShipmentStatus)) : 0

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand shadow-[0_10px_24px_-10px_rgba(255,107,0,0.8)]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                <path d="M3 17V8.5l4.6 5.2L12 7l4.4 6.7L21 8.5V17" stroke="#0B0B0C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="text-[15px] font-extrabold tracking-tight text-slate-900">WASL <span className="text-brand">PRO</span></span>
          </Link>

          <nav className="mx-4 hidden items-center gap-1 lg:flex">
            {[['#features', c.nav.features], ['#platforms', c.nav.platforms], ['#how', c.nav.how], ['#pricing', c.nav.pricing], ['#track', c.nav.track]].map(([href, label]) => (
              <a key={href} href={href} className="rounded-lg px-3 py-2 text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
                {label}
              </a>
            ))}
          </nav>

          <div className="ms-auto flex items-center gap-2">
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:text-slate-900" aria-label="language">
              <Globe size={16} />
            </button>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="hidden h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-[12px] font-bold text-slate-700 transition hover:border-slate-400 sm:inline-flex" title="Source code">
              <Code2 size={15} /> {lang === 'ar' ? 'الكود' : 'Code'}
            </a>
            <Link to={`${ADMIN_URL}/#/app`} className="hidden h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-[12.5px] font-bold text-white transition hover:bg-slate-800 sm:inline-flex">
              {c.nav.open}
            </Link>
            <button onClick={() => setMenu((v) => !v)} className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 lg:hidden" aria-label="menu">
              {menu ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="border-t border-slate-200 bg-white px-4 py-2 lg:hidden">
            {[['#features', c.nav.features], ['#platforms', c.nav.platforms], ['#how', c.nav.how], ['#pricing', c.nav.pricing], ['#track', c.nav.track]].map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMenu(false)} className="block rounded-lg px-2 py-2.5 text-[13px] font-semibold text-slate-700">
                {label}
              </a>
            ))}
            <Link to={`${ADMIN_URL}/#/app`} className="mt-1 flex h-10 items-center justify-center rounded-xl bg-slate-900 text-[13px] font-bold text-white">
              {c.nav.open}
            </Link>
          </div>
        )}
      </header>

      <div className="border-b border-amber-200 bg-amber-50">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-1.5 text-center text-[10.5px] font-semibold text-amber-800">
          <FlaskConical size={12} />
          {lang === 'ar'
            ? 'نسخة ديمو للبورتفوليو — كل البيانات والشحنات والأرقام تجريبية، مفيش باك إند أو دفع حقيقي.'
            : 'Portfolio demo — all shipments, numbers and accounts are sample data. No real backend or payments.'}
        </div>
      </div>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 start-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-[11px] font-bold text-brand-600">
              <Sparkles size={12} /> {c.badge}
            </span>
            <h1 className="mt-4 text-[30px] font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-[42px]">
              {c.h1}
              <span className="mt-1 block text-[22px] font-bold text-slate-500 sm:text-[26px]">{c.h1b}</span>
            </h1>
            <p className="mt-4 max-w-xl text-[13.5px] leading-relaxed text-slate-600 sm:text-[15px]">{c.sub}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link to={`${ADMIN_URL}/#/app`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-[13.5px] font-extrabold text-black shadow-[0_14px_34px_-14px_rgba(255,107,0,0.9)] transition hover:bg-brand-400">
                {c.cta1}
                <ArrowLeft size={16} className="rtl:block ltr:hidden" />
                <ArrowRight size={16} className="rtl:hidden ltr:block" />
              </Link>
              <a href="#track" className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-[13.5px] font-bold text-slate-800 transition hover:border-slate-400">
                <Search size={15} /> {c.cta2}
              </a>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {c.stats.map(([v, l]) => (
                <div key={l} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
                  <p className="num text-[17px] font-extrabold text-slate-900">{v}</p>
                  <p className="mt-0.5 text-[10.5px] font-semibold text-slate-500">{l}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-slate-800 bg-[#0B0C0E] p-3 shadow-[0_40px_80px_-40px_rgba(15,23,42,0.6)]">
              <div className="mb-2 flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                </div>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-white/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-ok live-dot" /> {c.live}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 px-1 pb-2">
                {[
                  [num(240), lang === 'ar' ? 'شحنات النهاردة' : "Today's shipments"],
                  ['94.2%', lang === 'ar' ? 'معدل التسليم' : 'Delivery rate'],
                  [egp(482300, lang), lang === 'ar' ? 'COD محصّل' : 'COD collected'],
                ].map(([v, l]) => (
                  <div key={l as string} className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2">
                    <p className="text-[9px] text-white/50">{l}</p>
                    <p className="num mt-0.5 text-[13px] font-extrabold text-white">{v}</p>
                  </div>
                ))}
              </div>
              <LiveMap couriers={data.couriers} shipments={data.shipments.filter((s) => !['delivered', 'returned'].includes(s.status))} height={230} />
            </div>
          </div>
        </div>
      </section>

      <section id="platforms" className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 max-w-2xl">
          <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900 sm:text-[28px]">{c.platformsTitle}</h2>
          <p className="mt-1.5 text-[13px] text-slate-600">{c.platformsSub}</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {c.platforms.map(([title, desc, cta, href], i) => {
            const icons = [BarChart3, Store, Truck, MapPin]
            const Icon = icons[i]
            return (
              <Link key={title as string} to={to(href as string)} className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-brand-400"><Icon size={18} /></span>
                <p className="mt-3 text-[13.5px] font-extrabold text-slate-900">{title}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">
                  {cta} <ChevronLeft size={12} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section id="features" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900 sm:text-[28px]">{c.featuresTitle}</h2>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {c.features.map(([title, desc], i) => {
              const icons = [MapPin, Zap, Wallet, Store, Smartphone, BarChart3]
              const Icon = icons[i]
              return (
                <div key={title as string} className="rounded-2xl border border-slate-200 bg-[#FBFBFC] p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand/10 text-brand-600"><Icon size={16} /></span>
                  <p className="mt-3 text-[13px] font-extrabold text-slate-900">{title}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900 sm:text-[28px]">{c.howTitle}</h2>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {c.how.map(([title, desc], i) => (
            <div key={title as string} className="relative rounded-2xl border border-slate-200 bg-white p-4">
              <span className="num absolute end-3 top-3 text-[26px] font-extrabold text-slate-100">{i + 1}</span>
              <p className="relative text-[13px] font-extrabold text-slate-900">{title}</p>
              <p className="relative mt-1 text-[11.5px] leading-relaxed text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="track" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-12">
          <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900">{c.trackTitle}</h2>
          <p className="mt-1.5 text-[13px] text-slate-600">{c.trackSub}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              value={awb}
              onChange={(e) => setAwb(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && track()}
              placeholder={c.trackPh}
              className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3 font-mono text-[13px] text-slate-900 outline-none placeholder:font-sans placeholder:text-slate-400 focus:border-brand"
            />
            <button onClick={track} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 text-[13px] font-bold text-white transition hover:bg-slate-800">
              <Search size={15} /> {c.trackBtn}
            </button>
          </div>
          {result === 'none' && <p className="mt-2 text-[12px] font-semibold text-red-600">{c.notFound}</p>}
          {result === 'found' && found && (
            <div id="track-result" className="anim-in mt-4 rounded-2xl border border-slate-200 bg-[#FBFBFC] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[13px] font-extrabold text-slate-900">{found.awb}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{lang === 'ar' ? found.addressAr : found.addressEn}</p>
                </div>
                <Badge tone={STATUS_TONE[found.status as ShipmentStatus]}>{STATUS_LABEL[found.status as ShipmentStatus][lang]}</Badge>
              </div>
              <div className="mt-4 flex items-center gap-1">
                {c.steps.map((s, i) => (
                  <div key={s} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex w-full items-center">
                      <span className={`h-1 flex-1 rounded ${i === 0 ? 'bg-transparent' : i <= activeStep ? 'bg-brand' : 'bg-slate-200'}`} />
                      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[9px] font-bold ${i <= activeStep ? 'bg-brand text-black' : 'bg-slate-200 text-slate-500'}`}>
                        {i <= activeStep ? <CheckCircle2 size={11} /> : i + 1}
                      </span>
                      <span className={`h-1 flex-1 rounded ${i === c.steps.length - 1 ? 'bg-transparent' : i < activeStep ? 'bg-brand' : 'bg-slate-200'}`} />
                    </div>
                    <span className={`text-center text-[9.5px] font-bold ${i <= activeStep ? 'text-slate-900' : 'text-slate-400'}`}>{s}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-[10px] text-slate-500">{c.statusLabel}</p>
                  <p className="mt-0.5 text-[12px] font-extrabold text-slate-900">{STATUS_LABEL[found.status as ShipmentStatus][lang]}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <p className="text-[10px] text-slate-500">{c.eta}</p>
                  <p className="mt-0.5 text-[12px] font-extrabold text-slate-900">{c.tomorrow}</p>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {found.timeline.slice(-3).reverse().map((e: any, i: number) => (
                  <div key={i} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
                    <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${i === 0 ? 'bg-brand' : 'bg-slate-300'}`} />
                    <div>
                      <p className="text-[11.5px] font-semibold text-slate-800">{lang === 'ar' ? e.noteAr : e.noteEn}</p>
                      <p className="text-[10px] text-slate-400">{dateTime(e.at, lang)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-6 text-center">
          <h2 className="text-[24px] font-extrabold tracking-tight text-slate-900 sm:text-[28px]">{c.pricingTitle}</h2>
          <p className="mt-1.5 text-[13px] text-slate-600">{c.pricingSub}</p>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {c.plans.map(([name, price, per, feats, popular]) => (
            <div key={name as string} className={`relative rounded-2xl border p-5 ${popular ? 'border-brand bg-slate-900 text-white shadow-[0_30px_60px_-30px_rgba(15,23,42,0.5)]' : 'border-slate-200 bg-white'}`}>
              {popular && <span className="absolute -top-2.5 end-4 rounded-full bg-brand px-2.5 py-1 text-[9.5px] font-extrabold text-black">{c.popular}</span>}
              <p className={`text-[12px] font-extrabold ${popular ? 'text-brand-400' : 'text-slate-500'}`}>{name}</p>
              <p className="mt-2 flex items-end gap-1.5">
                <span className="num text-[28px] font-extrabold">{price}</span>
                <span className={`pb-1 text-[11px] ${popular ? 'text-white/60' : 'text-slate-500'}`}>{per}</span>
              </p>
              <ul className="mt-4 space-y-2">
                {(feats as string[]).map((f) => (
                  <li key={f} className={`flex items-center gap-1.5 text-[11.5px] ${popular ? 'text-white/80' : 'text-slate-600'}`}>
                    <CheckCircle2 size={12} className={popular ? 'text-brand-400' : 'text-brand-600'} /> {f}
                  </li>
                ))}
              </ul>
              <Link to={`${ADMIN_URL}/#/app`} className={`mt-5 flex h-10 items-center justify-center rounded-xl text-[12.5px] font-bold transition ${popular ? 'bg-brand text-black hover:bg-brand-400' : 'bg-slate-900 text-white hover:bg-slate-800'}`}>
                {c.choose}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-center">
          <div className="pointer-events-none absolute inset-0 grid-fade opacity-30" />
          <div className="relative">
            <h2 className="text-[22px] font-extrabold text-white sm:text-[26px]">{c.ctaTitle}</h2>
            <p className="mx-auto mt-2 max-w-lg text-[12.5px] text-white/60">{c.ctaSub}</p>
            <Link to={`${ADMIN_URL}/#/app`} className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-6 text-[13px] font-extrabold text-black transition hover:bg-brand-400">
              {c.ctaBtn} <ArrowLeft size={15} className="rtl:block ltr:hidden" /><ArrowRight size={15} className="rtl:hidden ltr:block" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center sm:flex-row sm:text-start">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none"><path d="M3 17V8.5l4.6 5.2L12 7l4.4 6.7L21 8.5V17" stroke="#0B0B0C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="text-[12px] font-extrabold text-slate-900">WASL PRO</span>
          </div>
          <p className="text-[10.5px] text-slate-500">{c.footer} · © 2026</p>
          <div className="flex items-center gap-2 text-[10.5px] font-semibold text-slate-500">
            <a href={PUBLIC_URL} className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 hover:border-slate-400 hover:text-slate-900">
              <Globe size={12} /> {lang === 'ar' ? 'الموقع اللايف' : 'Live site'}
            </a>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 hover:border-slate-400 hover:text-slate-900">
              <Code2 size={12} /> {lang === 'ar' ? 'السورس كود' : 'Source'}
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
