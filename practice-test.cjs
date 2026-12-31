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
 await p.goto(url)
 const requests=[]
 p.on('request',r=>requests.push(r.url()))
 await p.click('[data-act=ai]')
 await p.fill('#messageAI',"She go to school every day.")
 await p.click('#sendAI')
 assert.match(await p.innerText('#hintAI'),/She goes/)
 assert(!requests.some(x=>x.includes('huggingface')))
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await fits()
 await p.click('#learnnav [data-act=home]');await p.click('[data-act=mentor]')
 await fits()
 await p.evaluate(()=>Practice.report({score:60,items:[{word:'this',score:50,focus:'DH'},{word:'is',score:100},{word:'good',score:60}],rhythm:{flow:83}}))
 await p.click('#learnnav [data-act=home]');await p.click('[data-act=mentor]')
 await p.click('[data-train="0"]')
 assert.match(await p.innerText('#task'),/This/)
 assert.match(await p.innerText('.trend'),/83/)
 await fits()
 await p.click('#learnnav [data-act=conversation]');await p.click('[data-act=ai]')
 console.log('Coach, local correction, no automatic model download and mobile layout passed')
 if(!process.env.CHAT)return
 await p.click('#loadAI')
 await p.waitForFunction(()=>!document.querySelector('#dialogAI').hidden||document.querySelector('#loadingAI').innerText.includes('açılamadı'),null,{timeout:600000})
 if(!await p.isVisible('#dialogAI'))throw Error(await p.innerText('#loadingAI'))
 const before=requests.length
 await p.fill('#messageAI','She go to school every day.')
 await p.click('#sendAI')
 await p.waitForSelector('#sendAI:enabled',{timeout:180000})
 console.log(await p.innerText('#bubbles'))
 await p.click('.user button')
 await p.waitForSelector('#sendAI:enabled',{timeout:180000})
 console.log(await p.innerText('.revision'))
 assert.equal(requests.length,before)
 await fits()
 await p.click('#clearAI');assert.equal(await p.locator('.user').count(),0)
 console.log('Local chat, correction, no outgoing requests during generation, reset passed')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1}).finally(()=>server.close()))
