import {useUi} from './locale'
import {useState} from 'react'
import {Link} from 'react-router-dom'
import type {Resource} from './header-pages'
import {Doc, Search} from './icons'
import './courses.css'

const formats=['Tümü','Video','Sesli','Yazılı']
const covers=['kesir','ritim','ana-fikir','alan','perde','olcu']
const seconds:Record<string,number>={kesir:9,alan:9,ritim:7,perde:5}
const slug=(r:Resource)=>r.id.slice('sunum-ders-'.length)
export const format=(r:Resource)=>r.kind==='Ses'?'Sesli':r.kind==='Video'?'Video':'Yazılı'
const action=(r:Resource)=>r.kind==='Ses'?'Dinle':r.kind==='Video'?'İzle':'Oku'

export function FormatIcon({name}:{name:string}) {
  if(name==='Tümü') return null
  if(name==='Yazılı') return <Doc size={16}/>
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    {name==='Video'?<><circle cx="12" cy="12" r="10"/><path d="M10 8v8l6-4z" fill="currentColor"/></>:<path d="M3 16v-4a9 9 0 0 1 18 0v4M3 14h4v7H5q-2 0-2-2zM21 14h-4v7h2q2 0 2-2z"/>}
  </svg>
}

export function CourseCatalog({items,error,retry}:{items?:Resource[],error:string,retry:()=>void}) {
  const ui = useUi()

  const [kind,setKind]=useState('Tümü'),[topic,setTopic]=useState('Tümü'),[query,search]=useState('')
  const [levels,setLevels]=useState<string[]>([]),[order,sort]=useState('popular')
  const courses=(items||[]).filter(r=>r.id.startsWith('sunum-ders-'))
  const topics=['Tümü',...new Set(courses.map(r=>r.topic))]
  const visible=courses.filter(r=>(kind==='Tümü'||format(r)===kind)&&(topic==='Tümü'||r.topic===topic)
    && (!levels.length||levels.includes(r.level)) && [r.title,r.topic,r.author].join(' ').toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr')))
  if(order==='popular') visible.sort((a,b)=>b.popularity-a.popularity||covers.indexOf(slug(a))-covers.indexOf(slug(b)))
  if(order==='title') visible.sort((a,b)=>a.title.localeCompare(b.title,'tr'))
  function reset(){setKind('Tümü');setTopic('Tümü');setLevels([]);search('')}
  const formatButtons=formats.map(f=><button key={f} aria-pressed={kind===f} onClick={()=>setKind(f)}><FormatIcon name={f}/>{ui(f)}</button>)
  return <div className="catalog">
    <aside className="catalog-filters"><h2>Kurslar</h2>
      <div className="format-filter"><h3>Format</h3>{formatButtons}</div>
      <div><h3>{ui("Konu Alanları")}</h3>{topics.map(t=><button key={t} aria-pressed={topic===t} onClick={()=>setTopic(t)}>{ui(t)}</button>)}</div>
      <div><h3>{ui("Seviye")}</h3>{[...new Set(courses.map(r=>r.level))].map(level=><label key={level}>
        <input type="checkbox" checked={levels.includes(level)} onChange={e=>setLevels(e.target.checked?[...levels,level]:levels.filter(v=>v!==level))}/>{ui(level)}
      </label>)}</div>
    </aside>
    <section className="catalog-main">
      <header><div><h1>{ui("Mevcut Kurslar")}</h1><p>{ui("Video, sesli ve yazılı kurslarla kendi hızında öğren.")}</p></div>
        <label><Search/><input type="search" placeholder={ui("Kurs veya konu ara...")} aria-label={ui("Kurslarda ara")} value={query} onChange={e=>search(e.target.value)}/></label>
        <select aria-label="Kursları sırala" value={order} onChange={e=>sort(e.target.value)}>
          <option value="popular">{ui("Sırala: Popüler")}</option><option value="title">{ui("Sırala: A–Z")}</option><option value="recent">{ui("Sırala: En yeni")}</option>
        </select>
      </header>
      <div className="catalog-tabs">{formatButtons}</div>
      {error?<p role="alert">{error} <button onClick={retry}>{ui("Tekrar dene")}</button></p>:!items?<p role="status">{ui("Kurslar yükleniyor…")}</p>:!visible.length?<p>{ui("Kurs bulunamadı.")} <button onClick={reset}>{ui("Filtreleri temizle")}</button></p>:
      <div className="course-grid">{visible.map(r=>{
        const index=covers.indexOf(slug(r)),duration=seconds[slug(r)]
        return <article key={r.id} className="course-card">
          <div className="course-cover" style={{backgroundPosition:(index%3)*50+'% '+(index>=3?'91%':'9%')}}>
            <span><FormatIcon name={format(r)}/>{ui(format(r))}</span>
            <span className="course-level">{ui(r.level)}</span>
            <span>{duration?duration+' sn':r.minutes+' dk okuma'}</span>
          </div>
          <div className="course-info"><span>{r.topic}</span><h2>{r.title}</h2>
            <footer><span>{r.author}</span><Link to={'/courses/'+r.id} aria-label={ui(action(r))+' · '+r.title}>{ui(action(r))}</Link></footer>
          </div>
        </article>
      })}</div>}
    </section>
  </div>
}
