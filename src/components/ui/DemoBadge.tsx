import { FlaskConical } from 'lucide-react'
import { useStore } from '../../store/store'

export function DemoBadge({ className = '' }: { className?: string }) {
  const { lang } = useStore()
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-warn/40 bg-warn/10 px-2 py-1 text-[10px] font-bold text-warn ${className}`}>
      <FlaskConical size={11} />
      {lang === 'ar' ? 'بيانات تجريبية' : 'Demo data'}
    </span>
  )
}
