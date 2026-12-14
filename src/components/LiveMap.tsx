import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Courier, Shipment } from '../data/types'

const HUB: Record<string, [number, number]> = {
  'br-cai': [30.0626, 31.3218],
  'br-giz': [30.0131, 31.2089],
  'br-alx': [31.2001, 29.9187],
  'br-tnt': [30.7865, 31.0004],
  'br-mns': [31.0409, 31.3785],
  'br-asy': [27.1809, 31.1837],
}

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function jitter(seed: string, scale = 0.05): [number, number] {
  const h = hash(seed)
  return [((h % 1000) / 1000 - 0.5) * scale, (((h >> 10) % 1000) / 1000 - 0.5) * scale]
}

export function courierPoint(c: Courier): [number, number] {
  const base = HUB[c.branchId] ?? HUB['br-cai']
  const [dy, dx] = jitter(c.id, 0.08)
  return [base[0] + dy, base[1] + dx]
}

export function shipmentPoint(s: Shipment): [number, number] {
  const base = HUB[s.branchId] ?? HUB['br-cai']
  const [dy, dx] = jitter(s.id, 0.09)
  return [base[0] + dy * 1.6, base[1] + dx * 1.6]
}

const courierIcon = (status: string) =>
  L.divIcon({
    className: 'wasl-pin',
    html: `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:9px;background:${
      status === 'available' ? '#2FBF71' : status === 'on_route' ? '#FF6B00' : status === 'on_break' ? '#F5B83D' : '#6B7484'
    };box-shadow:0 0 0 4px rgba(255,107,0,0.14), 0 6px 18px -6px rgba(0,0,0,0.9);border:2px solid rgba(8,9,10,0.9)">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M3 16V8h11v8H3zm11-5h3l3 3v2h-6v-5z" fill="#0B0B0C"/><circle cx="7" cy="18" r="1.6" fill="#0B0B0C"/><circle cx="17" cy="18" r="1.6" fill="#0B0B0C"/></svg>
    </span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  })

const hubIcon = L.divIcon({
  className: 'wasl-hub',
  html: `<span style="display:block;width:14px;height:14px;border-radius:4px;background:#4A9EFF;border:2px solid #08090A;box-shadow:0 0 0 6px rgba(74,158,255,0.16)"></span>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
})

export function LiveMap({
  couriers, shipments, height = 340, showRoutes = true, activeCourierId,
}: { couriers: Courier[]; shipments: Shipment[]; height?: number; showRoutes?: boolean; activeCourierId?: string | null }) {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!el.current || map.current) return
    const m = L.map(el.current, { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView([30.0444, 31.2357], 10)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© OpenStreetMap',
    }).addTo(m)
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    setTimeout(() => m.invalidateSize(), 250)
    return () => {
      m.remove()
      map.current = null
    }
  }, [])

  useEffect(() => {
    const m = map.current
    const g = layer.current
    if (!m || !g) return
    g.clearLayers()

    Object.entries(HUB).forEach(([id, p]) => {
      L.marker(p, { icon: hubIcon }).bindTooltip(id.replace('br-', '').toUpperCase(), { direction: 'top' }).addTo(g)
    })

    if (showRoutes) {
      shipments.slice(0, 7).forEach((s) => {
        const from = HUB[s.branchId] ?? HUB['br-cai']
        const to = shipmentPoint(s)
        L.polyline([from, to], { color: '#FF6B00', weight: 1.6, opacity: 0.45, dashArray: '5 6' }).addTo(g)
        L.circleMarker(to, { radius: 3.5, color: '#FF8A33', fillColor: '#FF6B00', fillOpacity: 0.9, weight: 0 }).addTo(g)
      })
    }

    couriers.forEach((c) => {
      const p = courierPoint(c)
      const marker = L.marker(p, { icon: courierIcon(c.status) }).addTo(g)
      marker.bindPopup(
        `<div style="font-family:Cairo,sans-serif;direction:rtl;min-width:140px">
           <div style="font-weight:800;font-size:12px">${c.nameAr}</div>
           <div style="font-size:11px;color:#666;margin-top:2px">${c.zoneAr} · ${c.status === 'on_route' ? 'في الطريق' : c.status === 'available' ? 'متاح' : c.status === 'on_break' ? 'استراحة' : 'أوفلاين'}</div>
           <div style="font-size:11px;margin-top:4px">COD: <b>${c.codInHand.toLocaleString('en-US')} ج.م</b></div>
         </div>`,
      )
      if (c.id === activeCourierId) marker.openPopup()
    })
  }, [couriers, shipments, showRoutes, activeCourierId])

  return <div ref={el} style={{ height }} className="w-full overflow-hidden rounded-xl border border-line [&_.leaflet-container]:bg-[#0d1117]" />
}
