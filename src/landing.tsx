import React, {useState, useEffect, useRef, useCallback} from 'react'
import {Link, useNavigate} from 'react-router-dom'
import * as I from './icons'
import {useSession} from './session'
import {BeyzaPanel} from './panel'
import {langs, useLang} from './prefs'

// Marka kuralı: "Beyza" yazısında yalnız "y" ve "z" kırmızıdır; "B", "e" ve "a" metin rengindedir.
export function Wordmark() {
  return <span className="wordmark">Be<span className="yz">yz</span>a</span>
}
export function Logo({to = '/'}: {to?: string}) {
  return <Link className="logo" to={to} aria-label="Beyza ana sayfa"><Wordmark /></Link>
}

// Yanıt dili seçici: arayüz Türkçe kalır, Beyza'nın açıklama dili değişir.
function LangPicker() {
  const [lang, setLang] = useLang(), [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', out); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', key) }
  }, [open])
  const cur = langs.find(l => l[0] === lang)!
  return <div className="lang-pick" ref={box}>
    <button type="button" className="lang" aria-haspopup="menu" aria-expanded={open} aria-label={'Beyza yanıt dili: ' + cur[1]} title="Beyza'nın yanıt dili" onClick={() => setOpen(v => !v)}><I.Globe /><b>{cur[2]}</b><I.Chevron size={12} /></button>
    {open && <div className="lang-menu" role="menu" aria-label="Beyza yanıt dili">
      <p>Beyza'nın yanıt dili</p>
      {langs.map(([k, label]) => <button key={k} type="button" role="menuitemradio" aria-checked={lang === k} onClick={() => { setLang(k); setOpen(false) }}>{label}{lang === k && <span aria-hidden="true">✓</span>}</button>)}
      <small>Arayüz Türkçe kalır.</small>
    </div>}
  </div>
}

export function SiteHeader() {
  const nav = useNavigate(), [q, setQ] = useState(''), {user, logout, theme, toggleTheme} = useSession(), [busy, setBusy] = useState(false), [panel, open] = useState(() => { try { const v = !!user && sessionStorage.getItem('beyza-panel-reopen') === '1'; if (v) sessionStorage.removeItem('beyza-panel-reopen'); return v } catch { return false } })
  const closePanel = useCallback(() => { open(false); document.querySelector<HTMLElement>('.panel-toggle')?.focus() }, [])
  return <header className="site-header">
    <Logo />
    <div className="header-actions">
      <form className="search" role="search" onSubmit={e => {e.preventDefault(); nav('/resources' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : ''))}}>
        <I.Search />
        <input aria-label="Kurs veya konu ara" placeholder="Kurs, konu ara..." value={q} maxLength={100} onChange={e => setQ(e.target.value)} />
      </form>
      <LangPicker />
      <i className="sep" aria-hidden="true" />
      <Link className="icon-link" to="/settings/help" aria-label="Yardım" title="Yardım"><I.Help /></Link>
      <button type="button" className="icon-link theme-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'} title={theme === 'dark' ? 'Açık tema' : 'Koyu tema'}>{theme === 'dark' ? <I.Sun /> : <I.Moon />}</button>
      <i className="sep" aria-hidden="true" />
      <button type="button" className="icon-link panel-toggle" aria-label="Yan paneli aç" aria-expanded={panel} aria-controls="yan-panel" onClick={() => open(v => !v)}><I.PanelRight /></button>
      <i className="sep" aria-hidden="true" />
      {user ? <>
        <span className="user-name" title={user.email}>{user.profile.name}</span>
        <button type="button" className="btn btn-outline-dark" disabled={busy} onClick={async () => { setBusy(true); try { await logout(); nav('/', {replace: true}) } catch (e) { alert((e as Error).message) } finally { setBusy(false) } }}>Çıkış yap</button>
      </> : <>
        <Link className="btn btn-outline-dark" to="/login">Giriş yap</Link>
        <Link className="btn btn-red" to="/register">Kaydol</Link>
      </>}
    </div>
    {panel && <BeyzaPanel close={closePanel} />}
  </header>
}


const stats: [string, string][] = [
  ['11.1 milyon', 'Başlangıcımızdan bu yana öğrenciler'],
  ['10.867', 'Dünya çapında eğitmenler'],
  ['4.233', 'Kurslanmızı sunan kurumlar'],
  ['65', 'Hizmet verdiğimiz ülkeler'],
  ['%32,3', 'Kariyer veya eğitim fırsatı elde eden öğrenciler'],
]

const subjects: [string, () => React.JSX.Element][] = [['Dil', I.Chat], ['Matematik', I.MathSigns], ['Fizik', I.Atom], ['Kimya', I.Flask]]

const footer = [
  [['Kurs Kataloğu', '/resources'], ['Eğitim Konuları', '/#konu-alanlari'], ['Kariyer Kaynakları', '/resources?topic=Kariyer']],
  [['Mentor Olun', '/studio'], ['Bizimle Çalışın', '/iletisim'], ['Topluluk', '/mentors']],
  [['Destek Merkezi', '/settings/help'], ['Hakkımızda', '/#neden-beyza'], ['İletişim', '/iletisim']],
]
const legal = [['Şartlar ve Koşullar', '/yasal/sartlar'], ['Gizlilik Politikası', '/yasal/gizlilik'], ['Çerez Politikası', '/yasal/cerez'], ['Veri Koruma', '/yasal/veri-koruma'], ['Ticari Markalar', '/yasal/markalar'], ['Erişilebilirlik', '/yasal/erisilebilirlik']]
const social: [string, () => React.JSX.Element][] = [['YouTube', I.YouTube], ['Facebook', I.Facebook], ['Instagram', I.Instagram], ['LinkedIn', I.LinkedIn], ['X', I.XLogo]]

function jump(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
  el.focus({preventScroll: true})
}

export function Landing() {
  return <>
    <SiteHeader />
    <main id="ana-icerik">
      <section className="hero pastel">
        <div className="hero-copy">
          <h1>Öğrenmeye<br />başlayalım mı?</h1>
          <p>Mentorlarla bağlantı kurmak ve ücretsiz kurslara erişmek için şimdi kaydolun</p>
          <div className="hero-actions">
            <Link className="btn btn-red pill lg" to="/register">Öğrenmeye başla</Link>
            <button type="button" className="btn btn-outline-red pill lg" onClick={() => jump('neden-beyza')}>Daha fazla öğren...</button>
          </div>
        </div>
        <img className="robot" src="/brand/beyza-robot.webp" alt="Beyza, el sallayan robot maskot" width={713} height={1000} />
      </section>
      <section className="stats-wrap" aria-label="Beyza rakamlarla">
        <div className="stats">
          <dl>{stats.map(([n, l]) => <div key={n}><dt>{n}</dt><dd>{l}</dd></div>)}</dl>
          <small>2026 mail yılı itibanyla</small>
        </div>
      </section>

      <section className="discover pastel">
        <i className="rule" aria-hidden="true" />
        <h2><Wordmark /> ile öğrenmenin<br />senin için en uygun yollarını keşfet</h2>
        <i className="rule" aria-hidden="true" />
        <p>Başarı hikayene başlamak için aşağıdaki konulara göz at.</p>
      </section>
      <section className="subjects" id="konu-alanlari" tabIndex={-1}>
        <h2>Konu Alanları</h2>
        <div className="subject-grid">
          {subjects.map(([name, Icon]) => <Link key={name} className="subject" to={'/resources?topic=' + encodeURIComponent(name)}><Icon /><b>{name}</b></Link>)}
        </div>
        <Link className="btn btn-red" to="/resources">Daha fazla</Link>
      </section>

      <section className="why" id="neden-beyza" tabIndex={-1}>
        <div className="why-copy pastel">
          <h2>Neden <Wordmark />'yı seçmelisiniz?</h2>
          <p>Fikir: Okuldan iş hayatına kadar insanların platforma üye olup, zorluk çektikleri ve geliştirmek istedikleri sorunları veya alanları geliştirmek için kullanacağı ve başkalarına yardım edeceği bir platform; yapay zekadan yararlanarak analizler yapar ve kullanıcıya kişiselleştirilmiş tavsiyeler verebilir.</p>
        </div>
        <img src="/brand/neden-beyza.jpg" alt="Amfide not alan üniversite öğrencileri" />
      </section>
    </main>
    <SiteFooter />
  </>
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-top">
        <Logo />
        <ul className="social" aria-label="Sosyal medya">
          {social.map(([name, Icon]) => <li key={name}><span role="img" aria-label={name + ' (yakında)'} title={name + ' hesabı yakında'}><Icon /></span></li>)}
        </ul>
      </div>
      <nav className="footer-links" aria-label="Alt bilgi">
        {footer.map((col, i) => <ul key={i}>{col.map(([l, to]) => <li key={l}><Link to={to}>{l}</Link></li>)}</ul>)}
      </nav>
    </div>
    <div className="footer-bottom">
      <p>© 2026 Beyza. Tüm hakları saklıdır.</p>
      <nav aria-label="Yasal">{legal.map(([l, to]) => <Link key={l} to={to}>{l}</Link>)}</nav>
    </div>
  </footer>
}

export function Soon() {
  return <>
    <SiteHeader />
    <main className="soon pastel">
      <img src="/brand/beyza-robot.webp" alt="" width={143} height={200} />
      <h1>Bu sayfa yeni arayüzde hazırlanıyor</h1>
      <p>Yakında burada olacak. Şimdilik ana sayfaya dönebilirsin.</p>
      <Link className="btn btn-red pill" to="/">Ana sayfaya dön</Link>
    </main>
    <SiteFooter />
  </>
}
