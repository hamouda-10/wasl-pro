import { useState } from 'react'
import { CheckCircle2, Copy, MapPin, Package, Phone, Printer, RotateCcw, Trash2, Truck, UserRound } from 'lucide-react'
import { useStore } from '../store/store'
import { Badge } from './ui/Badge'
import { Button } from './ui/Button'
import { Drawer, Modal } from './ui/Overlay'
import { Progress, StatRow } from './ui/Misc'
import { Confirm } from './ui/Confirm'
import { COURIER_LABEL, COURIER_TONE, dateTime, egp, num, STATUS_LABEL, STATUS_TONE, timeAgo } from '../lib/format'
import type { Shipment } from '../data/types'

export function ShipmentDrawer({ shipment, onClose }: { shipment: Shipment | null; onClose: () => void }) {
  const { t, lang, data, updateShipment, assignShipments, toast, now, deleteShipment } = useStore()
  const [reassign, setReassign] = useState(false)
  const [picked, setPicked] = useState<string>('')
  const [confirmDel, setConfirmDel] = useState(false)

  if (!shipment) return null
  const merchant = data.merchants.find((m) => m.id === shipment.merchantId)
  const courier = data.couriers.find((c) => c.id === shipment.courierId)
  const branch = data.branches.find((b) => b.id === shipment.branchId)
  const load: Record<string, number> = {}
  data.couriers.forEach((c) => (load[c.id] = 0))
  const pool = data.couriers.filter((c) => c.branchId === shipment.branchId && c.status !== 'offline')
  const suggested = pool.slice().sort((a, b) => a.capacity - b.capacity)[0]

  const copyAwb = async () => {
    try {
      await navigator.clipboard.writeText(shipment.awb)
      toast(t('app.copied'))
    } catch {
      toast(shipment.awb)
    }
  }

  return (
    <>
      <Drawer
        open={!!shipment}
        onClose={onClose}
        title={<span className="font-mono text-[14px]">{shipment.awb}</span>}
        sub={`${lang === 'ar' ? merchant?.nameAr : merchant?.nameEn} · ${lang === 'ar' ? branch?.nameAr : branch?.nameEn}`}
        footer={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={shipment.status === 'delivered'}
              onClick={() => {
                updateShipment(shipment.id, { status: 'delivered', pod: true, attempts: shipment.attempts + (shipment.status === 'delivered' ? 0 : 1) }, { ar: 'تم تأكيد التسليم وتحصيل المبلغ', en: 'Delivery confirmed and cash collected' })
                toast(t('sh.detail.delivered'))
              }}
            >
              <CheckCircle2 size={14} /> {t('sh.detail.deliver')}
            </Button>
            <Button size="sm" onClick={() => { setPicked(suggested?.id ?? ''); setReassign(true) }}>
              <Truck size={14} /> {t('sh.detail.reassign')}
            </Button>
            <Button size="sm" onClick={() => { updateShipment(shipment.id, { status: 'returned' }, { ar: 'تم تسجيل الشحنة كمرتجع', en: 'Shipment marked as returned' }); toast(t('sh.detail.returned')) }}>
              <RotateCcw size={14} /> {t('sh.detail.return')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => toast(t('sh.bulk.printed', { n: 1 }))}>
              <Printer size={14} /> {t('sh.detail.label')}
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmDel(true)}>
              <Trash2 size={14} /> {lang === 'ar' ? 'حذف' : 'Delete'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={STATUS_TONE[shipment.status]}>{STATUS_LABEL[shipment.status][lang]}</Badge>
            <Badge tone="muted" dot={false}>{shipment.payment === 'cod' ? 'COD' : 'Prepaid'}</Badge>
            <button onClick={copyAwb} className="inline-flex items-center gap-1 rounded-lg border border-line bg-panel2 px-2 py-1 text-[10.5px] text-muted hover:text-white">
              <Copy size={11} /> {t('app.copy')}
            </button>
            <span className="text-[10.5px] text-dim">{timeAgo(shipment.createdAt, lang, now)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-line bg-panel2 p-3">
              <p className="text-[10px] font-semibold text-dim">{t('sh.detail.codAmount')}</p>
              <p className="num mt-1 text-[18px] font-extrabold text-brand-400">{egp(shipment.cod, lang)}</p>
            </div>
            <div className="rounded-xl border border-line bg-panel2 p-3">
              <p className="text-[10px] font-semibold text-dim">{t('sh.detail.fee')}</p>
              <p className="num mt-1 text-[18px] font-extrabold text-white">{egp(shipment.fee, lang)}</p>
            </div>
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold text-white"><UserRound size={13} className="text-brand-400" />{t('sh.detail.receiver')}</p>
            <div className="rounded-xl border border-line bg-panel2 px-3">
              <StatRow label={lang === 'ar' ? 'الاسم' : 'Name'} value={lang === 'ar' ? shipment.customerAr : shipment.customerEn} />
              <StatRow label={lang === 'ar' ? 'الموبايل' : 'Phone'} value={<span className="flex items-center gap-1.5 font-mono text-[12px]"><Phone size={11} className="text-dim" />{shipment.phone}</span>} />
              <StatRow label={lang === 'ar' ? 'العنوان' : 'Address'} value={<span className="max-w-[220px] text-end text-[11.5px] font-semibold">{lang === 'ar' ? shipment.addressAr : shipment.addressEn}</span>} />
              <StatRow label={lang === 'ar' ? 'المنطقة' : 'Area'} value={<span className="flex items-center gap-1"><MapPin size={11} className="text-dim" />{lang === 'ar' ? shipment.areaAr : shipment.areaEn}</span>} />
            </div>
          </div>

          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold text-white"><Package size={13} className="text-brand-400" />{t('sh.detail.info')}</p>
            <div className="rounded-xl border border-line bg-panel2 px-3">
              <StatRow label={t('sh.detail.weight')} value={`${shipment.weightKg} kg`} />
              <StatRow label={t('sh.detail.pieces')} value={num(shipment.pieces)} />
              <StatRow label={t('sh.detail.attempts')} value={num(shipment.attempts)} />
              <StatRow label={t('sh.detail.pod')} value={<Badge tone={shipment.pod ? 'ok' : 'muted'} dot={false}>{shipment.pod ? t('sh.detail.podYes') : t('sh.detail.podNo')}</Badge>} />
              <StatRow
                label={t('sh.table.courier')}
                value={
                  courier ? (
                    <span className="flex items-center gap-1.5">
                      <span className="text-[11.5px]">{lang === 'ar' ? courier.nameAr : courier.nameEn}</span>
                      <Badge tone={COURIER_TONE[courier.status]} dot={false}>{COURIER_LABEL[courier.status][lang]}</Badge>
                    </span>
                  ) : (
                    <span className="text-[11.5px] text-dim">{t('sh.detail.noCourier')}</span>
                  )
                }
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11.5px] font-bold text-white">{t('sh.detail.items')}</p>
            <div className="overflow-hidden rounded-xl border border-line bg-panel2">
              {shipment.items.map((it, i) => (
                <div key={i} className="flex items-center justify-between gap-2 border-b border-line/60 px-3 py-2 text-[11.5px] last:border-0">
                  <span className="truncate text-white/90">{lang === 'ar' ? it.nameAr : it.nameEn}</span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="num text-dim">×{it.qty}</span>
                    <span className="num font-bold text-white">{egp(it.price * it.qty, lang)}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11.5px] font-bold text-white">{t('sh.detail.timeline')}</p>
            <ol className="relative space-y-3 ps-4">
              <span className="absolute inset-y-1 start-[5px] w-px bg-line" />
              {shipment.timeline
                .slice()
                .reverse()
                .map((e, i) => (
                  <li key={i} className="relative">
                    <span className={`absolute -start-4 top-1 h-2.5 w-2.5 rounded-full border-2 border-coal ${i === 0 ? 'bg-brand' : 'bg-panel3'}`} />
                    <p className="text-[11.5px] font-semibold text-white/90">{lang === 'ar' ? e.noteAr : e.noteEn}</p>
                    <p className="mt-0.5 text-[10px] text-dim">{dateTime(e.at, lang)} · {lang === 'ar' ? e.byAr : e.byEn}</p>
                  </li>
                ))}
            </ol>
          </div>
        </div>
      </Drawer>

      <Confirm
        open={confirmDel}
        onClose={() => setConfirmDel(false)}
        onConfirm={() => {
          deleteShipment(shipment.id)
          toast(lang === 'ar' ? 'تم حذف الشحنة' : 'Shipment deleted')
          onClose()
        }}
        title={lang === 'ar' ? 'حذف الشحنة' : 'Delete shipment'}
        body={lang === 'ar' ? `هيتم حذف ${shipment.awb} نهائيًا من النظام.` : `${shipment.awb} will be permanently removed.`}
        confirmLabel={lang === 'ar' ? 'حذف' : 'Delete'}
        lang={lang}
      />

      <Modal
        open={reassign}
        onClose={() => setReassign(false)}
        title={t('sh.assignTitle')}
        sub={t('sh.assignSub')}
        footer={
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setReassign(false)}>{t('app.cancel')}</Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!picked}
              onClick={() => {
                assignShipments([shipment.id], picked)
                setReassign(false)
                toast(t('sh.assignDone'))
              }}
            >
              {t('sh.assignDo')}
            </Button>
          </div>
        }
      >
        <div className="space-y-2">
          {pool.map((c) => (
            <button
              key={c.id}
              onClick={() => setPicked(c.id)}
              className={`flex w-full items-center gap-3 rounded-xl border p-3 text-start transition ${picked === c.id ? 'border-brand/60 bg-brand/10' : 'border-line bg-panel2 hover:border-brand/30'}`}
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/5 text-[11px] font-bold text-brand-400">
                {(lang === 'ar' ? c.nameAr : c.nameEn).slice(0, 2)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[12px] font-bold text-white">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                  {c.id === suggested?.id && <Badge tone="brand" dot={false}>{t('sh.assignSuggested')}</Badge>}
                </span>
                <span className="mt-0.5 block text-[10.5px] text-dim">
                  {lang === 'ar' ? c.zoneAr : c.zoneEn} · {COURIER_LABEL[c.status][lang]} · {c.deliveredToday} {t('co.deliveredToday')}
                </span>
                <Progress value={(c.deliveredToday / c.capacity) * 100} tone="brand" className="mt-1.5" />
              </span>
            </button>
          ))}
        </div>
      </Modal>
    </>
  )
}
