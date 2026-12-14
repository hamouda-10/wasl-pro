import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Area, AreaChart, Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Activity, AlertTriangle, ArrowUpRight, Banknote, BarChart3, CheckCircle2, Package, RefreshCw, Truck, Wallet, Zap } from 'lucide-react'
import { useDerived, useStore } from '../store/store'
import { Kpi, Money } from '../components/ui/Kpi'
import { SectionCard } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Progress } from '../components/ui/Misc'
import { CHART, TooltipBox, axisProps } from '../components/charts/ChartKit'
import { LiveMap } from '../components/LiveMap'
import { egp, num, pct, STATUS_LABEL, timeAgo } from '../lib/format'
import type { ShipmentStatus } from '../data/types'

const STATUS_COLORS: Record<ShipmentStatus, string> = {
  new: '#FF6B00', assigned: '#4A9EFF', picked_up: '#5AB0FF', in_transit: '#7C8BFF',
  out_for_delivery: '#F5B83D', delivered: '#2FBF71', failed: '#EF5350', postponed: '#C88A3D', returned: '#6B7484',
}

export function Overview() {
  const { t, lang, data, activity, now, shipments } = useStore()
  const d = useDerived()
  const nav = useNavigate()
  const [showRoutes, setShowRoutes] = useState(true)

  const trend = useMemo(() => {
    const days: { day: string; created: number; delivered: number }[] = []
    for (let i = 13; i >= 0; i--) {
      const d0 = new Date(now - i * 86400000)
      const key = d0.toISOString().slice(0, 10)
      const label = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short' }).format(d0)
      const created = d.scoped.filter((s) => s.createdAt.slice(0, 10) === key).length
      const delivered = d.scoped.filter((s) => s.timeline.some((e) => e.code === 'delivered' && e.at.slice(0, 10) === key)).length
      days.push({ day: label, created, delivered })
    }
    return days
  }, [d.scoped, lang, now])

  const statusSplit = useMemo(() => {
    const counts: Record<string, number> = {}
    d.scoped.forEach((s) => (counts[s.status] = (counts[s.status] ?? 0) + 1))
    return Object.entries(counts)
      .map(([k, v]) => ({ name: STATUS_LABEL[k as ShipmentStatus][lang], value: v, color: STATUS_COLORS[k as ShipmentStatus] }))
      .sort((a, b) => b.value - a.value)
  }, [d.scoped, lang])

  const branches = useMemo(
    () =>
      data.branches
        .map((b) => {
          const list = shipments.filter((s) => s.branchId === b.id)
          const del = list.filter((s) => s.status === 'delivered').length
          const fail = list.filter((s) => s.status === 'failed' || s.status === 'returned').length
          return {
            id: b.id,
            name: lang === 'ar' ? b.nameAr.replace('فرع ', '') : b.nameEn,
            volume: list.length,
            rate: del + fail ? Math.round((del / (del + fail)) * 100) : 0,
            load: Math.round((list.filter((s) => !['delivered', 'returned'].includes(s.status)).length / b.capacity) * 100),
            capacity: b.capacity,
            manager: lang === 'ar' ? b.managerAr : b.managerEn,
          }
        })
        .sort((a, b) => b.volume - a.volume),
    [data.branches, shipments, lang],
  )

  const topAreas = useMemo(() => {
    const map: Record<string, number> = {}
    d.scoped.forEach((s) => {
      const k = lang === 'ar' ? s.areaAr : s.areaEn
      map[k] = (map[k] ?? 0) + 1
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [d.scoped, lang])

  const spark = trend.map((x) => x.created)
  const maxArea = topAreas[0]?.[1] ?? 1

  return (
    <div className="space-y-4">
      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <Kpi label={t('ov.kpi.today')} value={num(d.todayShipments)} delta={8.4} sub={t('app.vsPrev')} icon={<Package size={16} />} spark={spark.slice(-7)} />
        <Kpi label={t('ov.kpi.deliveryRate')} value={pct(d.deliveryRate)} delta={2.1} tone="ok" icon={<CheckCircle2 size={16} />} />
        <Kpi label={t('ov.kpi.cod')} value={<Money v={d.codCollected} lang={lang} />} delta={12.6} tone="info" icon={<Banknote size={16} />} />
        <Kpi label={t('ov.kpi.delayed')} value={num(d.delayed)} delta={-4.2} tone="warn" icon={<AlertTriangle size={16} />} />
        <Kpi label={t('ov.kpi.couriers')} value={`${num(d.activeCouriers)}/${num(d.couriersScoped.length)}`} sub={t('app.today')} tone="ok" icon={<Truck size={16} />} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* trend */}
        <SectionCard
          className="xl:col-span-2"
          title={t('ov.chart.trend')}
          sub={t('ov.chart.trendSub')}
          action={
            <div className="flex items-center gap-3 text-[10.5px] font-semibold">
              <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-brand" />{t('ov.new')}</span>
              <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-ok" />{t('ov.delivered')}</span>
            </div>
          }
          bodyClass="p-2 pb-1 sm:p-3"
        >
          <div className="h-[248px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART.brand} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={CHART.brand} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gDelivered" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CHART.ok} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={CHART.ok} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" {...axisProps} interval="preserveStartEnd" minTickGap={18} />
                <YAxis {...axisProps} width={38} />
                <Tooltip content={<TooltipBox />} cursor={{ stroke: 'rgba(255,255,255,0.12)' }} />
                <Area type="monotone" dataKey="created" name={t('ov.new')} stroke={CHART.brand} strokeWidth={2.2} fill="url(#gCreated)" />
                <Area type="monotone" dataKey="delivered" name={t('ov.delivered')} stroke={CHART.ok} strokeWidth={2} fill="url(#gDelivered)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        {/* live feed */}
        <SectionCard
          title={<span className="flex items-center gap-2">{t('ov.feed')}<span className="h-1.5 w-1.5 rounded-full bg-ok live-dot" /></span>}
          sub={t('ov.feedSub')}
          bodyClass="p-0"
        >
          <div className="max-h-[268px] overflow-y-auto">
            {activity.slice(0, 9).map((ev) => (
              <div key={ev.id} className="flex gap-2.5 border-b border-line/60 px-4 py-2.5 last:border-0">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/5 text-[10px] font-bold text-brand-400">
                  {ev.kind === 'finance' ? <Wallet size={11} /> : ev.kind === 'courier' ? <Truck size={11} /> : ev.kind === 'merchant' ? <BarChart3 size={11} /> : <Activity size={11} />}
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] leading-snug text-white/90">{lang === 'ar' ? ev.textAr : ev.textEn}</p>
                  <p className="mt-0.5 text-[10px] text-dim">
                    {lang === 'ar' ? ev.actorAr : ev.actorEn} · {timeAgo(ev.at, lang, now)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <SectionCard
          className="xl:col-span-2"
          title={<span className="flex items-center gap-2">{t('map.live')}<span className="h-1.5 w-1.5 rounded-full bg-ok live-dot" /></span>}
          sub={t('map.liveSub')}
          action={
            <Button size="sm" variant={showRoutes ? 'outline' : 'ghost'} onClick={() => setShowRoutes((v) => !v)}>
              {t('map.showRoutes')}
            </Button>
          }
          bodyClass="p-2 sm:p-3"
        >
          <LiveMap couriers={d.couriersScoped} shipments={d.scoped.filter((s) => !['delivered', 'returned'].includes(s.status))} height={330} showRoutes={showRoutes} />
        </SectionCard>
        <SectionCard title={t('map.couriers')} sub={`${num(d.couriersScoped.length)}`} bodyClass="p-0">
          <div className="max-h-[330px] overflow-y-auto">
            {d.couriersScoped.slice(0, 10).map((c) => (
              <div key={c.id} className="flex items-center gap-2 border-b border-line/60 px-4 py-2.5 last:border-0">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/5 text-[9.5px] font-bold text-brand-400">{(lang === 'ar' ? c.nameAr : c.nameEn).slice(0, 2)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11.5px] font-bold text-white">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                  <span className="block truncate text-[10px] text-dim">{lang === 'ar' ? c.zoneAr : c.zoneEn}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <span className={`h-1.5 w-1.5 rounded-full ${c.status === 'available' ? 'bg-ok' : c.status === 'on_route' ? 'bg-brand' : c.status === 'on_break' ? 'bg-warn' : 'bg-muted'}`} />
                  <span className="num text-[9.5px] text-dim">{egp(c.codInHand, lang)}</span>
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title={t('ov.chart.branches')} sub={t('ov.chart.branchesSub')} bodyClass="p-2 pb-0 sm:p-3">
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branches} margin={{ top: 8, right: 8, left: -22, bottom: 0 }} barGap={2}>
                <XAxis dataKey="name" {...axisProps} interval={0} tick={{ fill: CHART.axis, fontSize: 10 }} />
                <YAxis {...axisProps} width={36} />
                <Tooltip content={<TooltipBox />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="volume" name={t('nav.shipments')} radius={[5, 5, 0, 0]} fill={CHART.brand} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title={t('ov.chart.status')} sub={`${num(d.scoped.length)} ${t('nav.shipments')}`} bodyClass="p-2 sm:p-3">
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusSplit} dataKey="value" nameKey="name" innerRadius="56%" outerRadius="82%" paddingAngle={2} stroke="none">
                  {statusSplit.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip content={<TooltipBox />} />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={7}
                  formatter={(v: any) => <span style={{ color: '#939CAB', fontSize: 10.5 }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title={t('ov.chart.areas')} sub={t('ov.hubLoad')} bodyClass="p-4">
          <div className="space-y-3">
            {topAreas.map(([area, count]) => (
              <div key={area}>
                <div className="mb-1 flex items-center justify-between text-[11.5px]">
                  <span className="truncate font-semibold text-white/90">{area}</span>
                  <span className="num text-dim">{count}</span>
                </div>
                <Progress value={(count / maxArea) * 100} tone="brand" />
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-line pt-3">
            {branches.slice(0, 3).map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate text-dim">{b.name}</span>
                <span className="flex items-center gap-1.5">
                  <span className="num text-muted">{pct(b.rate, 0)}</span>
                  <Badge tone={b.rate > 85 ? 'ok' : b.rate > 70 ? 'warn' : 'bad'} dot={false}>{pct(b.rate, 0)}</Badge>
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard title={t('ov.quick')} className="lg:col-span-1" bodyClass="p-3">
          <div className="grid grid-cols-2 gap-2">
            <Button variant="soft" className="h-16 flex-col !items-start !justify-center gap-1 px-3" onClick={() => nav('/app/couriers')}>
              <Zap size={15} className="text-brand-400" />
              <span className="text-[11px] font-bold">{t('ov.quick.dispatch')}</span>
            </Button>
            <Button variant="soft" className="h-16 flex-col !items-start !justify-center gap-1 px-3" onClick={() => nav('/app/finance')}>
              <Wallet size={15} className="text-ok" />
              <span className="text-[11px] font-bold">{t('ov.quick.settle')}</span>
            </Button>
            <Button variant="soft" className="h-16 flex-col !items-start !justify-center gap-1 px-3" onClick={() => nav('/app/reports')}>
              <BarChart3 size={15} className="text-info" />
              <span className="text-[11px] font-bold">{t('ov.quick.report')}</span>
            </Button>
            <Button variant="soft" className="h-16 flex-col !items-start !justify-center gap-1 px-3" onClick={() => nav('/app/couriers')}>
              <Truck size={15} className="text-warn" />
              <span className="text-[11px] font-bold">{t('ov.quick.couriers')}</span>
            </Button>
          </div>
        </SectionCard>

        <SectionCard
          title={t('ov.hubLoad')}
          sub={t('ov.capacity')}
          className="lg:col-span-2"
          bodyClass="p-4"
          action={<Button size="sm" variant="ghost" onClick={() => nav('/app/reports')}>{t('app.viewAll')} <ArrowUpRight size={13} /></Button>}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {branches.map((b) => (
              <div key={b.id} className="rounded-xl border border-line bg-panel2 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[12px] font-bold text-white">{b.name}</p>
                  <Badge tone={b.load > 80 ? 'bad' : b.load > 55 ? 'warn' : 'ok'} dot={false}>{pct(b.load, 0)}</Badge>
                </div>
                <p className="mt-0.5 truncate text-[10.5px] text-dim">{b.manager} · {num(b.volume)} {t('nav.shipments')}</p>
                <Progress value={b.load} tone={b.load > 80 ? 'bad' : b.load > 55 ? 'warn' : 'ok'} className="mt-2" />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
