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
 await p.goto(url)
 await p.setViewportSize({width:360,height:800})
 p.on('dialog',d=>d.accept())
 const overflows=[]
 const fits=async stage=>{
  const width=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  if(width>1)overflows.push([stage,width])
 }
 await fits('home')
 await p.tap('#learnnav [data-act=room]')
 await p.evaluate(async()=>{
  const exec=await engine()
  network.qr='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';network.host=true;network.code='012345';network.pass='TESTPASS'
  network.call=async obj=>exec(obj,true)
  window.guest=exec({op:'join',name:'Ada'},false).key
  window.keep=()=>exec({op:'state',key:guest},false)
  Study.lock(true);await request()
 })
 await fits('lobby')
 for(const mode of await p.evaluate(()=>ids)){
  await p.evaluate(()=>keep())
  await p.tap('[data-mode="'+mode+'"]')
  await p.tap('#start')
  await p.waitForFunction(()=>['chain','play'].includes(state.phase))
  await fits(mode)
  const kind=await p.evaluate(()=>state.kind)
  if(kind==='memory'){
   await p.waitForTimeout(7200);await p.evaluate(()=>request())
  }
  if(kind==='chain'){
   await p.tap('#getHint')
   await p.fill('#chainForm input',await p.evaluate(()=>state.suggestion))
   await p.tap('#chainForm button')
   await p.waitForFunction(()=>state.history.length===1&&!state.mine)
   await p.tap('#finish')
  }else{
   if(['spell','order'].includes(kind)){
    while(await p.locator('#pool button:enabled').count())await p.locator('#pool button:enabled').first().click()
    await p.tap('#submit')
   }else if(['dictate','mystery'].includes(kind)){
    await p.fill('#dictate input','test');await p.tap('#dictate button')
   }else if(kind==='clue'){
    assert(await p.evaluate(()=>!!state.secret||!!document.getElementById('guess')))
   }else await p.locator('.options button:enabled').first().click()
   if(kind!=='clue')await p.waitForFunction(()=>state.done)
   await p.tap('#show')
   await p.waitForSelector('#next')
   await fits(mode+'-reveal')
  }
  await p.tap('#reset')
  await p.waitForSelector('#asPlayer')
  console.log(mode,'passed')
 }
 assert.deepEqual(overflows,[])
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e.message.slice(0,550));process.exitCode=1}).finally(()=>server.close()))
