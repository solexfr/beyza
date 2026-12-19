import React,{useState,useContext,useEffect,useRef,useCallback,createContext} from 'react'
import {Link,useLocation} from 'react-router-dom'
export type Row=Record<string,any>
export type Account={id:string,profile:Row,role:string,email:string,rev:number,adult:boolean}
export const Session=createContext<{user:Account|null,set:(u:Account|null)=>void,ask:(e:React.MouseEvent)=>void}> (null!)
export const useSession=()=>useContext(Session)
export const useMe=()=>useSession().user!
export const id=()=>crypto.randomUUID()
let epoch=0,owner=''
export function account(next:string){if(next!==owner){epoch++;owner=next}}
export class Problem extends Error{constructor(message:string,public status=0){super(message)}}
export async function api(path:string,body?:unknown,method=body===undefined?'GET':'POST',binary=false):Promise<any>{
 const ticket=epoch
 let res:Response
 try{
 res=await fetch('/api/'+path,{method,headers:{'X-Beyza':'1','X-Account':owner,...(body instanceof FormData?{}:{'Content-Type':'application/json'})},body:body instanceof FormData?body:JSON.stringify(body),signal:AbortSignal.timeout(36000),cache:'no-store'})
 }catch{throw new Problem('Bağlantı kesildi. İşlem doğrulanmadı. Bağlantını kontrol edip tekrar dene.')}
 if(ticket!==epoch)throw new Problem('Hesap değişti.')
 if(binary&&res.ok)return res.blob()
 const data=await res.json().catch(()=>{throw new Problem('Yanıt okunamadı. Tekrar dene.')})
 if(!res.ok){
 if(res.status===401&&owner&&!path.startsWith('auth/login'))window.dispatchEvent(new Event('expired'))
 throw new Problem((data.message||'İşlem tamamlanamadı. Tekrar dene.')+(res.status===429?' '+res.headers.get('retry-after')+' sn.':''),res.status)}
 return data
}
export function useData<T=Row>(path:string){
 const [state,set]=useState<{path:string,data?:T,error?:string}>({path:''})
 const [tick,update]=useState(0)
 const reload=useCallback(()=>update(i=>i+1),[])
 useEffect(()=>{let live=true
 if(path)api(path).then(data=>{if(live)set(data==null?{path,error:'İçerik okunamadı. Tekrar dene.'}:{path,data})},e=>{if(live)set({path,error:e.message})})
 return ()=>{live=false}},[path,tick])
 const data=state.path===path?state.data:undefined
 const wait=state.path===path&&state.error?<Notice error={state.error} retry={reload}/>:<p role="status">İçerik hazırlanıyor…</p>
 return {data,wait,reload}
}
export function useAction(){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false)
 const lock=useRef(false)
 async function run(fn:()=>Promise<unknown>){
 if(lock.current)return
 lock.current=true;setBusy(true);setError('')
 try{await fn()}catch(e){setError((e as Error).message)}finally{lock.current=false;setBusy(false)}
 }
 return {busy,run,error,notice:busy?<p role="status">İşlem sürüyor…</p>:error?<p role="alert">{error}</p>:null}
}
export function Notice({error,retry}:{error:string,retry?:()=>void}){return <div className="box"><p role="alert">{error}</p><div className="row">{retry&&<button onClick={retry}>Tekrar dene</button>}<Link to="/">Ana sayfa</Link></div></div>}
export function Select({title,value,on,options}:{title:string,value:string|number,on:(s:string)=>void,options:(string|number|string[])[]}){
return <label>{title}<select value={value} onChange={e=>on(e.target.value)}>{options.map(v=>Array.isArray(v)?<option key={v[0]} value={v[0]}>{v[1]}</option>:<option key={v}>{v}</option>)}</select></label>}
export function Modal({title,close,children}:{title:string,close:()=>void,children:React.ReactNode}){
 const d=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const node=d.current!;node.showModal();return ()=>node.close()},[])
 return <dialog ref={d} aria-label={title} onCancel={close} onClick={e=>{if(e.target===d.current)close()}}><section className="stack"><div className="row between"><h2>{title}</h2><button type="button" aria-label="Kapat" onClick={close}>×</button></div>{children}</section></dialog>
}
export function Confirm({title,children,on,label='Onayla'}:{title:string,children?:React.ReactNode,on:()=>void,label?:string}){
 const [open,show]=useState(false)
 return <><button type="button" onClick={()=>show(true)}>{title}</button>{open&&<Modal title={title} close={()=>show(false)}>{children}<div className="row"><button type="button" onClick={()=>show(false)}>Vazgeç</button><button type="button" className="primary" onClick={()=>{show(false);on()}}>{label}</button></div></Modal>}</>
}
export function Back(){const {state}=useLocation();return <Link className="button" to={state?.back?.match(/^\/(courses|chat|dashboard|resources|plan|languages|mentors|inbox|studio|support|exams|offline)(\/[\w-]+)?$/)?.[0]||'/dashboard'}>← Geri</Link>}
export class Boundary extends React.Component<React.PropsWithChildren,{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<Notice error="Bu bölüm açılamadı." retry={()=>location.reload()}/>:this.props.children}
}
const paths:Record<string,string>={sparkles:'m12 2 1.7 6.3L20 10l-6.3 1.7L12 18l-1.7-6.3L4 10l6.3-1.7z M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',moon:'M20.9 13A8.5 8.5 0 0 1 11 3.1 8.6 8.6 0 1 0 20.9 13z',sun:'M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42',send:'M12 19V5m-7 7 7-7 7 7',turn:'M7 7a4 4 0 0 0 0 8h13m-5-5 5 5-5 5',sliders:'M2 6h11m4 0h5M15 3v6M2 12h4m4 0h12M8 9v6M2 18h10m4 0h6m-8-3v6',lock:'M7 10V7a5 5 0 0 1 10 0v3M12 14v3',menu:'M3 6h18M3 12h18M3 18h18',close:'m18 6-12 12M6 6l12 12',panel:'M8 4v16',plus:'M12 5v14M5 12h14',wand:'m3 18 11-11 3 3L6 21zM11 10l3 3M18 2v4m-2-2h4M5 4v4M3 6h4m12 9v4m-2-2h4'}
export function Icon({name}:{name:string}){return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={name==='sparkles'?0:1.8} fill={name==='sparkles'?'currentColor':'none'} strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/>{name==='sun'&&<circle cx={12} cy={12} r={4}/>}{name==='lock'&&<rect x="4" y="10" width="16" height="11" rx="3"/>}{name==='panel'&&<rect x="3.5" y="3.5" width="17" height="17" rx="4"/>}</svg>}
export const goals=[['K01','Problem okuma'],['K02','Mülakat'],['K03','Tablolar']]
export const languages=['Türkçe','İngilizce','Arapça']
export const levels=['İlkokul','LGS','YKS','Üniversite','Başlangıç']
export function read(k:string){try{return localStorage.getItem(k)}catch{return null}}
export function save(k:string,s?:string){try{if(s===undefined)localStorage.removeItem(k);else localStorage.setItem(k,s);return true}catch{return false}}
