'use strict'
importScripts('./vendor/ort.wasm.min.js')
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('./vendor/',location.href).href
const base='https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct/resolve/22942cb7d7ba4cc81bb4673549ca4d4614469b5e/'
const signal=status=>postMessage({status})
let session,encode,decode
async function asset(name,size,hash){
 const url=base+name
 let cache
 try{cache=await caches.open('luma-qwen-v1')}catch{}
 const saved=await cache?.match(url)
 const response=saved||await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})
 if(!response.ok)throw Error('download')
 const data=new Uint8Array(size),reader=response.body.getReader()
 let n=0,last=-1
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  data.set(value,n);n+=value.length
  const percent=Math.floor(n*100/size)
  if(last!==percent){signal((saved?'Okunuyor': 'İndiriliyor')+' · '+(size>1e8?'Model':'Sözlük')+' %'+percent);last=percent}
 }
 const digest=await crypto.subtle.digest('SHA-256',data)
 if(n!==size||Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==hash){
  await cache?.delete(url);throw Error('integrity')
 }
 if(!cache)postMessage({volatile:true})
 if(!saved&&cache)try{await cache.put(url,new Response(data))}catch{postMessage({volatile:true})}
 return data
}
// Byte-level BPE. Only the application inserts role boundaries.
function tokenizer({model}){
 let extra=256
 const chars=Array.from({length:256},(_,i)=>String.fromCharCode(i>32&&i<127||i>=161&&i!==173?i:extra++))
 const bytes=new Map(chars.map((c,i)=>[c,i]))
 const vocab=new Map(Object.entries(model.vocab)),pieces=[]
 for(const [word,id] of vocab)pieces[id]=Array.from(word,c=>bytes.get(c))
 const ranks=new Map(model.merges.map((m,i)=>[m,i]))
 const encoder=new TextEncoder(),decoder=new TextDecoder()
 encode=text=>(text.normalize('NFC').match(/'(?:s|t|re|ve|m|ll|d)|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/giu)||[]).flatMap(word=>{
  const parts=Array.from(encoder.encode(word),x=>chars[x])
  while(parts.length>1){
   let best=Infinity,pos=-1
   for(let i=1;i<parts.length;i++){
    const rank=ranks.get(parts[i-1]+' '+parts[i])
    if(rank<best){best=rank;pos=i}
   }
   if(pos<0)break
   parts.splice(pos-1,2,parts[pos-1]+parts[pos])
  }
  return parts.map(p=>vocab.get(p))
 })
 decode=ids=>decoder.decode(Uint8Array.from(ids.flatMap(i=>pieces[i])))
}
async function init(){
 tokenizer(JSON.parse(new TextDecoder().decode(await asset('tokenizer.json',7031673,'a8506e7111b80c6d8635951a02eab0f4e1a8e4e5772da83846579e97b16f61bf'))))
 const data=await asset('onnx/model_int8.onnx',512096557,'41834041ab1b29eff9fc592f1a29a1844133aea35832ea9fa91682be13016100')
 signal('Sohbet hazırlanıyor…')
 session=await ort.InferenceSession.create(data,{executionProviders:['wasm']})
 postMessage({ready:true})
}
const tensor=ids=>new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length])
async function reply({history,role,level,edit}){
 const wrap=(role,text)=>[151644,...encode(role+'\n'+text),151645,198]
 const context=history.slice(-6).map(m=>wrap(m.role,m.text))
 const system=wrap('system',edit?'Correct the grammar of the English sentence. Return only the corrected sentence. Keep the meaning. If correct, repeat it unchanged.':'You are '+role+'. Practice casual English with a '+level+' learner. Give a short natural answer and ask one related question. Use only English. Never ask for private details.')
 while(context.flat().length>275&&context.length>1)context.shift()
 let ids=[...system,...context.flat(),151644,...encode('assistant\n')],past=0,kv={},output=[]
 for(const name of session.inputNames.filter(k=>k.startsWith('past_key_values.')))kv[name]=new ort.Tensor('float32',new Float32Array(0),[1,2,0,64])
 const dispose=obj=>Object.values(obj).forEach(t=>t.dispose())
 try{
  while(output.length<56){
   const chunk=ids.splice(0,48),length=past+chunk.length
   const inputs={...kv,input_ids:tensor(chunk),attention_mask:tensor(Array(length).fill(1))}
   if(session.inputNames.includes('position_ids'))inputs.position_ids=tensor(chunk.map((_,i)=>past+i))
   const {logits,...present}=await session.run(inputs)
   dispose(inputs);kv={}
   for(const [name,t] of Object.entries(present))kv[name.replace('present.','past_key_values.')]=t
   past=length
   if(ids.length){logits.dispose();continue}
   const scores=logits.data.subarray(-logits.dims.at(-1))
   for(const token of new Set(output.slice(-24)))scores[token]-=1.1
   let best=0
   for(let j=1;j<scores.length;j++)if(scores[j]>scores[best])best=j
   logits.dispose()
   if(best>=151643)break
   output.push(best);ids.push(best)
   const partial=decode(output).trim()
   postMessage({partial})
   if(partial.endsWith('?')||partial.length>190&&/[.!]$/.test(partial))break
  }
  postMessage({answer:decode(output).trim()})
 }finally{dispose(kv)}
}
onmessage=async({data})=>{
 try{if(data.init)await init();else await reply(data)}
 catch(e){console.warn('Local model',session?e.name:e.message.slice(0,180));postMessage({failed:true})}
}
