const select=s=>document.querySelector(s)
const cover=select('#cover'),main=select('main'),play=select('#play')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function countdown(){
 const t=Math.max(0,Math.floor((Date.parse('2027-01-10T19:00:00+02:00')-Date.now())/1000))
 select('#count').innerHTML=[86400,3600,60,1].map((unit,i)=>'<div><b>'+String(Math.floor(t/unit)%[Infinity,24,60,60][i]).padStart(2,'0')+'</b>'+['يوم','ساعة','دقيقة','ثانية'][i]+'</div>').join('')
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
for(const event of ['pointerdown','wheel','keydown'])addEventListener(event,e=>{if(frame&&e.target!==play)toggle(false)},{passive:true})
cover.onclick=()=>{
 cover.inert=true;cover.classList.add('open')
 setTimeout(()=>{
 cover.hidden=true;main.inert=false;document.body.classList.remove('closed')
 toggle(!reduced.matches)
 },reduced.matches?0:1850)
}
select('#back').onclick=()=>{
 toggle(false);scrollTo(0,0);main.inert=true
 document.body.classList.add('closed')
 cover.classList.remove('open');cover.inert=false;cover.hidden=false
 select('#seal').focus({preventScroll:true})
}
history.scrollRestoration='manual'

// Start at staggered points in the fall so the envelope is already sparkling.
const glitter=document.createElement('div')
glitter.className='glitter'
glitter.setAttribute('aria-hidden','true')
for(let i=0;i<85;i++){
 const fleck=document.createElement('i')
 const depth=Math.random()
 const duration=10+(1-depth)*14
 fleck.style.cssText=`
  left:${Math.random()*100}%;
  --size:${.22+depth*.45}cqw;
  --drift:${Math.random()*10-5}cqw;
  --fall:${duration}s;
  --pulse:${2+Math.random()*3.5}s;
  --offset:-${duration*Math.random()}s;
 `
 glitter.append(fleck)
}
cover.append(glitter)
main.insertBefore(glitter.cloneNode(true),play)
