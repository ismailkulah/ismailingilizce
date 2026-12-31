const Playback=(()=>{
 const synth=window.speechSynthesis,Context=window.AudioContext||window.webkitAudioContext
 let ctx,worker,source,generation=0,watch,current,manual=false
 function unlock(){
  if(!Context)return
  try{
   if(!ctx||ctx.state==='closed'){
    ctx=new Context()
    const silent=ctx.createBufferSource()
    silent.buffer=ctx.createBuffer(1,1,ctx.sampleRate);silent.connect(ctx.destination);silent.start()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{}
 }
 function stop(){
  generation++;clearTimeout(watch)
  if(source){source.onended=null;try{source.stop()}catch{}source=null}
  if(current){current.onend=current.onstart=current.onerror=null;current=null}
  try{if(synth?.speaking||synth?.pending)synth.cancel()}catch{}
 }
 function speak(text,rate=.88,done=()=>{},fail=()=>flash('Ses çalınamadı. Ses ayarından tekrar dene.')){
  stop();unlock()
  const id=generation
  let used=false
  const valid=()=>generation===id
  const error=()=>{if(valid()){stop();fail()}}
  const finish=()=>{if(valid()){clearTimeout(watch);current=null;source=null;done()}}
  function fallback(){
   if(!valid()||used)return
   used=true;clearTimeout(watch)
   if(current){current.onend=current.onerror=current.onstart=null;current=null;try{synth.cancel()}catch{}}
   if(!ctx)return error()
   try{
    if(!worker){
     flash('Yedek İngilizce ses hazırlanıyor · İlk kullanımda 21 MB')
     worker=new Worker('./flite/render.js?v=mobile1',{type:'module'})
    }
    watch=setTimeout(error,60000)
    worker.onerror=()=>{worker?.terminate();worker=null;error()}
    worker.onmessage=async({data})=>{
     if(!valid()||data.id!==id)return
     if(data.error)return error()
     try{
      const buffer=await ctx.decodeAudioData(data.wav)
      if(!valid())return
      if(ctx.state!=='running')return error()
      source=ctx.createBufferSource();source.buffer=buffer
      source.playbackRate.value=rate<.85 ? .8 : 1
      source.connect(ctx.destination);source.onended=finish;source.start()
     }catch{error()}
    }
    worker.postMessage({id,text})
   }catch{error()}
  }
  if(!text||typeof text!=='string')return error()
  if(manual||!synth||!window.SpeechSynthesisUtterance)return fallback()
  try{
   const all=synth.getVoices(),voices=all.filter(v=>v.localService&&/^en([-_]|$)/i.test(v.lang))
   const v=voices.find(v=>/Samantha|Daniel|Microsoft Aria/i.test(v.name))||voices.find(v=>v.lang==='en-US')||voices[0]
   if(!v)return fallback()
   current=new SpeechSynthesisUtterance(text)
   current.voice=v;current.lang=v.lang;current.rate=rate
   current.onend=finish;current.onerror=fallback
   current.onstart=()=>{clearTimeout(watch);watch=setTimeout(error,60000)}
   watch=setTimeout(fallback,2300)
   if(synth.paused)synth.resume()
   synth.speak(current)
  }catch{fallback()}
 }
 try{synth?.getVoices();manual=localStorage.getItem('luma.manualVoice')==='1'}catch{}
 const panel=document.getElementById('audioSettings'),backup=document.getElementById('backupVoice')
 backup.checked=manual
 backup.onchange=()=>{manual=backup.checked;stop();try{localStorage.setItem('luma.manualVoice',manual?'1':'0')}catch{}}
 document.getElementById('audioMenu').onclick=()=>{unlock();panel.hidden=!panel.hidden}
 document.getElementById('audioClose').onclick=()=>{stop();panel.hidden=true}
 document.getElementById('audioTry').onclick=()=>speak('Hello! Can you hear me?',.9)
 window.addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 return {stop,speak,unlock,available:()=>!!Context||!!synth?.getVoices().some(v=>v.localService&&/^en[-_]/i.test(v.lang))}
})()
