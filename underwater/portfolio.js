const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function updateTime(){
 const now = new Date();
 $('#clock').dateTime = now.toISOString();
 $('#clock').textContent = new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',hour12:true,timeZone:'America/Los_Angeles'}).format(now);
}
updateTime();
setInterval(updateTime,1000);

const menu = $('.menu');
function toggleMenu(show){
 $('header').classList.toggle('show', show);
 menu.setAttribute('aria-expanded', String(show));
 menu.textContent = show ? 'Close' : 'Menu';
}
menu.addEventListener('click',()=>toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!e.target.closest('.controls'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('header').classList.contains('show')){toggleMenu(false);menu.focus()}});
const modal = $('#demo');
document.querySelectorAll('.launch').forEach(button => button.addEventListener('click',()=>{
  if(!$('#mount iframe')){
    const app = document.createElement('iframe');
    app.src = '/underwater/origin/index.html';
    app.title = 'Interactive FashionForward Origin shipment dashboard';
    $('#mount').appendChild(app);
  }
  modal.showModal();
}));
$('#close').addEventListener('click',()=>modal.close());
let reset;
$('#email').addEventListener('click',async()=>{
 const address=$('#address'),status=$('#copied');
 try{
  await navigator.clipboard.writeText(address.textContent.trim());
  status.textContent='Email copied!';
 }catch{
  const range=document.createRange(),selection=getSelection();
  range.selectNodeContents(address);
  selection.removeAllRanges();
  selection.addRange(range);
  status.textContent='Email selected';
  try{
   if(document.execCommand('copy')){
    status.textContent='Email copied!';
    selection.removeAllRanges();
   }
  }catch{}
 }
 clearTimeout(reset);
 reset=setTimeout(()=>status.textContent='Copy my email',2500);
});

const all = s => [...document.querySelectorAll(s)];
const journal=$('#journal');
let current=0;
function displayProject(index){
 current=index;
 const data=projects[index];
 $('#category').textContent=data.category;
 $('#project-name').textContent=data.title;
 $('.report').replaceChildren(...data.paragraphs.map(copy=>{
  const paragraph=document.createElement('p');
  paragraph.textContent=copy;
  return paragraph;
 }));
 $('#primary').href=data.href;
 $('#primary').textContent=data.label;
 $('#primary').className=index?'pill':'line-link';
 $('#secondary').hidden=!data.more;
 if(data.more)$('#secondary').href=data.more;
 $('.stage').hidden=index!==0;
 $('.actions .launch').hidden=index!==0;
 const live=data.id==='bitefinder';
 const visual=$('.visual');
 visual.hidden=false;
 $('.story').style.gridColumn='';
 visual.querySelector('.live-bite')?.remove();
 if(live)visual.append(bitePreview(data.href));
 $('#art').hidden=!data.src;
 if(data.src){
  $('#art img').src=data.src; $('#art img').alt=data.alt;
  $('#art').href=data.href;
 }
 $('#next').textContent='Next · '+projects[(index+1)%projects.length].title;
}

const scenes=all('main section:not(#surface)');
let paused=reduced.matches;
let diveTween;
function pause(value){
 paused=value;
 document.body.classList.toggle('paused',paused);
 const msg=paused?'Play animation':'Pause animation';
 $('#pause').title=msg;
 $('#pause').setAttribute('aria-label',msg);
 if(paused){gsap.globalTimeline.getChildren().forEach(x=>x.progress(1));}
}
pause(paused);
$('#pause').onclick=()=>pause(!paused);
reduced.onchange=()=>pause(reduced.matches);

let flipped=false;
$('#postcard').onclick=()=>{
 const turn=()=>{
 flipped=!flipped;
 $('#postcard img').src=flipped?'/underwater/assets/dusk.webp?v=154abdf0e8':'/underwater/assets/studio.webp?v=4780ae9f18';
 $('#postcard img').alt=flipped?'Samyak overlooking the bay beneath a ringed planet.':'A sketchbook, a toy plane and coffee by an open window overlooking Seattle at dusk.';
 $('figcaption').textContent=flipped?'Under the stars':'Seattle, Washington';

 };
 if(paused)return turn();
 gsap.timeline().to('figure',{rotationY:90,duration:.23}).call(turn).to('figure',{rotationY:0,duration:.32});
};
all('.role button').forEach(b=>b.onclick=()=>{
 const p=document.getElementById(b.getAttribute('aria-controls'));
 const reveal=p.hidden;
 all('.role button').forEach(other=>{
   document.getElementById(other.getAttribute('aria-controls')).hidden=true;
   other.setAttribute('aria-expanded','false')
 });
 p.hidden=!reveal;
 b.setAttribute('aria-expanded',!p.hidden);
 // Collapsing a long entry above this one can move the selected job behind the header.
 if(reveal && b.getBoundingClientRect().top < $('header').getBoundingClientRect().bottom){
  b.scrollIntoView({block:'start',behavior:paused?'instant':'smooth'});
 }
 if(!p.hidden&&!paused)gsap.from(p,{y:15,opacity:0,scale:.95,duration:.46,ease:"back.out(1.3)"});
});
let navItem;
function line(link){
 const x=link?link.offsetLeft:0,width=link?link.offsetWidth:0;
 gsap.to('nav i',{x,width,opacity:+!!link,duration:paused?0:.28,overwrite:true,ease:'power3.out'});
}
all('nav a').forEach(a=>{
 a.onmouseenter=()=>line(a);
 a.onfocus=()=>line(a);
 a.onblur=()=>line(navItem);
});
$('nav').onmouseleave=()=>line(navItem);
function active(i){
 const id=i===0?'about':scenes[i].classList.contains('discovery')?'projects':scenes[i].id;
 const a=$('nav a[href="#'+id+'"]');
 if(navItem===a)return;
 navItem?.removeAttribute('aria-current');navItem=a;
 a?.setAttribute('aria-current','location');line(a);
}
function stopTrip(){diveTween?.kill()}
['touchstart','wheel','pointerdown','keydown'].forEach(evt=>addEventListener(evt,stopTrip,{passive:true}));
function travel(s,instant){
 if(!s)return;
 stopTrip();
 const pos={y:scrollY},target=s.offsetTop;
 s.tabIndex=-1;s.focus({preventScroll:true});
 if(instant||paused)return scrollTo(0,target);
 diveTween=gsap.to(pos,{y:target,duration:Math.min(2.6,.95+Math.abs(target-scrollY)/innerHeight*.28),ease:'power2.inOut',onUpdate:()=>scrollTo(0,pos.y)});
}
const sceneIDs=['projects','city-watch','zara','bitefinder'];
let enteredFromSite=false;
function route(instant=false){
 const id=location.hash==='#work'?'projects':location.hash.slice(1);
 const index=projects.findIndex(p=>id==='view-'+p.id);
 if(index>=0){
  if(instant)travel(scenes[index+1],true);
  displayProject(index);
  journal.showModal();journal.scrollTop=0;
  if(!paused)gsap.fromTo(journal,{y:24,opacity:0},{y:0,opacity:1,duration:.36,ease:'power3.out'});

 }else{
  if(modal.open)modal.close();
  if(journal.open){journal.close();return}
  // The About link and existing dive links land on the same scene.
  travel(document.getElementById(id==='about'?'intro':id||'surface'),instant);
 }
}
history.scrollRestoration='manual';
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();toggleMenu(false);
 enteredFromSite=a.hash.startsWith('#view-');
 history.pushState(null,'',a.hash);route();
});
window.onpopstate=()=>route();
function leave(){
 if(enteredFromSite){history.back();enteredFromSite=false}
 else{journal.close();history.replaceState(null,'','#'+sceneIDs[current])}
}
journal.oncancel=e=>{e.preventDefault();leave()};
journal.onclick=e=>{
 if(e.target!==journal)return;
 const box=journal.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)leave()
};
all('.exit').forEach(b=>b.onclick=leave);
$('#next').onclick=()=>{
 journal.close();enteredFromSite=false;
 history.replaceState(null,'','#'+sceneIDs[(current+1)%projects.length]);route();
};
if(location.hash)requestAnimationFrame(()=>route(true));


// Keyboard navigation should bring every chapter into view before revealing its controls.
document.addEventListener('focusin',event=>{
 if(!event.target.closest('main')||!event.target.matches('a:focus-visible,button:focus-visible')||journal.open)return;
 const section=event.target.closest('section');
 const box=event.target.getBoundingClientRect();
 if(box.top<80||box.bottom>innerHeight-66||Number(section.querySelector('.copy')?.style.opacity)<.6){
  if(section.offsetHeight>innerHeight+10)event.target.scrollIntoView({block:'center'});
  else scrollTo(0,section.offsetTop);
 }
});
