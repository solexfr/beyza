import {useUi} from './locale'
import {useId,useState} from 'react'
import {Quiz as QuizIcon} from './icons'

export type Quiz = {title:string,questions:{stem:string,options:string[],correct:number,explanation:string}[]}

export function QuizSkeleton() {
  const ui = useUi()

  return <section className="quiz-card quiz-loading" role="status" aria-label={ui("Quiz hazırlanıyor")} aria-busy="true">
    <header><span>{ui("Quiz hazırlanıyor…")}</span><i/></header>
    <div className="quiz-body" aria-hidden="true"><i className="quiz-stem-line"/>
      {[0,1,2,3].map(i=><div className="quiz-placeholder" key={i}><i/><i/><i/></div>)}
      <footer><i/><i/></footer>
    </div>
  </section>
}

export function QuizCard({quiz,completed,onFinish}:{
  quiz:Quiz
  completed?:(number|null)[]
  onFinish:(picks:(number|null)[])=>void
}) {
  const ui = useUi()

  const id=useId(), [index,move]=useState(completed?quiz.questions.length:0), [choice,choose]=useState<number|null>(null)
  const [submittedPicks,record]=useState<Record<number,number>>({})
  const answers:Record<number,number>=completed
    ? Object.fromEntries(completed.flatMap((v,i)=>v===null?[]:[[i,v]]))
    : submittedPicks
  const q=quiz.questions[index], submitted=answers[index]!==undefined
  function go(next:number) {choose(null);move(next)}
  return <section className="quiz-card" aria-label={quiz.title}>
    <header><span className="quiz-tag"><QuizIcon size={15}/>{quiz.title}</span>
      <span>{q?ui('Soru')+' '+(index+1)+' / '+quiz.questions.length:ui("Sonuç")}</span></header>
    {q ? <div className="quiz-body"><fieldset><legend>{q.stem}</legend>
      {q.options.map((option,i)=><label key={i} className={'quiz-option'+(submitted&&i===q.correct?' correct':'')}>
        <span aria-hidden="true">{String.fromCharCode(65+i)}</span>{option}
        <input type="radio" name={id} checked={(submitted?answers[index]:choice)===i} disabled={submitted||!!completed} onChange={()=>choose(i)}/>
      </label>)}</fieldset>
      {submitted && <p role="status">{answers[index]===q.correct?'Doğru!':'Doğru cevap: '+String.fromCharCode(65+q.correct)+'.'} {q.explanation}</p>}
      <footer>{index>0 && <button onClick={()=>go(index-1)}>{ui("Önceki")}</button>}
        <button className="quiz-submit" disabled={choice===null||submitted||!!completed} onClick={()=>{if(choice!==null)record({...answers,[index]:choice})}}>{ui("Cevapla")}</button>
        <button onClick={()=>{
          if(index===quiz.questions.length-1 && !completed) onFinish(quiz.questions.map((_,i)=>answers[i]??null))
          go(index+1)
        }}>{index===quiz.questions.length-1?ui("Sonucu gör"):ui("Sonraki")}</button></footer>
    </div> : <div className="quiz-body"><p role="status">{quiz.questions.length} {ui("soruda")} {quiz.questions.filter((q,i)=>answers[i]===q.correct).length} doğru · {quiz.questions.length-Object.keys(answers).length} boş</p>
      <footer><button onClick={()=>go(0)}>{ui("Soruları gözden geçir")}</button></footer></div>}
  </section>
}
