/* WR-19: bounded sea wildlife, no changes to permanent individual IDs. */
(function(root){"use strict";
const T=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let owner=null,actors=[],last=-1;
const sites=[[850,7100],[2600,7140],[4200,7160],[5700,7350],[7600,7250],[9250,7190],[12050,7170],[12900,7350],[1800,7660],[4950,7690],[8100,7700],[11350,7700]];
function safe(x,y,r){
 const c=root.WildCoast;if(!c||x<r+25||x>c.WIDTH-r-25||y>c.END-r-25)return false;
 for(const [dx,dy] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]])
  if(c.depth(x+dx,y+dy)<.65||c.blocked(x+dx,y+dy,4))return false;
 return true;
}
function reset(P){
 owner=P;last=-1;actors=[];
 for(let i=0;i<sites.length;i++){
  const [x,y]=sites[i],kind=i<8?"shark":"whale",r=kind==="shark"?82:155;
  if(safe(x,y,r))actors.push({id:i,kind,x,y,homeX:x,homeY:y,r,dir:i*2.4,clock:i*1.73,cool:0,tell:0,splash:0,breach:0,spout:0,dive:0});
 }
}
function turn(a,b,limit){let d=((b-a+Math.PI)%T+T)%T-Math.PI;return a+clamp(d,-limit,limit);}
function move(a,heading,speed,dt){
 for(const off of [0,.65,-.65,1.3,-1.3,Math.PI]){
  const d=heading+off,x=a.x+Math.cos(d)*speed*dt,y=a.y+Math.sin(d)*speed*dt;
  if(safe(x,y,a.r)){a.x=x;a.y=y;a.dir=d;return true;}
 }return false;
}
function clearWater(a,P){const c=root.WildCoast;for(let i=1;i<=5;i++){const t=i/5,x=a.x+(P.x-a.x)*t,y=a.y+(P.y-a.y)*t;if(c.depth(x,y)<.35||c.blocked(x,y,2))return false;}return true;}
function tick(dt,{P,elapsed,onWarn,onHit}){
 if(!P||!Number.isFinite(elapsed)||!Number.isFinite(dt)||dt<=0)return;
 if(owner!==P||elapsed<last)reset(P);last=elapsed;dt=Math.min(dt,.035);
 const c=root.WildCoast;if(!c||P.y<c.START-600)return;
 const wet=()=>P.hp>0&&!P.flying&&!P._ufoAbducting&&!P._ufoAbducted&&!root.WildTornado?.captured(P)&&(P.groundZ||0)<5&&(P.jumpHeight||0)<18&&c.depth(P.x,P.y)>.35;
 for(const a of actors){
  const d=Math.hypot(P.x-a.x,P.y-a.y);
  if(d>1500){a.tell=0;continue;}
  a.clock+=dt;a.cool=Math.max(0,a.cool-dt);a.splash=Math.max(0,a.splash-dt);
  if(a.kind==="shark"){
   const active=wet()&&d<430&&elapsed>=120&&clearWater(a,P);
   const aim=Math.atan2(P.y-a.y,P.x-a.x);
   const wander=Math.atan2(a.homeY+Math.sin(a.clock*.29)*140-a.y,a.homeX+Math.cos(a.clock*.19)*290-a.x);
   if(a.tell>0){
    a.tell=Math.max(0,a.tell-dt);
    if(a.tell===0){
     const mx=a.x+Math.cos(a.dir)*52,my=a.y+Math.sin(a.dir)*52;
     if(active&&Math.hypot(P.x-mx,P.y-my)<(P.r||16)+43&&!(P.inv>0)){a.splash=.8;onHit?.(a,22,"shark");}a.cool=4.5;
    }
   }else if(active&&d<100&&a.cool===0){a.dir=aim;a.tell=.85;onWarn?.(a);}
   else move(a,turn(a.dir,active?aim:wander,dt*2.5),active?146:65,dt);
  }else{
   const phase=((a.clock+a.id*2)%23+23)%23;
   a.breach=phase>17&&phase<19.2?Math.sin((phase-17)/2.2*Math.PI):0;
   a.spout=phase>4&&phase<5.4?Math.sin((phase-4)/1.4*Math.PI):0;
   a.dive=phase>7&&phase<15?Math.sin((phase-7)/8*Math.PI):0;
   const heading=Math.atan2(a.homeY+Math.sin(a.clock*.13)*95-a.y,a.homeX+Math.cos(a.clock*.085)*390-a.x);
   move(a,turn(a.dir,heading,dt*.75),38,dt);
   if(wet()&&a.breach>.65&&d<95+(P.r||16)&&a.cool===0&&!(P.inv>0)&&clearWater(a,P)){a.cool=9;a.splash=1.2;onHit?.(a,12,"whale");}
  }
 }
}
function each(visible,visit){for(const a of actors)if(visible(a.x,a.y,a.r*2+110))visit(a);}
function geometry(a,orb,tri){
 const c=Math.cos(a.dir),s=Math.sin(a.dir),z=a.kind==="whale"?7+a.breach*110-a.dive*43:-3,tail=Math.sin(a.clock*(a.kind==="shark"?6:2.6));
 const pt=(x,y,h)=>[a.x+x*c-y*s,a.y+x*s+y*c,z+h];
 const e=(x,y,h,rx,ry,rz,col)=>{const p=pt(x,y,h);orb(...p,rx,ry,rz,col,a.dir);};
 const f=(p,q,r,col)=>tri(pt(...p),pt(...q),pt(...r),col);
 if(a.kind==="shark"){
  e(2,0,5,57,17,17,"#536e7a");e(37,0,2,25,13,10,"#869ca2");e(-42,tail*4,4,28,8,9,"#526b77");
  f([-20,0,14],[13,0,15],[-9,0,48],"#354c59");f([-12,0,8],[16,0,3],[-24,34,-3],"#526b77");f([-12,0,8],[16,0,3],[-24,-34,-3],"#526b77");
  f([-59,tail*5,3],[-78,tail*8,29],[-71,tail*8,-19],"#536c78");
  for(const side of [-1,1])e(43,side*10,9,2.5,2.5,2.5,"#101b20");
  if(a.tell>0)e(51,0,0,12,9,4,"#22313b");
 }else{
  e(12,0,9,104,35,29,"#455e70");e(74,0,10,46,30,27,"#526b7b");e(40,0,-6,68,29,14,"#a4b4b6");e(-80,tail*9,6,56,17,16,"#455e70");
  for(const side of [-1,1]){f([18,side*13,6],[-30,side*68,-6],[-47,side*22,2],"#718d97");f([-110,tail*8,7],[-147,side*61+tail*8,7],[-151,tail*8,1],"#4c6676");e(89,side*22,18,3,3,3,"#14252e");}
  f([-45,0,27],[-16,0,27],[-37,0,48],"#405969");
 }
}
function draw2D(ctx,visible){
 each(visible,a=>{
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.dir);ctx.globalAlpha=1-(a.dive||0)*.8;
  const whale=a.kind==="whale",L=whale?145:68,W=whale?32:14;
  ctx.fillStyle=whale?"#536f7e":"#496875";ctx.beginPath();ctx.ellipse(0,0,L*.75,W,0,0,T);ctx.fill();
  ctx.fillStyle="#b0c5c5";ctx.beginPath();ctx.ellipse(L*.32,0,L*.27,W*.68,0,0,T);ctx.fill();
  ctx.fillStyle="#344e5b";ctx.beginPath();ctx.moveTo(-L*.15,-W*.6);ctx.lineTo(-L*.45,0);ctx.lineTo(-L*.15,W*.6);ctx.closePath();ctx.fill();
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-L*.66,0);ctx.lineTo(-L,side*W*1.45);ctx.lineTo(-L*.96,0);ctx.closePath();ctx.fill();}
  ctx.restore();
 });
}
function effects(ctx,{project,vw,vh}){
 each((x,y,r)=>{const p=project(x,y,0);return p.x>-r&&p.x<vw+r&&p.y>-r&&p.y<vh+r},a=>{
  const p=project(a.x,a.y,3),q=project(a.x-Math.cos(a.dir)*a.r*.7,a.y-Math.sin(a.dir)*a.r*.7,3);
  ctx.save();ctx.strokeStyle="rgba(205,239,237,.6)";ctx.lineWidth=1.8;
  const r=a.kind==="whale"?28:11;ctx.beginPath();ctx.ellipse(q.x,q.y,r*1.6,r*.55,0,0,T);ctx.stroke();
  if(a.tell>0||a.splash>0||a.breach>.3){ctx.strokeStyle=a.tell>0?"#f3bb82":"#d6f7ed";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(p.x,p.y,r*2.4,r,0,0,T);ctx.stroke();}
  if(a.spout>0){const top=project(a.x,a.y,30+a.spout*115);ctx.strokeStyle="rgba(218,249,245,.78)";ctx.lineWidth=3;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(top.x+i*9,top.y-8,top.x+i*17,top.y+Math.abs(i)*7);ctx.stroke();}}
  ctx.restore();
 });
}
function drawMap(ctx,X,Y,P){if(!P)return;ctx.save();for(const a of actors){if(Math.hypot(a.x-P.x,a.y-P.y)>850)continue;ctx.fillStyle=a.kind==="shark"?"#f08b73":"#aad9e1";ctx.beginPath();ctx.arc(X(a.x),Y(a.y),a.kind==="shark"?3:4,0,T);ctx.fill();}ctx.restore();}
root.WildMarine=Object.freeze({tick,reset,safe,each,geometry,draw2D,effects,drawMap,state:()=>actors.map(a=>({...a}))});
})(typeof window!=="undefined"?window:globalThis);
