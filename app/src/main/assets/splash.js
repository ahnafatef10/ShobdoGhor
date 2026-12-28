// Opening animation: a drop falls, the logo blooms where it lands, the name rises, ক and A trade places,
// then the blue drains up into the header and the name takes its place there.
(()=>{
const sp=document.getElementById('splash');if(!sp)return
const one=s=>sp.querySelector(s),title=document.querySelector('header .bar b')
let started=false,leaving=false,finished=false,timers=[],intro=[]
const later=(f,ms)=>timers.push(setTimeout(f,ms))
function done(){
  if(finished)return;finished=true
  timers.forEach(clearTimeout);title.style.visibility='';sp.remove();document.documentElement.classList.remove('booting')
  if(window.A&&A.splashDone)A.splashDone()
}
if(document.documentElement.classList.contains('still'))return done()
title.style.visibility='hidden'

const play=(el,frames,o)=>{const a=el.animate(frames,Object.assign({fill:'both'},o));intro.push(a);return a}
const out='cubic-bezier(.16,1,.3,1)'
function start(){
  if(started||leaving)return;started=true
  const h=innerHeight,HIT=380
  play(one('.sp-drop'),[
    {opacity:0,transform:`translateY(${-h*.45}px) rotate(45deg) scale(.7)`},
    {opacity:1,offset:.2},
    {opacity:1,offset:.97},
    {opacity:0,transform:'translateY(0px) rotate(45deg) scale(1)'}
  ],{duration:HIT,easing:'cubic-bezier(.55,0,1,.5)'})
  // the logo blooms out of the point where the drop lands
  play(one('.sp-mark'),[
    {opacity:0,transform:'scale(.2,.2)'},{opacity:1,transform:'scale(.7,.66)',offset:.18},{opacity:1,transform:'scale(1.12,.96)',offset:.45},
    {opacity:1,transform:'scale(.95,1.04)',offset:.72},{opacity:1,transform:'scale(1,1)'}
  ],{duration:520,delay:HIT,easing:'ease-out'})
  play(one('.sp-lift'),[{transform:'translateY(0px)'},{transform:'translateY(-52px)'}],{duration:640,delay:760,easing:'cubic-bezier(.3,1.35,.5,1)'})
  sp.querySelectorAll('.sp-ring').forEach((r,i)=>play(r,[
    {opacity:0,transform:'scale(.6)'},{opacity:.42-i*.1,offset:.15},{opacity:0,transform:`scale(${2.3+i*.35})`}
  ],{duration:1100,delay:HIT+i*130,easing:'cubic-bezier(.2,.6,.3,1)'}))
  // droplets thrown up by the impact
  const bits=sp.querySelectorAll('.sp-bit')
  bits.forEach((b,i)=>{
    const side=i/(bits.length-1)*2-1,x=side*(95+(i%3)*22),up=70+(i*37%60),s=.6+(i%4)*.18
    play(b,[{opacity:0,transform:`translate(0px,0px) scale(${s})`,easing:'cubic-bezier(.2,.7,.5,1)'},
      {opacity:.95,offset:.08},{opacity:.9,transform:`translate(${x*.6}px,${-up}px) scale(${s})`,offset:.48,easing:'cubic-bezier(.5,0,.9,.6)'},
      {opacity:0,transform:`translate(${x}px,${40-up*.3}px) scale(${s*.5})`}],{duration:620,delay:HIT})
  })
  play(one('.sp-glow'),[{opacity:0},{opacity:1}],{duration:700,delay:HIT})
  play(one('.sp-word'),[{opacity:1,transform:'translateY(105%)'},{opacity:1,transform:'none'}],{duration:620,delay:860,easing:out})
  play(one('.sp-tag'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:460,delay:1060,easing:out})
  // ক turns into A and back: the two languages of the dictionary
  const T=1850
  const flip=(el,keys)=>play(el,keys.map(([ms,s])=>({transform:`scaleX(${s})`,offset:ms/T,easing:'ease-in-out'})),{duration:T})
  flip(one('.sp-ka'),[[0,1],[1100,1],[1220,0],[1600,0],[1720,1],[T,1]])
  flip(one('.sp-en'),[[0,0],[1220,0],[1340,1],[1480,1],[1600,0],[T,0]])
  later(leave,2000)
}

// text box of an element, not of its (wider) container
const textBox=el=>{const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect()}
function leave(){
  if(leaving||finished)return;leaving=true
  try{
    timers.forEach(clearTimeout);timers=[]
    intro.forEach(a=>a.finish())
    const word=one('.sp-word'),panel=one('.sp-panel'),lift=one('.sp-lift')
    // skipped before the intro began: put the name where the intro would have left it
    word.style.opacity=1
    const head=document.querySelector('header').offsetHeight
    sp.classList.add('gone')
    const D=720,ease='cubic-bezier(.76,0,.18,1)',go=(el,frames,o)=>el.animate(frames,Object.assign({duration:D,easing:ease,fill:'forwards'},o))
    const from=textBox(word),to=textBox(title),box=word.getBoundingClientRect()
    word.style.transformOrigin=`${from.left+from.width/2-box.left}px ${from.top+from.height/2-box.top}px`
    go(word,[{transform:'none'},{transform:`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(${to.width/from.width})`}])
    go(panel,[{transform:'translateY(0)'},{transform:`translateY(${head-innerHeight}px)`}])
    // gone before the name travels past it
    const at=started?'translateY(-52px)':'translateY(0px)'
    go(lift,[{opacity:started?1:0,transform:at+' scale(1)'},{opacity:1,transform:at+' scale(.6)',offset:.55},{opacity:0,transform:at+' scale(.2)'}],{duration:240,easing:'cubic-bezier(.5,0,.8,.4)'})
    go(one('.sp-glow'),[{opacity:started?1:0},{opacity:0}],{duration:380,easing:'linear'})
    go(one('.sp-tag'),[{opacity:started?1:0},{opacity:0}],{duration:180})
    // the home page is already built: it only has to rise as the water moves off it
    const main=document.getElementById('M')
    main.classList.remove('enter')
    main.animate([{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],{duration:560,delay:200,easing:out,fill:'backwards'})
    later(()=>go(panel,[{opacity:1},{opacity:0}],{duration:200,easing:'linear'}),D)
    later(done,D+210)
  }catch(e){done()}
}
sp.addEventListener('click',leave)
// move only once the home page is loaded and drawn and the Bangla font is in, so nothing stalls the animation
const begin=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(start,80)))
Promise.all([window.ready,document.fonts.load('44px H','শব্দঘর')]).then(begin,begin)
setTimeout(begin,3000)
})()
