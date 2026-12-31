const Practice=(()=>{
 const links=`<div class="labLinks"><button data-act="mentor"><i>◉</i><span><b>Telaffuz koçum</b>Ses analizi ve haftalık gelişim</span>↗</button><button data-act="ai"><i>✦</i><span><b>AI sohbeti</b>Sesli ve yazılı · 519 MB</span>↗</button></div>`
 const key='luma.coach.v1'
 let log=[]
 try{log=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>Number.isFinite(x.time)&&Array.isArray(x.words))}catch{}
 const tips={TH:'Dil ucunu dişlerinin arasına hafifçe getir ve hava üfle. Think.',DH:'Dil ucun dişlerinin arasındayken ses tellerini titreştir. This.',W:'Dudaklarını yuvarla ve aç. We.',V:'Alt dudağına üst dişlerinle hafifçe dokun ve ses ver. Very.',R:'Dil ucunu damağa değdirmeden geriye çek. Right.',IH:'Kısa ve gevşek bir ses çıkar. Sit.',IY:'Dudaklarını hafifçe yay. See.',AE:'Çeneni açıp dilini önde tut. Cat.',NG:'Dilin arkasını kaldır, sesi burnundan ver. Sing.',SH:'Dudaklarını biraz öne çıkar. She.',Z:'S sesine titreşim ekle. Zoo.'}
 function report({items,score,rhythm:r}){
  log.push({time:Date.now(),score,flow:r?.flow,words:items.map(({word,score,focus})=>[word.toLowerCase(),score,focus])})
  log=log.slice(-500)
  let notice=''
  try{localStorage.setItem(key,JSON.stringify(log))}catch{notice=' Geçmiş yalnız bu sekmede.'}
  return `<aside class="snapshot">${r?`<b>Akıcılık · ${r.flow}/100</b><p>${r.seconds} sn · ${r.pauses} uzun duraklama · Son ton ${r.tone}</p>
  <div class="soundline"><i style="left:${r.emphasis}%"></i></div><small>En güçlü ses kaydın %${r.emphasis} noktasında. Bu, vurgu için bir ipucu. Akıcılık, 0,4 sn ve üzeri duraklamalar dışında kalan süreyi gösterir.</small>
  <p>${r.pauses?'Önce kısa kelime gruplarıyla çalış, sonra grupları birleştir.':'Şimdi aynı cümleyi farklı bir kelimeyi vurgulayarak söyle.'}</p>`:'Ton ve akıcılık için en az üç kelimelik bir cümle çalış.'}
  <p>${items.filter(x=>x.score<80&&tips[x.focus]).slice(0,1).map(x=>esc(x.word)+' · '+tips[x.focus]).join('')}${notice}</p>
  <button data-act="mentor">Koçum ve gelişimim →</button></aside>`
 }
 const rules=[
  [/\bI (?:is|are)\b/gi,'I am','I ile am kullan.'],
  [/\b(he|she|it) (?:are|am)\b/gi,'$1 is','Tekil özneyle is kullan.'],
  [/\b(you|we|they) (?:am|is)\b/gi,'$1 are','Bu özneyle are kullan.'],
  [/\b(he|she|it) (have|do|go|like|want|need|work|play|live|eat|study|don\x27t)\b(?! to be)/gi,
   (_,s,v)=>s+' '+({have:'has',do:'does',go:'goes',study:'studies',"don't":"doesn't"}[v.toLowerCase()]||v+'s'),'Geniş zamanda he, she ve it fiili değiştirir.'],
  [/\b(did|can|could|will|should|must|does) (went|goes|ate|eats|likes|has|wants|saw|plays|worked)\b/gi,
   (_,s,v)=>s+' '+({went:'go',goes:'go',ate:'eat',eats:'eat',likes:'like',has:'have',wants:'want',saw:'see',plays:'play',worked:'work'}[v.toLowerCase()]),'Yardımcı fiilden sonra yalın fiil gelir.'],
  [/\b(want|wants|need|needs|would like) (go|eat|drink|buy|see|learn|visit|play|study|speak)\b/gi,'$1 to $2','İki fiili to ile bağla.'],
  [/\bI am agree\b/gi,'I agree','Agree zaten bir fiildir.'],
  [/\ba (apple|orange|egg|idea|umbrella|hour)\b/gi,'an $1','Sesli başlayan sözcükten önce an kullan.'],
  [/\bI go (.+) yesterday\b/gi,'I went $1 yesterday','Yesterday geçmiş zaman gerektirir.']
 ]
 function check(input){
  let text=input.trim().replaceAll('’',"'"),notes=[]
  for(const [pattern,replacement,note] of rules){
   const next=text.replace(pattern,replacement)
   if(next!==text)notes.push(note)
   text=next
  }
  return notes.length?'Öneri · '+text+' — '+notes.join(' '):''
 }
 function create({mount,voiceTools,setTarget,stopAll}){
  let worker,voiceChat,timer,history=[],active=false
  function close(){
   clearTimeout(timer);worker?.terminate();worker=null;history=[];active=false
   voiceChat?.dispose();voiceChat=null
  }
  window.addEventListener('pagehide',()=>{if(active){close();$('study').replaceChildren()}})
  window.addEventListener('pageshow',e=>{if(e.persisted&&!$('study').childElementCount)document.querySelector('#learnnav button').click()})
  function mentor(){
   const now=new Date()
   const day=i=>new Date(now.getFullYear(),now.getMonth(),now.getDate()-i)
   const chart=Array.from({length:7},(_,j)=>{
    const d=day(6-j),rows=log.filter(x=>x.time>=d&&x.time<day(5-j)&&x.words.length>1)
    const avg=k=>{const a=rows.map(x=>x[k]).filter(Number.isFinite);return a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length):null}
    const score=avg('score'),flow=avg('flow')
    return `<div><small>${score??'–'}</small><div><i style="height:${score||0}%"></i><i style="height:${flow||0}%"></i></div><small>${flow??'–'}</small><br>${d.getDate()}/${d.getMonth()+1}</div>`
   }).join('')
   const stats=new Map()
   for(const entry of log)for(const [word,score,focus] of entry.words){
    if(!/^[a-z']{1,45}$/.test(word))continue
    const s=stats.get(word)||{word,n:0,good:0}
    if(score<80){s.n++;s.good=0;s.focus=focus}else s.good++
    stats.set(word,s)
   }
   const queue=[...stats.values()].filter(s=>s.n&&s.good<2).sort((a,b)=>b.n-a.n).slice(0,6)
   mount(`<section class="lab"><button data-act="conversation">← Konuşma</button><h1>Telaffuz koçum</h1>
    <article><h2>Son 7 gün</h2><p>Günlük cümle ortalaman · 100 üzerinden</p><b style="color:#5536bf">● Telaffuz</b> &nbsp; <b style="color:#087d69">● Akıcılık</b><div class="trend">${chart}</div></article>
    <article><h2>Bugünkü çalışman</h2><p>${queue.length?'Önce en çok zorlandığın kelimeyi dene. Üst üste iki kez 80 puana ulaştığında listeden çıkar.':'Günlük konuşmada bir cümleyi sesli dene. 80 altındaki kelimeler burada toplanır.'}</p>
    ${queue.map((s,i)=>`<button class="drillWord" data-train="${i}">${s.word} · ${s.n} kez zorlandın →</button>`).join('')}
    <div id="task"></div><button data-act="conversation" class="go">Cümle çalış →</button></article>
    <p>Son 500 denemenin kelimeleri, puanları ve tarihleri bu tarayıcıda tutulur. Ses kaydın geçmişe eklenmez.</p><button id="wipe">Koç geçmişini sil</button></section>`)
   $('wipe').onclick=()=>{if(confirm('Koç geçmişin silinsin mi?')){log=[];try{localStorage.removeItem(key)}catch{flash('Tarayıcı kaydı silinemedi.')}mentor()}}
   document.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{
    stopAll()
    const s=queue[b.dataset.train]
    setTarget({speak:s.word,scores:[]})
    $('task').innerHTML=`<h2>${s.word}</h2><p>${tips[s.focus]||'Önce yavaş dinle, sonra aynı ritimde söyle.'}</p><button data-act="slow">▶ Yavaş dinle</button>${voiceTools()}`
    $('task').scrollIntoView({block:'start'})
   })
  }
  function chat(band){
   active=true
   mount(`<section class="lab"><button data-act="conversation">← Konuşma</button><h1>AI sohbeti</h1>
    <section id="liveTalk"><div class="talkMic" aria-hidden="true">🎙</div><div><b>Sesli sohbet</b>
    <p id="liveStatus" role="status"></p></div>
    <div class="liveOptions"><button id="installTalk" hidden></button>
    <label><input id="autoTalk" type="checkbox"> Yanıttan sonra tekrar dinle</label>
    <label><input id="slowTalk" type="checkbox"> Yavaş oku</label>
    <button class="go" id="startTalk" disabled>Sesli sohbeti başlat</button><button id="endTalk" hidden>■ Durdur</button>
    <small>Yalnızca cihaz içi İngilizce tanıma ve seslendirme kullanılır. Konuşman metne çevrilip otomatik gönderilir. Qwen dil bilgisini kontrol eder. Yanlış duyabilir veya gereksiz düzeltme önerebilir.</small></div></section>
    <article id="consent"><small>İSTEĞE BAĞLI · QWEN 2.5 · 0.5B</small><h2>İngilizce sohbeti cihazında dene</h2>
    <p>Ücretsiz sohbet modeli ve sözlük yaklaşık <b>519 MB</b>. İlk indirme için Wi-Fi önerilir. Model tarayıcında çalışır, RAM ve pil kullanır. Bazı telefonlarda yavaş olabilir veya açılmayabilir.</p>
    <p>İndirme Hugging Face üzerinden yapılır. Tarayıcı modeli saklayabilirse sonraki açılışta yeniden indirmez. Mesajlar gönderilmez ve bu ekrandan çıkınca silinir. Kişisel bilgi yazma. Yanıtlar ve düzeltmeler hatalı olabilir.</p>
    <button id="loadAI" class="go">Modeli indir ve başla · 519 MB</button> <button id="eraseAI">Modeli sil</button>
    <p id="loadingAI" role="status"></p></article>
    <article id="dialogAI" hidden><div class="rowBtn"><select id="roleAI" aria-label="Sohbet rolü"><option value="a friend">Arkadaş</option><option value="a waiter in a cafe">Garson</option><option value="a hotel receptionist">Resepsiyonist</option><option value="a job interviewer">İş görüşmesi</option></select><button id="clearAI">Sohbeti temizle</button></div>
    <p id="memoryAI"></p><div id="bubbles"></div><p id="thinking" role="status"></p></article>
    <article><h2 id="modeAI">İndirmeden dil bilgisi dene</h2><form id="formAI"><textarea required maxlength="180" rows="3" autocomplete="off" autocorrect="off" spellcheck="false" id="messageAI" aria-label="İngilizce cümlen" placeholder="She go to school every day."></textarea>
    <div class="rowBtn"><button type="button" id="dictate" hidden>● Konuş</button><button class="go" id="sendAI">Kontrol et</button></div></form>
    <p id="hintAI" role="status"></p><small id="noteAI">Temel kurallarla sık yapılan hataları kontrol et. Tüm hataları yakalayamaz.</small></article>
    <button data-act="home">Çık ve sohbeti kapat</button></section>`)
   const field=$('messageAI'),feed=$('bubbles'),load=$('loadAI'),hint=$('hintAI'),status=$('loadingAI'),role=$('roleAI')
   let ready=false,pending=false,bubble,editing=false,volatile=false
   const cache='luma-qwen-v1'
   async function cached(){
    try{
     if(!await caches.has(cache))return
     const keys=await (await caches.open(cache)).keys()
     if(keys.length===2&&!worker)load.textContent='Kayıtlı modeli aç'
    }catch{}
   }
   cached()
   $('eraseAI').onclick=async()=>{
    try{await caches.delete(cache);load.textContent='Modeli indir ve başla · 519 MB';status.textContent='Model önbelleği temizlendi.'}catch{status.textContent='Tarayıcının site verileri ayarlarını kontrol et.'}
   }
   function lock(value){
    pending=value
    for(const b of document.querySelectorAll('#formAI button,#dialogAI button,#roleAI'))b.disabled=value
    $('thinking').textContent=value?'Cihazında hazırlanıyor…':''
   }
   let turn=null
   function reset(){
    turn=null
    voiceChat.stop()
    history=[];feed.replaceChildren();field.value='';hint.textContent='';stopVoice()
    const start=['What do you enjoy doing on weekends?','What would you like to order?','How can I help you today?','Could you tell me about your skills?'][role.selectedIndex]
    add('assistant',start);history.push({role:'assistant',text:start})
   }
   role.onchange=reset;$('clearAI').onclick=reset
   function add(who,text){
    const row=document.createElement('div'),p=document.createElement('p')
    row.className=who;p.lang='en';p.textContent=text;row.append(p);feed.append(row)
    if(who==='assistant'){
     const b=document.createElement('button');b.textContent='▶ Dinle'
     b.onclick=()=>voiceChat.play(p.textContent)
     row.append(b)
    }
    feed.scrollTop=feed.scrollHeight
    return p
   }
   function failure(){
    close();chat(band);$('loadingAI').textContent='Model açılamadı veya yanıt tamamlanamadı. Bağlantı ve boş belleği kontrol et. Hazır diyalogları da deneyebilirsin.'
   }
   function generate(edit){
    editing=edit
    lock(true)
    bubble=add(edit?'revision':'assistant','')
    timer=setTimeout(failure,180000)
    worker.postMessage({history:edit?[{role:'user',text:edit}]:history,role:role.value,level:band,edit:!!edit})
   }
   load.onclick=()=>{
    if(worker){close();return chat(band)}
    $('eraseAI').hidden=true;load.textContent='İptal et'
    status.textContent='Model kontrol ediliyor…'
    try{worker=new Worker('./chat-worker.js?v=lab1')}catch{return failure()}
    worker.onerror=failure
    worker.onmessage=({data:d})=>{
     if(d.failed)return failure()
     if(d.volatile)volatile=true
     if(d.status){status.textContent=d.status;return}
     if(d.ready){
      ready=true;$('consent').hidden=true;$('dialogAI').hidden=false
      $('memoryAI').textContent=band+' · Rol değişince sohbet silinir. AI hata yapabilir.'+(volatile?' Model bu sekmede geçici.':'')
      $('modeAI').textContent='Sıra sende';$('sendAI').textContent='Gönder →'
      $('noteAI').textContent='Sık hatalar için anında ipucu al. Başka bir ifade için mesajındaki AI düzeltmesini dene. Kişisel bilgi paylaşma.'
      reset();return
     }
     if(d.partial&&!turn?.checking){bubble.textContent=d.partial;feed.scrollTop=feed.scrollHeight}
     if(d.answer!=null){
      clearTimeout(timer)
      if(turn?.checking){
       const candidate=d.answer.trim().replace(/^["“]|["”]$/g,'')
       const norm=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'')
       const fix=turn.rule||candidate
       if(fix&&fix.length<=220&&norm(fix)!==norm(turn.text)){
        turn.fix=fix;bubble.textContent='Öneri · '+fix
        const repeat=document.createElement('button')
        repeat.textContent='▶ Doğrusunu dinle';repeat.disabled=true
        repeat.onclick=()=>voiceChat.play(fix);bubble.parentNode.append(repeat)
       }else bubble.parentNode.remove()
       turn.checking=false
       if(voiceChat.valid(turn.token))return generate(false)
       turn=null;lock(false);voiceChat.refresh();return
      }
      bubble.textContent=(editing?'AI önerisi · ':'')+(d.answer||'Tekrar dene.')
      if(!editing&&d.answer)history.push({role:'assistant',text:d.answer})
      lock(false);feed.scrollTop=feed.scrollHeight
      voiceChat.answer(turn?.token,turn?.fix,d.answer);turn=null
     }
    }
    worker.postMessage({init:true})
   }
   $('formAI').onsubmit=e=>{
    e.preventDefault()
    const text=field.value.trim().slice(0,180)
    if(!text||pending)return
    voiceChat.stop();submit(text)
   }
   function submit(text,token){
    const tip=check(text)
    if(!ready){hint.textContent=tip||'Temel kontrolde eşleşme yok. “He have a car.” örneğini dene.';return}
    hint.textContent='';field.value=''
    const p=add('user',text),b=document.createElement('button')
    if(tip){const note=document.createElement('small');note.textContent=tip;p.after(note)}
    b.textContent='AI ile düzelt';b.onclick=()=>{voiceChat.stop();generate(text)};p.parentNode.append(b)
    history.push({role:'user',text});history=history.slice(-6)
    if(token!=null){
     turn={token,text,checking:true,rule:tip.split(' — ')[0].replace(/^Öneri · /,'')}
     generate(text)
    }else generate(false)
   }
   voiceChat=createVoiceChat({field,send:submit,ready:()=>ready,pending:()=>pending})
  }
  return {close,open:(page,band)=>page==='mentor'?mentor():chat(band)}
 }
 return {report,links,create}
})()
