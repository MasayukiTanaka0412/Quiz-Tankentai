// 「木もれ日のさんぽ」 96 BPM, 16 bars. All pitches are synthesized locally.
const music=(()=>{
 let ctx,master,timer,beat,next,enabled=false
 const chords=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,65],
 [40,47,55,62],[45,52,60,67],[38,45,53,60],[43,50,57,65],
 [41,48,57,64],[40,47,55,62],[38,45,53,60],[43,50,59,65],
 [45,52,60,67],[41,48,57,64],[43,50,59,65],[48,55,62,64]]
 const tune=[
 [76,0,79,0,74,76,0,0],[72,0,0,69,71,72,0,0],
 [69,72,0,0,76,0,74,0],[71,0,0,0,0,67,69,71],
 [74,0,71,0,67,0,0,0],[69,0,72,76,0,0,72,0],
 [65,0,69,0,74,72,0,69],[71,0,0,0,0,0,0,0],
 [72,0,76,0,81,0,79,76],[74,0,0,71,0,67,0,0],
 [69,0,0,72,77,0,76,0],[74,0,71,0,0,0,67,0],
 [72,0,0,0,76,0,79,0],[81,0,76,0,72,69,0,0],
 [67,0,71,74,0,0,69,71],[72,0,0,0,0,0,0,0]]
 function tone(n,t,d,vol,bright=0){
  const f=440*2**((n-69)/12)
  function partial(k,v,duration){
   const osc=ctx.createOscillator(),g=ctx.createGain()
   osc.frequency.value=f*k
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012)
   g.gain.exponentialRampToValueAtTime(.0001,t+duration)
   osc.connect(g).connect(master);osc.start(t);osc.stop(t+duration+.01)
  }
  partial(1,vol,d);if(bright){partial(2,vol*bright,d*.55);partial(3.98,vol*.08,d*.22)}
 }
 function schedule(){
  const now=ctx.currentTime
  if(next<now-.2)next=now+.03
  while(next<now+.15){
   const i=beat%8,m=Math.floor(beat/8)%16,c=chords[m],t=next+(i%2?.022:0)
   if(i===0||i===4)tone(c[i===0?0:1],t,1.15,.105,.24)
   if(i===2||i===6)c.slice(1).forEach((n,j)=>tone(n,t+j*.018,.64,.033,.18))
   if(tune[m][i])tone(tune[m][i],t,.84,.072,.31)
   if(i%2===0)tone(c[2]+12,t,.105,.009,.13)
   beat=(beat+1)%128;next+=60/96/2
  }
 }
 async function play(on){
  enabled=on
  if(!on){
   clearInterval(timer);timer=null
   if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.025)
   return
  }
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)()
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
  }
  await ctx.resume()
  if(!enabled||timer)return
  master.gain.setTargetAtTime(.46,ctx.currentTime,.06)
  beat=0;next=ctx.currentTime+.025;schedule();timer=setInterval(schedule,55)
 }
 return {play}
})()
