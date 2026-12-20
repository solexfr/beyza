import {useUi} from './locale'
import {useEffect,useState} from 'react'
import {api} from './api'

type Person={id:string,name:string}
type Cell={subject:string,person:string,day:string,value:string}
type Month={subjects:string[],people:Person[],cells:Cell[]}
const choices=['Derste','Gelmedi',...Array.from({length:10},(_,i)=>String(i+1))]
const key=(id:string,day:string)=>id+'/'+day
function tone(v:string) {
  if(v==='Derste') return 'present'
  if(v==='Gelmedi') return 'absent'
  return v ? Number(v)>=8?'high':'grade' : ''
}

export function GradeCalendar({role,version,onSaved}:{role:'teacher'|'student',version:number,onSaved:()=>void}) {
  const ui = useUi()

  const teacher=role==='teacher'
  const [month,setMonth]=useState(()=>new Date().toLocaleDateString('sv-SE').slice(0,7))
  const [data,setData]=useState<Month>(),[query,search]=useState(''),[brush,selectBrush]=useState('')
  const [draft,edit]=useState<Record<string,string>>({}),[busy,setBusy]=useState(false),[message,notify]=useState('')
  const [subject,setSubject]=useState('')
  const [retry,refresh]=useState(0)
  useEffect(()=>{
    let live=true
    setData(undefined)
    api('school/calendar/month/'+month).then(d=>{if(live)setData(d)}).catch(e=>{if(live)notify(e.message)})
    return ()=>{live=false}
  },[month,version,retry])
  const original=new Map(data?.cells.filter(c=>c.subject===subject.trim()).map(c=>[key(c.person,c.day),c.value]))
  const count=Object.keys(draft).length
  const days=Array.from({length:new Date(Number(month.slice(0,4)),Number(month.slice(5)),0).getDate()},(_,i)=>month+'-'+String(i+1).padStart(2,'0'))
  const people=data?.people.filter(p=>p.name.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')))
  function assign(k:string,value:string) {
    notify('')
    edit(old=>{const next={...old}; if(value===(original.get(k)||''))delete next[k];else next[k]=value;return next})
  }
  async function save() {
    setBusy(true)
    try {
      const changes=Object.entries(draft).map(([k,value])=>{const [student,day]=k.split('/');return {student,day,subject:subject.trim(),value:value||null,previous:original.get(k)||null}})
      await api('school/calendar/save',{changes})
      edit({});notify('Değişiklikler kaydedildi.');onSaved()
    } catch(e){notify((e as Error).message)} finally{setBusy(false)}
  }
  return <section className={teacher?"gradebook":"gradebook student-book"}><header><h2>{teacher?ui("Yoklama ve Ders İçi Değerlendirme"):ui("Yoklamam ve Ders İçi Değerlendirmelerim")}</h2>
    {teacher && <button className="save-grades" disabled={!count||busy} onClick={save}>{ui("Değişiklikleri kaydet")}{count?' ('+count+')':''}</button>}</header>
    <div className="grade-tools"><label>Ay<input type="month" value={month} disabled={!!count||busy} onChange={e=>{if(e.target.value){notify('');setMonth(e.target.value)}}}/></label>
    {teacher && <label>{ui("Ders adı")}<input list="calendar-subjects" maxLength={70} disabled={!!count||busy} value={subject} onChange={e=>setSubject(e.target.value)} placeholder={ui("Örn. Matematik")}/><datalist id="calendar-subjects">{data?.subjects.filter(Boolean).map(s=><option key={s}>{s}</option>)}</datalist></label>}
    <label>{teacher?ui("Öğrenci ara"):ui("Ders ara")}<input type="search" value={query} onChange={e=>search(e.target.value)}/></label></div>
    {teacher && <div className="grade-palette"><span>{ui("Hızlı atama")}</span>{choices.map(v=><button key={v} className={tone(v)} aria-pressed={brush===v} onClick={()=>selectBrush(brush===v?'':v)}>{ui(v)}</button>)}</div>}
    {count>0 && <button disabled={busy} onClick={()=>{edit({});notify('');refresh(n=>n+1)}}>{ui("Değişiklikleri iptal et")}</button>}
    <p role="status">{message}</p>
    {!data ? message?<button onClick={()=>refresh(n=>n+1)}>{ui("Yeniden yükle")}</button>:<p>{ui("Takvim yükleniyor…")}</p> :
    !teacher ? <StudentTable data={data} days={days} query={query}/> :
    !people?.length ? <p>{query?ui("Aramayla eşleşen kayıt yok."):teacher?'Henüz bağlı öğrenci yok.':'Henüz öğretmen veya değerlendirme kaydı yok.'}</p> :
    <div className="grade-scroll"><table><thead><tr><th scope="col">{teacher?ui("Öğrenci"):ui("Öğretmen")}</th>{days.map(d=><th scope="col" key={d}>{d.slice(-2)}<small>{new Date(d+'T12:00').toLocaleDateString(document.documentElement.lang,{weekday:'short'})}</small></th>)}</tr></thead>
    <tbody>{people.map(p=><tr key={p.id}><th scope="row">{p.name}</th>{days.map(d=>{
      const k=key(p.id,d),value=draft[k]??original.get(k)??'',label=p.name+' · '+d
      return <td key={d} className={k in draft?'changed':''}>{!teacher?<span className={tone(value)}>{value||'—'}</span>:
        brush?<button disabled={busy||(!subject.trim()&&!data.subjects.includes(''))} className={tone(value)} aria-label={label+' · '+brush+' ata'} onClick={()=>assign(k,brush)}>{value||'＋'}</button>:
        <select disabled={busy||(!subject.trim()&&!data.subjects.includes(''))} className={tone(value)} aria-label={label} value={value} onChange={e=>assign(k,e.target.value)}><option value="">—</option>{choices.map(v=><option key={v} value={v}>{ui(v)}</option>)}</select>}</td>
    })}</tr>)}</tbody></table></div>}</section>
}

function StudentTable({data,days,query}:{data:Month,days:string[],query:string}) {
  const ui = useUi()

  const label=(s:string)=>s||'Dersi belirtilmemiş'
  const subjects=data.subjects.filter(s=>label(s).toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr')))
  const cells=new Map<string,Cell[]>()
  for(const cell of data.cells){
    const k=key(cell.subject,cell.day)
    cells.set(k,[...(cells.get(k)||[]),cell])
  }
  return <div className="grade-scroll" tabIndex={0} aria-label={ui("Aylık ders takvimi")}><table><thead><tr>
    <th className="subject-col" scope="col">{ui("Ders")}</th>
    {days.map(d=><th scope="col" key={d}>{d.slice(-2)}<small>{new Date(d+'T12:00').toLocaleDateString(document.documentElement.lang,{weekday:'short'})}</small></th>)}
    </tr></thead><tbody>
    {subjects.map(s=><tr key={s}>
    <th scope="row" className="subject-col">{label(s)}</th>{days.map(d=><td key={d}>{cells.get(key(s,d))?.map(c=><span key={c.person} className={tone(c.value)} title={data.people.find(p=>p.id===c.person)?.name}>{ui(c.value)}</span>)||'—'}</td>)}
      </tr>)}
    {!subjects.length && <tr><td colSpan={days.length+1}>{query?ui("Eşleşen ders yok."):ui("Henüz ders kaydı yok.")}</td></tr>}
  </tbody></table></div>
}
