import { DATASET } from '../data/mock'
import type { ActivityEvent, Branch, Courier, Dataset, Merchant, Settlement, Shipment } from '../data/types'

const KEY = 'wasl-pro-db-v1'

export interface StoredDB {
  version: number
  couriers: Courier[]
  merchants: Merchant[]
  shipments: Shipment[]
  settlements: Settlement[]
  activity: ActivityEvent[]
}

const isArr = (v: unknown) => Array.isArray(v)

export function loadDB(): StoredDB {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) throw new Error('empty')
    const parsed = JSON.parse(raw) as StoredDB
    if (!isArr(parsed.couriers) || !isArr(parsed.merchants) || !isArr(parsed.shipments) || !isArr(parsed.settlements)) throw new Error('bad shape')
    return {
      version: 1,
      couriers: parsed.couriers,
      merchants: parsed.merchants,
      shipments: parsed.shipments,
      settlements: parsed.settlements,
      activity: isArr(parsed.activity) ? parsed.activity : DATASET.activity,
    }
  } catch {
    return {
      version: 1,
      couriers: DATASET.couriers,
      merchants: DATASET.merchants,
      shipments: DATASET.shipments,
      settlements: DATASET.settlements,
      activity: DATASET.activity,
    }
  }
}

export function saveDB(db: Omit<StoredDB, 'version'>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, ...db }))
  } catch {
    /* storage full or blocked — keep running in memory */
  }
}

export function clearDB() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* noop */
  }
}

export function exportDB(db: Omit<StoredDB, 'version'>) {
  const payload = { version: 1, exportedAt: new Date().toISOString(), ...db }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `wasl-pro-data-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function parseImport(text: string): StoredDB {
  const parsed = JSON.parse(text)
  if (!isArr(parsed.shipments) || !isArr(parsed.couriers) || !isArr(parsed.merchants) || !isArr(parsed.settlements)) {
    throw new Error('invalid file')
  }
  return {
    version: 1,
    couriers: parsed.couriers,
    merchants: parsed.merchants,
    shipments: parsed.shipments,
    settlements: parsed.settlements,
    activity: isArr(parsed.activity) ? parsed.activity : [],
  }
}

export const BRANCHES: Branch[] = DATASET.branches

export type { Dataset }
