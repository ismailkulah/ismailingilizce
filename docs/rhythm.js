// 40 ms frames at 16 kHz. Summaries only, never persist samples.
function rhythm(samples,count){
 const frames=[]
 for(let i=0;i+640<=samples.length;i+=640){
  let sum=0
  for(let j=i;j<i+640;j++)sum+=samples[j]**2
  frames.push(Math.sqrt(sum/640))
 }
 const peak=Math.max(...frames),gate=Math.max(.003,peak*.09)
 const first=frames.findIndex(x=>x>=gate),last=frames.findLastIndex(x=>x>=gate)
 if(first<0||last-first<5||count<3)return null
 let gap=0,silent=0,pauses=0
 const notes=[]
 for(let f=first;f<=last;f++){
  if(frames[f]<gate){gap++;continue}
  if(gap>=10){silent+=gap;pauses++}
  gap=0
  const offset=f*640
  let best=.62,hz=0
  for(let lag=40;lag<=220;lag+=2){
   let a=0,b=0,c=0
   for(let j=0;j<410;j+=2){
    const x=samples[offset+j],y=samples[offset+j+lag]
    a+=x*x;b+=y*y;c+=x*y
   }
   const corr=c/Math.sqrt(a*b)
   if(corr>best){best=corr;hz=16000/lag}
  }
  if(hz)notes.push(hz)
 }
 const median=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)]
 const shift=notes.length<6?null:12*Math.log2(median(notes.slice(-3))/median(notes.slice(-6,-3)))
 const length=last-first+1
 return {flow:Math.round(100*(1-silent/length)),pauses,seconds:(length*.04).toFixed(1),
 tone:shift===null?'Belirsiz':shift>1.5?'Yükseliyor ↗':shift< -1.5?'Alçalıyor ↘':'Dengeli →',
 emphasis:Math.round((frames.indexOf(peak)-first)*100/(length-1))}
}
