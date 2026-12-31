'use strict'
importScripts('./vendor/ort.wasm.min.js')
ort.env.wasm.numThreads=1
ort.env.wasm.wasmPaths=new URL('./vendor/',location.href).href
const root='https://huggingface.co/Xenova/whisper-tiny.en/resolve/79fb389fc764e7c395bd330e9531d9d32ada7049/'
let encoder,decoder,words=[],cache
async function file(name,digest){
 const url=root+name
 const old=await cache?.match(url)
 const res=old||await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})
 if(!res.ok)throw Error('download')
 const bytes=await res.arrayBuffer()
 if(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')!==digest){
  await cache?.delete(url);throw Error('file')
 }
 if(!old&&cache)try{await cache.put(url,new Response(bytes))}catch{}
 return bytes
}
async function init(){
 try{cache=await caches.open('luma-whisper-v1')}catch{}
 const vocab=JSON.parse(new TextDecoder().decode(await file('vocab.json','f6bd25a65e4e63ca31360e9fb11c7e4f9a391a78385d640acd814092dd6eee4f')))
 let n=256
 const mapping=new Map(Array.from({length:256},(_,i)=>[String.fromCharCode(i>32&&i<127||i>=161&&i!==173?i:n++),i]))
 for(const [piece,id] of Object.entries(vocab))words[id]=Array.from(piece,c=>mapping.get(c))
 const load=async(name,digest)=>ort.InferenceSession.create(await file('onnx/'+name+'_model_quantized.onnx',digest),{executionProviders:['wasm']})
 encoder=await load('encoder','8cc3c6f8563d1b3fbd2c5af9f64c2bed8b020bc593c402d1ef53b9f08fbf1b90')
 decoder=await load('decoder','62b1761a6c23961cdabbf7caa25495525d78528a64baacf7e4283c83cb2941f1')
 postMessage({ready:true})
}
// 16 kHz, 25 ms Hann windows, 10 ms hop, 80 area-normalized Slaney filters.
const basis=Array.from({length:201},(_,k)=>Float32Array.from({length:800},(_,j)=>{
 const i=j>>1,angle=2*Math.PI*i/400
 return (.5-.5*Math.cos(angle))*(j%2?Math.sin(k*angle):Math.cos(k*angle))
}))
const edges=Array.from({length:82},(_,i)=>{
 const m=i*(15+27*Math.log(8)/Math.log(6.4))/81
 return m<15?m*1000/15:1000*6.4**((m-15)/27)
})
function features(x){
 const out=new Float32Array(80*3000).fill(-10),frame=new Float32Array(400),power=new Float32Array(201)
 let max=-10
 for(let t=0;t<Math.min(3000,(x.length+200)/160);t++){
  for(let i=0;i<400;i++)frame[i]=x[Math.abs(t*160+i-200)]||0
  for(let k=0;k<=200;k++){
   const b=basis[k];let re=0,im=0
   for(let i=0;i<400;i++){re+=frame[i]*b[i*2];im+=frame[i]*b[i*2+1]}
   power[k]=re*re+im*im
  }
  for(let m=0;m<80;m++){
   const a=edges[m],b=edges[m+1],c=edges[m+2]
   let energy=0
   for(let j=Math.ceil(a/40);j<=200&&j*40<c;j++)energy+=power[j]*Math.min((j*40-a)/(b-a),(c-j*40)/(c-b))
   const value=Math.log10(Math.max(1e-10,2*energy/(c-a)))
   out[m*3000+t]=value;max=Math.max(max,value)
  }
 }
 for(let i=0;i<out.length;i++)out[i]=(Math.max(out[i],max-8)+4)/4
 return new ort.Tensor('float32',out,[1,80,3000])
}
const blocked=[1, 2, 7, 8, 9, 10, 14, 25, 26, 27, 28, 29, 31, 58, 59, 60, 61, 62, 63, 90, 91, 92, 93, 357, 366, 438, 532, 685, 705, 796, 930, 1058, 1220, 1267, 1279, 1303, 1343, 1377, 1391, 1635, 1782, 1875, 2162, 2361, 2488, 3467, 4008, 4211, 4600, 4808, 5299, 5855, 6329, 7203, 9609, 9959, 10563, 10786, 11420, 11709, 11907, 13163, 13697, 13700, 14808, 15306, 16410, 16791, 17992, 19203, 19510, 20724, 22305, 22935, 27007, 30109, 30420, 33409, 34949, 40283, 40493, 40549, 47282, 49146, 50257, 50357, 50358, 50359, 50360, 50361]
async function recognize(x){
 if(!x.some(v=>Math.abs(v)>.01))return ''
 const input=features(x)
 const {last_hidden_state:encoded}=await encoder.run({input_features:input})
 input.dispose()
 const ids=[50257,50362]
 try{
  while(ids.length<48){
   const tokens=new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length])
   const result=await decoder.run({input_ids:tokens,encoder_hidden_states:encoded},['logits'])
   const scores=result.logits.data.subarray(-result.logits.dims.at(-1))
   for(const i of blocked)scores[i]=-Infinity
   if(ids.length===2)scores[220]=scores[50256]=-Infinity
   let best=0
   for(let i=1;i<=50256;i++)if(scores[i]>scores[best])best=i
   tokens.dispose();result.logits.dispose()
   if(best===50256)break
   ids.push(best)
  }
 }finally{encoded.dispose()}
 return new TextDecoder().decode(Uint8Array.from(ids.slice(2).flatMap(i=>words[i]))).trim()
}
onmessage=async({data})=>{
 try{
  if(data.init)return await init()
  postMessage({id:data.id,text:await recognize(data.audio)})
 }catch(e){console.warn('Dikte',e.message.slice(0,120));postMessage({id:data.id,error:true})}
}
