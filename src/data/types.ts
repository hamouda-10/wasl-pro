export type Lang = 'ar' | 'en'

export type ShipmentStatus =
  | 'new'
  | 'assigned'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed'
  | 'postponed'
  | 'returned'

export type CourierStatus = 'available' | 'on_route' | 'on_break' | 'offline'

export type SettlementStatus = 'pending' | 'approved' | 'paid'

export interface Branch {
  id: string
  nameAr: string
  nameEn: string
  governorateAr: string
  governorateEn: string
  managerAr: string
  managerEn: string
  capacity: number
}

export interface Courier {
  id: string
  nameAr: string
  nameEn: string
  phone: string
  branchId: string
  zoneAr: string
  zoneEn: string
  status: CourierStatus
  capacity: number
  deliveredToday: number
  successRate: number
  codInHand: number
  rating: number
  vehicleAr: string
  vehicleEn: string
  joinedAt: string
}

export interface Merchant {
  id: string
  nameAr: string
  nameEn: string
  contactAr: string
  contactEn: string
  phone: string
  branchId: string
  categoryAr: string
  categoryEn: string
  rating: number
  cycleAr: string
  cycleEn: string
  joinedAt: string
  codDue: number
  wallet: number
}

export interface TimelineEntry {
  at: string
  code: ShipmentStatus | 'note'
  noteAr: string
  noteEn: string
  byAr: string
  byEn: string
}

export interface Shipment {
  id: string
  awb: string
  merchantId: string
  branchId: string
  courierId: string | null
  customerAr: string
  customerEn: string
  phone: string
  governorateAr: string
  governorateEn: string
  areaAr: string
  areaEn: string
  addressAr: string
  addressEn: string
  status: ShipmentStatus
  payment: 'cod' | 'prepaid'
  cod: number
  fee: number
  weightKg: number
  pieces: number
  createdAt: string
  updatedAt: string
  attempts: number
  pod: boolean
  rating?: number
  review?: string
  items: { nameAr: string; nameEn: string; qty: number; price: number }[]
  timeline: TimelineEntry[]
}

export interface Settlement {
  id: string
  party: 'merchant' | 'courier'
  partyId: string
  periodAr: string
  periodEn: string
  gross: number
  fees: number
  net: number
  status: SettlementStatus
  dueDate: string
  methodAr: string
  methodEn: string
}

export interface ActivityEvent {
  id: string
  at: string
  kind: 'shipment' | 'courier' | 'finance' | 'merchant' | 'system'
  textAr: string
  textEn: string
  actorAr: string
  actorEn: string
}

export interface Dataset {
  branches: Branch[]
  couriers: Courier[]
  merchants: Merchant[]
  shipments: Shipment[]
  settlements: Settlement[]
  activity: ActivityEvent[]
}
