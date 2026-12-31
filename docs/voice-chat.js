// The chat worker receives text only. Never start network recognition.
function createVoiceChat({field,send,ready,pending}){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition
 const supported=!!SR&&'processLocally' in SR.prototype
 const options={langs:['en-US'],processLocally:true}
 const synth=window.speechSynthesis
 const box=$('liveTalk'),status=$('liveStatus'),start=$('startTalk'),end=$('endTalk'),pack=$('installTalk')
 const dictate=$('dictate'),loop=$('autoTalk')
 let mic,active=false,disposed=false,epoch=0,timeout,availability=supported?'available':'unavailable',installing=false
 const show=text=>status.textContent=text
 let local,loaded=false,loading=false
 const extra=document.createElement('details')
 extra.className='speechPack'
 extra.innerHTML='<summary>Telefon için alternatif dikte · 42 MB</summary><p>Yerel dikte çalışmıyorsa Whisper Tiny English modelini Hugging Face üzerinden indir. Ses cihazında işlenir. En fazla 15 saniye konuş, bitince kısa bir ara ver. Model ek bellek kullanır.</p><button id="loadSpeech">Whisper indir ve kullan</button> <button id="clearSpeech">Dikte modelini sil</button><p role="status"></p>'
 box.querySelector('.liveOptions').append(extra)
 const download=$('loadSpeech'),remove=$('clearSpeech'),message=extra.lastElementChild
 const capable=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder&&window.WebAssembly)
 extra.hidden=!capable
 extra.open=capable&&!supported
 const release=()=>{
  local?.terminate();local=null;loaded=loading=false;download.disabled=false
  download.textContent='Whisper indir ve kullan'
 }
 function failed(){
  stop();release();refresh();message.textContent='Dikte modeli açılamadı. Bağlantını ve boş belleği kontrol et.'
 }
 download.onclick=()=>{
  stop()
  if(local){release();refresh();message.textContent='Whisper kapalı.';return}
  loading=true;message.textContent='Whisper yükleniyor…';download.textContent='İptal et'
  try{
   local=new Worker('./whisper-worker.js?v=mobile1')
   local.onerror=failed
   local.onmessage=({data})=>{
    if(!data.ready)return failed()
    loading=false;loaded=true;message.textContent='Whisper hazır. Dikte veya sesli sohbeti kullanabilirsin.'
    download.textContent='Whisper kullanmayı bırak';refresh()
   }
   local.postMessage({init:true})
  }catch{failed()}
 }
 remove.onclick=async()=>{
  stop();release();refresh()
  try{await caches.delete('luma-whisper-v1');message.textContent='Dikte modeli silindi.'}
  catch{message.textContent='Tarayıcının site verileri ayarlarını kontrol et.'}
 }
 document.getElementById('audioMenu').addEventListener('click',interrupt)
 function interrupt(){if(active||mic)stop('Ses ayarları açıldı. Mikrofon kapalı.')}
 function refresh(){
  if(disposed)return
  const ok=loaded||availability==='available',hasVoice=Playback.available()
  pack.hidden=loaded||availability!=='downloadable'&&availability!=='downloading'
  pack.disabled=installing
  pack.textContent=availability==='downloading'?'Dil paketini kontrol et':'İngilizce konuşma paketini indir'
  dictate.hidden=!ok||active
  start.disabled=!ready()||!ok||!hasVoice||pending()
  if(active||mic||installing)return
  if(!ok&&(!supported||availability==='unavailable'))show(capable?'Tarayıcıda yerel İngilizce dikte yok. Alternatif dikteyi açabilirsin.':'Bu cihaz yazılı sohbeti destekliyor.')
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
  const token=epoch
  Playback.speak(text,$('slowTalk').checked ? .78 : .96,()=>{
   if(epoch===token&&done)timeout=setTimeout(()=>{if(epoch===token)done()},400)
  },()=>{if(epoch===token)stop('Ses çalınamadı. Ses ayarından tekrar dene.')})
 }
 function listen(auto){
  if(disposed||document.hidden||pending())return stop()
  const token=++epoch
  let transcript=''
  try{
   const r=mic=loaded?new LocalDictation(local,token,()=>{
    clearTimeout(timeout);box.classList.remove('listening');show('Mikrofon kapalı. Konuşman yazıya çevriliyor…')
    timeout=setTimeout(()=>stop('Dikte zaman aşımına uğradı.'),60000)
   }):new SR()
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
  stop();Playback.unlock();active=true;field.readOnly=true;field.value=''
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
  disposed=true;stop();release();$('audioMenu').removeEventListener('click',interrupt);document.removeEventListener('visibilitychange',hide);synth?.removeEventListener('voiceschanged',refresh)
 }}
}
