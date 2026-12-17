(()=>{
 const media=matchMedia('(any-pointer:fine) and (any-hover:hover) and (forced-colors:none)');
 const root=document.documentElement;
 const tail=document.createElement('canvas'),cursor=document.createElement('div');
 const g=tail.getContext('2d');
 if(!g)return;
 tail.id='comet-tail';cursor.id='comet';
 tail.setAttribute('aria-hidden','true');cursor.setAttribute('aria-hidden','true');
 cursor.innerHTML='<svg viewBox="0 0 44 44"><g class="halo"><circle cx="22" cy="22" r="15" fill="#0f285926" stroke="#ffe6a2" stroke-width="1.45"/><g class="satellite"><circle cx="37" cy="22" r="3.3" fill="#ffac64" stroke="#292749" stroke-width="1.2"/><circle cx="7" cy="22" r="2" fill="#fff6cb"/></g></g><g class="core" fill="#ffcf62"><path d="M22 9 Q24 20 33 22 Q24 24 22 35 Q20 24 11 22 Q20 20 22 9Z" stroke="#172545" stroke-width="1.5" stroke-linejoin="round"/><path fill="#fffbe0" d="M22 14 Q23 21 28 22 Q23 23 22 30 Q21 23 16 22 Q21 21 22 14Z"/></g></svg>';
 document.body.append(tail,cursor);
 let x=0,y=0,raf=0,last=0,active=false,trail=[],sparks=[];
 function reset(){
   root.classList.remove('starlit');cursor.className='';active=false;
   cancelAnimationFrame(raf);raf=0;trail=[];sparks=[];
   g.clearRect(0,0,tail.width,tail.height);
 }
 function size(){reset();tail.width=innerWidth;tail.height=innerHeight}
 size();
 function star(a,b,r,color){
   g.fillStyle=color;
   g.beginPath();g.moveTo(a,b-r);g.lineTo(a+r*.23,b-r*.24);g.lineTo(a+r*.84,b);
   g.lineTo(a+r*.23,b+r*.24);g.lineTo(a,b+r);g.lineTo(a-r*.23,b+r*.24);
   g.lineTo(a-r*.84,b);g.lineTo(a-r*.23,b-r*.24);g.closePath();g.fill();
 }
 function frame(t){
   raf=0;
   g.clearRect(0,0,tail.width,tail.height);
   trail=trail.filter(p=>t-p.t<236);
   sparks=sparks.filter(p=>t-p.t<p.life);
   g.lineCap='round';
   trail.forEach((p,i)=>{
     const q=Math.min(1,1-(t-p.t)/236);
     const next=trail[i+1]||{x,y};
     g.globalAlpha=q*q;
     const light=cursor.classList.contains('spin')?'#88f7ff':'#ffd67b';
     g.strokeStyle=light;g.lineWidth=4*q+.3;
     g.beginPath();g.moveTo(p.x,p.y);g.lineTo(next.x,next.y);g.stroke();
     g.lineWidth=q*1.6;g.strokeStyle='#fffde1';g.stroke();
   });
   for(const p of sparks){
     const f=Math.max(0,(t-p.t)/p.life),d=1-(1-f)**3;
     g.globalAlpha=1-f;
     star(p.x+p.vx*d,p.y+p.vy*d+12*f*f,p.r*(1-f*.68),p.color);
   }
   g.globalAlpha=1;
   if(trail.length||sparks.length)raf=requestAnimationFrame(frame);
 }
 function wake(){if(!raf)raf=requestAnimationFrame(frame)}
 function move(e){
   if(e.pointerType!=='mouse'||!media.matches||root.classList.contains('paused')||document.querySelector('dialog[open]')||
     e.target.closest('iframe,input,textarea,select,[contenteditable=true]')||e.clientX>=root.clientWidth){
     if(active)reset();return;
   }
   const now=performance.now(),a=e.clientX,b=e.clientY,dist=Math.hypot(a-x,b-y);
   if(active&&dist>0&&now-last<105&&dist<175){
     trail.push({x,y,t:now});
     if(trail.length>44)trail.shift();
     if(dist>3&&Math.random()<.32&&sparks.length<32){
       sparks.push({x,y,t:now,life:430,vx:Math.random()*20-10,vy:Math.random()*18-9,
         r:2+Math.random()*3.8,color:Math.random()<.5?'#fff0ad':'#a7eaff'});
     }
     wake();
   }else if(dist>=175||now-last>=105)trail=[];
   last=now;x=a;y=b;
   cursor.style.transform='translate3d('+(x-22)+'px,'+(y-22)+'px,0)';
   cursor.classList.toggle('hot',!!e.target.closest('a,button,.crossing'));
   cursor.classList.toggle('spin',!!e.target.closest('.project-link,.world,.shower'));
   if(!active){active=true;root.classList.add('starlit')}
 }
 window.addEventListener('pointermove',move,{passive:true});
 window.addEventListener('pointerdown',e=>{
   move(e);
   if(!active||e.button!==0)return;
   cursor.classList.add('down');
   for(let i=0;i<9;i++){
     const angle=i*2*Math.PI/9+.25,r=22+Math.random()*22;
     sparks.push({x,y,t:performance.now(),life:415,vx:Math.cos(angle)*r,vy:Math.sin(angle)*r,r:3+Math.random()*3,
       color:['#ffda78','#fffad1','#9beafa'][i%3]});
   }
   wake();
 },{passive:true});
 window.addEventListener('pointerup',()=>cursor.classList.remove('down'));
 root.addEventListener('pointerleave',reset);
 window.addEventListener('blur',reset);
 window.addEventListener('resize',size);
 window.addEventListener('pointercancel',reset);
 media.addEventListener('change',reset);
 document.addEventListener('visibilitychange',reset);
 document.querySelector('#motion').addEventListener('click',reset);
 document.querySelector('#demo').addEventListener('close',reset);
})();
