import {useUi} from './locale'
import {useEffect, useState} from 'react'
import {Link, useSearchParams} from 'react-router-dom'
import {api} from './api'
import {CourseCatalog, format} from './courses'
import {AppShell} from './dashboard'
import {SiteHeader} from './landing'
import {useSession} from './session'

export type Resource = {author:string,minutes:number,popularity:number,kind:string, id: string, title: string, topic: string, level: string, desc: string}

function Page({children,search=false}: {children: React.ReactNode,search?:boolean}) {
  const {user} = useSession()
  const content = <section className={search?"header-page resource-results":"header-page"}>{children}</section>
  return user ? <AppShell>{content}</AppShell> : <><SiteHeader /><main>{content}</main></>
}

const resultFilters = ['Tümü', 'Video', 'Sesli', 'Yazılı'] as const
type ResultFilter = (typeof resultFilters)[number]
type SortMode = 'relevance' | 'popular' | 'title'

const covers = ['kesir','ritim','ana-fikir','alan','perde','olcu']
const seconds: Record<string,number> = {kesir:9,alan:9,ritim:7,perde:5}
const slug = (r:Resource) => r.id.slice('sunum-ders-'.length)
const action = (r:Resource) => r.kind==='Ses'?'Dinle':r.kind==='Video'?'İzle':'Oku'

export function ResourceSearch({courses=false}:{courses?:boolean}) {
  const ui = useUi()

  const [params] = useSearchParams()
  const query = (params.get('q') || params.get('topic') || '').trim()
  const [items, setItems] = useState<Resource[]>()
  const [filter, setFilter] = useState<ResultFilter>('Tümü')
  const [sort, setSort] = useState<SortMode>('relevance')
  const [error, setError] = useState(''), [attempt, retry] = useState(0)
  const {user} = useSession()
  useEffect(() => {
    let active = true
    setError('')
    api('public/resources').then(rows => { if (active) setItems(rows) })
      .catch(e => { if (active) setError(e.message) })
    return () => { active = false }
  }, [attempt])
  const needle = query.toLocaleLowerCase('tr-TR')
  const courseItems = items?.filter(r => r.id.startsWith('sunum-ders-'))
  const matched = courseItems?.filter(r => [r.title, r.topic, r.level, r.author].join(' ').toLocaleLowerCase('tr-TR').includes(needle))
  const filtered = matched?.filter(r => filter === 'Tümü' || format(r) === filter)
  const results = filtered ? [...filtered] : undefined
  if (results && sort === 'popular') results.sort((a, b) => (b.popularity || 0) - (a.popularity || 0) || covers.indexOf(slug(a)) - covers.indexOf(slug(b)))
  if (results && sort === 'title') results.sort((a, b) => a.title.localeCompare(b.title, 'tr'))
  if(courses) {
    const catalog=<CourseCatalog items={items} error={error} retry={()=>retry(n=>n+1)} />
    return user ? <AppShell>{catalog}</AppShell> : <><SiteHeader />{catalog}</>
  }
  return <Page search>
    <div className="res-head">
      <h1>{ui("Kaynak arama")}</h1>
      {results && <span className="res-count">{results.length} {ui("sonuç")}</span>}
    </div>
    {query && <p className="res-query">{ui("Aranan ifade:")} <span>{query}</span></p>}
    <div className="res-toolbar">
      <div className="res-tabs" role="tablist" aria-label={ui("Kaynak türleri")}>
        {resultFilters.map(f => (
          <button key={f} type="button" role="tab" aria-selected={filter === f} className={filter === f ? 'res-tab active' : 'res-tab'} onClick={() => setFilter(f)}>{ui(f)}</button>
        ))}
      </div>
      <label className="res-sort">
        <select aria-label={ui("Sonuçları sırala")} value={sort} onChange={e => setSort(e.target.value as SortMode)}>
          <option value="relevance">{ui("Sırala: İlgililik")}</option>
          <option value="popular">{ui("Sırala: Popüler")}</option>
          <option value="title">{ui("Sırala: A–Z")}</option>
        </select>
      </label>
    </div>
    {error ? <p role="alert">{error} <button type="button" className="res-tab" onClick={() => retry(n => n + 1)}>{ui("Tekrar dene")}</button></p>
      : !results ? <p role="status" className="res-status">{ui("Kaynaklar yükleniyor…")}</p>
      : results.length === 0 ? <p className="res-empty">{ui("Kurs bulunamadı.")}{filter !== 'Tümü' && <> <button type="button" className="res-tab" onClick={() => setFilter('Tümü')}>{ui("Filtreleri temizle")}</button></>}</p>
      : <div className="course-grid res-grid">{results.map(r => {
          const index = covers.indexOf(slug(r))
          const duration = seconds[slug(r)]
          return <article key={r.id} className="course-card">
            <div className="course-cover" style={{backgroundPosition:(index%3)*50+'% '+(index>=3?'91%':'9%')}}>
              <span>{ui(format(r))}</span>
              <span className="course-level">{ui(r.level)}</span>
              <span>{duration ? duration + ' sn' : r.minutes + ' dk okuma'}</span>
            </div>
            <div className="course-info">
              <span>{r.topic}</span>
              <h2>{r.title}</h2>
              <footer>
                <span>{r.author}</span>
                <Link to={user ? '/courses/' + encodeURIComponent(r.id) : '/login'} aria-label={(user ? ui(action(r)) : ui('Giriş yap')) + ' · ' + r.title}>
                  {user ? ui(action(r)) : ui('Giriş yap')}
                </Link>
              </footer>
            </div>
          </article>
        })}</div>}
  </Page>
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
