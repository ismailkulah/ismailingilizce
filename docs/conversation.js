function createConversation({mount,stopAll,setTarget,voiceTools}) {
 const key='ismailingilizce.speaking.v1'
 let db={saved:[],weak:[],done:[],cursor:null,mode:'learn'}
 try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{flash('Bu sekme kapandığında ilerlemen kaybolabilir.')}}
 const label={A:'A1–A2',B:'B1–B2',C:'C1–C2'}
 const groups=[...new Set(scenes.map(s=>s.group))]
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 const phrase=(parts,v)=>parts[0]+parts[1+v]+parts[3]
 const lookup=id=>{
   const [i,n,v]=id.split('.').map(Number),scene=scenes[i],step=scene.steps[n]
   return {i,n,v,scene,step,en:phrase(step.en,v),tr:phrase(step.meaning,v)}
 }
 const button=(cmd,text,cls='')=>`<button class="${cls}" data-chat="${cmd}">${text}</button>`
 let band='',group='',search='',session,current,shown=false
 function home(){
   stopAll()
   session=null
   const resume=db.cursor
   mount(`<section class="talkHome">
     <div class="sectionHead"><h1>Günlük konuşma<span>.</span></h1><b>${db.done.length} / ${scenes.length} durum tamamlandı</b></div>
     <div class="talkHero"><div><small>ÖNCE DİNLE, SONRA SEN SÖYLE</small>
     <h2>${resume?'Kaldığın yerden devam et':'Kahveni İngilizce sipariş et'}</h2>
     <p>${resume?esc(resume.title)+' · '+(resume.index+1)+' / '+resume.ids.length:'Beş kez sıra sende. Her yanıtta bir ayrıntıyı değiştir, sonra ipucusuz dene.'}</p>
     ${button(resume?'resume':'scene:0',resume?'Devam et →':'Kafede başla →','sun')}</div><div class="talkArt">${art(1)}${art(0)}</div></div>
     ${Practice.links}
     <div class="talkTabs">${button('mode:learn','Öğren',db.mode==='learn'?'active':'')}${button('mode:role','Rol yap',db.mode==='role'?'active':'')}${button('saved','★ Favoriler · '+db.saved.length)}${button('weak','↻ Tekrar · '+db.weak.length)}</div>
     <p>${db.mode==='learn'?'Kalıbı dinle, renkli bölümü değiştir ve kendi sesinle çalış.':'Önce karşı tarafı dinle. İngilizce yanıtı görmeden kendi cümleni kur, ardından örneği aç.'}</p>
     <div class="talkFilters"><input id="findTalk" type="search" placeholder="Durum veya kalıp ara" aria-label="Konuşma ara">
     <select id="talkBand" aria-label="Seviye"><option value="">Tüm seviyeler</option>${Object.entries(label).map(([val,name])=>`<option value="${val}">${name}</option>`).join('')}</select>
     <select id="talkGroup" aria-label="Konu"><option value="">Tüm konular</option>${groups.map(g=>`<option>${g}</option>`).join('')}</select></div>
     <p id="talkCount"></p><div id="catalog"></div>
     <p><a href="./KONUSMA-PROMPTU.md" target="_blank" rel="noopener">Konuşma koçu promptunu aç ↗</a></p>
   </section>`)
   $('findTalk').value=search;$('talkBand').value=band;$('talkGroup').value=group
   $('findTalk').oninput=e=>{search=e.target.value;catalog()}
   $('talkBand').onchange=e=>{band=e.target.value;catalog()}
   $('talkGroup').onchange=e=>{group=e.target.value;catalog()}
   catalog()
 }
 function catalog(){
   let count=0
   $('catalog').innerHTML=scenes.map((s,i)=>{
     if((band&&band!==s.band)||(group&&s.group!==group))return ''
     const match=normalize(search.trim())
     const lines=s.steps.flatMap(({ask,tr,en,meaning})=>[ask,tr,phrase(en,0),phrase(en,1),phrase(meaning,0),phrase(meaning,1)])
     if(!normalize([s.title,s.group,s.role,s.pattern,...lines].join(' ')).includes(match))return ''
     count++
     return button('scene:'+i,`<div><span>${s.icon}</span><small>${label[s.band]} ${db.done.includes(i)?'✓':''}</small></div><b>${esc(s.title)}</b><p>${esc(s.group)} · 5 sıra</p>`,'scene band'+s.band)
   }).join('')||'<p>Sonuç yok. Farklı bir kelime veya konu dene.</p>'
   $('talkCount').textContent=count+' durum · '+count*10+' örnek yanıt'
 }
 function start(ids,title,scene=null,mode=db.mode){
   session={ids:[...ids],index:0,title,scene,mode,again:[]}
   show()
 }
 function show(){
   stopAll(true)
   db.cursor=session;save()
   current=lookup(session.ids[session.index])
   shown=session.mode==='learn'
   const {scene,step,i,n}=current
   const previous=session.scene!==null&&n?lookup(session.ids[session.index-1]):null
   mount(`<section class="paper exercise chat">
   <div class="sectionHead">${button('home','← Durumlar')}<b>${session.index+1} / ${session.ids.length}</b>${button('switch',shown?'Rol yap':'Öğren')}</div>
   <div class="track"><i style="width:${100*(session.index+1)/session.ids.length}%"></i></div>
   <small>${label[scene.band]} · ${scene.icon} ${esc(scene.title)}</small>
   ${previous?`<details><summary>Önceki yanıtın</summary><p lang="en">${esc(previous.en)}</p></details>`:''}
   ${shown?`<details class="pattern" ${n===0?'open':''}><summary>Kalıp · ${esc(scene.pattern)}</summary><p>${esc(scene.tip)}</p></details>`:''}
   <div class="partner"><div class="sectionHead"><b>${esc(scene.role)}</b>${button('hear','▶ Dinle')}</div>
   <h2 lang="en">${esc(step.ask)}</h2><details><summary>Türkçesi</summary><p>${esc(step.tr)}</p></details></div>
   <div id="task"><div id="myLine"></div></div>
   </section>`)
   reply()
 }
 function reply(){
   const {en,tr,step,v}=current,id=session.ids[session.index],saved=db.saved.includes(id)
   const [prefix,a,b,end]=step.en
   const pattern=(prefix+' … '+end).replace(/\s+([?.!,])/g,'$1')
   setTarget({id:'scene-'+id,speak:en,scores:[]})
   $('myLine').innerHTML=`<div class="answerBubble">
     <div class="sectionHead"><b>Sen</b>${button('swap','⇄ Başka örnek')}</div>
     <p>${esc(tr)}</p>
     ${shown?`<h2 lang="en">${esc(prefix)}<mark>${esc(v?b:a)}</mark>${esc(end)}</h2>
     <div class="rowBtn">${button('play','▶ Dinle')}${button('slow','▶ Yavaş')}${button('save',saved?'★ Kayıtlı':'☆ Kaydet')}</div>`:
     `<p>Önce İngilizce söyle. Farklı bir doğru yanıt da olabilir.</p>
     <details><summary>İpucu</summary><p lang="en">${esc((prefix+end).length>3?pattern:en.split(' ').slice(0,1).join(' ')+' …')}</p></details>
     ${button('reveal','Örneği göster','go')}`}
   </div>
   ${shown?`<details class="practiceVoice"><summary>🎙 Bu yanıtı söyle ve puanla</summary>
   <p class="fine">Puanlama ekrandaki örneğin telaffuzunu ölçer. Kendi kurduğun farklı bir cümle için puanlamayı kapatabilirsin.</p>${voiceTools()}</details>
   <p class="fine">Bu kalıbı yardım almadan söyleyebilir misin?</p>
   <div class="rowBtn rate">${button('again','↻ Tekrara ekle')}${button('ok',session.index===session.ids.length-1?'Evet, bitir ✓':'Evet, devam →','go')}</div>`:''}`
 }
 function finish(){
   if(session.scene!==null&&!db.done.includes(session.scene))db.done.push(session.scene)
   db.cursor=null;save()
   const list=session.again.length?session.again:session.ids
   const next=session.scene===null?null:session.scene+1
   mount(`<section class="paper exercise chat finish">${art(0)}<small>${esc(session.title)}</small>
   <h2>${session.ids.length} yanıt çalıştın!</h2><p>${session.again.length?session.again.length+' kalıp tekrar listende.':'İşte kullandığın ifadeler.'}</p>
   ${list.map(id=>{const {en,tr}=lookup(id);return `<blockquote><b lang="en">${esc(en)}</b><br>${esc(tr)}</blockquote>`}).join('')}
   <div class="rowBtn">${session.again.length?button('retry','Zorlandıklarımı çalış','go'):session.mode==='learn'?button('role','Şimdi rol yap','go'):''}
   ${next!=null&&scenes[next]?button('scene:'+next,esc(scenes[next].title)+' →'):''}${button('home','Durumlar')}</div></section>`)
 }
 function click(b){
   const [cmd,val]=b.dataset.chat.split(':')
   if(cmd==='home')return home()
   if(cmd==='mode'){const top=scrollY;db.mode=val;save();home();window.scrollTo(0,top);return}
   if(cmd==='resume'){session=db.cursor;return show()}
   if(cmd==='scene')return start(scenes[val].steps.map((_,n)=>val+'.'+n+'.0'),scenes[val].title,+val)
   if(cmd==='saved'||cmd==='weak'){
     if(!db[cmd].length)return flash(cmd==='saved'?'Bir örneği yıldızla kaydet.':'Henüz tekrar edilecek kalıp yok.')
     return start(db[cmd],cmd==='saved'?'Favoriler':'Tekrar')
   }
   if(cmd==='role')return start(session.ids,session.title,session.scene,'role')
   if(cmd==='retry')return start(session.again,'Tekrar',null,'role')
   if(cmd==='switch'){session.mode=session.mode==='learn'?'role':'learn';return show()}
   if(['play','hear','slow'].includes(cmd)){
     $('recording')?.querySelector('audio')?.pause()
     return speakEnglish(cmd==='hear'?current.step.ask:current.en,cmd==='slow')
   }
   const id=session.ids[session.index]
   if(cmd==='save'){
     db.saved=db.saved.includes(id)?db.saved.filter(x=>x!==id):[id,...db.saved];save()
     b.textContent=db.saved.includes(id)?'★ Kayıtlı':'☆ Kaydet'
     return
   }
   stopAll(true)
   if(cmd==='reveal'){shown=true;return reply()}
   if(cmd==='swap'){
     const alternate=current.i+'.'+current.n+'.'+(1-current.v)
     session.ids[session.index]=alternate;current=lookup(alternate);save();return reply()
   }
   if(cmd==='ok'||cmd==='again'){
     db.weak=db.weak.filter(x=>x!==id)
     if(cmd==='again'){db.weak.push(id);session.again.push(id)}
     if(++session.index===session.ids.length)return finish()
     show()
   }
 }
 return {home,click}
}
