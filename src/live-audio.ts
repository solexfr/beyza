import {api,speechAudio} from './api'

export type Line={speaker:'Beyza'|'user'|'note',text:string,ms:number,end:number}
const hello='Merhaba, ben Beyza'

export function connectLive(mode:string,h:{
 state:(s:'greeting'|'ready')=>void,failed:(s:string)=>void,line:(s:Line)=>void,
 spent:(cost:number)=>void, speaking:(active:boolean)=>void,noise:(value:boolean)=>void
}){
 const ctx=new AudioContext(),pc=new RTCPeerConnection(),abort=new AbortController()
 const output=ctx.createGain(),analyser=ctx.createAnalyser()
 output.gain.value=0
 analyser.fftSize=512
 output.connect(analyser).connect(ctx.destination)
 const dc=pc.createDataChannel('oai-events')
 let mic:MediaStream|undefined,done=false,ready=false,started=false,mute=false,paused=false,speaker=true
 let meter=0,timeout=0,hot=false
 const audio=new Audio()
 audio.muted=true
 pc.ontrack=e=>{
   if(done)return
   const stream=new MediaStream([e.track])
   audio.srcObject=stream
   void audio.play().catch(()=>{})
   ctx.createMediaStreamSource(stream).connect(output)
 }
 function update(){
   mic?.getAudioTracks().forEach(t=>t.enabled=ready&&!mute&&!paused)
   if(!done)output.gain.value=ready&&speaker&&!paused?1:0
 }
 function end(){
   if(done)return
   done=true
   abort.abort()
   clearInterval(meter);clearTimeout(timeout)
   mic?.getTracks().forEach(t=>t.stop())
   audio.pause();audio.srcObject=null
   void ctx.close()
   window.removeEventListener('pagehide',end)
   if(dc.readyState==='open'){
     try{dc.send(JSON.stringify({type:'session.close'}));window.setTimeout(()=>pc.close(),3500);return}catch{}
   }
   pc.close()
 }
 function fail(message:string){
   if(done)return
   end();h.failed(message)
 }
 window.addEventListener('pagehide',end)
 dc.onclose=()=>fail('Ses bağlantısı kapandı.')
 pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')fail('Ses bağlantısı kesildi.')}
 const buffer=new Uint8Array(analyser.fftSize)
 function listen(){
   if(done)return
   ready=true;update();h.state('ready')
   let last=0
   meter=window.setInterval(()=>{
    analyser.getByteTimeDomainData(buffer)
    if(buffer.some(x=>Math.abs(x-128)>4))last=performance.now()
    const on=last>0&&performance.now()-last<350
    if(hot!==on){hot=on;h.speaking(on)}
   },90)
 }
 async function start(){
   await ctx.resume()
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Mikrofon için HTTPS veya localhost kullan.')
   mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
   if(done){mic.getTracks().forEach(t=>t.stop());return}
   update()
   const track=mic.getAudioTracks()[0]!
   track.onended=()=>fail('Mikrofon bağlantısı kesildi.')
   h.noise(!!track.getSettings().noiseSuppression)
   pc.addTrack(track,mic)
   timeout=window.setTimeout(()=>fail('Bağlantı zaman aşımına uğradı.'),55000)
   const [greeting,activation]=await Promise.all([
     speechAudio(ctx,hello,abort.signal,true),
     fetch('/activation.wav',{signal:abort.signal}).then(async response=>{
       if(!response.ok)throw Error('Açılış sesi yüklenemedi.')
       return ctx.decodeAudioData(await response.arrayBuffer())
     })
   ])
   if(done)return
   dc.onmessage=e=>{
     let ev
     try{ev=JSON.parse(e.data)}catch{return}
     if(ev.type==='session.closed'){pc.close();fail('Görüşme sona erdi.');return}
     if(done)return
     if(ev.type==='error'){fail('GPT-Live görüşmeyi sürdüremedi.');return}
     if(ev.type==='session.started'&&!started){
       started=true
       clearTimeout(timeout)
       if(ctx.state!=='running'){fail('Ses oynatmak için tekrar dene.');return}
       const cue=ctx.createBufferSource()
       cue.buffer=activation
       cue.connect(ctx.destination)
       cue.onended=()=>{
         if(done)return
         const clip=ctx.createBufferSource()
         clip.buffer=greeting
         clip.connect(ctx.destination)
         clip.onended=listen
         clip.start()
         h.state('greeting');h.line({speaker:'Beyza',text:hello,ms:0,end:0})
       }
       cue.start()
     }
     if(!ready||paused||!['session.input_transcript.delta','session.output_transcript.delta'].includes(ev.type)||typeof ev.delta!=='string')return
     h.line({speaker:ev.type==='session.input_transcript.delta'?'user':'Beyza',text:ev.delta,ms:ev.start_ms,end:ev.end_ms})
   }
   await pc.setLocalDescription(await pc.createOffer())
   if(pc.iceGatheringState!=='complete')await new Promise<void>(resolve=>{
     const timer=window.setTimeout(resolve,4000)
     pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timer);resolve()}}
   })
   if(done)return
   const result=await api('voice/live',{mode,consent:true,sdp:pc.localDescription!.sdp})
   if(!done)h.spent(result.credits)
   if(!done)await pc.setRemoteDescription({type:'answer',sdp:result.sdp})
 }
 void start().catch(e=>fail(e.name==='NotAllowedError'?'Mikrofon izni verilmedi. Tarayıcıdan izin verip tekrar dene.':e.name==='NotFoundError'?'Mikrofon bulunamadı.':e.message||'Bağlantı kurulamadı.'))
 return {end,controls:(m:boolean,p:boolean,s:boolean)=>{mute=m;paused=p;speaker=s;update()}}
}
