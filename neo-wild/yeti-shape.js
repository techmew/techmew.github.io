(()=>{"use strict";
 const fur=["#727d7e","#9aa5a1","#b3bcb1","#c6cbc0","#dde1d4","#edece0"],skin=["#272f32","#41484a","#596064","#757b76"];
 const TAU=Math.PI*2;
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const length=a=>Math.max(.0001,Math.hypot(...a)),unit=a=>a.map(v=>v/length(a));
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function body(m,emit,lod=1){
  const cos=Math.cos(m.dir||0),sin=Math.sin(m.dir||0);
  const pose=m.stance||0,forward=m.phase==="pursue"?1:.46;
  const lean=5*forward+pose*9,bump=m.shock?Math.sin(m.shock*12)*8:0;
  const stride=m.stride||0,pace=m.pace||0,breath=Math.sin((m.age||0)*2.8)*1.4;
  function leave(x,y,z){return [m.x+x*cos-y*sin,m.y+x*sin+y*cos,z];}
  function tri(a,b,c,col){emit(leave(...a),leave(...b),leave(...c),col);}
  const segments=lod>0?9:6;
  function blob(x,y,z,rx,ry,rz,col,add=0){
   const n=segments+add, rings=lod>0?6:4;
   const at=(th,fi)=>[x+Math.cos(th)*Math.sin(fi)*rx,y+Math.sin(th)*Math.sin(fi)*ry,z+Math.cos(fi)*rz];
   for(let j=0;j<rings;j++)for(let i=0;i<n;i++){
    const f=Math.PI*j/rings,f2=Math.PI*(j+1)/rings,t=TAU*i/n,t2=TAU*(i+1)/n;
    const a=at(t,f),b=at(t,f2),c=at(t2,f2),d=at(t2,f);
    if(j!==rings-1)tri(a,b,c,col);
    if(j!==0)tri(a,c,d,col);
   }
  }
  function limb(a,b,ra,rb,col,width=1){
   const dir=unit(sub(b,a)),n=unit(cross(dir,Math.abs(dir[2])>.92?[1,0,0]:[0,0,1])),v=unit(cross(dir,n));
   const point=(p,r,h)=>p.map((x,k)=>x+r*(Math.cos(h)*n[k]*width+Math.sin(h)*v[k]));
   for(let i=0;i<segments;i++){
    const h=TAU*i/segments,h2=TAU*(i+1)/segments;
    const q=point(a,ra,h),r=point(b,rb,h),s=point(b,rb,h2),t=point(a,ra,h2);
    tri(q,t,r,col);tri(r,t,s,col);tri(b,r,s,col);
   }
  }
  function tufts(x,y,z,rx,ry,rz,count,fall,index=0){
   for(let i=0;i<count;i++){
    const t=i*2.39996+index*.711, phi=.53+1.72*((i*7)%count)/(Math.max(1,count-1));
    const px=x+rx*Math.cos(t)*Math.sin(phi),py=y+ry*Math.sin(t)*Math.sin(phi),pz=z+rz*Math.cos(phi);
    const v=[Math.cos(t),Math.sin(t)],s=[-v[1],v[0]],w=1.8+(i%4)*.77,len=fall*(.52+(i%7)*.105);
    const end=[px+v[0]*(4+i%4),py+v[1]*(4+i%4),pz-len];
    const a=[px+s[0]*w,py+s[1]*w,pz+2],b=[px-s[0]*w,py-s[1]*w,pz+3];
    const ridge=[px+v[0]*2,py+v[1]*2,pz+3-len*.25];
    tri(a,ridge,end,fur[2+(i+index)%3]);tri(ridge,b,end,fur[1+(i+index)%4]);
   }
  }
  // Weight sits forward over the hips; the shoulder mass overhangs the chest.
  const hip=[-6,0,94+bump],chest=[lean,0,147+bump+breath],dome=[28+lean*.66,0,187+bump+pose*8];
  for(const side of [-1,1]){
   const sinStep=Math.sin(stride+(side<0?Math.PI:0)),cosStep=Math.cos(stride+(side<0?Math.PI:0));
   const reach=sinStep*26*pace, heel=Math.max(0,cosStep)*14*pace;
   const thigh=[hip[0],side*17,hip[2]-9],knee=[11+reach*.45,side*18,45+heel+bump*.3],ankle=[-3+reach,side*21,15+heel];
   limb(thigh,knee,20,15,fur[1],.81);limb(knee,ankle,14,10,fur[2],.79);
   blob(knee[0],knee[1],knee[2],13,12,16,fur[1],0);
   const shins=mix(knee,ankle,.43);tufts(...shins,12,12,20,lod?17:6,12,side+6);
   blob(ankle[0]+10,ankle[1],6+heel,22,12,6,skin[1]);
   for(let i=0;i<4;i++)blob(ankle[0]+24+(i%2),ankle[1]+(i-1.5)*5.6,4.6+heel,5.1,2.9,3.3,skin[2],-3);
   const shoulder=[chest[0]-1,side*37,chest[2]+8],swung=-sinStep*20*pace;
   const elbow=[10+lean+swung+pose*10,side*(45+pose*11),98+Math.max(0,pose)*31+bump*.7];
   const wrist=[-2+lean+swung*1.35+pose*35,side*(47+pose*11),50+pose*58+bump*.4];
   blob(...shoulder,23,23,25,fur[2],2);
   limb(shoulder,elbow,20,14,fur[2],.90);limb(elbow,wrist,14,10,fur[1],.86);
   blob(wrist[0]+2,wrist[1],wrist[2]-3,13,11,12,skin[1],1);
   if(lod>0)for(let i=0;i<4;i++){
    const p=[wrist[0]+(i-1.8)*5,wrist[1]+side*7,wrist[2]-7];
    limb(p,[p[0]+7,p[1]+side*2,p[2]-10-i%2*3],2.6,2.2,skin[2]);
   }
   tufts(...shoulder,24,23,24,lod?37:13,18,side+2);
   const flank=mix(shoulder,elbow,.48);tufts(...flank,16,16,20,lod?18:5,16,side+5);
   const lower=mix(elbow,wrist,.47);tufts(...lower,12,12,20,lod?15:5,13,side+4);
   const thighTufts=mix(thigh,knee,.36);tufts(...thighTufts,17,13,26,lod?13:4,10,side+2);
  }
  blob(...hip,25,25,32,fur[1],1);
  blob(chest[0]-5,0,chest[2]-24,29,35,38,fur[0],2);
  blob(...chest,31,43,40,fur[2],3);
  blob(chest[0]-17,0,chest[2]+15,25,38,30,fur[3],2);
  tufts(chest[0]-16,0,chest[2]+14,25,40,33,lod?50:16,21,3);
  tufts(chest[0]+15,0,chest[2]-12,26,32,34,lod?28:10,14,9);
  limb([10+lean,0,chest[2]+16],dome,24,16,fur[2]);
  blob(...dome,21,22,24,fur[3],3);
  tufts(dome[0]-4,0,dome[2]+3,20,22,24,lod?41:12,15,6);
  const face=dome[0]+16, z=dome[2];
  // Exposed ash-grey brow, receding nose, jaw and recessed non-glowing eyes.
  blob(face,0,z-4,12,16,17,skin[1],3);
  blob(face+4,0,z-13-pose*2,11,12,8,skin[2],1);
  blob(face+11,0,z-3,6,6,6,skin[3],1);
  for(const side of [-1,1]){
   blob(face+7,side*9,z+5,7,8,4,skin[0],1);
   blob(face+11,side*8,z+3,2.2,3,1.7,"#b98c4d",0);
   blob(face+13,side*8,z+3,1.1,1.1,1.3,"#1d2426",-2);
   blob(dome[0]+1,side*19,z-2,5,4,7,skin[2],-1);
   blob(face+15,side*2.1,z-4,1.4,1.7,1.1,skin[0],-2);
  }
  blob(face+11,0,z-12-pose*2,2.2,7.2,1.8+pose*2,"#282a29",1);
  if(pose>.55&&lod>0)for(let i=0;i<4;i++)blob(face+13,(i-1.5)*2.4,z-11,1.1,1.01,1.05,"#c6bcab",-2);
  tufts(dome[0]+2,0,z-13,19,20,12,lod?18:8,12,8);
 }
 function canvas(ctx,m,o){
  const v=o.project(m.x,m.y,0);if(!v||v.x<-115||v.x>o.width+115||v.y<-50||v.y>o.height+260)return;
  const all=[];
  body(m,(a,b,c,col)=>{
   const pts=[a,b,c], mid=pts.reduce((s,p)=>s.map((v,i)=>v+p[i]/3),[0,0,0]);
   const projected=pts.map(q=>o.project(...q));
   const normal=unit(cross(sub(b,a),sub(c,a)));
   const shade=.53+.47*Math.max(0,dot(normal,[-.37,-.39,.84]));
   all.push({depth:o.project(mid[0],mid[1],0).y+mid[2]*.22,projected,col,shade});
  },0);
  all.sort((a,b)=>a.depth-b.depth);
  ctx.save();ctx.translate(v.x,v.y);ctx.fillStyle="#20313e63";ctx.beginPath();ctx.ellipse(0,0,24,10,0,0,TAU);ctx.fill();ctx.restore();
  for(const p of all){
   const rgb=[1,3,5].map(i=>Math.round(parseInt(p.col.slice(i,i+2),16)*p.shade));
   ctx.fillStyle="rgb("+rgb.join(",")+")";ctx.beginPath();
   p.projected.forEach((q,i)=>i===0?ctx.moveTo(q.x,q.y):ctx.lineTo(q.x,q.y));ctx.closePath();ctx.fill();
  }
 }
 window.WildYetiShape={body,canvas};
})();
