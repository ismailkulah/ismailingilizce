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
 const click=cmd=>p.locator('[data-chat="'+cmd+'"]:visible').last().click()
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await p.click('.chatLink')
 await p.waitForSelector('#catalog')
 assert.equal(await p.locator('.scene').count(),48)
 await fits()
 if(process.env.SHOTS)await p.screenshot({path:'/private/tmp/talk-home.png'})
 await p.selectOption('#talkBand','A')
 assert.equal(await p.locator('.scene').count(),30)
 await p.fill('#findTalk','kahve')
 assert(await p.locator('.scene').count()>0)
 await click('scene:0')
 await fits()
 if(process.env.SHOTS)await p.screenshot({path:'/private/tmp/talk-example.png',fullPage:true})
 await click('swap')
 assert.equal(await p.locator('.answerBubble mark').innerText(),'a tea')
 await click('save')
 await click('again')
 await p.reload();await p.click('.chatLink');await click('resume')
 assert.equal(await p.locator('.answerBubble mark').innerText(),'a small one')
 for(let i=0;i<4;i++)await click('ok')
 await click('retry');assert.equal(await p.locator('.answerBubble mark').count(),0)
 await click('reveal')
 assert.equal(await p.locator('.answerBubble mark').innerText(),'a tea')
 await click('ok');await click('home')
 await click('saved');await click('switch')
 assert.equal(await p.locator('.answerBubble mark').count(),0)
 await click('reveal')
 await click('home')
 await p.fill('#findTalk','')
 await p.selectOption('#talkBand','')
 await p.setViewportSize({width:360,height:820})
 await click('scene:35');await fits()
 await click('home');await p.setViewportSize({width:1280,height:850})
 await fits()
 if(process.env.SHOTS)await p.screenshot({path:'/private/tmp/talk-desk.png'})
 await click('scene:0')
 await p.locator('.practiceVoice summary').click()
 console.log('Scenarios, role play, filters, review, saved phrases and resume passed')
 if(!process.env.AUDIO_DIR)return
 const play=async(file)=>{
   await p.evaluate(data=>{
     window.MediaRecorder=class {
       constructor(stream){this.stream=stream;this.mimeType='audio/wav'}
       start(){this.state='recording'}
       stop(){this.state='inactive';this.ondataavailable({data:new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))])});this.onstop()}
     }
   },fs.readFileSync(process.env.AUDIO_DIR+'/'+file+'.wav').toString('base64'))
   await p.click('[data-act=record]');await p.waitForSelector('.live');await p.click('[data-act=record]')
   await p.waitForFunction(()=>!document.querySelector('[data-act=record]').disabled,null,{timeout:245000})
   console.log(await p.locator('#feedback').innerText())
   await p.waitForSelector('.rating')
 }
 await play('coffee')
 assert.equal(await p.locator('.spokenWords button').count(),6)
 await click('swap')
 assert.equal(await p.locator('.rating').count(),0)
 await click('ok')
 console.log('Conversation microphone scoring passed')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1}).finally(()=>server.close()))
