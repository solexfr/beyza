import {useUi} from './locale'
import {useEffect, useState, type FormEvent} from 'react'
import {Navigate} from 'react-router-dom'
import {api} from './api'
import {useSession} from './session'
import {GradeCalendar} from './grade-calendar'
import {QuestionText} from './question-text'
import {AppShell} from './dashboard'

type Role = 'student' | 'teacher' | 'parent'
type School = {role:Role, id:string, peers:{id:string,email:string,topics?:string[]}[]}
type Entry = {simplified?:string, draft?:number|null, feedback?:string, revision:number, id:string, day:string, kind:string, body:string, answer:string|null, score:number|null}
const labels = {student:'Öğrenci',teacher:'Öğretmen',parent:'Ebeveyn'}
const today = () => new Date().toLocaleDateString('sv-SE')
function fields(e:FormEvent<HTMLFormElement>) {
  e.preventDefault()
  return new FormData(e.currentTarget)
}

export function SchoolPage() {
  const {user}=useSession()
  if (!user) return <Navigate to="/login" replace />
  return <AppShell><SchoolHome key={user.id}/></AppShell>
}

function SchoolHome() {
  const ui = useUi()

  const [info,setInfo]=useState<School>(), [error,setError]=useState(''), [selected,select]=useState('')
  const [version,reload]=useState(0), [busy,setBusy]=useState(false)
  useEffect(()=>{
    let live=true
    api('school').then(data=>{if(live){setInfo(data);setError('')}}).catch(e=>{if(live)setError(e.message)})
    return ()=>{live=false}
  },[version])
  async function link(email:string, remove=false) {
    setBusy(true)
    try {await (remove ? api('school/links/'+email,undefined,'DELETE') : api('school/links',{email,expected:'teacher'}));reload(n=>n+1)}
    catch(e){setError((e as Error).message)} finally {setBusy(false)}
  }
  const student=info?.role==='student'?info.id:info?.peers.find(p=>p.id===selected)?.id || info?.peers[0]?.id
  return <section className="header-page school school-wide"><h1>{info?.role==='teacher'?ui("Öğretmen Paneli"):info?.role==='student'?ui('Öğrenci Paneli'):ui('Okul takibi')}</h1>
    {error && <p role="alert">{error} <button onClick={()=>reload(n=>n+1)}>{ui("Tekrar dene")}</button></p>}
    {!info ? <p>{ui("Hesap yükleniyor…")}</p> : <><p>{ui(labels[info.role])} hesabı</p>{info.role!=='parent' && <GradeCalendar role={info.role} version={version} onSaved={()=>reload(n=>n+1)} />}
    {info.role==='student' ? <details><summary>{ui("Öğretmen erişimi")}</summary>
      <p>{ui("Öğretmen size görev verebilir ve kendi kayıtlarını yönetebilir.")}</p>
      <form onSubmit={e=>{const f=fields(e);void link(String(f.get('email')))}}><label>{ui("Öğretmenin e-postası")}<input required name="email" type="email"/></label><button disabled={busy}>{ui("Erişim ver")}</button></form>
      {info.peers.map(p=><p key={p.id}>{p.email} <button disabled={busy} onClick={()=>link(p.id,true)}>{ui("Erişimi kaldır")}</button></p>)}</details>
      : info.peers.length ? <label>{ui("Öğrenci")}<select value={student} onChange={e=>select(e.target.value)}>{info.peers.map(p=><option key={p.id} value={p.id}>{p.email}</option>)}</select></label>
      : <p>{ui("Henüz bağlı öğrenci yok. Öğrencinin bağlantı isteğini bekleyin.")}</p>}
    {student && <StudentRecords key={student+'-'+version} student={student} role={info.role} analysis={info.peers.find(p=>p.id===student)?.topics?.includes("analysis")}/>}</>}
  </section>
}

function StudentRecords({student,role,analysis}:{student:string,role:Role,analysis?:boolean}) {
  const ui = useUi()

  const path='school/'+student
  const [day,setDay]=useState(today), [kind,setKind]=useState('Ödev'), [rows,setRows]=useState<Entry[]>([])
  const [version,reload]=useState(0), [error,setError]=useState(''), [busy,setBusy]=useState(false), [summary,setSummary]=useState('')
  useEffect(()=>{
    let live=true
    api(path+'/entries').then(data=>{if(live){setRows(data);setError('')}}).catch(e=>{if(live){setRows([]);setError(e.message)}})
    return ()=>{live=false}
  },[path,version])
  async function run(action:()=>Promise<void>) {
    setBusy(true);setError('')
    try {await action()} catch(e){setError((e as Error).message)} finally {setBusy(false)}
  }
  async function submit(e:FormEvent<HTMLFormElement>, endpoint:string, payload:(f:FormData)=>unknown) {
    const form=e.currentTarget, f=fields(e)
    await run(async()=>{await api(endpoint,payload(f));form.reset();reload(n=>n+1)})
  }
  const month=day.slice(0,7), start=new Date(day+'T12:00:00')
  start.setDate(1)
  const length=new Date(start.getFullYear(),start.getMonth()+1,0).getDate()
  const firstDay=(start.getDay()+6)%7
  const monthLabel=start.toLocaleDateString('tr-TR',{month:'long',year:'numeric'})
  function moveMonth(delta:number) {
    const next=new Date(start)
    next.setMonth(next.getMonth()+delta)
    const nextMonth=next.toLocaleDateString('sv-SE').slice(0,7)
    const nextDay=Math.min(Number(day.slice(-2)),new Date(next.getFullYear(),next.getMonth()+1,0).getDate())
    setDay(nextMonth+'-'+String(nextDay).padStart(2,'0'))
  }
  return <><div className="records-heading"><div><h2>{role==='student'?ui("Günün kayıtları"):ui("Takvim")}</h2><p>{ui("Takvimden bir gün seçerek o güne ait yoklama, not ve değerlendirmeleri görüntüleyin.")}</p></div><strong>{monthLabel}</strong></div>
    <div className="school-calendar-panel"><div className="school-calendar-toolbar"><button type="button" aria-label={ui("Önceki ay")} onClick={()=>moveMonth(-1)}>‹</button><h3>{monthLabel}</h3><button type="button" aria-label={ui("Sonraki ay")} onClick={()=>moveMonth(1)}>›</button></div>
    <div className="school-calendar">{['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(d=><span key={d}>{d}</span>)}
    {Array.from({length:firstDay},(_,i)=><i key={'empty-'+i} aria-hidden="true"/>)}
    {Array.from({length},(_,i)=>{const d=month+'-'+String(i+1).padStart(2,'0'),has=rows.some(r=>r.day===d)
      const count=rows.filter(r=>r.day===d).length
      return <button type="button" key={d} className={d===day?'selected':''} aria-pressed={d===day} aria-label={d+(has?', kayıt var':'')} onClick={()=>setDay(d)}><b>{i+1}</b>{has&&<small>{count} kayıt</small>}</button>})}</div></div>
    {error && <p role="alert">{error} <button onClick={()=>reload(n=>n+1)}>{ui("Yenile")}</button></p>}
    {role==='teacher' && <form onSubmit={e=>submit(e,path+'/entries',f=>({kind,day,body:f.get('body'),reading_level:f.get('approved')||null,preview:f.get('approved')?f.get('preview')||'':'',observation:f.get('observation')||''}))}>
      <label>{ui("Kayıt türü")}<select value={kind} onChange={e=>setKind(e.target.value)}>{['Ödev','Quiz','Sınav','Günlük'].map(k=><option key={k} value={k}>{ui(k)}</option>)}</select></label>
      {kind==='Günlük'?<><label>{ui("Özel öğretmen notu")}<textarea name="body" required maxLength={4000}/></label><label>Veli analizine eklenecek gözlem (30 gün)
      <select name="observation" defaultValue=""><option value="">Paylaşma</option><option value="quiet">Sessiz çalışma isteği</option><option value="start">Çalışmaya başlamakta zorlanma</option><option value="participation">Grup etkinliklerine katılımda azalma</option><option value="return">Kaçırılan dersler için tekrar talebi</option><option value="progress">Katılımda artış</option></select>
      </label><small>Özel notun metni paylaşılmaz. Yalnızca seçtiğin gözlem veliye görünür.</small></>
        : <QuestionEditor key={kind+'-'+version}/>}
      <button disabled={busy}>{ui("Kaydet")}</button></form>}
    <h2>{day} {ui("kayıtları")}</h2>{!rows.some(r=>r.day===day)&&<p>{ui("Bu tarih için kayıt yok.")}</p>}
    {rows.filter(r=>r.day===day).map(r=>{
      const exam=r.kind==='Quiz'||r.kind==='Sınav'
      const task='school/task/'+r.id
      return <article key={r.id}><h3>{ui(r.kind)}</h3>
        <QuestionText body={['Devam','Ders içi'].includes(r.kind)?ui(r.body):r.body} simplified={r.simplified}/>
        {r.score!==null && <p>{ui("Not:")} {r.score}/{r.kind==='Ders içi'?10:100}</p>}
        {r.answer && <p>{ui("Yanıt:")} {r.answer}</p>}
        {r.score!==null && r.feedback && <p>{ui("Öğretmen geri bildirimi:")} {r.feedback}</p>}
        {role==='student' && exam && r.answer && r.score===null && <p role="status">{ui("Yanıtın teslim edildi. Öğretmenin onayladığında sonuç bildirimlerine gelecek.")}</p>}
        {role==='student' && (exam||r.kind==='Ödev') && r.score===null && !(exam&&r.answer) &&
          <form onSubmit={e=>submit(e,task+'/answer',f=>({answer:f.get('answer')}))}>
            <label>{ui("Yanıtınız")}<textarea name="answer" required maxLength={4000} defaultValue={r.answer||''}/></label>
            {exam && <p>{ui("Teslim ettikten sonra yanıtını değiştiremezsin.")}</p>}
            <button disabled={busy}>{exam?ui("Yanıtı onayla ve teslim et"):ui("Yanıtı gönder")}</button>
          </form>}
        {role==='teacher' && r.answer && (!exam||r.score===null) && <GradeEditor key={r.id+'-'+r.revision}
          row={r} exam={exam} busy={busy} save={(action,data)=>run(async()=>{
            await api(task+'/'+action,data)
            reload(n=>n+1)
          })}/>}
      </article>
    })}
    {role==='parent' && analysis && <><h2>{ui("Performans analizi")}</h2><button disabled={busy} onClick={()=>run(async()=>setSummary((await api(path+'/analysis')).answer))}>{ui("Performansı analiz et")}</button><button disabled={busy} onClick={()=>run(async()=>{setSummary('');const result=await api(path+'/analysis',{});setSummary((result.ai?'YZ destekli':'Yerel değerlendirme')+'\n'+result.answer)})}>YZ ile destek önerisi al</button><p>YZ için yalnızca izin verilen eğilimler, yoklama sayıları ve paylaşılan gözlem kategorileri gönderilir. Bu değerlendirme tanı koymaz.</p><p style={{whiteSpace:'pre-line'}} role="status">{summary}</p></>}
  </>
}

function GradeEditor({row,exam,busy,save}:{row:Entry,exam:boolean,busy:boolean,save:(action:string,data:object)=>void}) {
  const ui = useUi()

  const [score,setScore]=useState(String(row.draft??row.score??''))
  const [feedback,setFeedback]=useState(row.feedback||'')
  const current=row.draft!=null && String(row.draft)===score && feedback===(row.feedback||'')
  return <form onSubmit={e=>{e.preventDefault();save('grade',{score:Number(score),feedback,revision:row.revision})}}>
    <label>{ui("Puan (0–100)")}<input type="number" min="0" max="100" required value={score} onChange={e=>setScore(e.target.value)}/></label>
    <label>{ui("Öğrenciye geri bildirim")}<textarea maxLength={2000} value={feedback} onChange={e=>setFeedback(e.target.value)}/></label>
    <button disabled={busy||current}>{exam?ui("Taslağı kaydet"):ui("Değerlendirmeyi kaydet")}</button>
    {exam && current && <button type="button" disabled={busy} onClick={()=>save('approve',{revision:row.revision})}>{ui("Sonucu onayla ve bildir")}</button>}
  </form>
}

function QuestionEditor() {
  const ui = useUi()

  const [body,setBody]=useState(''), [level,setLevel]=useState('İlkokul')
  const [preview,setPreview]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState('')
  const [token,setToken]=useState('')
  async function simplify(){
    setBusy(true);setError('')
    try {const result=await api('school/reading',{body,level,ai:true});setToken(result.preview||'');setPreview(result.text)}
    catch(e){setError((e as Error).message)}
    finally{setBusy(false)}
  }
  return <>
    <label>{ui("Sorular")}<textarea name="body" required maxLength={4000} readOnly={busy} value={body} onChange={e=>{setBody(e.target.value);setPreview('')}}/></label>
    <label>{ui("Okuma düzeyi")}<select disabled={busy} value={level} onChange={e=>{setLevel(e.target.value);setPreview('')}}>
      {['İlkokul','Ortaokul','Lise'].map(v=><option key={v}>{v}</option>)}</select></label>
    <small>Önizleme için soru metni YZ hizmetine gönderilir. Kişisel bilgi eklemeyin.</small><button type="button" disabled={busy||!body.trim()} onClick={simplify}>{busy?ui("Hazırlanıyor…"):ui("Sade anlatımı önizle")}</button>
    {error && <p role="alert">{error}</p>}
    {preview && (preview===body.trim()?<p>{ui("Soru olduğu gibi gösterilecek.")}</p>:<>
      <div className="question-compare"><section><h3>{ui("Özgün soru")}</h3><p>{body}</p></section>
        <section><h3>{ui("Sade anlatım")}</h3><QuestionText body={body} simplified={preview}/></section></div>
      <input type="hidden" name="preview" value={token}/><small>{token?"YZ önerisi":"Yerel sadeleştirme"} · Sayıları ve koşulları karşılaştırın.</small><label className="approve-reading"><input type="checkbox" name="approved" value={level}/> {ui("Koşulları kontrol ettim. Sade anlatımı öğrenciye göster.")}</label>
    </>)}
  </>
}
