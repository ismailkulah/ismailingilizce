// CMU Flite 0.1.1 WASI package + browser_wasi_shim 0.4.2. See COPYING and LICENSE-MIT.
import {WASI,File,OpenFile,ConsoleStdout,PreopenDirectory} from './index.js'
let compiled
self.onmessage=async({data:{id,text}})=>{
 try{
  if(!compiled){
   const r=await fetch('./flite.wasm')
   if(!r.ok)throw Error()
   compiled=await WebAssembly.compile(await r.arrayBuffer())
  }
  const output=new File([]),sink=ConsoleStdout.lineBuffered(()=>{})
  const line=text.slice(0,600).replace(/[‘’]/g,"'").replace(/[^\x20-\x7E]/g,' ').trim()
  if(!line)throw Error()
  const wasi=new WASI(['flite','-voice','slt','-t',line,'-o','out.wav'],[],[
   new OpenFile(new File([])),sink,sink,new PreopenDirectory('.',[['out.wav',output]])],{debug:false})
  const inst=await WebAssembly.instantiate(compiled,{wasi_snapshot_preview1:wasi.wasiImport})
  if(wasi.start(inst)!==0||output.data.length<=44)throw Error()
  const wav=output.data.slice().buffer
  self.postMessage({id,wav},[wav])
 }catch{self.postMessage({id,error:true})}
}
