// A local-only SpeechRecognition adapter for browsers without a local language pack.
class LocalDictation{
 constructor(worker,id,processing){
  this.worker=worker;this.id=id;this.processing=processing
 }
 release(){
  clearInterval(this.poll)
  this.stream?.getTracks().forEach(track=>track.stop())
  this.ctx?.close().catch(()=>{})
  this.ctx=null
 }
 abort(){
  this.cancelled=true
  if(this.r?.state==='recording')this.r.stop()
  this.release()
 }
 stop(){
  if(this.r?.state==='recording')this.r.stop()
  else if(!this.r){this.abort();this.onend?.()}
 }
 async start(){
  try{
   this.ctx=new (window.AudioContext||window.webkitAudioContext)()
   this.ctx.resume().catch(()=>{})
   this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
   if(this.cancelled)return this.release()
   const meter=this.ctx.createAnalyser()
   this.ctx.createMediaStreamSource(this.stream).connect(meter)
   const frame=new Float32Array(meter.fftSize),chunks=[]
   const r=this.r=new MediaRecorder(this.stream)
   r.ondataavailable=e=>chunks.push(e.data)
   r.onerror=()=>this.onerror?.({error:'audio-capture'})
   r.onstop=async()=>{
    this.release()
    if(this.cancelled)return
    this.processing()
    try{
     const file=new Blob(chunks,{type:r.mimeType})
     const decoded=await new OfflineAudioContext(1,1,16000).decodeAudioData(await file.arrayBuffer())
     if(this.cancelled)return
     const audio=decoded.getChannelData(0).slice(0,16*16000)
     this.worker.onmessage=({data})=>{
      if(this.cancelled||data.id!==this.id)return
      if(data.error||!data.text)return this.onerror?.({error:'no-speech'})
      this.onresult?.({results:[{0:{transcript:data.text},isFinal:true}]})
      this.onend?.()
     }
     this.worker.postMessage({id:this.id,audio},[audio.buffer])
    }catch{this.onerror?.({error:'audio-capture'})}
   }
   r.start()
   let ticks=0,voiced=0,quiet=0
   this.poll=setInterval(()=>{
    if(r.state!=='recording')return
    meter.getFloatTimeDomainData(frame)
    const rms=Math.sqrt(frame.reduce((s,x)=>s+x*x,0)/frame.length)
    if(rms>.015){voiced++;quiet=0}else quiet++
    ticks++
    if(voiced>=3&&quiet>=13||ticks>=150)this.stop()
    else if(ticks>=80&&voiced<3)this.onerror?.({error:'no-speech'})
   },100)
  }catch(e){this.release();this.onerror?.({error:e.name==='NotAllowedError'?'not-allowed':'audio-capture'})}
 }
}
