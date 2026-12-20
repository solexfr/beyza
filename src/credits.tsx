import {useCallback,useEffect,useRef,useState} from 'react'
import {api} from './api'
import {useText} from './prefs'
import './credits.css'

type Wallet={balance:number,claimed:boolean,bonus:number}

export function Cost({amount}:{amount:number}){
  const t=useText()
  return <span className="quiz-tag ai-cost">{amount} {t('kredi','kredit')}</span>
}

export function Credits(){
  const t=useText()
  const [wallet,set]=useState<Wallet>()
  const [busy,lock]=useState(false)
  const [feedback,say]=useState('')
  const seq=useRef(0)
  const refresh=useCallback(async()=>{
    const id=++seq.current
    try{
      const data=await api('me/credits')
      if(id===seq.current)set(data)
    }catch{if(id===seq.current)set(undefined)}
  },[])
  useEffect(()=>{
    void refresh()
    window.addEventListener('focus',refresh)
    window.addEventListener('credits-change',refresh)
    return ()=>{
      window.removeEventListener('focus',refresh)
      window.removeEventListener('credits-change',refresh)
    }
  },[refresh])
  useEffect(()=>{
    if(!feedback)return
    const timer=setTimeout(()=>say(''),3500)
    return ()=>clearTimeout(timer)
  },[feedback])
  async function claim(){
    lock(true)
    try{
      const data:Wallet=await api('me/credits/gift',{})
      ++seq.current
      set(data)
      say(data.bonus?t('+20 kredi hesabına eklendi','Hesabına 20 kredit əlavə edildi'):t('Bugünkü hediyeni aldın.','Bugünkü hədiyyəni almısan.'))
      window.dispatchEvent(new Event('credits-change'))
    }catch(e){say((e as Error).message)}
    finally{lock(false)}
  }
  const hint=wallet?.claimed?t('Günlük hediye alındı','Gündəlik hədiyyə alındı'):t('Günlük 20 kredini al','Gündəlik 20 kreditini al')
  return <div className="credit-wrap">
    <button type="button" className="credit-btn" disabled={busy} onClick={claim}
      title={hint} aria-label={(wallet?wallet.balance+t(' kredi. ',' kredit. '):'')+hint}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5"/><path d="M13 5.8 7.6 13H11l-.2 5.2L16.5 11H13z" fill="currentColor"/>
      </svg>
      {wallet?.balance??'…'}
      {wallet&&!wallet.claimed&&<i/>}
    </button>
    {feedback&&<span role="status" className="credit-info">{feedback}</span>}
  </div>
}

export function UsageNotice(){
  const [amount,set]=useState(0)
  useEffect(()=>{
    let timer=0
    function show(e:Event){
      set((e as CustomEvent<number>).detail)
      clearTimeout(timer)
      timer=window.setTimeout(()=>set(0),4000)
    }
    window.addEventListener('credits-used',show)
    return ()=>{clearTimeout(timer);window.removeEventListener('credits-used',show)}
  },[])
  return amount?<div role="status" className="credit-toast"><Cost amount={amount}/></div>:null
}
