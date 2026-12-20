import {useUi} from './locale'
import {useId,useState} from 'react'
import {Pencil} from './icons'

export function QuestionText({body,simplified}:{body:string,simplified?:string}) {
  const ui = useUi()

  const [open,setOpen]=useState(false)
  const id=useId()
  if(!simplified || simplified===body) return <p>{body}</p>
  const label=open?'Özgün soruyu gizle':'Sadeleştirildi. Özgün soruyu göster'
  return <>
    <p className="question-copy">{simplified}<button type="button" className="quiz-tag reading-mark"
      aria-label={label} title={label} aria-expanded={open} aria-controls={id} onClick={()=>setOpen(v=>!v)}>
      <Pencil size={14}/>
    </button></p>
    <div id={id} hidden={!open}><h3>{ui("Özgün soru")}</h3><p className="question-copy">{body}</p></div>
  </>
}
