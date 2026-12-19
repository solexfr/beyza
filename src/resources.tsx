import {useState,useEffect,useRef} from 'react'
import {useParams,Link,useLocation} from 'react-router-dom'
import {useMe,useAction,useData,api,Row,id,Select,levels,languages,Modal,Confirm,read,save} from './ui'
import {ReviewQueue} from './community'

export function Reader(){
 const key=useParams().id!,url='resources/'+key,{data:d,wait,reload}=useData(url)
 const me=useMe(),a=useAction(),loc=useLocation()
 const [pos,page]=useState(0),[question,ask]=useState(''),[answer,show]=useState<Row>(),[lang,choose]=useState(me.profile.language)
 const [notice,say]=useState(''),[pack,preview]=useState<Row>(),[scale,zoom]=useState(me.profile.size)
 const [request,token]=useState(id)
 const area=useRef<HTMLParagraphElement>(null)
 useEffect(()=>{if(d){const n=Number(loc.hash.slice(2))-1;page(n>=0&&n<d.pages.length?n:d.mark.position||0);show(undefined)}},[d?.id,loc.hash])
 if(!d)return wait
 const rights=d.rights
 function mark(i:number,saved=''){a.run(async()=>{await api(url+'/mark?page='+i+saved,{});page(i);ask('');show(undefined);reload()})}
 function selection(){
 const s=getSelection()
 if(s&&area.current?.contains(s.anchorNode)&&area.current.contains(s.focusNode)&&s.toString().trim()){ask(s.toString().slice(0,800));token(id());show(undefined)}
 }
 function explain(text:string){a.run(async()=>{
 const t=await api('chat/turns',{id:request,mode:'STUDY',source:key,text,page:pos,language:lang,retry:true})
 if(!t.answer)throw Error('Beyza şu anda yanıt veremiyor. Tekrar dene.')
 show(t.answer);token(id())
 })}
 return <section className="reader stack"><Link to="/resources">← Kaynaklar</Link>
 <article className="glass stack"><small>{d.author} · {d.kind} · Sürüm {d.rev}</small><h1>{d.title}</h1>
 <p>{d.source}</p><div className="row"><Select title="Yazı boyutu" options={[100,125,150]} value={scale} on={s=>zoom(+s)}/>
 <button onClick={()=>mark(pos,'&saved='+(d.mark.saved?0:1))}>{d.mark.saved?'Kaydı kaldır':'Kaynağı kaydet'}</button></div>
 {d.kind==='Video'&&!me.profile.low&&<iframe title={d.title} style={{width:'100%',aspectRatio:'16/9',border:0}} src={'https://www.youtube-nocookie.com/embed/'+d.video}/>}
 <small>Beyza · Kişisel çalışma kopyası · {d.code}</small>
 <p className="reading" tabIndex={0} ref={area} dir="auto" style={{fontSize:scale+'%'}} onMouseUp={selection} onDoubleClick={selection} onTouchEnd={()=>setTimeout(selection,100)} onKeyUp={selection}>{d.pages[pos]}</p>
 <div className="row"><button disabled={!pos||a.busy} onClick={()=>mark(pos-1)}>Önceki</button>{pos+1} / {d.pages.length}<button disabled={pos+1===d.pages.length||a.busy} onClick={()=>mark(pos+1)}>Sonraki</button></div>
 {rights.includes('explain')&&rights.includes('index')?<><Select title="Açıklama dili" value={lang} on={s=>{choose(s);token(id())}} options={rights.includes('translate')?languages:[d.lang]}/>
 <label>Metin seç veya kaynağa soru sor<input maxLength={1000} value={question} onChange={e=>{ask(e.target.value);token(id());show(undefined)}}/></label>
 <div className="row"><button className="primary" disabled={!question.trim()||a.busy} onClick={()=>explain(question)}>Beyza’ya sor</button><button onClick={()=>{ask('');show(undefined)}}>Seçimi kapat</button></div>
 {answer&&<div className="box stack"><p dir="auto">{answer.text}</p>{answer.refs?.map((n:number)=><button key={n} onClick={()=>mark(n-1)}>Kaynak · {n}. bölüm</button>)}
 {answer.refs&&<><button onClick={()=>explain('Örnek göster: '+question)}>Örnek göster</button><button onClick={()=>a.run(async()=>{await api('words',{source:key,word:question,meaning:answer.text,pair:me.profile.target+'-'+lang});say('Sözcük kaydedildi.')})}>Dil çalışmama ekle</button></>}</div>}</>:<p>Bu kaynak açıklama izni vermiyor.</p>}
 <div className="row">{rights.includes('offline')&&<button onClick={()=>a.run(async()=>preview(await api(url+'/package')))}>Çevrimdışı çalışmaya hazırla</button>}
 {rights.includes('export')&&<button onClick={()=>a.run(async()=>{const blob=await api(url+'/export',undefined,'GET',true),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Beyza.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})}>Filigranlı PDF</button>}
 <button onClick={()=>a.run(async()=>{await api('reports',{kind:'resource',target:key,reason:'İçerik kontrolü'});say('İncelemeye iletildi.')})}>Bildir</button></div>
 {a.notice}<p role="status">{notice}</p></article>
 {pack&&<Modal title="Çevrimdışı paket" close={()=>preview(undefined)}>{pack.bytes} bayt · 7 gün. Yalnızca kendi cihazında kullan. Mevcut paket değişecek.
 <button onClick={()=>{const old=read('beyza-package');if(old&&JSON.parse(old).pending){say('Önce bekleyen ilerlemeyi eşitle.')}else say(save('beyza-package',JSON.stringify(pack))?'Paket hazır.':'Cihazda yeterli alan yok.');preview(undefined)}}>Cihaza kaydet</button></Modal>}
 <Link to="/offline">Çevrimdışı çalışma</Link></section>
}
export function Offline(){
 const me=useMe(),a=useAction(),[tick,force]=useState(0)
 let pack:Row|undefined
 try{pack=JSON.parse(read('beyza-package')||'null')}catch{}
 function remove(){save('beyza-package');force(tick+1)}
 function sync(){a.run(async()=>{await api('resources/'+pack!.id+'/mark?done=true&event='+encodeURIComponent(pack!.pending),{});save('beyza-package',JSON.stringify({...pack,pending:false,done:true}));force(tick+1)})}
 useEffect(()=>{if(pack?.pending&&pack.owner===me.id&&pack.expires*1000>Date.now()){if(navigator.onLine)sync();window.addEventListener('online',sync);return ()=>window.removeEventListener('online',sync)}},[tick])
 return <div className="glass reader stack"><h1>Bağlantı kesilirse de devam et</h1>
 {!pack||pack.owner!==me.id?<p>Bu cihazda sana ait paket yok. <Link to="/resources">Kaynak seç</Link></p>:<>
 {pack.expires*1000<Date.now()?<p>Paketin süresi doldu. Yeniden hazırla.</p>:<>
 <h2>{pack.title}</h2>{pack.pages.map((s:string,i:number)=><p key={i}>{s}</p>)}<strong>Çevrimdışı açıklama</strong>{pack.glossary}<p>{pack.exercise}</p>
 {pack.pending?<button onClick={sync}>Bekleyen ilerlemeyi eşitle</button>:pack.done?<p role="status">Eşitlendi</p>:<button onClick={()=>a.run(async()=>{if(!save('beyza-package',JSON.stringify({...pack,pending:id()})))throw Error('Depolama alanı yetersiz.');force(tick+1)})}>Etkinliği tamamla</button>}
 </>}<Confirm title="Paketi kaldır" on={remove}>Bekleyen ilerleme de silinecek.</Confirm></>}
 {a.notice}<Link to="/resources">Kaynaklara dön</Link></div>
}

const labels:Row={view:'Görüntüleme',index:'Dizin',explain:'AI açıklama',translate:'Çeviri',offline:'Çevrimdışı',export:'Föy',adapt:'Uyarlama',reuse_exact:'Birebir kullanım'}
const statuses:Row={pending:'İncelemede',draft:'Taslak',withdrawn:'Geri çekildi',old:'Eski sürüm',changes:'Düzeltme',rejected:'Reddedildi',published:'Yayında',suspended:'Askıda'}
function blank(){return {id:id(),title:'',topic:'',content:'',level:'LGS',kind:'Soru',source:'',exercise:'',glossary:'',video:'',rights:[],lang:'Türkçe',options:['','',''],correct:0}}
export function Studio(){
 const me=useMe(),{data,wait,reload}=useData<Row[]>('studio'),a=useAction()
 const [d,edit]=useState<Row>(blank),[job,track]=useState(''),[msg,say]=useState('')
 const teacher=me.role==='teacher'
 function put(k:string,v:any){edit({...d,[k]:v})}
 function field(k:string,l:string,max=120){return <label>{l}<input value={d[k]} maxLength={max} onChange={e=>put(k,e.target.value)}/></label>}
 useEffect(()=>{if(!job)return;let live=true
 const timer=setInterval(async()=>{try{const x=await api('upload/'+job);if(!live)return
 if(x.status==='ready'||x.status==='error'){track('');if(x.result)edit(old=>({...old,content:old.content?old.content+'\n---\n'+x.result:x.result}));say(x.result?'Metni kontrol et.':'Metin net okunamadı. Dosyayı tekrar seç.');await api('upload/'+job,undefined,'DELETE')}
 }catch{if(live){say('Yükleme okunamadı. Dosyayı tekrar seç.');track('')}}},1500)
 return ()=>{live=false;clearInterval(timer)}},[job])
 function load(x:Row){const newer=x.status==='published'
 edit({...blank(),...Object.fromEntries(Object.keys(blank()).filter(k=>k in x).map(k=>[k,x[k]])),content:x.pages.join('\n---\n'),...(newer?{previous:x.id,id:id()}: {})});scrollTo(0,0)}
 function submit(send:boolean){a.run(async()=>{await api('studio',{...d,submit:send});edit(blank());say(send?'İncelemeye gönderildi.':'Taslak kaydedildi.');reload()})}
 return <div className="stack"><h1>{teacher?'Eğitimci stüdyosu':'Soru katkısı ve inceleme'}</h1>
 <section className="glass stack"><div className="grid">{field('title','Başlık')}{field('topic','Ders',80)}
 <Select title="Tür" value={d.kind} options={teacher?['Makale','Kitap','Ders notu','Video','Soru']:['Soru']} on={s=>put('kind',s)}/>
 <Select title="Düzey" value={d.level} options={[...levels,'TYT','AYT','Dil']} on={s=>put('level',s)}/>
 <Select title="Dil" value={d.lang} options={languages} on={s=>put('lang',s)}/></div>
 {teacher&&<label>Dosyadan metin ekle · PDF, PNG, JPEG, TXT veya MD<input type="file" disabled={!!job||a.busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)a.run(async()=>{const form=new FormData();form.append('file',f);track((await api('upload',form)).id)})}}/></label>}
 {job&&<button onClick={()=>a.run(async()=>{await api('upload/'+job,undefined,'DELETE');track('')})}>Metin işleniyor… İptal et</button>}
 {d.kind==='Video'&&field('video','YouTube video kimliği')}
 <label>{d.kind==='Soru'?'Soru':'Metin · bölümleri ayrı satırda --- ile ayır'}<textarea value={d.content} onChange={e=>put('content',e.target.value)}/></label>
 {d.kind==='Soru'&&<>{d.options.map((v:string,i:number)=><label key={i}>Seçenek {i+1}<input value={v} onChange={e=>put('options',d.options.map((s:string,n:number)=>n===i?e.target.value:s))}/></label>)}
 <Select title="Doğru seçenek" value={d.correct+1} on={s=>put('correct',+s-1)} options={[1,2,3]}/></>}
 {field('exercise',d.kind==='Soru'?'Gerekçe':'Alıştırma',600)}{field('glossary','Sözlük ve açıklama',600)}{field('source','Yazar, kaynak ve hak dayanağı',250)}
 <div className="row">{Object.entries(labels).map(([k,l])=><label key={k}><input type="checkbox" checked={d.rights.includes(k)} onChange={e=>put('rights',e.target.checked?[...d.rights,k]:d.rights.filter((v:string)=>v!==k))}/>{l}</label>)}</div>
 <div className="row"><button disabled={!!job||a.busy} onClick={()=>submit(false)}>Taslağı kaydet</button><button className="primary" disabled={!!job||a.busy} onClick={()=>submit(true)}>İncelemeye gönder</button><Confirm title="Vazgeç" on={()=>edit(blank())}/></div>{a.notice}<p role="status">{msg}</p></section>
 {data?data.map(x=><article className="box stack" key={x.id}><strong>{x.title} · {statuses[x.status]} · v{x.rev}</strong>{x.review}
 <details><summary>İçerik ve haklar</summary>{x.source} · {x.rights.map((k:string)=>labels[k]).join(', ')}{x.pages.map((s:string,i:number)=><p key={i}>{s}</p>)}{x.kind==='Soru'&&<p>{x.options.join(' / ')} · Doğru yanıt {x.options[x.correct]}</p>}{x.exercise}</details>
 {x.mine&&['draft','changes','published'].includes(x.status)&&<button onClick={()=>load(x)}>{x.status==='published'?'Yeni sürüm':'Düzenle'}</button>}
 <div className="row">{(x.mine?['withdrawn']:x.status==='pending'?['published','changes','rejected']:['suspended']).map(v=><button key={v} onClick={()=>{const note=prompt('Hak, doğruluk ve erişim kontrolü için gerekçe');if(note)a.run(async()=>{await api('studio/'+x.id,{action:v,note});reload()})}}>{({published:'Onayla',changes:'Düzeltme iste',rejected:'Reddet',withdrawn:'Geri çek',suspended:'Askıya al'} as Row)[v]}</button>)}</div></article>):wait}
 <ReviewQueue/></div>
}
