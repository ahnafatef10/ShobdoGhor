// Water effects: droplets splash where the screen is touched, and a drip falls from the header now and then.
const Water=(()=>{
const cv=document.getElementById('fx'),g=cv.getContext('2d'),root=document.documentElement
let drops=[],running=false,dpr=1
const on=()=>!root.classList.contains('still')
function size(){dpr=Math.min(devicePixelRatio||1,2);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr}
addEventListener('resize',size);size()
function rgb(){
  if(document.querySelector('#splash:not(.gone)'))return'214,228,255'   // light drops on the blue opening screen
  return root.classList.contains('dark')?'140,190,255':'47,110,235'}
function splash(x,y,power=1){
  if(!on()||root.classList.contains('booting'))return
  const n=Math.round(8*power)
  for(let i=0;i<n;i++){const d=-Math.PI/2+(Math.random()-.5)*2.4,v=(.12+Math.random()*.2)*power
    drops.push({x,y,vx:Math.cos(d)*v,vy:Math.sin(d)*v,r:1.6+Math.random()*2.4,t:0,life:480+Math.random()*260})}
  start()
}
function start(){if(drops.length>120)drops.splice(0,drops.length-120)
  if(!running){running=true;let last=performance.now()
    const step=now=>{const dt=Math.min(now-last,40);last=now;draw(dt);if(drops.length)requestAnimationFrame(step);else{running=false;g.clearRect(0,0,cv.width,cv.height)}}
    requestAnimationFrame(step)}}
function draw(dt){
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,innerWidth,innerHeight);const c=rgb()
  drops=drops.filter(d=>(d.t+=dt)<d.life)
  for(const d of drops){d.vy+=.0011*dt;d.x+=d.vx*dt;d.y+=d.vy*dt
    const a=1-d.t/d.life,ang=Math.atan2(d.vy,d.vx)
    g.save();g.translate(d.x,d.y);g.rotate(ang);g.fillStyle=`rgba(${c},${a*.85})`
    g.beginPath();g.moveTo(-d.r*3,0);g.quadraticCurveTo(-d.r,-d.r,0,-d.r);g.arc(0,0,d.r,-Math.PI/2,Math.PI/2);g.quadraticCurveTo(-d.r,d.r,-d.r*3,0);g.fill();g.restore()}
}
addEventListener('pointerdown',e=>splash(e.clientX,e.clientY,.85),{passive:true})
// a drop forms under the header now and then, falls and splashes
const head=document.querySelector('header')
function drip(){
  if(on()&&!root.classList.contains('booting')&&!document.hidden&&scrollY<40){
    const d=document.createElement('i'),x=24+Math.random()*(innerWidth-48);d.className='drip';d.style.left=x+'px';head.append(d)
    setTimeout(()=>{d.remove();const b=head.getBoundingClientRect();splash(x,b.bottom+94,.5)},1680)}
  setTimeout(drip,3200+Math.random()*2600)
}
setTimeout(drip,2200)
return{splash}
})()
