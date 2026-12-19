import {useState} from 'react'
import {useData,useAction,api,id,Row,Select} from './ui'
const formats=['Bilgi kartları','Özet','Önemli noktalar','Test','Zihin haritası','Sunum','Sesli özet']
export function Workspace(){
 const catalog=useData<Row[]>('public/resources'),action=useAction()
 const [topic,setTopic]=useState(''),[format,select]=useState(formats[0]),[sources,setSources]=useState<string[]>([]),[model,setModel]=useState('openai')
 const [items,setItems]=useState<Row[]>([]),[key,setKey]=useState(''),[index,setIndex]=useState(0),[flipped,flip]=useState(false),[answers,setAnswers]=useState<Row>({})
 function reset(){setItems([]);setIndex(0);flip(false);setAnswers({})}
 const current=items[index]
 return <div className="workspace"><aside className="box stack"><h2>Kaynaklar</h2>{catalog.data?catalog.data.map(x=><label key={x.id}><input type="checkbox" disabled={action.busy} checked={sources.includes(x.id)} onChange={e=>{reset();setSources(e.target.checked?[...sources,x.id]:sources.filter(s=>s!==x.id))}}/> {x.title}</label>):catalog.wait}</aside>
 <section className="stack"><h1>Bugün ne öğrenelim?</h1><form className="glass stack" onSubmit={e=>{e.preventDefault();action.run(async()=>{const k=id();const rows=await api('workspace',{id:k,topic,format,resources:sources,uploads:[],model});reset();setKey(k);setItems(rows)})}}>
 <label>Konu adı<input value={topic} required maxLength={100} disabled={action.busy} onChange={e=>{reset();setTopic(e.target.value)}}/></label><Select title="Yapay zekâ modeli" value={model} on={setModel} options={[['openai','GPT-6.2 Sol'],['anthropic','Sonnet 5.5']]}/>
 <button className="primary" disabled={!topic.trim()||action.busy}>{format} hazırla</button></form>{action.notice}
 {current&&<article className="glass stack"><small>{index+1} / {items.length}</small><h2>{current.front}</h2>
 {format==='Test'?current.options.map((s:string,i:number)=><button key={i} disabled={action.busy||index in answers} onClick={()=>action.run(async()=>{const res=await api('workspace/'+key+'/'+index+'/'+i,{});setAnswers(res.answers);setItems(res.items)})}>{s}</button>):format==='Bilgi kartları'&&<button onClick={()=>flip(!flipped)}>{flipped?'Soruyu göster':'Yanıtı göster'}</button>}
 {(format!=='Bilgi kartları'||flipped)&&<p>{current.back}</p>}{format==='Test'&&index in answers&&<strong>{answers[index]===current.correct?'Doğru':'Doğru yanıt · '+current.options[current.correct]}</strong>}
 {current.refs?.map((ref:string)=>{const [s,p]=ref.split('.');return <a key={ref} href={'/resources/'+sources[Number(s)-1]+'#p'+p}>Kaynak {s} · Bölüm {p}</a>})}
 {format==='Sesli özet'&&<button onClick={()=>{const voice=new SpeechSynthesisUtterance(current.back);voice.lang='tr-TR';speechSynthesis.cancel();speechSynthesis.speak(voice)}}>Dinle</button>}
 <div className="row"><button disabled={!index} onClick={()=>{setIndex(index-1);flip(false)}}>Önceki</button><button disabled={index===items.length-1||format==='Test'&&!(index in answers)} onClick={()=>{setIndex(index+1);flip(false)}}>Sonraki</button></div></article>}</section>
 <aside className="box stack"><h2>Kısayollar</h2>{formats.map(s=><button key={s} disabled={action.busy} aria-pressed={format===s} onClick={()=>{reset();select(s)}}>{s}</button>)}</aside></div>
}
