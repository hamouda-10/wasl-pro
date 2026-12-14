import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { Toasts } from '../ui/Misc'
import { useStore } from '../../store/store'

export function AppShell() {
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const { toasts } = useStore()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch(true)
      }
      if (e.key === 'Escape') setSearch(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="flex min-h-screen bg-ink">
      <aside className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <Sidebar />
      </aside>

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMenu(false)} />
          <div className="drawer-in relative z-10 h-full w-[248px]">
            <Sidebar onClose={() => setMenu(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMenu(true)} onSearch={() => setSearch(true)} />
        <main className="min-w-0 flex-1 px-3 py-4 sm:px-5 sm:py-5">
          <Outlet />
        </main>
        <footer className="border-t border-line px-4 py-3 text-[10.5px] text-dim">
          WASL PRO · Enterprise logistics platform · demo data
        </footer>
      </div>

      <CommandPalette open={search} onClose={() => setSearch(false)} />
      <Toasts toasts={toasts} />
    </div>
  )
}
