import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Lock, Mail, ShieldCheck } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { DEMO_USER, login } from '../lib/auth'
import { useStore } from '../store/store'

export function Login({ onDone }: { onDone: () => void }) {
  const { lang, setLang } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = () => {
    if (login(email, password)) {
      setError('')
      onDone()
    } else {
      setError(lang === 'ar' ? 'الإيميل أو كلمة السر غلط' : 'Wrong email or password')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none"><path d="M3 17V8.5l4.6 5.2L12 7l4.4 6.7L21 8.5V17" stroke="#0B0B0C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
            <span className="text-[15px] font-extrabold text-white">WASL <span className="text-brand-400">PRO</span></span>
          </Link>
          <button onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')} className="rounded-lg border border-line bg-panel2 px-2.5 py-1.5 text-[11px] font-bold text-muted hover:text-white">
            {lang === 'ar' ? 'EN' : 'عربي'}
          </button>
        </div>

        <div className="card p-5">
          <h1 className="text-[18px] font-extrabold text-white">{lang === 'ar' ? 'تسجيل الدخول' : 'Sign in'}</h1>
          <p className="mt-1 text-[11.5px] text-dim">
            {lang === 'ar' ? 'لوحة الإدارة — سوبر أدمن، بوابة التاجر، شاشة المندوب.' : 'Admin console — super admin, merchant portal, courier app.'}
          </p>

          <div className="mt-4 space-y-3">
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-semibold text-dim">{lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}</span>
              <div className="relative">
                <Mail size={14} className="absolute top-1/2 -translate-y-1/2 text-dim start-3" />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder={DEMO_USER.email}
                  className="h-10 w-full rounded-xl border border-line bg-panel2 ps-9 pe-3 text-[12.5px] text-white placeholder:text-dim/70 focus:border-brand/50"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-1 block text-[10.5px] font-semibold text-dim">{lang === 'ar' ? 'كلمة السر' : 'Password'}</span>
              <div className="relative">
                <Lock size={14} className="absolute top-1/2 -translate-y-1/2 text-dim start-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder="••••••••"
                  className="h-10 w-full rounded-xl border border-line bg-panel2 ps-9 pe-3 text-[12.5px] text-white placeholder:text-dim/70 focus:border-brand/50"
                />
              </div>
            </label>
            {error && <p className="text-[11px] font-semibold text-bad">{error}</p>}
            <Button variant="primary" className="w-full" onClick={submit}>
              {lang === 'ar' ? 'دخول' : 'Sign in'} <ArrowLeft size={15} className="rtl:block ltr:hidden" />
            </Button>
          </div>

          <div className="mt-4 rounded-xl border border-brand/25 bg-brand/[0.07] p-3">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold text-brand-400">
              <ShieldCheck size={12} /> {lang === 'ar' ? 'بيانات الدخول التجريبية' : 'Demo credentials'}
            </p>
            <p className="mt-1 font-mono text-[11.5px] text-white/90">{DEMO_USER.email}</p>
            <p className="font-mono text-[11.5px] text-white/90">{DEMO_USER.password}</p>
            <button
              onClick={() => { setEmail(DEMO_USER.email); setPassword(DEMO_USER.password); setError('') }}
              className="mt-2 text-[10.5px] font-bold text-brand-400 hover:text-brand"
            >
              {lang === 'ar' ? 'املأ البيانات تلقائيًا' : 'Fill automatically'}
            </button>
          </div>
        </div>

        <p className="mt-4 text-center text-[10.5px] text-dim">
          {lang === 'ar' ? 'نسخة تجريبية — البيانات محفوظة على جهازك.' : 'Demo build — data is stored on your device.'}
        </p>
      </div>
    </div>
  )
}
