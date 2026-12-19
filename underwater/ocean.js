(()=>{
const canvas=$('#sea'),ctx=canvas.getContext('2d',{alpha:false});
const {sin,cos,PI,abs,min,max}=Math,tau=PI*2;
const clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,f)=>a+(b-a)*f;
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
let seed=547;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const list=(n,func)=>Array.from({length:n},(_,i)=>func(i));
let W,H,mobile,depth=0,t=0,dt=0,dy=0,lastY=0,off=[],size=[],dirty=true,prevIndex=-1;
const copy=all('section .copy'),toph=$('#toph'),treasure=$('#treasure'),nautilus=$('#nautilus'),jelly=$('#jelly');
const lastScene=scenes.length-1;
const pointer={x:-500,y:-500},steer={x:0,y:0};
let sx=0,sy=0,sw=0;
const pictures={};
// Cache a feathered edge for the distant shoreline. The clouds can then
// move across the sky without moving the island or revealing a hard seam.
const coast=document.createElement('canvas'),coastStart=.727;
function paintCoast(img){
 const h=img.naturalHeight*.535;
 coast.width=img.naturalWidth;coast.height=Math.ceil((1-coastStart)*h);
 const c=coast.getContext('2d');
 c.drawImage(img,0,h*coastStart,coast.width,h*(1-coastStart),0,0,coast.width,coast.height);
 const fog=c.createLinearGradient(0,0,0,coast.height*.5);
 fog.addColorStop(0,'transparent');fog.addColorStop(.45,'#0004');fog.addColorStop(1,'black');
 c.globalCompositeOperation='destination-in';c.fillStyle=fog;
 c.fillRect(0,0,coast.width,coast.height);
}
const contrast=matchMedia('(forced-colors:active)');
contrast.onchange=()=>dirty=true;
for(const k of ['horizon','sky-lettering','angler','mist','lagoon','shoal']){
 const img=new Image();
 img.onload=()=>{
  dirty=true;
  if(k==='horizon')paintCoast(img);
  if(k==='sky-lettering')$('#skyGreeting').classList.add('painted');
 };
 img.src='/underwater/assets/'+k+'.webp';pictures[k]=img;
}
function measure(){
 W=canvas.clientWidth;H=canvas.clientHeight;
 mobile=matchMedia('(max-aspect-ratio:9/10),(max-width:690px) and (orientation:portrait)').matches;
 const dpi=min(devicePixelRatio,1.6,Math.sqrt(3350000/(W*H)));
 canvas.width=Math.round(W*dpi);canvas.height=Math.round(H*dpi);ctx.setTransform(dpi,0,0,dpi,0,0);
 off=scenes.map(s=>s.offsetTop);size=scenes.map(s=>s.offsetHeight);dirty=true;
 line(navItem);
}
new ResizeObserver(measure).observe($('main'));addEventListener('resize',measure);measure();
function position(el,x,y,width,height){
 el.hidden=false;
 if(el.widthCache!==width){el.style.width=width+'px';el.widthCache=width}
 if(height&&el.heightCache!==height){el.style.height=height+'px';el.heightCache=height}
 el.style.translate=x+'px '+y+'px';
 el.style.transform='translate(-50%,-50%)';
}
function path(fill,stroke,l=1){
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
}
function oval(x,y,w,h,color,angle=0,stroke){
 ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,tau);path(color,stroke);
}
function shade(x,y,u,v,...colors){
 const g=ctx.createLinearGradient(x,y,u,v);
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function glow(x,y,r,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function sparkle(x,y,r){
 ctx.beginPath();ctx.moveTo(x-r,y);
 for(let i=1;i<=4;i++)ctx.quadraticCurveTo(x,y,x-r*cos(i*PI/2),y-r*1.3*sin(i*PI/2));
 path('#fffde6')
}
const glints=list(165,()=>[rand(),rand(),rand(),rand()]);
function sky(){
 // Paint the title in the same camera space as the gulls and the cloud bank.
 const art=pictures['sky-lettering'],mist=pictures.mist;
 const w=mobile?min(.71*W,.507*H):min(.342*W,.516*H);
 const x0=.051*W+sin(t*.122)*min(w*.03,15)+steer.x*3;
 const y0=H*(mobile?.06:.05)+sin(t*.31)*2+steer.y*2;
 if(art.naturalWidth&&!contrast.matches){
  ctx.save();
  if(mist.naturalWidth){
   // Thin scraps of vapor drift a little faster than the larger puffs.
   const wind=sin(t*.16)*.05;
   ctx.globalAlpha=.83;
   ctx.drawImage(mist,0,499,1374,145,x0+w*(wind-.48),y0+.395*w,w*.93,w*.115);
   ctx.globalAlpha=.72;
   ctx.drawImage(mist,0,499,1374,145,x0+w*(.84+.75*wind),y0+.324*w,w*.57,w*.085);
  }
  ctx.globalAlpha=.96;
  ctx.drawImage(art,x0,y0,w,w*art.naturalHeight/art.naturalWidth);
  ctx.restore();
 }
 for(let i=0;i<6;i++){
  const x=W*((.57+.028*i+.018*t)%1.32-.12);
  const clearance=smooth((x0+w+W*.1-x)/(.12*W));
  const y=H*(.225-.039*sin(i*.82)+.016*sin(1.3*t+i)+.017*(i%2))+
    clearance*max(0,y0+w*.456-H*.147);
  const s=clamp(W*.0087,6.5,17)*(1.1-.1*i),flap=sin(t*3+i*.72)*.38;
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(.16*sin(i+t));
  ctx.beginPath();ctx.moveTo(-1,flap);ctx.quadraticCurveTo(-.52,-.46,0,0);ctx.quadraticCurveTo(.55,-.47,1,flap-.1);
  ctx.quadraticCurveTo(.55,-.24,.08,.16);ctx.lineTo(-.05,.21);ctx.quadraticCurveTo(-.63,-.22,-1,flap);
  path(i%3?'#fffce8':'#315679');ctx.restore();
 }
}
// The pose and rig are sampled from a single clock. During a dive the camera
// waits for contact with the water, whether the trip began by scroll or link.
const captain=$('#captain');
const reelStart=.92,release=3.54,impact=4.31;
let castTime=.14,shot,armed=false,diving=false,submerge=0;
const diveArrow=$('.cast');
function recast(){
 if(!paused&&depth<-.97&&!diving&&(castTime<reelStart||castTime>impact+.32))castTime=reelStart;
}
captain.onclick=recast;
// Trigger once at the moving waterline, then rearm only near the surface.
const bubbleButton=$('#bubbles');
let audio,volume,submerged=false,muted=false,pendingDive=0;
try{muted=localStorage.getItem('dive-muted')==='yes'}catch{}
function soundState(){
 bubbleButton.setAttribute('aria-pressed',String(!muted));
 bubbleButton.title=muted?'Turn on bubble sound':'Mute bubble sound';
}
function unlockSound(){
 if(muted||document.hidden)return;
 try{
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   volume=audio.createGain();
   volume.gain.value=.55;volume.connect(audio.destination);
   audio.onstatechange=()=>{
    if(audio.state==='running'&&pendingDive>performance.now()&&submerged)bubbleRush();
   };
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch{bubbleButton.hidden=true}
}
function bubbleRush(){
 if(muted||document.hidden)return;
 if(!audio||audio.state!=='running'){pendingDive=performance.now()+1700;return}
 pendingDive=0;
 const now=audio.currentTime+.015;
 // Low filtered turbulence behind short resonant, rising bubbles.
 const bed=audio.createBuffer(1,Math.floor(audio.sampleRate*1.6),audio.sampleRate);
 const samples=bed.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 const wash=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();
 wash.buffer=bed;filter.type='lowpass';
 filter.frequency.setValueAtTime(1150,now);filter.frequency.exponentialRampToValueAtTime(160,now+1.4);
 level.gain.setValueAtTime(0,now);level.gain.linearRampToValueAtTime(.38,now+.1);level.gain.exponentialRampToValueAtTime(.001,now+1.55);
 wash.connect(filter).connect(level).connect(volume);wash.start(now);
 for(let i=0;i<29;i++){
  const f=i/29,at=now+1.45*f*f+.032*Math.random();
  const hz=155+Math.random()*340+390*f, length=.065+Math.random()*.09;
  const pop=audio.createOscillator(),env=audio.createGain();
  pop.frequency.setValueAtTime(hz,at);
  pop.frequency.exponentialRampToValueAtTime(hz*(1.4+.48*Math.random()),at+length);
  env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(.135*(1-.65*f),at+.008);
  env.gain.exponentialRampToValueAtTime(.0001,at+length);
  pop.connect(env).connect(volume);pop.start(at);pop.stop(at+length+.005);
 }
}
soundState();
for(const evt of ['pointerdown','touchend','keydown','click','wheel']){
 window.addEventListener(evt,e=>{
  if(!(e.target instanceof Node&&bubbleButton.contains(e.target))&&audio?.state!=='running')unlockSound();
 },{passive:true,capture:true});
}
bubbleButton.onclick=()=>{
 muted=!muted;soundState();
 try{localStorage.setItem('dive-muted',muted?'yes':'no')}catch{}
 pendingDive=0;
 if(!muted)unlockSound();
 if(volume)volume.gain.setTargetAtTime(muted?0:.55,audio.currentTime,.012);
 if(!muted)bubbleRush();
};
function waterline(depth){
 if(depth<-.84){submerged=false;pendingDive=0}
 else if(!submerged&&depth>-.6){
  submerged=true;
  if(audio)bubbleRush();
 }
}

function castCamera(target,elapsed){
 if(paused){
  diving=false;armed=false;
  return target;
 }
 if(target<=-.999){
  diving=false;
  armed=true;
 }else if(armed&&target>-.982){
  // A jump to a later chapter or keyboard focus must land immediately.
  armed=false;
  if(target<.03&&depth<-.94&&!document.querySelector('#intro a:focus-visible')){
   recast();
   diving=true;
   submerge=0;
  }
 }
 if(target>.13)diving=false;
 // Wind in the slack quickly, give the rod time to load, then snap forward.
 let rate=1;
 if(diving&&castTime<impact){
  rate=castTime<2.35?4.1:castTime<3.21?1.65:castTime<release?1.11:1.33;
 }
 if(target<-.12||diving)castTime=(castTime+elapsed*rate)%10.6;
 if(!diving)return target;
 if(castTime>=impact)submerge+=elapsed;
 const progress=smooth((submerge-.105)/.89);
 if(progress===1)diving=false;
 return mix(-1,target,progress);
}
function castPose(p,L){
 const beat=(a,b)=>smooth((p-a)/(b-a));
 const reel=beat(reelStart,2.46),dip=beat(2.12,2.48);
 const lift=beat(2.43,3.1),snap=beat(3.21,3.59),recover=beat(3.85,4.94);
 const loaded=lift-snap,push=snap-recover;
 const lean=-.224*beat(2.39,3.12)+.429*beat(3.105,3.55)-.205*beat(3.77,4.88)+.01*sin(t*1.8);
 const wobble=.016*sin(t*1.78);
 const angle=-.665-.24*reel+.295*dip-1.586*lift-.07*beat(3.06,3.24)+2.086*snap-.485*recover+wobble;
 // Angular lag increases towards the tip. Integrate constant-length segments
 // instead of stretching the rod when it bows under acceleration.
 const decay=max(0,p-3.58);
 const flex=.083+.54*sin(lift*PI)-.19*(beat(2.94,3.15)-snap)
   -1.31*sin(PI*beat(3.246,3.594))+.42*Math.exp(-6*decay)*sin(24*decay);
 const x=414-46*loaded+47*push+sin(PI*reel)*5;
 const y=465-138*loaded-17*(reel-recover)+18*(dip-lift)-16*push;
 const along=(u,v=0)=>[x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle)];
 const rod=[[x,y]];
 for(let j=1;j<=20;j++){
  const theta=angle+flex*((j-.5)/20)**1.36;
  const [px,py]=rod[j-1];
  rod.push([px+cos(theta)*L/20,py+sin(theta)*L/20]);
 }
 return {x,y,along,rod,tip:rod[20],reel,lift,snap,lean,
  brace:beat(2.17,2.67)-beat(3.83,4.73),crank:reel*8*PI+1.28};
}
function captainRig(boat,x,y,w,tilt,shift,a,L){
 const unit=w/1774,p=castTime;
 const project=([u,v])=>{
  const h=u+267,k=v-824.91;
  return [x+unit*(h*cos(tilt)-k*sin(tilt)),y-shift+unit*(h*sin(tilt)+k*cos(tilt))];
 };
 tip=project(a.tip);
 const age=p-impact;
 const rest=[W*(mobile?.884:.817)+steer.x*W*.056+sin(t*1.5)*4,
   .768*H-shift+sin(t*2.2)*3.6+(age>=0?sin(age*19)*Math.exp(-6.3*age)*12:0)];
 const near=[x+.64*w,y+.072*w-shift];
 const flight=clamp((p-release)/(impact-release)),lift=smooth((p-2.39)/.71);
 // The float trails through the backswing, then flies free on a ballistic arc.
 const holdTime=min(p,release);
 const lag=.046+.065*smooth((holdTime-3.16)/.27);
 const anchor=lift&&flight<1?project(castPose(holdTime-lag,L).tip):tip;
 const hangX=anchor[0]+w*(.088*sin(PI*a.lift)-.072*smooth((holdTime-3.23)/.25));
 const hangY=anchor[1]+w*(.184-.092*smooth((holdTime-3.23)/.295));
 const startX=mix(mix(rest[0],near[0],a.reel),hangX,lift);
 const startY=mix(mix(rest[1],near[1],a.reel),hangY,lift);
 const drag=flight*(1.25-.25*flight);
 shot={p,flight,lift,whip:sin(PI*a.snap),x:mix(startX,rest[0],drag),
  y:mix(startY,rest[1],flight)-flight*(1-flight)*(rest[1]-startY+min(H*.65,w*1.22))};
 if(!boat.naturalWidth)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(unit,unit);ctx.translate(267,-824.91);
 ctx.lineJoin=ctx.lineCap='round';
 const ink='#341c1a',skin='#e99e69',yellow='#ffcd48';
 function stroke(points,color,width){
  ctx.beginPath();for(const pt of points)ctx.lineTo(...pt);
  path(null,ink,width+9);path(null,color,width);
 }
 function disk(point,r,color){
  ctx.beginPath();ctx.arc(...point,r,0,tau);path(color,ink,4.5);
 }
 // The handrail stays on the hull. The head, scarf and torso pivot at the waist.
 ctx.save();
 ctx.beginPath();ctx.rect(-200,-70,800,685);ctx.clip();
 ctx.beginPath();ctx.moveTo(33,635);ctx.lineTo(33,599);ctx.quadraticCurveTo(33,565,67,565);
 ctx.lineTo(414,565);ctx.quadraticCurveTo(463,565,460,602);ctx.lineTo(460,633);
 path(null,ink,32);path(null,'#cecdcb',23);
 ctx.translate(225,614);ctx.rotate(a.lean);ctx.translate(-225,-614);
 ctx.beginPath();ctx.moveTo(133,658);ctx.lineTo(177,490);
 ctx.quadraticCurveTo(222,405,301,479);ctx.quadraticCurveTo(319,540,316,658);path(yellow,ink,5);
 ctx.beginPath();ctx.moveTo(180,600);ctx.quadraticCurveTo(210,599,223,588);path(null,ink,4);
 ctx.beginPath();
 for(const [u,v] of [[-83,60],[380,60],[380,433],[324,474],[315,508],[246,479],
   [203,475],[166,524],[105,542],[-2,545],[-43,510],[-49,460],[-56,439],[-72,412]])ctx.lineTo(u,v);
 ctx.closePath();ctx.clip();ctx.drawImage(boat,-1154,0);ctx.restore();
 const shoulder=(u,v)=>[225+(u-225)*cos(a.lean)-(v-614)*sin(a.lean),
  614+(u-225)*sin(a.lean)+(v-614)*cos(a.lean)];
 const grip=[a.x,a.y],hub=a.along(-17,53);
 const knob=[hub[0]+37*cos(a.crank),hub[1]+37*sin(a.crank)];
 const butt=a.along(-89,12),offHand=knob.map((n,i)=>mix(n,butt[i],a.brace));
 function arm(shoulder,hand,far){
  const dx=hand[0]-shoulder[0],dy=hand[1]-shoulder[1],d=Math.hypot(dx,dy);
  const b=Math.sqrt(max(0,(far?101:124)**2-d*d/4))/max(1,d);
  const elbow=[shoulder[0]+dx*.5-dy*b,shoulder[1]+dy*.5+dx*b];
  const cuff=shoulder.map((n,i)=>mix(n,elbow[i],.52));
  stroke([shoulder,elbow,hand],far?'#ce7949':skin,far?38:46);
  stroke([shoulder,cuff],far?'#eeb237':yellow,far?56:71);
  disk(hand,far?28:24,skin);
  for(let j=0;j<2;j++){
   ctx.beginPath();ctx.moveTo(hand[0]+8,hand[1]+j*10);ctx.lineTo(hand[0]+21,hand[1]+j*9-2);path(null,ink,3);
  }
 }
 arm(shoulder(277,501),grip,true);
 const base=a.along(-139),end=a.along(93);
 ctx.beginPath();for(const point of a.rod)ctx.lineTo(...point);
 path(null,'#221b2c',max(10,2.42/unit));path(null,'#ffd580',max(4,1.04/unit));
 for(let j=4;j<=20;j+=4)disk(a.rod[j],max(7,1.34/unit),'#ffcd63');
 stroke([base,end],'#a76037',28);
 stroke([a.along(50),a.along(65)],'#fbd567',31);
 stroke([grip,hub],'#fdd265',13);
 disk(hub,34,'#e7a43e');disk(hub,23,'#744431');
 stroke([hub,knob],'#fbe091',9);
 disk(knob,11,ink);
 arm(shoulder(223,505),offHand,false);
 ctx.restore();
}
function surface(shift){
 const img=pictures.horizon,boat=pictures.angler;
 ctx.save();ctx.translate(0,-shift);
 // Place the small island on the horizon even in a narrow portrait crop.
 const bw=max(W*1.072,min(H*1.43,W*2.48)),bh=bw*941/1672;
 const left=clamp(W*(mobile?.762:.791)-bw*.782,W-bw+10,-10)+steer.x*4;
 const horizon=H*(mobile?.422:.445)+steer.y*3;
 const top=min(-6,horizon-.535*bh);
 ctx.fillStyle='#0873bf';ctx.fillRect(0,0,W,H+shift);
 if(img.naturalWidth){
  const src=img.naturalHeight*.535;
  // On tall screens leave blue sky around the final letters.
  const upperLeft=mobile?min(-.044*W,.80*W-bw*.54)+steer.x*2:left;
  const drift=sin(t*.122)*min(bw*.011,21);
  const dh=horizon-top;
  ctx.drawImage(img,0,0,img.naturalWidth,.88*src,upperLeft+drift,top,bw,.88*dh);
  ctx.drawImage(coast,left,top+coastStart*dh,bw,(1-coastStart)*dh+1);
  // Refraction increases with proximity to the boat.
  for(let i=0;i<42;i++){
    const band=(img.naturalHeight-src)/42;
    const delta=sin(i*.68+t*1.55)*.095*i;
    ctx.drawImage(img,0,src+i*band,img.naturalWidth,band,left+delta,horizon+i*(H-horizon)/42,bw,(H-horizon)/42+1.1);
  }
 }
 ctx.fillStyle="#11bca739";ctx.fillRect(0,horizon,W,H-horizon);
 sky();
 for(const [x,y,a,b] of glints){
  const py=horizon+5+y*y*(H-horizon),px=W*x+sin(t*b*2+a*10)*9;
  const intensity=max(0,sin(t*(1.1+b*2.5)+a*24));
  if(!intensity)continue;
  ctx.globalAlpha=intensity*.9;
  oval(px,py,(a*16+2)*y+2,.58+y,'#fffbd2',-.08);
  if(a>.71&&intensity>.9)sparkle(px,py,(intensity-.9)*(23+48*y));
 }
 ctx.globalAlpha=1;
 const w=mobile?min(W*.423,H*.363):min(W*.251,H*.438);
 const x=W*(mobile?.36:.362)+sin(t*.42)*w*.015+steer.x*w*.012;
 const y=H*(mobile?.634:.644)+sin(t*1.8)*w*.008+cos(t*.8)*w*.005;
 const L=min(1190,W*.30*1774/w,H*.53*1774/w),a=castPose(castTime,L);
 const tilt=.019*sin(t*1.58)+.084*a.lean;
 ctx.save();ctx.translate(x,y);ctx.scale(w,w);
 oval(0,.023,.477,.031,'#002c4a62');
 // Mirror thin strips of the hull in the ripples.
 if(boat.naturalWidth){
  ctx.save();ctx.scale(1,-1);
  for(let j=0;j<24;j++){
   const a=j/24,offset=.012*sin(j*.68+t*2)+.025*a*sin(j*1.8-t);
   ctx.globalAlpha=.51*(1-a);
   ctx.drawImage(boat,0,boat.naturalHeight*(.93-a*.86-.036),boat.naturalWidth,boat.naturalHeight*.036,-.5+offset,-(j+1)*.006,1,.0065);
  }
  ctx.restore();
 }
 ctx.beginPath();ctx.moveTo(-.55,-.63);ctx.lineTo(.55,-.63);
 for(let u=.55;u>=-.56;u-=.007)ctx.lineTo(u,.006*sin(32*u+t*2)+.004*sin(64*u+t));
 ctx.closePath();ctx.clip();ctx.rotate(tilt);
 if(boat.naturalWidth){
  ctx.translate(-.5,-.465);ctx.scale(1/1774,1/1774);ctx.translate(1154,0);
  // Separate the hull at the gunwale so the captain can transfer his weight.
  ctx.beginPath();ctx.rect(-1154,0,1774,887);
  for(const [i,[a,b]] of [[-78,60],[586,60],[586,615],[0,615],[-40,506],[-48,455],[-56,434],[-63,421],[-78,413]].entries())
   i?ctx.lineTo(a,b):ctx.moveTo(a,b);
  ctx.closePath();ctx.clip('evenodd');ctx.drawImage(boat,-1154,0);
 }
 ctx.restore();
 for(let i=0;i<54;i++){
  const u=((i*.157+t*.024)%1+1)%1-.53;
  const v=.006*sin(32*u+t*2)+.004*sin(64*u+t);
  oval(x+w*u,y+w*(v+.01*sin(i*13+t)),w*(.01+.019*abs(sin(i*5))),w*(.0017+.002*abs(cos(i))),'#fffcefcb',.08*sin(i+t));
 }
 position(toph,x+(-.405+.18*tilt)*w,y-(.18+.405*tilt)*w-shift,max(44,.197*w),max(44,.164*w));
 for(let i=0;i<5;i++){
  ctx.save();ctx.translate(x-w*(.397+.085*sin(t*.7+i)),y+w*(.071+.033*i+.013*cos(t+i)));
  const l=w*(.029+.009*cos(i));ctx.scale(l*(cos(t*.7+i)>0?-1:1),l);
  ctx.globalAlpha=.83;reefFish(i===2?6:i,i*2);ctx.restore()
 }
 position(captain,x+.32*w,y-.258*w-shift,max(52,.24*w),max(48,.277*w));
 captainRig(boat,x,y,w,tilt,shift,a,L);
 ctx.restore()
}
const schools=list(108,i=>({x:rand(),y:rand(),s:rand(),phase:rand()*tau,dx:0,dy:0}));
const motes=list(174,()=>[rand(),rand(),rand()]);
const leaves=list(17,i=>[i%2,rand(),rand(),rand()*tau]);
function kelp(){
 for(const [side,a,b,phase] of leaves){
  const h=(mobile?.10:.135)*H*(a+.23),x=(side?W:0)+(side?-1:1)*b*W*.11;
  const y=H+10+sin(depth*PI*2+phase)*H*.064;
  const bend=u=>x+(.09*sin(u*5+phase+t*.99)+.08*sin(t+phase)+.16*(side?-1:1))*u*h;
  const edge=u=>h*.055*(sin(u*PI)+.08)*(1+.14*cos(20*u+t*1.1));
  ctx.beginPath();
  for(let k=0;k<=18;k++){const u=k/18;ctx.lineTo(bend(u)-edge(u),y-h*u)}
  for(let k=18;k>=0;k--){const u=k/18;ctx.lineTo(bend(u)+edge(u),y-h*u)}
  path(['#06445ad4','#0a5967d9','#117577ac','#092946e6'][Math.floor(phase*4/tau)]);
 }
}
// Ink contours, flat shaded bodies, forked tails and a small unexpressive eye.
function reefFish(i,phase){
 const [body,back,fin]=[
  ['#26718a','#61d6e1','#ff9359'],['#216881','#39beda','#ffb36c'],
  ['#817e9c','#d8c9e1','#e3798e'],['#37888e','#a7e8db','#dcf5db'],['#cd5f50','#ffa75c','#ffcb78']
 ][[0,1,2,0,3,1,4][i%7]];
 const ink='#173a50',tail=-1.38+.14*sin(phase+t*8);
 ctx.save();ctx.scale(1,i%7===4?.55:1);
 ctx.beginPath();ctx.moveTo(-.67,0);ctx.lineTo(tail,-.47);ctx.lineTo(tail+.16,0);ctx.lineTo(tail,.48);ctx.closePath();path(fin,ink,.044);
 ctx.beginPath();ctx.moveTo(-.47,-.2);ctx.lineTo(-.06,-.67);ctx.quadraticCurveTo(.17,-.69,.34,-.3);path(fin,ink,.045);
 ctx.beginPath();ctx.moveTo(-.87,0);ctx.bezierCurveTo(-.26,-.71,.55,-.68,.91,.015);ctx.bezierCurveTo(.42,.56,-.12,.59,-.87,0);path(body,ink,.05);
 ctx.beginPath();ctx.moveTo(-.78,-.01);ctx.bezierCurveTo(-.19,-.68,.5,-.62,.86,0);ctx.quadraticCurveTo(.1,-.47,-.78,-.01);path(back);
 oval(.52,-.065,.12,.136,ink);oval(.52,-.065,.09,.104,'#f5f4dc');oval(.54,-.065,.052,.073,ink);
 ctx.restore()
}
// A pale pelagic visitor passes under the line between the shallows and the first ledge.
function passage(){
 if(depth<=.07||depth>=.94)return;
 const p=(depth-.07)/.87;
 ctx.save();ctx.translate(W*(1.65-2.3*p),H*(.64-.22*p));ctx.rotate(.09);
 const size=min(.006*W,.009*H);ctx.scale(size,size);
 ctx.globalAlpha=.91*smooth(p*5)*smooth((1-p)*5);
 const edge='#204055',skin='#9ebfca',shadow='#6889a2';
 ctx.beginPath();ctx.moveTo(-22,-12);ctx.quadraticCurveTo(-11,-33,0,-37);ctx.lineTo(8,-11);path(skin,edge,.4);
 ctx.beginPath();ctx.moveTo(42,-1);ctx.quadraticCurveTo(67,-24,76,-23);ctx.lineTo(63,0);ctx.lineTo(74,17);ctx.quadraticCurveTo(62,17,42,2);path(skin,edge,.5);
 ctx.beginPath();ctx.moveTo(-76,2);ctx.bezierCurveTo(-73,-20,-24,-28,16,-13);ctx.lineTo(54,-2);ctx.lineTo(54,3);ctx.bezierCurveTo(21,5,-8,31,-60,17);ctx.quadraticCurveTo(-78,12,-76,2);path(skin,edge,.45);
 ctx.beginPath();ctx.moveTo(-75,6);ctx.quadraticCurveTo(-24,20,49,2);ctx.bezierCurveTo(20,6,-31,35,-69,13);path(shadow);
 for(let j=0;j<4;j++){ctx.beginPath();ctx.moveTo(-39+j*4,-5);ctx.quadraticCurveTo(-33+j*4,0,-34+j*4,9);ctx.quadraticCurveTo(-31+j*4,1,-39+j*4,-5);path(edge)}
 ctx.beginPath();ctx.moveTo(-13,5);ctx.quadraticCurveTo(4,29,23,30+sin(t)*3);ctx.lineTo(9,4);path(skin,edge,.48);
 oval(-61,-2,1.42,1.22,edge);oval(-61.5,-2.5,.36,.35,'#ffffda');
 for(let j=0;j<6;j++)oval(-46+j*11,-12+3*sin(j),2.8,1.2,'#e9ddd4',.1);
 ctx.restore()
}

// Keep the swimmers below the text as long sections scroll on narrow screens.
function sceneOverflow(i){
 return mobile?clamp(off[i]+size[i]-H-lastY,0,max(0,size[i]-H)):0;
}
function fish(){
 const clearText=mobile?.47+(.17+sceneOverflow(5)/H)*(1-smooth(abs(depth-5)*2))
   +(.17+sceneOverflow(0)/H)*(1-smooth(abs(depth)*2)):0;
 const factor=clamp(W/1350,.62,1.28);
 for(let i=0;i<schools.length;i++){
  const f=schools[i],shoal=Math.floor(i/27),dir=shoal%2?-1:1;
  const group=[.275,.75,.53,.88][shoal],speed=.042+shoal*.005;
  const x0=((f.x*.53+shoal*.39+t*speed+depth*.22+1.52)%1.52-.26)*W;
  let x=dir===1?x0:W-x0;
  let y=(group+(f.y-.5)*.183+sin(t*1.5+f.phase)*.021+.096*sin(depth*2.4+group*8+x0/W*5-t*.51))*H;
  if(x<-80||x>W+80)continue;
  const textRight=depth>1.5&&depth<2.5||depth>3.5&&depth<5.5;
  // Keep the fish visible around the text, softened behind the actual reading area.
  const edge=textRight?1-x/W:x/W;
  const fade=mobile?smooth((y/H-clearText)*9):max(smooth((edge-(depth>3.5?.52:.416))*7),smooth((abs(y/H-.46)-.238)*8));
  let dx=0,dy=0;
  for(const [px,py,range] of [[pointer.x,pointer.y,122],[sx,sy,sw*.77+40]]){
   const dist=Math.hypot(x-px,y-py);
   const push=max(0,range-dist)/(dist+1);
   dx+=(x-px)*push;dy+=(y-py)*push;
  }
  f.dx=mix(f.dx,dx,min(dt*6,1));f.dy=mix(f.dy,dy,min(dt*6,1));
  x+=f.dx;y+=f.dy;
  ctx.save();ctx.translate(x,y);ctx.rotate(.11*sin(t*2+f.phase)+dir*clamp(f.dy*.008,-.65,.65));
  const s=(5+f.s*15)*factor*(.66+.15*shoal);
  ctx.scale(dir*s,s);ctx.globalAlpha=(.65+.33*f.s)*(.044+.956*fade);
  reefFish(i,f.phase);
  ctx.restore()
 }
}
// Moon jellies. Several bell profiles, translucent lobes, short inner
// fringes and crown markings share an ink palette across the whole bloom.
const bellArt={
 open:'M-99 20 C-100 -28 -53 -74 -3 -75 C51 -77 98 -34 99 15 Q100 33 89 40 Q68 54 22 55 Q8 65 -7 58 C-38 56 -96 57 -99 20 Z',
 round:'M-94 26 C-101 -25 -61 -73 -8 -77 C56 -82 100 -29 95 19 Q91 48 75 50 Q-8 60 -75 49 Q-91 44 -94 26Z',
 lip:'M-93 19 C-51 -4 51 -6 94 17 Q90 51 12 56 Q-81 56 -93 19Z',
 shade:'M-106 -35 C-91 -9 -58 -8 -26 -1 Q53 15 104 -18 L106 80 L-111 80 Z',
 light:'M-107 -16 Q-74 -69 -21 -78 Q67 -92 106 -15 Q85 -17 68 -29 Q1 -63 -71 -28 Q-88 -17 -107 -16Z',
 lobe:'M-24 23 Q-25 51 -10 74 Q-2 84 13 73 Q31 55 25 22 Z',
 window:'M32 44 C30 7 36 -25 55 -27 C78 -31 94 5 92 29 Q87 53 63 56 Q31 62 32 44Z',
 stripe:'M-18 -41 Q-8 -47 9 -45 C23 -44 26 -34 17 -33 Q2 -31 -13 -32 Q-25 -35 -18 -41 Z',
 petal:'M0 -71 C-26 -81 -48 -64 -41 -57 Q-35 -48 -18 -57 Z',
 crest:'M-6 -74 Q-27 -73 -23 -61 C-20 -50 17 -48 22 -60 C27 -72 8 -76 -6 -74Z'
};
for(const k of Object.keys(bellArt))bellArt[k]=new Path2D(bellArt[k]);
function medusa(x,y,r,id,alpha,angle,excite=0){
 const quiet=r<25,variant=id%5;
 const beat=t*(1.38+.089*(id%7))+id*4.13;
 const pulse=sin(beat)+.24*sin(beat*2);
 const sx=(1+.059*pulse-.084*excite)*r*.01;
 const sy=(1-.099*pulse+.11*excite)*r*.01;
 const edge='#355a71',milk=id%3===1?'#a5d4cf':'#93c6cd';
 const shell=variant%2?bellArt.round:bellArt.open;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle+.09*sin(beat*.62));
 ctx.scale(sx,sy);ctx.lineJoin=ctx.lineCap='round';
 function cel(form,fill,line=edge,opacity=1,weight=1.05){
  ctx.globalAlpha=opacity*alpha;
  if(fill){ctx.fillStyle=fill;ctx.fill(form)}
  if(line){ctx.strokeStyle=line;ctx.lineWidth=weight;ctx.stroke(form)}
 }
 if(!quiet){
  cel(bellArt.lip,'#345c79',edge,.68);
  if(variant===0||variant===2){
   // Fine filaments curl out from the underside and lag behind the pulse.
   for(const side of [-1,1]){
    const drift=sin(beat*.72+side)*8;
    ctx.globalAlpha=alpha*.83;ctx.beginPath();
    ctx.moveTo(side*78,16);ctx.bezierCurveTo(side*73,45,side*67,53,side*46+drift,81-6*pulse);
    ctx.quadraticCurveTo(side*51+drift,58,side*52,23);
    path('#96bec6a3',edge,1.15);
   }
  }
  for(let j=-7;j<=7;j++){
   const a=j/7,py=32-11*a*a;
   ctx.globalAlpha=alpha*.76;ctx.beginPath();ctx.ellipse(j*11,py,1.42,8+2*sin(j*3+id),a*.23,0,tau);
   path(id%2?'#dd98a5':'#eee6ae');
  }
 }
 ctx.save();ctx.scale(variant===2?1.14:.89,.85+.113*cos(beat));
 cel(bellArt.lobe,'#669caf',edge,.91);ctx.restore();
 cel(shell,milk,edge,quiet?.96:.91);
 ctx.save();ctx.clip(shell);
 cel(bellArt.shade,'#4c859f',null,.61);
 cel(bellArt.light,'#bbe2da',null,.28);
 if(!quiet){
  if(variant===0||variant===2||variant===3){
   for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);ctx.translate(variant===3?9:-1,7);
    cel(bellArt.window,'#325f7e',edge,.38,1.9);ctx.restore();
   }
  }
  if(variant===0||variant===3){
   for(let j=-8;j<=8;j++){
    const a=j/8;
    ctx.globalAlpha=alpha*.9;ctx.beginPath();ctx.ellipse(11*j,42-15*a*a,1.86,4+1.4*sin(j*1.7),a*.48+.22,0,tau);
    path('#fff3bc');
   }
  }
 }
 // Three organic dashes beneath a ring or a pair of petal marks.
 ctx.save();ctx.translate(12*sin(id*8),0);
 if(variant%2===0){
  cel(bellArt.crest,'#847f95',edge,.72);
  ctx.save();ctx.translate(0,-22);ctx.scale(.6,.68);cel(bellArt.crest,milk,edge,.95);ctx.restore();
 }else{
  cel(bellArt.petal,'#697a93',edge,.79);
  ctx.scale(-1,1);cel(bellArt.petal,'#697a93',edge,.79);
 }
 if(!quiet&&variant!==1){
  for(let j=0;j<3;j++){
   ctx.save();ctx.translate(0,j*13+(variant===2?29:1));
   ctx.translate(0,-39);ctx.scale(1-.235*j,1-.16*j);ctx.translate(0,39);
   cel(bellArt.stripe,j===0&&variant===0?'#aa8996':'#65829a',edge,.79,1.3);
   ctx.restore();
  }
 }
 ctx.restore();ctx.restore();
 cel(shell,null,edge,.96,quiet?2.4:1.24);
 ctx.restore();
}
const swarm=list(60,i=>({u:(i%10+rand()*.84)/10,v:(Math.floor(i/10)+rand()*.81)/6,
 radius:.065+.207*rand(),phase:rand()*tau}));
const foreground=[
 [.084,.129,.49,-.34],[.69,.15,.45,.25],[.48,.222,.32,.17],
 [.14,.44,.62,-.16],[.84,.40,.56,.28],[.36,.71,.52,-.29],
 [.75,.78,.63,.25],[.07,.84,.87,-.16],[.495,.475,1,.16]
];
function jellyGarden(){
 const delta=depth-5;
 if(abs(delta)>.94){jelly.hidden=true;return}
 const fade=1-smooth((abs(delta)-.29)/.58);
 if(!fade){jelly.hidden=true;return}
 const spread=smooth((abs(delta)-.07)/.47);
 const left=mobile?-.026*W:-.018*W;
 const width=W*(mobile?1.044:.47+.53*spread);
 const height=H*(mobile?.273+.38*spread:.829);
 const top=H*(mobile?.685-.18*spread:.103)-H*delta*.81+sceneOverflow(5)*(1-spread);
 const r=min(width*.204,height*.257);
 const age=t-jolt;
 const ping=sin(PI*clamp(age/2))**2;
 const mixLight=mobile?.84:.94;
 for(let i=0;i<swarm.length;i++){
  const f=swarm[i];
  const x=left+width*(f.u+.026*sin(t*.34+f.phase));
  const rise=f.v-t*(.012+.038*f.radius),v=rise-Math.floor(rise);
  const y=top+v*height+H*delta*.39;
  const edge=smooth(v*8)*smooth((1-v)*8)*smooth((1-f.u)*7);
  if(y<-r||y>H+r||edge<.03)continue;
  medusa(x,y,r*f.radius,i+12,fade*edge*(.29+f.radius*1.57),.33*cos(f.phase));
 }
 // Packed mid-distance bells drift at their own speeds, rising on contraction.
 for(let i=0;i<19;i++){
  const f=swarm[i*3];
  const u=(i%5+.46)/5+.039*sin(t*.24+f.phase);
  const v=(Math.floor(i/5)+.38)/4.1+.084*cos(f.phase+t*.32);
  const rr=r*(.23+f.radius*.97);
  medusa(left+width*u,top+v*height+H*delta*.21,rr,i+23,fade*(.51+f.radius*.66),.48*cos(i));
 }
 for(let i=0;i<foreground.length;i++){
  const [u,v,s,a]=foreground[i],main=i===foreground.length-1;
  const x=left+width*u+r*(.18*sin(.46*t+i)+.075*steer.x);
  const ripple=sin(PI*clamp((age-abs(u-.5)*1.28)/1.42));
  const y=top+height*v+r*(.147*cos(.71*t+2*i)+.046*sin(t*1.83+3*i)-(main?ping*.66:ripple*.29));
  medusa(x,y,r*s,main?0:i+1,fade*(main?1:mixLight),a,main?ping:ripple);
  if(main){
   if(abs(delta)<.39)position(jelly,x,y,r*1.97,r*1.44);
   else jelly.hidden=true;
  }
 }
}

// A single reef continues behind every stop. The ceiling recedes as the
// camera sinks, and the warm surface light gives way to blue shadow.
function landscape(){
 const img=pictures.lagoon,d=clamp(depth/6);
 const zoom=1.035+.26*d+.016*sin(depth*2.3);
 const w=mobile?W*1.28*zoom:max(W,H*1.51)*zoom,h=max(H*zoom,w/1.86);
 const x=(W-w)*(.50+.28*sin(depth*2.7+.3))+steer.x*7;
 const y=(H-h)*(.07+.92*smooth(d*2.8))+steer.y*4-3;
 ctx.fillStyle='#055063';ctx.fillRect(0,0,W,H);
 if(img.naturalWidth)ctx.drawImage(img,x,y,w,h+7);
 ctx.globalAlpha=.13+.69*d;
 shade(0,0,0,H,'#062559','#04214f','#071431');
 ctx.globalAlpha=1;
 const right=max(1-smooth(abs(depth-2)*1.8),1-smooth(max(0,abs(depth-4.5)-.5)*1.8));
 if(mobile)shade(0,0,0,H*.74,'#03193290','#0217339c','transparent');
 else{
  ctx.globalAlpha=1-right;
  shade(0,0,W*.69,0,'#02173375','#02173379','transparent');
  if(right){ctx.globalAlpha=right;shade(W,0,W*.32,0,'#00193275','#01193376','transparent')}
  ctx.globalAlpha=1;
 }
 shade(0,0,0,H*.24,'#02203352','transparent');
}
// Paint a whole fish from the six-cell atlas. Only the tail fans across
// narrow, overlapping strips, leaving the ink around the eyes undistorted.
function swimmer(i,x,y,width,dir,phase,alpha=1){
 const atlas=pictures.shoal;if(!atlas.naturalWidth||alpha<=0)return;
 const cw=atlas.naturalWidth/2,ch=atlas.naturalHeight/3;
 const h=width*ch/cw,bx=(i%2)*cw,by=Math.floor(i/2)*ch;
 const speed=t*(i===0?2.9:3.8)+phase;
 ctx.save();ctx.translate(x,y);ctx.scale(-dir,1);
 ctx.rotate(.072*sin(phase+t*.98));ctx.globalAlpha=alpha;
 const start=i===0?.47:.66;
 ctx.drawImage(atlas,bx,by,cw*start,ch,-width/2,-h/2,width*start,h);
 for(let j=0;j<16;j++){
  const u=j/16,a=start+(1-start)*u,span=(1-start)/16;
  const offset=h*u*u*.093*sin(3.9*u-speed);
  ctx.drawImage(atlas,bx+a*cw,by,span*cw,ch,(a-.5)*width-.42,offset-h/2,width*span+.42,h);
 }
 ctx.restore()
}
function visitors(){
 const size=min(W,H*1.65);
 // Crimson squid and two smaller companions glide through the open water.
 const intro=1-smooth((depth-.12)/.42);
 if(intro){
  const x=W*((mobile?.55:.772)+.064*cos(.38*t)+.78*min(0,depth)+.46*max(0,depth));
  const y=H*((mobile?.764:.435)+(mobile?.035:.061)*sin(t*.57)-.49*depth)+sceneOverflow(0);
  swimmer(0,x,y,size*(mobile?.64:.346),-1,1,intro);
  swimmer(3,x-.105*W,y+H*(mobile?.111:.157),size*(mobile?.176:.087),-1,3,intro);
  swimmer(3,x-.035*W,y+H*(mobile?.135:.19),size*(mobile?.151:.071),-1,1,intro);
 }
 // Smaller reef residents move in loose pairs along the shelf edges.
 for(let i=1;i<=5;i++){
  const delta=i-depth,alpha=1-smooth((abs(delta)-.29)*2.4);
  if(!alpha)continue;
  const dir=i%2===0?1:-1;
  const x=W*((dir===1?.224:.775)+.09*sin(t*.38+i)+.69*dir*delta);
  const y=H*((mobile?(i===5?.855:i===4?.9:.466):i===5?.72:.157)+.041*cos(t*.78+i)+.78*delta)+(i===5?sceneOverflow(5):0);
  const w=size*(mobile?.20:.144);
  swimmer([0,1,4,3,5,2][i],x,y,w,dir,i,alpha);
  if(i!==5)swimmer(i===3?3:1,x-dir*.81*w,y+.17*w,.59*w,dir,i+1,alpha);
 }
 // Between stops, a second, faster layer crosses the fishing line.
 for(let i=1;i<=5;i++){
  const u=(depth-i-.14)/.72;
  if(u<=0||u>=1)continue;
  const dir=i%2?1:-1;
  const x=W*(dir===1?1.64*u-.32:1.32-1.64*u);
  const y=H*(.63-.24*u+.063*sin(t*1.5+i));
  swimmer([0,2,5,0,4,1][i],x,y,size*(mobile?.74:.38),dir,i,sin(PI*u));
 }
 if(depth>5.2){
  const w=size*(mobile?.64:.307);
  const hop=sin(PI*clamp((t-swoop)/1.68));
  const x=W*(.50+.134*sin(t*.36))+.12*w*hop;
  const y=H*((mobile?.839:.797)+.03*sin(t*.83)+(6-depth)*.87)-w*.19*hop+sceneOverflow(lastScene);
  swimmer(5,x,y,w,1,3);position(nautilus,x,y,w*.76,w*.37);
 }else nautilus.hidden=true;
}
function sunlight(){
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<10;i++){
  const rx=(.03+(i*.327)%1+.05*sin(.26*t+i))*W,span=W*(.018+i*.008);
  const lean=(rx-W*.63)*.46+W*sin(i+t*.43)*.031;
  ctx.beginPath();ctx.moveTo(rx,-1);ctx.lineTo(rx+span*.5,-1);ctx.lineTo(rx+lean+span,H);ctx.lineTo(rx+lean-span,H);
  const beam=ctx.createLinearGradient(0,0,0,H);
  beam.addColorStop(0,'rgba(125,246,240,'+(.125/max(1,depth))+')');beam.addColorStop(.8,'rgba(49,186,206,0)');path(beam);
 }
 for(const [x,y,a] of motes){
  const px=W*x+9*sin(t*.7+a*10),py=H*((y+400+depth*.36-t*(a+.3)*.021)%1);
  ctx.globalAlpha=.54+.29*sin(3*t+a*12);
  oval(px,py,a*1.85,a*1.85,a>.84?'#fff8b3':'#a4f5fa');
 }
 ctx.restore()
}
function bubble(x,y,r,alpha){
 ctx.save();ctx.globalAlpha=alpha;
 oval(x,y,r,r,'#b1edff20',0,'#e2fff7af');
 oval(x-r*.32,y-r*.42,r*.23,r*.13,'#fffcdf',-.7);ctx.restore()
}
// A pair of reef fish leap away from the bobber in quick succession.
function skipFish(age,x,y,scale){
 for(let i=0;i<2;i++){
  const u=(age-.43-i*.18)/.77;
  if(u<0||u>1.55)continue;
  const span=scale*(135-30*i),height=scale*(47-12*i);
  const start=x-scale*(29+14*i),level=y+scale*(9+14*i);
  const v=min(u,1),rise=4*v*(1-v);
  ctx.save();
  if(u<1){
   const px=start-span*v;
   oval(px,level+scale*3,scale*(14-4*rise),scale*3,'#04456670');
   ctx.save();ctx.translate(px,level-height*rise);
   ctx.rotate(Math.atan(4*height*(1-2*v)/span));
   const r=scale*(15-i*3);
   ctx.scale(-r,r);reefFish(i?0:6,i+v*2);ctx.restore();
  }
  const a=(u%1)/.55;
  if(a<1){
   const px=u>=1?start-span:start;
   ctx.globalAlpha=1-a;
   oval(px,level,scale*(7+29*a),scale*(2+3*a),null,0,'#fffcd9');
   for(let k=0;k<6;k++){
    const side=k%2?1:-1,dy=4*a*(1-a)*(9+k*3);
    oval(px+side*scale*(k+5)*a*2,level-scale*dy,scale*1.7,scale*(4-a*2),'#edffed',side*.49);
   }
  }
  ctx.restore();
 }
}
let tip=[0,0];
function guide(){
 const cast=smooth((depth+1)*2.1),d=clamp(depth,0,6),k=min(5,Math.floor(d));
 const lane=mobile?[.946,.045,.952,.045,.948,.046,.949]:[.905,.495,.506,.495,.398,.915,.088];
 const dest=mix(lane[k],lane[k+1],smooth(d-k));
 sx=W*mix(mobile?.88:.824,dest,cast)+sin(t*1.7)*(mobile?2:6)+steer.x*W*(mobile?.012:.027);
 sy=H*mix(mobile?.744:.781,.69+.055*sin(d*2.4),cast)+sin(t*2)*5+clamp(dy*1.3,-32,32)-H*.19*sin(PI*smooth((depth+1)*3.3));
 if(shot&&cast<1){
  sx=mix(shot.x,sx,cast);sy=mix(shot.y,sy,cast);
 }
 sw=60;
 const fade=smooth((depth+.6)*2.6);
 const x=mix(tip[0],sx+sin(t)*(mobile?4:13),fade),y=mix(tip[1],-40,fade);
 const flying=shot?sin(shot.flight*PI)*(1-cast):0;
 const whip=shot?shot.whip*(1-cast):0;
 ctx.save();ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x,y);
 // Travelling wave along the slack monofilament, pinned at both ends.
 for(let j=1;j<=34;j++){
  const u=j/34,arc=u*(1-u)*4;
  const wave=sin(u*6.9-t*3.1)*(3+flying*13+whip*7)*u**.8;
  ctx.lineTo(mix(x,sx,u)+arc*((sin(t*.83)*10+wave)*(mobile?.28:1)-flying*W*.038-whip*W*.028),
    mix(y,sy,u)+arc*((1-cast)*(14-flying*H*.086-whip*H*.072)+wave*.66));
 }
 path(null,'#16304482',2.12);path(null,'#fffad2',1.06);
 if(depth<-.87&&shot){
  const age=shot.p-impact;
  if(age>.4&&age<1.84)skipFish(age,sx,sy,clamp(W/1190,.54,1.37));
  if(shot.lift<.25||age>=0)oval(sx,sy+3,16+sin(t*3)*3,3,null,0,'#fffdddac');
  if(age>=0&&age<.85){
   ctx.save();ctx.globalAlpha=1-age/.85;
   const size=mobile?.66:1;
   for(let k=0;k<3;k++)oval(sx,sy+4,(age+.1)*(106-k*27)*size,2+age*(14-k*4),null,0,'#fffadc');
   const rise=sin(PI*clamp(age/.36));
   for(const side of [-1,1]){
    ctx.save();ctx.translate(sx,sy+3);ctx.scale(side*size,size);
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.quadraticCurveTo(13,-4*rise,18,-33*rise);ctx.lineTo(17,-12*rise);
    ctx.quadraticCurveTo(26,-19*rise,35,-22*rise);
    ctx.quadraticCurveTo(24,0,49,0);ctx.closePath();path('#e1fffa');
    ctx.restore();
   }
   for(let k=0;k<13;k++){
    const v=age*(1.6+.4*sin(k));
    if(v<1)oval(sx+v*56*cos(k*2.4),sy-4*v*(1-v)*(23+12*sin(k*18)),2,3,'#efffff');
   }
   ctx.restore()
  }
 }
 const floatScale=mix(mobile?.51:.66,mobile?.76:1,cast);
 ctx.translate(sx,sy);ctx.scale(floatScale,floatScale);ctx.rotate(sin(t*1.4)*.15+clamp(dy*.009,-.34,.34)+flying*.72);
 glow(0,0,34,'#fcd57076');
 ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(0,23);ctx.bezierCurveTo(0,36,16,33,12,20);ctx.lineTo(9,24);path(null,'#253d4c',3);path(null,'#ffedb4',1.7);
 oval(0,0,9,12,'#fff8d5',0,'#572928');ctx.beginPath();ctx.ellipse(0,0,9,12,0,PI,tau);path('#ee5334');oval(-3,-5,2,3,'white');
 ctx.restore()
}
const collected=new Set();
let jolt=-50,swoop=-50;
function deep(){
 landscape();sunlight();
 jellyGarden();
 passage();fish();visitors();kelp();
 const i=Math.round(depth);
 if(i>=1&&i<=4&&abs(depth-i)<.46&&!collected.has(i)){
  const x=mobile?[0,.92,.08,.91,.08][i]:[0,.876,.162,.88,.162][i];
  const y=[0,.825,.815,.814,.815][i];
  const py=H*((mobile?.8:y)+(i-depth)*.23);
  position(treasure,W*x,py,44,44);
  treasure.dataset.scene=i;
  treasure.firstElementChild.style.rotate=(-15+sin(t*2)*6)+'deg';sparkle(W*x+18,py-15,4+sin(t*3)*3);
 }else treasure.hidden=true;

}
let burst=[],timeout;
function spray(x,y,count=12,heart=false){
 if(paused)return;
 for(let i=0;i<count;i++)burst.push({x,y,v:(rand()-.5)*113,u:rand()*90+58,start:t,life:.52+rand()*.92,r:2+rand()*6,heart});
 burst=burst.slice(-70)
}
function notify(message){
 const label=$('#notice');label.textContent=message;label.classList.add('lit');clearTimeout(timeout);
 timeout=setTimeout(()=>label.classList.remove('lit'),2600);
}
function center(el){
 const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height*.3]
}
treasure.onclick=()=>{
 collected.add(Number(treasure.dataset.scene));
 spray(...center(treasure),24);
 treasure.hidden=true;
 notify(collected.size===4?'All 4 shells collected!':'Shell found!  '+collected.size+' / 4');
 if(collected.size===4)spray(W/2,H*.88,24,true);
};
toph.onclick=()=>spray(...center(toph),9,true);
nautilus.onclick=()=>{
 swoop=t;spray(...center(nautilus),26);


};
jelly.onclick=()=>{
 jolt=t;spray(...center(jelly),23);
 if(paused)notify('Moon jelly')
};
const foam=$('#foam');
let lastSpawn=0;
addEventListener('pointermove',e=>{
 pointer.x=e.clientX;pointer.y=e.clientY;
 if(paused||e.pointerType!=='mouse'||journal.open||modal.open||matchMedia('(forced-colors:active)').matches)return;
 document.body.classList.add('bubble');foam.style.transform='translate3d('+pointer.x+'px,'+pointer.y+'px,0)';
 foam.classList.toggle('near',!!e.target.closest('button,a'));
 if(!foam.classList.contains('near')&&t-lastSpawn>.058){spray(pointer.x,pointer.y,1);lastSpawn=t}
});
const resetCursor=()=>{document.body.classList.remove('bubble');pointer.x=pointer.y=-500};
addEventListener('pointerover',e=>{
 if(e.pointerType==='mouse')foam.classList.toggle('near',!!e.target.closest('button,a'));
});
document.addEventListener('pointerleave',resetCursor);window.addEventListener('blur',resetCursor);
document.addEventListener('keydown',e=>{if(e.key==='Tab')resetCursor()});
addEventListener('pointerdown',e=>{
 if(e.target.closest('dialog,button,a'))return;
 pointer.x=e.clientX;pointer.y=e.clientY;
 if(depth<-.97){recast();return}
 spray(pointer.x,pointer.y,12);
});
function particles(){
 burst=burst.filter(p=>t-p.start<p.life);
 for(const p of burst){
  const age=t-p.start,x=p.x+age*p.v,y=p.y-p.u*age,alpha=1-age/p.life;
  if(p.heart){
   ctx.save();ctx.fillStyle='#ff6563';ctx.globalAlpha=alpha;ctx.font='bold 21px serif';ctx.fillText('♥',x,y);ctx.restore()
  }else bubble(x,y,p.r*alpha,alpha)
 }
}
function breakwater(y){
 const crest=x=>y+H*.015*sin(x*.014+t*2)+8*sin(x*.026-t*2);
 ctx.save();ctx.beginPath();ctx.moveTo(0,-1);
 for(let x=0;x<=W+7;x+=7)ctx.lineTo(x,crest(x));
 ctx.lineTo(W,-1);ctx.clip();surface((depth+1)*H*.88);ctx.restore();
 for(let j=3;j>=0;j--){
  ctx.beginPath();
  for(let x=0;x<=W+7;x+=7)ctx.lineTo(x,crest(x)+j*6+sin(x*.023+t*3)*j*3);
  path(null,['#ffffee','#83fff2','#0ab5be','#4cdeda90'][j],6+j*3)
 }
 for(const [a,b,r] of motes.slice(0,54))bubble(a*W,crest(a*W)+b*87,1+r*7,.72)
}
let last=0,oldPaused,oldDepth,reading;
function frame(now){
 requestAnimationFrame(frame);
 const y=scrollY;
 if(journal.open||modal.open){if(document.body.classList.contains('bubble'))resetCursor();return}
 if(oldPaused!==paused){dirty=true;oldPaused=paused;if(paused){resetCursor();burst=[]}}
 if(paused&&!dirty&&lastY===y)return;
 if(now-last<15&&y===lastY&&!dirty)return;
 const elapsed=paused?0:min(.085,(now-last)/1000);
 dt=min(.05,elapsed);last=now;t+=dt;
 dy=paused?0:mix(dy,y-lastY,.134);lastY=y;
 const follow=pointer.x>=0&&!paused;
 steer.x=mix(steer.x,follow?pointer.x/W-.5:0,.079);
 steer.y=mix(steer.y,follow?pointer.y/H-.5:0,.079);
 let k=0;while(k<lastScene&&y>=off[k+1])k++;
 const scrollable=max(0,size[k]-H);
 const target=y<off[0]?y/off[0]-1:k+(k===lastScene?0:clamp((y-off[k]-scrollable)/(off[k+1]-off[k]-scrollable)));
 const chapter=castCamera(target,elapsed);
 // Keep the original deep-water swim between Experience and Contact,
 // with no second stop for the biography.
 depth=chapter;
 waterline(depth);
 if(diveArrow.classList.contains('submerged')!==(target>-.982))diveArrow.classList.toggle('submerged',target>-.982);
 if(dirty||oldDepth!==depth){
  oldDepth=depth;dirty=false;
  const i=Math.max(0,Math.round(chapter));
  document.body.classList.toggle('afloat',depth<-.53);
  scenes.slice(1,6).forEach((scene,n)=>scene.classList.toggle('surfaced',abs(n+1-depth)<.34));
  if(i!==prevIndex){
   const deeper=$('#deeper');
   deeper.hidden=i===0||i===lastScene;
   if(i<lastScene){
    deeper.href='#'+scenes[i+1].id;
    const title=['FashionForward','City Watch','ZARA','BiteFinder','Experience','Contact'][i];
    deeper.querySelector('span').textContent=title;
    deeper.setAttribute('aria-label','Dive to '+title);
   }
   active(i);prevIndex=i;$('#homeTime').hidden=i!==0;$('#depth').hidden=!i}
  const m=Math.round(depth*depth*18);
  if(m!==reading){$('#depth').textContent=m+' m  ·  Surface';reading=m}
  copy.forEach((el,index)=>{
   const d=index-chapter;
   const alpha=1-smooth((abs(d)-.18)/.39);
   el.style.opacity=alpha;
   el.style.transform=paused?'':'translateY('+clamp(d*45,-50,50)+'px)';
   el.style.pointerEvents=alpha<.2?'none':'';
  });
 }
 if(depth<=-.985){
  surface((depth+1)*H*.88);
  jelly.hidden=nautilus.hidden=treasure.hidden=true;
 }else{
  deep();
  if(depth<-.175)breakwater(H*(1.047-(depth+1)*1.41));else captain.hidden=toph.hidden=true;
 }
 guide();particles()
}
requestAnimationFrame(frame);
})();
