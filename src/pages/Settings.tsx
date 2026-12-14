import { useRef, useState } from 'react'
import { Database, Download, LogOut, RefreshCw, ShieldCheck, Upload } from 'lucide-react'
import { useStore } from '../store/store'
import { Button } from '../components/ui/Button'
import { SectionCard } from '../components/ui/Card'
import { StatRow } from '../components/ui/Misc'
import { Confirm } from '../components/ui/Confirm'
import { logout } from '../lib/auth'

export function Settings() {
  const { t, lang, data, shipments, exportData, importData, resetData, toast } = useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const counts = {
    shipments: shipments.length,
    couriers: data.couriers.length,
    merchants: data.merchants.length,
    settlements: data.settlements.length,
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [t('nav.shipments'), counts.shipments],
          [t('nav.couriers'), counts.couriers],
          [t('nav.merchants'), counts.merchants],
          [lang === 'ar' ? 'التسويات' : 'Settlements', counts.settlements],
        ].map(([l, v]) => (
          <div key={l as string} className="card px-3.5 py-3">
            <p className="text-[10.5px] font-semibold text-dim">{l}</p>
            <p className="num mt-1 text-[19px] font-extrabold text-white">{v}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard title={lang === 'ar' ? 'بيانات النظام' : 'System data'} sub={lang === 'ar' ? 'كل تعديل بيتحفظ تلقائيًا على جهازك' : 'Every change is saved automatically on this device'} bodyClass="p-4">
          <div className="rounded-xl border border-line bg-panel2 px-3">
            <StatRow label={lang === 'ar' ? 'التخزين' : 'Storage'} value={<span className="flex items-center gap-1.5 text-[11.5px]"><Database size={12} className="text-ok" /> localStorage</span>} />
            <StatRow label={lang === 'ar' ? 'آخر حفظ' : 'Last save'} value={lang === 'ar' ? 'تلقائي' : 'Automatic'} />
            <StatRow label={lang === 'ar' ? 'نوع البيانات' : 'Data type'} value={<span className="flex items-center gap-1 text-warn">{lang === 'ar' ? 'تجريبية (seed)' : 'Demo (seed)'}</span>} />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Button size="sm" variant="outline" onClick={() => { exportData(); toast(lang === 'ar' ? 'تم تصدير البيانات' : 'Data exported') }}>
              <Download size={13} /> {lang === 'ar' ? 'تصدير JSON' : 'Export JSON'}
            </Button>
            <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload size={13} /> {lang === 'ar' ? 'استيراد JSON' : 'Import JSON'}
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmReset(true)}>
              <RefreshCw size={13} /> {lang === 'ar' ? 'إعادة تعيين' : 'Reset'}
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (!f) return
              const r = new FileReader()
              r.onload = () => {
                const ok = importData(String(r.result))
                toast(ok ? (lang === 'ar' ? 'تم استيراد البيانات' : 'Data imported') : lang === 'ar' ? 'ملف غير صالح' : 'Invalid file', ok ? 'ok' : 'bad')
              }
              r.readAsText(f)
              e.target.value = ''
            }}
          />
        </SectionCard>

        <SectionCard title={lang === 'ar' ? 'الحساب والصلاحيات' : 'Account & access'} sub={lang === 'ar' ? 'RBAC — سوبر أدمن' : 'RBAC — super admin'} bodyClass="p-4">
          <div className="rounded-xl border border-line bg-panel2 px-3">
            <StatRow label={lang === 'ar' ? 'الدور' : 'Role'} value={t('app.role')} />
            <StatRow label={lang === 'ar' ? 'مصادقة المستخدمين' : 'User auth'} value={lang === 'ar' ? 'غير متصلة (ديمو)' : 'Not wired (demo)'} />
            <StatRow label={lang === 'ar' ? 'الصلاحيات' : 'Permissions'} value={lang === 'ar' ? 'كل الفروع + المالية' : 'All hubs + finance'} />
            <StatRow label={lang === 'ar' ? 'الجلسة' : 'Session'} value={<span className="flex items-center gap-1 text-ok"><ShieldCheck size={12} /> {lang === 'ar' ? 'نشطة' : 'Active'}</span>} />
          </div>
          <Button
            size="sm"
            variant="outline"
            className="mt-3 w-full"
            onClick={() => {
              logout()
              window.location.hash = '#/login'
              window.location.reload()
            }}
          >
            <LogOut size={13} /> {lang === 'ar' ? 'تسجيل الخروج' : 'Sign out'}
          </Button>
          <p className="mt-3 text-[10.5px] leading-relaxed text-dim">
            {lang === 'ar'
              ? 'نسخة ديمو للبورتفوليو: البيانات تجريبية (seed) وبتتحفظ على جهازك فقط. مفيش باك إند ولا مزامنة بين الأجهزة، وتسجيل الدخول مش مصادقة حقيقية.'
              : 'Portfolio demo build: seed data, stored on this device only. No backend, no cross-device sync, and the sign-in is not real authentication.'}
          </p>
        </SectionCard>
      </div>

      <Confirm
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => { resetData(); toast(lang === 'ar' ? 'تمت إعادة التعيين للبيانات التجريبية' : 'Reset to demo data') }}
        title={lang === 'ar' ? 'إعادة تعيين البيانات' : 'Reset data'}
        body={lang === 'ar' ? 'هيتم مسح كل التعديلات اللي عملتها وترجع البيانات التجريبية الأصلية. الإجراء ده مش ممكن التراجع عنه.' : 'All your changes will be removed and the original demo data restored. This cannot be undone.'}
        confirmLabel={lang === 'ar' ? 'إعادة تعيين' : 'Reset'}
        lang={lang}
      />
    </div>
  )
}
