// Align the entire sound stream to a sequence of words, allowing dictionary
// alternatives. Each cell records the cheapest edit path to that boundary.
function comparePhones(text, heard, dictionary) {
 const words=text.match(/[a-z']+/gi)
 const alts=words.map(w=>dictionary[w.toLowerCase()].map(s=>s.split(' ')))
 const substitution=(a,b)=>a===b?0:
   ['AA AO','AH IH','T D','IY IH','UH UW','AE EH','S Z','V F','DH TH','ER R'].some(group=>{
     const pair=group.split(' ')
     return pair.includes(a)&&pair.includes(b)
   }) ? .6 : 1
 let prior=Array.from({length:heard.length+1},(_,j)=>({cost:j,start:0}))
 const paths=[]
 for(const variants of alts){
   const best=[]
   for(const target of variants){
     let row=prior.map(({cost},j)=>({cost,start:paths.length?j:0}))
     for(const phone of target){
       const next=[{cost:row[0].cost+1,start:row[0].start}]
       for(let j=1;j<=heard.length;j++){
         const replace=row[j-1].cost+substitution(phone,heard[j-1])
         const skip=row[j].cost+1,add=next[j-1].cost+1
         const cost=Math.min(replace,skip,add)
         const start=(cost===replace?row[j-1]:cost===skip?row[j]:next[j-1]).start
         next.push({cost,start})
       }
       row=next
     }
     row.forEach(({cost,start},j)=>{
       if(!best[j]||cost<best[j].cost)best[j]={cost,start,length:target.length,target}
     })
   }
   paths.push(best);prior=best
 }
 let end=heard.length, total=0
 const items=[]
 for(let i=words.length-1;i>=0;i--){
   const {cost,start,length,target}=paths[i][end]
   const delta=cost-(i?paths[i-1][start].cost:0)
   const score=Math.max(0,Math.round(100*(1-delta/length)))
   const sounds=heard.slice(start,end)
   const focus=sounds.length===length?target.find((x,j)=>sounds[j]!==x):null
   items.unshift({word:words[i],score,missing:start===end,focus})
   total+=length;end=start
 }
 const score=Math.max(0,Math.round(100*(1-prior[heard.length].cost/total)))
 return {score,items}
}
if(typeof module!=='undefined')module.exports=comparePhones
