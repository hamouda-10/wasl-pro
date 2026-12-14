import { useMemo, useState } from 'react'
import { MapPin, Pencil, Plus, Star, Trash2, Zap } from 'lucide-react'
import { useDerived, useStore } from '../store/store'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { DataTable, type Column } from '../components/ui/DataTable'
import { SearchInput } from '../components/ui/Inputs'
import { Drawer } from '../components/ui/Overlay'
import { FormModal } from '../components/ui/Form'
import { Confirm } from '../components/ui/Confirm'
import { Progress, StatRow, Tabs } from '../components/ui/Misc'
import { COURIER_LABEL, COURIER_TONE, dateShort, egp, num, pct, STATUS_LABEL, STATUS_TONE } from '../lib/format'
import type { Courier, CourierStatus } from '../data/types'

const STATUSES: CourierStatus[] = ['available', 'on_route', 'on_break', 'offline']

export function Couriers() {
  const { t, lang, data, toast, dispatchSmart, setCourierStatus, shipments, addCourier, updateCourier, deleteCourier } = useStore()
  const d = useDerived()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [open, setOpen] = useState<Courier | null>(null)
  const [form, setForm] = useState<{ mode: 'add' | 'edit'; courier?: Courier } | null>(null)
  const [del, setDel] = useState<Courier | null>(null)

  const loadOf = (id: string) => shipments.filter((s) => s.courierId === id && !['delivered', 'returned'].includes(s.status)).length

  const rows = useMemo(
    () =>
      d.couriersScoped.filter((c) => {
        const term = q.trim().toLowerCase()
        if (term && !`${c.nameAr} ${c.nameEn} ${c.phone} ${c.zoneAr} ${c.zoneEn}`.toLowerCase().includes(term)) return false
        if (status !== 'all' && c.status !== status) return false
        return true
      }),
    [d.couriersScoped, q, status],
  )

  const counts = {
    available: d.couriersScoped.filter((c) => c.status === 'available').length,
    on_route: d.couriersScoped.filter((c) => c.status === 'on_route').length,
    on_break: d.couriersScoped.filter((c) => c.status === 'on_break').length,
    offline: d.couriersScoped.filter((c) => c.status === 'offline').length,
  }
  const cash = d.couriersScoped.reduce((a, c) => a + c.codInHand, 0)

  const columns: Column<Courier>[] = [
    {
      key: 'name', header: t('co.table.name'), sortValue: (r) => r.nameEn,
      cell: (r) => (
        <span className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-panel3 to-panel2 text-[10px] font-extrabold text-brand-400">
            {(lang === 'ar' ? r.nameAr : r.nameEn).slice(0, 2)}
          </span>
          <span className="flex flex-col">
            <span className="text-[12px] font-bold text-white">{lang === 'ar' ? r.nameAr : r.nameEn}</span>
            <span className="font-mono text-[10px] text-dim">{r.phone}</span>
          </span>
        </span>
      ),
    },
    { key: 'zone', header: t('co.table.zone'), hide: 'md', cell: (r) => <span className="flex items-center gap-1 text-[11.5px] text-muted"><MapPin size={11} className="text-dim" />{lang === 'ar' ? r.zoneAr : r.zoneEn}</span> },
    {
      key: 'status', header: t('co.table.status'),
      cell: (r) => (
        <select
          value={r.status}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => { setCourierStatus(r.id, e.target.value as CourierStatus); toast(t('co.statusChanged')) }}
          className="rounded-lg border border-line bg-panel2 px-1.5 py-1 text-[10.5px] font-bold text-white focus:border-brand/50"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{COURIER_LABEL[s][lang]}</option>
          ))}
        </select>
      ),
    },
    {
      key: 'load', header: t('co.table.load'), sortValue: (r) => loadOf(r.id),
      cell: (r) => {
        const l = loadOf(r.id)
        return (
          <span className="block w-24">
            <span className="num flex items-center justify-between text-[10px] text-dim"><span>{l}/{r.capacity}</span><span>{pct((l / r.capacity) * 100, 0)}</span></span>
            <Progress value={(l / r.capacity) * 100} tone={l / r.capacity > 0.85 ? 'bad' : l / r.capacity > 0.6 ? 'warn' : 'ok'} className="mt-1" />
          </span>
        )
      },
    },
    { key: 'delivered', header: t('co.table.delivered'), hide: 'lg', sortValue: (r) => r.deliveredToday, cell: (r) => <span className="num text-[11.5px] font-bold text-white">{r.deliveredToday}</span> },
    { key: 'success', header: t('co.table.success'), hide: 'lg', sortValue: (r) => r.successRate, cell: (r) => <Badge tone={r.successRate > 90 ? 'ok' : r.successRate > 80 ? 'warn' : 'bad'} dot={false}>{pct(r.successRate, 0)}</Badge> },
    { key: 'cod', header: t('co.table.cod'), hide: 'sm', sortValue: (r) => r.codInHand, cell: (r) => <span className="num text-[11.5px] font-semibold text-white/90">{egp(r.codInHand, lang)}</span> },
    { key: 'rating', header: t('co.rating'), hide: 'lg', cell: (r) => <span className="flex items-center gap-1 text-[11.5px] font-bold text-warn"><Star size={11} fill="currentColor" />{r.rating}</span> },
  ]

  const courierShipments = open ? shipments.filter((s) => s.courierId === open.id) : []

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t('co.available'), value: num(counts.available), tone: 'text-ok' },
          { label: t('co.on_route'), value: num(counts.on_route), tone: 'text-info' },
          { label: t('co.on_break'), value: num(counts.on_break), tone: 'text-warn' },
          { label: t('fi.kpi.cash'), value: egp(cash, lang), tone: 'text-brand-400' },
        ].map((k) => (
          <div key={k.label} className="card px-3.5 py-3">
            <p className="text-[10.5px] font-semibold text-dim">{k.label}</p>
            <p className={`num mt-1 text-[19px] font-extrabold ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <SectionCard
        title={t('co.title')}
        sub={t('co.sub')}
        action={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setForm({ mode: 'add' })}>
              <Plus size={13} /> {lang === 'ar' ? 'إضافة مندوب' : 'Add courier'}
            </Button>
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                const res = dispatchSmart()
                toast(res.n > 0 ? t('co.distributeDone', { n: res.n, c: res.c }) : t('co.distributeNone'), res.n > 0 ? 'ok' : 'warn')
              }}
            >
              <Zap size={13} /> {t('co.distribute')}
            </Button>
          </div>
        }
        bodyClass="p-0"
      >
        <div className="flex flex-col gap-2 border-b border-line p-3 sm:flex-row sm:items-center">
          <SearchInput value={q} onChange={setQ} placeholder={t('co.search')} className="flex-1" />
          <Tabs
            tabs={[{ id: 'all', label: t('app.all'), count: d.couriersScoped.length }, ...STATUSES.map((s) => ({ id: s, label: COURIER_LABEL[s][lang], count: counts[s] }))]}
            active={status}
            onChange={setStatus}
          />
        </div>
        <DataTable
          rows={rows}
          columns={columns}
          rowKey={(r) => r.id}
          onRowClick={setOpen}
          pageSize={9}
          emptyTitle={t('app.empty')}
          emptyHint={t('app.emptyHint')}
          initialSort={{ key: 'load', dir: 'desc' }}
        />
      </SectionCard>

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open ? (lang === 'ar' ? open.nameAr : open.nameEn) : ''}
        sub={open ? `${open.phone} · ${lang === 'ar' ? open.zoneAr : open.zoneEn}` : ''}
        footer={
          open ? (
            <div className="flex flex-wrap items-center gap-2">
              {STATUSES.map((s) => (
                <Button key={s} size="sm" variant={open.status === s ? 'primary' : 'outline'} onClick={() => { setCourierStatus(open.id, s); toast(t('co.statusChanged')) }}>
                  {COURIER_LABEL[s][lang]}
                </Button>
              ))}
              <span className="mx-1 h-5 w-px bg-line" />
              <Button size="sm" variant="outline" onClick={() => setForm({ mode: 'edit', courier: open })}>
                <Pencil size={12} /> {lang === 'ar' ? 'تعديل' : 'Edit'}
              </Button>
              <Button size="sm" variant="danger" onClick={() => setDel(open)}>
                <Trash2 size={12} /> {lang === 'ar' ? 'حذف' : 'Delete'}
              </Button>
            </div>
          ) : undefined
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-panel2 p-3">
                <p className="text-[10px] text-dim">{t('co.active')}</p>
                <p className="num mt-1 text-[18px] font-extrabold text-brand-400">{loadOf(open.id)}</p>
              </div>
              <div className="rounded-xl border border-line bg-panel2 p-3">
                <p className="text-[10px] text-dim">{t('co.cod')}</p>
                <p className="num mt-1 text-[18px] font-extrabold text-white">{egp(open.codInHand, lang)}</p>
              </div>
            </div>
            <div className="rounded-xl border border-line bg-panel2 px-3">
              <StatRow label={t('co.table.status')} value={<Badge tone={COURIER_TONE[open.status]}>{COURIER_LABEL[open.status][lang]}</Badge>} />
              <StatRow label={t('co.vehicle')} value={lang === 'ar' ? open.vehicleAr : open.vehicleEn} />
              <StatRow label={t('co.deliveredToday')} value={num(open.deliveredToday)} />
              <StatRow label={t('co.successRate')} value={pct(open.successRate)} />
              <StatRow label={t('co.rating')} value={`${open.rating} / 5`} />
              <StatRow label={t('me.since')} value={dateShort(open.joinedAt, lang)} />
            </div>
            <div>
              <p className="mb-2 text-[11.5px] font-bold text-white">{t('co.todayShipments')} ({courierShipments.length})</p>
              <div className="space-y-1.5">
                {courierShipments.slice(0, 8).map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-panel2 px-3 py-2">
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] font-bold text-white">{s.awb}</span>
                      <span className="block truncate text-[10px] text-dim">{lang === 'ar' ? s.areaAr : s.areaEn} · {lang === 'ar' ? s.customerAr : s.customerEn}</span>
                    </span>
                    <Badge tone={STATUS_TONE[s.status]} dot={false}>{STATUS_LABEL[s.status][lang]}</Badge>
                  </div>
                ))}
                {courierShipments.length === 0 && <p className="py-6 text-center text-[11.5px] text-dim">{t('app.empty')}</p>}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <FormModal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.mode === 'edit' ? (lang === 'ar' ? 'تعديل بيانات المندوب' : 'Edit courier') : (lang === 'ar' ? 'إضافة مندوب جديد' : 'Add courier')}
        sub={lang === 'ar' ? 'البيانات بتتحفظ فورًا وتظهر في كل الشاشات' : 'Saved instantly and visible everywhere'}
        lang={lang}
        submitLabel={lang === 'ar' ? 'حفظ' : 'Save'}
        initial={form?.courier ? {
          nameAr: form.courier.nameAr, nameEn: form.courier.nameEn, phone: form.courier.phone,
          branchId: form.courier.branchId, zoneAr: form.courier.zoneAr, capacity: String(form.courier.capacity),
          status: form.courier.status, vehicleAr: form.courier.vehicleAr,
        } : { branchId: data.branches[0].id, capacity: '20', status: 'available' }}
        fields={[
          { key: 'nameAr', label: lang === 'ar' ? 'الاسم بالعربي' : 'Name (Arabic)', required: true, placeholder: 'محمد أحمد' },
          { key: 'nameEn', label: lang === 'ar' ? 'الاسم بالإنجليزي' : 'Name (English)', placeholder: 'Mohamed Ahmed' },
          { key: 'phone', label: lang === 'ar' ? 'الموبايل' : 'Phone', type: 'tel', required: true, placeholder: '+201000000000' },
          { key: 'branchId', label: lang === 'ar' ? 'الفرع' : 'Hub', type: 'select', options: data.branches.map((b) => ({ value: b.id, label: lang === 'ar' ? b.nameAr : b.nameEn })) },
          { key: 'zoneAr', label: lang === 'ar' ? 'منطقة العمل' : 'Zone', required: true, placeholder: lang === 'ar' ? 'مدينة نصر' : 'Nasr City' },
          { key: 'capacity', label: lang === 'ar' ? 'السعة اليومية' : 'Daily capacity', type: 'number', required: true, min: 1 },
          { key: 'status', label: lang === 'ar' ? 'الحالة' : 'Status', type: 'select', options: STATUSES.map((s) => ({ value: s, label: COURIER_LABEL[s][lang] })) },
          { key: 'vehicleAr', label: lang === 'ar' ? 'المركبة' : 'Vehicle', placeholder: lang === 'ar' ? 'موتوسيكل' : 'Motorbike' },
        ]}
        onSubmit={(v) => {
          if (form?.mode === 'edit' && form.courier) {
            updateCourier(form.courier.id, {
              nameAr: v.nameAr, nameEn: v.nameEn || v.nameAr, phone: v.phone, branchId: v.branchId,
              zoneAr: v.zoneAr, zoneEn: v.zoneAr, capacity: Number(v.capacity) || 20,
              status: v.status as CourierStatus, vehicleAr: v.vehicleAr || 'موتوسيكل',
            })
            toast(lang === 'ar' ? 'تم تحديث بيانات المندوب' : 'Courier updated')
            setOpen(null)
          } else {
            addCourier({
              nameAr: v.nameAr, nameEn: v.nameEn || v.nameAr, phone: v.phone, branchId: v.branchId,
              zoneAr: v.zoneAr, zoneEn: v.zoneAr, capacity: Number(v.capacity) || 20,
              status: v.status as CourierStatus, vehicleAr: v.vehicleAr || 'موتوسيكل',
            })
            toast(lang === 'ar' ? 'تمت إضافة المندوب' : 'Courier added')
          }
        }}
      />

      <Confirm
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={() => {
          if (!del) return
          deleteCourier(del.id)
          setOpen(null)
          toast(lang === 'ar' ? 'تم حذف المندوب وإرجاع شحناته للتوزيع' : 'Courier deleted, shipments returned to dispatch')
        }}
        title={lang === 'ar' ? 'حذف المندوب' : 'Delete courier'}
        body={lang === 'ar' ? `هيتم حذف ${del?.nameAr ?? ''} وإرجاع كل شحناته المفتوحة إلى قائمة التوزيع.` : `This removes ${del?.nameEn ?? ''} and returns their open shipments to dispatch.`}
        confirmLabel={lang === 'ar' ? 'حذف' : 'Delete'}
        lang={lang}
      />
    </div>
  )
}
