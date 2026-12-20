import {useUi} from './locale'
// Girişten sonraki ana panel (kullanıcının dashboard görüntüsü): üst çubuk, sol ikon şeridi,
// Sohbet Geçmişi, ortada Beyza sohbeti, sağda Kaynaklar. Oturum açıkken "/" bu sayfayı açar.
import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {Link, NavLink, useNavigate} from 'react-router-dom'
import {api, read, save} from './api'
import {useSession} from './session'
import {HeaderTools, Logo} from './landing'
import {ChatView, useChat, modes} from './panel'
import * as I from './icons'
import {ACCEPT, checkFile, uploadSource, type Source} from './uploads'

// ---------- Kabuk: üst çubuk + sol şerit ----------
const rail: [string, string, (p: {size?: number}) => React.JSX.Element][] = [
  ['/', 'Beyza Asistan', I.Sparkles],
  ['/school', 'Okul takibi', I.Cards],
  ['/courses', 'Dersler', I.Slides],
  ['/pencil', 'Çeviri Kalemi', I.Pencil],
  ['/community', 'Topluluk ve mentorlar', I.MapIcon],
]

export function AppShell({children}: {children: React.ReactNode}) {
  const ui = useUi()

  const {user, logout} = useSession(), nav = useNavigate()
  const [account, setAccount] = useState(false), [busy, setBusy] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!account) return
    const out = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setAccount(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setAccount(false) }
    document.addEventListener('mousedown', out); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', key) }
  }, [account])
  const name: string = user?.profile?.name || user?.email || ''
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]!.toLocaleUpperCase('tr-TR')).join('') || 'B'

  async function leave() {
    setBusy(true)
    try { await logout(); nav('/', {replace: true}) } catch (e) { alert((e as Error).message) } finally { setBusy(false) }
  }

  return <div className="app">
    <header className="app-top"><Logo /><div className="header-actions"><HeaderTools /></div></header>
    <div className="app-body">
      <nav className="rail" aria-label={ui("Ana menü")}>
        <ul className="rail-main">
          {rail.map(([to, label, Icon]) => <li key={to}>
            <NavLink to={to} end={to!=="/community"} className="rail-btn" aria-label={ui(label)} data-tip={ui(label)}><Icon /></NavLink>
          </li>)}
        </ul>
        <div className="rail-foot">
          <div className="rail-account" ref={box}>
            <button type="button" className="rail-item" aria-label={ui("Hesap")} data-tip={account ? undefined : ui("Hesap")} aria-haspopup="menu" aria-expanded={account} onClick={() => setAccount(v => !v)}>
              <span className="avatar" aria-hidden="true">{initials}<i className="online" /></span>
              <span>{ui("Hesap")}</span>
            </button>
            {account && <div className="account-menu" role="menu" aria-label={ui("Hesap")}>
              <p className="account-name">{name}</p>
              <p className="account-mail">{user?.email}</p>
              <Link role="menuitem" to="/settings/account" onClick={() => setAccount(false)}><I.Sliders size={18} /> Ayarlar</Link>
              <button role="menuitem" type="button" disabled={busy} onClick={leave}><I.Logout /> {ui("Çıkış yap")}</button>
            </div>}
          </div>
          <NavLink to="/settings" className="rail-item" aria-label="Ayarlar" data-tip="Ayarlar"><I.Sliders /><span>Ayarlar</span></NavLink>
        </div>
      </nav>
      <main className="app-main">{children}</main>
    </div>
  </div>
}

export function ShellSoon({title}: {title: string}) {
  const ui = useUi()

  return <div className="shell-soon">
    <img src="/brand/beyza-robot.webp" alt="" width={115} height={160} />
    <h1>{title}</h1>
    <p>{ui("Bu bölüm yeni arayüzde hazırlanıyor. Şimdilik Beyza Asistan ile çalışmaya devam edebilirsin.")}</p>
    <Link className="btn btn-red pill" to="/">{ui("Beyza Asistan'a dön")}</Link>
  </div>
}

// ---------- Ana panel ----------
type Thread = {id: string, title: string, mode: string, updated: number}

function groups(list: Thread[]) {
  const d = new Date(); d.setHours(0, 0, 0, 0)
  const today = d.getTime() / 1000, yesterday = today - 86400, week = today - 6 * 86400
  const out: [string, Thread[]][] = [['Bugün', []], ['Dün', []], ['Son 7 Gün', []], ['Daha Eski', []]]
  for (const t of list) out[t.updated >= today ? 0 : t.updated >= yesterday ? 1 : t.updated >= week ? 2 : 3][1].push(t)
  return out.filter(g => g[1].length)
}

export function Dashboard() {
  const ui = useUi()

  const {user} = useSession()
  const {cfg, update} = useChat()
  const [threads, setThreads] = useState<Thread[] | null>(null)
  const [fail, setFail] = useState('')
  const [query, setQuery] = useState(''), [searching, setSearching] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [notes, setNotes] = useState<string[]>(() => { try { return JSON.parse(read('beyza-sources-on:' + (user?.id || '')) || '[]') } catch { return [] } })
  // Dar ekranda Kaynaklar sohbetin üstünü kapatan bir çekmece olduğu için kapalı başlar.
  const narrow = () => user?.profile.focus || document.documentElement.clientWidth <= 1100
  const [sourcesOpen, setSourcesOpen] = useState(() => !narrow() && read('beyza-sources-col') !== '0')
  const [historyOpen, setHistoryOpen] = useState(false)
  useEffect(()=>{if(user?.profile.focus){setSourcesOpen(false);setHistoryOpen(false)}},[user?.profile.focus])
  const find = useRef<HTMLInputElement>(null)

  const reload = useCallback(() => {
    api('me/threads').then(v => { setThreads(v); setFail('') }).catch(e => setFail((e as Error).message))
  }, [])
  useEffect(() => { reload() }, [reload, user?.id])
  // Girişten sonra yan panel yerine ana panel açılır; misafir taslağı sohbet kutusunda bekler.
  useEffect(() => { try { sessionStorage.removeItem('beyza-panel-reopen') } catch {} }, [])
  useEffect(() => { if (searching) find.current?.focus() }, [searching])

  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR')
    return (threads || []).filter(t => !q || t.title.toLocaleLowerCase('tr-TR').includes(q))
  }, [threads, query])

  function pick(t: Thread) { update({thread: t.id, mode: t.mode as any}); setHistoryOpen(false) }
  async function drop(t: Thread) {
    try {
      await api('threads/' + encodeURIComponent(t.id), undefined, 'DELETE')
      if (cfg.thread === t.id) update({thread: ''})
      setConfirm(''); reload()
    } catch (e) { setFail((e as Error).message) }
  }
  function toggleSources(v: boolean) { setSourcesOpen(v); if (!narrow()) save('beyza-sources-col', v ? '1' : '0') }

  return <div className={'dash' + (sourcesOpen ? '' : ' no-sources') + (historyOpen ? ' history-open' : '')}>
    <section className="history" aria-labelledby="history-title">
      <div className="history-head">
        <h2 id="history-title">{ui("Sohbet Geçmişi")}</h2>
        <button type="button" className="ghost-icon" aria-label={ui("Sohbetlerde ara")} aria-pressed={searching} onClick={() => { setSearching(v => !v); setQuery('') }}><I.Find /></button>
      </div>
      {searching && <input ref={find} className="history-find" type="search" placeholder={ui("Sohbet ara…")} aria-label={ui("Sohbet ara")} value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') { setSearching(false); setQuery('') } }} />}
      <button type="button" className="new-chat" onClick={() => { update({thread: ''}); setHistoryOpen(false) }}><I.Plus /> {ui("Yeni Sohbet")}</button>
      <div className="history-list">
        {threads === null && !fail && <p className="muted-line" role="status">{ui("Sohbetler yükleniyor…")}</p>}
        {fail && <p className="muted-line" role="alert">{fail} <button type="button" className="text-link" onClick={reload}>{ui("Tekrar dene")}</button></p>}
        {threads && threads.length === 0 && <p className="muted-line">{ui("Henüz sohbet yok. İlk sorunu yazarak başla.")}</p>}
        {threads && threads.length > 0 && shown.length === 0 && <p className="muted-line">“{query}{ui("” ile eşleşen sohbet yok.")}</p>}
        {groups(shown).map(([label, list]) => <div key={label} className="history-group">
          <h3>{ui(label)}</h3>
          <ul>{list.map(t => <li key={t.id} className={cfg.thread === t.id ? 'active' : ''}>
            {confirm === t.id
              ? <div className="confirm-row" role="group" aria-label={ui("Sohbeti sil")}>
                  <span>{ui("Silinsin mi?")}</span>
                  <button type="button" className="text-link" onClick={() => drop(t)}>Sil</button>
                  <button type="button" className="text-link muted" onClick={() => setConfirm('')}>{ui("Vazgeç")}</button>
                </div>
              : <>
                  <button type="button" className="history-item" aria-current={cfg.thread === t.id ? 'true' : undefined} title={modes.find(m => m[0] === t.mode)?.[1]} onClick={() => pick(t)}><I.Bubble /><span>{t.title}</span></button>
                  <button type="button" className="ghost-icon small" aria-label={'“' + t.title + '” sohbetini sil'} onClick={() => setConfirm(t.id)}><I.Trash /></button>
                </>}
          </li>)}</ul>
        </div>)}
      </div>
    </section>

    <section className="center" aria-label={ui("Beyza sohbet")}>
      <div className="center-tools">
        <button type="button" className="ghost-icon history-toggle" aria-label={ui("Sohbet geçmişini göster")} onClick={() => setHistoryOpen(v => !v)}><I.Bubble size={20} /></button>
        {!sourcesOpen && <button type="button" className="ghost-icon" aria-label={ui("Kaynaklar sütununu aç")} title={ui("Kaynaklar")} onClick={() => toggleSources(true)}><I.PanelRight /></button>}
      </div>
      <ChatView cfg={cfg} update={update} notes={notes} onSaved={reload} historyMenu={false} />
    </section>

    {sourcesOpen && <Sources onClose={() => toggleSources(false)} onSelected={setNotes} />}
    {sourcesOpen && <button type="button" className="scrim scrim-sources" aria-label={ui("Kaynakları kapat")} onClick={() => toggleSources(false)} />}
    {historyOpen && <button type="button" className="scrim" aria-label={ui("Sohbet geçmişini kapat")} onClick={() => setHistoryOpen(false)} />}
  </div>
}

// ---------- Kaynaklar ----------
type Found = {title: string, url: string, summary: string, site: string}

function publisher(site:string) {
  const host=site.toLowerCase().replace(/^www\./,'')
  const labels:Record<string,string>={'osym.gov.tr':'ÖSYM','meb.gov.tr':'MEB','eba.gov.tr':'MEB','yok.gov.tr':'YÖK','tubitak.gov.tr':'TÜBİTAK','wikipedia.org':'Wikipedia'}
  for(const [domain,name] of Object.entries(labels)){
    if(host===domain || host.endsWith('.'+domain)) return name
  }
  return host.split('.')[0].slice(0,16).toLocaleUpperCase('tr')
}

type Upload = {key: string, name: string, state: 'reading' | 'error', message?: string}

const kindIcon = {note: I.Pencil, file: I.Doc, web: I.LinkIcon}
const kindName = {note: 'Not', file: 'Dosya', web: 'Web sayfası'}

function Sources({onClose, onSelected}: {onClose: () => void, onSelected: (ids: string[]) => void}) {
  const ui = useUi()

  const {user} = useSession()
  const KEY = 'beyza-sources-on:' + (user?.id || '')
  const [list, setList] = useState<Source[] | null>(null)
  const [on, setOn] = useState<string[]>(() => { try { return JSON.parse(read(KEY) || '[]') } catch { return [] } })
  const [error, setError] = useState('')
  const [menu, setMenu] = useState(false)
  const [linking, setLinking] = useState(false), [url, setUrl] = useState(''), [linkBusy, setLinkBusy] = useState(false)
  const [editor, setEditor] = useState<{id?: string, title: string, body: string} | null>(null), [saving, setSaving] = useState(false)
  const [uploads, setUploads] = useState<Upload[]>([])
  const [q, setQ] = useState(''), [scope, setScope] = useState<'web' | 'academic'>('web'), [depth, setDepth] = useState<'quick' | 'deep'>('quick')
  const [found, setFound] = useState<Found[] | null>(null), [searching, setSearching] = useState(false), [added, setAdded] = useState<Record<string,string>>({})
  const [open, setOpen] = useState(''), [preview, setPreview] = useState<string>('')
  const [over, setOver] = useState(false)
  const picker = useRef<HTMLInputElement>(null)

  const load = useCallback(() => api('me/sources').then((v: Source[]) => {
    setList(v)
    setOn(cur => cur.filter(id => v.some(s => s.id === id)))
  }).catch(e => setError((e as Error).message)), [])
  useEffect(() => { load() }, [load])
  useEffect(() => { save(KEY, JSON.stringify(on)); onSelected(on) }, [on])

  const choose = (id: string) => setOn(cur => cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id].slice(-8))
  const added1 = (s: Source) => { setList(l => [s, ...(l || []).filter(x => x.id !== s.id)]); setOn(cur => [...cur.filter(x => x !== s.id), s.id].slice(-8)) }
  // Sohbet kutusundan eklenen dosyalar da listede görünsün (seçilmeden).
  useEffect(() => {
    const add = (e: Event) => { const s = (e as CustomEvent<Source>).detail; setList(l => l && !l.some(x => x.id === s.id) ? [s, ...l] : l) }
    window.addEventListener('beyza-source-added', add)
    return () => window.removeEventListener('beyza-source-added', add)
  }, [])

  async function files(fs: FileList | File[]) {
    setMenu(false); setError('')
    for (const f of Array.from(fs)) {
      const problem = checkFile(f)
      if (problem) { setError(problem); continue }
      const temp = crypto.randomUUID()
      setUploads(u => [...u, {key: temp, name: f.name, state: 'reading'}])
      try {
        added1(await uploadSource(f))
        setUploads(u => u.filter(x => x.key !== temp))
      } catch (e) {
        setUploads(u => u.map(x => x.key === temp ? {...x, state: 'error', message: (e as Error).message} : x))
      }
    }
  }

  async function addLink(e?: React.FormEvent, item?: Found) {
    e?.preventDefault()
    const target = item ? item.url : url.trim()
    if (!target) return
    setLinkBusy(true); setError('')
    try {
      const source:Source = await api('me/sources/url', item ? {url: item.url, title: item.title, summary: item.summary} : {url: /^https?:\/\//i.test(target) ? target : 'https://' + target})
      added1(source)
      if (item) setAdded(a => ({...a,[item.url]:source.id})); else { setUrl(''); setLinking(false) }
    } catch (err) { setError((err as Error).message) } finally { setLinkBusy(false) }
  }

  async function saveNote(e: React.FormEvent) {
    e.preventDefault()
    if (!editor || !editor.title.trim()) { setError('Nota bir başlık ver.'); return }
    setSaving(true); setError('')
    try {
      if (editor.id) {
        const s = await api('me/sources/' + editor.id, {title: editor.title, body: editor.body}, 'PUT')
        setList(l => (l || []).map(x => x.id === s.id ? s : x)); setPreview('')
      } else added1(await api('me/sources', {kind: 'note', title: editor.title, body: editor.body}))
      setEditor(null)
    } catch (err) { setError((err as Error).message) } finally { setSaving(false) }
  }

  async function remove(s: Source) {
    try { await api('me/sources/' + s.id, undefined, 'DELETE'); setList(l => (l || []).filter(x => x.id !== s.id)); setOn(cur => cur.filter(x => x !== s.id)); setOpen('') }
    catch (e) { setError((e as Error).message) }
  }

  async function expand(s: Source) {
    if (open === s.id) { setOpen(''); return }
    setOpen(s.id); setPreview('')
    try { const d = await api('me/sources/' + s.id); setPreview(d.body) } catch (e) { setPreview((e as Error).message) }
  }

  async function research(e: React.FormEvent) {
    e.preventDefault()
    if (q.trim().length < 2) { setError('Aramak için en az iki karakter yaz.'); return }
    setSearching(true); setError(''); setFound(null)
    try { setFound((await api('me/research', {query: q.trim(), scope, depth})).results) }
    catch (err) { setError((err as Error).message) } finally { setSearching(false) }
  }

  const empty = list !== null && list.length === 0 && uploads.length === 0

  return <aside className="sources" aria-labelledby="sources-title"
    onDragOver={e => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true) } }}
    onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false) }}
    onDrop={e => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) files(e.dataTransfer.files) }}>
    <div className="sources-head">
      <h2 id="sources-title">{ui("Kaynaklar")}</h2>
      <button type="button" className="ghost-icon" aria-label={ui("Kaynaklar sütununu kapat")} title={ui("Sütunu kapat")} onClick={onClose}><I.PanelRight /></button>
    </div>
    <div className="sources-actions">
      <div className="bp-pop">
        <button type="button" className="chip" aria-expanded={menu} aria-haspopup="menu" onClick={() => setMenu(v => !v)}><I.Plus /> {ui("Kaynak ekle")}</button>
        {menu && <div className="bp-menu left down" role="menu">
          <button type="button" role="menuitem" onClick={() => { setMenu(false); picker.current?.click() }}>{ui("Dosya yükle (PDF, görsel, TXT, MD)")}</button>
          <button type="button" role="menuitem" onClick={() => { setMenu(false); setLinking(true) }}>{ui("Web sitesi bağlantısı")}</button>
        </div>}
      </div>
      <button type="button" className="chip" onClick={() => { setEditor({title: '', body: ''}); setMenu(false) }}><I.Plus /> {ui("Not oluştur")}</button>
      <input ref={picker} type="file" hidden multiple accept={ACCEPT} onChange={e => { if (e.target.files) files(e.target.files); e.target.value = '' }} />
    </div>

    {linking && <form className="inline-card" onSubmit={addLink}>
      <label htmlFor="src-url">{ui("Web sitesi adresi")}</label>
      <input id="src-url" type="url" inputMode="url" placeholder="https://..." value={url} autoFocus onChange={e => setUrl(e.target.value)} />
      <div className="inline-actions"><button type="button" className="text-link muted" onClick={() => setLinking(false)}>{ui("Vazgeç")}</button><button className="btn btn-red small" disabled={linkBusy}>{linkBusy ? ui("Ekleniyor…") : ui("Ekle")}</button></div>
    </form>}

    {editor && <form className="inline-card" onSubmit={saveNote}>
      <label htmlFor="note-title">{ui("Not başlığı")}</label>
      <input id="note-title" value={editor.title} maxLength={120} autoFocus onChange={e => setEditor({...editor, title: e.target.value})} />
      <label htmlFor="note-body">{ui("Not")}</label>
      <textarea id="note-body" rows={6} value={editor.body} onChange={e => setEditor({...editor, body: e.target.value})} />
      <div className="inline-actions"><button type="button" className="text-link muted" onClick={() => setEditor(null)}>{ui("Vazgeç")}</button><button className="btn btn-red small" disabled={saving}>{saving ? ui("Kaydediliyor…") : ui("Kaydet")}</button></div>
    </form>}

    <form className="web-search" onSubmit={research}>
      <label htmlFor="web-q" className="sr-only">{ui("Web'de yeni kaynaklar arayın")}</label>
      <input id="web-q" placeholder={ui("Web'de yeni kaynaklar arayın")} value={q} maxLength={300} onChange={e => setQ(e.target.value)} />
      <div className="web-tools">
        <label className="pill-select"><I.Globe /><span className="sr-only">{ui("Arama alanı")}</span>
          <select value={scope} onChange={e => setScope(e.target.value as any)}><option value="web">{ui("Web")}</option><option value="academic">Akademik</option></select><I.Chevron /></label>
        <label className="pill-select"><I.Find size={14} /><span className="sr-only">{ui("Araştırma derinliği")}</span>
          <select value={depth} onChange={e => setDepth(e.target.value as any)}><option value="quick">{ui("Hızlı Araştırma")}</option><option value="deep">{ui("Derin Araştırma")}</option></select><I.Chevron /></label>
        <span className="bp-grow" />
        <button className="send-square" aria-label={ui("Web'de ara")} disabled={searching}><I.ArrowUp /></button>
      </div>
    </form>

    {error && <p className="src-error" role="alert">{error} <button type="button" className="text-link" onClick={() => setError('')}>{ui("Kapat")}</button></p>}
    {searching && <p className="muted-line" role="status">{ui("Web'de aranıyor…")} {depth === 'deep' ? ui("Derin araştırma biraz sürebilir.") : ''}</p>}
    {found && <section className="found" aria-label={ui("Bulunan Kaynaklar")}>
      <header className="found-head">
        <div>
          <h3>{ui("Bulunan Kaynaklar")}</h3>
          <div className="found-count" role="status"><I.Globe />{found.length} {ui("kaynak bulundu")}</div>
        </div>
        <button type="button" className="found-close" onClick={() => setFound(null)}><I.Close />{ui("Kapat")}</button>
      </header>
      {!found.length && <p className="muted-line">{ui("Aramayı değiştirip tekrar dene.")}</p>}
      <ul>{found.map(f => {
        const saved=list?.some(s=>s.url===f.url || s.id===added[f.url])
        return <li key={f.url}>
          <div className="found-site"><I.Globe /><span>{f.site}</span><span className="found-label">{publisher(f.site)}</span></div>
          <div className="found-copy">
            <a href={f.url} target="_blank" rel="noopener noreferrer nofollow">{f.title}</a>
            {f.summary && <p>{f.summary}</p>}
          </div>
          <button type="button" className={'found-add'+(saved?' saved':'')} disabled={saved || linkBusy} onClick={() => addLink(undefined, f)}>
            {saved ? <><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m4 12 5 5L20 6"/></svg>{ui("Eklendi")}</> : <><I.Plus />{ui("Ekle")}</>}
          </button>
        </li>
      })}</ul>
    </section>}

    {list === null && !error && <p className="muted-line" role="status">{ui("Kaynaklar yükleniyor…")}</p>}
    {(list && list.length > 0 || uploads.length > 0) && <ul className="src-list" aria-label={ui("Kaynakların")}>
      {uploads.map(u => <li key={u.key} className="src-item">
        <span className="src-icon"><I.Doc /></span>
        <div className="src-main"><span className="src-title">{u.name}</span><span className="src-meta" role={u.state === 'error' ? 'alert' : 'status'}>{u.state === 'reading' ? ui("Okunuyor…") : u.message}</span></div>
        {u.state === 'error' && <button type="button" className="ghost-icon small" aria-label={ui("Kaldır")} onClick={() => setUploads(x => x.filter(y => y.key !== u.key))}><I.Close /></button>}
      </li>)}
      {(list || []).map(s => { const Icon = kindIcon[s.kind]; return <li key={s.id} className={'src-item' + (on.includes(s.id) ? ' on' : '')}>
        <input type="checkbox" checked={on.includes(s.id)} onChange={() => choose(s.id)} aria-label={'“' + s.title + '” sohbette kullanılsın'} />
        <span className="src-icon"><Icon /></span>
        <button type="button" className="src-main" aria-expanded={open === s.id} onClick={() => expand(s)}>
          <span className="src-title">{s.title}</span>
          <span className="src-meta">{kindName[s.kind]} · {s.size.toLocaleString('tr-TR')} {ui("karakter")}</span>
        </button>
        <button type="button" className="ghost-icon small" aria-label={'“' + s.title + '” kaynağını sil'} onClick={() => remove(s)}><I.Trash /></button>
        {open === s.id && <div className="src-preview">
          {s.url && <a href={s.url} target="_blank" rel="noopener noreferrer nofollow">{ui("Kaynağı aç")}</a>}
          <p>{preview ? preview.slice(0, 700) + (preview.length > 700 ? '…' : '') : ui("Yükleniyor…")}</p>
          {s.kind === 'note' && preview && <button type="button" className="text-link" onClick={() => setEditor({id: s.id, title: s.title, body: preview})}>{ui("Düzenle")}</button>}
        </div>}
      </li> })}
    </ul>}

    <div className={'dropzone' + (empty ? ' big' : '') + (over ? ' over' : '')}>
      <span className="drop-icon"><I.Folder /></span>
      <h3>{ui("Kaynakları buraya bırakın")}</h3>
      <p>{ui("Dosya, web sitesi veya not ekleyin. Ardından bu kaynaklara dayanarak sorular sorun veya yeni içerikler oluşturun.")}</p>
      <button type="button" className="text-link" onClick={() => picker.current?.click()}>{ui("Kaynak ekle")}</button>
    </div>
  </aside>
}
