const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const screenBox = $('.screen');
new ResizeObserver(() => {
  screenBox.style.setProperty('--zoom', screenBox.clientWidth / 1440);
}).observe(screenBox);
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
const preview = $('#preview');
document.querySelectorAll('.launch').forEach(button => button.addEventListener('click',()=>{
  if(!$('#mount iframe')){
    const app = document.createElement('iframe');
    app.src = preview.src;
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
all('[data-view]').forEach(button=>button.onclick=()=>{
 const view=button.dataset.view;
 $('#projects').className=view;
 $('#guide').textContent=view==='planets'?'Drag to spin · Tap a planet to explore':'Choose a project to see the details.';
 all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b===button));
 chime(76);
});
function displayProject(index){
 current=index;
 const data=projects[index];
 $('#category').textContent=data.category;
 $('#project-name').textContent=data.title;
 for(const [section,copy] of Object.entries(data.report))$('#case-'+section).textContent=copy;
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
 }else if(index===0&&!preview.hasAttribute('src'))preview.src='/space/origin/index.html';
 $('#next').textContent='Next · '+projects[(index+1)%projects.length].title;
}

// Gentle music box score. Audio starts only on request.
let audio,bus,interval,music=false,measure=0;
const score=[
 [50,57,62,66,69,76,74,69],[45,52,57,61,64,69,73,76],
 [47,54,59,62,66,74,73,69],[43,50,55,59,62,69,71,66],
 [50,57,62,66,69,74,78,81],[42,49,54,57,61,73,76,73],
 [43,50,55,59,62,71,74,69],[45,52,57,62,64,69,66,64]
];
function note(midi,delay=0,volume=.04,length=2.7){
 if(!music||document.hidden)return;
 const start=audio.currentTime+delay;
 const hz=440*Math.pow(2,(midi-69)/12);
 for(const [overtone,amp,decay] of [[1,1,1],[2,.19,.6],[3.01,.047,.3]]){
  const osc=audio.createOscillator(),env=audio.createGain();
  osc.frequency.value=hz*overtone;
  env.gain.setValueAtTime(0,start);
  env.gain.linearRampToValueAtTime(volume*amp,start+.026);
  env.gain.exponentialRampToValueAtTime(.00001,start+length*decay);
  osc.connect(env).connect(bus);osc.start(start);osc.stop(start+length*decay+.02);
 }
}
function playBar(){
 const chord=score[measure++%score.length];
 chord.forEach((n,i)=>note(n,[0,.43,.86,1.29,1.72,0,1.29,2.15][i],i<2?.058:i<5?.025:.044,i<2?4.8:2.6));
}
function chime(key){note(key,0,.046,1.6);note(key+7,.16,.021,1.2)}
$('#sound').onclick=async()=>{
 if(!audio)audio=new AudioContext();
 await audio.resume();
 music=!music;
 if(music){
   bus=audio.createGain();bus.gain.value=.65;bus.connect(audio.destination);
   playBar();interval=setInterval(playBar,2580);
 }else{
   clearInterval(interval);const old=bus;
   old.gain.setTargetAtTime(.00001,audio.currentTime,.065);
   setTimeout(()=>old.disconnect(),500);
 }
 $('#sound').setAttribute('aria-pressed',music);
 $('#sound').setAttribute('aria-label',music?'Sound on':'Sound off');
 $('#sound span:last-child').textContent=music?'Sound on':'Sound off';
};
document.addEventListener('visibilitychange',()=>{
 if(!audio)return;
 if(document.hidden)audio.suspend();
 else if(music)audio.resume();
});

// The orbit, sky and meadow use a common animation clock.
const sky=$('#sky'),ctx=sky.getContext('2d'),vista=$('.vista'),photo=$('picture img');
const route=$('#route');
let w=1,h=1,night=[],flies=[],meteors=[],dust=[],frame,paused=reduced.matches;
let nearHero=true,elapsed=0,lastTime=0,shootAt=1400;
let heightRatio=.65;
const random=Math.random;
let scene=null,breezeTarget=0,breezeNow=0;
// Two lines of hand-plotted stars. Each stroke connects its own waypoints,
// so there are no extra lines across the counters, punctuation or word spaces.
function starLettering(title) {
 const canvas = title.querySelector('canvas');
 const g = canvas.getContext('2d');
 if(!g)return ()=>{};
 const strokes = [
  // Hi, I’m
  [[32,21],[25,67],[18,112]], [[86,17],[80,61],[74,107]], [[25,67],[80,61]],
  [[117,52],[110,104]], [[121,21]], [[144,99],[134,122]],
  [[190,28],[213,25],[236,22]], [[213,25],[203,103]], [[180,106],[203,103],[226,100]],
  [[262,15],[252,42]],
  [[278,99],[284,47],[318,77],[354,40],[352,97]],
  // Samyak
  [[103,166],[64,143],[24,179],[32,217],[91,245],[96,284],[49,313],[13,290]],
  [[187,184],[132,206],[128,296],[199,278],[187,184]], [[199,278],[203,307]],
  [[231,303],[236,185],[286,254],[340,180],[335,299]],
  [[363,186],[392,286],[438,177]], [[392,286],[354,367]],
  [[495,174],[448,202],[447,288],[511,267],[495,174]], [[511,267],[518,298]],
  [[551,133],[543,243],[540,296]], [[606,172],[543,243],[610,294]]
 ];
 const stars = new Map();
 const joins = new Path2D();
 for(const stroke of strokes)stroke.forEach(([x,y],i)=>{
  if(i===0) joins.moveTo(x,y);
  else joins.lineTo(x,y);
  stars.set(x+','+y,{x,y,phase:x*1.59+y*.4});
 });
 // The brightest stars anchor the capitals, the dot of the i and the descender.
 const bright = new Set(['32,21','121,21','203,103','64,143','49,313','340,180','354,367','511,267','606,172']);
 const flare = new Path2D('M0 -1.32 Q.1 -.15 1 0 Q.1 .1 0 1.32 Q-.1 .12 -1 0 Q-.1 -.12 0 -1.32');
 const light = g.createRadialGradient(0,0,0,0,0,1);
 light.addColorStop(0,'#fffddfee');
 light.addColorStop(.18,'#ffde829c');
 light.addColorStop(.48,'#ffb54a33');
 light.addColorStop(1,'#ff992000');
 let px=-1000, py=-1000, start=0, origin=0, scale=0;
 function size(){
  if(!canvas.clientWidth)return;
  const width=Math.round(canvas.clientWidth*Math.min(2.5,devicePixelRatio||1));
  if(canvas.width===width&&scale)return;
  canvas.width=width;canvas.height=Math.round(width*390/630);
  scale=width/630;
  render(elapsed);
 }
 function point(e){
  const box=canvas.getBoundingClientRect();
  px=(e.clientX-box.left)*630/box.width;
  py=(e.clientY-box.top)*390/box.height;
 }
 canvas.addEventListener('pointermove',point,{passive:true});
 canvas.addEventListener('pointerleave',()=>{px=py=-1000});
 canvas.addEventListener('pointerdown',e=>{point(e);start=elapsed;origin=px},{passive:true});
 function render(t){
  if(!scale)return;
  g.setTransform(scale,0,0,scale,0,0);
  g.clearRect(0,0,630,390);
  g.lineCap=g.lineJoin='round';
  g.lineWidth=4;g.strokeStyle='#cedfff1c';g.stroke(joins);
  g.lineWidth=1.85;g.strokeStyle='#fff9e2e8';g.stroke(joins);
  for(const [key,{x,y,phase}] of stars){
   const anchor=bright.has(key);
   const wave=paused?0:Math.max(0,1-Math.abs(Math.abs(x-origin)-(t-start)*.54)/82);
   const hover=paused?0:Math.max(0,1-Math.hypot(x-px,y-py)/82);
   const shine=Math.max(wave,hover);
   const blink=paused?0:Math.sin(t*.0022+phase);
   const r=anchor?4.6:3.25+.55*Math.cos(phase);
   const halo=r*(3+.42*blink+3.7*shine);
   g.save();g.translate(x,y);
   g.save();g.scale(halo,halo);g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
   g.fillStyle='#fffde8';
   g.beginPath();g.arc(0,0,r+.32*blink+shine*1.6,0,Math.PI*2);g.fill();
   if(anchor||shine>.42){
    const s=(anchor?6:0)+blink*1.6+shine*6;
    g.scale(s,s);g.rotate(.13*Math.cos(phase));g.fill(flare);
   }
   g.restore();
  }
 }
 title.classList.add('lit');
 new ResizeObserver(size).observe(canvas);
 size();
 return render;
}
const paintTitle=starLettering($('.hello h1'));

// Place the breeze, lighthouse and water reflections in illustration space.
// The cloth is drawn afresh from two spines with fixed-length segments.
// The knots stay on the collar while the wind propagates to the fringes.
function scarf(g,x,y,time,scale){
 g.save();g.translate(x,y);g.scale(scale,scale);
 g.lineJoin='round';g.lineCap='round';
 const wave=time*2.28+.38*Math.sin(.72*time);
 for(let layer=0;layer<2;layer++){
   const count=40,len=layer?169:199;
   const top=[],bottom=[],hem=[];
   let x=0,y=layer?-1:1,angle=0;
   for(let i=0;i<=count;i++){
     const u=i/count;
     angle=(layer?-.175:.202)+.26*Math.cos(u*5.4-wave+layer*.89)+
       (.22+.13*u)*Math.sin(10.75*u-wave*1.29-.35*layer)+.141*Math.cos(time*.99+3*u)-.19*breezeNow*u;
     const ca=Math.cos(angle),sa=Math.sin(angle);
     if(i){x+=ca*len/count;y+=sa*len/count}
     const width=3.7+Math.pow(u,.6)*(11.4+3.7*Math.sin(6*u-wave+1.7*layer)**2);
     const point=k=>[x+sa*width*k,y-ca*width*k];
     top.push(point(1));bottom.push(point(-1));hem.push(point(-.52));
   }
   const trace=points=>points.forEach(v=>g.lineTo(...v));
   g.beginPath();trace(top);trace(bottom.slice().reverse());g.closePath();
   g.strokeStyle='#552028';g.lineWidth=1.34;g.fillStyle=layer?'#dc393b':'#b92835';g.fill();
   g.save();g.clip();
   g.beginPath();trace(hem);trace(bottom.slice().reverse());g.closePath();g.fillStyle=layer?'#c42d37':'#9d1d2d';g.fill();
   g.restore();
   g.beginPath();trace(top);trace(bottom.slice().reverse());g.stroke();
   const start=top[count],end=bottom[count];
   for(let j=0;j<5;j++){
     const k=.073+j*.215;
     const a=start[0]*(1-k)+end[0]*k,b=start[1]*(1-k)+end[1]*k;
     const twist=angle+.15*Math.sin(wave*1.9+2*j)+.11*(j-2);
     const length=10+2*Math.sin(wave+j);
     g.beginPath();g.moveTo(a-Math.cos(angle)*2,b-Math.sin(angle)*2);
     g.quadraticCurveTo(a+6*Math.cos(angle),b+6*Math.sin(angle),a+length*Math.cos(twist),b+length*Math.sin(twist));
     g.strokeStyle='#672735';g.lineWidth=5.45;g.stroke();g.strokeStyle=layer?'#d7373b':'#b72835';g.lineWidth=3.5;g.stroke();
   }
 }
 g.restore();
}
function shore(t){
 if(!scene)return;
 const {left,top,px,tall}=scene;
 const g=ctx;
 g.save();g.globalAlpha=1;g.translate(left,top);g.scale(px,px);
 breezeNow+=(breezeTarget-breezeNow)*.044;
 const [lx,ly]=tall?[422,1457]:[863,668];
 const turn=Math.sin(1.08*t);
 const brightness=Math.pow(.5+.5*Math.cos(t*1.08),6);
 g.save();g.translate(lx,ly);
 const lantern=g.createRadialGradient(0,0,1,0,0,260);
 lantern.addColorStop(0,'#ffeaa0');lantern.addColorStop(1,'#ffdf8300');
 g.fillStyle=lantern;g.globalAlpha=.28;
 g.beginPath();g.moveTo(0,0);g.lineTo(290*turn,-18);g.lineTo(290*turn,10);g.fill();
 g.restore();
 dot(lx,ly,2.4+brightness*2.7,.48+.52*brightness,true);
 if(!tall){
   for(let i=0;i<21;i++){
     const f=t*.86+i*.52,rx=863+Math.sin(i*296)*43,ry=721+(i*13)%102;
     g.globalAlpha=.7*Math.max(0,Math.sin(f*3.17))**3;
     g.fillStyle='#fff4b9';g.beginPath();g.ellipse(rx+Math.cos(f)*7,ry,3+5*Math.abs(Math.sin(f)),1.16,0,0,Math.PI*2);g.fill();
   }
 }
 g.globalAlpha=1;
 if(tall)scarf(g,568,1322,t,.952);
 else scarf(g,1294,483,t,1);
 g.restore();
}

function layout(){
 if(!vista.clientWidth)return;
 w=vista.clientWidth;h=vista.clientHeight;
 const ratio=Math.min(devicePixelRatio||1,2);
 sky.width=w*ratio;sky.height=h*ratio;
 ctx.setTransform(ratio,0,0,ratio,0,0);
 const tall=photo.currentSrc.includes('portrait');
 const ph=photo.clientHeight||h;
 const scale=Math.max(w/(photo.naturalWidth||w),ph/(photo.naturalHeight||ph));
 const dw=(photo.naturalWidth||w)*scale,dh=(photo.naturalHeight||h)*scale;
 const pos=getComputedStyle(photo).objectPosition.split(' ').map(x=>parseFloat(x)/100);
 scene=photo.naturalWidth?{left:(w-dw)*pos[0],top:h-ph+(ph-dh)*pos[1],px:scale,tall}:null;
 const adjust=(el,x,y,sz)=>{
  el.style.left=(dw*x+(w-dw)*pos[0])+'px';
  el.style.top=(dh*y+h-ph+(ph-dh)*pos[1])+'px';
  el.style.width=sz*dw+'px';
 };
 adjust($('.dog'),...(tall?[.764,.84,.115]:[.824,.739,.068]));
 adjust($('.shower'),...(tall?[.626,.584,.374]:[.74,.271,.243]));
 heightRatio=tall?.59:.56;
 night=Array.from({length:Math.max(80,Math.round(w*h/4700))},()=>[random()*w,random()*h*heightRatio,.4+random()**4*1.45,random()*7]);
 flies=Array.from({length:Math.round(w/21)},()=>[random()*w,h*(.76+.25*random()),random()*8,.8+random()*1.55]);
 paint(elapsed);
}
photo.onload=layout;
new ResizeObserver(layout).observe(vista);
function dot(x,y,r,alpha,lit=false){
 ctx.globalAlpha=Math.min(1,Math.max(0,alpha));
 ctx.fillStyle=lit?'#ffea94':'#fff7cf';
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 if(lit){
  const light=ctx.createRadialGradient(x,y,0,x,y,8*r);
  light.addColorStop(0,'#ffca4ca0');light.addColorStop(1,'#ffbc2600');
  ctx.fillStyle=light;ctx.fillRect(x-r*8,y-r*8,16*r,16*r);
 }
}
function meteor(x,y,delay=0){
 meteors.push({x,y,start:elapsed+delay,range:w*(.16+random()*.21),span:850+random()*620});
}
function paint(t){
 ctx.clearRect(0,0,w,h);
 const s=t/1000;
 shore(s);
 paintTitle(t);
 for(const [x,y,r,p] of night)dot(x,y,r,.5+.42*Math.sin(s*(1+p*.18)+p),r>1.58);
 for(const [x,y,p,r] of flies)dot(x+22*Math.cos(s*.62+p*3),y+19*Math.sin(s*.83+p*4),r,.44+.51*Math.sin(p*8+s*1.7),true);
 if(t>shootAt){meteor(w*(.5+random()*.57),h*.27*random());shootAt=t+3600+random()*3900}
 meteors=meteors.filter(m=>t<m.start+m.span);
 for(const m of meteors){
   const f=(t-m.start)/m.span;
   if(f<0)continue;
   const d=f*m.range,x=m.x-d,y=m.y+d*.42,l=Math.min(d,140);
   const trail=ctx.createLinearGradient(x,y,x+l,y-.42*l);
   trail.addColorStop(0,'#fff7c9');trail.addColorStop(1,'#ffe4ab00');
   ctx.globalAlpha=Math.sin(Math.PI*f);
   ctx.strokeStyle=trail;ctx.lineWidth=1.45;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l,y-.42*l);ctx.stroke();
   dot(x,y,2.3,Math.sin(Math.PI*f),true);
 }
 dust=dust.filter(p=>t-p.start<1050);
 for(const p of dust){
   const f=(t-p.start)/1050;
   dot(p.x+p.dx*f,p.y+p.dy*f+28*f*f,1.9*(1-f)+.1,.95-f,true);
 }
 ctx.globalAlpha=1;
 paw(t);
}
function burst(x,y,count){
 if(paused)return;
 for(let i=0;i<count;i++)dust.push({x,y,start:elapsed,dx:(random()-.5)*(count>2?140:22),dy:-random()*(count>2?95:28)});
}
vista.onpointermove=e=>{
 breezeTarget=2*e.clientX/w-1;
 if(document.documentElement.classList.contains('starlit'))return;
 if(e.pointerType!=='mouse'||dust.length>50)return;
 burst(e.clientX,e.clientY-vista.getBoundingClientRect().top,1);
};
vista.addEventListener('click',e=>{
 if(e.target.closest('button,a'))return;
 burst(e.clientX,e.clientY-vista.getBoundingClientRect().top,25);
 chime(69+Math.round(e.clientX/w*10));
});
$('.shower').onclick=()=>{
 if(paused)return;
 for(let i=0;i<18;i++)meteor(w*(.12+random()*1.16),h*random()*.38,i*150);
 [74,78,81,86].forEach((n,i)=>note(n,.17*i));
};
let dogTimer,dogCount=0;
$('.dog').onclick=()=>{
 const dog=$('.dog span');
 dog.textContent=['I’m Toph!', 'Woof!', 'Arf!', 'Ruff!'][dogCount++%4];
 clearTimeout(dogTimer);dogTimer=setTimeout(()=>dog.textContent='',2000);
 chime(81);
};
// Give the puppy its own little constellation on request.
let pawAt=-9000;
$('.dog').addEventListener('click',()=>{
 if(paused)return;
 pawAt=elapsed;
 [74,78,81,86].forEach((pitch,i)=>note(pitch,.64+i*.144,.027,1.48));
});
function paw(t){
 const p=(t-pawAt)/1000;
 if(p<0||p>3.6||!scene)return;
 const {left,top,px,tall}=scene;
 const [dx,dy]=tall?[641,1493]:[1369,646];
 const startX=left+dx*px,startY=top+dy*px;
 const x=w*(tall?.68:.394),y=h*(tall?.428:.16);
 const size=Math.max(40,Math.min(w*.13,h*.077));
 const tr=a=>Math.min(1,Math.max(0,a));
 ctx.save();
 ctx.globalAlpha=1;
 for(let j=0;j<19;j++){
   const v=tr((p-.012*j)/.69),q=1-v;
   if(v===0||v===1)continue;
   const a=startX*q*q+2*q*v*(x+w*.26)+x*v*v;
   const b=startY*q*q+2*q*v*(y-h*.04)+y*v*v;
   dot(a,b,3.25-.13*j,1-j/20,true);
 }
 ctx.translate(x,y);ctx.rotate(-.19);
 const opacity=tr((3.6-p)*1.64);
 ctx.save();ctx.scale(size,size);ctx.globalAlpha=.84*tr((p-1.06)*2.2)*opacity;
 ctx.fillStyle='#ffdf84';ctx.shadowColor='#ffe67b';ctx.shadowBlur=6;
 for(const [u,v,a] of [[-.43,-.045,-.58],[-.23,-.38,-.31],[.12,-.424,.19],[.405,-.165,.58]]){
   ctx.beginPath();ctx.ellipse(u,v,.097,.146,a,0,Math.PI*2);ctx.fill();
 }
 ctx.beginPath();ctx.moveTo(-.114,.014);
 ctx.bezierCurveTo(-.03,-.115,.112,-.087,.174,.025);
 ctx.bezierCurveTo(.25,.165,.416,.266,.302,.378);
 ctx.bezierCurveTo(.22,.454,.045,.34,-.034,.373);
 ctx.bezierCurveTo(-.17,.391,-.301,.478,-.368,.366);
 ctx.bezierCurveTo(-.446,.242,-.233,.174,-.114,.014);ctx.fill();ctx.restore();
 const points=[[-.43,-.045],[-.23,-.38],[.12,-.424],[.405,-.165],[.28,.29],[-.075,.21],[-.331,.345],[0,-.023]];
 for(let k=0;k<points.length;k++){
   const q=tr((p-.574-.085*k)*6.85);
   if(q===0)continue;
   const [u,v]=points[k],r=size*(k<4?.063:.048);
   if(k>0&&k!==4){
     const [a,b]=points[k-1];
     ctx.globalAlpha=opacity*.88;
     ctx.strokeStyle='#ffedac';ctx.lineWidth=1.24;
     ctx.beginPath();ctx.moveTo(size*a,size*b);ctx.lineTo(size*(a+q*(u-a)),size*(b+q*(v-b)));ctx.stroke();
   }
   if(k===7){ctx.beginPath();ctx.moveTo(0,size*v);ctx.lineTo(size*.28*q,size*(v+(.29-v)*q));ctx.stroke()}
   dot(u*size,v*size,r*q,opacity,true);
   ctx.globalAlpha=opacity;
   models.glint(ctx,u*size,v*size,r*2.1*q*(.84+.24*Math.cos(k+p*5)));
 }
 ctx.restore();
}

function draw(now){
 if(paused||!nearHero)return;
 frame=requestAnimationFrame(draw);
 if(now-lastTime<25)return;
 elapsed+=Math.min(now-lastTime,55);lastTime=now;
 if(nearHero)paint(elapsed);
}
function motion(){
 cancelAnimationFrame(frame);
 document.documentElement.classList.toggle('paused',paused);
 const btn=$('#motion');
 btn.title=paused?'Play animations':'Pause animations';
 btn.setAttribute('aria-label',btn.title);
 $('#motion path').setAttribute('d',paused?'M4 2v14l12-7Z':'M4 3h3v12H4zm7 0h3v12h-3z');
 $('.shower').hidden=paused;
 if(paused)paintTitle(elapsed);
 if(!paused)frame=requestAnimationFrame(draw);
}
$('#motion').onclick=()=>{paused=!paused;motion()};
reduced.onchange=e=>{paused=e.matches;motion()};
const observer=new IntersectionObserver(entries=>{
 nearHero=entries[0].isIntersecting;
 motion();
});
observer.observe(vista);
layout();motion();

// A short band of filtered air follows the propeller, only with Sound on.
let breeze;
function releaseWind(){
 if(!breeze)return;
 const {g,src}=breeze,t=audio.currentTime;
 g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.047);
 src.stop(t+.21);breeze=null;
}
function wind(ms){
 if(!music||!audio)return;
 releaseWind();
 const dur=ms/1000;
 const noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.61),audio.sampleRate);
 const a=noise.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain(),t=audio.currentTime;
 src.buffer=noise;src.loop=true;filter.type='bandpass';filter.Q.value=.67;
 filter.frequency.value=160;filter.frequency.exponentialRampToValueAtTime(870,t+dur*.462);
 filter.frequency.exponentialRampToValueAtTime(240,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.084,t+dur*.45);g.gain.linearRampToValueAtTime(0,t+dur);
 src.connect(filter).connect(g).connect(bus);src.start();src.stop(t+dur+.35);breeze={g,src};
}

// Keep the selected view in focus while changing layouts.
const slider=$('.slider'),switcher=$('.switch');
function fitSlider(){
 const b=$('.switch [aria-pressed=true]');
 if(!b.offsetWidth)return;
 slider.style.width=b.offsetWidth+'px';
 slider.style.transform='translateX('+(b.offsetLeft-4)+'px)';
}
new ResizeObserver(fitSlider).observe(switcher);
all('[data-view]').forEach(b=>b.addEventListener('click',()=>{
 fitSlider();
 if(!paused)$('#projects').animate([{opacity:.38,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.18,.66,.24,1)'});
}));
const cardArt=$('figure');
cardArt.onpointermove=e=>{
 if(paused||e.pointerType!=='mouse')return;
 const r=cardArt.getBoundingClientRect();
 cardArt.style.transform='perspective(1060px) rotateX('+(4-8*(e.clientY-r.top)/r.height)+'deg) rotateY('+(10*(e.clientX-r.left)/r.width-5)+'deg) rotate(-.6deg)';
};
cardArt.onpointerleave=()=>cardArt.style.transform='';

// One series of points per stroke, with shared stars at the junctions.
(() => {
 const letters={
 A:'0,96 7,57 17,4 42,1 49,53 53,94/7,57 49,53',
 B:'1,96 2,50 3,3 34,0 49,17 43,39 28,48 2,50/28,48 51,59 49,82 34,95 1,96',
 E:'46,1 3,3 1,49 0,96 46,93/1,49 37,47',
 G:'52,15 32,0 6,13 0,61 12,92 40,95 54,81 53,54 30,56',
 P:'0,96 2,53 4,2 37,0 53,18 49,43 27,52 2,53',
 j:'25,32 23,103 12,119 0,112/27,7',
 s:'41,35 25,26 4,36 6,55 40,69 43,85 21,96 1,86',
 M:'0,96 2,4 33,55 65,0 64,95',
 S:'50,13 29,0 3,18 6,40 46,56 50,79 23,96 0,83',
 a:'42,25 5,38 2,88 49,77 42,25/49,77 52,95',
 b:'5,0 2,45 0,95 32,91 49,71 44,37 25,29 2,45',
 c:'45,38 24,26 3,44 0,78 21,96 44,87',
 d:'51,0 48,35 44,93 14,95 0,71 8,38 31,28 48,35',
 e:'0,64 46,56 39,32 19,28 3,44 0,64 8,87 30,96 47,85',
 h:'5,0 2,51 0,95/2,51 28,27 45,35 44,94',
 i:'4,34 0,94/6,6',
 k:'6,0 2,63 0,95/44,27 2,63 47,94',
 l:'6,0 0,94 13,93',
 n:'2,31 2,49 0,95/2,49 27,27 45,36 45,94',
 o:'2,46 24,27 46,37 51,73 30,95 5,87 2,46',
 p:'4,30 2,83 0,120/4,30 32,26 50,45 44,77 21,90 2,83',
 r:'0,95 2,48 2,30/2,48 21,28 36,31',
 t:'20,7 17,34 13,84 24,96 37,88/0,36 38,32',
 u:'4,30 0,80 18,96 44,79 47,27/44,79 46,95',
 w:'0,29 12,94 34,51 51,94 70,29',
 x:'0,30 22,62 46,95/47,27 22,62 0,94'
 };
 const svgNS='http://www.w3.org/2000/svg';
 function draw(title){
  let x=10,d='',points=new Map(),height=108;
  const text=title.textContent;
  for(const ch of text){
   if(ch===' '){x+=34;continue}
   if(!letters[ch])return;
   let w=0;
   for(const stroke of letters[ch].split('/')){
    stroke.split(' ').forEach((pair,i)=>{
     const [u,v]=pair.split(',').map(Number);
     const key=[x+u+Math.round((96-v)*.056),v+9].join(',');
     w=Math.max(w,u);height=Math.max(height,v+19);
     d+=(i?'L':'M')+key;
     points.set(key,key.split(','));
    });
   }
   x+=w+22;
  }
  const svg=document.createElementNS(svgNS,'svg');
  if(title.matches('#nav a'))title.style.setProperty('--word-width',x*.36+'px');
  svg.setAttribute('viewBox','0 0 '+x+' '+height);
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svgNS,'path');
  path.setAttribute('d',d);
  path.setAttribute('pathLength','1');
  svg.append(path);
  let n=0;
  for(const [cx,cy] of points.values()){
   const star=document.createElementNS(svgNS,'circle');
   star.setAttribute('cx',cx);star.setAttribute('cy',cy);
   const bright=n%7===0;
   star.setAttribute('r',bright?5.8:3.8);
   if(bright){
    star.setAttribute('class','twinkle');
    star.style.animationDelay=-n*.37+'s';
   }
   svg.append(star);n++;
  }
  const span=document.createElement('span');
  span.textContent=text;
  title.replaceChildren(span,svg);title.classList.add('star-script');
 }
 document.querySelectorAll('#jobs,#work-name,#bio-title,#contact-title,#nav a').forEach(draw);
})();
