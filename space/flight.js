// A single animation clock keeps the scene and the flight camera in sync.
(() => {
 const {cos,sin,atan2,PI,max,min,abs,exp}=Math, tau=PI*2;
 const clamp=x=>min(1,max(0,x)),mix=(a,b,p)=>a+(b-a)*p;
 const smooth=(a,b,t)=>{const p=clamp((t-a)/(b-a));return p*p*(3-2*p)};
 const follow=(a,b,speed,dt)=>mix(a,b,1-exp(-dt*speed));
 const root=document.documentElement,work=$('#work'),experience=$('#experience');
 const picture=$('.vista picture'),crossing=$('.crossing'),skip=$('#skip-flight'),pilot=$('#pilot');
 const cosmos=$('#cosmos'),back=cosmos.getContext('2d');
 const air=$('#airspace'),front=air.getContext('2d');
 const worlds=$('#worlds'),orbit=worlds.getContext('2d');
 const links=all('header a[data-go]'),projectLinks=all('.project-link'),buttons=all('.role button'),worldButtons=all('.world');
 const bg=new Image();bg.src='/space/assets/wayfarer.webp';
 const universe=$('.universe'),gallery=$('#projects'),path=$('.flight');
 const compact=matchMedia('(max-width:700px)'),tall=matchMedia('(max-aspect-ratio:699/1000)');
 let width,height,ow,oh,stars=[],last=0,clock=0,request,needsUpdate=true;
 let my=0,mx=0,aimX=0,aimY=0,currentFlight=null,frameTravel=0;
 let attention=-1,hoverPilot=false,scrollSpeed=0;
 const landingEffects=new Set();

 function resize(c,g,w,h,limit){
   const ratio=min(devicePixelRatio||1,limit);
   if(c.width!==Math.round(w*ratio)||c.height!==Math.round(h*ratio)){
     c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
     g.setTransform(ratio,0,0,ratio,0,0);
   }
 }
 function measure(){
   width=root.clientWidth;height=innerHeight;
   resize(air,front,width,height,1.75);
   resize(cosmos,back,width,height,1.5);
   ow=worlds.clientWidth;oh=worlds.clientHeight;
   resize(worlds,orbit,ow,oh,2);
   if(!stars.length){
     for(let i=0;i<1600;i++){
       const a=random()*tau,d=Math.sqrt(random())*.82;
       stars.push({x:d*cos(a),y:d*sin(a),z:random(),p:random()*tau,r:.22+random()**4*1.18,gold:random()>.48});
     }
   }
   updateNavigation();wake();
 }
 function wake(){
   needsUpdate=true;
   if(!request)request=requestAnimationFrame(paintFrame);
 }
 window.addEventListener('scroll',()=>{updateNavigation();wake()},{passive:true});
 window.addEventListener('resize',measure);
 new ResizeObserver(measure).observe(worlds);
 new ResizeObserver(()=>{updateNavigation();wake()}).observe(universe);
 window.addEventListener('pointermove',e=>{
   const touch=e.pointerType==='touch';
   aimX=touch&&!currentFlight?0:e.clientX/width*2-1;
   aimY=touch&&!currentFlight?0:e.clientY/height*2-1;
 },{passive:true});
 window.addEventListener('pointerup',e=>{if(e.pointerType==='touch')aimX=aimY=0});
 document.addEventListener('pointerleave',()=>{aimX=aimY=0});
 document.addEventListener('visibilitychange',()=>{last=0;wake()});
 window.addEventListener('globes-ready',wake);
 bg.onload=wake;
 reduced.addEventListener('change',wake);
 $('#motion').addEventListener('click',wake);
 all('[data-view]').forEach(b=>b.addEventListener('click',wake));
 // Angular position of the two worlds in their shared orbit.
 let selected=0,angle=0,goal=0,startAngle=0,switchTime=0,drag=null,ignoreClick=false;
 const sphereData=[{turn:.37,v:0,hover:0},{turn:.01,v:0,hover:0}];
 function selectRole(i,toggle=false){
   const close=toggle&&buttons[i].getAttribute('aria-expanded')==='true';
   if(i!==selected){
     selected=i;startAngle=angle;goal=i*PI;switchTime=clock;
     if(paused)angle=goal;
   }else if(!close&&!paused)sphereData[i].v=.48;
   buttons.forEach((b,n)=>{
     const active=n===i&&!close;
     const text=document.getElementById(b.getAttribute('aria-controls'));
     b.setAttribute('aria-expanded',String(active));
     worldButtons[n].setAttribute('aria-pressed',String(n===i));
     text.hidden=!active;
     if(active&&!paused)text.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:340,fill:'both'});
   });
   chime(i?72:76);wake();
 }
 worldButtons.forEach((b,i)=>{
   buttons[i].onclick=()=>selectRole(i,true);
   b.onclick=e=>{
     if(e.detail&&ignoreClick){ignoreClick=false;return}
     selectRole(i);
   };
   b.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();
     sphereData[i].turn+=e.key==='ArrowRight'?.05:-.05;wake();
   };
   b.onpointerdown=e=>{
     if(e.button!==0||drag)return;
     ignoreClick=false;
     drag={i,id:e.pointerId,x:e.clientX,start:e.clientX,time:e.timeStamp};
     sphereData[i].v=0;b.setPointerCapture(e.pointerId);
   };
   b.onpointermove=e=>{
     if(!drag||e.pointerId!==drag.id)return;
     if(abs(e.clientX-drag.start)<4&&!ignoreClick)return;
     ignoreClick=true;
     const diff=(e.clientX-drag.x)/max(120,b.offsetWidth*2.5);
     sphereData[i].turn+=diff;
     sphereData[i].v=max(-1,min(1,diff*1000/max(12,e.timeStamp-drag.time)));
     drag.x=e.clientX;drag.time=e.timeStamp;wake();
   };
   b.onlostpointercapture=()=>{drag=null};
 });
 function drawWorlds(t,dt){
   if(!ow)return;
   orbit.clearRect(0,0,ow,oh);
   if(angle!==goal)angle=paused?goal:mix(startAngle,goal,smooth(0,.96,t-switchTime));
   const worldsNow=[0,1].map(i=>{
     const d=sphereData[i],a=angle+PI*i,f=.5+.5*cos(a);
     const yOffset=sin(t*.64+3*i)*.014+my*.018;
     const x=ow*(.62-.184*cos(a)+.113*sin(a)+mx*.012*(f+.4));
     const y=oh*(.41+.16*cos(a)+.169*sin(a)+yOffset);
     const r=min(ow*.237,oh*.339)*(.36+.64*f);
     const el=worldButtons[i];
     const diameter=max(46,r*2);
     el.style.width=el.style.height=diameter+'px';
     el.style.transform='translate3d('+(x-diameter/2)+'px,'+(y-diameter/2)+'px,0)';
     el.style.zIndex=f>.5?2:1;
     if(drag?.i!==i&&!paused){d.turn+=dt*((i?.012:.008)+d.v);d.v*=exp(-dt*2)}
     d.hover=follow(d.hover,el.matches(':hover,:focus-visible')?1:0,9,dt);
     return {i,x,y,r,f,d};
   }).sort((a,b)=>a.f-b.f);
   for(const {i,x,y,r,f,d} of worldsNow){
     models.planet(orbit,i,x,y,r,d.turn,-.37+.14*i+.034*sin(t*.45)+my*.07,.16+.84*f,t,d.hover);
   }
   const s=ow*.081;
   for(let i=0;i<3;i++){
     const phase=t*.68+i;
     const x=ow*(.097+i*.064+.037*sin(t*.49)),y=oh*(.28-.064*i+.029*sin(phase));
     models.fish(orbit,x,y,s*(.68+.2*i),-.35+cos(phase)*.19,t*6+i);
   }
   models.glint(orbit,.77*ow,.782*oh,ow*.018*(.87+sin(t)*.25));
   models.glint(orbit,.74*ow,.81*oh,ow*.008);
 }
 // Camera-space projection. Faster movement lengthens the near particles
 // into streaks. The same field remains in the sky behind the projects.
 function field(c,depth,pace,drift,alpha,t,roll=0){
   const size=max(width,height);
   const focal=size*.91,ux=width*(.5+pace*.075*mx),uy=height*(.46+pace*.058*my);
   const cs=cos(roll),sn=sin(roll);
   const count=min(stars.length,Math.round((width*height/1420+390)*(.81+pace*.55)));
   c.save();c.globalAlpha*=alpha;const opacity=c.globalAlpha;
   c.lineCap='round';
   for(let i=0;i<count;i++){
     const s=stars[i],z=.02+((s.z-depth)%1+1)%1;
     if(z<.055)continue;
     const dx=s.x*focal-14*mx,dy=s.y*focal-11*my-drift;
     const x=(dx*cs-dy*sn)/z,y=(dy*cs+dx*sn)/z;
     const X=ux+x,Y=uy+y;
     if(X< -90||Y< -90||X>width+90||Y>height+90)continue;
     const rad=min(4.2,s.r*(.55+.33/z)),stretch=min(.72,pace*.075/z);
     const twinkle=.68+.31*sin(s.p+t*(1.2+s.p*.13));
     c.globalAlpha=opacity*twinkle*clamp((1.02-z)*5);
     c.fillStyle=c.strokeStyle=s.gold?'#ffdf95':'#caeaff';
     if(stretch>.002){
       c.beginPath();c.lineWidth=min(4,rad*1.4);
       c.moveTo(X-x*stretch,Y-y*stretch);c.lineTo(X,Y);c.stroke();
     }
     if(s.r>1.32)models.glint(c,X,Y,rad*3.8);
     else{
       c.beginPath();c.arc(X,Y,rad,0,tau);c.fill();
     }
   }
   c.restore();
 }
 function steering(el,i){
   el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')attention=i});
   el.addEventListener('pointerleave',()=>{if(attention===i)attention=-1});
   el.addEventListener('focus',()=>{if(el.matches(':focus-visible'))attention=i});
   el.addEventListener('blur',()=>{attention=-1});
 }
 projectLinks.forEach(steering);
 pilot.addEventListener('pointerenter',()=>hoverPilot=true);
 pilot.addEventListener('pointerleave',()=>hoverPilot=false);
 let pilotGlow=0;
 function homePose(t,dt){
   const port=tall.matches, narrow=width/height<1.35;
   pilotGlow=follow(pilotGlow,hoverPilot||pilot.matches(':focus-visible')?1:0,9,dt);
   const x=w*((port?.861:narrow?.585:.493)+(port?.012:.023)*sin(.42*t)+.009*mx);
   const y=h*((port?.166:narrow?.216:.228)+.012*sin(.92*t)+.007*my)+3*cos(t*1.08);
   const span=(port?min(w*.23,148):min(w*.135,238))*(1+.14*pilotGlow);
   pilot.style.width=(span*.73)+'px';pilot.style.height=max(44,span*.46)+'px';
   pilot.style.left=x+'px';pilot.style.top=y+'px';
   return {x,y:y-scrollY,span,yaw:1.15+.19*sin(t*.66),pitch:.465+.1*cos(t*.58),bank:.08*sin(t*1.35)+.32*pilotGlow,tilt:-.075-.12*cos(t*.9)};
 }
 function homeWake(p,t){
   const u=p.span*(tall.matches?.32:width/height<1.35?.49:.7),x=p.x-p.span*.30,y=p.y+u*.055;
   front.save();front.translate(x,y);front.rotate(-.11-.098*cos(t*.9));
   const paint=front.createLinearGradient(0,0,-u,0);
   paint.addColorStop(0,'#fff4bede');paint.addColorStop(1,'#fff4be00');
   front.lineCap='round';front.strokeStyle=paint;front.lineWidth=1.6;
   front.beginPath();front.moveTo(0,0);
   front.bezierCurveTo(-u*.24,1,-u*.62,u*.13*sin(t*.92),-u,-u*.14*cos(t*.74));front.stroke();
   for(let i=0;i<4;i++){
     const q=(i*.25+t*.42)%1;
     models.glint(front,-q*u,5+q*8*sin(t+2*i),u*(.02+.02*sin(q*PI)),1-q);
   }
   front.restore();
 }
 let followX=0,followY=0,focusLevel=0;
 function workPose(t,dt){
   if(!gallery.classList.contains('planets'))return null;
   const mobile=compact.matches;
   const box=mobile?gallery.getBoundingClientRect():path.getBoundingClientRect();
   let x,y,heading,tilt;
   if(mobile){
     x=box.left+box.width*(.5+.096*sin(t*.68));
     y=box.top+box.height*(.323+.02*cos(t*.8));
     heading=1.25*cos(t*.68);tilt=.07;
   }else{
     const len=route.getTotalLength();
     const travel=.5-.5*cos(t*.395+.99);
     const direction=sin(t*.395+.99);
     const pt=route.getPointAtLength(travel*len);
     const pt2=route.getPointAtLength(max(0,min(len,travel*len+4*(direction>0?1:-1))));
     x=box.left+pt.x*.001*box.width;y=box.top+pt.y/390*box.height;
     heading=atan2((pt2.x-pt.x),-(pt2.y-pt.y)*.6);
     if(abs(direction)<.08)heading=direction*18;
     tilt=0;
   }
   if(attention>=0&&!mobile){
     const globeBox=projectLinks[attention].querySelector('.orb').getBoundingClientRect();
     const tx=globeBox.left+globeBox.width*((attention===2?.19:.825)+.069*sin(t*1.51)),ty=globeBox.top+globeBox.height*.16+6*sin(t*1.22);
     followX=follow(followX||x,tx,6,dt);followY=follow(followY||y,ty,6,dt);
   }else if(focusLevel<.01){followX=x;followY=y}
   focusLevel=follow(focusLevel,attention>=0&&!mobile?1:0,6,dt);
   x=mix(x,followX,focusLevel);y=mix(y,followY,focusLevel);
   return {x,y,span:mobile?58:min(148,width*.077)*(1+focusLevel*.33),yaw:mix(heading,-1.23,focusLevel),pitch:.55,bank:.16*sin(t*1.21),tilt};
 }
 function interpolate(start,end,m){
   const out={};
   for(const k of ['x','y','span','yaw','pitch','bank','tilt'])out[k]=mix(start[k]||0,end[k]||0,m);
   out.opacity=mix(start.opacity??1,end.opacity??1,m);
   return out;
 }
 function idlePlane(hero,atlas,t,dt){
   if(here==='contact'&&contactPose)return {...contactPose,y:contactPose.y-scrollY};
   if(hero.bottom>0){
     const pose=homePose(t,dt);
     if(pose.y+pose.span*.45>0)return pose;
   }
   if(atlas.top<height&&atlas.bottom>0)return workPose(t,dt);
   return null;
 }
 // Each location has its own HTML entry point. An in-site flight can keep
 // its camera, audio and spinning worlds alive across a change of scene.
 const pages={top:vista,work,experience,about:$('#about'),contact:$('#contact')};
 const names={top:'Design Portfolio',work:'Projects',experience:'Experience',about:'About Me',contact:'Get in touch'};
 const routes={top:'/space/',work:'/space/projects/',experience:'/space/experience/',about:'/space/about/',contact:'/space/contact/'};
 for(const project of projects){
   names[project.id]=project.title;
   routes[project.id]='/space/projects/'+project.id+'/';
 }
 const projectPage=$('.project-page'),controls=$('.controls');
 const flightTargets=all('main,header,.skip');
 const atHome=()=>here==='top';
 function readPage(){
   const hash=location.hash.slice(1);
   const part=location.pathname.replace(/index\.html$/,'').split('/').filter(Boolean).pop();
   if(hash==='projects')return 'work';
   if(Object.hasOwn(routes,hash))return hash;
   return part==='projects'?'work':Object.hasOwn(routes,part)?part:'top';
 }
 let here=readPage();
 function updateNavigation(){
   const navPage=Object.hasOwn(pages,here)?here:'work';
   for(const a of links){
     if(a.dataset.go===navPage)a.setAttribute('aria-current',here===navPage?'page':'location');
     else a.removeAttribute('aria-current');
   }
   root.classList.toggle('away',!atHome()||scrollY>60);
 }
 function placeControls(){
   const host=atHome()?$('.dock'):compact.matches?$('#nav'):$('#tools');
   if(controls.parentElement!==host)host.append(controls);
 }
 compact.addEventListener('change',placeControls);
 function mount(key,y=0){
   here=key;
   if(modal.open)modal.close();
   toggleMenu(false);
   const id=projects.findIndex(p=>p.id===key);
   for(const [name,el] of Object.entries(pages))el.hidden=key!==name;
   universe.hidden=key!=='experience'&&key!=='work';
   projectPage.hidden=id<0;
   root.dataset.page=key;
   document.title='Samyak Shrestha — '+names[key];
   if(id>=0)displayProject(id);
   placeControls();
   if(atHome())layout();
   attention=-1;focusLevel=0;hoverPilot=false;
   window.scrollTo({top:y,behavior:'instant'});
   previousY=scrollY;scrollSpeed=0;
   measure();
   if(here==='work')drawWork(clock,0);
   if(here==='experience')drawWorlds(clock,0);
   if(here==='contact')drawContact(clock);
   if(!projectPage.hidden)drawStamp(clock);
 }
 function focusPage(){
   $('#page').focus({preventScroll:true});
 }
 function finishFlight(cancel=false){
   if(!currentFlight)return;
   const {destination,arrived,origin}=currentFlight;
   if(origin)origin.style.visibility='';
   landingEffects.forEach(a=>a.cancel());landingEffects.clear();
   releaseWind();
   currentFlight=null;
   root.classList.remove('flying');
   flightTargets.forEach(el=>el.inert=false);
   crossing.hidden=true;
   picture.style.translate=sky.style.translate='';
   front.clearRect(0,0,width,height);
   if(!cancel){
     if(!arrived)mount(destination);
     focusPage();
   }
   previousY=scrollY;wake();
 }
 function startFlight(destination){
   if(currentFlight||modal.open)return;
   toggleMenu(false);
   if(here===destination){window.scrollTo({top:0,behavior:'instant'});focusPage();return}
   history.replaceState({y:scrollY},'',location.href);
   history.pushState({y:0},'',routes[destination]);
   if(paused){mount(destination);focusPage();wake();return}
   const index=projects.findIndex(p=>p.id===destination);
   const project=index>=0;
   const origin=project&&here==='work'?cards[index].canvas:null;
   const box=origin?.getBoundingClientRect();
   const from=box&&box.width&&box.bottom>0&&box.top<height?{
     x:box.left+box.width/2,y:box.top+box.height/2,r:radius(index,box.width),turn:cards[index].turn
   }:null;
   let source=idlePlane(vista.getBoundingClientRect(),work.getBoundingClientRect(),clock,.016);
   if(here==='about'&&destination==='work'){
     const toy=$('#little-plane').getBoundingClientRect();
     if(toy.bottom>0&&toy.top<height)source={x:toy.left+toy.width*.5,y:toy.top+toy.height*.45,span:toy.width*1.55,yaw:1.33,pitch:.22,bank:0,tilt:-.17};
   }
   if(origin)origin.style.visibility='hidden';
   const skyStart=atHome()&&scrollY<h*.32;
   const duration=project?2620:skyStart?2720:2290;
   const routeId=Object.keys(names).indexOf(destination);
   school=[];
   currentFlight={destination,skyStart,project,index,origin,from,source,start:performance.now(),duration,
     arrived:false,base:frameTravel,routeId,flip:routeId%2?1:-1,rollStart:null};
   $('#destination').textContent=destination==='top'?'Flying home':project?'Landing on '+names[destination]:
     ({work:'Flying to my projects',experience:'Flying to experience',about:'Flying to Seattle',contact:'Flying to get in touch'})[destination];
   $('#flight-hint').textContent=compact.matches?'Drag to steer · Tap to roll':'Move to steer · Tap the sky to roll';
   $('#flight-hint').hidden=project;
   crossing.hidden=false;root.classList.add('flying');
   skip.focus({preventScroll:true});
   flightTargets.forEach(el=>el.inert=true);
   [62,69,74,78,81].forEach((n,i)=>note(destination==='top'?148-n:n,.117*i,.029,1.68));
   wind(duration);
   wake();
 }
 function roll(){
   const trip=currentFlight;
   if(!trip||trip.project||trip.rollStart!==null)return;
   const elapsed=performance.now()-trip.start;
   if(elapsed>trip.duration*.59)return;
   trip.rollStart=max(elapsed,trip.duration*.155);
   chime(81);
 }
 let tap=null;
 crossing.addEventListener('pointerdown',e=>{tap=[e.clientX,e.clientY]});
 crossing.addEventListener('click',e=>{
   if(!e.target.closest('button')&&tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<12)roll();
   tap=null;
 });
 for(const a of all('a[data-go]')){
   a.addEventListener('click',e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented||e.button!==0)return;
     e.preventDefault();startFlight(a.dataset.go);
   });
 }
 $('.skip').onclick=e=>{e.preventDefault();focusPage()};
 pilot.onclick=()=>startFlight('work');pilot.hidden=false;
 all('.exit').forEach(el=>el.onclick=()=>startFlight('work'));
 $('#next').onclick=()=>startFlight(projects[(current+1)%projects.length].id);
 skip.onclick=()=>finishFlight();
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||modal.open||e.defaultPrevented)return;
   if(!currentFlight){
     if(projectPage.hidden)return;
     if(e.key==='Escape')startFlight('work');
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       const n=projects.length;
       startFlight(projects[(current+n+(e.key==='ArrowRight'?1:-1))%n].id);
     }
     return;
   }
   if(e.key==='Escape'){e.preventDefault();finishFlight()}
   if(e.key==='Tab'){e.preventDefault();skip.focus({preventScroll:true})}
   if(e.key.toLowerCase()==='r')roll();
   if(e.key==='ArrowLeft')aimX=-1;
   if(e.key==='ArrowRight')aimX=1;
   if(e.key==='ArrowUp')aimY=-1;
   if(e.key==='ArrowDown')aimY=1;
 });
 window.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow'))aimX=aimY=0});
 function restore(){
   finishFlight(true);
   const key=readPage();
   const y=history.state?.y||0;
   if(location.hash&&location.hash!=='#page')history.replaceState({y},'',routes[key]);
   mount(key,y);focusPage();
 }
 history.scrollRestoration='manual';
 window.addEventListener('popstate',restore);
 window.addEventListener('pagehide',()=>{
   if(!currentFlight)history.replaceState({y:scrollY},'',location.href);
 });
 function arrival(destination,remain){
   if(destination==='top')return;
   const panels=destination==='experience'?[$('.observatory'),$('#jobs'),$('.roles')]:
     destination==='work'?[$('.work-top'),...projectLinks,$('.atlas .onward')]:
     destination==='about'?[$('figure'),$('.bio>div')]:
     destination==='contact'?[$('#contact .section')]:[journal];
   panels.forEach((el,i)=>{
     const r=el.getBoundingClientRect();
     const x=(width*.5-(r.x+r.width*.5))*.18,y=(height*.46-(r.y+r.height*.5))*.14;
     const normal=getComputedStyle(el).transform;
     const base=normal==='none'?'':normal;
     landingEffects.add(el.animate([
       {opacity:0,transform:'translate('+x+'px,'+y+'px) perspective(840px) translateZ(-235px) '+base},
       {opacity:1,transform:base||'none'}
     ],{duration:remain*.76,delay:i*min(43,remain*.051),easing:'cubic-bezier(.18,.75,.23,1)',fill:'backwards'}));
   });
 }
 $('#little-plane').onclick=()=>startFlight('work');
 // Project worlds are lit spheres. The moons pass on both sides of the
 // globe; the same rings, longitude and tilt carry into a landing.
 const radius=(i,d)=>d*[.268,.312,.274,.29][i];
 const cards=projectLinks.map((a,i)=>{
   const canvas=a.querySelector('canvas');
   return {canvas,g:canvas.getContext('2d'),turn:[.09,.42,.77,.22][i],velocity:0,engaged:0,pointer:null};
 });
 function satellite(c,x,y,r,color){
   c.save();c.translate(x,y);
   const grad=c.createRadialGradient(-r*.38,-r*.5,r*.1,0,0,r*1.1);
   grad.addColorStop(0,'#fffde9');grad.addColorStop(.52,color);grad.addColorStop(1,'#303361');
   c.fillStyle=grad;c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.restore();
 }
 function world(c,i,x,y,r,turn,t,hover=0){
   const tilt=[-.423,-.2,.31,-.55][i]+.033*sin(.7*t+i)+.034*my;
   const layers=i===1?[1.42,1.28]:i===0?[1.47]:i===3?[1.43]:[];
   function moons(near){
     layers.forEach((a,k)=>{
       const phi=t*(.44+k*.24)+i*2.41+2.78*k+tau*turn;
       const depth=sin(phi);
       if((depth>0)!==near)return;
       const dx=cos(phi)*r*a,dy=depth*r*(i===0?.31:.466);
       const slant=tilt+(i===1?-.26+.88*k:0);
       satellite(c,x+dx*cos(slant)-dy*sin(slant),y+dx*sin(slant)+dy*cos(slant),
         r*(.099-.038*k)*(.93+.15*depth),i===0?'#88d6ff':k?'#ad8cff':'#eccfff');
     });
   }
   moons(false);
   c.save();
   if(i===3)c.filter='hue-rotate(134deg) saturate(1.45)';
   models.planet(c,i===3?2:i+2,x,y,r,turn,tilt,[.6,0,.95,.22][i],t,hover);
   c.restore();
   moons(true);
   if(hover>.02&&r<width*.3){
     for(let k=0;k<3;k++){
       const a=-.82-.22*k;
       models.glint(c,x+cos(a)*1.19*r,y+sin(a)*1.19*r,r*(.051+.03*sin(t*3-k)),hover);
     }
   }
 }
 function drawWork(t,dt){
   const sizes=cards.map(item=>item.canvas.clientWidth);
   cards.forEach((card,i)=>{
     const {canvas,g,pointer}=card,d=sizes[i];
     if(!d||canvas.style.visibility==='hidden')return;
     resize(canvas,g,d,d,compact.matches?1.5:1.75);
     g.clearRect(0,0,d,d);
     const target=pointer?.drag||i===attention?1:0;
     card.engaged=paused?0:follow(card.engaged,target,9,dt);
     if(!paused&&!pointer?.drag){
       card.turn+=dt*(.009+.008*i+card.engaged*.053+card.velocity);
       card.velocity*=exp(-dt*2.6);
     }
     world(g,i,d/2,d/2,radius(i,d),card.turn,t,card.engaged);
   });
 }
 projectLinks.forEach((a,i)=>{
   const card=cards[i];
   a.draggable=false;
   a.addEventListener('dragstart',e=>e.preventDefault());
   a.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||!e.target.closest('.float'))return;
     card.suppress=false;
     card.pointer={id:e.pointerId,start:e.clientX,x:e.clientX,stamp:e.timeStamp,d:a.querySelector('.float').clientWidth};
     card.velocity=0;
   });
   a.addEventListener('pointermove',e=>{
     const p=card.pointer;
     if(!p||p.id!==e.pointerId||!e.buttons)return;
     if(!p.drag&&abs(e.clientX-p.start)<6)return;
     if(!p.drag){p.drag=true;a.setPointerCapture(p.id);a.classList.add('turning')}
     const dx=(e.clientX-p.x)/max(110,p.d*1.7);
     card.turn+=dx;
     card.velocity=paused?0:min(1.4,max(-1.4,dx*1000/max(14,e.timeStamp-p.stamp)));
     p.x=e.clientX;p.stamp=e.timeStamp;wake();
   });
   const up=e=>{
     const p=card.pointer;
     if(!p||e.pointerId!==p.id)return;
     if(!p.drag||e.timeStamp-p.stamp>85||e.type==='pointercancel')card.velocity=0;
     card.pointer=null;a.classList.remove('turning');
     if(p.drag){
       card.suppress=true;
       setTimeout(()=>card.suppress=false,320);
       chime(74+2*i);
     }
   };
   a.addEventListener('pointercancel',up);a.addEventListener('lostpointercapture',up);
   window.addEventListener('pointerup',up);
   a.addEventListener('click',e=>{
     if(e.detail&&card.suppress){e.preventDefault();card.suppress=false}
   },true);
   a.addEventListener('keydown',e=>{
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();card.turn+=(e.key==='ArrowLeft'?-.065:.065);wake();
     }
   });
 });
 // The same plane delivers a little trail of stars after copying the address.
 const stamp=$('#stamp'),ink=stamp.getContext('2d');
 function drawStamp(t){
   const d=stamp.clientWidth;
   if(!d)return;
   resize(stamp,ink,d,d,2);
   ink.clearRect(0,0,d,d);
   world(ink,current,d/2,d/2,radius(current,d),cards[current].turn+.093+.01*t,t);
 }
 const signals=$('#signals'),airmail=signals.getContext('2d');
 let posted=-10,contactPose=null;
 $('#email').addEventListener('click',()=>{if(!paused){posted=clock;chime(74);wake()}});
 function drawContact(t){
   resize(signals,airmail,width,height,1.6);
   const c=airmail;
   c.clearRect(0,0,width,height);
   field(c,t*.004,0,0,.79,t);
   const cy=height*(compact.matches?.235:.282),cx=width*(compact.matches?.7:.746);
   const phase=clamp((t-posted)/2.9);
   const swoop=sin(PI*phase);
   const s=min(width*.285,height*.25);
   const z=sin(t*.66);
   const plane={x:cx+s*(mx*.22+z*.28)+width*phase*swoop*.61,
    y:cy+s*(.06*sin(1.16*t)+my*.12)-s*.58*swoop,
    span:s*(.98+.06*z+.42*swoop),pitch:.49+.13*sin(.67*t),bank:.22*z+smooth(.06,.93,phase)*tau,
    yaw:1.26+.17*sin(.8*t),tilt:-.24+.08*sin(.81*t)};
   if(phase<1){
     for(let i=0;i<22;i++){
       const f=clamp(phase*1.5-i*.021);
       const x=cx+width*.31*f-s*randomOffset(i)*.6;
       const y=cy-s*(f*.78+.28*sin(3*f+i*4));
       models.glint(c,x,y,s*.043*sin(f*PI),sin(f*PI));
     }
   }
   for(let k=0;k<4;k++){
     const a=t*1.7+k;
     const x=plane.x-s*(.51+.222*k),y=plane.y+s*(.13+.08*sin(a)+k*.05);
     models.fish(c,x,y,s*(.21-k*.023),cos(a)*.22-.11,a*4,k!==1);
   }
   contactPose=plane;
 }
 function randomOffset(i){return .5+.5*cos(i*547)}
 // The camera always flies forward. Each route has its own bend and
 // places the nearest worlds on opposite sides of the flight corridor.
 const cloudSheet=new Image();
 cloudSheet.src='/space/assets/clouds.webp';
 function passage(t,p,trip,roll){
   const {flip,routeId}=trip;
   const span=min(width,height*1.64);
   const worlds=[
     [0,.574,-1,-.057,.041,.97],
     [3,.692,1,.07,.026,0],
     [1,.845,-1,.036,.036,.25]
   ];
   const order=[[3,0,1],[0,3,1],[1,0,3],[3,1,0],[0,1,3]][routeId%5];
   front.save();front.translate(width*.5,height*.46);front.rotate(roll*.7);
   worlds.forEach(([,cross,side,alt,scale,ring],i)=>{
     const depth=cross-p;
     if(depth<=.052||depth>.47)return;
     const q=1/depth;
     const planet=order[i];
     const x=flip*side*(width*(.09-.018*(i%2)))*q-mx*span*.032;
     const y=span*alt*q-my*span*.048;
     const r=q*span*scale;
     if(abs(x)>width*.56+r*1.75)return;
     front.save();front.globalAlpha=smooth(.47,.329,depth)*smooth(.1,.21,p)*smooth(.94,.74,p);
     models.planet(front,planet,x,y,r,.22+.025*t+routeId*.11,side*-.38-.09+(p-.4)*.186,ring,t);
     if(i===1)satellite(front,x-r*1.18*flip,y-r*.51,r*.182,'#b6c1fa');
     front.restore();
   });
   front.restore();
   // The goldfish swim across at different depths and catch up on landing.
   for(let j=0;j<6;j++){
     const phase=(p-.12-j*.016)/.675;
     if(phase<0||phase>1)continue;
     const x=width*(.5+flip*(.64-1.34*phase)),y=height*(.381+.144*sin(phase*tau+j*.26))-(j%3)*span*.04;
     const sz=span*(.023+.04*phase)*(j%2?.67:1.1);
     front.save();front.globalAlpha=smooth(0,.24,phase)*smooth(1,.8,phase);front.translate(x,y);
     front.scale(-flip,1);models.fish(front,0,0,sz,.35*cos(phase*tau+j*.26),t*9+j,j%3!==2);front.restore();
   }
 }
 function speedLines(t,p,roll){
   const peak=smooth(.13,.421,p)*smooth(.79,.57,p);
   if(peak<.02)return;
   front.save();front.translate(width*(.5+.054*mx),height*(.452+.038*my));front.rotate(roll);
   const short=min(width,height);
   for(let i=0;i<(compact.matches?28:56);i++){
     const a=i*2.398;
     const k=(i*.416+t*(1.6+.19*cos(i*3)))%1;
     const near=short*(.18+.13*randomOffset(i)) +k*k*max(width,height)*.73;
     const far=near+short*(.1+.34*randomOffset(i+12))*peak;
     const ca=cos(a),sa=sin(a);
     front.fillStyle=i%5===0?'#ffe4ad':'#9cd8ff';
     front.globalAlpha=.31*peak*sin(PI*k);
     front.beginPath();front.moveTo(near*ca,near*sa);
     front.lineTo(far*ca-sa*1.25,far*sa+ca*1.25);
     front.lineTo(far*ca+sa*1.25,far*sa-ca*1.25);front.fill();
   }
   front.restore();
 }
 function cloud(i,x,y,d,a){
   const sw=cloudSheet.naturalWidth*.5,sh=cloudSheet.naturalHeight*.5;
   if(!sw||a<=.001)return;
   front.save();front.globalAlpha*=a;
   front.drawImage(cloudSheet,sw*(i%2)+1,sh*(i>>1)+1,sw-2,sh-2,x-d*.5,y-d/3,d,d*2/3);
   front.restore();
 }
 function approach(t,p,trip){
   const k=trip.index,sz=min(width,height),big=max(width,height);
   const from=trip.from||{x:width*.5,y:height*.422,r:sz*.045,turn:cards[k].turn};
   const travel=smooth(0,.405,p),zoom=smooth(.36,.75,p);
   const r=mix(from.r,sz*.204,travel)+big*1.1*zoom**4;
   const x=mix(from.x,width*(.5+mx*.027),travel);
   const y=mix(from.y,height*(.378+my*.024),travel)+zoom*height*.105;
   if(p<.753){
     front.save();front.globalAlpha=(trip.from?1:smooth(.055,.236,p))*smooth(.753,.69,p);
     world(front,k,x,y,r,from.turn+.093*p,t);front.restore();
   }
   // Billboards move from the edge of the atmosphere to the sides of the lens.
   for(let i=0;i<10;i++){
     const q=(p-.322-i*.028)/.265;
     if(q<=0||q>=1)continue;
     const z=1.18-q,side=i%2===0?-1:1;
     const cx=x+side*sz*(.122+.046*sin(i*12))/z;
     const cy=y+sz*((i%4<2?.09:-.146)+.04*sin(i*3))/z;
     cloud((i+k)%4,cx,cy,sz*(.23+.056*cos(i))/z,smooth(0,.45,q)*smooth(1,.87,q));
   }
 }
 function cloudCover(p){
   const fog=smooth(.605,.719,p)*smooth(.908,.779,p);
   const a=smooth(.527,.716,p)*smooth(.999,.793,p);
   if(a<=.001)return;
   const size=max(width,height*1.23);
   front.save();
   front.globalAlpha=fog;front.fillStyle='#fff1da';front.fillRect(0,0,width,height);front.globalAlpha=1;
   for(const side of [-1,1]){
     const gap=.129+.39*(1-a)+.48*smooth(.728,1,p);
     cloud(side===1?2:1,width*.5+side*size*gap,height*.19-size*gap*.16,size*.97,a);
     cloud(side===1?3:0,width*.5+side*size*(gap+.015),height*.69+size*gap*.25,size*1.12,a);
   }
   front.restore();
 }
 function fly(now,dt){
   const ride=currentFlight;
   const {start,duration,source,destination,base,flip,project}=ride;
   const p=clamp((now-start)/duration),s=clock;
   if(paused||p>=1){finishFlight();return}
   const touchdown=project?.73:.691;
   const cover=smooth(.012,.206,p)*smooth(project?.89:.987,touchdown,p),speed=sin(PI*p)**2;
   const chase=smooth(0,.286,p),banking=project?smooth(.508,.762,p):smooth(.655,.996,p);
   const roll=flip*sin(p*tau)*.094+speed*mx*.11;
   if(ride.skyStart&&!ride.arrived){
     const dy=smooth(0,.26,p)*height*.89;
     picture.style.translate=sky.style.translate='0 '+dy+'px';
   }
   if(!ride.arrived&&p>=touchdown){
     ride.arrived=true;
     if(ride.origin)ride.origin.style.visibility='';
     mount(destination);
     if(destination!=='top')picture.style.translate=sky.style.translate='';
     arrival(destination,duration*(1-p));note(86,.035,.032,2.3);
   }
   if(destination==='top'&&ride.arrived){
     const dy=smooth(1,.69,p)*height*.67;
     picture.style.translate=sky.style.translate='0 '+dy+'px';
   }
   front.save();front.globalAlpha=cover;
   if(bg.naturalWidth){
     const k=max(width/bg.width,height/bg.height);
     front.translate(width*.5,height*.5);front.rotate(roll*.48);
     const size=k*(1.16+.2*p);
     front.drawImage(bg,-bg.width*size*.5-mx*width*.024,-bg.height*size*.5+(p-.5)*height*.07,bg.width*size,bg.height*size);
   }else{front.fillStyle='#051a43';front.fillRect(0,0,width,height)}
   front.restore();
   const distance=1.15*(p-sin(tau*p)/tau);
   frameTravel=base+distance;
   field(front,frameTravel,speed,0,smooth(0,.12,p)*smooth(1,.825,p),s,roll);
   if(project)approach(s,p,ride);
   else {speedLines(s,p,roll);passage(s,p,ride,roll)}
   const targetSpan=min(width*.436,height*.39,440);
   const chasePlane={x:width*(.5+flip*.080*sin(p*tau+.31)+mx*.139),y:height*(.637+.051*cos(p*tau+.35)+my*.088),
     span:targetSpan*(.74+.24*sin(p*PI)+.182*cos(p*tau*1.7)),yaw:flip*.135*cos(p*tau)+mx*.17,
     pitch:.41+sin(p*PI)*.1,bank:-flip*.49*cos(p*tau+.35)-.46*mx,tilt:.04*sin(p*tau)};
   const entry=source||{x:width*.17,y:height*1.09,span:targetSpan*.52,yaw:.62,pitch:.5,bank:.41,opacity:0};
   const final=ride.arrived&&idlePlane(vista.getBoundingClientRect(),work.getBoundingClientRect(),s,dt);
   const exit=final||{x:width*(.5+mx*.027),y:height*.419,span:targetSpan*.068,yaw:-.17,pitch:.43,bank:.38,opacity:0};
   const pose=interpolate(interpolate(entry,chasePlane,chase),exit,banking);
   if(ride.rollStart!==null)pose.bank+=tau*smooth(ride.rollStart,ride.rollStart+duration*.302,now-start);
   if(source&&ride.skyStart&&p<.145){
     front.save();front.globalAlpha=1-smooth(0,.145,p);homeWake(pose,s);front.restore();
   }
   models.plane(front,pose,s,smooth(.1,.36,p)*smooth(.87,.63,p));
   if(project)cloudCover(p);
 }
 // A tap on the sky sends a small school curving up out of the bay.
 let school=[];
 vista.addEventListener('click',e=>{
   if(paused||e.target.closest('a,button:not(.shower)'))return;
   const saturn=$('.shower').getBoundingClientRect();
   const tx=e.target.matches('.shower')?saturn.left+saturn.width*.46:e.clientX;
   const ty=e.target.matches('.shower')?saturn.top+saturn.height*.46:e.clientY;
   const sig=tx<width*.58?-1:1;
   const n=e.target.matches('.shower')?6:3;
   for(let i=0;i<n;i++)school.push({
     start:clock+.123*i,span:2.5+.35*random(),sig,tx:tx+(random()-.5)*52,
     ty:max(65,min(ty+scrollY,h*.64))+(random()-.5)*55,
     startX:w*(.44+.12*random()),startY:h*(tall.matches?.845:.795),size:min(75,max(36,width*.06))*(.51+.49*random()),warm:i%4!==3
   });
   school=school.slice(-18);wake();
 });
 function swim(){
   school=school.filter(f=>clock<f.start+f.span);
   for(const f of school){
     const p=(clock-f.start)/f.span;
     if(p<0)continue;
     const r=1-p,ax=f.tx*2-.5*f.startX-.5*(f.tx+f.sig*width*.35);
     const ay=2*f.ty-.5*f.startY-.5*(f.ty-h*.28);
     const bx=f.tx+f.sig*width*.35,by=f.ty-h*.28;
     const x=r*r*f.startX+2*r*p*ax+p*p*bx,y=r*r*f.startY+2*r*p*ay+p*p*by-scrollY;
     const a=atan2(r*(ay-f.startY)+p*(by-ay),r*(ax-f.startX)+p*(bx-ax));
     const fade=smooth(0,.13,p)*smooth(1,.68,p);
     front.save();front.globalAlpha=fade;
     const size=f.size*(.65+.41*sin(p*PI));
     for(let i=1;i<=3;i++){
       const length=(.48+.25*i)*size;
       models.glint(front,x-length*cos(a),y-length*sin(a)+sin(15*p+i)*7,3.1+.96*sin(21*p+i),.84-i*.17);
     }
     models.fish(front,x,y,size,a+.08*sin(clock*8),p*25,f.warm);
     front.restore();
   }
 }
 let previousY=scrollY;
 function paintFrame(now){
   request=0;
   const dt=last?min(.065,(now-last)/1000):.016;
   if(!needsUpdate&&!currentFlight&&dt<.023){request=requestAnimationFrame(paintFrame);return}
   needsUpdate=false;last=now;
   if(!paused)clock+=dt;
   const hero=vista.getBoundingClientRect(),atlas=work.getBoundingClientRect(),expBox=experience.getBoundingClientRect();
   const atHero=hero.bottom>0,inSpace=here==='work'||here==='experience';
   const visibleWorlds=expBox.top<height&&expBox.bottom>0;
   mx=paused?0:follow(mx,aimX,4.6,dt);my=paused?0:follow(my,aimY,4.6,dt);
   scrollSpeed=follow(scrollSpeed,paused?0:min(.45,abs(scrollY-previousY)*.006),7,dt);previousY=scrollY;
   if(inSpace){
     back.clearRect(0,0,width,height);
     if(!currentFlight&&!paused)frameTravel+=dt*.004;
     const jump=paused?0:atlas.top/height;
     field(back,frameTravel-jump*.038,scrollSpeed,-jump*34,.95,clock);
     if(atlas.bottom>0){
       drawWork(clock,dt);
       projectLinks.forEach((el,i)=>{
         const distance=i===1?-1:1;
         el.style.setProperty('--px',mx*distance*width*.006+'px');
         el.style.setProperty('--py',(my*distance*width*.004+max(-18,min(18,atlas.top*.03))*distance)*(paused?0:1)+'px');
       });
     }
   }
   if(visibleWorlds)drawWorlds(clock,dt);
   if(here==='contact')drawContact(clock);
   if(!projectPage.hidden)drawStamp(clock);
   front.clearRect(0,0,width,height);
   if(atHero&&!currentFlight&&school.length)swim();
   if(currentFlight)fly(now,dt);
   else if(atHero||atlas.bottom>0||here==='contact'){
     const p=idlePlane(hero,atlas,clock,dt);
     if(p&&p.y> -p.span&&p.y<height+p.span){
       if(atHero&&p.y<hero.bottom)homeWake(p,clock);
       models.plane(front,p,clock,here==='contact'?.38*sin(PI*clamp((clock-posted)/2.9)):0);
     }
   }
   if(!request&&(currentFlight||(!paused&&(atHero||inSpace||here==='contact'||!projectPage.hidden))))request=requestAnimationFrame(paintFrame);
 }
 if(location.hash&&location.hash!=='#page')history.replaceState({y:0},'',routes[here]);
 mount(here,history.state?.y||0);
})();
