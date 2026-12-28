const D={},W={},POS={n:'noun (বিশেষ্য)',v:'verb (ক্রিয়া)',a:'adjective (বিশেষণ)',r:'adverb (ক্রিয়া বিশেষণ)',
ph:'phrase (বাক্যাংশ)',pv:'proverb (প্রবাদ)',pp:'prepositional phrase',p:'preposition (অব্যয়)',i:'interjection (আবেগসূচক)',ap:'appropriate preposition',o:'other'}
var BN
function L(k,o){D[k]=o}
const $=s=>document.querySelector(s),root=document.documentElement,M=$('#M'),q=$('#q'),N=$('#N')
const load=n=>W[n]||(W[n]=new Promise((ok,no)=>{const s=document.createElement('script');s.src='d/'+n+'.js';s.onload=ok;s.onerror=()=>{delete W[n];no()};document.head.append(s)}))
const key=w=>/^[a-z]/.test(w)?w[0]:'_',get=k=>load(k).then(()=>D[k])
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
const to=w=>'#w/'+encodeURIComponent(w)
const sub=e=>e?e[0]||(e[1][0]||[])[1]||'':''
const store=k=>{try{return JSON.parse(localStorage[k]||'[]')}catch(e){return[]}}
const pref=(k,d)=>{try{return localStorage[k]||d}catch(e){return d}}
const num=n=>n.toLocaleString('en-US')
const say=w=>`<button class=press data-s="${esc(w)}" aria-label="শুনুন">🔊</button>`
const row=(w,s,ex)=>`<div class="c row press reveal"><a href="${to(w)}"><b>${esc(w)}</b><small>${esc(s||'')}</small>${ex?`<i>${esc(ex)}</i>`:''}</a>${say(w)}</div>`
const loading='<div class=drops><i></i><i></i><i></i></div>'

/* ---------- theme and animation settings ---------- */
const mq=matchMedia('(prefers-color-scheme: dark)')
const systemDark=()=>window.A&&A.systemDark?A.systemDark():mq.matches
const mode=()=>pref('theme','light')
function paint(){
  const dark=mode()=='dark'||mode()=='system'&&systemDark()
  root.classList.toggle('dark',dark);$('#t').textContent=dark?'☀️':'🌙'
  if(window.A&&A.theme)A.theme(dark)
  document.querySelectorAll('#theme button').forEach((b,i)=>{if(b.dataset.th==mode())$('#theme i').style.transform=`translateX(${i*100}%)`})
}
// the new theme spreads from the finger like water
function setTheme(m,x,y){
  const change=()=>{localStorage.theme=m;paint()}
  if(!document.startViewTransition||root.classList.contains('still'))return change()
  const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))
  document.startViewTransition(change).ready.then(()=>{
    root.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:750,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'})
    ;[0,160,320].forEach(t=>setTimeout(()=>Water.splash(x,y,1.6),t))}).catch(()=>{})
}
window.onSystemTheme=paint
mq.addEventListener&&mq.addEventListener('change',paint)
function setAnim(v){
  localStorage.anim=v;root.classList.toggle('still',v=='off')
  document.querySelectorAll('#anim button').forEach((b,i)=>{if(b.dataset.an==v)$('#anim i').style.transform=`translateX(${i*100}%)`})
}

/* ---------- cards appear as they scroll into view ---------- */
const seen=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return
  const el=e.target;seen.unobserve(el);el.style.transitionDelay=Math.min(n++,10)*45+'ms';el.classList.add('in')
  setTimeout(()=>{el.classList.remove('reveal','in');el.style.transitionDelay=''},1100)})})
const watch=el=>el.querySelectorAll('.reveal:not(.in)').forEach(c=>seen.observe(c))
function show(html){
  M.innerHTML=html;watch(M)
  M.classList.remove('enter');void M.offsetWidth;M.classList.add('enter')
}

/* ---------- list pages ---------- */
const POPULAR={idioms:new Map(IDIOMS.map(i=>[i[0],i])),preps:new Map(PREPS.map(p=>[p[0],p]))}
const PAGES={
  idioms:{title:'Idioms',tabs:[['popular','জনপ্রিয়',()=>IDIOMS.map(i=>i[0])],['all','সব Idioms',()=>LISTS.idioms_all]]},
  preps:{title:'Prepositions',tabs:[['popular','Appropriate',()=>PREPS.map(p=>p[0])],['all','Phrases & Verbs',()=>LISTS.preps_all]]},
  gre:{title:'GRE Words',tabs:[['core','Core GRE',()=>LISTS.gre_core],['adv','Advanced',()=>LISTS.gre_adv]]}}
const state={}
let token=0,more=null
function listPage(r,tab){
  const P=PAGES[r],t=Math.max(0,P.tabs.findIndex(x=>x[0]==tab)),[id,,source]=P.tabs[t]
  const S=state[r+id]||(state[r+id]={f:'',l:'',n:40,y:0}),all=source(),az=all.length>600
  show(`<h1>${P.title}</h1><div class=tabs id=tabs><i style="transform:translateX(${(tab&&state.from===r?1-t:t)*100}%)"></i>`+
    P.tabs.map(x=>`<button data-tab="${r}/${x[0]}">${x[1]}<small>${num(x[2]().length)}</small></button>`).join('')+`</div>
    <input id=f placeholder="এই তালিকায় খুঁজুন…" autocomplete=off value="${esc(S.f)}">`+
    (az?`<div class=az id=az>${['','a','b','c','d','e','f','g','h','i','j','k','l','m','n','o','p','q','r','s','t','u','v','w','x','y','z'].map(c=>`<button class="press${S.l==c?' on':''}" data-az="${c}">${c?c.toUpperCase():'সব'}</button>`).join('')}</div>`:'')+
    `<p class=muted id=count></p><div id=items></div><div id=end></div>`)
  requestAnimationFrame(()=>{const i=$('#tabs i');if(i)i.style.transform=`translateX(${t*100}%)`})
  state.from=r
  const items=$('#items'),end=$('#end'),mine=++token
  let list=[],done=0,busy=false
  function filter(){
    const f=S.f.trim().toLowerCase()
    list=all.filter(w=>(!S.l||w.replace(/^[^a-z]+/i,'').charAt(0).toLowerCase()==S.l)&&(!f||w.toLowerCase().includes(f)))
    $('#count').textContent=list.length?num(list.length)+' টি':'কিছু পাওয়া যায়নি'
    items.innerHTML='';done=0;busy=false
  }
  async function next(want=40){
    if(busy||done>=list.length||mine!=token)return
    busy=true;const cur=list,part=cur.slice(done,done+want),pop=id=='popular'&&POPULAR[r]
    end.innerHTML=loading
    if(!pop)await Promise.all([...new Set(part.map(key))].map(load))
    if(mine!=token||cur!==list)return
    items.insertAdjacentHTML('beforeend',part.map(w=>{const p=pop&&pop.get(w)
      return p?row(w,p[1],p[2]):row(w,sub(has(D[key(w)],w)&&D[key(w)][w]))}).join(''))
    watch(items);done+=part.length;S.n=Math.max(40,done);end.innerHTML='';busy=false
    if(done<list.length&&end.getBoundingClientRect().top<innerHeight*2)next()
  }
  filter();next(S.n).then(()=>scrollTo(0,S.y))
  more=new IntersectionObserver(es=>es[0].isIntersecting&&next(),{rootMargin:'600px'});more.observe(end)
  const redo=()=>{filter();next()}
  $('#f').oninput=e=>{S.f=e.target.value;redo()}
  if(az)$('#az').onclick=e=>{const c=e.target.closest('[data-az]');if(!c)return;S.l=c.dataset.az
    const old=$('#az .on');old&&old.classList.remove('on');c.classList.add('on');redo()}
  state.cur=S
}

/* ---------- word page ---------- */
async function word(w){
  show(loading)
  const mine=++token,d=await get(key(w));if(mine!=token)return
  if(!has(d,w))return show('শব্দটি পাওয়া যায়নি')
  const e=d[w],x=esc(w),saved=store('saved').includes(w)
  localStorage.recent=JSON.stringify([w,...store('recent').filter(y=>y!=w)].slice(0,50))
  show(`<h1>${x}</h1><button class=press data-s="${x}" data-l=en-GB>🔊 শুনুন (UK)</button><button class=press data-s="${x}" data-l=en-US>🔊 শুনুন (US)</button><button class=press data-v="${x}">${saved?'সংরক্ষিত ✓':'সংরক্ষণ'}</button>`
  +(e[0]?`<div class="c pad hi reveal">${esc(e[0])}</div>`:'')
  +e[1].map(([p,def,ex,y])=>`<div class="c pad reveal"><small class=muted>${POS[p]||''}</small><br>${esc(def)}${ex?`<p><i>Example: ${esc(ex)}</i></p>`:''}${y.length?'<p>Similar: '+y.map(z=>`<a href="${to(z)}">${esc(z)}</a>`).join(', '):''}</div>`).join(''))
}

/* ---------- routing and search ---------- */
function closeDrawer(){N.classList.remove('open')}
async function route(){
  if(state.cur){state.cur.y=scrollY;state.cur=null}   // remember the place in a long list
  more&&more.disconnect();more=null
  closeDrawer();q.value='';scrollTo(0,0)
  const [r,a]=location.hash.slice(1).split('/')
  if(PAGES[r])return listPage(r,a)
  state.from=''
  if(r=='w')return word(decodeURIComponent(a))
  if(r=='about'){token++;return show(`<h1>তথ্যসূত্র</h1><div class="c pad reveal">ইংরেজি সংজ্ঞা ও অনেক বাংলা অর্থ: English Wiktionary-এর অবদানকারীরা (kaikki.org / wiktextract, প্যাকেজ: github.com/stkhat/langle)। লাইসেন্স CC BY-SA 4.0 — creativecommons.org/licenses/by-sa/4.0। এন্ট্রি বাছাই ও বিন্যাস পরিবর্তন করা হয়েছে। এই উৎসের কিছু বাংলা অর্থ AI দিয়ে লেখা।</div>
  <div class="c pad reveal">WordNet 3.0 © 2006 Princeton University।</div>
  <div class="c pad reveal">Core GRE তালিকা হাতে বাছাই করা। Advanced তালিকা শব্দের ব্যবহার-হার দেখে স্বয়ংক্রিয়ভাবে বাছাই করা কম প্রচলিত শব্দ। কোনোটিই ETS-এর অফিসিয়াল তালিকা নয়।</div>`)}
  const mine=++token,day=LISTS.gre_core[Math.floor(Date.now()/864e5)%LISTS.gre_core.length],l=r?store(r):[day]
  await Promise.all(l.map(w=>load(key(w))));if(mine!=token)return
  let h=l.map(w=>row(w,sub(has(D[key(w)],w)&&D[key(w)][w]))).join('')||'<p class=muted>এখনো কিছু নেই</p>'
  if(r)h=`<h1>${r=='saved'?'সংরক্ষিত শব্দ':'সাম্প্রতিক'}</h1>`+h
  else{
    const size=id=>num(new Set([].concat(...PAGES[id].tabs.map(t=>t[2]()))).size)
    h=`<h2>কোন শব্দ খুঁজছেন?</h2><div class=g>
    <a class="press reveal" href="#idioms" style="background:var(--t1)">Idioms<small data-count>${size('idioms')}</small></a>
    <a class="press reveal" href="#preps" style="background:var(--t2)">Prepositions<small data-count>${size('preps')}</small></a>
    <a class="press reveal" href="#gre" style="background:var(--t3)">GRE Words<small data-count>${size('gre')}</small></a>
    <a class="press reveal" href="#saved" style="background:var(--t4)">সংরক্ষিত শব্দ<small>${num(store('saved').length)}</small></a></div><p>আজকের শব্দ</p>`+h
  }
  show(h)
  if(!r)M.querySelectorAll('[data-count]').forEach(el=>{   // numbers fill up
    const end=+el.textContent.replace(/,/g,''),t0=performance.now()
    if(root.classList.contains('still')||root.classList.contains('booting'))return
    const tick=t=>{const p=Math.min((t-t0)/900,1);el.textContent=num(Math.round(end*(1-(1-p)**3)));if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)})
}
let PHRASES
async function search(){
  const v=q.value,t=v.trim().toLowerCase().normalize();if(!t)return route()
  if(state.cur){state.cur.y=scrollY;state.cur=null}
  more&&more.disconnect()
  const mine=++token;let h=''
  if(/[\u0980-\u09ff]/.test(t)){
    await load('bn')
    h=Object.keys(BN).filter(b=>b.startsWith(t)).sort((a,b)=>a.length-b.length).slice(0,30).map(b=>BN[b].slice(0,5).map(w=>row(w,b)).join('')).join('')
  }else{
    const d=await get(key(t));let n=0;const got=new Set
    for(const w in d)if(w.startsWith(t)){h+=row(w,sub(d[w]));got.add(w);if(++n>49)break}
    if(t.length>2){   // idioms and phrases that contain the word
      PHRASES=PHRASES||[...new Set([...IDIOMS.map(i=>i[0]),...PREPS.map(p=>p[0]),...LISTS.idioms_all,...LISTS.preps_all])].filter(w=>w.includes(' '))
      const found=PHRASES.filter(w=>!got.has(w)&&(' '+w.toLowerCase()).includes(' '+t)).slice(0,20)
      await Promise.all([...new Set(found.map(key))].map(load))
      if(found.length)h+='<p class=muted>Phrases</p>'+found.map(w=>row(w,sub(has(D[key(w)],w)&&D[key(w)][w]))).join('')
    }
  }
  if(mine!=token||q.value!=v)return
  M.innerHTML=h||'কোনো শব্দ পাওয়া যায়নি';watch(M)
}
q.oninput=search

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');if(!b)return
  const s=b.dataset
  if(s.s){window.A&&A.speak(s.s,s.l||'en-US');b.classList.remove('speaking');void b.offsetWidth;b.classList.add('speaking')}
  if(s.v){const a=store('saved'),was=a.includes(s.v);localStorage.saved=JSON.stringify(was?a.filter(x=>x!=s.v):[s.v,...a])
    b.firstChild.textContent=was?'সংরক্ষণ':'সংরক্ষিত ✓';b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')
    if(!was){const r=b.getBoundingClientRect();Water.splash(r.left+r.width/2,r.top+r.height/2,1.8)}}
  if(s.tab){history.replaceState(null,'','#'+s.tab);route()}
  if(s.th)setTheme(s.th,e.clientX,e.clientY)
  if(s.an)setAnim(s.an)
  if(b.id=='b')N.classList.add('open')
  if(b.id=='t')setTheme(root.classList.contains('dark')?'light':'dark',e.clientX,e.clientY)
  if(b.tagName=='A'&&N.contains(b))closeDrawer()
})
$('#N .shade').onclick=closeDrawer
onhashchange=route
history.scrollRestoration='manual'

setAnim(pref('anim',matchMedia('(prefers-reduced-motion: reduce)').matches?'off':'on'))
paint()
window.ready=route()   // the splash waits for this before it moves
