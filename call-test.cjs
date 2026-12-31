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
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']})
 try{
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>console.log('error',e.message))
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,200))})
 await p.addInitScript(real=>{
  window.audioLog=[];window.started=0
  class Local {
   static async available(o){return o.processLocally?'available':'unavailable'}
   start(){if(this.processLocally!==true)throw Error();window.started++;window.mic=this}
   abort(){window.mic=null}
   finish(text){this.onresult({results:[Object.assign([{transcript:text}],{isFinal:true})]});window.mic=null;this.onend()}
  }
  Local.prototype.processLocally=false
  window.SpeechRecognition=Local
  Object.defineProperty(window,'speechSynthesis',{value:{addEventListener(){},removeEventListener(){},cancel(){},getVoices(){return [{lang:'en-US',localService:true}]},speak(u){audioLog.push(u.text);setTimeout(()=>u.onend(),25)}}})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  if(!real)window.Worker=class{
   postMessage(m){setTimeout(()=>this.onmessage({data:m.init?{ready:true}:{answer:m.edit?'She goes to school every day.':'What does she study?'}}),50)}
   terminate(){}
  }
 },!!process.env.REAL)
 await p.goto(url)
 await p.click('[data-act=ai]')
 await p.click('#loadAI')
 await p.waitForSelector('#startTalk:enabled',{timeout:600000})
 const req=[];p.on('request',r=>req.push(r.url()))
 await p.check('#autoTalk')
 await p.click('#startTalk')
 await p.evaluate(()=>mic.finish('She go to school every day.'))
 await p.waitForFunction(()=>window.started===2,null,{timeout:300000})
 const audio=await p.evaluate(()=>window.audioLog)
 console.log(audio)
 assert.match(audio[0],/She goes to school/)
 assert(audio[1]?.length)
 assert.equal(req.length,0)
 await p.click('#endTalk')
 assert(await p.evaluate(()=>!window.mic))
 await p.click('#startTalk')
 await p.click('#learnnav [data-act=home]')
 assert(await p.evaluate(()=>!window.mic))
 console.log('Simulated local microphone, correction, spoken reply, loop and exit passed')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1}).finally(()=>server.close()))
