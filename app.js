const select=s=>document.querySelector(s)
const cover=select('#cover'),main=select('main'),play=select('#play')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const weddingTime=Date.parse('2027-01-10T20:00:00+02:00')
const fields=document.querySelectorAll('#count b')
function countdown(){
 const t=Math.max(0,Math.floor((weddingTime-Date.now())/1000))
 const values=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60]
 fields.forEach((field,i)=>{
  const digits=String(values[i]).padStart(2,'0')
  if(field.textContent!==digits)field.textContent=digits
 })
}
countdown();setInterval(countdown,1000)
let frame,last,pos
function scrollStep(time){
 pos+=Math.min(time-last,60)*.034;last=time
 scrollTo(0,pos)
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-1)return toggle(false)
 frame=requestAnimationFrame(scrollStep)
}
function toggle(on){
 cancelAnimationFrame(frame);frame=0
 play.textContent=on?'Ⅱ':'▶'
 play.setAttribute('aria-label',on?'إيقاف التمرير':'تشغيل التمرير')
 if(on){
 pos=scrollY+innerHeight>=document.documentElement.scrollHeight-1?0:scrollY
 last=performance.now();frame=requestAnimationFrame(scrollStep)
 }
}
play.onclick=()=>toggle(!frame)
const song=select('#song'),music=select('#music')
function syncMusic(){
 const active=!song.paused && !song.error
 music.classList.toggle('playing',active)
 music.setAttribute('aria-label',active?'إيقاف الموسيقى':'تشغيل الموسيقى')
}
for(const event of ['playing','pause','error'])song.addEventListener(event,syncMusic)
function startMusic(){
 try {
  if(song.error)song.load()
  const attempt=song.play()
  if(attempt)attempt.catch(syncMusic)
 } catch { syncMusic() }
}
music.onclick=()=>song.paused?startMusic():song.pause()
for(const event of ['pointerdown','wheel','keydown'])addEventListener(event,e=>{
 if(frame&&!play.contains(e.target)&&!music.contains(e.target))toggle(false)
},{passive:true})
cover.onclick=()=>{
 if(cover.classList.contains("open"))return
 startMusic()
 cover.inert=true;cover.classList.add('open')
 setTimeout(()=>{
 cover.hidden=true;main.removeAttribute("inert");scrollTo(0,0);document.body.classList.remove('closed')
 toggle(!reduced.matches)
 },reduced.matches?0:1850)
}
select('#back').onclick=()=>{
 song.pause();song.currentTime=0
 toggle(false);scrollTo(0,0);main.setAttribute("inert","")
 document.body.classList.add('closed')
 cover.classList.remove('open');cover.inert=false;cover.hidden=false
 select('#seal').focus({preventScroll:true})
}
if('scrollRestoration' in history)history.scrollRestoration='manual'
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){song.pause();toggle(false)}
})

// Start at staggered points in the fall so the envelope is already sparkling.
const glitter=document.createElement('div')
glitter.className='glitter'
glitter.setAttribute('aria-hidden','true')
const fleckCount=reduced.matches?0:(navigator.hardwareConcurrency<=4?48:85)
for(let i=0;i<fleckCount;i++){
 const fleck=document.createElement('i')
 const depth=Math.random()
 const duration=10+(1-depth)*14
 fleck.style.cssText=`
  left:${Math.random()*100}%;
  --size:calc(${.22+depth*.45} * var(--u));
  --drift:calc(${Math.random()*10-5} * var(--u));
  --fall:${duration}s;
  --pulse:${2+Math.random()*3.5}s;
  --offset:-${duration*Math.random()}s;
 `
 glitter.append(fleck)
}
cover.append(glitter)
main.insertBefore(glitter.cloneNode(true),play)
