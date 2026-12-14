import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, Pencil, Phone, Plus, Star, Store, Trash2 } from 'lucide-react'
import { useDerived, useStore } from '../store/store'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { SearchInput, Select } from '../components/ui/Inputs'
import { Drawer } from '../components/ui/Overlay'
import { FormModal } from '../components/ui/Form'
import { Confirm } from '../components/ui/Confirm'
import { Progress, StatRow } from '../components/ui/Misc'
import { dateShort, downloadCsv, egp, num, pct, STATUS_LABEL, STATUS_TONE } from '../lib/format'
import type { Merchant } from '../data/types'

export function Merchants() {
  const { t, lang, data, toast, shipments, addMerchant, updateMerchant, deleteMerchant } = useStore()
  const d = useDerived()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [open, setOpen] = useState<Merchant | null>(null)
  const [form, setForm] = useState<{ mode: 'add' | 'edit'; merchant?: Merchant } | null>(null)
  const [del, setDel] = useState<Merchant | null>(null)
  const [params, setParams] = useSearchParams()

  useEffect(() => {
    const id = params.get('focus')
    if (!id) return
    const m = data.merchants.find((x) => x.id === id)
    if (m) setOpen(m)
    const next = new URLSearchParams(params)
    next.delete('focus')
    setParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const stats = (id: string) => {
    const list = shipments.filter((s) => s.merchantId === id)
    const del = list.filter((s) => s.status === 'delivered').length
    const fail = list.filter((s) => s.status === 'failed' || s.status === 'returned').length
    return { count: list.length, rate: del + fail ? (del / (del + fail)) * 100 : 0, cod: list.reduce((a, s) => a + s.cod, 0) }
  }

  const rows = useMemo(
    () =>
      data.merchants.filter((m) => {
        const term = q.trim().toLowerCase()
        if (term && !`${m.nameAr} ${m.nameEn} ${m.contactAr} ${m.contactEn} ${m.categoryAr} ${m.categoryEn}`.toLowerCase().includes(term)) return false
        if (cat !== 'all' && m.categoryEn !== cat) return false
        return true
      }),
    [data.merchants, q, cat],
  )

  const categories = [...new Set(data.merchants.map((m) => m.categoryEn))]

  const exportStatement = (m: Merchant) => {
    const list = shipments.filter((s) => s.merchantId === m.id)
    downloadCsv(`wasl-statement-${m.nameEn.replace(/\s+/g, '-').toLowerCase()}.csv`, [
      ['AWB', 'Date', 'Status', 'COD', 'Fee'],
      ...list.map((s) => [s.awb, s.createdAt.slice(0, 10), STATUS_LABEL[s.status].en, s.cod, s.fee]),
      ['', '', 'Total COD', list.reduce((a, s) => a + s.cod, 0), list.reduce((a, s) => a + s.fee, 0)],
    ])
    toast(t('me.statementDone'))
  }

  const totalDue = data.merchants.reduce((a, m) => a + m.codDue, 0)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t('me.title'), value: num(data.merchants.length) },
          { label: t('me.codDue'), value: egp(totalDue, lang) },
          { label: t('ov.kpi.revenue'), value: egp(d.revenue, lang) },
          { label: t('ov.kpi.deliveryRate'), value: pct(d.deliveryRate) },
        ].map((k) => (
          <div key={k.label} className="card px-3.5 py-3">
            <p className="text-[10.5px] font-semibold text-dim">{k.label}</p>
            <p className="num mt-1 text-[18px] font-extrabold text-white">{k.value}</p>
          </div>
        ))}
      </div>

      <SectionCard
        title={t('me.title')}
        sub={t('me.sub')}
        action={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="primary" onClick={() => setForm({ mode: 'add' })}>
              <Plus size={13} /> {lang === 'ar' ? 'إضافة تاجر' : 'Add merchant'}
            </Button>
            <SearchInput value={q} onChange={setQ} placeholder={t('me.search')} className="hidden w-52 sm:block" />
            <Select value={cat} onChange={setCat} label={t('me.category')}>
              <option value="all">{t('app.all')}</option>
              {categories.map((c) => (
                <option key={c} value={c}>{lang === 'ar' ? data.merchants.find((m) => m.categoryEn === c)?.categoryAr : c}</option>
              ))}
            </Select>
          </div>
        }
        bodyClass="p-3 sm:p-4"
      >
        <div className="mb-3 sm:hidden">
          <SearchInput value={q} onChange={setQ} placeholder={t('me.search')} />
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((m) => {
            const s = stats(m.id)
            return (
              <button
                key={m.id}
                onClick={() => setOpen(m)}
                className="group rounded-2xl border border-line bg-panel2 p-3.5 text-start transition hover:border-brand/40 hover:bg-panel3/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand/25 to-brand/5 text-brand-400"><Store size={16} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-bold text-white">{lang === 'ar' ? m.nameAr : m.nameEn}</p>
                      <p className="truncate text-[10.5px] text-dim">{lang === 'ar' ? m.categoryAr : m.categoryEn}</p>
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-warn"><Star size={11} fill="currentColor" />{m.rating}</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-white/[0.04] px-2 py-1.5">
                    <p className="text-[9.5px] text-dim">{t('me.table.shipments')}</p>
                    <p className="num text-[13px] font-extrabold text-white">{num(s.count)}</p>
                  </div>
                  <div className="rounded-lg bg-white/[0.04] px-2 py-1.5">
                    <p className="text-[9.5px] text-dim">{t('me.codDue')}</p>
                    <p className="num text-[13px] font-extrabold text-brand-400">{egp(m.codDue, lang)}</p>
                  </div>
                </div>
                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-dim"><span>{t('me.deliveryRate')}</span><span className="num">{pct(s.rate, 0)}</span></div>
                  <Progress value={s.rate} tone={s.rate > 85 ? 'ok' : s.rate > 70 ? 'warn' : 'bad'} />
                </div>
              </button>
            )
          })}
        </div>
        {rows.length === 0 && <p className="py-10 text-center text-[12px] text-dim">{t('app.empty')}</p>}
      </SectionCard>

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title={open ? (lang === 'ar' ? open.nameAr : open.nameEn) : ''}
        sub={open ? `${lang === 'ar' ? open.categoryAr : open.categoryEn} · ${lang === 'ar' ? open.contactAr : open.contactEn}` : ''}
        footer={
          open ? (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="primary" onClick={() => exportStatement(open)}><Download size={13} /> {t('me.statement')}</Button>
              <Button size="sm" variant="outline" onClick={() => toast(open.phone)}><Phone size={13} /> {open.phone}</Button>
              <Button size="sm" variant="outline" onClick={() => setForm({ mode: 'edit', merchant: open })}><Pencil size={12} /> {lang === 'ar' ? 'تعديل' : 'Edit'}</Button>
              <Button size="sm" variant="danger" onClick={() => setDel(open)}><Trash2 size={12} /> {lang === 'ar' ? 'حذف' : 'Delete'}</Button>
            </div>
          ) : undefined
        }
      >
        {open && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-panel2 p-3">
                <p className="text-[10px] text-dim">{t('me.codDue')}</p>
                <p className="num mt-1 text-[17px] font-extrabold text-brand-400">{egp(open.codDue, lang)}</p>
              </div>
              <div className="rounded-xl border border-line bg-panel2 p-3">
                <p className="text-[10px] text-dim">{t('me.wallet')}</p>
                <p className="num mt-1 text-[17px] font-extrabold text-white">{egp(open.wallet, lang)}</p>
              </div>
            </div>
            <div className="rounded-xl border border-line bg-panel2 px-3">
              <StatRow label={t('me.cycle')} value={lang === 'ar' ? open.cycleAr : open.cycleEn} />
              <StatRow label={t('me.table.shipments')} value={num(stats(open.id).count)} />
              <StatRow label={t('me.deliveryRate')} value={pct(stats(open.id).rate)} />
              <StatRow label={t('me.totalCod')} value={egp(stats(open.id).cod, lang)} />
              <StatRow label={t('me.since')} value={dateShort(open.joinedAt, lang)} />
              <StatRow label={t('me.rating')} value={`${open.rating} / 5`} />
            </div>
            <div>
              <p className="mb-2 text-[11.5px] font-bold text-white">{t('me.recent')}</p>
              <div className="space-y-1.5">
                {shipments
                  .filter((s) => s.merchantId === open.id)
                  .slice(0, 8)
                  .map((s) => (
                    <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-panel2 px-3 py-2">
                      <span className="min-w-0">
                        <span className="block font-mono text-[11px] font-bold text-white">{s.awb}</span>
                        <span className="block truncate text-[10px] text-dim">{lang === 'ar' ? s.customerAr : s.customerEn} · {dateShort(s.createdAt, lang)}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="num text-[11px] font-bold text-white/90">{egp(s.cod, lang)}</span>
                        <Badge tone={STATUS_TONE[s.status]} dot={false}>{STATUS_LABEL[s.status][lang]}</Badge>
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <FormModal
        open={!!form}
        onClose={() => setForm(null)}
        title={form?.mode === 'edit' ? (lang === 'ar' ? 'تعديل بيانات التاجر' : 'Edit merchant') : (lang === 'ar' ? 'إضافة تاجر جديد' : 'Add merchant')}
        sub={lang === 'ar' ? 'هيظهر فورًا في الشحنات والتسويات' : 'Appears instantly in shipments and settlements'}
        lang={lang}
        submitLabel={lang === 'ar' ? 'حفظ' : 'Save'}
        initial={form?.merchant ? {
          nameAr: form.merchant.nameAr, nameEn: form.merchant.nameEn, contactAr: form.merchant.contactAr,
          phone: form.merchant.phone, branchId: form.merchant.branchId, categoryAr: form.merchant.categoryAr,
          cycleAr: form.merchant.cycleAr, codDue: String(form.merchant.codDue), wallet: String(form.merchant.wallet),
        } : { branchId: data.branches[0].id, cycleAr: 'أسبوعي', codDue: '0', wallet: '0' }}
        fields={[
          { key: 'nameAr', label: lang === 'ar' ? 'اسم المتجر' : 'Store name', required: true, placeholder: lang === 'ar' ? 'متجر النور' : 'Nour Store' },
          { key: 'nameEn', label: lang === 'ar' ? 'الاسم بالإنجليزي' : 'Name (English)', placeholder: 'Nour Store' },
          { key: 'contactAr', label: lang === 'ar' ? 'مسؤول الحساب' : 'Account manager', required: true, placeholder: lang === 'ar' ? 'أحمد سامي' : 'Ahmed Samy' },
          { key: 'phone', label: lang === 'ar' ? 'الموبايل' : 'Phone', type: 'tel', required: true, placeholder: '+201200000000' },
          { key: 'branchId', label: lang === 'ar' ? 'الفرع' : 'Hub', type: 'select', options: data.branches.map((b) => ({ value: b.id, label: lang === 'ar' ? b.nameAr : b.nameEn })) },
          { key: 'categoryAr', label: lang === 'ar' ? 'النشاط' : 'Category', required: true, placeholder: lang === 'ar' ? 'أزياء' : 'Fashion' },
          { key: 'cycleAr', label: lang === 'ar' ? 'دورة التسوية' : 'Settlement cycle', type: 'select', options: [{ value: 'أسبوعي', label: lang === 'ar' ? 'أسبوعي' : 'Weekly' }, { value: 'كل ١٥ يوم', label: lang === 'ar' ? 'كل ١٥ يوم' : 'Bi-weekly' }, { value: 'شهري', label: lang === 'ar' ? 'شهري' : 'Monthly' }] },
          { key: 'codDue', label: lang === 'ar' ? 'مستحقات COD' : 'COD due', type: 'number', min: 0 },
          { key: 'wallet', label: lang === 'ar' ? 'رصيد المحفظة' : 'Wallet balance', type: 'number', min: 0 },
        ]}
        onSubmit={(v) => {
          if (form?.mode === 'edit' && form.merchant) {
            updateMerchant(form.merchant.id, {
              nameAr: v.nameAr, nameEn: v.nameEn || v.nameAr, contactAr: v.contactAr, contactEn: v.contactAr,
              phone: v.phone, branchId: v.branchId, categoryAr: v.categoryAr, categoryEn: v.categoryAr,
              cycleAr: v.cycleAr, cycleEn: v.cycleAr === 'شهري' ? 'Monthly' : v.cycleAr === 'كل ١٥ يوم' ? 'Bi-weekly' : 'Weekly',
              codDue: Number(v.codDue) || 0, wallet: Number(v.wallet) || 0,
            })
            toast(lang === 'ar' ? 'تم تحديث بيانات التاجر' : 'Merchant updated')
            setOpen(null)
          } else {
            addMerchant({
              nameAr: v.nameAr, nameEn: v.nameEn || v.nameAr, contactAr: v.contactAr, contactEn: v.contactAr,
              phone: v.phone, branchId: v.branchId, categoryAr: v.categoryAr, categoryEn: v.categoryAr,
              cycleAr: v.cycleAr, cycleEn: v.cycleAr === 'شهري' ? 'Monthly' : v.cycleAr === 'كل ١٥ يوم' ? 'Bi-weekly' : 'Weekly',
              codDue: Number(v.codDue) || 0, wallet: Number(v.wallet) || 0,
            })
            toast(lang === 'ar' ? 'تمت إضافة التاجر' : 'Merchant added')
          }
        }}
      />

      <Confirm
        open={!!del}
        onClose={() => setDel(null)}
        onConfirm={() => {
          if (!del) return
          deleteMerchant(del.id)
          setOpen(null)
          toast(lang === 'ar' ? 'تم حذف التاجر وشحناته' : 'Merchant and their shipments deleted')
        }}
        title={lang === 'ar' ? 'حذف التاجر' : 'Delete merchant'}
        body={lang === 'ar' ? `هيتم حذف ${del?.nameAr ?? ''} وكل شحناته وتسوياته. الإجراء مش قابل للتراجع.` : `This deletes ${del?.nameEn ?? ''} with all shipments and settlements. This cannot be undone.`}
        confirmLabel={lang === 'ar' ? 'حذف' : 'Delete'}
        lang={lang}
      />
    </div>
  )
}
