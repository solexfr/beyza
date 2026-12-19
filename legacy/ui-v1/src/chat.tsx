import {useState,useEffect,useRef} from 'react'
import {Link,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {Row,useSession,useMe,api,id,useAction,useData,Confirm,Modal,Icon,Select,goals} from './ui'
import {changed,first} from './main'
import {Assessment} from './learn'
const modes:Row={LEVEL:'Seviyemi ölç',SUPPORT:'Destek ve kariyer',STUDY:'Ders ve kaynak desteği'}
const starts:Row={LEVEL:'Bugün hangi konuda kendini denemek istiyorsun?',SUPPORT:'Ders çalışmak, sosyal bir konu veya kariyer hakkında mı konuşmak istersin?',STUDY:'Hangi konuyu ya da kaynağın hangi bölümünü açıklayayım?'}
export function Chat(){
 const {id:key}=useParams(),[q]=useSearchParams()
 const {data,wait}=useData(key?'threads/'+key:'')
 const mode=data?.mode||(['LEVEL','SUPPORT'].includes(q.get('mode')||'')?q.get('mode')!:'STUDY')
 if(key&&!data)return wait
 return <Conversation key={key||mode} mode={mode} thread={key} existing={data?.rows||[]}/>
}
function Conversation({mode,thread,existing}:{mode:string,thread?:string,existing:Row[]}){
 const {set}=useSession(),me=useMe(),nav=useNavigate(),a=useAction(),b=useAction()
 const [rows,update]=useState(existing),[text,type]=useState(''),[model,choose]=useState('openai'),[drawer,open]=useState(false)
 const [consent,allow]=useState(false)
 const [topic,pick]=useState('Sosyal destek')
 const {data,wait,reload}=useData<Row[]>('me/threads?mode='+mode)
 const live=useRef(true),bottom=useRef<HTMLDivElement>(null)
 const url='/chat?mode='+mode
 const [run,restart]=useState(0)
 function send(t:Row,retry=false){
 if(!t.text.trim())return
 a.run(async()=>{
 type('')
 function replace(v:Row){update(list=>[...list.filter(x=>x.id!==t.id),v])}
 replace({...t,state:'pending'})
 try{
 const result=await api('chat/turns',{id:t.id,text:t.text,mode,model,consent,source:t.source||'',thread:thread||'',retry})
 if(!live.current)return
 replace(result)
 if(!thread&&result.thread)nav('/chat/'+result.thread,{replace:true})
 else reload()
 }catch(e){if(live.current){replace({...t,state:'error'});type(t.text)}throw e}
 })
 }
 useEffect(()=>{live.current=true;const intent=first();if(intent?.text&&!thread)send({id:intent.key,text:intent.text});return ()=>{live.current=false}},[])
 useEffect(()=>{bottom.current?.scrollIntoView({block:'nearest'})},[rows])
 async function goal(k:string){await b.run(async()=>{const u=await api('me/profile',{...me.profile,goal:k,rev:me.rev},'PATCH');changed();if(live.current){set(u);nav('/dashboard')}})}
 const history=<div className="stack"><h2>Geçmiş</h2>
 {!data?wait:!data.length?<small>Bu bölümde henüz sohbet yok.</small>:data.map(x=><div key={x.id} className="tile stack"><Link to={'/chat/'+x.id} onClick={()=>open(false)}>{x.title}</Link>
 <Confirm title="Sil" label="Sohbeti sil" on={()=>b.run(async()=>{await api('threads/'+x.id,undefined,'DELETE');open(false);if(thread===x.id)nav(url,{replace:true});else reload()})}>Bu sohbet ve içindeki mesajlar silinecek.</Confirm></div>)}{b.notice}</div>
 return <div className="split chat"><section className="stack" key={run}>
 <div className="row">{Object.entries(modes).map(([k,v])=><button aria-pressed={mode===k} key={k} onClick={()=>nav('/chat?mode='+k)}>{v}</button>)}</div>
 <div className="row between"><h1>{modes[mode]}</h1><button onClick={()=>{if(thread)nav(url);else{update([]);type('');restart(run+1)}}} disabled={a.busy}>Yeni sohbet</button><button className="mobile" onClick={()=>open(true)}>Geçmiş</button></div>
 {mode==='LEVEL'&&<Assessment/>}
 {mode==='SUPPORT'&&<div className="box stack">
 <Select title="Konun" options={['Sosyal destek','Ders motivasyonu','Kariyer']} value={topic} on={pick}/>
 <p>{me.profile.memory?'Yeni görüşmeler geçmişe kaydedilir.':'Yeni görüşme geçicidir. Ayrıldığında mesajlar temizlenir.'} Kişisel iletişim bilgisi yazma.</p>
 {topic==='Kariyer'&&<><p>Hangi alana ilgi duyuyorsun? Bir görüşme provası yapabilir veya veri düzenlemeyi deneyebilirsin.</p><Link to="/courses/K03">Veri projesini dene</Link><Link to="/courses/K02">Mülakat provası yap</Link></>}
 <label><input type="checkbox" checked={consent} onChange={e=>allow(e.target.checked)}/> Bu görüşmede sorumu ve kayıtlı son üç mesaj çiftini seçtiğim dış AI sağlayıcısına göndermeyi kabul ediyorum. İşaretlemezsem yalnız yerel destek sunulur.</label><Link to="/support">Bir uzmana ulaş</Link><Link to="/dashboard">Özel oturumu bitir</Link></div>}
 <div className="messages stack" aria-live="polite">{!rows.length&&<p>{starts[mode]}</p>}
 {rows.map(t=><div className="stack" key={t.id}><p className="tile mine" dir="auto">{t.text}</p>
 {t.state==='pending'&&<p className="thinking">Be<span>yz</span>a yanıt hazırlıyor…</p>}
 {['error','pending'].includes(t.state)&&!a.busy&&<><p>Beyza şu anda yanıt veremiyor.</p><button onClick={()=>send(t,true)}>Tekrar dene</button><Link to="/resources">Katalog önerisi</Link></>}
 {t.answer&&<article className="glass stack">{t.answer.local&&<strong>{t.answer.urgent?'Acil yardım':'Yerel destek'}</strong>}<p className="reading" dir="auto">{t.answer.text}</p>
 {t.answer.refs?.map((n:number)=><Link key={n} to={'/resources/'+t.source+'#p'+n}>Kaynak · {n}. bölüm</Link>)}
 {t.answer.course&&<><Link to={'/courses/'+t.answer.course}>{goals.find(g=>g[0]===t.answer.course)?.[1]} kursunu aç</Link>
 <Confirm title="Bunu hedefim olarak kaydet" on={()=>goal(t.answer.course)}>Mevcut öğrenme hedefin değişecek.</Confirm></>}</article>}
 </div>)}<div ref={bottom}/></div>
 {a.error&&a.notice}
 <form className="glass composer" onSubmit={e=>{e.preventDefault();const last=rows.at(-1);last?.state==='error'&&last.text===text?send(last,true):send({id:id(),text})}}>
 <input value={text} onChange={e=>type(e.target.value)} aria-label="Mesaj" maxLength={2000} placeholder="Mesajını yaz" disabled={a.busy}/>
 <button disabled={!text.trim()||a.busy} aria-label="Gönder" className="round primary"><Icon name="send"/></button>
 </form>
 {(mode!=='SUPPORT'||consent)&&<Select title="Yapay zekâ modeli" options={[['openai','GPT-6.2 Sol'],['anthropic','Sonnet 5.5']]} value={model} on={choose}/>}
 </section><aside className="box desktop">{history}</aside>{drawer&&<Modal title="Sohbetler" close={()=>open(false)}>{history}</Modal>}</div>
}


