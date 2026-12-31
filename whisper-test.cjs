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
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+process.env.AUDIO_DIR+'/coffee.wav%noloop']})
 try{
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>console.log('error',e.message))
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,200))})
 await p.goto(url)
 await p.click('[data-act=ai]')
 await p.locator('.speechPack').evaluate(el=>el.open=true)
 await p.click('#loadSpeech')
 await p.waitForFunction(()=>document.querySelector('.speechPack p:last-child').textContent.includes('hazır'),null,{timeout:200000})
 await p.evaluate(()=>{
   const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
   navigator.mediaDevices.getUserMedia=async o=>window.testStream=await get(o)
 })
 await p.click('#dictate')
 await p.waitForFunction(()=>/coffee/i.test(document.getElementById('messageAI').value),null,{timeout:55000}).catch(async e=>{console.log(await p.innerText('#liveStatus'),await p.inputValue('#messageAI'));throw e})
 assert(await p.evaluate(()=>testStream.getTracks().every(t=>t.readyState==='ended')))
 console.log('Whisper mobile microphone simulation passed', await p.inputValue('#messageAI'))
 await p.click('#clearSpeech')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1}).finally(()=>server.close()))
