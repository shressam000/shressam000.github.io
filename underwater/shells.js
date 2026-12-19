(()=>{
 const palettes=[
 ['#113867','#c6eeff','saturate(1.28)'],
 ['#392269','#f4dafa','hue-rotate(66deg) saturate(1.38)'],
 ['#151823','#fff6e4','grayscale(.98) sepia(.22) contrast(1.15)'],
 ['#8d361f','#ffdf94','sepia(.72) saturate(2.7) hue-rotate(-29deg)'],
 ['#06485a','#b9ffe9','hue-rotate(-45deg) saturate(1.3)'],
 ['#6b2c20','#ffcf98','sepia(.77) saturate(1.96) hue-rotate(-18deg)']
 ];
 function shell(i,content){
  const [ink,rim,tint]=palettes[i];
  return '<span class="oyster" aria-hidden="true" style="--rim:'+rim+';--ink:'+ink+';--tint:'+tint+'"><span class="lid"></span><span class="bowl"></span><span class="gem">'+content+'</span></span>';
 }
 all('.discovery').forEach((section,i)=>{
 const original=section.querySelector('a'),link=original.cloneNode(false);
 link.className='relic';link.setAttribute('aria-label','Open '+projects[i].title+' preview');
 const src=i?projects[i].src:'/underwater/assets/shipments.svg';
 link.innerHTML=shell(i,src?'<img alt="" src="'+src+'">':'');
 if(!src){
  const frame=bitePreview(projects[i].href).firstElementChild;
  link.querySelector('.gem').append(frame);
 }
 link.onclick=original.onclick;
 section.append(link);
 });
 const creatures=['/underwater/assets/pencil-fish.webp','/underwater/assets/coffee-octopus.webp'];
 all('.role button').forEach((b,i)=>{
  b.insertAdjacentHTML('afterbegin',shell(i+projects.length,'<img src="'+creatures[i]+'" alt="" width="328" height="328" draggable="false">'));
 });
})();

// Each stroke is a swimming route. Its arc length determines how many fish fit.
(()=>{
 const glyph={
  A:[87,'M4 95Q19 43 41 4Q61 37 82 95M17 64Q42 60 69 63'],
  B:[76,'M8 94L8 6Q62 -4 63 24Q64 47 9 47Q71 41 69 70Q67 99 8 94'],
  C:[82,'M73 16C44 -13 4 8 6 52S50 110 75 79'],
  E:[70,'M63 5L8 6L7 94L65 93M8 48L53 47'],
  F:[67,'M9 95L9 6L63 5M10 48L50 48'],
  G:[88,'M75 14C44 -12 4 11 6 52S49 108 78 83L78 52L47 52'],
  M:[103,'M5 95L13 5L52 72L90 5L99 95'],
  O:[90,'M48 4C-6 1 -9 95 43 96C98 98 96 6 48 4'],
  P:[74,'M9 95L9 6C87 -9 87 67 10 56'],
  R:[77,'M9 95L9 6C87 -9 84 61 10 54M37 55L72 95'],
  W:[116,'M4 6L32 94L59 29L86 94L112 6'],
  Z:[80,'M6 6L74 6L6 94L74 94'],
  a:[64,'M54 43C32 15 1 37 5 68S42 105 55 77M55 34L56 95'],
  b:[64,'M7 3L7 94M8 50C31 14 64 36 58 70S19 101 7 80'],
  c:[57,'M51 40C30 20 4 37 5 65S35 107 52 86'],
  d:[64,'M55 3L55 95M54 47C34 16 2 36 5 67S38 105 55 78'],
  e:[64,'M6 64Q37 65 58 58C56 21 4 21 5 65Q12 111 55 87'],
  g:[65,'M55 43C33 16 2 36 5 66S38 103 55 76M56 34L55 99Q52 139 10 120'],
  h:[63,'M8 4L7 95M8 58C20 26 54 20 55 56L55 95'],
  i:[18,'M9 35L9 94M9 7L9 11'],
  j:[24,'M15 35L15 100Q15 129 -9 126M15 7L15 11'],
  k:[60,'M7 4L7 95M52 34L8 68M27 54L56 95'],
  l:[21,'M10 4L10 94'],
  n:[63,'M7 35L7 95M8 57C22 23 54 24 55 55L55 95'],
  o:[65,'M32 32C-4 32 -4 96 32 96S70 32 32 32'],
  p:[64,'M7 34L7 124M8 48C25 18 62 31 58 66S20 103 7 78'],
  r:[45,'M7 34L7 95M8 59Q18 30 41 33'],
  s:[53,'M46 39C20 19 -10 51 20 59L35 65C67 76 34 110 6 88'],
  t:[42,'M18 12L17 74Q17 99 38 93M1 36L38 36'],
  u:[64,'M7 34L7 74C7 104 43 103 55 73M56 34L56 95'],
  w:[87,'M4 34L24 94L44 47L64 94L84 34'],
  x:[61,'M5 34L56 95M55 34L5 95'],
  y:[62,'M4 34L30 92M57 34L22 116Q17 127 3 126']
 };
 const states=new Map(),live=new Set(),ns='http://www.w3.org/2000/svg';
 // Marigold backs, honey shadows, small garnet eyes. Each tail bends from the body.
 const palettes=[
  ['#ffdf46','#ffaf32'],['#ffed75','#ffc444'],
  ['#ffda38','#ffa72c'],['#ffe95c','#ffb62b']
 ];
 const body=new Path2D('M-7 -2.1 C-1 -7 7 -8.2 10.8 -4.6 C14 -1.3 11.6 4.4 6.4 5.2 C1.2 6.1 -2.5 2.2 -7 1.6Z');
 const belly=new Path2D('M-6.8 -.9 Q4.3 6 11.6 .5 Q8.8 8.6 -.2 3.7 L-6.8 1.6Z');
 const gleam=new Path2D('M.5 -3.6 Q6.2 -7.6 9 -4 Q6 -4.9 .5 -3.6');
 const tail=new Path2D('M-4 -3.8 Q-9.8 -1 -13.6 -5.2 C-15.4 -6.7 -15.6 -3.8 -14 -1.4 Q-11 2.5 -5 2.1Z');
 const iris=new Path2D(),glint=new Path2D();
 iris.arc(7,-1.55,1.64,0,2*Math.PI);
 glint.arc(7.6,-2.05,.53,0,2*Math.PI);
 const {sin,cos,PI,min,max}=Math;
 const clamp=x=>min(1,max(0,x));
 const mobile=matchMedia('(max-aspect-ratio:9/10),(max-width:690px) and (orientation:portrait)');
 const contrast=matchMedia('(forced-colors:active)');
 let tick=0,previous=0;
 function trace(label){
  const lines=label==='FashionForward Origin'?['FashionForward','Origin']:
   label==='ZARA Website Redesign'?['ZARA Website','Redesign']:[label];
  let width=0,height=0,fish=[];
  for(const [row,line] of lines.entries()){
   let x=10;
   for(const ch of line){
    if(ch===' '){x+=31;continue}
    if(!glyph[ch])return;
    const [advance,routes]=glyph[ch];
    for(const route of routes.split('M').slice(1)){
     const guide=document.createElementNS(ns,'path');
     guide.setAttribute('d','M'+route);
     const length=guide.getTotalLength();
     const count=max(1,Math.round(length/19));
     for(let i=0;i<count;i++){
      const pos=length*(i+.5)/count,p=guide.getPointAtLength(pos);
      const a=guide.getPointAtLength(pos-2),b=guide.getPointAtLength(pos+2);
      const id=fish.length;
      fish.push({x:x+p.x,y:p.y+row*123+9,a:Math.atan2(b.y-a.y,b.x-a.x),
       scale:length<9?.65:min(1.16,(length/count+2)/22),phase:id*2.399,
       hue:palettes[(id*7+Math.floor(id/9))%4],dx:0,dy:0});
      height=max(height,p.y+row*123+21);
     }
    }
    x+=advance+14;
   }
   width=max(width,x-3);
  }
  return {width,height,fish};
 }
 function swim(c,x,y,angle,s,hue,wave){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
  c.lineWidth=.62;c.strokeStyle='#c88020';
  c.fillStyle=hue[0];c.save();c.translate(-5,0);c.rotate(wave);c.translate(5,0);
  c.stroke(tail);c.fill(tail);c.restore();
  c.stroke(body);c.fill(body);c.fillStyle=hue[1];c.fill(belly);
  c.fillStyle='#983f21';c.fill(iris);
  c.fillStyle='#fff8c9';c.fill(gleam);c.fill(glint);c.restore();
 }
 function paint(s,now){
  const {canvas,c,width:w,height:h,fish,nav}=s;
  const elapsed=paused?3:(now-s.start)/1000;
  const time=paused?0:now*.001;
  const pad=nav?0:.11,top=nav?0:.47;
  const scale=canvas.width/(w*(1+pad*2));
  c.setTransform(scale,0,0,scale,w*pad*scale,h*top*scale);
  c.clearRect(-w*pad-1,-h*top-1,canvas.width/scale+2,canvas.height/scale+2);
  // A few larger fish pass nearer the viewer before joining the lettering.
  for(const f of fish){
   const p=f.phase,delay=(1-f.x/w)*.22+.065*sin(p);
   const lead=!nav&&p>0&&Math.round(p/2.399)%19===3;
   const k=clamp((elapsed/(nav?.56:lead?1.37:1.1)-delay)/.76);
   const drift=(1-k)**(lead?1.75:2.5);
   const wave=paused?0:sin(time*2.1+f.x*.017+f.y*.01);
   const dx=f.x-s.px,dy=f.y-s.py,dist=max(1,Math.hypot(dx,dy));
   const force=paused?0:max(0,1-dist/83)**2*44;
   f.dx=paused?0:f.dx+(dx/dist*force-f.dx)*.26;
   f.dy=paused?0:f.dy+(dy/dist*force-f.dy)*.26;
   const x=f.x+drift*(w*.55+94*cos(p))+f.dx;
   const y=f.y+drift*(sin(p)*h*.56+sin(x*.016+time*5)*28)+wave*1.8+f.dy;
   const side=f.a>0?PI:-PI;
   c.globalAlpha=clamp(k*5);
   swim(c,x,y,f.a+(side-f.a)*drift,f.scale*(1+drift*(lead?3.8:.78)),f.hue,.28*sin(8*time+p));
  }
  c.globalAlpha=1;
 }
 function frame(now){
  tick=0;
  if(document.hidden||!live.size)return;
  if(now-previous>=33||paused){
   previous=now;
   for(const s of live){
    if(!s.canvas.width||(!paused&&(journal.open||modal.open)))continue;
    if(!paused&&s.copy&&s.copy.style.opacity==='0'){s.start=0;continue}
    if(!s.start)s.start=now;
    paint(s,now);
   }
  }
  if(!paused&&[...live].some(s=>s.canvas.width))tick=requestAnimationFrame(frame);
 }
 function request(){if(!tick&&live.size)tick=requestAnimationFrame(frame)}
 function resize(s){
  const w=s.canvas.clientWidth;
  if(!w){s.canvas.width=0;return}
  const dpr=min(devicePixelRatio||1,2);
  const width=Math.round(w*dpr),height=Math.round(s.canvas.clientHeight*dpr);
  if(s.canvas.width!==width||s.canvas.height!==height){
   s.canvas.width=width;s.canvas.height=height;
  }
  request();
 }
 const sizes=new ResizeObserver(entries=>{for(const e of entries)resize(states.get(e.target))});
 const visible=new IntersectionObserver(entries=>{
  for(const e of entries){
   const s=states.get(e.target);
   if(e.isIntersecting){live.add(s);s.start=0;resize(s)}
   else live.delete(s);
  }
  request();
 });
 function school(title){
  const text=title.innerHTML.replace(/<br\s*\/?>/gi,' ').trim();
  const layout=trace(text);
  if(!layout)return;
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
  if(!c)return;
  const nav=title.matches('nav a'),copy=title.closest('.copy');
  const s={...layout,nav,copy,c,canvas,px:-1000,py:-1000,start:0};
  const span=document.createElement('span');
  while(title.firstChild)span.append(title.firstChild);
  canvas.setAttribute('aria-hidden','true');
  title.append(span,canvas);
  title.classList.add('shoal-type');
  if(nav)title.classList.add('shoal-nav');
  const {width:w,height:h}=layout;
  title.style.setProperty('--ratio',w+'/'+h);
  title.style.setProperty('--word',nav?w*.357+'px':w/102+'em');
  states.set(title,s);sizes.observe(title);visible.observe(title);
  function steer(e){
   if(paused||!canvas.clientWidth||e.pointerType==='touch')return;
   const rect=title.getBoundingClientRect();
   s.px=(e.clientX-rect.left)*w/(nav?canvas.clientWidth:rect.width);
   s.py=(e.clientY-rect.top)*h/rect.height;
  }
  if(!nav){
   title.addEventListener('pointermove',steer);
   title.addEventListener('pointerleave',()=>{s.px=s.py=-1000});
  }
 }
 document.querySelectorAll('main section h2,#links a').forEach(school);
 const refresh=()=>{for(const s of live)resize(s);request()};
 new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
 mobile.addEventListener('change',refresh);contrast.addEventListener('change',refresh);
 document.addEventListener('visibilitychange',request);
})();
