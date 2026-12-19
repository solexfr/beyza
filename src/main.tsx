import {useState,useEffect,useLayoutEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {createBrowserRouter,RouterProvider,Link,NavLink,Routes,Route,Navigate,useNavigate,useLocation} from 'react-router-dom'
import {Session,Account,account,useSession,api,Boundary,Notice,Icon,Modal,id,read,save,useAction,useData} from './ui'
import {Home,Catalog,Course,Dashboard} from './courses'
import {Settings} from './settings'
import {Chat} from './chat'
import {Reader,Studio,Offline} from './resources'
import {Languages,Plan,Exams} from './learn'
import {Mentors,Inbox,Support} from './community'
import {Workspace} from './workspace'
import './style.css'

const routes=[['dashboard','Panel'],['resources','Kaynaklar'],['plan','Yolum'],['chat','Beyza'],['languages','Dil'],['exams','Sınav'],['mentors','Mentorlar'],['inbox','Gelen kutusu'],['workspace','Çalışma alanı'],['studio','Stüdyo'],['support','Destek'],['offline','Çevrimdışı'],['settings','Ayarlar'],['settings/help','Yardım ve gizlilik']]
const valid=/^\/(?:(?:chat|resources|channels|courses)(?:\/[\w-]+)?|dashboard|workspace|settings(?:\/help)?|plan|languages|exams|mentors|inbox|studio|support|offline)$/
type Intent={path:string,text?:string,key:string,until:number}
let next:Intent|undefined
export function pending(path:string,text?:string){next={path,text,key:id(),until:Date.now()+600000}}
let initial:Intent|undefined,out=false
export function first(){const t=initial;initial=undefined;return t}
const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('beyza'):null
export function changed(){channel?.postMessage('profile')}
function App(){
 const [user,setUser]=useState<Account|null>(),[failed,fail]=useState(false),[flash,say]=useState('')
 const [point,move]=useState<{x:number,y:number,el:HTMLElement}|null>(null),[draft,type]=useState('')
 const nav=useNavigate(),loc=useLocation()
 const path=loc.pathname
 function set(u:Account|null){
 if(read('beyza-owner')!==u?.id)save('beyza-package')
 save('beyza-owner',u?.id)
 if(u)out=false
 account(u?.id||'');setUser(u)}
 function clear(){type('');move(null);next=initial=undefined;save('beyza-package');set(null)}
 function leave(){out=true;clear();nav('/',{replace:true})}
 function expire(){clear();say('Oturumun sona erdi. Yeniden giriş yap.');nav('/login',{replace:true})}
 useEffect(()=>{
 let live=true
 function sync(ev?:MessageEvent){
 const mode=ev?.data
 if(mode==='logout'||mode==='login'){leave();setUser(undefined)}
 api('session').then(u=>{if(live){set(u);fail(false)}},()=>{if(live&&mode!=='profile')fail(true)})
 }
 sync()
 function page(e:PageTransitionEvent){if(e.persisted)location.reload()}
 window.addEventListener('expired',expire);window.addEventListener('pageshow',page);channel?.addEventListener('message',sync)
 return ()=>{live=false;window.removeEventListener('expired',expire);window.removeEventListener('pageshow',page);channel?.removeEventListener('message',sync)}
 },[])
 useLayoutEffect(()=>{move(null);window.scrollTo(0,0)
 if(!['/register','/login'].includes(path)){next=undefined;say('')}
 },[path])
 useLayoutEffect(()=>{document.documentElement.dataset.reduced=String(!!user?.profile.reduced);document.documentElement.style.setProperty('--scale',String((user?.profile.size||100)/100))},[user])
 function ask(e:React.MouseEvent){
 const el=e.currentTarget as HTMLElement,b=el.getBoundingClientRect()
 move({x:e.detail?e.clientX:b.left+b.width/2,y:e.detail?e.clientY:b.bottom,el})
 }
 function send(){if(!draft.trim())return
 pending('/chat',draft.trim());type('');move(null)
 if(user){initial=next;next=undefined;nav('/chat')}else nav('/login')}
 if(failed)return <Notice error="Oturum kontrol edilemedi." retry={()=>location.reload()}/>
 if(user===undefined)return <p role="status">Oturum kontrol ediliyor…</p>
 const guest=path==='/'||path==='/login'||path==='/register'
 return <Session.Provider value={{user,set,ask}}>
 <Header leave={leave}/>
 {flash&&<p role="alert">{flash}</p>}
 <main key={user?.id||'guest'}><Boundary key={path}>
 {user&&guest?<Navigate to={path!=="/"&&next&&next.until>Date.now()&&valid.test(next.path.split(/[?#]/)[0])?next.path:"/dashboard"} replace/>:!user&&!guest?(valid.test(path)?<Require path={path}/>:<Notice error="Bu sayfa bulunamadı."/>):<Routes>
 <Route path="/" element={<Home/>}/><Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth register/>}/>
 <Route path="/dashboard" element={<Dashboard/>}/><Route path="/courses/:id" element={<Course/>}/>
 <Route path="/settings/:tab?" element={<Settings/>}/><Route path="/resources" element={<Catalog/>}/>
 <Route path="/resources/:id" element={<Reader/>}/><Route path="/workspace" element={<Workspace/>}/><Route path="/studio" element={<Studio/>}/>
 <Route path="/chat/:id?" element={<Chat/>}/><Route path="/offline" element={<Offline/>}/>
 <Route path="/languages" element={<Languages/>}/><Route path="/plan" element={<Plan/>}/><Route path="/exams" element={<Exams/>}/>
 <Route path="/mentors" element={<Mentors/>}/><Route path="/channels/:id?" element={<Mentors/>}/><Route path="/inbox" element={<Inbox/>}/><Route path="/support" element={<Support/>}/>
 <Route path="*" element={<Notice error="Bu sayfa bulunamadı."/>}/></Routes>}
 </Boundary></main>
 {point&&<Capsule {...{point,draft,type,send}} close={()=>move(null)}/>}
 </Session.Provider>
}
function Require({path}:{path:string}){const nav=useNavigate();useEffect(()=>{if(out){out=false;nav('/',{replace:true})}else{pending(path+location.search+location.hash);nav('/login',{replace:true})}},[]);return null}
function Header({leave}:{leave:()=>void}){
 const {user,ask}=useSession(),loc=useLocation(),nav=useNavigate(),a=useAction()
 const [light,toggle]=useState(read('soru-theme')==='light'),[menu,show]=useState(false)
 const {data,reload}=useData(user?'inbox/count':'')
 useEffect(()=>{if(user)reload();window.addEventListener('inbox',reload);return ()=>window.removeEventListener('inbox',reload)},[loc.key,user])
 useEffect(()=>{document.documentElement.dataset.theme=light?'light':'dark';save('soru-theme',light?'light':'dark')},[light])
 function logout(){if(read('beyza-package')&&!confirm('Çevrimdışı paket ve varsa bekleyen ilerleme silinecek. Çıkmak istiyor musun?'))return
 a.run(async()=>{await api('auth/logout',{});show(false);leave();channel?.postMessage('logout')})}
 return <header><Link className="brand" to="/" aria-label="Beyza ana sayfa">Be<span>yz</span>a</Link>
 {user&&<nav>{routes.slice(0,5).map(([p,l])=><NavLink key={p} to={'/'+p}>{l}</NavLink>)}</nav>}
 <div className="row"><button className="round" aria-label={light?'Koyu temaya geç':'Açık temaya geç'} onClick={()=>toggle(!light)}><Icon name={light?'moon':'sun'}/></button>
 {(!user||loc.pathname==='/dashboard')&&<button className="primary ask" onClick={ask} aria-label="Beyza’ya sor" data-ask><span><Icon name="sparkles"/>Beyza’ya sor</span></button>}
 {user?<button onClick={()=>show(true)} aria-label="Profil menüsü"><span className="username">{user.profile.name}</span>{data?.count>0&&<b>{data?.count}</b>}<Icon name="menu"/></button>:<Link className="button" to="/login">Giriş yap</Link>}</div>
 {menu&&user&&<Modal title="Menü" close={()=>show(false)}><div className="menu">{routes.map(([p,l])=><NavLink key={p} state={{back:loc.pathname}} to={'/'+p} onClick={()=>show(false)}>{l}{p==='inbox'&&data?.count>0?' ('+data?.count+')':''}</NavLink>)}</div><button disabled={a.busy} onClick={logout}>Çıkış yap</button>{a.notice}</Modal>}
 </header>
}
function Capsule({point,draft,type,send,close}:any){
 const ref=useRef<HTMLFormElement>(null)
 useLayoutEffect(()=>{
 const form=ref.current!,v=window.visualViewport
 function pos(){
 const x=v?.offsetLeft||0,y=v?.offsetTop||0,w=v?.width||innerWidth,h=v?.height||innerHeight
 form.style.width=Math.min(440,w-24)+'px'
 const side=(a:number,b:number,c:number,d:number)=>Math.max(b+12,Math.min(b+c-d-12,a+d+24>b+c?a-d-12:a+12))+'px'
 form.style.left=side(point.x,x,w,form.offsetWidth);form.style.top=side(point.y,y,h,form.offsetHeight)
 }
 function away(e:PointerEvent){if(!form.contains(e.target as Node)&&!(e.target as Element).closest('[data-ask]'))close()}
 pos();form.querySelector('input')?.focus({preventScroll:true})
 const targets=[window,v]
 targets.forEach(t=>{t?.addEventListener('resize',pos);t?.addEventListener('scroll',pos)})
 document.addEventListener('pointerdown',away)
 return ()=>{targets.forEach(t=>{t?.removeEventListener('resize',pos);t?.removeEventListener('scroll',pos)});document.removeEventListener('pointerdown',away)}
 },[point])
 return <form ref={ref} className="glass composer capsule" onKeyDown={e=>{if(e.key==='Escape'){close();point.el.focus()}if(e.nativeEvent.isComposing&&e.key==='Enter')e.preventDefault()}} onSubmit={e=>{e.preventDefault();send()}}>
 <input aria-label="Beyza’ya mesaj" maxLength={2000} value={draft} placeholder="Neyi geliştirmek istiyorsun?" onChange={e=>type(e.target.value)}/><button aria-label="Gönder" className="primary round" disabled={!draft.trim()}><Icon name="send"/></button></form>
}
function Auth({register=false}){
 const {set}=useSession(),nav=useNavigate(),a=useAction()
 const [reveal,toggle]=useState(false),[forgot,show]=useState(false)
 const [recovery,showCode]=useState(''),[verified,hold]=useState<Account>()
 function finish(u:Account){channel?.postMessage('login');set(u)}
 function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault()
 const body=Object.fromEntries(new FormData(e.currentTarget))
 a.run(async()=>{
 const {id,recovery}=await api('auth/'+(register?'register':'login'),body)
 const u=await api('session')
 if(!u||u.id!==id)throw Error('Oturum doğrulanamadı. Çerezlere izin verip yeniden giriş yap.')
 const dest=next&&next.until>Date.now()&&valid.test(next.path.split(/[?#]/)[0])?next:undefined
 if(dest?.text)initial=dest
 next=dest;if(recovery){hold(u);showCode(recovery)}else finish(u)
 })
 }
 if(recovery)return <div className="glass narrow stack"><h1>Kurtarma kodun</h1><p>Bu tek kullanımlık kodu güvenli bir yerde sakla. Bir yıl geçerlidir ve bu ekranı kapatınca tekrar gösterilmez. Kimseyle paylaşma.</p><code>{recovery}</code><button onClick={()=>{showCode('');if(verified)finish(verified);else show(false)}}>Kodu sakladım</button></div>
 if(forgot)return <form className="glass narrow stack" onSubmit={e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));a.run(async()=>{showCode((await api('auth/recover',data)).recovery)})}}>
 <h1>Şifremi unuttum</h1><p>Kayıtta aldığın tek kullanımlık kodla yeni bir şifre belirle. Tüm açık oturumlar kapatılır.</p>
 <label>E-posta<input name="email" type="email" required autoComplete="email"/></label><label>Kurtarma kodu<input name="code" type="password" autoComplete="off" required/></label><label>Yeni şifre<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required/></label>
 <button disabled={a.busy}>Şifremi sıfırla</button>{a.notice}<button type="button" onClick={()=>show(false)}>Girişe dön</button></form>
 return <form className="glass narrow stack" onSubmit={submit}><h1>{register?'Hesap oluştur':'Giriş yap'}</h1>
 {next&&<small>{next.text?'Girişten sonra mesajın gönderilecek.':'Girişten sonra seçimine döneceksin.'}</small>}
 {register&&<label>Görünen ad<input name="name" required maxLength={60} autoComplete="nickname"/></label>}
 <label>E-posta<input name="email" type="email" required autoComplete="email"/></label>
 <label>Şifre (en az 8 karakter)<input name="password" type={reveal?'text':'password'} required minLength={8} maxLength={128} autoComplete={register?'new-password':'current-password'}/></label>
 <label><input type="checkbox" checked={reveal} onChange={()=>toggle(!reveal)}/> Şifreyi göster</label>
 {a.notice}<button disabled={a.busy} className="primary">{register?'Hesap oluştur':'Giriş yap'}</button>
 <Link to={register?'/login':'/register'}>{register?'Giriş yap':'Hesap oluştur'}</Link>
 {!register&&<button type="button" onClick={()=>show(true)}>Şifremi unuttum</button>}
 <Link to="/" onClick={()=>{next=undefined}}>Vazgeç</Link></form>
}
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js').catch(()=>{})
document.getElementById('root')!.removeAttribute('role')
createRoot(document.getElementById('root')!).render(<RouterProvider router={createBrowserRouter([{path:'*',element:<App/>}])}/>)


