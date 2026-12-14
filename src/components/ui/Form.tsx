import { useEffect, useState } from 'react'
import { Modal } from './Overlay'
import { Button } from './Button'

export type FieldDef = {
  key: string
  label: string
  type?: 'text' | 'number' | 'select' | 'date' | 'tel'
  options?: { value: string; label: string }[]
  required?: boolean
  placeholder?: string
  hint?: string
  min?: number
  step?: string
}

export function FormModal({
  open, onClose, title, sub, fields, initial, onSubmit, submitLabel, lang = 'ar',
}: {
  open: boolean
  onClose: () => void
  title: string
  sub?: string
  fields: FieldDef[]
  initial?: Record<string, string>
  onSubmit: (values: Record<string, string>) => void
  submitLabel: string
  lang?: 'ar' | 'en'
}) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!open) return
    const base: Record<string, string> = {}
    fields.forEach((f) => {
      base[f.key] = initial?.[f.key] ?? (f.type === 'select' ? f.options?.[0]?.value ?? '' : '')
    })
    setValues(base)
    setTouched(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const errors: Record<string, string> = {}
  fields.forEach((f) => {
    if (!f.required) return
    const v = (values[f.key] ?? '').trim()
    if (!v) errors[f.key] = lang === 'ar' ? 'مطلوب' : 'Required'
    else if (f.type === 'number' && (isNaN(Number(v)) || Number(v) < 0)) errors[f.key] = lang === 'ar' ? 'رقم غير صحيح' : 'Invalid number'
  })
  const valid = Object.keys(errors).length === 0

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      sub={sub}
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] text-dim">{valid ? (lang === 'ar' ? 'جاهز للحفظ' : 'Ready') : lang === 'ar' ? 'كمّل الحقول المطلوبة' : 'Fill required fields'}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={onClose}>{lang === 'ar' ? 'إلغاء' : 'Cancel'}</Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!valid}
              onClick={() => {
                setTouched(true)
                if (!valid) return
                onSubmit(values)
                onClose()
              }}
            >
              {submitLabel}
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1 block text-[10.5px] font-semibold text-dim">
              {f.label} {f.required && <span className="text-bad">*</span>}
            </span>
            {f.type === 'select' ? (
              <select
                value={values[f.key] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                className="h-10 w-full rounded-xl border border-line bg-panel2 px-2 text-[12.5px] font-semibold text-white focus:border-brand/50 focus-ring"
              >
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : (
              <input
                type={f.type ?? 'text'}
                inputMode={f.type === 'number' ? 'decimal' : f.type === 'tel' ? 'tel' : undefined}
                min={f.min}
                step={f.step}
                value={values[f.key] ?? ''}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                onBlur={() => setTouched(true)}
                placeholder={f.placeholder}
                className={`h-10 w-full rounded-xl border bg-panel2 px-3 text-[12.5px] text-white placeholder:text-dim/70 focus-ring ${
                  touched && errors[f.key] ? 'border-bad/60' : 'border-line focus:border-brand/50'
                }`}
              />
            )}
            {touched && errors[f.key] && <span className="mt-1 block text-[10px] text-bad">{errors[f.key]}</span>}
            {f.hint && !errors[f.key] && <span className="mt-1 block text-[10px] text-dim/80">{f.hint}</span>}
          </label>
        ))}
      </div>
    </Modal>
  )
}
