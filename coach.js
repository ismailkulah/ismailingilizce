const Coach=(()=>{
 let worker,job,timeout
 function cancel(){
   clearTimeout(timeout)
   if(worker)worker.terminate()
   worker=null;job=null
 }
 function fail(){
   job?.finish({error:'Bu cihazda analiz tamamlanamadı. Kaydını dinleyip tekrar deneyebilirsin.'})
   cancel()
 }
 function analyze(blob,text,finish){
   if(job)cancel()
   const current=job={finish}
   const status=$('feedback')
   status.textContent='Ses hazırlanıyor…'
   timeout=setTimeout(fail,240000)
   ;(async()=>{
     const ctx=new OfflineAudioContext(1,1,16000)
     const decoded=await ctx.decodeAudioData(await blob.arrayBuffer())
     if(job!==current)return
     const audio=decoded.getChannelData(0).slice()
     if(!worker){
       worker=new Worker('./voice-worker.js?v=lab1')
       worker.onerror=fail
       worker.onmessage=({data})=>{
         if(!job)return
         if(data.status){$('feedback').textContent=data.status;return}
         clearTimeout(timeout)
         const cb=job.finish
         job=null
         cb(data)
       }
     }
     worker.postMessage({audio,text},[audio.buffer])
   })().catch(()=>{if(job===current)fail()})
 }
 function render(q,result){
   const previous=q.scores.at(-1)
   q.scores.push(result.score)
   const diff=result.score-previous
   const weak=result.items.filter(item=>item.score<80)
   const panel=$('feedback')
   panel.innerHTML=`<div class="rating"><strong>${result.score}<span> / 100</span></strong>
   <div><b>${weak.length?weak.length+' kelimeyi çalış':'Güzel eşleşme!'}</b><br>${q.scores.length}. deneme${previous==null?'':' · '+(diff>0?'+':'')+diff+' puan'}</div></div>
   <div class="spokenWords">${result.items.map(({word,score,missing},i)=>
     `<button lang="en" data-hear="${i}" class="${score<80?'again':'good'}">${score<80?'↻':'✓'} ${esc(word)}<span>${missing?'Duyulmadı':score+'/100'}</span></button>`).join('')}</div>
   <p>Örneğini dinlemek için kelimeye dokun.${weak.length?' Turuncu kelimeleri tekrar dene.':''}</p>
   ${weak.map(item=>`<div class="coachRow"><b lang="en">${esc(item.word)}</b><button data-slower="${result.items.indexOf(item)}">▶ Yavaş</button>${q.id?`<button data-drill="${result.items.indexOf(item)}">Tek çalış</button>`:''}</div>`).join('')}
   <p class="fine">Puan ses benzerliğini tahmin eder. Aksan, bağlanan sesler ve gürültü sonucu etkileyebilir.</p>`
   panel.insertAdjacentHTML('beforeend',Practice.report(result))
   q.words=result.items
   panel.scrollIntoView({block:'nearest'})
 }
 return {analyze,cancel,render}
})()
