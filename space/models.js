// A pocket propeller plane. Coordinates are right, up, forward, with the prop at +Z.
const models = (() => {
 const {PI,sin,cos,atan2,asin,sqrt,pow}=Math, tau=2*PI;
 const mesh=[],verts=[];
 function vertex(x,y,z){return verts.push([x,y,z])-1}
 function face(color,...corners){mesh.push({color,corners,depth:0})}
 const red=['#832839','#b32c31','#ed3e32','#ff5a38','#ff9260'];
 const cream=['#ab5b38','#db9047','#ffe099','#fff1be','#fff7d5'];
 const gold=['#99402c','#cf622a','#faa82e','#ffd661','#ffed9c'];
 const glass=['#252943','#1e4663','#497897','#8cc4d6','#fff5c6'];
 // Each cross section has a center height, width and height. The cel bands
 // are deliberately broad so the silhouette stays legible at small sizes.
 function hull(rows,N=12){
   let prev;
   for(const [z,y,rx,ry,palette] of rows){
     const ring=[];
     for(let i=0;i<N;i++)ring.push(vertex(rx*sin(i*tau/N),y+ry*cos(i*tau/N),z));
     if(prev)for(let i=0;i<N;i++){
       const next=(i+1)%N;
       const light=cos((i+.5)*tau/N-.38);
       const color=palette[light>.91?4:light>.55?3:light>-.19?2:light>-.81?1:0];
       face(color,prev[i],prev[next],ring[next],ring[i]);
     }
     prev=ring;
   }
 }
 hull([[-2.64,.06,0,0],[-2.49,.06,.15,.15,red],[-2.01,.045,.2,.19,red],[-1.89,.04,.215,.2,cream],[-1.48,0,.26,.25,red],[-1.19,0,.32,.29,red],[-.85,0,.37,.34,red],[-.46,0,.44,.4,red],[-.05,0,.49,.46,red],[.45,0,.5,.49,red],[.93,.01,.48,.47,red],[1.11,.01,.48,.47,cream],[1.48,.01,.465,.46,red],[1.61,0,.416,.417,red],[1.66,0,.37,.37,glass],[1.67,0,0,0,glass]]);
 hull([[-1.07,.21,.01,.01],[-.77,.32,.23,.26,red],[-.52,.36,.295,.36,red],[-.44,.37,.306,.378,cream],[-.15,.36,.34,.407,glass],[.13,.35,.322,.382,glass],[.19,.35,.326,.378,cream],[.44,.33,.27,.294,glass],[.63,.29,.05,.099,glass]],10);
 hull([[1.66,0,0,0],[1.77,0,.21,.21,gold],[1.92,0,.12,.12,gold],[1.99,0,.01,.01,cream]],8);
 function foil(side,rows){
   let last;
   for(const [radius,y,front,back,palette] of rows){
     const x=side*radius,k=(front-back)*.084;
     const rim=[vertex(x,y,front),vertex(x,y+k,.68*front+.32*back),vertex(x,y+.01,back),vertex(x,y-k*.45,.55*front+.45*back)];
     if(last)for(let j=0;j<4;j++)face(palette[[3,2,0,1][j]],last[j],last[(j+1)%4],rim[(j+1)%4],rim[j]);
     last=rim;
   }
 }
 for(const side of [-1,1]){
   foil(side,[[.01,-.14,1.07,-.57],[.48,-.14,1.07,-.57,red],[1.25,-.09,.98,-.56,red],[2.08,-.021,.85,-.52,red],[2.5,.013,.77,-.5,cream],[2.69,.026,.73,-.475,red],[2.82,.037,.71,-.46,cream],[3.24,.07,.62,-.414,red],[3.5,.11,.525,-.31,red],[3.64,.14,.35,-.17,red],[3.69,.16,.12,.1,gold]]);
   foil(side,[[0,.06,-1.54,-2.48],[.73,.07,-1.72,-2.5,red],[1.1,.09,-1.87,-2.4,red],[1.28,.12,-2,-2.31,cream],[1.3,.12,-2.15,-2.2,red]]);
   const a=side*.054,b=side*.039;
   face(red[2],vertex(a,.1,-1.43),vertex(b,.73,-2.1),vertex(b,.73,-2.48),vertex(a,.1,-2.54));
   face(cream[3],vertex(b,.73,-2.1),vertex(b,.73,-2.48),vertex(b,.9,-2.46),vertex(b,.9,-2.23));
   face(red[3],vertex(b,.9,-2.23),vertex(b,.9,-2.46),vertex(0,.978,-2.42));
 }
 face(red[0],vertex(-.054,.1,-2.54),vertex(.054,.1,-2.54),vertex(.039,.73,-2.48),vertex(-.039,.73,-2.48));
 const points=verts.map(()=>[0,0,0]);
 function plane(c,pose,t,trail=0){
   const {x,y,span,yaw,pitch,bank,tilt=0,opacity=1}=pose;
   if(span<2||opacity<=0)return;
   c.save();c.globalAlpha*=opacity;
   const sc=span/7.38,cs=cos(bank),sn=sin(bank),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),ct=cos(tilt),st=sin(tilt);
   function project(a,b,d,out=[]){
     const u=a*cs-b*sn,v=a*sn+b*cs;
     const X=u*cy+d*sy,Z=d*cy-u*sy;
     const Y=-v*cp-Z*sp,depth=Z*cp-v*sp;
     const k=sc*13/(13+depth);
     out[0]=x+(X*ct-Y*st)*k;out[1]=y+(Y*ct+X*st)*k;out[2]=depth;
     return out;
   }
   for(let i=0;i<verts.length;i++){const v=verts[i];project(v[0],v[1],v[2],points[i])}
   for(const piece of mesh){
     let d=0;for(const v of piece.corners)d+=points[v][2];
     piece.depth=d/piece.corners.length;
   }
   mesh.sort((a,b)=>b.depth-a.depth);
   c.lineJoin='round'; c.lineCap='round';
   const tips=[project(-3.63,.13,.08),project(3.63,.13,.08)];
   if(trail>.01)for(const [a,b] of tips){
     const side=a-x,tx=a+side*.96+span*sin(bank)*.9,ty=b+span*1.7;
     const ribbon=c.createLinearGradient(a,b,tx,ty);
     ribbon.addColorStop(0,'#fff4bf');ribbon.addColorStop(.3,'#ffdc867f');ribbon.addColorStop(1,'#ffd89d00');
     c.save();c.globalAlpha*=trail;
     c.strokeStyle=ribbon;
     for(const width of [2,8]){
       c.lineWidth=Math.max(1,width*sc/40);c.beginPath();c.moveTo(a,b);
       c.bezierCurveTo(a+side*.3,b+span*.4,tx-side*.06,ty-span*.86,tx,ty);c.stroke();c.globalAlpha*=.16;
     }
     c.restore();
   }
   function prop(){
     c.save();c.fillStyle='#ffedb52a';c.strokeStyle='#fffcda7d';c.lineWidth=.85;
     c.beginPath();
     for(let i=0;i<41;i++){const a=i*tau/40;const p=project(1.2*sin(a),1.2*cos(a),1.73);c.lineTo(p[0],p[1])}
     c.closePath();c.fill();c.stroke();
     for(let i=0;i<3;i++){
       const a=t*28+i*tau/3;
       const p=project(1.19*sin(a),1.19*cos(a),1.74);const q=project(.18*sin(a),.18*cos(a),1.74);
       c.lineWidth=Math.max(.8,.115*sc);c.strokeStyle='#fff6c38c';c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke();
     }
     c.restore();
   }
   if(cy>0)prop();
   c.lineWidth=.68;
   for(const piece of mesh){
     c.fillStyle=c.strokeStyle=piece.color;c.beginPath();
     for(const index of piece.corners){const p=points[index];c.lineTo(p[0],p[1])}
     c.closePath();c.fill();c.stroke();
   }
   if(cy<=0)prop();
   for(const [a,b] of tips){
     c.fillStyle='#ffedae';c.beginPath();c.arc(a,b,Math.max(1,sc*.063),0,tau);c.fill();
   }
   c.restore();
 }
 // Sample a painted cylindrical map on an orthographic sphere. Once the
 // normals, illumination and latitude are cached only longitude changes.
 const textures=[],maps=new Map();
 function loadPlate(name,base,rows){
 const atlas=new Image();
 atlas.onload=()=>{
   const tile=document.createElement('canvas');tile.width=1024;tile.height=512;
   const brush=tile.getContext('2d',{willReadFrequently:true});
   const half=atlas.height/rows;
   for(let i=0;i<rows;i++){
     brush.drawImage(atlas,0,i*half+6,atlas.width,half-12,0,0,1024,512);
     const tex=brush.getImageData(0,0,1024,512).data;
     // Weave the two edges together at the longitude seam.
     for(let y=0;y<512;y++)for(let x=0;x<50;x++){
       const a=(1024*y+x)*4,b=(1024*y+1023-x)*4;
       const weight=.5*(1+cos(x*PI/50))*.5;
       for(let k=0;k<3;k++){const diff=(tex[a+k]-tex[b+k])*weight;tex[a+k]-=diff;tex[b+k]+=diff}
     }
     textures[base+i]=tex;
   }
   window.dispatchEvent(new Event('globes-ready'));
 };
 atlas.src='/space/assets/'+name+'.webp';
 }
 loadPlate('atmospheres',0,2);
 loadPlate('project-colors',2,3);
 function prepare(size){
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
   const g=canvas.getContext('2d'),img=g.createImageData(size,size),area=size*size;
   const uv=new Int32Array(area),diffuse=new Float32Array(area),shine=new Float32Array(area);
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){
     const u=(i+.5)*2/size-1,v=(j+.5)*2/size-1,r=u*u+v*v,k=j*size+i;
     if(r>=1){uv[k]=-1;continue}
     const z=sqrt(1-r),light=Math.min(1,Math.max(0,(-.69*u-.53*v+.49*z)*1.17+.09));
     const n=pow(1-z,2.8);
     diffuse[k]=.25+.79*pow(light,.65);
     shine[k]=n*(.38+.65*light);
     img.data[4*k+3]=Math.min(255,(1-r)*size*63);
     uv[k]=(Math.floor(255.99+511*asin(v)/PI)<<10) | (Math.floor(512+1024*atan2(u,z)/tau)&1023);
   }
   return {canvas,g,img,uv,diffuse,shine,phase:-1};
 }
 function globe(index,radius,turn){
   const size=radius<75?160:radius<135?288:448;
   const key=size*10+index;
   if(!maps.has(key))maps.set(key,prepare(size));
   const m=maps.get(key);
   const p=Math.round(turn*1024)&1023;
   if(p===m.phase)return m.canvas;
   m.phase=p;
   const {g,img,uv,diffuse,shine}=m,tex=textures[index],out=img.data;
   for(let i=0;i<uv.length;i++){
     const q=uv[i];if(q<0)continue;
     const src=4*((q&~1023)|((q-p)&1023)),dst=4*i,s=diffuse[i],pale=shine[i];
     out[dst]=tex[src]*s+19*(1-s)+210*pale;
     out[dst+1]=tex[src+1]*s+31*(1-s)+213*pale;
     out[dst+2]=tex[src+2]*s+96*(1-s)+168*pale;
   }
   g.putImageData(img,0,0);
   return m.canvas;
 }
 function glint(c,x,y,r,alpha=1){
   c.save();c.translate(x,y);c.globalAlpha*=alpha;
   const glow=c.createRadialGradient(0,0,0,0,0,r*2);
   glow.addColorStop(0,'#ffc36d85');glow.addColorStop(1,'#ffc36d00');
   c.fillStyle=glow;c.fillRect(-2*r,-2*r,4*r,4*r);
   c.beginPath();c.moveTo(0,-r);
   for(let k=0;k<4;k++){c.quadraticCurveTo(0,0,r,0);c.rotate(PI*.5)}
   c.fillStyle='#fff2ae';c.fill();c.restore();
 }
 function planet(c,index,x,y,r,turn,tilt,ring,t,hot=0){
   if(r<=1)return;
   c.save();c.translate(x,y);c.rotate(tilt);
   const light=c.createRadialGradient(0,0,.84*r,0,0,r*1.55);
   const tint=['#8bfcfe','#a6f3c8','#74bfff','#bd91ff','#e7e3ff'][index];
   light.addColorStop(0,tint+'88');
   light.addColorStop(.45,tint+'23');light.addColorStop(1,'#f4fcee00');
   c.fillStyle=light;c.fillRect(-r*1.6,-r*1.6,r*3.2,r*3.2);
   const inclination=.207+.029*sin(t*.61+index);
   const bands=[[1.245,.009,.62],[1.29,.035,.42],[1.36,.025,.78],[1.42,.075,.85],[1.49,.02,.74],[1.567,.074,.4],[1.632,.014,.62],[1.72,.009,.58]];
   function arcs(near){
     const stripe=c.createLinearGradient(-r*1.48,-.3*r,r*1.3,.3*r);
     const colors=index<2?['#ffcf92','#fff6c5','#ffdca1','#fffbd6']:[tint,'#ffffff',index===4?'#bab6d6':'#7cceff','#f8fcff'];
     colors.forEach((color,j)=>stripe.addColorStop([0,.25,.72,1][j],color));
     c.strokeStyle=stripe;
     for(const [d,w,a] of bands){
       c.save();c.globalAlpha*=a*ring;
       c.beginPath();c.ellipse(0,0,r*d,r*d*inclination,0,near?0:PI,near?PI:tau);
       c.lineWidth=Math.max(.45,r*w);c.stroke();c.restore();
     }
     for(let k=0;k<9;k++){
       const phase=t*(.39+k*.023)+k*4.8,dist=r*(1.31+.12*(k%4));
       if((sin(phase)>0)!==near)continue;
       glint(c,dist*cos(phase),dist*inclination*sin(phase),r*(.019+.015*cos(phase*5)),ring);
     }
   }
   if(ring>0)arcs(false);
   if(textures[index])c.drawImage(globe(index,r,turn),-r,-r,r*2,r*2);
   else{
     const fallback=c.createLinearGradient(-.6*r,-.6*r,r,r);
     fallback.addColorStop(0,'#ffebb9');fallback.addColorStop(.45,tint);fallback.addColorStop(1,'#142355');
     c.fillStyle=fallback;c.beginPath();c.arc(0,0,r,0,tau);c.fill();
   }
   c.strokeStyle='#fff4bc88';c.lineWidth=Math.max(.9,.008*r);c.beginPath();c.arc(0,0,r,2.04,5.3);c.stroke();
   if(ring>0)arcs(true);
   if(hot>.01){
     c.save();c.globalAlpha*=hot;c.strokeStyle='#ffe6a2';c.lineWidth=1.4;c.setLineDash([4,6]);c.lineDashOffset=-t*7;
     c.beginPath();c.arc(0,0,r+7,0,tau);c.stroke();c.restore();
   }
   c.restore();
 }
 // A small school of free-swimming fantails, drawn from curved fins and
 // articulated tails. Each fish moves along its own current in the stars.
 function fish(c,x,y,size,angle,phase,warm=true){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(size/80,size/80);
   const beat=sin(phase)*.29;
   const body=warm?'#fa5943':'#ffad43',fin=warm?'#ff8463':'#ffde77';
   c.lineWidth=1.1;c.strokeStyle='#912e3b';
   c.save();c.translate(-10,0);c.rotate(beat);
   c.fillStyle=fin;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-12,-13,-34,-13);
   c.quadraticCurveTo(-29,-5,-23,-1);c.quadraticCurveTo(-34,0,-38,5);
   c.quadraticCurveTo(-22,9,-17,4);c.quadraticCurveTo(-20,10,-27,14);
   c.quadraticCurveTo(-10,14,0,0);c.fill();c.stroke();c.restore();
   c.fillStyle=body;c.beginPath();c.moveTo(-6,-6);c.quadraticCurveTo(-15,-16,-17,-20);c.quadraticCurveTo(-4,-21,15,-10);c.fill();
   c.beginPath();c.moveTo(-15,0);c.bezierCurveTo(5,-22,30,-17,40,0);c.bezierCurveTo(34,11,15,22,-15,0);c.fill();c.stroke();
   c.save();c.rotate(-beat);c.fillStyle=fin;c.beginPath();c.moveTo(12,3);c.quadraticCurveTo(1,4,-7,17);c.quadraticCurveTo(5,20,12,3);c.fill();c.restore();
   c.fillStyle='#fff1c8';c.beginPath();c.arc(26,-3,4.7,0,tau);c.fill();
   c.fillStyle='#392137';c.beginPath();c.arc(27,-3,2.45,0,tau);c.fill();c.restore();
 }
 return {plane,planet,glint,fish};
})();
