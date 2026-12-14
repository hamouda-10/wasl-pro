import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, Filter, Package, Plus, Printer, Truck, X } from 'lucide-react'
import { useDerived, useStore } from '../store/store'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { DataTable, type Column } from '../components/ui/DataTable'
import { DateInput, SearchInput, Select } from '../components/ui/Inputs'
import { Modal } from '../components/ui/Overlay'
import { FormModal } from '../components/ui/Form'
import { Chip } from '../components/ui/Badge'
import { ShipmentDrawer } from '../components/ShipmentDrawer'
import { COURIER_LABEL, COURIER_TONE, dateShort, downloadCsv, egp, num, STATUS_LABEL, STATUS_TONE } from '../lib/format'
import type { Shipment, ShipmentStatus } from '../data/types'

const ALL_STATUS: ShipmentStatus[] = ['new', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'postponed', 'returned']

export function Shipments() {
  const { t, lang, data, toast, assignShipments, createShipment } = useStore()
  const d = useDerived()
  const [params, setParams] = useSearchParams()

  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [merchant, setMerchant] = useState('all')
  const [courier, setCourier] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [openShipment, setOpenShipment] = useState<Shipment | null>(null)
  const [assignOpen, setAssignOpen] = useState(false)
  const [assignTo, setAssignTo] = useState('')
  const [newOpen, setNewOpen] = useState(false)

  const focus = params.get('focus')
  useEffect(() => {
    if (!focus) return
    const found = d.scoped.find((s) => s.awb === focus)
    if (found) setOpenShipment(found)
    const next = new URLSearchParams(params)
    next.delete('focus')
    setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus])

  useEffect(() => {
    if (openShipment) {
      const fresh = d.scoped.find((s) => s.id === openShipment.id)
      if (fresh && fresh !== openShipment) setOpenShipment(fresh)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.scoped])

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase()
    return d.scoped.filter((s) => {
      if (term && !`${s.awb} ${s.customerAr} ${s.customerEn} ${s.phone} ${s.areaAr} ${s.areaEn}`.toLowerCase().includes(term)) return false
      if (status !== 'all' && s.status !== status) return false
      if (merchant !== 'all' && s.merchantId !== merchant) return false
      if (courier !== 'all' && s.courierId !== courier) return false
      if (from && s.createdAt.slice(0, 10) < from) return false
      if (to && s.createdAt.slice(0, 10) > to) return false
      return true
    })
  }, [d.scoped, q, status, merchant, courier, from, to])

  const activeFilters = [status !== 'all' && STATUS_LABEL[status as ShipmentStatus][lang], merchant !== 'all' && (lang === 'ar' ? data.merchants.find((m) => m.id === merchant)?.nameAr : data.merchants.find((m) => m.id === merchant)?.nameEn), courier !== 'all' && (lang === 'ar' ? data.couriers.find((c) => c.id === courier)?.nameAr : data.couriers.find((c) => c.id === courier)?.nameEn), from && `${t('re.from')} ${from}`, to && `${t('re.to')} ${to}`].filter(Boolean) as string[]

  const exportCsv = () => {
    downloadCsv(`wasl-shipments-${Date.now()}.csv`, [
      ['AWB', 'Customer', 'Phone', 'Merchant', 'Area', 'Status', 'COD', 'Fee', 'Courier', 'Created'],
      ...rows.map((s) => [s.awb, lang === 'ar' ? s.customerAr : s.customerEn, s.phone, lang === 'ar' ? data.merchants.find((m) => m.id === s.merchantId)?.nameAr ?? '' : data.merchants.find((m) => m.id === s.merchantId)?.nameEn ?? '', lang === 'ar' ? s.areaAr : s.areaEn, STATUS_LABEL[s.status][lang], s.cod, s.fee, s.courierId ?? '', s.createdAt.slice(0, 10)]),
    ])
    toast(t('re.exportDone'))
  }

  const columns: Column<Shipment>[] = [
    {
      key: 'awb', header: t('sh.table.awb'), sortValue: (r) => r.awb,
      cell: (r) => (
        <span className="flex flex-col">
          <span className="font-mono text-[11.5px] font-bold text-white">{r.awb}</span>
          <span className="text-[10px] text-dim">{dateShort(r.createdAt, lang)}</span>
        </span>
      ),
    },
    {
      key: 'customer', header: t('sh.table.customer'),
      cell: (r) => (
        <span className="flex flex-col">
          <span className="text-[12px] font-semibold text-white/95">{lang === 'ar' ? r.customerAr : r.customerEn}</span>
          <span className="font-mono text-[10px] text-dim">{r.phone}</span>
        </span>
      ),
    },
    {
      key: 'merchant', header: t('sh.table.merchant'), hide: 'md',
      cell: (r) => <span className="text-[11.5px] text-white/80">{lang === 'ar' ? data.merchants.find((m) => m.id === r.merchantId)?.nameAr : data.merchants.find((m) => m.id === r.merchantId)?.nameEn}</span>,
    },
    {
      key: 'area', header: t('sh.table.area'), hide: 'lg',
      cell: (r) => <span className="text-[11.5px] text-muted">{lang === 'ar' ? r.areaAr : r.areaEn}</span>,
    },
    {
      key: 'status', header: t('sh.table.status'), sortValue: (r) => r.status,
      cell: (r) => <Badge tone={STATUS_TONE[r.status]}>{STATUS_LABEL[r.status][lang]}</Badge>,
    },
    {
      key: 'cod', header: t('sh.table.cod'), sortValue: (r) => r.cod,
      cell: (r) => <span className="num text-[11.5px] font-bold text-white">{r.cod ? egp(r.cod, lang) : <span className="text-dim">—</span>}</span>,
    },
    {
      key: 'courier', header: t('sh.table.courier'), hide: 'sm',
      cell: (r) => {
        const c = data.couriers.find((x) => x.id === r.courierId)
        return c ? (
          <span className="flex items-center gap-1.5">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/5 text-[9px] font-bold text-brand-400">{(lang === 'ar' ? c.nameAr : c.nameEn).slice(0, 2)}</span>
            <span className="hidden text-[11px] text-white/80 xl:inline">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
            <Badge tone={COURIER_TONE[c.status]} dot={false}>{COURIER_LABEL[c.status][lang]}</Badge>
          </span>
        ) : (
          <span className="text-[11px] text-dim">{t('sh.detail.noCourier')}</span>
        )
      },
    },
  ]

  const assignPool = data.couriers.filter((c) => c.status !== 'offline')

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t('sh.title'), value: num(d.scoped.length), tone: 'text-white' },
          { label: t('ov.kpi.open'), value: num(d.open), tone: 'text-brand-400' },
          { label: t('ov.kpi.delivered'), value: num(d.delivered), tone: 'text-ok' },
          { label: t('ov.kpi.delayed'), value: num(d.delayed), tone: 'text-warn' },
        ].map((k) => (
          <div key={k.label} className="card px-3.5 py-3">
            <p className="text-[10.5px] font-semibold text-dim">{k.label}</p>
            <p className={`num mt-1 text-[19px] font-extrabold ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <SectionCard
        title={t('sh.title')}
        sub={`${num(rows.length)} ${t('app.results')}`}
        action={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="primary" onClick={() => setNewOpen(true)}><Plus size={13} /> <span className="hidden sm:inline">{lang === 'ar' ? 'شحنة جديدة' : 'New shipment'}</span></Button>
            <Button size="sm" variant="outline" onClick={exportCsv}><Download size={13} /> <span className="hidden sm:inline">{t('sh.export')}</span></Button>
          </div>
        }
        bodyClass="p-0"
      >
        <div className="border-b border-line p-3">
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
            <SearchInput value={q} onChange={setQ} placeholder={t('sh.search')} className="flex-1" />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-auto">
              <Select value={status} onChange={setStatus} label={t('sh.status')}>
                <option value="all">{t('sh.status')}: {t('app.all')}</option>
                {ALL_STATUS.map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s][lang]}</option>
                ))}
              </Select>
              <Select value={merchant} onChange={setMerchant} label={t('sh.merchant')}>
                <option value="all">{t('sh.merchant')}: {t('app.all')}</option>
                {data.merchants.map((m) => (
                  <option key={m.id} value={m.id}>{lang === 'ar' ? m.nameAr : m.nameEn}</option>
                ))}
              </Select>
              <Select value={courier} onChange={setCourier} label={t('sh.courier')}>
                <option value="all">{t('sh.courier')}: {t('app.all')}</option>
                {data.couriers.map((c) => (
                  <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>
                ))}
              </Select>
              <div className="flex items-center gap-1.5">
                <DateInput value={from} onChange={setFrom} label={t('re.from')} />
                <DateInput value={to} onChange={setTo} label={t('re.to')} />
              </div>
            </div>
          </div>
          {activeFilters.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="flex items-center gap-1 text-[10.5px] text-dim"><Filter size={11} />{activeFilters.length}</span>
              {activeFilters.map((f, i) => (
                <Chip key={i}>{f}</Chip>
              ))}
              <button
                onClick={() => { setStatus('all'); setMerchant('all'); setCourier('all'); setFrom(''); setTo(''); setQ('') }}
                className="flex items-center gap-1 rounded-lg px-1.5 py-1 text-[10.5px] font-semibold text-brand-400 hover:text-brand"
              >
                <X size={11} /> {t('app.reset')}
              </button>
            </div>
          )}
        </div>

        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-brand/[0.06] px-3 py-2">
            <span className="num text-[11.5px] font-bold text-brand-400">{selected.length} {t('app.selected')}</span>
            <Button size="sm" variant="outline" onClick={() => { setAssignTo(''); setAssignOpen(true) }}><Truck size={13} /> {t('sh.bulk.assign')}</Button>
            <Button size="sm" variant="outline" onClick={() => { toast(t('sh.bulk.printed', { n: selected.length })); setSelected([]) }}><Printer size={13} /> {t('sh.bulk.print')}</Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected([])}>{t('app.cancel')}</Button>
          </div>
        )}

        <DataTable
          rows={rows}
          columns={columns}
          rowKey={(r) => r.id}
          onRowClick={setOpenShipment}
          pageSize={9}
          emptyTitle={t('app.empty')}
          emptyHint={t('app.emptyHint')}
          selectable
          selected={selected}
          onSelect={setSelected}
          initialSort={{ key: 'awb', dir: 'desc' }}
        />
      </SectionCard>

      <ShipmentDrawer shipment={openShipment} onClose={() => setOpenShipment(null)} />

      <FormModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={lang === 'ar' ? 'شحنة جديدة' : 'New shipment'}
        sub={lang === 'ar' ? 'هتظهر فورًا في كل الشاشات وفي تتبع العميل' : 'Appears instantly everywhere and in customer tracking'}
        lang={lang}
        submitLabel={lang === 'ar' ? 'إنشاء' : 'Create'}
        initial={{ merchantId: data.merchants[0]?.id, payment: 'cod', weight: '1', pieces: '1', cod: '750' }}
        fields={[
          { key: 'merchantId', label: t('sh.merchant'), type: 'select', options: data.merchants.map((m) => ({ value: m.id, label: lang === 'ar' ? m.nameAr : m.nameEn })) },
          { key: 'name', label: lang === 'ar' ? 'اسم المستلم' : 'Receiver name', required: true, placeholder: lang === 'ar' ? 'أحمد محمود' : 'Ahmed Mahmoud' },
          { key: 'phone', label: lang === 'ar' ? 'الموبايل' : 'Phone', type: 'tel', required: true, placeholder: '+201000000000' },
          { key: 'area', label: lang === 'ar' ? 'المنطقة' : 'Area', required: true, placeholder: lang === 'ar' ? 'مدينة نصر' : 'Nasr City' },
          { key: 'address', label: lang === 'ar' ? 'العنوان' : 'Address', required: true, placeholder: lang === 'ar' ? 'شارع ٩، عمارة ٤' : 'Street 9, building 4' },
          { key: 'weight', label: lang === 'ar' ? 'الوزن (كجم)' : 'Weight (kg)', type: 'number', required: true, min: 0 },
          { key: 'pieces', label: lang === 'ar' ? 'عدد القطع' : 'Pieces', type: 'number', required: true, min: 1 },
          { key: 'cod', label: lang === 'ar' ? 'قيمة الطلب (ج.م)' : 'Order value (EGP)', type: 'number', required: true, min: 0 },
          { key: 'payment', label: lang === 'ar' ? 'طريقة الدفع' : 'Payment', type: 'select', options: [{ value: 'cod', label: 'COD' }, { value: 'prepaid', label: lang === 'ar' ? 'مدفوع مقدمًا' : 'Prepaid' }] },
        ]}
        onSubmit={(v) => {
          const s = createShipment({
            merchantId: v.merchantId, customerName: v.name, phone: v.phone, area: v.area, address: v.address,
            weight: Number(v.weight) || 1, pieces: Number(v.pieces) || 1, cod: Number(v.cod) || 0,
            payment: v.payment as 'cod' | 'prepaid',
          })
          toast(`${lang === 'ar' ? 'تم إنشاء الشحنة' : 'Shipment created'}: ${s.awb}`)
        }}
      />

      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={t('sh.assignTitle')}
        sub={t('sh.assignSub')}
        footer={
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setAssignOpen(false)}>{t('app.cancel')}</Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!assignTo}
              onClick={() => {
                assignShipments(selected, assignTo)
                toast(t('sh.bulk.assigned', { n: selected.length }))
                setSelected([])
                setAssignOpen(false)
              }}
            >
              {t('sh.assignDo')}
            </Button>
          </div>
        }
      >
        <div className="space-y-2">
          {assignPool.map((c) => (
            <button
              key={c.id}
              onClick={() => setAssignTo(c.id)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-start ${assignTo === c.id ? 'border-brand/60 bg-brand/10' : 'border-line bg-panel2'}`}
            >
              <span>
                <span className="block text-[12px] font-bold text-white">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                <span className="block text-[10.5px] text-dim">{lang === 'ar' ? c.zoneAr : c.zoneEn} · {COURIER_LABEL[c.status][lang]}</span>
              </span>
              <Badge tone={COURIER_TONE[c.status]} dot={false}>{c.deliveredToday}/{c.capacity}</Badge>
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
