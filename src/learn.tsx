import {useEffect,useState} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {api,useMe,Row,id,Select,useData,useAction,Confirm,languages,levels,useSession,goals} from './ui'
import {changed} from './main'
const tasks:Record<string,[string,string][]>={
 İlkokul:[['Üç elmadan birini verdin. Kaç elman kaldı?','2'],['İki kaleme bir kalem eklersen kaç olur?','3'],['Beşin bir eksiği kaçtır?','4']],
 LGS:[['Bir kutuda 12 kalem var. Yarısı dağıtılırsa kalan kalem sayısı kaçtır?','6'],['Dört öğrenci üçer kitap okuyor. Toplam kaç kitap okundu?','12'],['Bir sınıfta 18 kişi var. 5 kişi çıkarsa kaç kişi kalır?','13']],
 YKS:[['3x + 4 = 19 ise x kaçtır?','5'],['f(x) = 2x² ise f(3) kaçtır?','18'],['2(x+4)=20 ise x kaçtır?','6']],
 Üniversite:[['Tabloda 10, 20, 30 var. Aritmetik ortalama nedir?','20'],['Aynı gözlemlerden 10 çıkarılırsa yeni ortalama nedir?','25'],['5, 10 ve 60 değerlerinin ortancası nedir?','10']]}
export function Assessment(){
 const u=useMe(),[level,pick]=useState(u.profile.level in tasks?u.profile.level:'LGS'),[responses,set]=useState<string[]>([]),[answer,type]=useState(''),[assisted,help]=useState(false),[skipped,skip]=useState(false)
 const n=responses.length,list=tasks[level],q=list[n],score=responses.filter((x,i)=>x===list[i][1]).length
 const enough=n>=2&&(n===3||score!==1),goal=level==='Üniversite'?'K03':'K01'
 function reset(){skip(false);help(false);set([]);type('')}
 return <details className="box"><summary>Kısa ölçüm</summary><div className="stack">
 <Select title="Düzey" value={level} options={Object.keys(tasks)} on={s=>{pick(s);reset()}}/>
 {skipped||enough?<><strong>{skipped||assisted||responses.includes('')?'Henüz yeterli bağımsız örnek yok.':n+' örnekte '+score+' doğru. Bu bir düzey puanı değildir.'}</strong>
 {responses.map((s,i)=><p key={i}>{list[i][0]} · {s||'Atlandı'} · Yanıt {list[i][1]}</p>)}
 <Link to={'/plan?goal='+goal}>Önerilen yolu incele</Link><button onClick={reset}>Yeniden başla</button></>:
 <><label>{q[0]}<input value={answer} inputMode="numeric" onChange={e=>type(e.target.value)}/></label>
 <label><input type="checkbox" checked={assisted} onChange={e=>help(e.target.checked)}/> Yardım aldım</label>
 <div className="row">{['Yanıtla','Bilmiyorum','Atla'].map((s,i)=><button key={s} disabled={!i&&!answer.trim()} onClick={()=>{set([...responses,i?'':answer.trim()]);type('')}}>{s}</button>)}<button onClick={()=>skip(true)}>Ölçümü bitir</button></div></>}
 </div></details>
}
export function Plan(){
 const me=useMe(),{set}=useSession(),[query]=useSearchParams(),a=useAction()
 const {data,wait,reload}=useData('plans'),resources=useData<Row[]>('public/resources')
 const [steps,edit]=useState<Row[]>([]),[msg,say]=useState(''),[choice,pick]=useState('')
 const list=resources.data?.filter(x=>!me.profile.hidden.includes(x.id.slice(1))&&(me.profile.video||x.kind!=='Video')&&(!me.profile.low||x.low))||[]
 const source=choice||list.find(x=>x.id==='R'+(query.get('goal')||me.profile.goal))?.id||list[0]?.id
 useEffect(()=>{if(data)edit(data.steps)},[data])
 if(!data)return wait
 if(!resources.data)return resources.wait
 function update(i:number,changes:Row){edit(steps.map((s,j)=>i===j?{...s,...changes}:s));say('')}
 function save(){a.run(async()=>{await api('plans',{rev:data!.rev,steps});reload();say('Plan kaydedildi.')})}
 return <div className="reader stack"><h1>Yolum</h1>
 {list.length?<section className="glass stack"><Select title="Kaynak seç" value={source} options={list.map(x=>[x.id,x.title])} on={pick}/>
 <div className="row"><button onClick={()=>{edit([...steps,...['Öğren','Uygula','Yeniden dene'].map(task=>({task,resource:source,position:0,later:false,done:false}))]);say('Öneri eklendi. Planı kaydederek onayla.')}}>Üç adım öner</button>
 <button disabled={list.length<2} onClick={()=>pick(list[(list.findIndex(x=>x.id===source)+1)%list.length].id)}>Başka kaynak göster</button>
 {goals.some(([k])=>'R'+k===source)&&<Confirm title="Bu konuyu çıkar" on={()=>a.run(async()=>{const x=await api('me/profile',{...me.profile,rev:me.rev,hidden:[...me.profile.hidden,source.slice(1)]},'PATCH');set(x);changed();pick('')})}>Önerilerde gizlenir. Ayarlar’dan geri alabilirsin.</Confirm>}</div></section>:<Link to="/settings">Uygun kaynak yok. Tercihleri değiştir</Link>}
 {!steps.length&&<p>Planın boş. Bir kaynak seçip ilk adımını oluştur.</p>}
 {steps.map((s,i)=>({s,i})).sort((a,b)=>Number(a.s.later)-Number(b.s.later)).map(({s,i})=>{
 const x=list.find(x=>x.id===s.resource)
 return <article className="box stack" key={i}><strong>{s.task} {s.done?'· Tamamlandı':s.later?'· Ertelendi':''}</strong>
 {x?<Link to={'/resources/'+x.id+'#p'+(s.position+1)}>{x.title} · {x.minutes} dk</Link>:<p>Kaynak kaldırılmış veya gizlenmiş. Başka bir kaynak seç.</p>}
 <div className="row"><button onClick={()=>update(i,{done:!s.done})}>{s.done?'Geri al':'Tamamla'}</button><button onClick={()=>update(i,{later:!s.later})}>{s.later?'Öne al':'Ertele'}</button>
 <button disabled={!source} onClick={()=>update(i,{resource:source,position:0})}>Seçili kaynakla değiştir</button>
 <button onClick={()=>edit(steps.filter((_,j)=>i!==j))}>Kaldır</button></div></article>})}
 <div className="box sticky stack">{msg}{a.notice}<div className="row"><button className="primary" disabled={a.busy} onClick={save}>Planı kaydet</button><button onClick={()=>{reload();say('')}}>Vazgeç</button><Link to="/dashboard">Şimdilik geç</Link></div></div></div>
}
export function Languages(){
 const p=useMe().profile,[target,set]=useState(p.target),[lang,change]=useState(p.language),pair=target+'-'+lang
 return <section className="reader stack"><h1>Dil çalışması</h1><div className="row"><Select title="Öğrenilen dil" value={target} on={set} options={languages}/><Select title="Açıklama dili" value={lang} on={change} options={languages}/></div>
 <Unit key={pair} pair={pair}/></section>
}
function Unit({pair}:{pair:string}){
 const suffix='?pair='+encodeURIComponent(pair),{data,wait}=useData<Row[]>('unit'+suffix),words=useData<Row[]>('words'+suffix),a=useAction()
 const [n,next]=useState(0),[mode,pick]=useState('Ders'),[v,type]=useState(''),[result,score]=useState(''),[points,count]=useState(0),[flip,turn]=useState(false)
 if(!data||!words.data)return !data?wait:words.wait
 const i=n%data.length,w=data[i],kind=mode==='Ünite sınavı'?['Eşleştirme','Boşluk doldurma','Cümle sıralama'][n%3]:mode
 const answer=kind==='Eşleştirme'?w.meaning:kind==='Boşluk doldurma'?w.sentence.split(' ')[0]:w.sentence
 function reset(){next(0);type('');score('');count(0);turn(false)}
 function check(val:string){a.run(async()=>{const correct=answer.trim().normalize()===val.trim().normalize()
 await api('unit'+suffix+'&index='+i+'&correct='+correct,{})
 if(correct)count(points+1)
 score(correct?'Doğru!':'Tekrar çalış · '+answer);words.reload()})}
 return <><Select title="Etkinlik" value={mode} options={['Ders','Eşleştirme','Boşluk doldurma','Cümle sıralama','Ünite sınavı']} on={s=>{pick(s);reset()}}/>
 {n===data.length?<div className="glass stack">{mode==='Ders'?'Ders tamamlandı.':points+' / '+n+' doğru'}<button onClick={reset}>Tekrar çalış</button></div>:
 <article className="glass stack"><small>{kind} · {i+1} / {data.length}</small>
 {mode==='Ders'?<button aria-pressed={flip} className="flash" onClick={()=>turn(!flip)}><span dir="auto">{flip?w.meaning:w.word}</span><small dir="auto">{flip?w.translation:w.sentence}</small><small>{flip?'Soruyu görmek için tekrar tıklayın':'Yanıtı görmek için tıklayın'}</small></button>:<>
 <h2 dir="auto">{kind==='Eşleştirme'?w.word:w.translation}</h2>
 {kind==='Eşleştirme'?data.map(x=><button key={x.word} disabled={a.busy||!!result} onClick={()=>check(x.meaning)} dir="auto">{x.meaning}</button>):
 <><p dir="auto">{kind==='Boşluk doldurma'?w.sentence.replace(/^\S+/,'___'):w.sentence.split(' ').reverse().join(' / ')}</p><input aria-label="Yanıt" dir="auto" value={v} onChange={e=>type(e.target.value)}/><button disabled={!v.trim()||a.busy||!!result} onClick={()=>check(v)}>Kontrol et</button></>}
 {result&&<p role="status">{result} · {w.sentence} — {w.translation}</p>}</>}
 {(result||mode==='Ders')&&<button onClick={()=>{next(n+1);score('');type('');turn(false)}}>{n===3?'Sonucu gör':'Sonraki'}</button>}</article>}
 {a.notice}<h2>Sözcüklerim</h2>{words.data.length?words.data.map(x=><div className="tile" key={x.id}><strong dir="auto">{x.word}</strong> · {x.meaning} {x.score<0?'· Tekrar çalış':''} {x.source!=='unit'&&<Link to={'/resources/'+x.source}>Kaynak</Link>}</div>):<Link to="/resources">Henüz sözcük yok. Okuyucudan ekle</Link>}
 <Confirm title="Bu dil çiftini sıfırla" on={()=>a.run(async()=>{await api('words'+suffix,undefined,'DELETE');words.reload();reset()})}>Bu dil çiftinin sözcükleri ve sonuçları kaldırılacak.</Confirm></>
}
export function Exams(){
 const {data,wait,reload}=useData('exams'),[query,set]=useSearchParams(),a=useAction()
 const [kind,choose]=useState(''),[mode,pick]=useState('Deneme'),[count,size]=useState(3),[minutes,time]=useState(10),[key,renew]=useState(id)
 const [topic,type]=useState(''),[level,levelSet]=useState('LGS'),[typeQ,form]=useState('Özgün'),[msg,say]=useState('')
 if(!data)return wait
 const active=query.get('id'),options=Object.keys(data.choices),k=kind||options[0]
 function open(id:string){renew(crypto.randomUUID());set({id})}
 if(active)return <Attempt key={active} code={active} close={()=>{set({});reload()}}/>
 return <div className="reader stack"><h1>Ücretsiz sınavlar</h1>
 <div className="glass stack"><Select title="Düzey ve konu" value={k} options={options} on={choose}/><p>Onaylı havuzda {data.choices[k]} soru var.</p>
 <div className="grid"><Select title="Mod" value={mode} options={['Deneme','Çalışma']} on={pick}/><Select title="Soru sayısı" value={count} options={[1,2,3,5,10]} on={s=>size(+s)}/><Select title="Süre (dk)" value={minutes} options={[1,5,10,20,40]} on={s=>time(+s)}/></div>
 <button disabled={a.busy} className="primary" onClick={()=>a.run(async()=>open((await api('exams',{id:key,kind:k,count,mode,minutes})).id))}>Başla</button></div>
 {a.notice}<details className="box"><summary>AI ile soru hazırla</summary><div className="stack"><label>Konu<input maxLength={80} value={topic} onChange={e=>type(e.target.value)}/></label>
 <Select title="Düzey" value={level} options={[...levels.slice(0,2),'TYT','AYT','Okul','Üniversite','Dil']} on={levelSet}/><Select title="Tür" value={typeQ} options={['Özgün','Benzer beceri']} on={form}/>
 <p>Üretilen sorular inceleme sonrası havuza eklenir.</p><button disabled={a.busy||!topic.trim()} onClick={()=>a.run(async()=>{await api('questions',{topic,level,kind:typeQ});say('Soru incelemeye gönderildi.')})}>Soru üret</button>{msg}</div></details>
 <h2>Denemelerim</h2>{!data.attempts.length&&<p>Henüz bir deneme yok.</p>}{data.attempts.map((x:Row)=><button key={x.id} onClick={()=>open(x.id)}>{x.kind} · {x.score===null?'Devam et':'Sonuç · '+x.score+' doğru'}</button>)}
 {data.appeals.map((x:Row)=>{const q=JSON.parse(x.questions).find((v:Row)=>v.id===x.item)
 return <div key={x.attempt+x.item} className="box stack">İtiraz · {x.reason}<p>{q.stem}</p>Doğru seçeneği onayla
 {q.options.map((s:string,i:number)=><button key={i} onClick={()=>{const note=prompt('Karar gerekçesi');if(note)a.run(async()=>{await api('appeals/'+x.attempt,{item:x.item,answer:i,reason:note});reload()})}}>{s}</button>)}</div>})}</div>
}
function Attempt({code,close}:{code:string,close:()=>void}){
 const path='attempts/'+code,{data,wait,reload}=useData(path),[left,clock]=useState(0),a=useAction()
 useEffect(()=>{if(!data||data.score!==null)return
 const end=Date.now()+data.remaining*1000
 clock(data.remaining)
 const interval=setInterval(()=>{const n=Math.ceil((end-Date.now())/1000);clock(n);if(n<=0){clearInterval(interval);reload()}},1000)
 return ()=>clearInterval(interval)},[data])
 if(!data)return <>{wait}<button onClick={close}>Geri</button></>
 const done=data.score!==null,blank=data.questions.length-Object.keys(data.answers).length
 function post(x:Row){a.run(async()=>{await api(path,{rev:data!.rev,...x});reload()})}
 return <div className="reader stack"><button onClick={close}>Denemelere dön</button><h1>{data.kind}</h1>
 {done?<><p>{data.score} doğru · {data.questions.length-blank-data.score} yanlış · {blank} boş</p>{data.scores.map((s:Row,i:number)=><small key={i}>{s.note} · {s.score} doğru</small>)}</>:<div className="box sticky">{Math.max(0,left)} saniye · {blank} boş</div>}
 {a.notice}{a.error&&<button onClick={reload}>Kayıtlı yanıtları kontrol et</button>}
 {data.questions.map((q:Row,i:number)=><div className="glass stack" key={q.id}><small>{q.origin}</small><h2>{i+1}. {q.stem}</h2>
 {q.options.map((s:string,j:number)=><button aria-pressed={data.answers[q.id]===j} className={'choice '+(q.correct===j?'right':q.correct!=null&&data.answers[q.id]===j?'wrong':'')} disabled={a.busy||q.correct!=null} key={j} onClick={()=>post({item:q.id,choice:j})}>{s}</button>)}
 {q.correct!=null&&<p>Doğru yanıt · {q.options[q.correct]} — {q.reason}</p>}
 {done&&(data.appeals.some((x:Row)=>x.item===q.id)?<small>{data.appeals.find((x:Row)=>x.item===q.id).decision||'İncelemede'}</small>:<button onClick={()=>{const reason=prompt('İtiraz gerekçen');if(reason)a.run(async()=>{await api('appeals/'+code,{item:q.id,reason});reload()})}}>İtiraz et</button>)}</div>)}
 {!done?<Confirm title="Teslim et" on={()=>post({submit:true})}>{blank} boş yanıt var. Teslimden sonra yanıtlar değiştirilemez.</Confirm>:<><button onClick={close}>Yeni deneme</button><Link to="/resources">Alternatif kaynaklara bak</Link></>}</div>
}
