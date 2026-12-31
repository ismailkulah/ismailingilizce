const Study=(()=>{
 const root=document.getElementById('study'), app=document.getElementById('app')
 const key='ismailingilizce.study.v1'
 const bands=Object.keys(lessons)
 const modes={
   word:['Kelime avı','Anlamını bul',0,'#ffe38e'],
   listen:['Dinleme','Dinle ve cevapla',6,'#a0eddd'],
   grammar:['Dil bilgisi','Boşluğu tamamla',4,'#acdfff'],
   read:['Okuma','Metni yorumla',5,'#ffbcd5'],
   order:['Cümle kur','Kelimeleri sırala',3,'#cebaff'],
   talk:['Diyalog','Doğal yanıtı seç',1,'#ffbc96'],
   write:['Yazma','İngilizcesini yaz',7,'#ccee95'],
   voice:['Sesli pratik','Dinle ve tekrarla',2,'#a6dcff']
 }
 const today=()=>{
   const d=new Date()
   return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
 }
 let db={band:bands[0],goal:5,days:{},memory:{},stars:[],review:[],draft:null},storageOK=true
 try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOK=false}
 function save(){
   try{localStorage.setItem(key,JSON.stringify(db))}catch{storageOK=false;flash('Tarayıcı kayıt izni vermedi. İlerleme bu sekmede kalacak.')}
 }
 const mix=items=>{
   const a=items.slice()
   for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
   return a
 }
 const base=k=>['order','write','voice'].includes(k)?'word':k
 const ids=(k,band=db.band)=>lessons[band][base(k)].map((_,i)=>[band,k,i].join('/'))
 const get=id=>{
   const [band,k,i]=id.split('/')
   return {band,k,i:+i,row:lessons[band][base(k)][i],ref:band+'/word/'+i}
 }
 const mistakes=()=>Object.keys(db.memory).filter(id=>db.memory[id].wrong&&id.startsWith(db.band+'/'))
 const review=()=>db.review.filter(id=>id.startsWith(db.band+'/'))
 function classButton(s){
   const k=({dialogue:'talk',listen:'listen',grammar:'grammar'})[s.kind]||'word'
   const id=ids(k,s.level).find(id=>{
     const r=get(id).row
     return k==='word'?r[0]===s.word:r[k==='listen'?1:0]===s.prompt
   })
   if(!id)return ''
   const saved=db.review.includes(id)
   return `<button id="classSave" data-card="${id}" ${saved?'disabled':''}>${saved?'✓ Tekrar listende':k==='word'?'☆ Deftere ve tekrara ekle':'↻ Tekrar listeme ekle'}</button>`
 }
 function classSave(button){
   const id=button.dataset.card
   if(!db.review.includes(id))db.review.push(id)
   if(get(id).k==='word'&&!checked(id))db.stars.push(id)
   save()
   button.textContent='✓ Tekrar listende · '+get(id).band
   button.disabled=true
 }
 const done=()=>db.days[today()]?.n||0
 const title=k=>k==='class'?'Sınıf tekrarı':k==='daily'?'Günlük ders':k==='retry'?'Yanlışlarım':k==='stars'?'Kaydettiklerim':modes[k][0]
 const checked=(id)=>db.stars.includes(id)
 const star=id=>`<button class="keep" aria-label="Defterime kaydet" aria-pressed="${checked(id)}" data-keep="${id}">${checked(id)?'★':'☆'}</button>`
 const meter=(n,d)=>`<div class="track"><i style="width:${Math.min(100,100*n/d)}%"></i></div>`
 const btn=(act,label,cl='')=>`<button class="${cl}" data-act="${act}">${label}</button>`
 const levelPicker=()=>`<select aria-label="Çalışma seviyesi" id="studyBand">${bands.map((b,i)=>`<option value="${b}" ${b===db.band?'selected':''}>${b.replace('-','–')} · ${['Temel','Orta','İleri'][i]}</option>`).join('')}</select>`
 let page='home',busy=false,filter=false,search='',q,recording,recURL,version=0
 const days=()=>Object.keys(db.days).map(Number)
 function streak(){
   let day=today()-(done()?0:1),n=0
   while(db.days[day]?.n){n++;day--}
   return n
 }
 function mount(html){
   root.innerHTML=html
   window.scrollTo(0,0)
 }
 function home(){
   const n=done(),pending=mistakes().length
   return `<div class="sectionHead"><h1>Bugün ne çalışalım<span>?</span></h1>${levelPicker()}</div>
   <div class="dash">
     <article class="hero"><div class="heroText"><small>GÜNLÜK DERS</small>
     <h2>${n>=db.goal?'Hedef tamam!':db.draft?'Kaldığın yerden devam et':'Bir adım daha ileri'}</h2>
     <div class="goalText">${n} / ${db.goal} soru <span>·</span> ${streak()} günlük seri</div>
     ${meter(n,db.goal)}
     ${btn('daily',db.draft?'Derse devam et →':n>=db.goal?'Ek pratik yap →':'Derse başla →','sun')}</div>
     <img src="./cover.svg" alt=""></article>
     <article class="classroom"><div class="classTitle">${art(1)}<h2>Arkadaşlarınla oyna</h2></div>
     <p>15 oyun · QR veya oda koduyla katıl</p>
     ${btn('room','Odaya katıl →','go')}<button id="createRoom">Yeni oda kur</button></article>
   </div>
   <button data-act="conversation" class="chatLink">${art(12)}<span><b>Günlük konuşma</b>${scenes.length} durum · ${scenes.length*10} örnek yanıt · Rol yap</span><strong>→</strong></button>
   ${Practice.links}
   ${review().length?`<div class="reminder">Sınıftan kaydettiklerin · ${review().length} ${btn('class','Şimdi çalış →')}</div>`:''}
   ${db.draft?`<div class="reminder">${title(db.draft.kind)} · ${db.draft.index+1}/${db.draft.queue.length} ${btn('resume','Devam et →')}</div>`:''}
   <div class="sectionHead mid"><h2>Pratik alanı</h2>${btn('retry','↻ Yanlışlarım · '+pending,'retry')}</div>
   <div class="practice">${Object.entries(modes).map(([k,[name,sub,i,c]])=>`<button data-act="${k}" style="--tile:${c}">${art(i)}<span><b>${name}</b>${sub}</span></button>`).join('')}</div>
   <div class="tipline">${btn('stats','Günlük hedefi ayarla')}<p>${storageOK?'İlerlemen bu tarayıcıda saklanır.':'Kalıcı kayıt kapalı. Veriler sekme kapanınca silinir.'}</p></div>`
 }
 function notebook(){
   return `<div class="sectionHead"><h1>Kelime defterim</h1>${levelPicker()}</div>
   <div class="tools"><input id="lookup" aria-label="Kelime ara" placeholder="İngilizce veya Türkçe ara"><button data-act="filter" aria-pressed="${filter}">★ Kaydettiklerim</button>${btn('stars','Kayıtlılarla çalış','go')}</div><p id="matches"></p><div id="entries"></div>`
 }
 function entries(){
   const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
   const found=ids('word').filter(id=>(!filter||checked(id))&&norm(get(id).row.slice(0,2).join(' ')).includes(norm(search)))
   $('matches').textContent=found.length+' kelime · '+db.band
   $('entries').innerHTML=found.map(id=>{
     const {row:[w,tr,,def,en]}=get(id)
     return `<article class="paper"><div class="sectionHead"><h3 lang="en">${esc(w)}</h3>${star(id)}</div><b>${esc(tr)}</b><p lang="en">${esc(def)}</p><blockquote lang="en">${esc(en)}</blockquote>
     <div class="rowBtn"><button data-say="${id}">▶ Kelime</button><button data-example="${id}">▶ Örnek</button></div></article>`
   }).join('')||'<p>Sonuç yok. Aramayı değiştir veya kelimelerin yanındaki yıldızla defterine ekle.</p>'
 }
 function stats(){
   const totals=days().reduce((a,d)=>[a[0]+db.days[d].n,a[1]+db.days[d].ok],[0,0])
   const week=Array.from({length:7},(_,i)=>today()-6+i)
   const max=Math.max(db.goal,...week.map(d=>db.days[d]?.n||0))
   return `<div class="sectionHead"><h1>İlerlemem</h1>${levelPicker()}</div>
   <div class="dash"><article class="paper"><h2>Son 7 gün</h2><p>Tüm seviyelerde yanıtladığın sorular</p>
   <div class="week">${week.map(d=>{const n=db.days[d]?.n||0;return `<div><b>${n}</b><i style="height:${Math.max(3,105*n/max)}px"></i>${new Date(d*86400000).toLocaleDateString('tr-TR',{weekday:'short',timeZone:'UTC'})}</div>`}).join('')}</div>
   <div class="totals"><span><b>${streak()}</b>gün seri</span><span><b>${totals[0]}</b>cevap</span><span><b>${totals[0]?'%'+Math.round(100*totals[1]/totals[0]):'—'}</b>doğruluk</span></div></article>
   <article class="paper"><h2>Günlük hedef</h2><p>Bugün ${done()} soru çözdün.</p>
   <div class="rowBtn">${[5,10,15].map(n=>`<button data-goal="${n}" aria-pressed="${n===db.goal}">${n} soru</button>`).join('')}</div>
   <hr><h3>${db.band} · ${mistakes().length} yanlış</h3><p>Doğru yanıtladığında bu listeden çıkar. Zamanı geldiğinde yeniden sorulur.</p>${btn('retry','Yanlışları çalış','go')}</article></div>
   <h2 class="mid">Beceri dağılımı · ${db.band}</h2><div class="skills">${Object.entries(modes).filter(([k])=>k!=='voice').map(([k,[name]])=>{
     const rows=ids(k).map(id=>db.memory[id]).filter(Boolean)
     const n=rows.reduce((a,r)=>a+r.n,0),ok=rows.reduce((a,r)=>a+r.ok,0)
     return `<button data-act="${k}">${name} · ${n?ok+' / '+n+' doğru':'Başla →'}${meter(ok,n||1)}</button>`
   }).join('')}</div><p>Telaffuz tahminleri soru doğruluğuna dahil edilmez. Kayıtlar bu tarayıcıya özeldir.</p>`
 }
 function voiceTools(){
   return `       <hr><div id="drill" hidden></div>
       <div id="feedback" aria-live="polite"></div>
       <div class="rowBtn">${btn('record','● Söyle ve puanla')}</div>
       <div id="recording" role="status"></div>
       <p class="fine">Kaydı bitirince durdur. En fazla 20 saniye kaydedilir. Sesin bu cihazda incelenir ve sorudan çıkınca silinir.</p>
       <label class="fine"><input id="autoScore" type="checkbox" checked> Otomatik puanlama</label>
       <p class="fine">İlk analiz için yaklaşık 136 MB indirilir. Wi-Fi önerilir.</p>
`
 }
 const lab=Practice.create({mount,voiceTools,setTarget:value=>{q=value},stopAll})
 const conversation=createConversation({mount,stopAll,setTarget:value=>{q=value},voiceTools})
 function pageTo(next){
   lab.close();stopAll();page=next
   const room=next==='room'
   document.body.classList.toggle('inRoom',room)
   app.hidden=!room;root.hidden=room
   document.querySelectorAll('#learnnav button').forEach(b=>b.setAttribute('aria-current',b.dataset.act===page?'page':'false'))
   if(room){root.replaceChildren();window.scrollTo(0,0);return}
   if(next==='ai'||next==='mentor')return lab.open(next,db.band)
   if(next==='conversation')return conversation.home()
   if(next==='quiz')return question()
   mount(next==='book'?notebook():next==='stats'?stats():home())
   if(next==='book'){$('lookup').value=search;entries()}
 }
 function queue(kind){
   const now=today()
   const priority=id=>{
     const m=db.memory[id]
     return !m?2:m.wrong?0:m.next<=now?1:3
   }
   const rank=list=>mix(list).sort((a,b)=>priority(a)-priority(b)||(db.memory[a]?.next||0)-(db.memory[b]?.next||0))
   if(kind==='class')return review().slice(0,15)
   if(kind==='retry')return rank(mistakes()).slice(0,15)
   if(kind==='stars')return rank(ids('word').filter(checked)).slice(0,10)
   if(kind!=='daily')return rank(ids(kind)).slice(0,5)
   const kinds=['word','grammar','listen','order','read','talk','write']
   const pool=kinds.flatMap(k=>ids(k)), n=Math.min(5,Math.max(1,done()>=db.goal?5:db.goal-done()))
   const list=rank(pool.filter(id=>priority(id)<2)).slice(0,Math.min(n,2))
   const offset=days().reduce((a,d)=>a+db.days[d].n,0)
   for(let j=0;list.length<n;j++){
     const choices=rank(ids(kinds[(offset+j)%kinds.length]).filter(id=>!list.includes(id)))
     if(choices.length)list.push(choices[0])
   }
   return list
 }
 function begin(kind){
   if(kind==='resume'||(kind==='daily'&&db.draft))return pageTo('quiz')
   const list=queue(kind)
   if(!list.length)return flash(kind==='stars'?'Bu seviyede önce bir kelimeyi yıldızla.':'Bu seviyede bekleyen yanlışın yok.')
   if(db.draft&&!confirm('Önceki dersteki cevapların kayıtlı. Kalan soruları bırakıp bu çalışmaya geçelim mi?'))return
   db.draft={kind,queue:list,index:0,correct:0,missed:[]}
   save();pageTo('quiz')
 }
 const listenBtns=()=>btn('say','▶ Dinle')+btn('slow','▶ Yavaş')
 function exercise(id){
   const {k,band,row:r,ref}=get(id)
   const item={id,k,ref,ask:'',body:'',choices:[],speak:'',note:'',answer:'',example:'',picked:[]}
   if(base(k)==='word'){
     const [w,tr,,def,en]=r
     Object.assign(item,{speak:en,example:en,note:w+' · '+tr+' — '+def,answer:w})
     if(k==='word'){
       item.ask='Bu kelimenin anlamı hangisi?'
       item.body=`<h2 lang="en">${esc(w)}</h2>${btn('wordAudio','▶ Kelimeyi dinle')}`
       item.answer=tr
       item.choices=[tr,...mix(lessons[band].word.filter(x=>x[0]!==w)).slice(0,3).map(x=>x[1])]
     }
     if(k==='write'){
       item.ask='İngilizcesini yaz.'
       item.body=`<h2>${esc(tr)}</h2><p lang="en">${esc(en.replace(new RegExp(w,'ig'),'_____'))}</p><form id="typing"><input required autocapitalize="off" autocomplete="off" spellcheck="false" autocorrect="off" lang="en" aria-label="Cevabın" placeholder="Type here"><button class="go">Kontrol et</button></form>`
     }
     if(k==='order'){
       item.ask='Örnek cümleyi kur. Seçtiğin kelimeye dokunarak geri alabilirsin.'
       item.answer=en.replace(/[.?!]$/,'')
       item.tiles=mix(item.answer.split(' '))
       if(item.tiles.join(' ')===item.answer)item.tiles.push(item.tiles.shift())
       item.body='<div id="formed"></div><div id="tiles"></div>'+btn('check','Kontrol et','go')
     }
     if(k==='voice'){
       item.ask='Cümleyi dinle, sesli oku ve puanını gör.'
       item.scores=[]
       item.body=`<h2 lang="en">${esc(en)}</h2><p>${esc(w)} · ${esc(tr)}</p><div class="rowBtn">${listenBtns()}</div>
       ${voiceTools()}
       ${btn('next','Sonraki cümle →','go')}`
     }
   }else{
     const start=k==='read'?3:k==='listen'?2:1
     item.choices=r.slice(start,start+4);item.answer=r[start];item.note=r.at(-1)
     if(k==='listen'){
       item.ask='Dinle ve soruyu yanıtla.'
       item.speak=item.example=r[0]
       item.body=`<h2 lang="en">${esc(r[1])}</h2><div class="rowBtn">${listenBtns()}${btn('transcript','Metin')}</div><p id="textHelp" hidden lang="en">${esc(r[0])}</p>`
     }else if(k==='read'){
       item.ask=r[0];item.speak=r[1]
       item.body=`<blockquote lang="en">${esc(r[1])}</blockquote><h2 lang="en">${esc(r[2])}</h2>`
     }else{
       const [line,context]=r[0].split('\n').reverse()
       item.ask=context||(k==='talk'?'Nasıl yanıt verirsin?':'Boşluğu tamamla.')
       item.speak=item.example=k==='talk'?line+' '+r[1]:line.replace('___',r[1])
       item.body=`<h2 lang="en">${esc(line)}</h2>`
     }
   }
   item.choices=mix(item.choices)
   return item
 }
 function question(){
   const d=db.draft
   q=exercise(d.queue[d.index])
   const word=base(q.k)==='word'
   mount(`<section class="exercise paper"><div class="sectionHead">${btn('home','← Ara ver')}<b>${d.index+1} / ${d.queue.length}</b>${word?star(q.ref):''}</div>
    ${meter(d.index,d.queue.length)}<small>${get(q.id).band} · ${title(q.k)}</small>
    <h3>${esc(q.ask)}</h3><div id="task">${q.body}</div>
    <div class="answers">${q.choices.map((v,i)=>`<button data-choice="${i}">${esc(v)}</button>`).join('')}</div>
    <div id="result" aria-live="polite"></div></section>`)
   if(q.tiles)tiles()
   if(d.response!=null)feedback(d.response)
   if($('typing'))$('typing').onsubmit=e=>{e.preventDefault();answer(e.target.querySelector('input').value)}
 }
 function tiles(){
   $('formed').innerHTML=q.picked.map((i,j)=>`<button data-remove="${j}">${esc(q.tiles[i])}</button>`).join('')||'…'
   $('tiles').innerHTML=q.tiles.map((w,i)=>`<button data-place="${i}" ${q.picked.includes(i)?'disabled':''}>${esc(w)}</button>`).join('')
   document.querySelector('[data-act=check]').disabled=q.picked.length!==q.tiles.length
 }
 const same=(a,b)=>a.trim().replaceAll('İ','i').toLowerCase()===b.toLowerCase()
 function answer(value){
   const d=db.draft
   if(d.response!=null||!value.trim())return
   const ok=same(value,q.answer)
   d.response=value
   const m=db.memory[q.id]??={n:0,ok:0,run:0}
   const day=db.days[today()]??={n:0,ok:0}
   m.n++;day.n++
   if(ok){m.ok++;day.ok++;d.correct++;m.run++}else{m.run=0;d.missed.push(q.id)}
   if(ok)db.review=db.review.filter(id=>id!==q.id)
   m.next=today()+[0,1,3,7,14,30][Math.min(m.run,5)];m.wrong=!ok
   save();feedback(value);tone(ok?[523,659,784]:[294,247])
 }
 function feedback(value){
   const ok=same(value,q.answer)
   if(q.k==='write')$('typing').remove()
   if(q.tiles)$('task').innerHTML=''
   document.querySelectorAll('.answers button').forEach((b,i)=>{
     b.disabled=true
     if(q.choices[i]===q.answer)b.classList.add('correct')
     else if(q.choices[i]===value)b.classList.add('incorrect')
   })
   $('result').innerHTML=`<div class="why ${ok?'correct':'incorrect'}"><b>${ok?'Doğru!':q.k==='order'?'Örnek sıra':'Doğru yanıt'} · ${esc(q.answer)}</b>
   ${ok?'':`<p>Yanıtın · ${esc(value)}</p>`}<p>${esc(q.note)}</p>
   ${q.example?`<blockquote lang="en">${esc(q.example)}</blockquote>`:''}
   <div class="rowBtn">${listenBtns()}</div></div>${btn('next',db.draft.index+1===db.draft.queue.length?'Sonucu gör →':'Devam et →','go')}`
   $('result').scrollIntoView({block:'nearest'})
 }
 function nextQuestion(){
   stopAll()
   const d=db.draft
   delete d.response
   if(++d.index<d.queue.length){save();return question()}
   db.draft=null;save()
   mount(`<section class="paper exercise finish">${art(0)}<small>${title(d.kind)}</small><h2>${d.kind==='voice'?d.index+' cümle çalıştın':d.correct+' / '+d.index+' doğru'}</h2>
     <p>${d.missed.length?'Takıldığın soruları tekrar listene ekledim.':'Çalışmayı tamamladın!'}</p>
     ${d.missed.map(id=>{const a=exercise(id);return `<blockquote><b>${esc(a.answer)}</b> · ${esc(a.note)}</blockquote>`}).join('')}
     <div class="rowBtn">${d.missed.length?btn('retry','Yanlışları çalış','go'):btn('daily','Yeni ders','go')}${btn('home','Ana sayfa')}</div></section>`)
 }
 function stopAll(keepModel=false){
   version++;stopVoice()
   $('recording')?.querySelector('audio')?.pause()
   if(!keepModel)Coach.cancel()
   if(recording){if(recording.state!=='inactive')recording.stop();recording.stream.getTracks().forEach(t=>t.stop());recording=null}
   if(recURL)URL.revokeObjectURL(recURL)
   recURL=null
 }
 async function record(b){
   if(recording?.state==='recording'){recording.stop();return}
   stopAll(true)
   const nonce=version
   const score=$('autoScore').checked,target=q.drill||q
   const block=value=>{
     for(const el of root.querySelectorAll('#task button:not([data-act="record"]),#autoScore'))el.disabled=value
     b.classList.toggle('live',value)
   }
   let stream
   try{
     b.disabled=true
     if(!window.MediaRecorder)throw Error()
     stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
     if(nonce!==version){stream.getTracks().forEach(t=>t.stop());return}
     const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t))
     const r=recording=new MediaRecorder(stream,mime?{mimeType:mime}:{}),parts=[]
     r.ondataavailable=e=>parts.push(e.data)
     r.onstop=()=>{
       stream.getTracks().forEach(t=>t.stop())
       if(version!==nonce)return
       block(false)
       const blob=new Blob(parts,{type:r.mimeType||parts[0]?.type})
       if(!blob.size){$('recording').textContent='Ses alınamadı. Tekrar dene.';b.textContent='● Tekrar dene';return}
       recURL=URL.createObjectURL(blob)
       $('recording').innerHTML='<audio controls></audio>'
       $('recording').firstChild.src=recURL
       b.textContent='● Tekrar dene'
       if(!score)return
       b.disabled=true
       Coach.analyze(blob,target.speak,({result,error})=>{
         if(version!==nonce)return
         b.disabled=false
         if(error){$('feedback').textContent=error;return}
         Coach.render(target,result)
       })
     }
     $('recording').textContent='Sesin kaydediliyor…'
     $('feedback').textContent=''
     b.textContent='■ Durdur';r.start();block(true)
     setTimeout(()=>{if(r.state==='recording')r.stop()},20000)
   }catch{stream?.getTracks().forEach(t=>t.stop());flash('Mikrofon açılamadı. Dinleyip sesli tekrar edebilirsin.')}
   finally{b.disabled=false}
 }
 function handle(e){
   const b=e.target.closest('button')
   if(!b||b.disabled||busy)return
   if(b.dataset.chat)return conversation.click(b)
   const {act,keep,say,example,choice,goal,place,remove}=b.dataset
   if(keep){
     db.stars=checked(keep)?db.stars.filter(id=>id!==keep):[...db.stars,keep]
     save();b.outerHTML=star(keep);if(filter&&page==='book')entries()
   }
   if(say||example)speakEnglish(get(say||example).row[say?0:4])
   if(goal){db.goal=+goal;save();pageTo('stats')}
   if(choice!=null)answer(q.choices[+choice])
   if(place!=null){q.picked.push(+place);tiles()}
   if(remove!=null){q.picked.splice(+remove,1);tiles()}
   if(b.dataset.hear!=null||b.dataset.slower!=null){
     $('recording')?.querySelector('audio')?.pause()
     speakEnglish((q.drill||q).words[b.dataset.hear??b.dataset.slower].word,b.dataset.slower!=null)
     return
   }
   if(b.dataset.drill!=null||act==='sentence'){
     stopAll(true)
     const w=b.dataset.drill!=null?q.words[b.dataset.drill].word:''
     q.drill=w?{speak:w,scores:[]}:null
     $('drill').hidden=!w
     $('drill').innerHTML=w?`<b lang="en">${esc(w)}</b>${btn('target','▶ Dinle')} ${btn('sentence','Cümleye dön')}`:''
     $('feedback').textContent='';$('recording').textContent=''
     root.querySelector('[data-act=record]').textContent=w?'● Kelimeyi söyle':'● Cümleyi tekrar dene'
     if(w)speakEnglish(w,true)
     return
   }
   if(!act)return
   if(['home','book','stats','room','conversation','ai','mentor'].includes(act))return pageTo(act)
   if(act==='filter'){filter=!filter;pageTo('book')}
   else if(act==='transcript')$('textHelp').hidden=!$('textHelp').hidden
   else if(act==='wordAudio')speakEnglish(get(q.ref).row[0])
   else if(['say','slow','target'].includes(act)){
     $('recording')?.querySelector('audio')?.pause()
     speakEnglish(act==='target'?q.drill.speak:q.speak,act==='slow')
   }
   else if(act==='record')record(b)
   else if(act==='check')answer(q.picked.map(i=>q.tiles[i]).join(' '))
   else if(act==='next')nextQuestion()
   else begin(act)
 }
 function init(invite){
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden&&recording?.state==='recording')recording.stop()
   })
   root.addEventListener('click',handle)
   root.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')stopVoice()},true)
   $('learnnav').onclick=handle
   root.oninput=e=>{if(e.target.id==='lookup'){search=e.target.value;entries()}}
   root.onchange=e=>{
     if(e.target.id==='autoScore')root.querySelector('[data-act=record]').textContent=e.target.checked?'● Söyle ve puanla':'● Sesimi kaydet'
     if(e.target.id==='studyBand'){
       if(db.draft&&!confirm('Seviye değişince yarım ders kapanır. Cevapların korunur.')){e.target.value=db.band;return}
       db.draft=null;db.band=e.target.value;save();pageTo(page)
     }
   }
   pageTo(invite?'room':'home')
 }
 return {init,classButton,classSave,room:()=>pageTo('room'),lock:value=>{busy=value;$('learnnav').hidden=value}}
})()
