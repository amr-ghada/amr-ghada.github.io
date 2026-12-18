const texture=document.createElement('canvas')
texture.width=texture.height=180
const ctx=texture.getContext('2d')
for(let i=0;i<32400;i++){
 ctx.fillStyle=Math.random()<.5?'#20090022':'#ffffff26'
 ctx.fillRect(i%180,Math.floor(i/180),1,1)
}
document.documentElement.style.setProperty('--grain','url('+texture.toDataURL()+')')

// Botanical engraving
function garden(c){
 const g=c.getContext('2d')
 g.scale(3,3)
 const red=c.closest('#cover, #date');g.strokeStyle=red?'#ffdc95':'#88613499';g.lineWidth=.52;g.fillStyle=red?'#190004':'#fbf7ee'
 function line(s,fill=false){let path=new Path2D(s);if(fill)g.fill(path);g.stroke(path)}
 function leaf(x,y,a,l){
 g.save();g.translate(x,y);g.rotate(a);g.scale(l/40,l/40)
 line('M0 0Q4 -15 40 -6Q20 10 0 0Z',true)
 line('M0 0Q14 -4 40 -6')
 for(let i=4;i<29;i+=4)line('M'+i+' '+(-i*.19)+'l6 -4m-6 4l6 4')
 g.restore()
 }
 function flower(x,y,r){
 g.save();g.translate(x,y);g.scale(r/40,r/40)
 for(let k=0;k<6;k++){
 const n=8-k
 for(let i=0;i<n;i++){
 g.rotate(2*Math.PI/n)
 line('M-20 0Q-31 -18 -21 -32C-17 -44 -10 -37 -3 -41C10 -47 25 -35 21 -20Q19 -4 0 5Z',true)
 for(let j=-17;j<20;j+=3)line('M0 0Q'+j+' -14 '+j+' '+(-29+Math.sin(j)*4))
 }
 g.scale(.76,.76);g.rotate(.52)
 }
 g.restore()
 }
 for(let side=0;side<2;side++){
 g.save();if(side){g.translate(400,0);g.scale(-1,1)}
 line('M-4 1Q26 82 5 202M8 14Q78 43 183 8M10 104Q45 72 99 79M70 28Q92 50 147 52')
 for(let i=0;i<7;i++){
 leaf(15-i*i*.23,84+i*16,1-i*.09,50-i*4)
 leaf(76+i*13,28-i*2,i%2?.48:-.78,37-i*2)
 }
 ;[[37,68,.79,47],[45,70,-.53,38],[60,78,.32,49],[84,44,.35,39],[28,81,1.26,53],[6,125,2,40]].forEach(p=>leaf(...p))
 flower(78,30,23);flower(10,80,25);flower(21,16,46)
 g.restore()
 }
}
document.querySelectorAll('.flora').forEach(garden)

// Model the soft rim and raised calligraphy as a height field.
const wax=document.querySelector('#wax'),w=wax.getContext('2d')
function castSeal(){
 const n=wax.width, size=n*n
 // Each crossing belongs to the upper ribbon, keeping the ridges separate.
 const ribbons=[
 'M628 338 C635 369 562 361 554 410 Q550 434 565 461 L572 456 C547 410 580 407 613 391 Q646 374 632 338Z M631 462 C632 499 546 482 556 553 Q558 571 569 589 L576 583 C542 519 649 536 636 465Z',
 'M657 378 C646 443 555 426 518 508 C462 614 612 656 581 787 C673 673 467 546 537 498 C579 458 666 456 661 378Z',
 'M659 508 C639 578 547 553 516 643 C475 737 624 794 573 903 Q579 905 586 894 C669 775 473 673 553 617 C600 582 662 580 664 509Z',
 'M584 303 Q598 319 614 330 L588 362 Q575 346 557 334Z'
 ]
 const relief=new Float32Array(size)
 for(const shape of ribbons){
  w.clearRect(0,0,n,n)
  w.save();w.setTransform(.51,0,0,.51,-61,-88)
  w.fill(new Path2D(shape));w.restore()
  const mask=w.getImageData(0,0,n,n).data,d=new Float32Array(size)
  for(let i=n;i<size;i++)if(mask[4*i+3]>110)d[i]=Math.min(d[i-1]+1,d[i-n]+1,d[i-n-1]+1.414,d[i-n+1]+1.414)
  for(let i=size-n-1;i>=0;i--)if(d[i]){
   d[i]=Math.min(d[i],d[i+1]+1,d[i+n]+1,d[i+n+1]+1.414,d[i+n-1]+1.414)
   relief[i]=1.9+1.65*Math.sqrt(d[i])+.25*d[i]+relief[i]*.23
  }
 }
 const data=w.createImageData(n,n),p=data.data,H=new Float32Array(size)
 const {sin,cos,exp,sqrt}=Math
 let seed=17
 function noise(){seed=seed*16807%2147483647;return seed/2147483647-.5}
 for(let i=0;i<size;i++){
  const x=i%n-220,y=Math.floor(i/n)-220,a=Math.atan2(y,x)
  const edge=Math.hypot(x*.54/0.51,y)-194-4*sin(7*a)-3*cos(11*a)-2*sin(17*a)+3*cos(4*a)
  const t=Math.hypot((x-8)*1.1,y)-161
  const rim=exp(-((t-16-2*sin(7*a))**2)/150)
  H[i]=edge>0?-30:9*sqrt(Math.min(1,-edge/13))+16*rim+2.3*exp(-(t*t)/9)+relief[i]+noise()*(relief[i]?.16:.64)+rim*(sin(x*.24+y*.08)+cos(.15*y))
 }
 for(let i=0;i<size;i++){
  if(H[i]<0)continue
  const x=(H[i+1]-H[i-1])/2,y=(H[i+n]-H[i-n])/2
  const l=(.42*x+.73*y+.54)/sqrt(1+x*x+y*y)
  const shadow=Math.max(0,relief[i-2*n-1]-relief[i],relief[i-4*n-2]-relief[i]-1)
  const gleam=Math.max(0,l)**7+(relief[i]?.72*Math.max(0,(.84*x+.21*y+.50)/sqrt(1+x*x+y*y))**6:0)
  let b=.47+.72*l+.89*gleam+.07*sin(i%n*.047+Math.floor(i/n)*.036)+noise()*.13
  b*=exp(-shadow*.16)
  const shine=Math.max(0,b-1)
  p.set([195*b+20,135*b+5+shine*92,58*b+shine*188,255],4*i)
 }
 w.putImageData(data,0,0)
}
castSeal()
