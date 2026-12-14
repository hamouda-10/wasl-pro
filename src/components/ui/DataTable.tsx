import React, { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Inbox } from 'lucide-react'

export interface Column<T> {
  key: string
  header: React.ReactNode
  cell: (row: T) => React.ReactNode
  className?: string
  sortValue?: (row: T) => string | number
  hide?: 'sm' | 'md' | 'lg'
}

const HIDE: Record<string, string> = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' }

export function DataTable<T>({
  rows, columns, rowKey, onRowClick, pageSize = 8, emptyTitle, emptyHint, selectable, selected = [], onSelect, footer, initialSort,
}: {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  onRowClick?: (row: T) => void
  pageSize?: number
  emptyTitle: string
  emptyHint?: string
  selectable?: boolean
  selected?: string[]
  onSelect?: (ids: string[]) => void
  footer?: React.ReactNode
  initialSort?: { key: string; dir: 'asc' | 'desc' }
}) {
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(initialSort ?? null)
  const [page, setPage] = useState(0)

  const sorted = useMemo(() => {
    if (!sort) return rows
    const col = columns.find((c) => c.key === sort.key)
    if (!col?.sortValue) return rows
    const arr = [...rows].sort((a, b) => {
      const va = col.sortValue!(a)
      const vb = col.sortValue!(b)
      if (typeof va === 'number' && typeof vb === 'number') return va - vb
      return String(va).localeCompare(String(vb), 'ar')
    })
    return sort.dir === 'asc' ? arr : arr.reverse()
  }, [rows, sort, columns])

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, pages - 1)
  const slice = sorted.slice(safePage * pageSize, safePage * pageSize + pageSize)
  const allIds = slice.map(rowKey)
  const allSelected = selectable && allIds.length > 0 && allIds.every((id) => selected.includes(id))

  const toggleSort = (key: string) => {
    setSort((prev) => (prev?.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }))
  }

  return (
    <div>
      <div className="scroll-x">
        <table className="w-full min-w-full border-collapse text-start">
          <thead>
            <tr className="border-b border-line text-[11px] uppercase tracking-wide text-dim">
              {selectable && (
                <th className="w-9 px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={!!allSelected}
                    onChange={(e) => {
                      if (!onSelect) return
                      const set = new Set(selected)
                      if (e.target.checked) allIds.forEach((id) => set.add(id))
                      else allIds.forEach((id) => set.delete(id))
                      onSelect([...set])
                    }}
                    className="h-3.5 w-3.5 accent-[#FF6B00]"
                  />
                </th>
              )}
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={`px-3 py-2.5 text-start font-bold ${HIDE[c.hide ?? ''] ?? ''} ${c.sortValue ? 'cursor-pointer select-none hover:text-white' : ''} ${c.className ?? ''}`}
                  onClick={() => c.sortValue && toggleSort(c.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {c.header}
                    {sort?.key === c.key && (sort.dir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.map((row) => {
              const id = rowKey(row)
              return (
                <tr
                  key={id}
                  onClick={() => onRowClick?.(row)}
                  className={`border-b border-line/60 text-[12.5px] transition-colors last:border-0 ${onRowClick ? 'cursor-pointer hover:bg-white/[0.035]' : ''}`}
                >
                  {selectable && (
                    <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.includes(id)}
                        onChange={(e) => {
                          if (!onSelect) return
                          onSelect(e.target.checked ? [...selected, id] : selected.filter((x) => x !== id))
                        }}
                        className="h-3.5 w-3.5 accent-[#FF6B00]"
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.key} className={`px-3 py-2.5 align-middle text-white/90 ${HIDE[c.hide ?? ''] ?? ''} ${c.className ?? ''}`}>
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {sorted.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <span className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-panel2 text-dim">
            <Inbox size={18} />
          </span>
          <p className="text-[13px] font-bold text-white">{emptyTitle}</p>
          {emptyHint && <p className="max-w-xs text-[11.5px] text-dim">{emptyHint}</p>}
        </div>
      )}

      {footer}
      {sorted.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3 py-2.5 text-[11.5px] text-muted">
          <span className="num">
            {safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, sorted.length)} / {sorted.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(Math.max(0, safePage - 1))}
              disabled={safePage === 0}
              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-panel2 text-muted disabled:opacity-30 hover:text-white"
              aria-label="prev"
            >
              <ChevronRight size={14} className="rtl:hidden" />
              <ChevronLeft size={14} className="hidden rtl:block" />
            </button>
            {Array.from({ length: pages }).slice(0, 5).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`h-7 min-w-7 rounded-lg border px-1.5 text-[11.5px] font-bold ${i === safePage ? 'border-brand/50 bg-brand/15 text-brand-400' : 'border-line bg-panel2 text-muted hover:text-white'}`}
              >
                {i + 1}
              </button>
            ))}
            {pages > 5 && <span className="px-1 text-dim">…</span>}
            <button
              onClick={() => setPage(Math.min(pages - 1, safePage + 1))}
              disabled={safePage >= pages - 1}
              className="grid h-7 w-7 place-items-center rounded-lg border border-line bg-panel2 text-muted disabled:opacity-30 hover:text-white"
              aria-label="next"
            >
              <ChevronLeft size={14} className="rtl:hidden" />
              <ChevronRight size={14} className="hidden rtl:block" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
