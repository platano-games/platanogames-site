(()=>{
'use strict';
const all=(s,root=document)=>[...root.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)'),es=document.documentElement.lang==='es',clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const scenes=all('.world,.mast'),steps=es?['01 · El primer golpe','02 · Entra la banda','03 · Se apagan las luces','04 · La isla de oro']:['01 · The first beat','02 · The band joins in','03 · Lights out','04 · The golden island'];
function deal(el,t){
 const fly=ease(t/.48),arc=ease((t-.48)/.22),tip=-125+1060*fly,high=463+(tip-540)*.185,cut=clamp((tip-82)/853),open=Math.sin(Math.PI*cut)*39;
 const move=(i,x,y,w,a,o=1)=>{let v=el.children[i].style;v.left=x/10.8+'%';v.top=(930-y)/9.3+'%';v.width=w/10.8+'%';v.opacity=o;v.transform='translate(-50%,-50%) rotate('+(-a)+'deg)'};
 move(1,540,463+arc*250+open,878-arc*150,0);
 move(2,540,463+arc*250-open,878-arc*150,0);
 const spark=el.children[3].style;spark.left=tip/10.8+'%';spark.top=(930-high)/9.3+'%';spark.opacity=Math.sin(Math.PI*cut);
 [0,3,2,1].forEach((i,j)=>{
 const f=ease((t-.67-[0,.04,.06,.015][i])/.27),x=([210,433,647,870][i]-540)*f;
 if(i===1)move(4+j,tip-395*arc+x+70*Math.sin(arc*Math.PI),high-228.075*arc+32*f-98*Math.sin(arc*Math.PI),118+30*Math.sin(cut*Math.PI)+142*arc+4*f,29-52*fly+23*arc+8*f-27*Math.sin(arc*Math.PI));
 else move(4+j,540+x,308+([269,340,340,269][i]-308)*f,260+4*f,[23,8,-8,-23][i]*f,ease((t-.679)/.012));
 });
}
function phase(el,n,t){
 el.dataset.phase=n; el.querySelector('.beam').style.transform='rotate('+(t*320-174)+'deg)';
}
// Use the same scroll track at every height. On a short screen pin the
// bottom of an oversized panel so its lower controls remain reachable.
const header=document.querySelector('.site-head');
const tracks=new Map();
function measureTracks(){
 const start=header ? header.offsetHeight : 0;
 for(const scene of scenes){
  if(!scene.classList.contains('hold'))continue;
  const panel=scene.querySelector('.split');
  if(!panel)continue;
  const top=Math.min(start,innerHeight-panel.offsetHeight);
  panel.style.top=reduce.matches?'':top+'px';
  const travel=scene.offsetHeight-panel.offsetHeight;
  const distance=Math.max(1,(travel+start-top)/1.13);
  const previous=tracks.get(scene);
  if(previous&&previous.start===start&&previous.distance===distance)continue;
  const offset=start-scene.getBoundingClientRect().top;
  const progress=Number(scene.style.getPropertyValue('--view'));
  // A resize should not advance a beat. Anchor the playhead at this scroll
  // position and keep both ends of the new track reachable in either direction.
  const pivot=previous&&offset>0&&offset<distance&&progress>0&&progress<1;
  tracks.set(scene,{start,distance,pivot:pivot?offset:0,progress:pivot?progress:0});
 }
}
function trackProgress(track,top){
 const x=track.start-top;
 if(track.pivot&&x<=track.pivot)return clamp(x/track.pivot)*track.progress;
 return track.progress+(1-track.progress)*clamp((x-track.pivot)/(track.distance-track.pivot));
}
let busy=false;
function paint(){
 busy=false;
 for(const e of scenes){
 const box=e.getBoundingClientRect(),h=innerHeight,still=reduce.matches;
 if(!still&&(box.bottom< -200||box.top>h+200))continue;
 const track=tracks.get(e);
 const t=still?1:track?trackProgress(track,box.top):clamp((h*.82-box.top)/(h*.7+box.height*.36));
 e.style.setProperty('--view',still?0:t);
 e.style.setProperty('--light',still?.54:.45+Math.sin(t*37)*.22);
 let mov=e.querySelector('.movie');if(mov&&mov.dataset.ready){mov.classList.toggle('active-cut',!still);if(!still)deal(mov,t)}
 const island=e.querySelector('.island');if(island){const n=still?1:t<.21?0:t<.65?1:t<.79?2:3;phase(island,n,still?.55:t);e.querySelector('.phase-title').textContent=steps[n]}
 }
}
function queue(){if(!busy){busy=true;requestAnimationFrame(paint)}}
function mode(){document.documentElement.classList.toggle('motion',!reduce.matches);tracks.clear();measureTracks();paint()}
function resized(){measureTracks();queue()}
if(document.querySelector('.hold')&&'ResizeObserver' in window){
 const observer=new ResizeObserver(resized);
 for(const scene of scenes)if(scene.classList.contains('hold'))observer.observe(scene.querySelector('.split'));
 if(header)observer.observe(header);
}
all('.movie').forEach(el=>Promise.all(all('img.layer',el).map(im=>im.decode())).then(()=>{el.dataset.ready='yes';queue()}).catch(()=>{}));
mode();reduce.addEventListener('change',mode);addEventListener('scroll',queue,{passive:true});addEventListener('resize',resized);
all('.playground').forEach(p=>{
 const buttons=all('.choices button',p),cap=p.querySelector('[aria-live]'),pic=p.querySelector('.detailpic'),isle=p.querySelector('.island');
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{
 buttons.forEach(v=>v.setAttribute('aria-pressed',v===b?'true':'false'));cap.textContent=b.dataset.copy;
 if(pic){pic.src=b.dataset.src;pic.alt=b.dataset.alt}
 if(isle)phase(isle,i,[0,.42,.73,1][i])
 }));
 if(isle)phase(isle,0,0)
});
// Delegate shared controls so switching Support in place keeps one set of listeners.
document.addEventListener('keydown',event=>{
 const menu=document.querySelector('.drop[open]');
 if(event.key==='Escape'&&menu){menu.open=false;menu.querySelector('summary').focus()}
});
document.addEventListener('click',event=>{
 const menu=document.querySelector('.drop[open]');
 if(menu&&!menu.contains(event.target))menu.open=false;
 const egg=event.target.closest('.egg');
 if(egg){const text=egg.querySelector('span');text.hidden=!text.hidden}
});
const lang=document.querySelector('a.lang');
if(lang){
const anchors=all('main [id].world, main section[id],main .playground[id]');
lang.addEventListener('click',event=>{
 if(event.defaultPrevented||document.getElementById('supportForm'))return;
 const active=anchors.filter(e=>e.getBoundingClientRect().top<=innerHeight*.5).pop();
 const ratio=active&&active.getBoundingClientRect().bottom>0?(active.getBoundingClientRect().top-68)/active.offsetHeight:null;
 const token=ratio!==null?[active.id,ratio.toFixed(5)]:['', (scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)).toFixed(5)];
 lang.hash='view='+token.join(',');
});
if(location.hash.startsWith('#view='))addEventListener('load',()=>{
 const [id,r]=location.hash.slice(6).split(','),e=document.getElementById(id);
 if(Number.isFinite(+r))scrollTo({behavior:'instant',top:e?scrollY+e.getBoundingClientRect().top-68-r*e.offsetHeight:r*(document.documentElement.scrollHeight-innerHeight)});
 history.replaceState(null,'',location.pathname+location.search+(e?'#'+id:''))
});
}
})();
(()=>{
const key=new URLSearchParams(location.search).get('game');
if(key)for(const radio of document.querySelectorAll('input[name=game]'))if(radio.value.toLowerCase().replaceAll(' ','-')===key)radio.checked=true;
})();
