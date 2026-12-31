const {chromium}=require('playwright-core')
const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict')
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(process.env.MODEL && name==='test.onnx')return fs.createReadStream(process.env.MODEL).pipe(res)
 if(process.env.MODEL && name==='voice-worker.js'){
   res.setHeader('Content-Type','application/javascript')
   return res.end(fs.readFileSync('docs/voice-worker.js','utf8').replace(/const modelURL=.*/,"const modelURL=new URL('./test.onnx',location.href).href"))
 }
 if(!/^[a-zA-Z0-9._/-]+$/.test(name)||name.includes('..')||!fs.existsSync('docs/'+name)){res.writeHead(404);return res.end()}
 const type={js:'application/javascript',mjs:'application/javascript',html:'text/html',wasm:'application/wasm',css:'text/css',svg:'image/svg+xml',json:'application/json'}[name.split('.').pop()]
 res.setHeader('Content-Type',type||'application/octet-stream');fs.createReadStream('docs/'+name).pipe(res)
})
async function test(){
 const browser=process.env.WEBKIT?await require('playwright-core').webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']})
 try{
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>console.log('error',e.message))
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,200))})
 await p.addInitScript(()=>{
  window.samples=[]
  const original=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer?.duration>.08)samples.push([this.buffer.duration,this.buffer.getChannelData(0).some(x=>Math.abs(x)>.005),this.playbackRate.value])
   return original.apply(this,args)
  }
 })
 await p.goto(url)
 await p.tap('#audioMenu')
 await p.check('#backupVoice')
 await p.tap('#audioTry')
 await p.waitForFunction(()=>samples.length,null,{timeout:90000})
 await p.tap('#sound');await p.tap('#audioClose')
 await p.tap('.chatLink');await p.tap('[data-chat="scene:0"]')
 await p.tap('[data-chat=slow]')
 await p.waitForFunction(()=>samples.length>=2)
 const results=await p.evaluate(()=>samples)
 assert(results.every(a=>a[1]));assert(results[1][2]<1)
 console.log('Backup voice and slow audio',results)
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1}).finally(()=>server.close()))
