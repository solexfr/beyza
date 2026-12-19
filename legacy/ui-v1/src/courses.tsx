import {useState,useEffect,useRef} from 'react'
import {Link,useParams,useNavigate} from 'react-router-dom'
import {useSession,useMe,Row,Icon,api,Select,useData,useAction,Confirm,Notice} from './ui'
import {pending} from './main'

const hello='Merhaba ben Beyza, başlayalımmı?'
const stickers=['pencil','ready-badge','tea-badge','laptop','apple','error-badge','notebook','pencil-sticker']
export function Home(){
 const {ask}=useSession()
 const [pause,stop]=useState(false)
 const [reduce,choose]=useState(matchMedia('(prefers-reduced-motion:reduce)').matches)
 const [missing,fail]=useState(false)
 const img=useRef<HTMLImageElement>(null)
 useEffect(()=>{const q=matchMedia('(prefers-reduced-motion:reduce)');q.onchange=()=>choose(q.matches);return ()=>{q.onchange=null}},[])
 useEffect(()=>{document.documentElement.dataset.paused=String(pause);return ()=>{delete document.documentElement.dataset.paused}},[pause])
 function go(){const t=document.getElementById('one-cikan-kurslar')!;t.focus({preventScroll:true});t.scrollIntoView({behavior:pause||reduce?'instant':'smooth'});history.replaceState(history.state,'','#one-cikan-kurslar')}
 return <><section className="hero">
 <div className="art" aria-hidden="true">{stickers.map((s,i)=><img key={s} src={'/stickers/'+s+'.png'} style={{animationDelay:(i*.13)+'s'}} alt=""/>)}</div>
 <div className="intro"><h1>Bugün ne <br/>öğrenelim?</h1><p>Bir kurs seç ya da aklındaki soruyu Beyza’ya sor. Kendi hızında ilerle.</p>
 <button className="glass mode" onClick={go}>Kursları keşfet <Icon name="turn"/></button>
 </div>
 <div className="mascot">
 <button data-ask className="glass bubble" onClick={ask} aria-label={hello}>{hello.split(' ').map((x,i)=><span aria-hidden="true" key={x} style={{animationDelay:i*.12+'s'}}>{x} </span>)}</button>
 <div className="frame">
 {!missing&&<img ref={img} alt="Beyza" src={pause||reduce?'/stickers/mascot-still.png':'/stickers/mascot-transparent.webp'}  onError={()=>fail(true)}/>}
 
 {missing&&<span>Beyza</span>}</div>
 {!reduce&&<button className="freeze" onClick={()=>stop(!pause)}>{pause?'Hareketi başlat':'Hareketi durdur'}</button>}
 </div></section>
 <Catalog/>
 </>}
export function Cards({items}:{items:Row[]}){
 const {user}=useSession(),nav=useNavigate()
 return <div className="grid">{items.map(item=>{
 const path=(item.kind==='Kurs'?'/courses/':'/resources/')+item.id
 return <button className="glass card" key={item.id} aria-label={item.title+(user?'':', giriş yaparak aç')} onClick={()=>{if(!user)pending(path);nav(user?path:'/login')}}>
 <div className="row between"><small>{item.topic} · {item.level}</small><Icon name={user?'turn':'lock'}/></div>
 <h2>{item.title}</h2><span>{item.desc||item.kind}</span>
 <small>{item.minutes} dk · {item.lang} {item.state===2?'· Tamamlandı':item.state===1?'· Devam et':''}</small>
 </button>})}</div>
}
export function Catalog(){
 const {user}=useSession(),[tab,select]=useState(0),[show,toggle]=useState(false),[q,set]=useState(''),[filters,filter]=useState<Row>({})
 const {data,wait}=useData<Row[]>(tab?'public/resources':'public/featured')
 const keys:Row={level:'Düzey',topic:'Ders',exam:'Sınav',lang:'Dil',kind:'Tür',minutes:'Süre (dk)',free:'Ücretsiz',low:'Düşük veri'}
 const items=(data||[]).map((x):Row=>({...x,free:'Evet',low:x.low===false?'Hayır':'Evet'}))
 const results=items.filter(x=>[x.title,x.topic,x.desc,x.author].join(' ').toLocaleLowerCase('tr').includes(q.trim().toLocaleLowerCase('tr'))&&Object.keys(filters).every(k=>!filters[k]||String(x[k])===filters[k]))
 function clear(){filter({});set('')}
 return <section className="stack catalog"><h1 id="one-cikan-kurslar" tabIndex={-1}>{user?'Keşfet':'Öne çıkanlar'}</h1>
 <div className="row">{['Kurslar','Kaynaklar'].map((s,i)=><button aria-pressed={i===tab} key={s} onClick={()=>{select(i);clear()}}>{s}</button>)}
 <input className="grow" aria-label="Ara" placeholder="Konu veya başlık ara" value={q} onChange={e=>set(e.target.value)}/>
 <button aria-expanded={show} onClick={()=>toggle(!show)}><Icon name="sliders"/>Filtreler</button></div>
 {show&&<div className="row">{Object.entries(keys).map(([k,l])=><Select key={k} title={l} value={filters[k]||''} on={s=>filter({...filters,[k]:s})} options={['',...new Set(items.map(x=>x[k]).filter(Boolean))]}/>)}<button onClick={clear}>Temizle</button></div>}
 {!data?wait:results.length?<Cards items={results}/>:<div className="box">Uygun sonuç bulunamadı. <button onClick={clear}>Filtreleri temizle</button></div>}
 {!user&&import.meta.env.MODE!=='production'&&<small>Örnek veriler · 120 öğrenen · 36 paylaşılan ipucu · 8 öğrenme alanı</small>}
 </section>
}
export function Dashboard(){
 const u=useMe(),{ask}=useSession()
 const {data:d,wait,reload}=useData('me/dashboard')
 useEffect(reload,[u.rev])
 const validCourse=(x:Row)=>x&&typeof x.id==='string'&&typeof x.title==='string'&&Array.isArray(x.reasons)
 const valid=d&&Array.isArray(d.picks)&&Array.isArray(d.items)&&d.picks.every(validCourse)&&d.items.every(validCourse)
 const top=valid?d.picks[0]:undefined
 return <><h1>Merhaba, {u.profile.name}</h1><div className="split"><section className="stack">
 <h2>Sana önerilen kurslar</h2>
 {!d?wait:!valid?<Notice error="Öneriler okunamadı." retry={reload}/>:<>{!top?.score&&<p>Başlangıç için seçtiklerimiz</p>}{!top&&<p>{d.items.length&&d.items.every((x:Row)=>x.state===2)?'Tüm kursları tamamladın.':'Tercihlerine uygun bir kurs bulunamadı.'}</p>}
 <Cards items={d.picks}/>{d.items.some((x:Row)=>x.state===1)&&<><h2>Devam et</h2><Cards items={d.items.filter((x:Row)=>x.state===1)}/></>}</>}
 <Link to="/resources">Tüm kurslar ve kaynaklar →</Link></section>
 <aside className="box stack"><h2>Beyza’nın önerileri</h2><small>Katalog önerisi</small>
 {top?.score?<p>{top.reasons.join(' · ')} ile uyumlu.</p>:<p>Şu anda neyi daha rahat yapabilmek istersin?</p>}
 {top&&<Link to={'/courses/'+top.id}>{top.step}</Link>}<button className="primary" onClick={ask} data-ask><Icon name="sparkles"/>Beyza’ya sor</button><Link to="/settings" state={{back:'/dashboard'}}>Hedefimi düzenle</Link><Link to="/plan">Yolumu aç</Link><Link to="/workspace">Çalışma alanı</Link><Link to="/mentors">Mentor bul</Link></aside></div></>
}
export function Course(){
 const {id}=useParams(),path='courses/'+id,{data:d,wait,reload}=useData(path),a=useAction()
 const [solution,show]=useState(false)
 function post(p:string){a.run(async()=>{await api(p,{});reload()})}
 if(!d)return wait
 return <div className="split"><article className="glass stack"><small>{d.level} · {d.minutes} dk</small><h1>{d.title}</h1><p>{d.desc}</p>
 {!d.state?<button className="primary" disabled={a.busy} onClick={()=>post(path+'/start')}>Başla</button>:<>
 <h2>{d.step}</h2><p>{d.task}</p><button onClick={()=>show(!solution)}>{solution?'Örneği kapat':'Çözümü kontrol et'}</button>{solution&&<p>{d.solution}</p>}
 {d.state===1?<button className="primary" disabled={a.busy} onClick={()=>post(path+'/complete')}>Adımı tamamladım</button>:<p>Adım tamamlandı ✓</p>}</>}
 <Link to="/dashboard">Panele dön</Link>{a.notice}</article>
 <aside className="box stack"><h2>Akran yardımı</h2><p>Yalnızca hazır ipuçları paylaşılır.</p>
 {!d.requests.some((x:Row)=>x.mine)&&<Confirm title="Yardım iste" label="İsteği aç" on={()=>post(path+'/request')}>Nereden başlayacağımı bilmiyorum.</Confirm>}
 <button onClick={reload}>İstekleri yenile</button>
 {!d.requests.length&&<small>Açık istek yok.</small>}
 {d.requests.map((x:Row)=><div className="tile stack" key={x.id}><strong>{x.mine?'İsteğin':'Yardım isteği'}</strong>Nereden başlayacağımı bilmiyorum.
 {x.hints.map((h:Row)=><div key={h.id}>{d.tips[h.choice]} {h.helpful?'✓ Yararlı oldu':x.mine?<button onClick={()=>post('requests/'+x.id+'/'+h.id)}>Yararlı oldu</button>:null}</div>)}
 {x.mine?<button onClick={()=>post('requests/'+x.id+'/close')}>İsteği kapat</button>:!x.hints.some((h:Row)=>h.mine)&&<><small>İpucu paylaş</small>{d.tips.map((t:string,i:number)=><button key={i} onClick={()=>post('requests/'+x.id+'/'+i)}>{t}</button>)}</>}</div>)}</aside></div>
}

