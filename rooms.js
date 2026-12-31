'use strict'
const network={host:false,code:'',pass:'',peer:null,conn:null}
const byId=id=>document.getElementById(id)
const passwordChars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const randomCode=(alphabet,length)=>Array.from(crypto.getRandomValues(new Uint32Array(length)),n=>alphabet[n%alphabet.length]).join('')
const waitFor=(p,ms)=>new Promise((resolve,reject)=>{
 const t=setTimeout(()=>reject(Error('Bağlantı zaman aşımına uğradı. Oda bilgilerini ve ağı kontrol et.')),ms)
 p.then(x=>{clearTimeout(t);resolve(x)},e=>{clearTimeout(t);reject(e)})
})
async function roomId(){
 const raw=new TextEncoder().encode('ismailingilizce-v1/'+network.code+'/'+network.pass)
 const digest=await crypto.subtle.digest('SHA-256',raw)
 return 'luma-'+Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
}
async function engine(){
 const base=new URL('./vendor/',location.href).href
 const py=await loadPyodide({indexURL:base})
 await Promise.all(['game.py','levels.py','content.py','chain.py','levels.json','words.json'].map(async file=>{
   const response=await fetch('./'+file+'?v=mobile1')
   if(!response.ok)throw Error('Oyun paketi yüklenemedi.')
   py.FS.writeFile(file,new Uint8Array(await response.arrayBuffer()))
 }))
 py.runPython('from game import dispatch')
 const execute=py.globals.get('dispatch')
 return (obj,host)=>JSON.parse(execute(JSON.stringify(obj),host))
}
function openPeer(id){
 const peer=network.peer=id?new Peer(id,{secure:true}):new Peer({secure:true})
 peer.on('disconnected',()=>{if(!peer.destroyed)setTimeout(()=>{if(peer.disconnected&&!peer.destroyed)peer.reconnect()},1500)})
 return waitFor(new Promise((resolve,reject)=>{
   peer.once('open',()=>resolve(peer))
   peer.on('error',err=>{
     const msg=err.type==='peer-unavailable'?'Oda bulunamadı. Numara ve parolayı kontrol et.':'Bağlantı kurulamadı. Farklı bir ağ dene.'
     if(network.fail)network.fail(Error(msg))
     reject(Error(msg))
   })
 }),18000)
}
function accept(conn,execute){
 let key='',count=0,windowStart=Date.now()
 const guard=setTimeout(()=>{if(!key)conn.close()},30000)
 conn.on('close',()=>clearTimeout(guard))
 conn.on('error',()=>conn.close())
 conn.on('data',packet=>{
   if(Date.now()-windowStart>=1000){windowStart=Date.now();count=0}
   if(++count>15||typeof packet!=='string'||packet.length>1500)return conn.close()
   try{
     const {id,op,name,value,turn,resume}=JSON.parse(packet)
     if(!Number.isSafeInteger(id))return conn.close()
     if(!key&&op==='state'&&typeof resume==='string')key=resume
     const reply=execute({key,op,turn,name,value},false)
     if(reply.key)key=reply.key
     else if(!reply.error)return conn.close()
     conn.send(JSON.stringify({id,reply}))
   }catch{conn.close()}
 })
}
async function createRoom(){
 network.host=true
 network.code=randomCode('0123456789',6)
 network.pass=randomCode(passwordChars,8)
 network.link=location.origin+location.pathname+'#'+network.code+'-'+network.pass
 const qr=qrcode(0,'M')
 qr.addData(network.link);qr.make()
 network.qr=qr.createDataURL(6,24)
 const execute=await engine()
 const peer=await openPeer(await roomId())
 peer.on('connection',conn=>accept(conn,execute))
 network.call=async obj=>execute(obj,true)
 window.addEventListener('beforeunload',e=>{if(!peer.destroyed){e.preventDefault();e.returnValue=true}})
}
const awaiting=new Map()
let serial=0
async function connect(){
 if(network.conn?.open)return network.conn
 if(network.connecting)return network.connecting
 network.connecting=(async()=>{
   const conn=network.peer.connect(network.id,{reliable:true,serialization:'json'})
   if(!conn)throw Error('Bağlantı kurulamadı.')
   conn.on('data',payload=>{
     if(typeof payload!=='string')return
     const {id,reply}=JSON.parse(payload)
     awaiting.get(id)?.(reply)
   })
   await waitFor(new Promise((resolve,reject)=>{
     network.fail=reject
     conn.once('open',resolve)
     conn.on('error',reject)
     conn.on('close',()=>reject(Error('Oda bağlantısı kapandı.')))
   }),14000).finally(()=>network.fail=null)
   network.conn=conn
   return conn
 })()
 try{return await network.connecting}finally{network.connecting=null}
}
// Only the local engine may supply a host view. Validate remote display fields.
function guestView(result){
 if(typeof result?.error==='string')return {error:result.error}
 const valid=Object.hasOwn(levels,result.level)&&
   (result.kind===undefined||Object.hasOwn(modes,result.kind))&&
   (result.letter===undefined||/^[a-z]$/.test(result.letter))&&
   ['number','total','duration','left','hintsLeft','points','correct','online'].every(k=>result[k]===undefined||Number.isFinite(result[k]))&&
   Array.isArray(result.people)&&result.people.every(p=>Number.isFinite(p.score)&&Number.isInteger(p.avatar)&&p.avatar>=0&&p.avatar<6)
 if(!valid||typeof result.level!=='string'||result.kind!==undefined&&typeof result.kind!=='string')throw Error('Geçersiz oda verisi.')
 return {...result,host:false}
}
async function send(obj){
 const conn=await connect()
 const id=++serial
 const storage='luma-player-'+network.id
 const resume=network.token||savedKey(storage)
 try{
   const result=await waitFor(new Promise(resolve=>{
     awaiting.set(id,resolve)
     conn.send(JSON.stringify({...obj,id,resume}))
   }),7000)
   const view=guestView(result)
   if(view.key){network.token=view.key;try{sessionStorage.setItem(storage,view.key)}catch{}}
   return view
 }finally{awaiting.delete(id)}
}
function savedKey(storage){try{return sessionStorage.getItem(storage)||''}catch{return ''}}
async function joinRoom(form){
 network.token=''
 network.code=form.elements.room.value.trim()
 network.pass=form.elements.pass.value.trim().toUpperCase()
 network.id=await roomId()
 await openPeer()
 const storage='luma-player-'+network.id
 const result=await send(savedKey(storage)?{op:'state'}:{op:'join',name:form.elements.nickname.value.trim()})
 if(result.error){try{sessionStorage.removeItem(storage)}catch{};throw Error(result.error)}
 network.call=send
}
function landing(){
 const invite=location.hash.match(/^#(\d{6})-([A-Z2-9]{8})$/)
 byId('app').innerHTML=`<section class="entry"><small>İNGİLİZCE ÇALIŞMA</small>
 <h1>Birlikte oynayalım<span>!</span></h1>
 <div class="buddies">${art(0)}${art(1)}${art(2)}</div>
 <h2>15 oyun · 3 seviye</h2><p>Bir oda aç, daveti paylaş ve arkadaşlarınla farklı ağlardan oyna. Odayı yöneten sekme açık kalmalı.</p>
 <button id="roomHost" class="go">Yeni oda kur →</button></section>
 <section class="box entrance"><h2>Odaya katıl</h2>
 <form id="entryForm"><label>Oda numarası<input name="room" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="6 hane"></label>
 <label>Parola<input name="pass" type="password" required minlength="8" maxlength="8" autocomplete="off" placeholder="8 karakter"></label>
 <label>Takma adın<input name="nickname" required maxlength="18" autocomplete="off" placeholder="Örn. Deniz"></label>
 <button class="go">Katıl →</button></form></section>
 <div id="notice" role="status"></div>
 <p class="privacy">Davet bağlantısı parolayı içerir. Sadece oyuncularla paylaş. Doğrudan bağlantıda ağ adresin diğer uçla paylaşılabilir. Okul ağı engellerse başka bir ağ dene.</p>`
 const form=byId('entryForm')
 if(invite){
   form.elements.room.value=invite[1];form.elements.pass.value=invite[2]
   setTimeout(()=>form.elements.nickname.focus(),0)
 }
 async function start(host){
   Study.lock(true)
   const controls=[...byId('app').querySelectorAll('button')]
   controls.forEach(b=>b.disabled=true)
   const msg=byId('notice')
   msg.textContent=host?'Oyun motoru yükleniyor. İlk açılış biraz sürebilir…':'Odaya bağlanılıyor…'
   byId('status').textContent='Bağlanıyor…'
   try{
     if(host)await createRoom()
     else await joinRoom(form)
     if(location.hash)history.replaceState(null,'',location.pathname)
     const exit=document.createElement('button')
     exit.id='exit';exit.textContent=host?'Odayı kapat':'Çık'
     exit.onclick=()=>{
       if(host&&!confirm('Odayı herkes için kapatmak istiyor musun?'))return
       network.peer.destroy();location.replace(location.pathname)
     }
     document.querySelector('header').append(exit)
     onlineStart()
   }catch(e){
     Study.lock(false)
     network.peer?.destroy();network.conn=null;network.host=false
     byId('status').textContent='Tekrar dene'
     msg.textContent=e.message;flash(e.message)
     controls.forEach(b=>b.disabled=false)
   }
 }
 byId('roomHost').onclick=()=>start(true)
 Study.init(invite)
 byId('study').addEventListener('click',e=>{
   if(e.target.closest('#createRoom')){Study.room();start(true)}
 })
 form.onsubmit=e=>{e.preventDefault();e.stopPropagation();start(false)}
}
