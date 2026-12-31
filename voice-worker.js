'use strict'
importScripts('./phonemes.js?v=lab1','./rhythm.js?v=lab1','./vendor/ort.wasm.min.js')
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('./vendor/',self.location.href).href
const modelURL='https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx/resolve/f3bb2cd6e990ec859a9a2f7bb5e29d083893dd41/hubert_phoneme_int8.onnx'
const digest='87d0debefeef6ebbc2b5e5bcdafeeebf171714c424abe517c66cedac198eba06'
const labels='AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' ')
const tell=status=>postMessage({status})
let session,dict
async function model(){
 let store
 try{store=await caches.open('ismailingilizce-voice-v1')}catch{}
 const saved=await store?.match(modelURL)
 let bytes
 if(saved)bytes=await saved.arrayBuffer()
 else{
   tell('Telaffuz modeli indiriliyor…')
   const response=await fetch(modelURL,{credentials:'omit',referrerPolicy:'no-referrer'})
   if(!response.ok)throw Error('download')
   const reader=response.body.getReader()
   const buffer=new Uint8Array(121921968)
   let offset=0,percentage=-1
   while(true){
     const {done,value}=await reader.read()
     if(done)break
     buffer.set(value,offset);offset+=value.length
     const next=Math.floor(offset/buffer.length*100)
     if(next!==percentage){percentage=next;tell('Model indiriliyor · %'+percentage)}
   }
   bytes=buffer.buffer
 }
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
 if(sha!==digest){await store?.delete(modelURL);throw Error('download')}
 if(!saved&&store)try{await store.put(modelURL,new Response(bytes))}catch{}
 tell('Ses modeli hazırlanıyor…')
 dict=await (await fetch('./phones.json?v=lab1')).json()
 session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all'})
}
function trim(data){
 let max=0,start=data.length,end=0
 const levels=[]
 for(let i=0;i<data.length;i+=320){
   let energy=0
   for(let j=i;j<Math.min(data.length,i+320);j++)energy+=data[j]**2
   levels.push(Math.sqrt(energy/320));max=Math.max(max,levels.at(-1))
 }
 const threshold=Math.max(.002,max*.04)
 let active=0
 levels.forEach((level,i)=>{
   if(level>=threshold){start=Math.min(start,i*320);end=(i+1)*320;active++}
 })
 if(active<5||max<.005)return null
 return data.subarray(Math.max(0,start-1600),end+1600)
}
async function recognize(raw){
 const audio=new Float32Array(raw.length+4800)
 audio.set(raw,2400)
 const mean=audio.reduce((a,v)=>a+v,0)/audio.length
 const std=Math.sqrt(audio.reduce((a,v)=>a+(v-mean)**2,0)/audio.length+1e-7)
 for(let i=0;i<audio.length;i++)audio[i]=(audio[i]-mean)/std
 const input=new ort.Tensor('float32',audio,[1,audio.length])
 const {logits}=await session.run({input_values:input})
 const scores=logits.data,n=logits.dims[2],heard=[]
 let last=-1
 for(let i=0;i<scores.length;i+=n){
   let best=0
   for(let j=1;j<n;j++)if(scores[i+j]>scores[i+best])best=j
   if(best!==last&&best<labels.length)heard.push(labels[best])
   last=best
 }
 input.dispose();logits.dispose()
 return heard
}
onmessage=async({data:{audio,text}})=>{
 try{
   const data=trim(audio)
   if(!data)return postMessage({error:'Ses duyulmadı. Mikrofona biraz yaklaşarak tekrar dene.'})
   if(!session)await model()
   tell('Sesler karşılaştırılıyor…')
   const heard=[]
   // Limit intermediate tensors on mobile. Split long recordings at a quiet point.
   for(let i=0;i<data.length;){
     let end=data.length
     if(end-i>128000){
       let quiet=Infinity
       for(let j=i+80000;j<i+127000;j+=320){
         const energy=data.subarray(j,j+320).reduce((sum,v)=>sum+v*v,0)
         if(energy<quiet){quiet=energy;end=j+160}
       }
     }
     heard.push(...await recognize(data.subarray(i,end)))
     i=end
   }
   if(!heard.length)return postMessage({error:'Konuşma algılanmadı. Daha sessiz bir yerde yeniden dene.'})
   const result=comparePhones(text,heard,dict)
   result.rhythm=rhythm(data,result.items.length)
   postMessage({result})
 }catch(e){
   console.warn('Voice analysis',e.message)
   postMessage({error:session?'Ses incelenemedi. Tekrar dene.':'Model açılamadı. Bağlantını ve cihazındaki boş alanı kontrol et.'})
 }
}
