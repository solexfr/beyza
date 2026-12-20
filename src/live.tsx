import {Cost} from './credits'
import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {Link} from 'react-router-dom'
import {HeaderTools,Wordmark} from './landing'
import {Arrow,Mic,Playback,Download,Plus,Pencil} from './icons'
import {useText} from './prefs'
import {connectLive,type Line} from './live-audio'
import './live.css'

const label=(title:string)=>({title,'aria-label':title})
const time=(ms:number)=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')
export function Live({mode,close}:{mode:string,close:()=>void}){
 const t=useText(),dialog=useRef<HTMLDialogElement>(null),call=useRef<ReturnType<typeof connectLive>|null>(null)
 const [phase,state]=useState<'connecting'|'greeting'|'ready'|'error'|'end'>('connecting')
 const [cost,spent]=useState(0)
 const [lines,write]=useState<Line[]>([]),[error,fail]=useState(''),[elapsed,tick]=useState(0)
 const [paused,pause]=useState(false),[muted,mute]=useState(false),[sound,hear]=useState(true)
 const [talking,speaking]=useState(false),[quiet,noise]=useState(false),[note,edit]=useState('')
 const list=useRef<HTMLDivElement>(null)
 const ended=phase==='end'||phase==='error',active=phase==='ready'
 function line(next:Line){
   write(old=>{
     const last=old.at(-1)
     if(last&&last.speaker===next.speaker&&next.speaker!=='note'&&last.end>0&&next.ms-last.end<1500)
       return [...old.slice(0,-1),{...last,text:last.text+next.text,end:next.end}]
     return [...old,next]
   })
 }
 function start(){
   spent(0);fail('');state('connecting');pause(false);mute(false);hear(true);speaking(false)
   function failed(msg:string){state('error');fail(msg)}
   try{call.current=connectLive(mode,{state,failed,line,speaking,noise,spent})}
   catch{failed(t('Bu tarayıcıda ses bağlantısı açılamadı.','Brauzerdə səs bağlantısı açılmadı.'))}
 }
 useEffect(()=>{
   dialog.current?.showModal()
   start()
   return ()=>{call.current?.end();dialog.current?.close()}
 },[])
 useEffect(()=>{call.current?.controls(muted,paused,sound)},[muted,paused,sound])
 useEffect(()=>{
   if(!active||paused)return
   const id=setInterval(()=>tick(v=>v+1000),1000)
   return ()=>clearInterval(id)
 },[active,paused])
 useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight},[lines])
 const who=(l:Line)=>l.speaker==='user'?t('Sen','Sən'):l.speaker==='note'?t('Not','Qeyd'):'Beyza'
 function download(){
   const text=lines.map(l=>'['+time(l.ms)+'] '+who(l)+': '+l.text).join('\n\n')+(note?'\n\n'+note:'')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
   a.download='Beyza-'+Date.now()+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 const back=()=>{call.current?.end();close()}
 const latest=lines.filter(l=>l.speaker!=='note').at(-1)
 const onAir=!ended&&!paused&&(talking||phase==='greeting')
 const status=error?t('Bağlantı sorunu','Bağlantı problemi'):ended?t('Görüşme bitti','Söhbət bitdi'):paused?t('Duraklatıldı','Dayandırıldı'):onAir?t('Beyza konuşuyor…','Beyza danışır…'):!active?t('Bağlanıyor…','Qoşulur…'):muted?t('Mikrofon kapalı','Mikrofon bağlıdır'):t('Beyza dinliyor…','Beyza dinləyir…')
 return createPortal(<dialog ref={dialog} className="live-page" aria-label={t('Canlı Mod','Canlı rejim')} onCancel={back}>
 <header className="site-header"><span className="logo"><Wordmark/></span>
 <button className="lv-btn" onClick={back}><Arrow direction="left"/>{t('Sohbete Dön','Söhbətə qayıt')}</button>
 <div className="lv-title">{t('Canlı Mod','Canlı rejim')}<small><i/>{status} · {time(elapsed)}</small></div>
 <div className="header-actions"><HeaderTools/><Link className="lv-btn" to="/settings/account">{t('Hesap','Hesab')}</Link></div></header>
 <div className="lv-body"><section className="lv-stage">
 <span className="lv-status" role="status"><i/>{status}</span>
 <div className="lv-space"><img src="/brand/beyza-robot.webp" alt="Beyza" className={'lv-mascot'+(onAir?' speaking':'')}/></div>
 {error?<div className="lv-caption" role="alert">{error} <button className="lv-btn" onClick={start}>{t('Tekrar dene','Yenidən cəhd et')}</button></div>:latest&&<div className="lv-caption">{who(latest)} · {latest.text}</div>}
 <small>{t('Yapay zekâ sesi · Sesin OpenAI tarafından işlenir.','Süni intellekt səsi · Səsin OpenAI tərəfindən emal olunur.')}</small>
 <div className="lv-controls">
 {ended?<button className="lv-btn" {...label(t('Sohbete Dön','Söhbətə qayıt'))} onClick={back}><Arrow direction="left"/></button>:<>
 <button className="lv-btn" disabled={!active} aria-pressed={muted} {...label(muted?'Mikrofonu aç':t('Mikrofonu kapat','Mikrofonu bağla'))} onClick={()=>mute(!muted)}>
   {muted?<svg viewBox="0 0 24 24"><path d="M3 3l18 18M9 5a3 3 0 0 1 6 0v6M9 9v2a3 3 0 0 0 4.6 2.5M5 10v1a7 7 0 0 0 11.6 5.3M19 10v1l-.3 2M12 18v4m-4 0h8"/></svg>:<Mic/>}
 </button>
 <button className="lv-btn" disabled={!active} aria-pressed={paused} {...label(paused?t('Devam et','Davam et'):t('Duraklat','Fasilə ver'))} onClick={()=>pause(!paused)}><Playback playing={!paused} size={21}/></button>
 <button className="lv-btn" disabled={!active} aria-pressed={!sound} {...label(sound?t('Hoparlörü kapat','Dinamiki bağla'):t('Hoparlörü aç','Dinamiki aç'))} onClick={()=>hear(!sound)}>
   <svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path d={sound?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6'}/></svg>
 </button>
 <button className="lv-btn" {...label(t('Klavyeye Geç','Klaviaturaya keç'))} onClick={back}>
   <svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15h8"/></svg>
 </button>
 <button className="lv-btn lv-end" {...label(t('Görüşmeyi Bitir','Söhbəti bitir'))} onClick={()=>{call.current?.end();state('end')}}>
   <svg viewBox="0 0 24 24"><path d="M2 13C2 6 22 6 22 13v2a1.5 1.5 0 0 1-2 1.4l-3.5-1.3a1.5 1.5 0 0 1-1-1.4V12a12 12 0 0 0-7 0v1.7a1.5 1.5 0 0 1-1 1.4L4 16.4A1.5 1.5 0 0 1 2 15z"/></svg>
 </button></>}
 </div></section>
 <aside><h2>{t('Görüşme Notları','Söhbət qeydləri')}</h2>
 <div className="lv-log" ref={list}>{!lines.length&&<small>{t('Konuşmalar burada görünecek.','Danışıqlar burada görünəcək.')}</small>}
 {lines.map((l,i)=><p key={i}>{l.speaker==='note'&&<Pencil size={14}/>} {who(l)} · {time(l.ms)}<br/>{l.text}</p>)}</div>
 <form onSubmit={e=>{e.preventDefault();if(note.trim()){line({speaker:'note',text:note,ms:elapsed,end:elapsed});edit('')}}}>
 <input aria-label={t('Not','Qeyd')} value={note} placeholder={t('Önemli bir not ekle…','Vacib qeyd əlavə et…')} onChange={e=>edit(e.target.value)}/>
 <button className="lv-btn" disabled={!note.trim()}><Plus/>{t('Not Al','Qeyd et')}</button>
 <button type="button" className="lv-btn" disabled={!lines.length&&!note} onClick={download}><Download/>{t('Sohbeti Kaydet','Söhbəti saxla')}</button></form>
 <div className="lv-info">Beyza · Marin <small>GPT-Live-1.2</small>{cost>0&&<Cost amount={cost}/>}{quiet&&<small>{t('Gürültü engelleme açık','Səs-küyün azaldılması aktivdir')}</small>}</div>
 </aside></div></dialog>,document.body)
}
