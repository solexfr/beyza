import {useState,useEffect} from 'react'
import {Link,useBlocker,useBeforeUnload,useParams} from 'react-router-dom'
import {Back,api,useMe,useSession,Row,Select,Confirm,Modal,goals,languages,levels,useAction,Problem} from './ui'
import {changed} from './main'

export function Settings(){
 const me=useMe(),{set}=useSession(),a=useAction(),{tab}=useParams()
 const [base,snapshot]=useState(me),[p,edit]=useState<Row>(me.profile),[saved,say]=useState('')
 const [conflict,compare]=useState<typeof me>(),[invalid,flag]=useState('')
 const dirty=JSON.stringify(base.profile)!==JSON.stringify(p)
 const block=useBlocker(dirty&&!!me)
 useBeforeUnload(e=>{if(dirty){e.preventDefault();e.returnValue=true}})
 useEffect(()=>{if(!dirty){edit(me.profile);snapshot(me)}},[me])
 function put(key:string,value:any){edit({...p,[key]:value});say('');if(key==='name')flag('')}
 function reset(){edit(base.profile);say('');flag('');compare(undefined)}
 function submit(){
 const name=p.name.trim(),problem=!name?'Görünen ad boş olamaz.':name.length>60?'Görünen ad en fazla 60 karakter olabilir.':''
 if(problem){flag(problem);say('');document.getElementById('display')?.focus();return}
 a.run(save)
 }
 async function save(){
 const send:Row={...p,name:p.name.trim()}
 try{
 const u=await api('me/profile',{...send,rev:base.rev},'PATCH')
 edit(u.profile);snapshot(u);set(u);changed();say('Ayarların kaydedildi.')
 }catch(e){
 if((e as Problem).status===409){
 const current=await api('me/profile')
 if(Object.keys(send).every(k=>JSON.stringify(send[k])===JSON.stringify(current.profile[k]))){snapshot(current);edit(current.profile);set(current);say('Ayarların kaydedildi.');return}
 compare(current)
 }
 throw e
 }}
 function pick(key:string,title:string,options:any[]){return <Select {...{title,options}} value={p[key]} on={s=>put(key,typeof p[key]==='number'?+s:s)}/>}
 function toggle(key:string,label:string){return <label><input type="checkbox" checked={p[key]} onChange={e=>put(key,e.target.checked)}/> {label}</label>}
 const list=[['','Seçmedim'],...goals]
 return <section className="stack"><div className="row between"><h1>Ayarlar</h1><Back/></div>
 <div className="row"><Link to="/settings">Hesabım</Link><Link to="/settings/help">Yardım ve gizlilik</Link></div>
 {tab==='help'?<article className="glass stack"><h2>Yardım ve gizlilik</h2>
 <strong>Öneriler nasıl oluşuyor?</strong><p>Hedef, güçlük, düzey, süre ve tamamladığın adımlar <Link to="/dashboard">paneldeki</Link> sıralamayı belirler.</p>
 <strong>Neden giriş isteniyor?</strong><p>Tercihlerini, özel ders içeriğini ve ilerlemeni hesabına bağlamak için. Akran yardımında adın paylaşılmaz.</p>
 <strong>Beyza yanıt vermiyorsa ne yapabilirim?</strong><p>Bağlantını kontrol et. <Link to="/chat">Sohbette</Link> aynı mesajı tekrar dene veya <Link to="/resources">kataloğu aç.</Link></p>
 <strong>İlerlemem kaydedildi mi?</strong><p>Dersini yeniden aç. Tamamlandı yazısı sunucu kaydını gösterir. Bekleyen cihaz kayıtlarını <Link to="/offline">çevrimdışı alanda</Link> kontrol et.</p>
 <p>Hesabın, tercihler, plan, sınav ve katkıların sunucuda saklanır. Ders ve ölçme sohbetlerinde son mesajların, dil tercihin ve seçilen izinli alıntılar AI sağlayıcısına iletilebilir. Hassas bilgi yazma. Geçmişinden bir sohbeti seçip silebilirsin. Özel destek konuşmaları akademik önerilere katılmaz.</p></article>:
 <><form className="stack" noValidate onSubmit={e=>{e.preventDefault();submit()}}><fieldset className="glass stack" disabled={a.busy}><h2>Hesabım</h2><p>E-posta ile giriş · {me.email}</p>
 <label>Görünen ad<input id="display" required maxLength={60} aria-invalid={!!invalid} aria-describedby={invalid?'display-error':undefined} value={p.name} onChange={e=>put('name',e.target.value)}/></label>
 {invalid&&<small id="display-error" role="alert" className="field-error">{invalid}</small>}
 <h2>Öğrenme tercihlerim</h2><div className="grid">{pick('goal','Hedef',list)}{pick('difficulty','Zorlandığım alan',list)}{pick('level','Düzey',['',...levels])}{pick('minutes','Süre (dk)',[['0','Sınır yok'],5,8,10,15,30,60])}{pick('help','Yardım edebileceğim alan',list)}
 {pick('target','Öğrenilen dil',languages)}{pick('language','Açıklama dili',languages)}{pick('size','Yazı boyutu (%)',[100,125,150])}</div>
 <strong>Önerilerde gizlediğin konular</strong>{goals.map(([key,title])=><label key={key}><input type="checkbox" checked={p.hidden.includes(key)} onChange={e=>put('hidden',e.target.checked?[...p.hidden,key]:p.hidden.filter((k:string)=>k!==key))}/> {title}</label>)}
 {toggle('video','Video önerilerine izin ver')}
 <Confirm title="Tercihleri sıfırla" on={()=>edit({...p,goal:'',difficulty:'',level:'',minutes:0,help:'',hidden:[],video:true})}>Hedef, güçlük, düzey, süre, yardım ve gizli konular sıfırlanır. Sohbet ve ilerleme kalır. Uygulamak için kaydet.</Confirm>
 <h2>Erişilebilirlik ve gizlilik</h2>
 {toggle('reduced','Hareketi azalt (kapalıyken sistem ayarını kullan)')}{toggle('low','Veri tasarrufu')}{toggle('memory','Yeni destek sohbetlerini geçmişe kaydet')}{toggle('invites','Mentorluk davetlerini kabul et')}{toggle('announce','Kanal duyurularını göster')}
 {me.role==='teacher'&&<>{toggle('welcome','Yeni üyelere karşılama daveti gönder')}{toggle('share','Onaylı iletişim alanını kabul eden doğrulanmış yetişkinlere aç (kopyalanan bilgiler geri alınamaz)')}</>}
 {['teacher','expert'].includes(me.role)&&toggle('available','Yeni başvurulara açığım')}
 <Link to="/offline">Cihazdaki paketleri yönet</Link><Link to="/chat">Sohbetleri yönet</Link></fieldset>
 <div className="box stack sticky">{a.notice}{saved&&<p role="status">{saved}</p>}<div className="row"><button className="primary" disabled={!dirty||a.busy}>Kaydet</button><button type="button" disabled={!dirty||a.busy} onClick={reset}>Vazgeç</button></div></div></form><Password/></>}
 {block.state==='blocked'&&<Modal title="Kaydedilmemiş değişiklikler" close={()=>block.reset()}><button onClick={()=>block.reset()}>Düzenlemeye devam et</button><button onClick={()=>{reset();block.proceed()}}>Değişikliklerden vazgeç</button></Modal>}
 {conflict&&<Modal title="Bu ayarlar başka bir yerde değiştirildi." close={()=>compare(undefined)}>{Object.keys(p).filter(k=>String(conflict.profile[k])!==String(p[k])).map(k=><p key={k}>Güncel değer “{String(conflict.profile[k])}” · Taslağın “{String(p[k])}”</p>)}<button onClick={()=>{snapshot(conflict);set(conflict);compare(undefined)}}>Taslağı koru ve yeniden incele</button><button onClick={()=>{edit(conflict.profile);set(conflict);snapshot(conflict);compare(undefined)}}>Güncel ayarlara dön</button></Modal>}
 </section>
}
function Password(){
 const a=useAction(),[ok,say]=useState(false)
 return <form className="box stack" onSubmit={e=>{e.preventDefault();const form=e.currentTarget;say(false);a.run(async()=>{await api('auth/password',Object.fromEntries(new FormData(form)));form.reset();say(true)})}}>
 <label>Mevcut şifre<input type="password" autoComplete="current-password" name="old" required/></label><label>Yeni şifre<input type="password" autoComplete="new-password" name="password" minLength={8} required/></label><button disabled={a.busy}>Şifreyi değiştir</button>{a.notice}{ok&&<p>Şifren değiştirildi. Diğer oturumlar kapatıldı.</p>}</form>
}

