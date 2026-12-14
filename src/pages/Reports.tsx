import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download } from 'lucide-react'
import { useDerived, useStore } from '../store/store'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { DateInput } from '../components/ui/Inputs'
import { CHART, TooltipBox, axisProps } from '../components/charts/ChartKit'
import { downloadCsv, egp, num, pct, STATUS_LABEL } from '../lib/format'

export function Reports() {
  const { t, lang, data, toast, shipments, now } = useStore()
  const d = useDerived()
  const [from, setFrom] = useState(new Date(now - 13 * 86400000).toISOString().slice(0, 10))
  const [to, setTo] = useState(new Date(now).toISOString().slice(0, 10))

  const scoped = useMemo(() => d.scoped.filter((s) => s.createdAt.slice(0, 10) >= from && s.createdAt.slice(0, 10) <= to), [d.scoped, from, to])

  const daily = useMemo(() => {
    const out: { day: string; revenue: number; cost: number; shipments: number }[] = []
    const start = new Date(from).getTime()
    const end = new Date(to).getTime()
    for (let ts = start; ts <= end; ts += 86400000) {
      const key = new Date(ts).toISOString().slice(0, 10)
      const label = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: '2-digit', month: 'short' }).format(new Date(ts))
      const list = scoped.filter((s) => s.createdAt.slice(0, 10) === key)
      const revenue = list.reduce((a, s) => a + s.fee, 0)
      out.push({ day: label, revenue, cost: Math.round(revenue * 0.58), shipments: list.length })
    }
    return out
  }, [scoped, from, to, lang])

  const byBranch = useMemo(
    () =>
      data.branches.map((b) => {
        const list = scoped.filter((s) => s.branchId === b.id)
        const del = list.filter((s) => s.status === 'delivered').length
        const fail = list.filter((s) => s.status === 'failed' || s.status === 'returned').length
        return { name: lang === 'ar' ? b.nameAr.replace('فرع ', '') : b.nameEn, rate: del + fail ? Math.round((del / (del + fail)) * 100) : 0, volume: list.length }
      }),
    [data.branches, scoped, lang],
  )

  const topCouriers = useMemo(() => {
    return data.couriers
      .map((c) => ({ name: lang === 'ar' ? c.nameAr : c.nameEn, delivered: c.deliveredToday, rate: c.successRate }))
      .sort((a, b) => b.delivered - a.delivered)
      .slice(0, 8)
  }, [data.couriers, lang])

  const reasons = useMemo(() => {
    const failed = scoped.filter((s) => s.status === 'failed' || s.status === 'returned')
    const keys = ['re.reason.unreachable', 're.reason.wrongAddress', 're.reason.refused', 're.reason.postponed'] as const
    const colors = [CHART.bad, CHART.warn, CHART.brand, CHART.info]
    return keys.map((k, i) => ({ name: t(k), value: failed.filter((_, idx) => idx % 4 === i).length, color: colors[i] }))
  }, [scoped, t])

  const totals = useMemo(() => {
    const revenue = scoped.reduce((a, s) => a + s.fee, 0)
    const cod = scoped.reduce((a, s) => a + s.cod, 0)
    return { count: scoped.length, revenue, cod, avg: scoped.length ? cod / scoped.length : 0 }
  }, [scoped])

  const topMerchants = useMemo(
    () =>
      data.merchants
        .map((m) => {
          const list = scoped.filter((s) => s.merchantId === m.id)
          return { id: m.id, name: lang === 'ar' ? m.nameAr : m.nameEn, count: list.length, cod: list.reduce((a, s) => a + s.cod, 0), fee: list.reduce((a, s) => a + s.fee, 0) }
        })
        .sort((a, b) => b.cod - a.cod)
        .slice(0, 6),
    [data.merchants, scoped, lang],
  )

  const exportReport = () => {
    downloadCsv(`wasl-report-${from}_${to}.csv`, [
      ['Date', 'Shipments', 'Revenue EGP', 'Cost EGP'],
      ...daily.map((x) => [x.day, x.shipments, x.revenue, x.cost]),
      ['', '', '', ''],
      ['Total shipments', totals.count, 'Total revenue', totals.revenue],
      ['Total COD', totals.cod, 'Avg ticket', Math.round(totals.avg)],
    ])
    toast(t('re.exportDone'))
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-dim">{t('re.period')}</span>
          <DateInput value={from} onChange={setFrom} label={t('re.from')} />
          <span className="text-[11px] text-dim">→</span>
          <DateInput value={to} onChange={setTo} label={t('re.to')} />
        </div>
        <Button size="sm" variant="primary" onClick={exportReport}><Download size={13} /> {t('app.exportCsv')}</Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t('re.totalShipments'), value: num(totals.count) },
          { label: t('re.totalCod'), value: egp(totals.cod, lang) },
          { label: t('re.totalRevenue'), value: egp(totals.revenue, lang) },
          { label: t('re.avgTicket'), value: egp(totals.avg, lang) },
        ].map((k) => (
          <div key={k.label} className="card px-3.5 py-3">
            <p className="text-[10.5px] font-semibold text-dim">{k.label}</p>
            <p className="num mt-1 text-[17px] font-extrabold text-white">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <SectionCard className="xl:col-span-2" title={t('re.chart.revenue')} sub={t('re.chart.revenueSub')} bodyClass="p-2 pb-1 sm:p-3"
          action={
            <div className="flex items-center gap-3 text-[10.5px]">
              <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-brand" />{t('re.totalRevenue')}</span>
              <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-full bg-info" />{t('app.cost')}</span>
            </div>
          }
        >
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={daily} margin={{ top: 10, right: 8, left: -14, bottom: 0 }}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="day" {...axisProps} minTickGap={18} />
                <YAxis {...axisProps} width={44} tickFormatter={(v: number) => `${Math.round(v / 1000)}k`} />
                <Tooltip content={<TooltipBox formatter={(v: number) => egp(v, lang)} />} cursor={{ stroke: 'rgba(255,255,255,0.12)' }} />
                <Bar dataKey="revenue" name={t('re.totalRevenue')} fill={CHART.brand} radius={[4, 4, 0, 0]} maxBarSize={18} />
                <Line type="monotone" dataKey="cost" name={t('app.cost')} stroke={CHART.info} strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title={t('re.chart.reasons')} sub={`${num(scoped.filter((s) => s.status === 'failed' || s.status === 'returned').length)} ${t('sh.status')}`} bodyClass="p-2 sm:p-3">
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={reasons} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="80%" paddingAngle={3} stroke="none">
                  {reasons.map((r) => (
                    <Cell key={r.name} fill={r.color} />
                  ))}
                </Pie>
                <Tooltip content={<TooltipBox />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1.5">
            {reasons.map((r) => (
              <span key={r.name} className="flex items-center gap-1.5 text-[10px] text-dim">
                <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
                <span className="truncate">{r.name}</span>
                <span className="num ms-auto text-muted">{r.value}</span>
              </span>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard title={t('re.chart.success')} sub={t('ov.chart.branchesSub')} bodyClass="p-2 pb-0 sm:p-3">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byBranch} layout="vertical" margin={{ top: 6, right: 16, left: 6, bottom: 0 }}>
                <CartesianGrid stroke={CHART.grid} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} {...axisProps} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" {...axisProps} width={72} tick={{ fill: CHART.axis, fontSize: 10.5 }} />
                <Tooltip content={<TooltipBox formatter={(v: number) => `${v}%`} />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="rate" name={t('ov.kpi.deliveryRate')} fill={CHART.ok} radius={[0, 5, 5, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title={t('re.chart.couriers')} sub={t('co.deliveredToday')} bodyClass="p-2 pb-0 sm:p-3">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCouriers} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="name" {...axisProps} interval={0} tick={{ fill: CHART.axis, fontSize: 9 }} />
                <YAxis {...axisProps} width={34} />
                <Tooltip content={<TooltipBox />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="delivered" name={t('co.deliveredToday')} fill={CHART.brand} radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard title={t('re.topMerchants')} sub={t('re.summary')} bodyClass="p-0">
        <div className="scroll-x">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-line text-[10.5px] uppercase text-dim">
                <th className="px-3 py-2 text-start">{t('re.table.rank')}</th>
                <th className="px-3 py-2 text-start">{t('me.table.name')}</th>
                <th className="px-3 py-2 text-start">{t('me.table.shipments')}</th>
                <th className="px-3 py-2 text-start">{t('re.totalCod')}</th>
                <th className="px-3 py-2 text-start">{t('re.totalRevenue')}</th>
                <th className="px-3 py-2 text-start">{t('re.table.share')}</th>
              </tr>
            </thead>
            <tbody>
              {topMerchants.map((m, i) => {
                const total = topMerchants.reduce((a, x) => a + x.cod, 0) || 1
                return (
                  <tr key={m.id} className="border-b border-line/60 last:border-0">
                    <td className="px-3 py-2"><span className="num grid h-6 w-6 place-items-center rounded-lg bg-white/5 text-[10px] font-bold text-brand-400">{i + 1}</span></td>
                    <td className="px-3 py-2 font-bold text-white">{m.name}</td>
                    <td className="num px-3 py-2 text-muted">{num(m.count)}</td>
                    <td className="num px-3 py-2 font-semibold text-white/90">{egp(m.cod, lang)}</td>
                    <td className="num px-3 py-2 text-muted">{egp(m.fee, lang)}</td>
                    <td className="px-3 py-2">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/8">
                          <span className="block h-full rounded-full bg-brand" style={{ width: `${(m.cod / total) * 100}%` }} />
                        </span>
                        <span className="num text-[10.5px] text-dim">{pct((m.cod / total) * 100, 0)}</span>
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}
