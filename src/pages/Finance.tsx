import { useMemo, useState } from 'react'
import { Banknote, CheckCheck, CreditCard, Landmark, Plus, Trash2, Wallet } from 'lucide-react'
import { useDerived, useStore } from '../store/store'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { DataTable, type Column } from '../components/ui/DataTable'
import { Tabs } from '../components/ui/Misc'
import { FormModal } from '../components/ui/Form'
import { Confirm } from '../components/ui/Confirm'
import { SETTLE_TONE, dateShort, egp, num } from '../lib/format'
import type { Settlement, SettlementStatus } from '../data/types'

const STATUS_KEY: Record<SettlementStatus, any> = { pending: 'fi.statusPending', approved: 'fi.statusApproved', paid: 'fi.statusPaid' }

export function Finance() {
  const { t, lang, data, toast, approveSettlement, paySettlement, approveAllPending, shipments, addSettlement, deleteSettlement } = useStore()
  const d = useDerived()
  const [tab, setTab] = useState('merchants')
  const [newOpen, setNewOpen] = useState(false)
  const [del, setDel] = useState<Settlement | null>(null)

  const merchantSettlements = data.settlements.filter((s) => s.party === 'merchant')
  const courierSettlements = data.settlements.filter((s) => s.party === 'courier')
  const pending = data.settlements.filter((s) => s.status === 'pending')
  const paidTotal = data.settlements.filter((s) => s.status === 'paid').reduce((a, s) => a + s.net, 0)
  const dueTotal = data.settlements.filter((s) => s.status !== 'paid').reduce((a, s) => a + s.net, 0)
  const cash = data.couriers.reduce((a, c) => a + c.codInHand, 0)

  const partyName = (s: Settlement) =>
    s.party === 'merchant'
      ? (() => {
          const m = data.merchants.find((x) => x.id === s.partyId)
          return m ? (lang === 'ar' ? m.nameAr : m.nameEn) : ''
        })()
      : (() => {
          const c = data.couriers.find((x) => x.id === s.partyId)
          return c ? (lang === 'ar' ? c.nameAr : c.nameEn) : ''
        })()

  const columns: Column<Settlement>[] = [
    { key: 'party', header: t('fi.table.party'), cell: (s) => <span className="text-[12px] font-bold text-white">{partyName(s)}</span> },
    { key: 'period', header: t('fi.table.period'), hide: 'md', cell: (s) => <span className="text-[11px] text-muted">{lang === 'ar' ? s.periodAr : s.periodEn}</span> },
    { key: 'gross', header: t('fi.table.gross'), hide: 'lg', sortValue: (s) => s.gross, cell: (s) => <span className="num text-[11.5px] text-white/80">{egp(s.gross, lang)}</span> },
    { key: 'fees', header: t('fi.table.fees'), hide: 'lg', cell: (s) => <span className="num text-[11.5px] text-dim">{egp(s.fees, lang)}</span> },
    { key: 'net', header: t('fi.table.net'), sortValue: (s) => s.net, cell: (s) => <span className="num text-[12px] font-extrabold text-brand-400">{egp(s.net, lang)}</span> },
    { key: 'status', header: t('fi.table.status'), cell: (s) => <Badge tone={SETTLE_TONE[s.status]}>{t(STATUS_KEY[s.status])}</Badge> },
    { key: 'due', header: t('fi.table.due'), hide: 'sm', cell: (s) => <span className="text-[11px] text-muted">{dateShort(s.dueDate, lang)}</span> },
    {
      key: 'action', header: t('fi.table.action'),
      cell: (s) => (
        <span className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
          {s.status === 'pending' && (
            <Button size="sm" variant="outline" onClick={() => { approveSettlement(s.id); toast(t('fi.approved')) }}>{t('fi.approve')}</Button>
          )}
          {s.status === 'approved' && (
            <Button size="sm" variant="primary" onClick={() => { paySettlement(s.id); toast(t('fi.paid')) }}>{t('fi.pay')}</Button>
          )}
          {s.status === 'paid' && <span className="flex items-center gap-1 text-[10.5px] font-bold text-ok"><CheckCheck size={12} />{t('fi.statusPaid')}</span>}
          <button onClick={() => setDel(s)} className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-panel2 text-dim hover:border-bad/50 hover:text-bad" aria-label="delete">
            <Trash2 size={12} />
          </button>
        </span>
      ),
    },
  ]

  const codRows = useMemo(
    () =>
      data.merchants.map((m) => {
        const list = shipments.filter((s) => s.merchantId === m.id)
        const collected = list.filter((s) => s.status === 'delivered').reduce((a, s) => a + s.cod, 0)
        const open = list.filter((s) => !['delivered', 'returned'].includes(s.status)).reduce((a, s) => a + s.cod, 0)
        const branch = data.branches.find((b) => b.id === m.branchId)
        return { id: m.id, name: lang === 'ar' ? m.nameAr : m.nameEn, branch: branch ? (lang === 'ar' ? branch.nameAr : branch.nameEn) : '', count: list.length, collected, open }
      }),
    [data.merchants, data.branches, shipments, lang],
  )

  const codColumns: Column<(typeof codRows)[number]>[] = [
    { key: 'name', header: t('fi.table.merchant'), cell: (r) => <span className="text-[12px] font-bold text-white">{r.name}</span> },
    { key: 'branch', header: t('fi.table.branch'), hide: 'md', cell: (r) => <span className="text-[11px] text-muted">{r.branch}</span> },
    { key: 'count', header: t('fi.table.shipments'), hide: 'lg', sortValue: (r) => r.count, cell: (r) => <span className="num text-[11.5px]">{num(r.count)}</span> },
    { key: 'collected', header: t('fi.table.collected'), sortValue: (r) => r.collected, cell: (r) => <span className="num text-[11.5px] font-bold text-ok">{egp(r.collected, lang)}</span> },
    { key: 'open', header: t('fi.kpi.pending'), sortValue: (r) => r.open, cell: (r) => <span className="num text-[11.5px] font-bold text-warn">{egp(r.open, lang)}</span> },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t('fi.kpi.due'), value: egp(dueTotal, lang), icon: <Landmark size={15} />, tone: 'text-white' },
          { label: t('fi.kpi.pending'), value: num(pending.length), icon: <Wallet size={15} />, tone: 'text-warn' },
          { label: t('fi.kpi.paid'), value: egp(paidTotal, lang), icon: <CreditCard size={15} />, tone: 'text-ok' },
          { label: t('fi.kpi.cash'), value: egp(cash, lang), icon: <Banknote size={15} />, tone: 'text-brand-400' },
        ].map((k) => (
          <div key={k.label} className="card px-3.5 py-3">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-semibold text-dim">{k.label}</p>
              <span className="text-dim">{k.icon}</span>
            </div>
            <p className={`num mt-1 text-[17px] font-extrabold ${k.tone}`}>{k.value}</p>
          </div>
        ))}
      </div>

      <SectionCard
        title={t('fi.title')}
        sub={t('fi.netNote')}
        action={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setNewOpen(true)}>
              <Plus size={13} /> {lang === 'ar' ? 'تسوية جديدة' : 'New settlement'}
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={pending.length === 0}
              onClick={() => {
                const n = approveAllPending()
                toast(t('fi.bulkApproved', { n }))
              }}
            >
              <CheckCheck size={13} /> {t('fi.bulkApprove')}
            </Button>
          </div>
        }
        bodyClass="p-0"
      >
        <div className="border-b border-line p-3">
          <Tabs
            tabs={[
              { id: 'merchants', label: t('fi.tab.merchants'), count: merchantSettlements.length },
              { id: 'couriers', label: t('fi.tab.couriers'), count: courierSettlements.length },
              { id: 'cod', label: t('fi.tab.cod') },
              { id: 'history', label: t('fi.tab.history'), count: data.settlements.length },
            ]}
            active={tab}
            onChange={setTab}
          />
        </div>

        {tab === 'merchants' && (
          <DataTable rows={merchantSettlements} columns={columns} rowKey={(s) => s.id} pageSize={8} emptyTitle={t('fi.noPending')} initialSort={{ key: 'net', dir: 'desc' }} />
        )}
        {tab === 'couriers' && (
          <DataTable rows={courierSettlements} columns={columns} rowKey={(s) => s.id} pageSize={8} emptyTitle={t('fi.noPending')} initialSort={{ key: 'net', dir: 'desc' }} />
        )}
        {tab === 'cod' && <DataTable rows={codRows} columns={codColumns} rowKey={(r) => r.id} pageSize={8} emptyTitle={t('app.empty')} initialSort={{ key: 'collected', dir: 'desc' }} />}
        {tab === 'history' && (
          <DataTable rows={data.settlements} columns={columns} rowKey={(s) => s.id} pageSize={10} emptyTitle={t('app.empty')} initialSort={{ key: 'net', dir: 'desc' }} />
        )}
      </SectionCard>

      <FormModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title={lang === 'ar' ? 'تسوية جديدة' : 'New settlement'}
        sub={lang === 'ar' ? 'العمولة بتتحسب تلقائيًا ٦٪ لو سبتها فاضية' : 'Commission defaults to 6% if left empty'}
        lang={lang}
        submitLabel={lang === 'ar' ? 'حفظ' : 'Save'}
        initial={{ partyRef: `merchant:${data.merchants[0]?.id ?? ''}`, gross: '10000', fees: '', status: 'pending', method: 'bank' }}
        fields={[
          {
            key: 'partyRef', label: lang === 'ar' ? 'الطرف' : 'Party', type: 'select',
            options: [
              ...data.merchants.map((m) => ({ value: `merchant:${m.id}`, label: `${lang === 'ar' ? 'تاجر' : 'Merchant'} — ${lang === 'ar' ? m.nameAr : m.nameEn}` })),
              ...data.couriers.map((c) => ({ value: `courier:${c.id}`, label: `${lang === 'ar' ? 'مندوب' : 'Courier'} — ${lang === 'ar' ? c.nameAr : c.nameEn}` })),
            ],
          },
          { key: 'gross', label: lang === 'ar' ? 'الإجمالي (ج.م)' : 'Gross (EGP)', type: 'number', required: true, min: 0 },
          { key: 'fees', label: lang === 'ar' ? 'العمولة (اختياري)' : 'Fees (optional)', type: 'number', min: 0 },
          { key: 'dueDate', label: lang === 'ar' ? 'تاريخ الاستحقاق' : 'Due date', type: 'date' },
          { key: 'status', label: t('fi.table.status'), type: 'select', options: [
            { value: 'pending', label: t('fi.statusPending') },
            { value: 'approved', label: t('fi.statusApproved') },
            { value: 'paid', label: t('fi.statusPaid') },
          ]},
          { key: 'method', label: t('fi.table.method'), type: 'select', options: [
            { value: 'bank', label: lang === 'ar' ? 'تحويل بنكي' : 'Bank transfer' },
            { value: 'instapay', label: 'InstaPay' },
            { value: 'wallet', label: lang === 'ar' ? 'محفظة إلكترونية' : 'Mobile wallet' },
          ]},
        ]}
        onSubmit={(v) => {
          const [party, partyId] = v.partyRef.split(':')
          const gross = Number(v.gross) || 0
          addSettlement({
            party: party as 'merchant' | 'courier',
            partyId,
            gross,
            fees: v.fees ? Number(v.fees) : Math.round(gross * 0.06),
            status: v.status as SettlementStatus,
            dueDate: v.dueDate ? new Date(v.dueDate).toISOString() : new Date().toISOString(),
            methodAr: v.method === 'bank' ? 'تحويل بنكي' : v.method === 'instapay' ? 'InstaPay' : 'محفظة إلكترونية',
            methodEn: v.method === 'bank' ? 'Bank transfer' : v.method === 'instapay' ? 'InstaPay' : 'Mobile wallet',
            periodAr: 'الفترة الحالية',
            periodEn: 'Current period',
          })
          toast(lang === 'ar' ? 'تم إنشاء التسوية' : 'Settlement created')
        }}
      />

      <Confirm
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={() => { if (del) { deleteSettlement(del.id); toast(lang === 'ar' ? 'تم حذف التسوية' : 'Settlement deleted') } }}
        title={lang === 'ar' ? 'حذف التسوية' : 'Delete settlement'}
        body={lang === 'ar' ? `هيتم حذف تسوية ${del ? partyName(del) : ''} بقيمة ${del ? egp(del.net, lang) : ''}.` : `This removes the settlement for ${del ? partyName(del) : ''} worth ${del ? egp(del.net, lang) : ''}.`}
        confirmLabel={lang === 'ar' ? 'حذف' : 'Delete'}
        lang={lang}
      />
    </div>
  )
}
