import { AlertTriangle } from 'lucide-react'
import { Modal } from './Overlay'
import { Button } from './Button'

export function Confirm({
  open, onClose, onConfirm, title, body, confirmLabel, lang = 'ar', danger = true,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  body: string
  confirmLabel: string
  lang?: 'ar' | 'en'
  danger?: boolean
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={onClose}>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
          <Button size="sm" variant={danger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose() }}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="flex items-start gap-2.5 rounded-xl border border-bad/25 bg-bad/5 p-3">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-bad" />
        <p className="text-[12px] leading-relaxed text-white/85">{body}</p>
      </div>
    </Modal>
  )
}
