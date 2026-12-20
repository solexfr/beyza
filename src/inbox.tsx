import {useUi} from './locale'
import {useEffect, useRef, useState} from 'react'
import {Link} from 'react-router-dom'
import {api} from './api'
import {QuestionText} from './question-text'
import {Bell, Mentors, Quiz, Doc} from './icons'

type Notice = {id:string,title:string,unread:number,result:number,created:number|null,offer?:Offer}
type Offer = {channel:string,mentor:string,alias:string,id:string,unread:number,sender:boolean,state:string,created:number|null}
type Result = {kind:string,day:string,score:number,body:string,answer:string,feedback:string,simplified:string}

function elapsed(created:number) {
  const minutes=Math.max(0,Math.floor((Date.now()/1000-created)/60))
  if(minutes<1) return 'Şimdi'
  if(minutes<60) return minutes+' dk önce'
  if(minutes<1440) return Math.floor(minutes/60)+' sa önce'
  if(minutes<2880) return 'Dün'
  return new Date(created*1000).toLocaleDateString('tr-TR')
}

function offerText(o:Offer) {
  if(o.state==='offered') return o.sender?'Davetine yanıt bekleniyor.':'Bir mentor seni çalışma grubuna davet ediyor.'
  if(o.state==='asked') return o.sender?'Bir öğrenci mentorluk talebinde bulundu.':'Talebin öğretmene iletildi.'
  if(o.state==='accepted') return 'Mentor daveti kabul edildi.'
  if(o.state==='expired') return 'Bu davetin süresi doldu.'
  if(o.state==='withdrawn') return 'Davet geri çekildi.'
  return 'Talep reddedildi.'
}

export function Inbox() {
  const ui = useUi()

  const box=useRef<HTMLDivElement>(null)
  const bell=useRef<HTMLButtonElement>(null)
  const [visible,show]=useState(false)
  const [all,expand]=useState(false)
  const [count,setCount]=useState(0)
  const [notices,setNotices]=useState<Notice[]>([])
  const [result,setResult]=useState<Result>()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  useEffect(()=>{
    if(visible){
      const outside=(e:Event)=>{if(!box.current?.contains(e.target as Node))show(false)}
      const escape=(e:KeyboardEvent)=>{
        if(e.key==='Escape'){show(false);bell.current?.focus()}
      }
      document.addEventListener('pointerdown',outside)
      document.addEventListener('focusin',outside)
      document.addEventListener('keydown',escape)
      return ()=>{
        document.removeEventListener('pointerdown',outside)
        document.removeEventListener('focusin',outside)
        document.removeEventListener('keydown',escape)
      }
    }
    let live=true
    async function poll(){
      if(document.hidden) return
      try {
        const data=await api('inbox/count')
        if(live) setCount(data.count)
      } catch { /* Opening the inbox allows an immediate retry. */ }
    }
    poll()
    const timer=setInterval(poll,20000)
    window.addEventListener('inbox-refresh',poll)
    window.addEventListener('focus',poll)
    return ()=>{live=false;clearInterval(timer);window.removeEventListener('inbox-refresh',poll);window.removeEventListener('focus',poll)}
  },[visible])

  async function load(action?:string){
    setBusy(true);setError('');setResult(undefined)
    try {
      if(action){await api(action,{});window.dispatchEvent(new Event('community-refresh'))}
      const data=await api('inbox')
      const messages:Notice[]=[...data.notices,...data.offers.map((o:Offer)=>({
        id:o.id,unread:o.unread,title:o.sender?'Mentorluk talebi':'Mentor daveti',result:0,created:o.created,offer:o
      }))]
      messages.sort((a,b)=>Number(b.unread)-Number(a.unread)||(b.created||0)-(a.created||0))
      setNotices(messages)
      setCount(messages.filter(n=>n.unread).length)
    } catch(e){setError((e as Error).message)}
    finally{setBusy(false)}
  }
  async function open(n:Notice){
    setBusy(true);setError('')
    try {
      setResult(await api('school/results/'+n.id,{}))
      setNotices(rows=>rows.map(row=>row.id===n.id?{...row,unread:0}:row))
      if(n.unread) setCount(c=>Math.max(0,c-1))
    } catch(e){setError((e as Error).message)}
    finally{setBusy(false)}
  }

  return <div className="inbox-wrap" ref={box}>
    <button ref={bell} className="icon-link inbox-bell" type="button" aria-label={'Bildirimler, '+count+' okunmamış'}
      aria-haspopup="dialog" aria-expanded={visible} aria-controls="notifications"
      onClick={()=>{
        show(!visible)
        if(!visible){expand(false);void load()}
      }}>
      <Bell/>{count>0 && !visible && <span>{count}</span>}
    </button>
    {visible && <section id="notifications" role="dialog" className="inbox-dialog" aria-labelledby="inbox-title">
      <header><h2 id="inbox-title">{result?ui("Sonuç özeti"):ui("Bildirimler")}
        {!result && count>0 && <span>{count}</span>}</h2>
        {result?<button className="text-link" onClick={()=>setResult(undefined)}>{ui("Bildirimlere dön")}</button>:
          <button className="text-link" disabled={busy||!count} onClick={()=>load('inbox/read')}>{ui("Tümünü okundu işaretle")}</button>}
      </header>
      <div className="inbox-content">
        {error && <p role="alert">{error} <button className="text-link" onClick={()=>load()}>{ui("Yenile")}</button></p>}
        {busy ? <p role="status">{ui("Yükleniyor…")}</p> : result ? <div className="inbox-recap">
          <p>{result.kind} · {result.day} · {result.score}/100</p>
          <h3>{ui("Soru")}</h3><QuestionText body={result.body} simplified={result.simplified}/>
          <h3>{ui("Yanıtın")}</h3><p>{result.answer}</p>
          {result.feedback && <><h3>{ui("Öğretmen geri bildirimi")}</h3><p>{result.feedback}</p></>}
        </div> : <>
          {!notices.length && !error && <p>{ui("Henüz bildirimin yok.")}</p>}
          {(all?notices:notices.slice(0,4)).map(n=>{
            const o=n.offer
            const actionable=o && o.state===(o.sender?'asked':'offered')
            const Icon=n.result?Quiz:o?Mentors:Doc
            return <article className={'inbox-row'+(n.unread?' unread':'')} key={n.id}>
              <span className="notice-icon"><Icon size={20}/></span>
              <div>
                <div className="notice-title"><h3>{ui(n.title)}</h3>
                  {n.created && <time dateTime={new Date(n.created*1000).toISOString()}>{elapsed(n.created)}</time>}
                </div>
                {n.result?<p>{ui("Öğretmenin değerlendirmeni onayladı. Puanını ve yanıtını inceleyebilirsin.")}</p>:o?<p>{o.sender?o.alias:o.mentor} · {offerText(o)}</p>:null}
                {n.title.startsWith("Ebeveyn bağlantısı")&&<Link to="/settings/family">{ui("Ebeveyn kontrolü")}</Link>}
                {n.title.endsWith("Okul takibinde inceleyebilirsiniz.")&&<Link to="/school">{ui("Okul takibi")}</Link>}
                {!!n.result && <button className="notice-action primary" onClick={()=>open(n)}>{ui("Sonucu görüntüle")}</button>}
                {!n.result&&!o&&!!n.unread&&<button className="notice-action" onClick={()=>load('inbox/read/'+n.id)}>Okundu işaretle</button>}
                {o&&<Link className="notice-action" onClick={()=>show(false)} to="/community/offers">Ayrıntılar</Link>}
                {/ehberlik/.test(n.title)&&<Link onClick={()=>show(false)} to="/community/support">Rehberlik</Link>}
                {n.title.startsWith("Kanal")&&<Link onClick={()=>show(false)} to="/community/joined">Kanallarım</Link>}
                {n.title.startsWith("İnceleme")&&<Link onClick={()=>show(false)} to="/community/review">İncele</Link>}
                {actionable && <>
                  <button className="notice-action primary" onClick={()=>load('offers/'+n.id+'/accept')}>{ui("Kabul et")}</button>
                  <button className="notice-action" onClick={()=>load('offers/'+n.id+'/decline')}>{ui("Reddet")}</button>
                </>}
              </div>
            </article>
          })}
        </>}
      </div>
      {!result && notices.length>0 && <button className="inbox-footer" onClick={()=>{expand(!all);if(!all)void load()}}>
        {all?ui("Son bildirimleri gör"):ui("Tüm bildirimleri gör")}
      </button>}
    </section>}
  </div>
}
