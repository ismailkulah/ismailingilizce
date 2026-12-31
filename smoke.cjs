const {chromium}=require('playwright-core')
const http=require('node:http'),fs=require('node:fs')
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(!/^[a-zA-Z0-9._/-]+$/.test(name)||name.includes('..')||!fs.existsSync('docs/'+name)){res.writeHead(404);return res.end()}
 const type={js:'application/javascript',html:'text/html',wasm:'application/wasm',css:'text/css',svg:'image/svg+xml',json:'application/json'}[name.split('.').pop()]
 res.setHeader('Content-Type',type||'application/octet-stream');fs.createReadStream('docs/'+name).pipe(res)
})
async function test(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
 async function page(url,width=1200){
   const p=await browser.newPage({viewport:{width,height:900}})
   p.setDefaultTimeout(40000)
   p.on('pageerror',e=>console.log('error',e.message.slice(0,500)))
   p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,250))})
   await p.goto(url)
   return p
 }
 const h=await page(url,375)
 await h.click('#createRoom')
 try{await h.waitForSelector('#copyInvite')}catch(e){console.log(await h.locator('#notice').allTextContents());throw e}
 const link=await h.evaluate(()=>network.link)
 console.log('Host ready, QR',await h.locator('.join img').evaluate(e=>e.naturalWidth))
 const p=await page(link,390)
 await p.fill('[name=nickname]','Ada');await p.click('#entryForm button')
 await p.waitForSelector('#playerLevel')
 console.log('Guest joined')
 const bad=await page(url,390)
 await bad.click('#learnnav [data-act=room]')
 await bad.fill('[name=room]',link.split('#')[1].split('-')[0]);await bad.fill('[name=pass]','11111111');await bad.fill('[name=nickname]','Denied');await bad.click('#entryForm button')
 await bad.waitForFunction(()=>!document.getElementById('roomHost')?.disabled && document.getElementById('status')?.textContent==='Tekrar dene')
 if(await h.evaluate(()=>state.online)!==2)throw Error('Unexpected admission')
 console.log('Wrong password rejected')
 await h.click('[data-level="B1-B2"]');await h.waitForSelector('[data-level="B1-B2"][aria-pressed=true]')
 await h.click('[data-mode=meaning]');await h.click('#start')
 await p.waitForSelector('.options button')
 await h.locator('.options button').first().click()
 await h.waitForFunction(()=>state.done)
 await p.locator('.options button').first().click();await h.waitForSelector('#next');console.log('Round complete')
 await p.click('#classSave')
 if(!await p.evaluate(()=>JSON.parse(localStorage.getItem('ismailingilizce.study.v1')).review[0].startsWith('B1-B2/word/')))throw Error('Class review missing')
 console.log('Class to notebook OK')
 h.on('dialog',d=>d.accept())
 await h.click('#reset')
 await h.waitForSelector('#copyInvite')
 const other=await page(url)
 await other.click('#createRoom');await other.waitForSelector('#copyInvite')
 if(await other.evaluate(()=>state.online)!==1)throw Error('Isolation')
 console.log('Two independent rooms')
 const q=await page(url,390)
 const [code,pass]=link.split('#')[1].split('-')
 await q.click('#learnnav [data-act=room]')
 await q.fill('[name=room]',code);await q.fill('[name=pass]',pass);await q.fill('[name=nickname]','Can');await q.click('#entryForm button')
 await q.waitForSelector('#playerLevel')
 await h.click('#asManager');await h.waitForFunction(()=>!state.key);await h.click('[data-mode=chain]');await h.click('#start')
 await p.click('#getHint')
 await p.waitForFunction(()=>state.suggestion)
 await p.fill('#chainForm input',await p.evaluate(()=>state.suggestion))
 await p.click('#chainForm button')
 await q.waitForSelector('#getHint')
 console.log('Manual entry and Word Chain OK')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e.message.slice(0,360));process.exitCode=1}).finally(()=>server.close()))
