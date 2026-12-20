import {useUi} from './locale'
import {useEffect, useState} from 'react'
import {Link, useSearchParams} from 'react-router-dom'
import {api} from './api'
import {CourseCatalog} from './courses'
import {AppShell} from './dashboard'
import {SiteHeader} from './landing'
import {useSession} from './session'

export type Resource = {author:string,minutes:number,popularity:number,kind:string, id: string, title: string, topic: string, level: string, desc: string}

function Page({children,search=false}: {children: React.ReactNode,search?:boolean}) {
  const {user} = useSession()
  const content = <section className={search?"header-page resource-results":"header-page"}>{children}</section>
  return user ? <AppShell>{content}</AppShell> : <><SiteHeader /><main>{content}</main></>
}

export function ResourceSearch({courses=false}:{courses?:boolean}) {
  const ui = useUi()

  const [params] = useSearchParams()
  const query = (params.get('q') || params.get('topic') || '').trim()
  const [items, setItems] = useState<Resource[]>()
  const [error, setError] = useState(''), [attempt, retry] = useState(0)
  const {user} = useSession()
  useEffect(() => {
    let active = true
    setError('')
    api('public/resources').then(rows => { if (active) setItems(rows) })
      .catch(e => { if (active) setError(e.message) })
    return () => { active = false }
  }, [attempt])
  const results = items?.filter(r => [r.title, r.topic, r.level].join(' ').toLocaleLowerCase('tr-TR').includes(query.toLocaleLowerCase('tr-TR')))
  if(courses) {
    const catalog=<CourseCatalog items={items} error={error} retry={()=>retry(n=>n+1)} />
    return user ? <AppShell>{catalog}</AppShell> : <><SiteHeader />{catalog}</>
  }
  return <Page search>
    <h1>{ui("Kaynak arama")}</h1>
    {query && <p>{ui("Aranan ifade:")} {query}</p>}
    {error ? <p role="alert">{error} <button onClick={() => retry(n => n + 1)}>{ui("Tekrar dene")}</button></p>
      : !results ? <p role="status">{ui("Kaynaklar yükleniyor…")}</p>
      : results.length === 0 ? <p>{ui("Kaynak bulunamadı. Başka bir konu arayın.")}</p>
      : <ul>{results.map(r => <li key={r.id}><h2>{r.title}</h2><p>{r.topic} · {r.level}</p><p>{r.desc}</p>
        {user ? !r.id.startsWith("sunum-ders-") ? <ResourceContent id={r.id}/> : <Link className="result-open" to={"/courses/"+encodeURIComponent(r.id)}>{ui("Dersi aç")}</Link> : <Link className="result-open" to="/login">{ui("Giriş yap")}</Link>}</li>)}</ul>}
  </Page>
}

function ResourceContent({id}: {id: string}) {
  const ui = useUi()

  const [media,setMedia] = useState(''), [kind,setKind] = useState('')
  const [pages, setPages] = useState<string[]>(), [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function open() {
    setBusy(true); setError('')
    try { const resource=await api('resources/' + encodeURIComponent(id)); setPages(resource.pages); setKind(resource.kind); setMedia(resource.media || '') }
    catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  return <>{error && <p role="alert">{error}</p>}
    <button disabled={busy} aria-expanded={!!pages} onClick={() => pages ? setPages(undefined) : open()}>
      {pages ? ui("Kaynağı kapat") : busy ? 'Yükleniyor…' : 'Dersi aç'}
    </button>{pages && media && (kind==='Video'?<video controls preload="metadata" aria-label={ui("Ders videosu")} style={{display:'block',maxWidth:'100%'}} src={media}/>:<audio controls preload="metadata" aria-label={ui("Ders kaydı")} src={media}/>)}{pages?.map((page, i) => <p key={i}>{page}</p>)}</>
}

export function HelpPage() {
  const ui = useUi()

  return <Page><h1>{ui("Yardım")}</h1>
    <h2>{ui("Bir konu nasıl aranır?")}</h2><p>{ui("Üst çubuğa bir kurs adı veya konu yazıp Enter tuşuna basın.")}</p>
    <h2>{ui("Beyza'nın yanıt dilini nasıl değiştiririm?")}</h2><p>{ui("Dünya simgesinden tercih ettiğiniz dili seçin. Sonraki mesajınıza Beyza bu dilde yanıt verir.")}</p>
    <h2>{ui("Kaynaklarımla nasıl çalışırım?")}</h2><p>{ui("Giriş yaptıktan sonra sohbet panelinde Kaynak ekle düğmesini kullanın. Eklediğiniz kaynağı seçip Beyza’ya sorunuzu yazın.")}</p>
    <Link to="/">{ui("Ana sayfaya dön")}</Link>
  </Page>
}
