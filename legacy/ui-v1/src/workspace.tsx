import {useState} from 'react'
import {useData,useAction,api,id,Row,Select,Modal} from './ui'
const formats=['Bilgi kartları','Özet','Önemli noktalar','Test','Zihin haritası','Sunum','Sesli özet']
export function Workspace(){
 const catalog=useData<Row[]>('public/resources'),action=useAction()
 const [topic,setTopic]=useState(''),[format,select]=useState(formats[0]),[sources,setSources]=useState<string[]>([]),[model,setModel]=useState('openai')
 const [items,setItems]=useState<Row[]>([]),[key,setKey]=useState(''),[index,setIndex]=useState(0),[flipped,flip]=useState(false),[answers,setAnswers]=useState<Row>({})
 function reset(){setItems([]);setIndex(0);flip(false);setAnswers({})}
 const [files,setFiles]=useState<{key:string,name:string}[]>([]),[note,setNote]=useState(''),[editing,edit]=useState(false)
 const [excerpt,showExcerpt]=useState('')
 async function attach(file:File){
   if(files.length>=10||file.size>20*1024*1024)throw Error('En fazla 10 dosya, dosya başına 20 MB.')
   const form=new FormData()
   form.append('file',file)
   const {id:key}=await api('upload',form)
   for(let i=0;i<180;i++){
     const job=await api('upload/'+key)
     if(job.status==='ready'){reset();setFiles(old=>[...old,{key,name:file.name}]);return}
     if(job.status==='error')throw Error('Metin okunamadı. Dosyayı kontrol edip yeniden dene.')
     await new Promise(r=>setTimeout(r,1000))
   }
   throw Error('İşlem zaman aşımına uğradı. Tekrar dene.')
 }
 const current=items[index]
 return <div className="workspace"><aside className="box stack"><h2>Kaynaklar</h2>
 <label>Dosya ekle<input disabled={action.busy} type="file" accept=".pdf,.txt,.md,.jpg,.jpeg,.png" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)action.run(()=>attach(f))}}/></label>
 <button disabled={action.busy} onClick={()=>edit(true)}>Not ekle</button>
 {editing&&<Modal title="Yeni not" close={()=>edit(false)}><label>Not<textarea value={note} onChange={e=>setNote(e.target.value)}/></label><button disabled={action.busy||!note.trim()} onClick={()=>action.run(async()=>{await attach(new File([note],'Not '+(files.length+1)+'.txt',{type:'text/plain'}));setNote('');edit(false)})}>Kaydet</button>{action.notice}</Modal>}
 {files.map(f=><div className="tile" key={f.key}>{f.name}<button disabled={action.busy} aria-label={f.name+' dosyasını kaldır'} onClick={()=>action.run(async()=>{await api('upload/'+f.key,undefined,'DELETE');reset();setFiles(old=>old.filter(x=>x.key!==f.key))})}>Kaldır</button></div>)}
 {excerpt&&<Modal title="Kaynak bölümü" close={()=>showExcerpt('')}><p className="reading">{excerpt}</p></Modal>}{catalog.data?catalog.data.map(x=><label key={x.id}><input type="checkbox" disabled={action.busy} checked={sources.includes(x.id)} onChange={e=>{reset();setSources(e.target.checked?[...sources,x.id]:sources.filter(s=>s!==x.id))}}/> {x.title}</label>):catalog.wait}</aside>
 <section className="stack"><h1>Bugün ne öğrenelim?</h1><form className="glass stack" onSubmit={e=>{e.preventDefault();action.run(async()=>{const k=id();const rows=await api('workspace',{id:k,topic,format,resources:sources,uploads:files.map(f=>f.key),model});reset();setKey(k);setItems(rows)})}}>
 <label>Konu adı<input value={topic} required maxLength={100} disabled={action.busy} onChange={e=>{reset();setTopic(e.target.value)}}/></label><Select title="Yapay zekâ modeli" value={model} on={setModel} options={[['openai','GPT-6.2 Sol'],['anthropic','Sonnet 5.5']]}/>
 <button className="primary" disabled={!topic.trim()||action.busy}>{format} hazırla</button></form>{action.notice}
 {current&&<article className="glass stack"><small>{index+1} / {items.length}</small><h2>{current.front}</h2>
 {format==='Test'?current.options.map((s:string,i:number)=><button key={i} disabled={action.busy||index in answers} onClick={()=>action.run(async()=>{const res=await api('workspace/'+key+'/'+index+'/'+i,{});setAnswers(res.answers);setItems(res.items)})}>{s}</button>):format==='Bilgi kartları'&&<button onClick={()=>flip(!flipped)}>{flipped?'Soruyu göster':'Yanıtı göster'}</button>}
 {(format!=='Bilgi kartları'||flipped)&&<p>{current.back}</p>}{format==='Test'&&index in answers&&<strong>{answers[index]===current.correct?'Doğru':'Doğru yanıt · '+current.options[current.correct]}</strong>}
 {current.refs?.map((ref:string)=>{const [s,p]=ref.split('.');const f=files[Number(s)-1];if(f)return <button key={ref} onClick={()=>action.run(async()=>{const job=await api('upload/'+f.key);showExcerpt(job.result.split('\n---\n')[Number(p)-1]||'Bölüm bulunamadı.')})}>{f.name} · Bölüm {p}</button>;return <a key={ref} href={'/resources/'+sources[Number(s)-1-files.length]+'#p'+p}>Kaynak {s} · Bölüm {p}</a>})}
 {format==='Sesli özet'&&<button onClick={()=>{const voice=new SpeechSynthesisUtterance(current.back);voice.lang='tr-TR';speechSynthesis.cancel();speechSynthesis.speak(voice)}}>Dinle</button>}
 <div className="row"><button disabled={!index} onClick={()=>{setIndex(index-1);flip(false)}}>Önceki</button><button disabled={index===items.length-1||format==='Test'&&!(index in answers)} onClick={()=>{setIndex(index+1);flip(false)}}>Sonraki</button></div></article>}</section>
 <aside className="box stack"><h2>Kısayollar</h2>{formats.map(s=><button key={s} disabled={action.busy} aria-pressed={format===s} onClick={()=>{reset();select(s)}}>{s}</button>)}</aside></div>
}
