import {Link,useParams} from 'react-router-dom'
import {useState} from 'react'
import {Row,api,id,useData,useMe,useAction,Confirm,Select,Modal} from './ui'
const labels:Row={pending:'İncelemede',approved:'Onaylandı',changes:'Düzeltme gerekli',rejected:'Reddedildi',suspended:'Askıda',teacher:'Eğitimci',expert:'Rehberlik uzmanı',published:'Yayında',hidden:'Gizlendi',asked:'Talep bekliyor',offered:'Davet var',accepted:'Kabul edildi',withdrawn:'Geri çekildi',expired:'Geçersiz',waiting:'Yanıt bekleniyor',cancelled:'İptal edildi',answered:'Yanıtlandı',auto:'Karşılama daveti',request:'İletişim talebi',direct:'Mentorluk daveti'}
function report(kind:string,target:string){
 const reason=prompt('Bildirim gerekçen')
 return reason?api('reports',{reason,target,kind}):Promise.resolve()
}
export function ReviewQueue(){
 const me=useMe(),{data,wait,reload}=useData('review'),a=useAction()
 const [role,pick]=useState('teacher')
 function decide(kind:string,key:string,action:string){const body=prompt('İnceleme gerekçesi');if(body)a.run(async()=>{await api('review/'+kind+'/'+key+'/'+action,{body});reload()})}
 if(!data)return wait
 return <section className="box stack"><h2>Yetki ve inceleme</h2>
 {me.role==='student'&&<details><summary>Kurumsal yetki başvurusu</summary>
 <form className="stack" onSubmit={e=>{e.preventDefault();const form=e.currentTarget;a.run(async()=>{await api('apply',{role,...Object.fromEntries(new FormData(form))});form.reset();reload()})}}>
 <Select title="Görev" value={role} on={pick} options={[['teacher','Eğitimci'],['expert','Rehberlik uzmanı']]}/>
 <label>Kurum<input required name="institution" maxLength={80}/></label><label>Kurumsal doğrulama referansı<input name="proof" minLength={5} maxLength={300} required/></label>
 <p>Kimlik numarası veya kişisel iletişim bilgisi yazma. Onaydan sonra kurum adı görünür.</p><button disabled={a.busy}>Başvur</button></form></details>}
 {a.notice}
 {data.apps.map((x:Row)=><div className="tile stack" key={x.id}>{x.institution} · {labels[x.role]} · {labels[x.status]}<p>{x.proof}</p>{x.note}
 {me.role==='reviewer'&&<div className="row">{x.status==='approved'?<button onClick={()=>decide('apps',x.id,'suspend')}>Askıya al</button>:<><button onClick={()=>decide('apps',x.id,'approve')}>Kurum ve yetkiyi doğruladım</button><button onClick={()=>decide('apps',x.id,'changes')}>Ek belge iste</button><button onClick={()=>decide('apps',x.id,'reject')}>Reddet</button></>}</div>}</div>)}
 {data.posts.map((x:Row)=><div key={x.id} className="tile stack">{x.body}
 {x.status==='pending'?<div className="row"><button onClick={()=>decide('posts',x.id,'approve')}>Yayımla</button><button onClick={()=>decide('posts',x.id,'reject')}>Reddet</button></div>:<button onClick={()=>decide('posts',x.id,'suspend')}>Gizle</button>}</div>)}
 {data.reports.map((x:Row)=><div className="tile" key={x.id}>{x.reason} · {x.target}<button onClick={()=>decide('reports',x.id,'approve')}>İncelemeyi kapat</button></div>)}</section>
}
export function Mentors(){
 const {id:k}=useParams(),me=useMe(),a=useAction()
 const {data:d,wait,reload}=useData<any>(k?'channels/'+k:'mentors')
 const [q,type]=useState(''),[post,write]=useState(''),[parent,set]=useState(''),[available,toggle]=useState(false),[msg,say]=useState('')
 if(!d)return wait
 function act(action:string){a.run(async()=>{say('');await api('channels/'+k+'/'+action,{});say(action.startsWith('invite')||action==='request'?'Güncel durumu gelen kutundan kontrol et.':'');reload()})}
 const own=me.id===k,joined=d.state==='joined'
 if(!k){
 const items=d.filter((x:Row)=>(!available||x.available)&&[x.name,x.institution,x.specialty,x.lang].join(' ').toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')))
 return <div className="stack"><h1>Mentorlar</h1><input aria-label="Mentor ara" placeholder="Kurum, konu veya dil ara" value={q} onChange={e=>type(e.target.value)}/><label><input type="checkbox" checked={available} onChange={e=>toggle(e.target.checked)}/> Yalnızca uygun eğitimciler</label>
 {!items.length&&<div className="glass stack">Uygun eğitimci bulunamadı.<Link to="/resources">Kaynakları keşfet</Link></div>}
 <div className="grid">{items.map((x:Row)=><article key={x.id} className="glass stack"><h2>{x.name}</h2>{x.institution} · {x.lang}<p>{x.specialty}</p><small>Doğrulanmış eğitimci</small><Link to={'/channels/'+x.id}>{x.state==='joined'?'Kanala dön':'Kanalı aç'}</Link></article>)}</div><Link to="/studio">Kurumsal başvuru</Link></div>
 }
 return <div className="stack reader"><Link to="/mentors">← Mentorlar</Link><h1>{d.name}</h1><p>{d.institution} · {d.lang}</p>
 {d.links.map((x:Row)=><Link key={x.id} to={'/resources/'+x.id}>{x.title}</Link>)}
 {!own&&<div className="row">{d.state==='blocked'?<button onClick={()=>act('unblock')}>Engeli kaldır</button>:<>
 {joined?<><button onClick={()=>act('leave')}>Kanaldan ayrıl</button><button onClick={()=>act(d.muted?'unmute':'mute')}>{d.muted?'Sesi aç':'Sessize al'}</button>
 <button onClick={()=>act('request')}>İletişim talep et</button></>:<button onClick={()=>act('join')}>Katıl</button>}<button onClick={()=>act('block')}>Engelle</button><button onClick={()=>a.run(()=>report('channel',k))}>Bildir</button></>}</div>}
 {a.notice}{msg}<Link to="/inbox">Gelen kutusu</Link>
 {d.members.map((x:Row,i:number)=><button key={x.owner} onClick={()=>act('invite?target='+x.owner)}>Üye {i+1} için mentorluk daveti</button>)}
 {d.posts.map((x:Row)=><article className="box stack" key={x.id}><small>{x.teacher?'Eğitimci yanıtı':'Soru'} · {labels[x.status]}</small>{x.parent&&<small>{d.posts.find((v:Row)=>v.id===x.parent)?.body}</small>}<p>{x.body}</p><div className="row">
 {own&&!x.parent&&<button onClick={()=>set(x.id)}>Yanıtla</button>}
 {x.mine&&<button onClick={()=>a.run(async()=>{await api('review/posts/'+x.id+'/withdraw',{body:'Geri çek'});reload()})}>Geri çek</button>}
 <button onClick={()=>a.run(()=>report('post',x.id))}>{x.mine?'İtiraz et':'Bildir'}</button></div></article>)}
 {(joined||parent)&&<div className="glass stack"><label>{parent?'Eğitimci yanıtın':'Genel ders sorusu'}<textarea maxLength={800} value={post} onChange={e=>write(e.target.value)}/></label><small>Kişisel bilgi paylaşma. İçerikler incelemeden sonra yayımlanır.</small>
 <button disabled={a.busy||post.trim().length<3} onClick={()=>a.run(async()=>{await api('posts/'+k,{body:post,parent});write('');set('');reload()})}>İncelemeye gönder</button><button onClick={()=>{write('');set('')}}>Vazgeç</button></div>}</div>
}
export function Inbox(){
 const {data,wait,reload}=useData('inbox'),a=useAction(),[unread,toggle]=useState(false),[card,show]=useState<Row>()
 if(!data)return wait
 function send(x:Row,v:string){a.run(async()=>{const res=await api('offers/'+x.id+'/'+v,{});if(v==='open')show(res);reload();window.dispatchEvent(new Event('inbox'))})}
 const items=[...data.offers,...data.notices].filter(x=>!unread||x.unread)
 return <section className="stack reader"><h1>Gelen kutusu</h1><div className="row">
 <button aria-pressed={unread} onClick={()=>toggle(!unread)}>Okunmamış</button><button onClick={()=>a.run(async()=>{await api('inbox/read',{});reload();window.dispatchEvent(new Event('inbox'))})}>Tümünü okundu işaretle</button><button onClick={reload}>Yenile</button></div>
 {a.notice}{!items.length&&<p>Burada henüz ileti yok. <Link to="/mentors">Mentorları keşfet</Link></p>}
 {items.map(x=><article className="glass stack" key={x.id}>{x.unread?'Yeni ':''}{x.title||labels[x.kind]} {labels[x.state]}
 {x.channel&&<div className="row">{((x.sender&&x.state==='asked')||(!x.sender&&x.state==='offered'))&&<><Confirm title="Kabul et" on={()=>send(x,'accept')}>İzinli kurumsal kanalı açmak istiyor musun? Kişisel bilgilerin eğitimciye gönderilmez.</Confirm><button onClick={()=>send(x,'decline')}>Reddet</button></>}
 {!x.sender&&x.state==='accepted'&&<button onClick={()=>send(x,'open')}>Kartı aç</button>}
 {['asked','offered','accepted'].includes(x.state)&&<button onClick={()=>send(x,'cancel')}>Geri çek</button>}
 {!x.sender&&<><button onClick={()=>send(x,'read')}>Okundu</button><button onClick={()=>a.run(async()=>{await api('channels/'+x.channel+'/block',{});reload()})}>Engelle</button><button onClick={()=>a.run(()=>report('offer',x.id))}>Bildir</button></>}</div>}</article>)}
 {card&&<Modal title="Mentorluk" close={()=>show(undefined)}>{card.contact||<Link to={'/channels/'+card.channel}>Denetimli kurumsal kanala dön</Link>}</Modal>}
 </section>
}
export function Support(){
 const {data,wait,reload}=useData('support'),a=useAction(),[expert,pick]=useState(''),[text,type]=useState(''),[preview,show]=useState(false),[key,renew]=useState(id)
 if(!data)return wait
 return <section className="reader stack"><h1>Rehberlik desteği</h1><p>Yalnızca seçtiğin kısa soru görevli uzmana iletilir. Bu alan acil yardım hattı değildir.</p>
 <Link to="/chat?mode=SUPPORT">Destek ve kariyer</Link>
 {!data.people.length?<div className="box stack">Şu anda uygun uzman yok. Okulunun rehberlik birimine başvurabilirsin.<button onClick={reload}>Tekrar dene</button></div>:
 <div className="glass stack"><Select title="Uzman" value={expert} options={[[ '', 'Uzman seç'],...data.people.map((x:Row)=>[x.id,x.name+' · '+x.institution+' · '+x.specialty])]} on={pick}/>
 <label>Kısa soru<textarea value={text} onChange={e=>type(e.target.value)} maxLength={600}/></label>
 <button disabled={!expert||text.trim().length<3} onClick={()=>show(true)}>Önizle</button></div>}
 {preview&&<Modal title="Paylaşılacak soru" close={()=>show(false)}><p>{text}</p><button onClick={()=>show(false)}>Vazgeç</button><button disabled={a.busy} onClick={()=>a.run(async()=>{await api('support',{id:key,expert,question:text,consent:true});show(false);type('');renew(id());reload()})}>Onayla ve gönder</button>{a.notice}</Modal>}{!preview&&a.notice}
 {data.requests.map((x:Row)=><article key={x.id} className="box stack"><strong>{labels[x.state]}</strong>{x.question}<p>{x.answer}</p>
 {x.state==='waiting'&&<button onClick={()=>{const body=x.mine?'İptal':prompt('Kurumsal yanıt');if(body)a.run(async()=>{await api('support/'+x.id,{body});reload()})}}>{x.mine?'Talebi iptal et':'Yanıtla'}</button>}</article>)}</section>
}
