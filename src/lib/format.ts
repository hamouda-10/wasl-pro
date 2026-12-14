import type { Lang, ShipmentStatus, CourierStatus, SettlementStatus } from '../data/types'

const AR_LOCALE = 'ar-EG-u-nu-latn'

export function num(n: number, lang: Lang = 'ar'): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'en-US' : 'en-US', { maximumFractionDigits: 0 }).format(n)
}

export function egp(n: number, lang: Lang = 'ar'): string {
  const v = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(n))
  return lang === 'ar' ? `${v} ج.م` : `EGP ${v}`
}

export function compact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return String(n)
}

export function pct(n: number, digits = 1): string {
  return `${n.toFixed(digits)}%`
}

export function dateShort(isoStr: string, lang: Lang = 'ar'): string {
  const d = new Date(isoStr)
  return new Intl.DateTimeFormat(lang === 'ar' ? AR_LOCALE : 'en-GB', { day: '2-digit', month: 'short' }).format(d)
}

export function dateFull(isoStr: string, lang: Lang = 'ar'): string {
  const d = new Date(isoStr)
  return new Intl.DateTimeFormat(lang === 'ar' ? AR_LOCALE : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d)
}

export function timeShort(isoStr: string, lang: Lang = 'ar'): string {
  const d = new Date(isoStr)
  return new Intl.DateTimeFormat(lang === 'ar' ? AR_LOCALE : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: true }).format(d)
}

export function dateTime(isoStr: string, lang: Lang = 'ar'): string {
  return `${dateShort(isoStr, lang)} · ${timeShort(isoStr, lang)}`
}

export function timeAgo(isoStr: string, lang: Lang = 'ar', now = Date.now()): string {
  const diff = Math.max(0, now - new Date(isoStr).getTime())
  const m = Math.floor(diff / 60000)
  if (m < 1) return lang === 'ar' ? 'الآن' : 'now'
  if (m < 60) return lang === 'ar' ? `من ${m} دقيقة` : `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return lang === 'ar' ? `من ${h} ساعة` : `${h}h ago`
  const d = Math.floor(h / 24)
  return lang === 'ar' ? `من ${d} يوم` : `${d}d ago`
}

export const STATUS_TONE: Record<ShipmentStatus, 'info' | 'warn' | 'ok' | 'bad' | 'muted' | 'brand'> = {
  new: 'brand',
  assigned: 'info',
  picked_up: 'info',
  in_transit: 'info',
  out_for_delivery: 'warn',
  delivered: 'ok',
  failed: 'bad',
  postponed: 'warn',
  returned: 'muted',
}

export const STATUS_LABEL: Record<ShipmentStatus, { ar: string; en: string }> = {
  new: { ar: 'جديدة', en: 'New' },
  assigned: { ar: 'مُسندة', en: 'Assigned' },
  picked_up: { ar: 'تم الاستلام', en: 'Picked up' },
  in_transit: { ar: 'في الطريق', en: 'In transit' },
  out_for_delivery: { ar: 'خرج للتوصيل', en: 'Out for delivery' },
  delivered: { ar: 'تم التسليم', en: 'Delivered' },
  failed: { ar: 'فشل التسليم', en: 'Failed' },
  postponed: { ar: 'مؤجلة', en: 'Postponed' },
  returned: { ar: 'مرتجعة', en: 'Returned' },
}

export const COURIER_TONE: Record<CourierStatus, 'ok' | 'info' | 'warn' | 'muted'> = {
  available: 'ok',
  on_route: 'info',
  on_break: 'warn',
  offline: 'muted',
}

export const COURIER_LABEL: Record<CourierStatus, { ar: string; en: string }> = {
  available: { ar: 'متاح', en: 'Available' },
  on_route: { ar: 'في الطريق', en: 'On route' },
  on_break: { ar: 'استراحة', en: 'On break' },
  offline: { ar: 'أوفلاين', en: 'Offline' },
}

export const SETTLE_TONE: Record<SettlementStatus, 'warn' | 'info' | 'ok'> = {
  pending: 'warn',
  approved: 'info',
  paid: 'ok',
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\r\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
