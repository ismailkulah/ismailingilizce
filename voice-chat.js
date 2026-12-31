// The chat worker receives text only. Never start network recognition.
function createVoiceChat({field,send,ready,pending}){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition
 const supported=!!SR&&'processLocally' in SR.prototype
 const options={langs:['en-US'],processLocally:true}
 const synth=window.speechSynthesis
 const box=$('liveTalk'),status=$('liveStatus'),start=$('startTalk'),end=$('endTalk'),pack=$('installTalk')
 const dictate=$('dictate'),loop=$('autoTalk')
 const voice=()=>synth?.getVoices().filter(v=>v.localService&&/^en[-_]/i.test(v.lang)).sort((a,b)=>Number(b.lang==='en-US')-Number(a.lang==='en-US'))[0]
 let mic,active=false,disposed=false,epoch=0,timeout,availability=supported?'available':'unavailable',installing=false
 const show=text=>status.textContent=text
 function refresh(){
  if(disposed)return
  const ok=availability==='available',hasVoice=!!voice()
  pack.hidden=availability!=='downloadable'&&availability!=='downloading'
  pack.disabled=installing
  pack.textContent=availability==='downloading'?'Dil paketini kontrol et':'İngilizce konuşma paketini indir'
  dictate.hidden=!ok||active
  start.disabled=!ready()||!ok||!hasVoice||pending()
  if(active||mic||installing)return
  if(!supported||availability==='unavailable')show('Bu tarayıcıda cihaz içi İngilizce tanıma yok. Yazılı sohbeti kullanabilirsin.')
  else if(!ok)show('Tarayıcının İngilizce dil paketi gerekli. İndirme internet kotası kullanır.')
  else if(!hasVoice)show('Sesli yanıt için cihazına İngilizce bir sistem sesi ekle. Dikte kullanabilirsin.')
  else show(ready()?'Başlatıp İngilizce konuş. Cümlen bitince yanıtı dinle.':'Ses desteği hazır. Başlamak için sohbet modelini aç.')
 }
 async function check(){
  if(supported&&SR.available)try{availability=await SR.available(options)}catch{availability='unavailable'}
  refresh()
 }
 pack.onclick=async()=>{
  if(availability==='downloading')return check()
  installing=true;pack.disabled=true;show('İngilizce dil paketi yükleniyor…')
  try{if(!await SR.install(options))throw Error();installing=false;await check()}
  catch{installing=false;refresh();show('Tarayıcı dil paketini yükleyemedi. Tekrar deneyebilirsin.')}
 }
 function stop(reason){
  epoch++;active=false;clearTimeout(timeout)
  if(mic){mic.onresult=mic.onend=mic.onerror=null;try{mic.abort()}catch{}mic=null}
  stopVoice()
  start.hidden=false;end.hidden=true;loop.disabled=false
  field.readOnly=false;dictate.textContent='● Dikte'
  box.classList.remove('listening')
  refresh()
  if(reason)show(reason)
 }
 function speak(text,done){
  const v=voice(),token=epoch
  if(!v)return stop('Yerel İngilizce ses bulunamadı.')
  const u=new SpeechSynthesisUtterance(text)
  u.lang=v.lang;u.voice=v;u.rate=$('slowTalk').checked ? .78 : .96
  const failed=()=>{if(epoch===token)stop('Ses çalınamadı. Mesajın altındaki Dinle düğmesini dene.')}
  u.onerror=failed
  u.onend=()=>{
   if(epoch!==token)return
   clearTimeout(timeout)
   if(done)timeout=setTimeout(()=>{if(epoch===token)done()},400)
  }
  timeout=setTimeout(failed,60000)
  synth.speak(u)
 }
 function listen(auto){
  if(disposed||document.hidden||pending())return stop()
  const token=++epoch
  let transcript=''
  try{
   const r=mic=new SR()
   r.lang='en-US';r.processLocally=true
   if(r.processLocally!==true)throw Error()
   r.interimResults=true;r.continuous=false
   r.onresult=e=>{
    if(epoch!==token)return
    const parts=Array.from(e.results)
    const text=parts.map(x=>x[0].transcript).join(' ').trim()
    if(text.length>180)return stop('Cümle çok uzun. Daha kısa bir cümle dene.')
    field.value=text
    transcript=parts.filter(x=>x.isFinal).map(x=>x[0].transcript).join(' ').trim()
   }
   r.onerror=e=>{
    if(epoch!==token)return
    stop(({'not-allowed':'Mikrofon izni verilmedi. Tarayıcının site izinlerini kontrol et.','no-speech':'Ses duyulmadı. Yeniden başlatabilirsin.','audio-capture':'Mikrofon açılamadı.'})[e.error]||'Cihazda tanıma durdu. Yeniden deneyebilirsin.')
   }
   r.onend=()=>{
    if(token!==epoch)return
    clearTimeout(timeout);mic=null;box.classList.remove('listening')
    if(!transcript)return stop('Cümle anlaşılmadı. Tekrar dene.')
    field.value=transcript
    if(!auto)return stop('Dikte hazır. Yazıyı kontrol edip gönderebilirsin.')
    show('Cümlen kontrol ediliyor…');send(transcript,token)
   }
   r.start();box.classList.add('listening');show('Dinliyorum… İngilizce bir cümle söyle.')
   timeout=setTimeout(()=>stop('Dinleme süresi doldu. Tekrar başlatabilirsin.'),25000)
  }catch{stop('Yerel mikrofon açılamadı. Yazılı sohbeti kullanabilirsin.')}
 }
 start.onclick=()=>{
  if(pending()||active)return
  stop();active=true;field.readOnly=true;field.value=''
  start.hidden=true;end.hidden=false;loop.disabled=true;dictate.hidden=true
  listen(true)
 }
 dictate.onclick=()=>{
  if(mic){mic.stop();return}
  stop();dictate.textContent='■ Durdur';listen(false)
 }
 end.onclick=()=>stop('Sesli sohbet durdu. Mikrofon kapalı.')
 function answer(token,fix,reply){
  refresh()
  if(!active||epoch!==token)return
  if(!reply)return stop('Yanıt alınamadı. Tekrar dene.')
  const respond=()=>{
   show('Qwen konuşuyor…')
   speak(reply,()=>{
    if(!loop.checked)return stop('Tur bitti. Yeni cümle için tekrar başlat.')
    field.value='';listen(true)
   })
  }
  if(fix){show('Düzeltilmiş örneği dinle…');speak('Try saying: '+fix,respond)}
  else respond()
 }
 const hide=()=>{if(document.hidden)stop('Sekme gizlendi. Mikrofon kapalı.')}
 document.addEventListener('visibilitychange',hide)
 synth?.addEventListener('voiceschanged',refresh)
 refresh();check()
 return {answer,refresh,stop,valid:t=>active&&epoch===t,play:text=>{stop();speak(text)},dispose(){
  disposed=true;stop();document.removeEventListener('visibilitychange',hide);synth?.removeEventListener('voiceschanged',refresh)
 }}
}
