const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs')
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 if(!/^[a-zA-Z0-9._/-]+$/.test(name)||name.includes('..')||!fs.existsSync('docs/'+name)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml'})[name.split('.').pop()]||'application/octet-stream')
 fs.createReadStream('docs/'+name).pipe(res)
})
async function test(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]})
 try{
 const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'
 const p=await browser.newPage({viewport:{width:1280,height:850}})
 const errors=[]
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 const act=k=>p.click('[data-act="'+k+'"]:visible')
 const db=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ismailingilizce.study.v1')))
 const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await p.goto(url)
 await p.waitForSelector('.hero')
 await fits()
 if(process.env.SHOTS)await p.screenshot({path:'/private/tmp/study-desk.png'})
 await p.setViewportSize({width:390,height:844});await fits()
 if(process.env.SHOTS)await p.screenshot({path:'/private/tmp/study-phone.png'})
 await act('book');await p.fill('#lookup','apple')
 assert.equal(await p.locator('#entries article').count(),1)
 await p.click('.keep');await act('filter')
 await act('stars')
 await p.click('.answers button:has-text("elma")');await act('next')
 assert.equal((await db()).stars.length,1)
 await act('stats');await p.click('[data-goal="10"]')
 await p.click('#learnnav [data-act=home]')
 await act('daily')
 await p.locator('.answers button').first().click()
 await p.reload()
 await act('daily')
 await act('next')
 assert.equal((await db()).draft.index,1)
 await p.click('#learnnav [data-act=home]')
 p.on('dialog',d=>d.accept())
 for(const band of ['B1-B2','C1-C2','A1-A2']){
   await p.selectOption('#studyBand',band)
   for(const k of ['word','grammar','read','talk','listen','order','write','voice']){
     await act(k);await fits()
     if(k==='voice'&&band==='A1-A2'){
       await p.uncheck('#autoScore');await act('record');await p.waitForSelector('#recording:text("Sesin kaydediliyor")')
       await p.waitForTimeout(350);await act('record');await p.waitForSelector('audio')
       assert(await p.locator('audio').evaluate(a=>a.src.startsWith('blob:')))
     }
     if(k==='write'){await p.fill('#typing input','xyzxyz');await p.click('#typing button')}
     else if(k==='order'){while(await p.locator('#tiles button:enabled').count())await p.locator('#tiles button:enabled').first().click();await act('check')}
     else if(k!=='voice')await p.locator('.answers button').first().click()
     if(k!=='voice'){await p.waitForSelector('.why');await fits()}
     await act('next')
     await p.click('#learnnav [data-act=home]')
   }
 }
 await act('retry');assert.equal((await db()).draft.kind,'retry')
 await act('stats');await fits()
 assert.equal((await db()).goal,10)
 assert.deepEqual(errors,[])
 console.log('Study tests passed: 3 levels, 8 modes, notebook, progress, resume, review')
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
