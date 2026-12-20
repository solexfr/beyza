import {useUi} from './locale'
// Giriş, kayıt, kurtarma kodu ve şifre sıfırlama (UI_FUNKSIONALLIQ.md bölüm 3).
// Tasarım: kullanıcının giriş ekranı görüntüsü. Wordmark kuralı: yalnız "y" ve "z" kırmızı.
import {useRef, useState, useEffect} from 'react'
import {Link, Navigate, useLocation, useNavigate} from 'react-router-dom'
import {api, Account} from './api'
import {useSession} from './session'
import {Wordmark} from './landing'

function Moon() { return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.6 8.6 0 1 0 20.9 13z" /></svg> }
function Sun() { return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg> }

function AuthLayout({title, subtitle, children}: {title: string, subtitle: string, children: React.ReactNode}) {
  const ui = useUi()

  const {theme, toggleTheme} = useSession()
  return <div className="auth">
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? ui("Açık temaya geç") : ui("Koyu temaya geç")}>{theme === 'dark' ? <Sun /> : <Moon />}</button>
    <main className="auth-card">
      <Link to="/" className="auth-logo" aria-label={ui("Beyza ana sayfa")}><Wordmark /></Link>
      <h1>{title}<span>{ui(subtitle)}</span></h1>
      {children}
    </main>
  </div>
}

function useRun() {
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), lock = useRef(false)
  async function run(fn: () => Promise<unknown>) {
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    try { await fn() } catch (e) { setError((e as Error).message) } finally { lock.current = false; setBusy(false) }
  }
  return {busy, error, setError, run}
}

const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())

function useFinish() {
  const {set} = useSession(), nav = useNavigate(), loc = useLocation()
  const dest = typeof loc.state?.from === 'string' && loc.state.from.startsWith('/') && !loc.state.from.startsWith('//') ? loc.state.from : '/'
  return async (id: string) => {
    const u: Account | null = await api('session')
    if (!u || u.id !== id) throw Error('Oturum doğrulanamadı. Çerezlere izin verip yeniden giriş yap.')
    return () => { set(u); nav(dest, {replace: true}) }
  }
}

export function Login() {
  const ui = useUi()

  const {user} = useSession(), loc = useLocation(), finish = useFinish()
  const [step, go] = useState<'email' | 'password' | 'forgot'>('email')
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [reveal, toggle] = useState(false)
  const [code, setCode] = useState(''), [fresh, setFresh] = useState(''), [recovery, showRecovery] = useState('')
  const r = useRun()
  const pass = useRef<HTMLInputElement>(null)
  useEffect(() => { if (step === 'password') pass.current?.focus() }, [step])
  if (user && !recovery) return <Navigate to="/" replace />

  if (recovery) return <AuthLayout title={ui("Yeni kurtarma kodun")} subtitle="Bu kodu güvenli bir yerde sakla">
    <p className="auth-text">{ui("Eski kodun artık geçersiz. Bu tek kullanımlık kod bir yıl geçerlidir ve bu ekranı kapatınca tekrar gösterilmez. Kimseyle paylaşma.")}</p>
    <code className="recovery">{recovery}</code>
    <button className="auth-submit" onClick={() => { showRecovery(''); go('password'); setPassword('') }}>{ui("Kodu sakladım, girişe dön")}</button>
  </AuthLayout>

  if (step === 'forgot') return <AuthLayout title={ui("Şifreni mi unuttun?")} subtitle="Kurtarma kodunla yeni şifre belirle">
    <form className="auth-form" noValidate onSubmit={e => {
      e.preventDefault()
      if (!emailOk(email)) return r.setError('Geçerli bir e-posta adresi gir.')
      if (!code.trim()) return r.setError('Kayıtta aldığın kurtarma kodunu gir.')
      if (fresh.length < 8) return r.setError('Yeni şifre en az 8 karakter olmalı.')
      r.run(async () => { const res = await api('auth/recover', {email: email.trim(), code: code.trim(), password: fresh}); setCode(''); setFresh(''); showRecovery(res.recovery) })
    }}>
      <label htmlFor="f-email">{ui("E-posta")}</label>
      <input id="f-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
      <label htmlFor="f-code">{ui("Kurtarma kodu")}</label>
      <input id="f-code" type="password" autoComplete="off" value={code} onChange={e => setCode(e.target.value)} />
      <label htmlFor="f-new">{ui("Yeni şifre")}</label>
      <input id="f-new" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={fresh} onChange={e => setFresh(e.target.value)} />
      <p className="hint">{ui("Şifre sıfırlanınca tüm açık oturumların kapatılır.")}</p>
      {r.error && <p className="auth-error" role="alert">{r.error}</p>}
      <button className="auth-submit" disabled={r.busy}>{r.busy ? ui("İşlem sürüyor…") : ui("Şifremi sıfırla")}</button>
    </form>
    <p className="auth-alt"><button type="button" className="text-link" onClick={() => { r.setError(''); go('email') }}>{ui("Girişe dön")}</button></p>
  </AuthLayout>

  return <AuthLayout title={ui("Yapay zeka çalışma alanınız.")} subtitle="Beyza hesabınıza giriş yapın">
    {loc.state?.from && <p className="auth-note" role="status">{ui("Devam etmek için giriş yap. Sonra kaldığın yere döneceksin.")}</p>}
    <form className="auth-form" noValidate onSubmit={e => {
      e.preventDefault()
      if (step === 'email') {
        if (!emailOk(email)) return r.setError('Geçerli bir e-posta adresi gir.')
        r.setError(''); go('password'); return
      }
      if (!password) return r.setError('Şifreni gir.')
      r.run(async () => { const {id} = await api('auth/login', {email: email.trim(), password}); const done = await finish(id); done() })
    }}>
      <label htmlFor="email">{ui("E-posta")}</label>
      {step === 'email'
        ? <input id="email" type="email" autoComplete="email" autoFocus placeholder={ui("E-posta adresinizi girin...")} value={email} aria-invalid={!!r.error} aria-describedby="email-hint" onChange={e => { setEmail(e.target.value); r.setError('') }} />
        : <div className="email-chip"><span>{email.trim()}</span><button type="button" className="text-link" onClick={() => { go('email'); setPassword(''); r.setError('') }}>{ui("Değiştir")}</button></div>}
      {step === 'email' && <p className="hint" id="email-hint">{ui("Ekip arkadaşlarınızla kolayca iş birliği yapmak için kurumsal e-posta adresi kullanın")}</p>}
      {step === 'password' && <>
        <label htmlFor="password">{ui("Şifre")}</label>
        <div className="password">
          <input id="password" ref={pass} type={reveal ? 'text' : 'password'} autoComplete="current-password" maxLength={128} value={password} aria-invalid={!!r.error} onChange={e => { setPassword(e.target.value); r.setError('') }} />
          <button type="button" className="text-link" onClick={() => toggle(!reveal)} aria-pressed={reveal}>{reveal ? ui("Gizle") : ui("Göster")}</button>
        </div>
      </>}
      {r.error && <p className="auth-error" role="alert">{r.error}</p>}
      <button className="auth-submit" disabled={r.busy}>{r.busy ? ui("Giriş yapılıyor…") : step === 'email' ? ui('Devam et') : ui('Giriş yap')}</button>
      {step === 'password' && <button type="button" className="text-link forgot" onClick={() => { r.setError(''); go('forgot') }}>{ui("Şifremi unuttum")}</button>}
    </form>
    <p className="auth-alt">{ui("Yeni kullanıcı mısınız?")} <Link to="/register" state={loc.state}>{ui("Kaydolun")}</Link></p>
  </AuthLayout>
}

export function Register() {
  const ui = useUi()

  const {user} = useSession(), loc = useLocation(), finish = useFinish()
  const [name, setName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [reveal, toggle] = useState(false)
  const [schoolRole, setSchoolRole] = useState('student')
  const [recovery, show] = useState(''), [done, keep] = useState<() => void>()
  const r = useRun()
  if (user && !recovery) return <Navigate to="/" replace />

  if (recovery) return <AuthLayout title={ui("Hesabın hazır.")} subtitle="Kurtarma kodunu sakla">
    <p className="auth-text">{ui("Şifreni unutursan bu tek kullanımlık kodla yenisini belirlersin. Bir yıl geçerlidir ve bu ekranı kapatınca tekrar gösterilmez. Kimseyle paylaşma.")}</p>
    <code className="recovery">{recovery}</code>
    <button className="auth-submit" onClick={() => { show(''); done?.() }}>{ui("Kodu sakladım, devam et")}</button>
  </AuthLayout>

  return <AuthLayout title={ui("Yapay zeka çalışma alanınız.")} subtitle="Beyza hesabı oluşturun">
    <form className="auth-form" noValidate onSubmit={e => {
      e.preventDefault()
      const n = name.trim()
      if (!n) return r.setError('Görünen adını gir.')
      if (n.length > 60) return r.setError('Görünen ad en fazla 60 karakter olabilir.')
      if (!emailOk(email)) return r.setError('Geçerli bir e-posta adresi gir.')
      if (password.length < 8) return r.setError('Şifre en az 8 karakter olmalı.')
      r.run(async () => {
        const res = await api('auth/register', {name: n, email: email.trim(), password, school_role: schoolRole})
        const next = await finish(res.id)
        if (res.recovery) { keep(() => next); show(res.recovery) } else next()
      })
    }}>
      <label htmlFor="school-role">{ui("Hesap türü")}</label>
      <select id="school-role" value={schoolRole} onChange={e => setSchoolRole(e.target.value)}><option value="student">{ui("Öğrenci")}</option><option value="teacher">{ui("Öğretmen")}</option><option value="parent">{ui("Ebeveyn")}</option></select>
      <label htmlFor="name">{ui("Görünen ad")}</label>
      <input id="name" autoComplete="nickname" autoFocus maxLength={60} placeholder="Adınız" value={name} onChange={e => { setName(e.target.value); r.setError('') }} />
      <label htmlFor="r-email">{ui("E-posta")}</label>
      <input id="r-email" type="email" autoComplete="email" placeholder={ui("E-posta adresinizi girin...")} value={email} onChange={e => { setEmail(e.target.value); r.setError('') }} />
      <label htmlFor="r-password">{ui("Şifre")}</label>
      <div className="password">
        <input id="r-password" type={reveal ? 'text' : 'password'} autoComplete="new-password" minLength={8} maxLength={128} placeholder={ui("En az 8 karakter")} value={password} onChange={e => { setPassword(e.target.value); r.setError('') }} />
        <button type="button" className="text-link" onClick={() => toggle(!reveal)} aria-pressed={reveal}>{reveal ? ui("Gizle") : ui("Göster")}</button>
      </div>
      {r.error && <p className="auth-error" role="alert">{r.error}</p>}
      <button className="auth-submit" disabled={r.busy}>{r.busy ? ui("Hesap oluşturuluyor…") : ui("Kaydol")}</button>
    </form>
    <p className="auth-alt">{ui("Zaten hesabınız var mı?")} <Link to="/login" state={loc.state}>{ui("Giriş yapın")}</Link></p>
  </AuthLayout>
}
