const modes = {
 mix:['Remix','Tüm oyunlar bir arada','#bdabff','M49 12 Q54 4 60 13 L71 32 94 36 Q104 37 98 46 L81 64 85 87 Q86 97 76 92 L55 81 33 92 Q23 97 25 85 L29 64 12 47 Q5 38 16 36 L39 32Z'],
 clue:['Secret Word','Yasaklı sözleri kullanmadan anlat','#ff9dba','M10 45 Q10 11 55 11 Q101 11 101 46 Q101 79 58 79 L32 94 35 77 Q10 71 10 45Z'],
 meaning:['Word Hunt','Tanıma uygun kelimeyi bul','#99e5ba','M23 56 L10 43 Q3 33 16 32 L30 31 27 13 Q27 3 38 11 L54 24 68 8 Q79 -1 80 14 L79 29 96 27 Q108 26 101 39 L88 56 Q98 91 56 93 Q14 93 23 56Z'],
 spell:['Letter Rush','Harfleri sıraya diz','#ffce65','M27 21 Q54 -3 79 21 L99 64 Q108 92 80 92 Q64 92 62 77 L47 77 Q42 96 23 91 Q3 85 12 64Z'],
 grammar:['Grammar Pop','Boşluğu doğru tamamla','#94d7ff','M14 63 Q-2 39 23 32 Q21 5 47 15 Q65 -5 79 20 Q108 15 96 45 Q117 70 89 77 Q86 103 59 88 Q35 106 25 82 Q2 84 14 63Z'],
 order:['Sentence Lab','Kelimelerden cümle kur','#ffab83','M13 35 A12 12 0 0 1 25 23 H86 Q98 23 98 35 V76 Q98 88 86 88 H25 Q13 88 13 76Z'],
 listen:['Sound Check','Dinle ve soruyu cevapla','#a6eae7','M12 46 Q12 9 55 9 Q98 9 98 46 V75 Q98 91 81 91 H29 Q12 91 12 75Z'],
 dictate:['Echo Type','Duyduğun kelimeyi yaz','#ffbcda','M17 52 8 24 36 26 Q55 2 74 26 L102 24 93 52 Q99 91 55 93 Q11 91 17 52Z'],
 emoji:['Emoji Quest','Emojiden kelimeyi bul','#fbea76','M11 52 A44 44 0 1 1 99 52 A44 44 0 1 1 11 52Z'],
 flip:['Opposite Dash','Zıt anlamı yakala','#c4ec85','M8 52 32 17 32 26 79 26 79 17 104 52 79 87 79 78 32 78 32 87Z'],
 memory:['Flash Five','Beş kelimeyi aklında tut','#a2ccff','M14 35 Q14 10 39 16 Q55 0 72 16 Q98 9 98 36 Q111 50 97 65 Q99 92 75 87 Q57 102 38 87 Q10 92 14 64 Q1 50 14 35Z'],
 mystery:['Clue Drop','Az ipucuyla daha çok puan','#cfb5fc','M12 88 V50 Q12 9 55 9 Q98 9 98 50 V88 L84 80 70 91 55 80 40 91 26 80Z'],
 dialogue:['Talk Back','Sohbeti doğal bir yanıtla sürdür','#ffb983','M10 37 Q10 16 31 16 H80 Q101 16 101 37 V60 Q101 81 80 81 L86 96 58 81 H31 Q10 81 10 60Z'],
 truth:['Fact Flash','Tanım doğru mu, yanlış mı?','#85e8c6','M15 18 Q55 30 95 18 L96 52 Q95 81 55 96 Q15 81 14 52Z'],
 chain:['Word Chain','Son harfle kelime türet','#9decd5','M12 48 Q12 20 32 20 L41 20 Q55 1 69 20 H79 Q99 20 99 48 V68 Q99 90 77 90 H34 Q12 90 12 68Z']
}
const levels={
 'A1-A2':['Temel','Günlük kelimeler ve kısa cümleler','Can I borrow your umbrella?','#b8efcf'],
 'B1-B2':['Orta','Bağlam, koşullar ve doğal diyaloglar','We stayed late to meet the deadline.','#ffdb93'],
 'C1-C2':['İleri','Soyut kavramlar, deyimler ve çıkarımlar','The figures failed to withstand independent scrutiny.','#cdbdff']
}
function levelSelector(){
 return `<fieldset class="levels"><legend>Sınıf seviyesi</legend>
 <div>${Object.entries(levels).map(([id,[label,,,color]],i)=>`<button data-level="${id}" aria-pressed="${id===state.level}" style="--band:${color}"><span aria-hidden="true">${'▮'.repeat(i+1)}</span><b>${id.replace('-','–')}</b> ${label}</button>`).join('')}</div>
 <p id="levelDetail"></p></fieldset>`
}
function badge(){
 return `<span class="band" style="--band:${levels[state.level][3]}">${state.level.replace('-','–')}</span>`
}
const ids=Object.keys(modes), $=id=>document.getElementById(id)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function art(i){
 const [, ,color,path]=modes[ids[i]]
 return `<svg viewBox="0 0 112 104" aria-hidden="true" class="art"><g stroke="#191829" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none" transform="rotate(${i%2?8:-8} 55 53)">
 ${i===5?'<path d="M55 25V10"/><circle cx="55" cy="9" r="6" fill="#fff"/>':''}
 <path d="${path}" fill="${color}"/><g fill="white"><ellipse cx="44" cy="45" rx="11" ry="15"/><ellipse cx="66" cy="45" rx="11" ry="15"/></g>
 <g fill="#191829" stroke="none"><ellipse cx="47" cy="47" rx="5" ry="8"/><ellipse cx="69" cy="47" rx="5" ry="8"/></g>
 <path d="M49 65 Q55 ${i%2?70:74} 62 64"/><path stroke="#fff" d="M28 59h5m44 0h5"/></g></svg>`
}
let state, signature='', choice='mix', rounds=10, picked=[], audio, deadline, timer, seq=0, latest=0, pending=false
function tone(notes=[500,750]){
 if(!audio)return
 if(audio.state!=='running')audio.resume().catch(()=>{})
 notes.forEach((freq,i)=>{
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11
 o.connect(g).connect(audio.destination);o.frequency.value=freq;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.start(t);o.stop(t+.26)
 })
}
$('sound').onclick=()=>{
 if(audio){audio.close();audio=null}else{try{audio=new (window.AudioContext||window.webkitAudioContext)();tone()}catch{audio=null;flash('Ses efekti açılamadı.')}}
 $('sound').textContent=audio?'Efekt açık':'Efekt kapalı'
}
function flash(msg){
 $('toast').textContent=msg; clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2600)
}
async function request(op='state',fields={}){
 if(pending)return
 const id=++seq
 pending=op!=='state'
 try{
 const s=await network.call({turn:state?.turn,op,...fields})
 if(id<latest || (pending && op==='state'))return
 latest=id
 if(s.error){if($('chainError'))$('chainError').textContent=s.error;else flash(s.error);tone([220]);return}

 state=s
 deadline=performance.now()+s.left*1000
 $('status').textContent=s.host?'Oda '+network.code:s.people.find(p=>p.me)?.name||'Canlı oyun'
 const sig=[s.turn,s.phase,s.key,s.host,s.done,s.kind,!!s.preview].join('/')
 if(sig!==signature){
   stopVoice();signature=sig;picked=[];render();window.scrollTo(0,0)
   if(s.phase==='reveal')tone(s.points||!s.key?[523,659,784,1047]:[320,260])
   else if(s.phase==='play'||(s.phase==='chain'&&s.mine))tone()
   else if(s.phase==='final')tone([392,523,659,784,1047,1319])
 }
 update()
 }catch(e){$('status').textContent='Yeniden bağlanıyor…';if(op!=='state')flash('Oda bağlantısını kontrol et.')}
 finally{if(op!=='state')pending=false}
}
function joinInfo(){
 return `<aside class="box join"><h2>Odaya katıl</h2><p>QR kodu okut veya bilgileri gir.</p>
 <img alt="Katılım QR kodu" src="${network.qr}">
 <div class="credentials">Oda numarası<b>${network.code}</b>Parola<b>${network.pass}</b></div>
 <button id="copyInvite">Davet bağlantısını kopyala</button><p>Oda açıkken bu sekmeyi kapatma.</p>
 <hr><h3 id="online"></h3><div id="roster"></div></aside>`
}
function lobby(){
 return `<section><small>ENGLISH GAME ROOM</small><h1>Ne oynuyoruz<span>?</span></h1>
 <div class="hostMode"><button id="asPlayer" aria-pressed="${!!state.key}">Ben de oynuyorum</button><button id="asManager" aria-pressed="${!state.key}">Sadece yönet</button></div>
 ${levelSelector()}
 <div class="cards">${['mix','chain',...ids.slice(10,-1),...ids.slice(1,10)].map(k=>`<button data-mode="${k}" style="--c:${modes[k][2]}">${art(ids.indexOf(k))}<div><strong>${modes[k][0]}</strong>${modes[k][1]}</div></button>`).join('')}</div>
 <div id="chainSettings" hidden><b>Kelime Zinciri</b><div class="settingsRow">
 <label>Kişi başı ipucu<input id="hintLimit" type="number" min="0" max="99" required value="2"></label>
 <label>Sıra süresi (sn)<input id="seconds" type="number" min="5" max="300" required value="30"></label></div>
 <p>İpucunu yalnızca sırası gelen kişi görür. Her yeni kelime 100 puan. Süre dolunca harf değişmeden sıra geçer. Oyun bitene kadar herkes sırayla oynar.</p></div>
 <div class="controls"><b id="roundLabel">Tur</b>${[5,10,15].map(n=>`<button data-rounds="${n}">${n}</button>`).join('')}<button class="go" id="start">Oyunu başlat →</button></div><p id="hint"></p></section>${joinInfo()}`
}
function ranks(){
 return '<aside class="box"><h2>Skor tablosu</h2><div id="ranks"></div></aside>'
}
function play(s){
 const tip={memory:'Az önce gördüğün beş kelimeden birinin Türkçe anlamını seç.',mystery:'İngilizce kelimeyi yaz. Her 10 saniyede bir ipucu açılır. Tek tahmin hakkın var.',dialogue:'What would you say next?',truth:'İngilizce tanım bu kelimeye ait mi?',listen:'Kaydı dinle ve doğru seçeneği bul.',dictate:'İngilizce kelimeyi dinle ve yaz. Tek cevap hakkın var.',emoji:'What do the emojis mean?',flip:'Choose the opposite.',clue:'Anlatıcıyı dinle, İngilizce kelimeyi yaz. İlk doğru cevap kazanır!',spell:'Harflere dokunarak İngilizcesini yaz.',meaning:'Which word matches this definition?',grammar:'Choose the missing word.',order:'Örnek cümleyi yeniden kur. Büyük harfle başla.'}[s.kind]
 let content=''
 if(s.secret)return `<small>SADECE SEN GÖRÜYORSUN</small><h2>${esc(s.secret)}</h2><p>İngilizce anlat. Hedefi ve şu kelimeleri söyleme!</p><div class="banned">${esc(s.banned.join(' · '))}</div>`
 if(s.done)return '<h2>Cevabın alındı ✓</h2><p>Sınıfı bekliyoruz…</p>'
 if(s.preview)return `<small>7 SANİYE · HAFIZANA AL</small><div class="flashWords" lang="en">${s.preview.map(w=>`<b>${esc(w)}</b>`).join('')}</div><p>Kelimeler kaybolunca Türkçe karşılığı bul.</p>`
 if(s.kind==='mystery'||s.kind==='dictate'){
   content=!s.key?'':'<form id="dictate"><input required autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Type here" maxlength="40"><button class="go">Gönder →</button></form>'
 }else if(s.kind==='clue'){
   content=!s.key?'<p>Anlatıcı hedef kelimeyi ve yasaklı üç kelimeyi kullanamaz. Kural ihlalinde turu bitir.</p>':'<form id="guess"><input required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Your guess" maxlength="40"><button class="go">Tahmin et →</button></form>'
 }else if(['order','spell'].includes(s.kind)&&s.key){
   content='<div id="built"></div><div id="pool"></div><button id="undo">↶ Geri al</button> <button class="go" id="submit">Gönder →</button>'
 }else{
   content=`<div class="${['order','spell'].includes(s.kind)?'pool':'options'}">${s.options.map((v,i)=>`<button data-option="${i}" ${!s.key?'disabled':''}>${esc(v)}</button>`).join('')}</div>`
 }
 const [line,intent]=s.prompt.split('\n').reverse()
 return `<p>${esc(intent||tip)}</p><h2 lang="en">${esc(line)}${s.kind==='clue'?' anlatıyor':''}</h2>${s.kind==='mystery'?'<div id="hints"></div>':''}${s.kind==='listen'?controls('sentence'):s.kind==='dictate'?controls('word'):''}${content}`
}
function chainHistory(s){
 return `<details class="history" ${s.phase==='final'?'open':''}><summary>Kelime geçmişi · ${s.history.length}</summary><ol reversed>${[...s.history].reverse().map(item=>`<li><b lang="en">${esc(item.word)}</b> · ${esc(item.name)}</li>`).join('')}</ol>${s.host?'<button id="saveWords">Kelimeleri indir</button>':''}</details>`
}
function chainBoard(s){
 const prev=s.history.at(-1)
 const title=s.mine?'Sıra sende!':esc(s.activeName)+' oynuyor'
 return `<section class="box stage chain" style="--c:${modes.chain[2]}">
 <div class="bar"><b>Word Chain</b>${badge()}<strong id="clock"></strong></div>
 <progress id="sand" max="${s.duration}" value="${s.left}"></progress>
 ${s.message?`<p>${esc(s.message)}</p>`:''}
 <small>${prev?esc(prev.name)+' yazdı':'Başlangıç harfi'}</small>
 <div class="linkWord">${prev?`<span>${esc(prev.word.slice(0,-1))}<mark>${esc(prev.word.slice(-1))}</mark></span> →`:''} <b>${s.letter.toUpperCase()}</b></div>
 <h2>${title}</h2>
 <p>${s.letter.toUpperCase()} ile başlayan yeni bir İngilizce kelime ${s.mine?'yaz.':'bekleniyor.'}</p>
 ${s.mine?`<form id="chainForm"><input aria-label="İngilizce kelime" placeholder="${s.letter.toUpperCase()}…" lang="en" autocapitalize="none" spellcheck="false" autocomplete="off" autocorrect="off" maxlength="60" required>
 <div id="chainError" role="alert"></div><button class="go">Gönder →</button></form>
 <button id="getHint"></button><div id="suggestion" aria-live="polite"></div>`:s.participant?`<small>Kalan ipucun · ${s.hintsLeft}</small>`:s.host?'':'<p>Bu oyunu izliyorsun. Sonraki oyunda katılabilirsin.</p>'}
 ${s.host?'<footer><button id="skip">Sırayı geç</button><button class="go" id="finish">Oyunu bitir</button></footer>':''}
 ${chainHistory(s)}</section>${ranks()}`
}
function render(){
 const s=state
 $('app').className=''
 if(!s.host&&!s.key){
 $('app').innerHTML=`<section class="box solo">${art(0)}<h1>Oyuna katıl!</h1><p>İngilizceni konuştur, sınıfta zirveye çık.</p><form id="join"><input placeholder="Takma adın" maxlength="18" required autocomplete="off"><button class="go">Katıl →</button></form></section>`
 }else if(s.phase==='lobby'){
 $('app').innerHTML=s.host?lobby():`<section class="box solo">${art(s.people.find(p=>p.me).avatar)}<h1>Hazırsın!</h1><div id="playerLevel">${badge()}</div><p>Oyun başlayınca ilk soru burada görünecek.</p><h3 id="online"></h3><div id="roster"></div></section>`
 }else if(s.phase==='chain'){
 $('app').innerHTML=chainBoard(s)
 }else if(s.phase==='final'){
 $('app').innerHTML=`<section class="box solo final">${art(s.people[0].avatar)}<small>GAME OVER</small>${badge()}<h1>${esc(s.people.filter(p=>p.score===s.people[0].score).map(p=>p.name).join(', '))} 🏆</h1><h2>${s.people[0].score} puan</h2>${s.kind==='chain'?chainHistory(s):''}<div id="ranks"></div>${s.host?'<button class="go" id="reset">Tekrar oyna →</button>':''}</section>`
 }else{
 const reveal=s.phase==='reveal',m=modes[s.kind]
 $('app').innerHTML=`<section class="box stage ${s.kind}" style="--c:${m[2]}"><div class="bar"><b>${m[0]}</b> ${badge()} ${s.number} / ${s.total}<strong id="clock"></strong></div>
 ${reveal?`<small>${s.host?s.correct+' KİŞİ PUAN ALDI'+(s.key?' · SEN +'+s.points:''):s.points?'HARİKA! +'+s.points:s.kind==='order'?'ÖRNEK CÜMLE':'DOĞRU CEVAP'}</small><h2 lang="en">${esc(s.answer)}</h2>${s.recap?`<div class="recap" lang="en">${s.recap.map(w=>w===s.word?`<mark>${esc(w)}</mark>`:esc(w)).join(' · ')}</div>`:''}${s.hints?`<div class="recap" lang="en">${esc(s.hints[1])}</div>`:''}<p>${esc(s.note)}</p>${s.word?controls('word'):''}${s.sentence?`<p class="example" lang="en">${esc(s.sentence)}</p>${controls('sentence')}`:''}${Study.classButton(s)}`:play(s)}
 ${s.host?`<footer><span id="count"></span><button class="go" id="${reveal?'next':'show'}">${reveal?s.number===s.total?'Sonuçlar':'Sonraki tur →':'Turu bitir'}</button></footer><button id="reset">Lobiye dön</button>`:''}</section>${s.host||reveal?ranks():''}`
 build()
 }
}
function build(){
 if(!$('built'))return
 const s=state
 $('built').textContent=picked.map(i=>s.options[i]).join(s.kind==='spell'?'':' ')||'…'
 $('pool').innerHTML=s.options.map((v,i)=>`<button data-tile="${i}" ${picked.includes(i)?'disabled':''}>${esc(v)}</button>`).join('')
 $('submit').disabled=picked.length!==s.options.length
}
function update(){
 const s=state
 if($('online')){
 $('online').textContent=s.online+' oyuncu hazır'
 $('roster').innerHTML=s.people.map(p=>`<span>${art(p.avatar)}${esc(p.name)}</span>`).join('')||'<p>İlk oyuncu bekleniyor…</p>'
 }
 if($('playerLevel'))$('playerLevel').innerHTML=badge()+' '+levels[s.level][0]
 if($('start')){
 const detail=$('levelDetail')
 if(detail.dataset.level!==s.level){
   detail.dataset.level=s.level
   const [,description,example]=levels[s.level]
   detail.innerHTML=`${description}<em lang="en">“${example}”</em>`
   document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.level===s.level))
 }
 document.querySelectorAll('[data-mode],[data-rounds]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===choice||+b.dataset.rounds===rounds))
 const chain=choice==='chain'
 $('chainSettings').hidden=!chain
 $('roundLabel').hidden=chain
 document.querySelectorAll('[data-rounds]').forEach(b=>b.hidden=chain)
 const need=choice==='clue'||chain?2:1
 $('start').disabled=s.online<need
 $('hint').textContent=s.online<need?'Başlamak için en az '+need+' oyuncu gerekli.':chain?'Kelime geçmişini sonuç ekranında indirebilirsin. Bitirmek için “Oyunu bitir” düğmesini kullan.':choice==='mystery'?'Tek tahmin hakkı. İlk ipucunda 150, ikincide 125, son ipucunda 100 puan.':choice==='clue'?'İngilizce anlat. Hedefi ve üç yasaklı kelimeyi söyleme.':'Doğru cevap 100 puan, hız bonusu en fazla 50 puan.'
 }
 if($('hints')&&$('hints').dataset.count!==String(s.hints.length)){
   $('hints').dataset.count=s.hints.length
   $('hints').innerHTML='<small>'+ (175-25*s.hints.length)+' PUAN · '+s.hints.length+'/3 İPUCU</small>'+s.hints.map((v,i)=>`<div lang="en"><b>${i+1}</b> ${esc(v)}</div>`).join('')
 }
 if($('getHint')){
   $('getHint').textContent='✦ İpucu al · '+s.hintsLeft+' hak'
   $('getHint').disabled=!s.hintsLeft
   if(s.suggestion && $('suggestion').dataset.word!==s.suggestion){
     $('suggestion').dataset.word=s.suggestion
     $('suggestion').textContent='Öneri · '+s.suggestion
     $('chainError').textContent=''
   }
 }
 if($('count'))$('count').textContent=s.phase==='play'?s.count+' cevap · '+s.online+' çevrimiçi':''
 if($('ranks'))$('ranks').innerHTML=s.people.map((p,i)=>`<div class="rank ${p.me?'me':''}">${i+1} ${art(p.avatar)}<b>${esc(p.name)}</b>${p.score}</div>`).join('')
 tick()
}
function tick(){
 if($('sand'))$('sand').value=Math.max(0,(deadline-performance.now())/1000)
 if($('clock'))$('clock').textContent=['play','chain'].includes(state.phase)?Math.max(0,Math.ceil((deadline-performance.now())/1000)-(state.preview?15:0))+'s':'✓'}
$('app').onsubmit=e=>{
 e.preventDefault()
 const input=e.target.querySelector('input')
 if(e.target.id==='join')request('join',{name:input.value})
 else {request('answer',{value:input.value});input.select()}
}
$('app').onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const {mode,rounds:n,option,tile}=b.dataset
 if(b.dataset.level && b.dataset.level!==state.level){tone([420,620]);request('level',{level:b.dataset.level})}
 if(b.id==='asPlayer'||b.id==='asManager'){const playing=b.id==='asPlayer';if(playing!==!!state.key)request('participate',{playing})}
 if(mode||n){if(mode)choice=mode;else rounds=+n;tone([520]);update()}
 if(mode==='chain')$('chainSettings').scrollIntoView({block:'center',behavior:'smooth'})
 if(b.id==='start'){
   if(choice==='chain'){
     if(!$('hintLimit').reportValidity()||!$('seconds').reportValidity())return
     request('start',{mode:choice,hints:$('hintLimit').valueAsNumber,seconds:$('seconds').valueAsNumber})
   }else request('start',{mode:choice,total:rounds})
 }
 if(b.id==='classSave')Study.classSave(b)
 if(b.id==='copyInvite'&&!navigator.clipboard?.writeText)return prompt('Oda daveti',network.link)
 if(b.id==='copyInvite')navigator.clipboard.writeText(network.link).then(()=>flash('Davet bağlantısı kopyalandı.'),()=>prompt('Oda daveti',network.link))
 if(b.id==='saveWords'){
   const a=document.createElement('a')
   a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(state.history.map(i=>i.word).join('\n'))
   a.download='kelime-zinciri.txt';a.click()
 }
 if(b.id==='getHint')request('hint')
 if(b.id==='skip')request('skip')
 if(b.id==='finish'&&confirm('Zincir bitsin ve sonuçlar gösterilsin mi?'))request('finish')
 if(['show','next','reset'].includes(b.id)){
 if(b.id!=='reset'||state.phase==='final'||confirm('Skorları sıfırlayıp lobiye dönülsün mü?'))request(b.id)
 }
 if(option!==undefined)request('answer',{value:state.options[option]})
 if(tile!==undefined||b.id==='undo'){if(b.id==='undo')picked.pop();else picked.push(+tile);tone([420+picked.length*30]);build()}
 if(b.id==='submit')request('answer',{value:$('built').textContent})
 if(b.dataset.track)playVoice(b)
}
let player
function controls(track){
 const label=track==='word'?'Kelimeyi dinle':'Cümleyi dinle'
 return `<div class="voice"><button data-track="${track}">▶ ${label}</button><button data-track="${track}" data-slow="1">0,75× Yavaş</button></div>`
}
function stopVoice(){Playback.stop()}
function playVoice(b){speakEnglish(state.spoken||state[b.dataset.track],!!b.dataset.slow)}
function speakEnglish(text,slow=false){Playback.speak(text,slow ? .66 : .88)}
function onlineStart(){
 request()
 setInterval(()=>request(),950)
 setInterval(tick,150)
}
landing()
