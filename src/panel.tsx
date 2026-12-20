import {Credits,Cost} from './credits'
import {useUi} from './locale'
import {Live} from './live'
// Beyza sohbeti. ChatView hem yan panelde (ekranın sağ %35'i) hem ana panelin ortasında kullanılır.
// Gerçek sohbet, canlı akışla: POST /api/chat/stream (NDJSON), geçmiş: GET /api/me/threads, GET /api/threads/{id}.
import {Fragment, useCallback, useEffect, useRef, useState} from 'react'
import {Link, useLocation, useNavigate} from 'react-router-dom'
import {api, read, save, stream} from './api'
import {useSession} from './session'
import {Wordmark} from './landing'
import {Flashcards, DeckSkeleton, type Deck} from './flashcards'
import {QuizCard, QuizSkeleton, type Quiz} from './quiz-card'
import {BeyzaIntro} from './intro'
import {useLang} from './prefs'
import {ACCEPT, uploadSource} from './uploads'
import * as I from './icons'

type Mode = 'STUDY' | 'LEVEL' | 'SUPPORT'
type Model = 'openai' | 'anthropic'
type Depth = 'Kısa' | 'Orta' | 'Ayrıntılı'
type Review = {credits?:number,local?:boolean,picks:(number|null)[],text:string}
type Answer = {text: string, credits?:number, switchTo?:Mode, review?:Review, quiz?: Quiz, flashcards?:Deck, course?: string, refs?: number[], local?: boolean, urgent?: boolean} | null
type Row = {deckTurn?:string,reviewing?:(number|null)[],reviewError?:string,id: string, text: string, state: 'pending' | 'done' | 'error' | 'removed', answer: Answer, problem?: string, live?: string, pendingWidget?: "quiz"|"flashcards", animate?: boolean}

// Yanıt modları. Arayüz aynı sohbet olarak kalır; mod yalnız Beyza'nın yanıt verme biçimini (sunucudaki sistem
// talimatını, server/chat.py MODES) değiştirir ve sohbetle birlikte saklanır. Yeni mod eklemek için iki listeye de ekle.
type ModeInfo = {key: Mode, label: string, hint: string, Icon: (p: {size?: number}) => React.JSX.Element}
export const modeList: ModeInfo[] = [
  {key: 'LEVEL', label: 'Seviye ölçme', hint: 'Quiz çözer, seviyeni ölçer ve sonuçlarını değerlendirirsin.', Icon: I.Quiz},
  {key: 'SUPPORT', label: 'Psikolojik, sosyal destek ve kariyer', hint: 'Duygular, ilişkiler, motivasyon ve kariyer planı için destek.', Icon: I.Heart},
  {key: 'STUDY', label: 'Eğitim desteği', hint: 'Okul dersleri ve diğer alanlarda konu anlatımı ve ödev yardımı.', Icon: I.Cards},
]
export const modes: [Mode, string][] = modeList.map(m => [m.key, m.label])
const models: [Model, string][] = [['anthropic', 'Sonnet 5.5'], ['openai', 'GPT-6.2 Sol']]
const depths: Depth[] = ['Kısa', 'Orta', 'Ayrıntılı']
const KEY = 'beyza-panel'

export type ChatCfg = {owner: string, mode: Mode, model: Model, depth: Depth, thread: string}
function load(owner: string): ChatCfg {
  const base: ChatCfg = {owner, mode: 'STUDY', model: 'anthropic', depth: 'Orta', thread: ''}
  try { const v = JSON.parse(read(KEY) || '{}'); return v.owner === owner ? {...base, ...v} : {...base, model: v.model || base.model, depth: v.depth || base.depth} } catch { return base }
}

// Geçerli sohbet ayarları (tür, model, düzey, açık görüşme). Hesaba bağlı olarak saklanır.
export function useChat() {
  const {user} = useSession(), owner = user ? user.id : ''
  const [cfg, setCfg] = useState<ChatCfg>(() => load(owner))
  useEffect(() => { setCfg(load(owner)) }, [owner])
  const update = useCallback((v: Partial<ChatCfg>) => setCfg(c => { const n = {...c, ...v}; save(KEY, JSON.stringify(n)); return n }), [])
  return {cfg, update}
}

type ViewProps = {cfg: ChatCfg, update: (v: Partial<ChatCfg>) => void, close?: () => void, notes?: string[], onSaved?: () => void, historyMenu?: boolean, onLeave?: () => void}

export function ChatView({cfg, update, close, notes = [], onSaved, historyMenu = true, onLeave}: ViewProps) {
  const ui = useUi()

  const {user} = useSession(), loc = useLocation(), nav = useNavigate()
  const owner = user ? user.id : ''
  const [rows, setRows] = useState<Row[]>([])
  const [text, setText] = useState(() => sessionStorage.getItem('beyza-draft') || '')
  const [menu, setMenu] = useState<'' | 'plus' | 'model' | 'history'>('')
  const [history, setHistory] = useState<{id: string, title: string}[] | null>(null)
  const [consent, setConsent] = useState(false)
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const [live, setLive] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null), list = useRef<HTMLDivElement>(null), rec = useRef<any>(null)
  const local = useRef('') // bu görünümde yeni açılan görüşme: sunucudan yeniden yüklenmez
  const thread = useRef(cfg.thread); thread.current = cfg.thread
  const queuedQuiz=useRef<Row|null>(null)
  const lastDeck=useRef<string|undefined>(undefined)
  const busy = rows.some(r => r.state === 'pending')
  const [lang] = useLang()
  // Sohbete eklenen dosyalar: kişisel kaynak olur, bu sohbetteki mesajlarla modele gider.
  const [files, setFiles] = useState<{key: string, name: string, id?: string, error?: string}[]>([])
  const picker = useRef<HTMLInputElement>(null)
  const [pick, setPick] = useState(0) // eğik çizgi komut listesinde seçili satır
  const reading = files.some(x => !x.id && !x.error)

  // Açık görüşme değişince satırları yükle (yeni sohbette temizle).
  useEffect(() => {
    if (cfg.thread && cfg.thread === local.current) return
    local.current = ''
    setRows([]); setNote('')
    if (!owner || !cfg.thread) return
    let live = true
    setLoading(true)
    api('threads/' + encodeURIComponent(cfg.thread))
      .then(d => { if (live) setRows(d.rows.map((x: Row) => x.state === 'pending' ? {...x, state: 'error', problem: 'Yanıt yarıda kaldı. Tekrar deneyebilirsin.'} : x)) })
      .catch(() => { if (live) update({thread: ''}) })
      .finally(() => live && setLoading(false))
    return () => { live = false }
  }, [owner, cfg.thread])

  useEffect(() => { input.current?.focus() }, [cfg.thread])
  useEffect(() => { list.current?.scrollTo({top: list.current.scrollHeight}) }, [rows])
  useEffect(() => { try { sessionStorage.setItem('beyza-draft', text) } catch {} }, [text])
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (menu) setMenu(''); else close?.() } }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [menu, close])
  useEffect(() => () => rec.current?.abort?.(), [])
  // Açık menü dışına tıklanınca kapanır.
  useEffect(() => {
    if (!menu) return
    const out = (e: MouseEvent) => { if (!(e.target as Element).closest?.('.bp-pop')) setMenu('') }
    document.addEventListener('mousedown', out)
    return () => document.removeEventListener('mousedown', out)
  }, [menu])

  async function ask(row: Row, retry: boolean) {
    const from = thread.current
    // Yanıt beklenirken başka bir görüşmeye geçilirse bu görüşmenin kimliği ekrana geri yazılmaz.
    const adopt = (id: string) => { if (id && thread.current === from && id !== from) { local.current = id; thread.current = id; update({thread: id}) } }
    const wantsQuiz = (s:string) => /(?:\bquiz|\btest\b|çoktan seçmeli|soru seti|soruluk|اختبار)/iu.test(s)
    const wantsCards=(s:string)=>/flash[ -]?cards?|fla(sh|ş)[ -]?kart|(?:çalışma|bilgi|kelime|tekrar|öyrənmə|yaddaş|söz) kart|بطاقات تعليمية/iu.test(s)
    const previous=rows.filter(r=>r.id!==row.id).at(-1)
    const deckTurn=row.deckTurn || (cfg.mode==='LEVEL' && !from && wantsQuiz(row.text) &&
      /(?:\bbu(?:nu|ndan|nları|nlardan|nlar|rada)?\b|kart|flash|söz|kelime|öyrənd|öğrend|\bthese\b|\bthis\b|^quiz[?!. ]*$)/iu.test(row.text) ? lastDeck.current : undefined)
    lastDeck.current=undefined
    const quizPending=!!deckTurn || cfg.mode==='LEVEL' && (wantsQuiz(row.text) || !!(previous && !previous.answer?.quiz && wantsQuiz(previous.text) && previous.answer?.text.includes('?')))
    const cardsPending=cfg.mode==='STUDY' && (wantsCards(row.text) || (previous && !previous.answer?.flashcards && wantsCards(previous.text) && previous.answer?.text.includes('?')))
    setRows(rs => [...rs.filter(r => r.id !== row.id), {...row, deckTurn, pendingWidget:quizPending?'quiz':cardsPending?'flashcards':undefined, state: 'pending', problem: undefined, live: undefined}])
    try {
      const used = [...new Set([...notes, ...files.filter(x => x.id).map(x => x.id!)])].slice(-8)
      const r = await stream('chat/stream', {id: row.id, text: row.text, mode: cfg.mode, model: cfg.model, depth: cfg.depth, language: lang, consent, thread: from, retry, notes: deckTurn?[]:used, deck_turn:deckTurn},
        part => setRows(rs => rs.map(x => x.id === row.id ? {...x, live: (x.live || '') + part, animate: true} : x)),
        ev => { adopt(ev.thread); onSaved?.() },
        pendingWidget => setRows(rs=>rs.map(x=>x.id===row.id?{...x,pendingWidget}:x)))
      adopt(r.thread)
      const state = r.state === 'pending' ? 'error' : r.state // aynı mesaj başka sekmede hâlâ hazırlanıyor
      setRows(rs => rs.map(x => x.id === row.id ? {...x, state, answer: r.answer, live: undefined, problem: r.state === 'error' ? 'Yanıt alınamadı. Tekrar deneyebilirsin.' : r.state === 'pending' ? 'Yanıt hâlâ hazırlanıyor. Biraz sonra tekrar dene.' : undefined} : x))
      setHistory(null); onSaved?.()
    } catch (e) {
      setRows(rs => rs.map(x => x.id === row.id ? {...x, state: 'error', live: undefined, problem: (e as Error).message} : x))
    }
  }

  useEffect(()=>{
    if(cfg.mode!=='LEVEL'||cfg.thread){
      lastDeck.current=undefined
      queuedQuiz.current=null
      return
    }
    const pending=queuedQuiz.current
    if(!pending)return
    queuedQuiz.current=null
    void ask(pending,false)
  },[cfg.mode,cfg.thread])

  async function reviewQuiz(source:Row,picks:(number|null)[]) {
    const current=thread.current
    setRows(rs=>rs.map(row=>row.id===source.id?{...row,reviewing:picks,reviewError:undefined}:row))
    try {
      const [review]=await Promise.all([
        api('chat/quiz-review',{turn:source.id,thread:current,picks,
          ...(!current?{transient_quiz:source.answer?.quiz}:{})}),
        new Promise(resolve=>setTimeout(resolve,650))
      ])
      if(thread.current!==current) return
      setRows(rs=>rs.map(row=>row.id===source.id && row.answer
        ? {...row,reviewing:undefined,answer:{...row.answer,review}} : row))
      onSaved?.()
    } catch(e) {
      setRows(rs=>rs.map(row=>row.id===source.id?{...row,reviewError:(e as Error).message}:row))
    }
  }

  function send(e?: React.FormEvent) {
    e?.preventDefault()
    const t = text.trim()
    if (!t || busy) return
    if (t.startsWith('/')) { const c = matches[pick] || commands.find(x => x.cmd === t.split(/\s/)[0].toLocaleLowerCase('tr-TR')); if (c) { run(c); return } }
    if (reading) { setNote('Dosya okunuyor. Bitince gönderebilirsin.'); return }
    if (!user) { try { sessionStorage.setItem('beyza-panel-reopen', '1') } catch {} onLeave?.(); nav('/login', {state: {from: loc.pathname + loc.hash}}); return }
    if (t.length > 2000) { setNote('Mesajın 2000 karakteri geçmemeli. Kısaltıp tekrar gönder.'); return }
    setNote(''); setText('')
    ask({id: crypto.randomUUID(), text: t, state: 'pending', answer: null}, false)
  }

  function fresh(mode = cfg.mode) {
    lastDeck.current=undefined
    update({thread: '', mode}); setRows([]); setMenu(''); setNote(''); setFiles([]); input.current?.focus()
  }

  async function attach(list: FileList | File[]) {
    setMenu('')
    if (!user) { setNote('Dosya eklemek için giriş yapmalısın.'); return }
    for (const f of Array.from(list).slice(0, 8)) {
      const key = crypto.randomUUID()
      setFiles(x => [...x, {key, name: f.name}])
      try { const s = await uploadSource(f); setFiles(x => x.map(y => y.key === key ? {...y, id: s.id} : y)) }
      catch (e) { setFiles(x => x.map(y => y.key === key ? {...y, error: (e as Error).message} : y)) }
    }
    input.current?.focus()
  }
  function choose() { if (!user) { setNote('Dosya eklemek için giriş yapmalısın.'); setMenu(''); return } setMenu(''); picker.current?.click() }

  // Eğik çizgi komutları: mesaj kutusuna "/" yazınca açılır, ok tuşları ve Enter ile seçilir.
  type Command = {cmd: string, label: string, act: () => void}
  const commands: Command[] = [
    ...modeList.map(m => ({cmd: '/' + ({LEVEL: 'seviye', SUPPORT: 'destek', STUDY: 'egitim'} as const)[m.key], label: m.label + ' moduna geç', act: () => switchMode(m.key)})),
    ...depths.map(d => ({cmd: '/' + d.toLocaleLowerCase('tr-TR').replace('ı', 'i'), label: 'Yanıt düzeyi: ' + d, act: () => update({depth: d})})),
    ...models.map(([k, label]) => ({cmd: '/' + (k === 'anthropic' ? 'sonnet' : 'gpt'), label: 'Model: ' + label, act: () => update({model: k})})),
    {cmd: '/dosya', label: 'Dosya veya fotoğraf ekle', act: choose},
    {cmd: '/yeni', label: 'Yeni sohbet başlat', act: () => fresh()},
  ]
  const slash = text.startsWith('/') && !/\s/.test(text.trim()) ? text.trim().toLocaleLowerCase('tr-TR') : null
  const matches = slash === null ? [] : commands.filter(c => c.cmd.startsWith(slash) || c.label.toLocaleLowerCase('tr-TR').includes(slash.slice(1)))
  useEffect(() => setPick(0), [slash])
  function run(c: Command) { setText(''); setMenu(''); c.act(); setNote(c.label + '.'); input.current?.focus() }

  // Ctrl+U (Mac: Cmd+U): dosya veya fotoğraf ekle.
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'u') { e.preventDefault(); choose() } }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })

  function openPlus() { setMenu(menu === 'plus' ? '' : 'plus') }
  async function openHistory() {
    setMenu(menu === 'history' ? '' : 'history')
    if (user) { try { setHistory(await api('me/threads')) } catch { setHistory([]) } }
  }

  function speak() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) { setNote('Tarayıcın sesli yazmayı desteklemiyor. Mesajını klavyeyle yazabilirsin.'); return }
    if (listening) { rec.current?.stop(); return }
    const r = new SR(); rec.current = r
    r.lang = lang==='Azərbaycanca'?'az-AZ':'tr-TR'; r.interimResults = false; r.continuous = false
    r.onresult = (ev: any) => { const said = Array.from(ev.results).map((x: any) => x[0].transcript).join(' '); setText(v => (v ? v + ' ' : '') + said) }
    r.onerror = (ev: any) => setNote(ev.error === 'not-allowed' ? 'Mikrofon izni verilmedi. Tarayıcı ayarlarından izin verip tekrar dene.' : 'Ses anlaşılamadı. Tekrar dene.')
    r.onend = () => { setListening(false); input.current?.focus() }
    setNote(''); setListening(true); r.start()
  }

  const modelName = models.find(m => m[0] === cfg.model)![1]
  const empty = rows.length === 0 && !loading

  // Mod değişince açık sohbet doluysa yeni sohbet başlar (her sohbetin tek modu vardır).
  function switchMode(k: Mode, request?:Row) {
    if (k === cfg.mode) return
    setHistory(null); setConsent(false)
    const study=cfg.mode==='STUDY' && k==='LEVEL'
    const prior=request?rows.slice(0,rows.indexOf(request)):rows
    const deck=study?prior.slice().reverse().find(r=>r.answer?.flashcards):undefined
    if (rows.length || cfg.thread) fresh(k); else update({mode: k})
    lastDeck.current=deck?.id
    if(deck && request){
      queuedQuiz.current={id:crypto.randomUUID(),text:request.text,deckTurn:deck.id,state:'pending',answer:null}
    }else if(request && !text.trim())setText(request.text)
  }

  return <div className="chat-view">
    {live && user && <Live key={user.id} mode={cfg.mode} close={()=>{setLive(false);input.current?.focus()}}/>}
    {historyMenu && user && <div className="bp-pop bp-history">
      <button type="button" className="ghost-icon" aria-label={ui("Geçmiş sohbetler")} title={ui("Geçmiş sohbetler")} aria-haspopup="menu" aria-expanded={menu === 'history'} onClick={openHistory}><I.Bubble size={20} /></button>
      {menu === 'history' && <div className="bp-menu left down" role="menu" aria-label={ui("Geçmiş sohbetler")}>
        <button type="button" role="menuitem" onClick={() => fresh()}>{ui("+ Yeni sohbet")}</button>
        <p className="bp-menu-title">{ui("Geçmiş sohbetler")}</p>
        {history === null && <p className="bp-menu-note">{ui("Yükleniyor…")}</p>}
        {history && history.length === 0 && <p className="bp-menu-note">{ui("Kayıtlı sohbet yok.")}</p>}
        {history && history.slice(0, 12).map(h => <button key={h.id} type="button" role="menuitem" aria-current={cfg.thread === h.id ? 'true' : undefined} onClick={() => { setMenu(''); update({thread: h.id, ...((h as any).mode ? {mode: (h as any).mode} : {})}) }}>{h.title}</button>)}
      </div>}
    </div>}
    {user && <div className="mode-switch"><Credits key={user.id}/><div role="radiogroup" aria-label={ui("Yanıt modu")}>
      {modeList.map(m => <button key={m.key} type="button" role="radio" aria-checked={cfg.mode === m.key} className={'mode-btn' + (cfg.mode === m.key ? ' on' : '')} aria-label={ui(m.label) + '. ' + ui(m.hint)} data-tip={ui(m.label)} disabled={busy} onClick={() => switchMode(m.key)}><m.Icon /></button>)}
    </div></div>}
    <div className="bp-body" ref={list}>
      {loading && <p className="bp-status" role="status">{ui("Sohbet yükleniyor…")}</p>}
      {empty && <div className="bp-welcome">
        {user
          ? <BeyzaIntro title={ui("Hoş geldiniz!")} />
          : <>
            <p className="bp-mark"><Wordmark /></p>
            <h2 className="bp-guest">{ui("Beyza'yı kullanmak için giriş yapmanız gerekli")}</h2>
            <p className="bp-guest-links"><Link className="btn btn-outline-dark" to="/login" state={{from: loc.pathname}} onClick={onLeave}>{ui("Giriş yap")}</Link><Link className="btn btn-red" to="/register" onClick={onLeave}>{ui("Kaydol")}</Link></p>
          </>}
        {user && cfg.mode==='STUDY' && !text.trim() && <button className="fc-create" type="button" onClick={()=>{
          setText(lang==='Azərbaycanca'?'Bu mövzuda yaddaş kartları hazırla — ':'Bu konuda çalışma kartları hazırla — ')
          input.current?.focus()
        }}><I.Cards size={17}/>{lang==='Azərbaycanca'?'Yaddaş kartları hazırla':'Çalışma kartları hazırla'}</button>}
        {user && <p className="bp-mode">{ui(modeList.find(m => m.key === cfg.mode)!.label)} {ui("modu")}</p>}
      </div>}
      {rows.map(r => <Fragment key={r.id}><div className="bp-turn">
        <p className="bp-user">{r.text}</p>
        {r.state === 'pending' && r.pendingWidget==='quiz' && <QuizSkeleton />}
        {r.state === 'pending' && r.pendingWidget==='flashcards' && <DeckSkeleton />}
        {r.state === 'pending' && !r.pendingWidget && !r.live && <p className="bp-status" role="status">{ui("Beyza düşünüyor…")}</p>}
        {r.state === 'removed' && <p className="bp-answer muted">{ui("Erişim kaldırıldı.")}</p>}
        {/* Akan ve biten yanıt aynı öğede kalır; böylece akış bitince sözcükler yeniden canlanmaz. */}
        {(r.state === 'pending' && !r.pendingWidget && r.live || r.state === 'done' && r.answer) && <div className={'bp-answer' + (r.answer?.urgent ? ' urgent' : '')} role={r.answer?.urgent ? 'alert' : undefined} aria-busy={r.state === 'pending'}>
          <Words text={r.state === 'pending' ? r.live! : r.answer!.text} live={r.state === 'pending'} animate={r.animate} />
          {r.answer?.switchTo && <button type="button" className="btn btn-red" disabled={busy}
            onClick={()=>{
              const target=r.answer?.switchTo
              if(!target) return
              switchMode(target,r)
              input.current?.focus()
            }}>{modeList.find(m=>m.key===r.answer?.switchTo)?.label} {ui("moduna geç")}</button>}
          {r.state === 'done' && r.answer?.flashcards && <Flashcards deck={r.answer.flashcards}/>}
          {r.state === 'done' && r.answer?.quiz && <QuizCard quiz={r.answer.quiz}
            completed={r.answer.review?.picks ?? r.reviewing}
            onFinish={picks=>reviewQuiz(r,picks)}/>}
          {r.state === 'done' && r.answer?.refs && r.answer.refs.length > 0 && <p className="bp-refs">{ui("Kaynak sayfa:")} {r.answer.refs.join(', ')}</p>}
          {r.state === 'done' && r.answer?.course && <Link className="text-link" to={'/courses/' + encodeURIComponent(r.answer.course)}>{ui("Önerilen derse git")}</Link>}
          {r.state==='done' && r.answer && (r.answer.credits!=null || r.answer.local) && <Cost amount={r.answer.credits??0}/>}
        </div>}
        {r.state === 'error' && <div className="bp-error" role="alert">
          <span>{r.problem || 'Yanıt alınamadı.'}</span>
          <button type="button" className="text-link" onClick={() => ask(r, true)}>{ui("Tekrar dene")}</button>
        </div>}
      </div>
      {(r.reviewing || r.answer?.review) && <article className="bp-turn quiz-review" aria-label={ui("Beyza quiz analizi")}>
        {r.answer?.review ? <div className="bp-answer"><Words text={r.answer.review.text} animate={r.animate}/><Cost amount={r.answer.review.credits??0}/>{r.answer.review.local && <small>Yerel değerlendirme</small>}</div>
          : r.reviewError ? <div className="bp-error" role="alert">{r.reviewError}
            <button type="button" className="text-link" onClick={()=>reviewQuiz(r,r.reviewing!)}>{ui("Tekrar dene")}</button>
          </div> : <p className="bp-status" role="status">{ui("Beyza sonuçlarını analiz ediyor…")}</p>}
      </article>}
      </Fragment>)}
    </div>

    <form className="bp-compose" onSubmit={send}>
      {note && <p className="bp-note" role="alert">{note}</p>}
      {user && notes.length > 0 && <p className="bp-using">{notes.length} {ui("kaynak bu sohbette kullanılıyor")}</p>}
      {cfg.mode==='SUPPORT' && user && <Link className="text-link" to="/community/support" onClick={onLeave}>{lang==='Azərbaycanca'?'Mütəxəssisə müraciət et':'Bir uzmana ulaş'}</Link>}
      {cfg.mode === 'SUPPORT' && user && <label className="bp-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> {ui("Bu görüşmede mesajımı seçtiğim dış yapay zekâ sağlayıcısına göndermeyi kabul ediyorum.")}</label>}
      {matches.length > 0 && <div className="slash-menu" role="listbox" id="bp-slash" aria-label={ui("Eğik çizgi komutları")}>
        {matches.map((c, i) => <button key={c.cmd} type="button" role="option" id={'bp-cmd-' + i} aria-selected={i === pick} className={i === pick ? 'on' : ''} onMouseEnter={() => setPick(i)} onClick={() => run(c)}><code>{c.cmd}</code><span>{c.label}</span></button>)}
      </div>}
      <div className="bp-box">
        {files.length > 0 && <ul className="bp-files" aria-label={ui("Eklenen dosyalar")}>
          {files.map(x => <li key={x.key} className={x.error ? 'bad' : ''}>
            <I.Doc size={15} /><span className="name">{x.name}</span>
            <span className="state" role={x.error ? 'alert' : 'status'}>{x.error || (x.id ? 'Eklendi' : 'Okunuyor…')}</span>
            <button type="button" aria-label={x.name + ' dosyasını kaldır'} onClick={() => setFiles(f => f.filter(y => y.key !== x.key))}><I.Close /></button>
          </li>)}
        </ul>}
        <label htmlFor="bp-text" className="sr-only">Mesajın</label>
        <textarea id="bp-text" ref={input} rows={1} value={text} placeholder={cfg.mode==='LEVEL'?ui("Hangi konuda seviyeni ölçelim?"):cfg.mode==='SUPPORT'?ui('Neler hissediyorsun?'):ui('Hangi konuyu öğrenmek istersin?')} maxLength={4000}
          role={matches.length ? 'combobox' : undefined} aria-expanded={matches.length ? true : undefined} aria-controls={matches.length ? 'bp-slash' : undefined} aria-activedescendant={matches.length ? 'bp-cmd-' + pick : undefined}
          onChange={e => { setText(e.target.value); if (note) setNote('') }}
          onPaste={e => { if (e.clipboardData.files.length) { e.preventDefault(); attach(e.clipboardData.files) } }}
          onKeyDown={e => {
            if (matches.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); setPick(p => (p + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length); return }
            if (matches.length && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setText(''); return }
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() }
          }} />
        <input ref={picker} type="file" hidden multiple accept={ACCEPT} onChange={e => { if (e.target.files) attach(e.target.files); e.target.value = '' }} />
        <div className="bp-tools">
          <div className="bp-pop">
            <button type="button" className="bp-plus" aria-label={ui("Ekle ve komutlar")} aria-haspopup="menu" aria-expanded={menu === 'plus'} onClick={openPlus}><I.Plus /></button>
            {menu === 'plus' && <div className="plus-menu" role="menu" aria-label={ui("Ekle")}
              onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role=menuitem]')]; const i = items.indexOf(document.activeElement as HTMLElement); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus() } }}>
              <button type="button" role="menuitem" autoFocus onClick={choose}><I.Clip /><span>{ui("Dosya veya fotoğraf ekle")}</span><kbd>Ctrl+U</kbd></button>
              <button type="button" role="menuitem" onClick={() => { setMenu(''); setText('/'); input.current?.focus() }}><I.Slash /><span>{ui("Eğik çizgi komutları")}</span></button>
            </div>}
          </div>
          <span className="bp-grow" />
          <div className="bp-pop">
            <button type="button" className="bp-model" aria-label={'Model ve yanıt düzeyi: ' + modelName + ', ' + cfg.depth} aria-expanded={menu === 'model'} onClick={() => setMenu(menu === 'model' ? '' : 'model')}>
              {modelName} <span>{ui(cfg.depth)}</span>
            </button>
            {menu === 'model' && <div className="bp-menu right" role="menu">
              <p className="bp-menu-title">Model</p>
              {models.map(([k, label]) => <button key={k} type="button" role="menuitemradio" aria-checked={cfg.model === k} onClick={() => update({model: k})}>{label}{cfg.model === k && <span aria-hidden="true"> ✓</span>}</button>)}
              <p className="bp-menu-title">{ui("Yanıt düzeyi")}</p>
              {depths.map(d => <button key={d} type="button" role="menuitemradio" aria-checked={cfg.depth === d} onClick={() => { update({depth: d}); setMenu('') }}>{ui(d)}{cfg.depth === d && <span aria-hidden="true"> ✓</span>}</button>)}
            </div>}
          </div>
          {text.trim()
            ? <button type="submit" className="bp-icon bp-send" aria-label={ui("Gönder")} disabled={busy}><I.Send /></button>
            : <button type="button" className={'bp-icon' + (listening ? ' on' : '')} aria-label={listening ? ui("Dinlemeyi durdur") : ui("Sesle yaz")} aria-pressed={listening} onClick={speak}><I.Mic /></button>}
          <button className="bp-plus live-open" type="button" aria-label={lang==='Azərbaycanca'?'Canlı rejim':'Canlı Mod'} title="GPT-Live · OpenAI" disabled={busy} onClick={()=>{
            if(!user){nav('/login');return}
            if(cfg.mode==='SUPPORT'&&!consent){setNote(lang==='Azərbaycanca'?'Əvvəlcə səsli dəstək üçün razılıq ver.':'Önce destek görüşmesi için onay ver.');return}
            rec.current?.abort(); setMenu(''); window.dispatchEvent(new Event('live-open')); setLive(true)
          }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/></svg></button>
        </div>
      </div>
    </form>
  </div>
}

// Yan panel: ekranın sağ %35'i, sayfa sola daralır.
export function BeyzaPanel({close}: {close: () => void}) {
  const ui = useUi()

  const {cfg, update} = useChat()
  useEffect(() => { document.documentElement.classList.add('panel-open'); return () => document.documentElement.classList.remove('panel-open') }, [])
  return <aside id="yan-panel" className="beyza-panel" aria-label={ui("Beyza asistan paneli")}>
    <div className="bp-top">
      <button type="button" className="bp-icon" aria-label={ui("Yan paneli kapat")} title={ui("Paneli kapat")} onClick={close}><I.PanelLeft /></button>
      {cfg.thread && <button type="button" className="bp-new" onClick={() => update({thread: ''})}>{ui("Yeni sohbet")}</button>}
    </div>
    <ChatView cfg={cfg} update={update} close={close} onLeave={close} />
  </aside>
}

// Yanıt metni sözcük sözcük. Akış sırasında yalnız tamamlanmış sözcükler gösterilir; her yeni sözcük
// bulanıklıktan netleşip belirerek gelir (style.css .w). Anahtarlar sabit olduğundan eski sözcükler yeniden oynamaz.
function Words({text, live = false, animate = live}: {text: string, live?: boolean, animate?: boolean}) {
  const paras = text.replace(/\r/g, '').split(/\n+/)
  let shown = paras
  if (live) {
    const last = paras[paras.length - 1], cut = last.search(/\S+$/)
    shown = [...paras.slice(0, -1), cut < 0 ? last : last.slice(0, cut)]
  }
  return <>{shown.map((p, pi) => p.trim() || !live ? <p key={pi}>{p.split(/(\s+)/).map((w, wi) => /^\s+$/.test(w) || !w ? w : animate ? <span key={wi} className="w">{w}</span> : w)}</p> : null)}</>
}
