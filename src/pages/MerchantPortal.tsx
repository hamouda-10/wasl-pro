import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowLeft, Download, Globe, Package, Plus, Store, Truck, Wallet } from 'lucide-react'
import { useStore } from '../store/store'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { DataTable, type Column } from '../components/ui/DataTable'
import { SearchInput, Select } from '../components/ui/Inputs'
import { Tabs, Progress, Toasts } from '../components/ui/Misc'
import { Kpi, Money } from '../components/ui/Kpi'
import { ShipmentDrawer } from '../components/ShipmentDrawer'
import { SurfaceSwitcher } from '../components/SurfaceSwitcher'
import { DemoBadge } from '../components/ui/DemoBadge'
import { CHART, TooltipBox, axisProps } from '../components/charts/ChartKit'
import { downloadCsv, egp, num, STATUS_LABEL, STATUS_TONE, dateShort } from '../lib/format'
import type { Shipment, ShipmentStatus } from '../data/types'

const ALL_STATUS: ShipmentStatus[] = ['new', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'postponed', 'returned']

export function MerchantPortal() {
  const { t, lang, setLang, data, shipments, toast, toasts, now } = useStore()
  const [merchantId, setMerchantId] = useState(data.merchants[0].id)
  const [tab, setTab] = useState('overview')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [open, setOpen] = useState<Shipment | null>(null)
  const merchant = data.merchants.find((m) => m.id === merchantId) ?? data.merchants[0]

  const mine = useMemo(() => shipments.filter((s) => s.merchantId === merchant.id), [shipments, merchant.id])
  const openCount = mine.filter((s) => !['delivered', 'returned'].includes(s.status)).length
  const delivered = mine.filter((s) => s.status === 'delivered').length
  const failed = mine.filter((s) => s.status === 'failed' || s.status === 'returned').length
  const rate = delivered + failed ? (delivered / (delivered + failed)) * 100 : 0
  const codDue = mine.filter((s) => s.status === 'delivered').reduce((a, s) => a + s.cod, 0)

  const trend = useMemo(() => {
    const out: { day: string; v: number }[] = []
    for (let i = 13; i >= 0; i--) {
      const d0 = new Date(now - i * 86400000)
      const key = d0.toISOString().slice(0, 10)
      out.push({
        day: new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short' }).format(d0),
        v: mine.filter((s) => s.createdAt.slice(0, 10) === key).length,
      })
    }
    return out
  }, [mine, lang, now])

  const rows = useMemo(
    () =>
      mine.filter((s) => {
        const term = q.trim().toLowerCase()
        if (term && !`${s.awb} ${s.customerAr} ${s.phone} ${s.areaAr}`.toLowerCase().includes(term)) return false
        if (status !== 'all' && s.status !== status) return false
        return true
      }),
    [mine, q, status],
  )

  const columns: Column<Shipment>[] = [
    { key: 'awb', header: t('sh.table.awb'), sortValue: (r) => r.awb, cell: (r) => <span className="font-mono text-[11.5px] font-bold text-white">{r.awb}</span> },
    { key: 'customer', header: t('sh.table.customer'), cell: (r) => <span className="text-[11.5px] text-white/85">{lang === 'ar' ? r.customerAr : r.customerEn}</span> },
    { key: 'area', header: t('sh.table.area'), hide: 'sm', cell: (r) => <span className="text-[11px] text-muted">{lang === 'ar' ? r.areaAr : r.areaEn}</span> },
    { key: 'status', header: t('sh.table.status'), cell: (r) => <Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status][lang]}</Badge> },
    { key: 'cod', header: t('sh.table.cod'), sortValue: (r) => r.cod, cell: (r) => <span className="num text-[11.5px] font-bold text-white">{r.cod ? egp(r.cod, lang) : '—'}</span> },
    { key: 'date', header: t('sh.table.date'), hide: 'md', sortValue: (r) => r.createdAt, cell: (r) => <span className="text-[11px] text-dim">{dateShort(r.createdAt, lang)}</span> },
  ]

  return (
    <div className="min-h-screen bg-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-coal/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-3 sm:px-5">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none"><path d="M3 17V8.5l4.6 5.2L12 7l4.4 6.7L21 8.5V17" stroke="#0B0B0C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="hidden text-[13.5px] font-extrabold text-white sm:block">WASL <span className="text-brand-400">PRO</span></span>
          </Link>
          <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
          <div className="flex min-w-0 items-center gap-1.5">
            <Store size={14} className="shrink-0 text-brand-400" />
            <select
              value={merchantId}
              onChange={(e) => setMerchantId(e.target.value)}
              className="max-w-[160px] truncate rounded-lg border border-line bg-panel2 px-2 py-1.5 text-[12px] font-bold text-white focus:border-brand/50"
            >
              {data.merchants.map((m) => (
                <option key={m.id} value={m.id}>{lang === 'ar' ? m.nameAr : m.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="ms-auto flex items-center gap-2">
            <DemoBadge className="hidden sm:inline-flex" />
            <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-panel2 text-muted hover:text-white" aria-label="language">
              <Globe size={15} />
            </button>
            <Link to="/app" className="hidden h-8 items-center gap-1 rounded-lg border border-line bg-panel2 px-3 text-[11.5px] font-bold text-muted hover:text-white sm:inline-flex">
              <ArrowLeft size={13} /> {lang === 'ar' ? 'لوحة الإدارة' : 'Admin'}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-5 sm:py-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-[18px] font-extrabold text-white sm:text-[21px]">{lang === 'ar' ? 'بوابة التاجر' : 'Merchant portal'}</h1>
            <p className="mt-0.5 text-[11.5px] text-dim">{lang === 'ar' ? merchant.categoryAr : merchant.categoryEn} · {lang === 'ar' ? 'دورة تسوية' : 'Cycle'}: {lang === 'ar' ? merchant.cycleAr : merchant.cycleEn}</p>
          </div>
          <Button size="sm" variant="primary" onClick={() => setTab('create')}><Plus size={13} /> {lang === 'ar' ? 'شحنة جديدة' : 'New shipment'}</Button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Kpi label={lang === 'ar' ? 'شحنات الشهر' : 'Shipments this month'} value={num(mine.length)} icon={<Package size={15} />} spark={trend.map((x) => x.v)} />
          <Kpi label={t('ov.kpi.open')} value={num(openCount)} tone="info" icon={<Truck size={15} />} />
          <Kpi label={t('me.deliveryRate')} value={`${rate.toFixed(1)}%`} tone="ok" delta={1.8} />
          <Kpi label={t('me.codDue')} value={<Money v={codDue} lang={lang} />} tone="brand" icon={<Wallet size={15} />} />
        </div>

        <div className="mb-3">
          <Tabs
            tabs={[
              { id: 'overview', label: lang === 'ar' ? 'نظرة عامة' : 'Overview' },
              { id: 'shipments', label: lang === 'ar' ? 'شحناتي' : 'My shipments', count: mine.length },
              { id: 'create', label: lang === 'ar' ? 'إنشاء شحنة' : 'Create' },
              { id: 'payouts', label: lang === 'ar' ? 'المستحقات' : 'Payouts' },
            ]}
            active={tab}
            onChange={setTab}
          />
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SectionCard className="lg:col-span-2" title={lang === 'ar' ? 'حجم الشحنات' : 'Shipment volume'} sub={lang === 'ar' ? 'آخر ١٤ يوم' : 'Last 14 days'} bodyClass="p-2 sm:p-3">
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id="mg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={CHART.brand} stopOpacity={0.45} />
                        <stop offset="100%" stopColor={CHART.brand} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" {...axisProps} minTickGap={20} />
                    <YAxis {...axisProps} width={34} />
                    <Tooltip content={<TooltipBox />} />
                    <Area type="monotone" dataKey="v" name={lang === 'ar' ? 'شحنات' : 'Shipments'} stroke={CHART.brand} strokeWidth={2.2} fill="url(#mg)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>
            <SectionCard title={lang === 'ar' ? 'آخر الشحنات' : 'Recent shipments'} bodyClass="p-0">
              <div className="max-h-[220px] overflow-y-auto">
                {mine.slice(0, 8).map((s) => (
                  <button key={s.id} onClick={() => setOpen(s)} className="flex w-full items-center justify-between gap-2 border-b border-line/60 px-4 py-2.5 text-start last:border-0 hover:bg-white/[0.03]">
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] font-bold text-white">{s.awb}</span>
                      <span className="block truncate text-[10px] text-dim">{lang === 'ar' ? s.customerAr : s.customerEn} · {lang === 'ar' ? s.areaAr : s.areaEn}</span>
                    </span>
                    <Badge tone={STATUS_TONE[s.status]} dot={false}>{STATUS_LABEL[s.status][lang]}</Badge>
                  </button>
                ))}
              </div>
            </SectionCard>
          </div>
        )}

        {tab === 'shipments' && (
          <SectionCard
            title={lang === 'ar' ? 'شحناتي' : 'My shipments'}
            sub={`${num(rows.length)} ${t('app.results')}`}
            bodyClass="p-0"
            action={<Button size="sm" variant="outline" onClick={() => { downloadCsv('merchant-shipments.csv', [['AWB', 'Customer', 'Status', 'COD'], ...rows.map((s) => [s.awb, s.customerEn, s.status, s.cod])]); toast(t('re.exportDone')) }}><Download size={13} /> CSV</Button>}
          >
            <div className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row">
              <SearchInput value={q} onChange={setQ} placeholder={t('sh.search')} className="flex-1" />
              <Select value={status} onChange={setStatus} label={t('sh.status')}>
                <option value="all">{t('sh.status')}: {t('app.all')}</option>
                {ALL_STATUS.map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s][lang]}</option>
                ))}
              </Select>
            </div>
            <DataTable rows={rows} columns={columns} rowKey={(r) => r.id} onRowClick={setOpen} pageSize={8} emptyTitle={t('app.empty')} emptyHint={t('app.emptyHint')} initialSort={{ key: 'date', dir: 'desc' }} />
          </SectionCard>
        )}

        {tab === 'create' && <CreateForm merchantId={merchant.id} onDone={() => setTab('shipments')} />}

        {tab === 'payouts' && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <SectionCard className="lg:col-span-2" title={lang === 'ar' ? 'كشف المستحقات' : 'Payout statement'} sub={t('fi.netNote')} bodyClass="p-4">
              <div className="space-y-2">
                {data.settlements.filter((s) => s.party === 'merchant' && s.partyId === merchant.id).map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-panel2 px-3 py-2.5">
                    <span>
                      <span className="block text-[11.5px] font-bold text-white">{lang === 'ar' ? s.periodAr : s.periodEn}</span>
                      <span className="block text-[10px] text-dim">{lang === 'ar' ? s.methodAr : s.methodEn} · {dateShort(s.dueDate, lang)}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="num text-[12px] font-extrabold text-brand-400">{egp(s.net, lang)}</span>
                      <Badge tone={s.status === 'paid' ? 'ok' : s.status === 'approved' ? 'info' : 'warn'} dot={false}>
                        {s.status === 'paid' ? t('fi.statusPaid') : s.status === 'approved' ? t('fi.statusApproved') : t('fi.statusPending')}
                      </Badge>
                    </span>
                  </div>
                ))}
                {data.settlements.filter((s) => s.party === 'merchant' && s.partyId === merchant.id).length === 0 && (
                  <p className="py-8 text-center text-[12px] text-dim">{t('app.empty')}</p>
                )}
              </div>
            </SectionCard>
            <SectionCard title={lang === 'ar' ? 'ملخص' : 'Summary'} bodyClass="p-4">
              <div className="space-y-3">
                <div className="rounded-xl border border-line bg-panel2 p-3">
                  <p className="text-[10px] text-dim">{t('me.wallet')}</p>
                  <p className="num mt-1 text-[18px] font-extrabold text-white">{egp(merchant.wallet, lang)}</p>
                </div>
                <div className="rounded-xl border border-line bg-panel2 p-3">
                  <p className="text-[10px] text-dim">{t('me.codDue')}</p>
                  <p className="num mt-1 text-[18px] font-extrabold text-brand-400">{egp(merchant.codDue, lang)}</p>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-[10.5px] text-dim"><span>{t('me.deliveryRate')}</span><span className="num">{rate.toFixed(1)}%</span></div>
                  <Progress value={rate} tone="ok" />
                </div>
                <Button size="sm" variant="primary" className="w-full" onClick={() => { downloadCsv(`statement-${merchant.nameEn}.csv`, [['AWB', 'Status', 'COD', 'Fee'], ...mine.map((s) => [s.awb, s.status, s.cod, s.fee])]); toast(t('me.statementDone')) }}>
                  <Download size={13} /> {t('me.statement')}
                </Button>
              </div>
            </SectionCard>
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <SurfaceSwitcher />
        </div>
      </main>

      <ShipmentDrawer shipment={open} onClose={() => setOpen(null)} />
      <Toasts toasts={toasts} />
    </div>
  )
}

function CreateForm({ merchantId, onDone }: { merchantId: string; onDone: () => void }) {
  const { t, lang, createShipment, toast, data } = useStore()
  const [form, setForm] = useState({ name: '', phone: '', area: '', address: '', weight: '1', pieces: '1', cod: '750', payment: 'cod' })
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))
  const weight = Number(form.weight) || 1
  const cod = Number(form.cod) || 0
  const fee = 45 + Math.ceil(weight) * 8 + (form.payment === 'cod' ? Math.round(cod * 0.015) : 0)
  const valid = form.name.trim().length > 2 && form.phone.trim().length > 8 && form.area.trim().length > 1 && form.address.trim().length > 3
  const branch = data.branches.find((b) => b.id === data.merchants.find((m) => m.id === merchantId)?.branchId)

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <SectionCard className="lg:col-span-2" title={lang === 'ar' ? 'إنشاء شحنة جديدة' : 'Create a new shipment'} sub={lang === 'ar' ? 'البيانات بتتحقق قبل الحفظ' : 'Fields are validated before saving'} bodyClass="p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ['name', lang === 'ar' ? 'اسم المستلم' : 'Receiver name', lang === 'ar' ? 'أحمد محمود' : 'Ahmed Mahmoud'],
            ['phone', lang === 'ar' ? 'الموبايل' : 'Phone', '+2010 1234 5678'],
            ['area', lang === 'ar' ? 'المنطقة' : 'Area', lang === 'ar' ? 'مدينة نصر' : 'Nasr City'],
            ['address', lang === 'ar' ? 'العنوان بالتفصيل' : 'Full address', lang === 'ar' ? 'شارع ٩، عمارة ٤، دور ٢' : 'Street 9, building 4, floor 2'],
          ].map(([k, label, ph]) => (
            <label key={k} className="block">
              <span className="mb-1 block text-[10.5px] font-semibold text-dim">{label}</span>
              <input
                value={(form as any)[k]}
                onChange={(e) => set(k, e.target.value)}
                placeholder={ph}
                className="h-10 w-full rounded-xl border border-line bg-panel2 px-3 text-[12.5px] text-white placeholder:text-dim/70 focus:border-brand/50 focus-ring"
              />
            </label>
          ))}
          {[
            ['weight', lang === 'ar' ? 'الوزن (كجم)' : 'Weight (kg)'],
            ['pieces', lang === 'ar' ? 'عدد القطع' : 'Pieces'],
            ['cod', lang === 'ar' ? 'قيمة الطلب (ج.م)' : 'Order value (EGP)'],
          ].map(([k, label]) => (
            <label key={k} className="block">
              <span className="mb-1 block text-[10.5px] font-semibold text-dim">{label}</span>
              <input
                type="number"
                value={(form as any)[k]}
                onChange={(e) => set(k, e.target.value)}
                className="h-10 w-full rounded-xl border border-line bg-panel2 px-3 text-[12.5px] text-white focus:border-brand/50 focus-ring"
              />
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-[10.5px] font-semibold text-dim">{lang === 'ar' ? 'طريقة الدفع' : 'Payment'}</span>
            <select value={form.payment} onChange={(e) => set('payment', e.target.value)} className="h-10 w-full rounded-xl border border-line bg-panel2 px-2 text-[12.5px] font-semibold text-white focus:border-brand/50">
              <option value="cod">COD — {lang === 'ar' ? 'تحصيل عند الاستلام' : 'cash on delivery'}</option>
              <option value="prepaid">{lang === 'ar' ? 'مدفوع مقدمًا' : 'Prepaid'}</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            disabled={!valid}
            onClick={() => {
              const s = createShipment({ merchantId, customerName: form.name, phone: form.phone, area: form.area, address: form.address, weight, pieces: Number(form.pieces) || 1, cod, payment: form.payment as 'cod' | 'prepaid' })
              toast(`${lang === 'ar' ? 'تم إنشاء الشحنة' : 'Shipment created'}: ${s.awb}`)
              onDone()
            }}
          >
            <Plus size={14} /> {lang === 'ar' ? 'إنشاء الشحنة' : 'Create shipment'}
          </Button>
          <span className="text-[11px] text-dim">{valid ? (lang === 'ar' ? 'جاهز للحفظ' : 'Ready to save') : lang === 'ar' ? 'كمّل بيانات المستلم' : 'Complete the receiver details'}</span>
        </div>
      </SectionCard>

      <SectionCard title={lang === 'ar' ? 'حساب الرسوم' : 'Fee breakdown'} sub={lang === 'ar' ? 'بيتحسب لحظيًا' : 'Calculated live'} bodyClass="p-4">
        <div className="space-y-2 text-[12px]">
          <div className="flex items-center justify-between border-b border-line/60 pb-2"><span className="text-dim">{lang === 'ar' ? 'أساسي + وزن' : 'Base + weight'}</span><span className="num font-bold text-white">{egp(45 + Math.ceil(weight) * 8, lang)}</span></div>
          <div className="flex items-center justify-between border-b border-line/60 pb-2"><span className="text-dim">{lang === 'ar' ? 'عمولة COD ١.٥٪' : 'COD fee 1.5%'}</span><span className="num font-bold text-white">{egp(form.payment === 'cod' ? Math.round(cod * 0.015) : 0, lang)}</span></div>
          <div className="flex items-center justify-between pt-1"><span className="font-bold text-white">{lang === 'ar' ? 'إجمالي الشحن' : 'Total shipping'}</span><span className="num text-[15px] font-extrabold text-brand-400">{egp(fee, lang)}</span></div>
          <p className="pt-2 text-[10.5px] leading-relaxed text-dim">
            {lang === 'ar'
              ? `المستلم هيدفع ${egp(cod + fee, lang)} (قيمة الطلب + الشحن) للمندوب عند الاستلام.`
              : `The receiver pays ${egp(cod + fee, lang)} (order + shipping) to the courier on delivery.`}
          </p>
          <div className="mt-2 rounded-xl border border-line bg-panel2 p-2.5 text-[10.5px] text-muted">
            {lang === 'ar' ? 'الفرع: ' : 'Hub: '}{branch ? (lang === 'ar' ? branch.nameAr : branch.nameEn) : ''}
          </div>
        </div>
      </SectionCard>
    </div>
  )
}
