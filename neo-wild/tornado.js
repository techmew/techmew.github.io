/* WR-21: local moving tornado, bounded actor lift and one-shot fall damage.
 * Transient event only; old saves retain their exact schema and ground positions. */
(function(root){"use strict";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
const WARNING_SECONDS=2.5,TRAVEL_SPEED=42,TRACK_AHEAD_SECONDS=4.5;
let event=null,owner=null,lastTime=-1,lastSlot=-1;
const airborne=new Map();let affected=new WeakSet();
function clear(){event=null;airborne.clear();affected=new WeakSet();}
function reset(){clear();owner=null;lastTime=-1;lastSlot=-1;}
function lift(o){return airborne.get(o)?.height||0;}
function captured(o){return airborne.has(o);}
function start(api,forced=false){
 const {P,WORLD,elapsed,windDirection}=api;if(!P||P.hp<=0||event||airborne.size||!WORLD)return false;
 const a=Number.isFinite(windDirection)?windDirection:0,dx=Math.cos(a),dy=Math.sin(a);
 event={x:clamp(P.x-dx*270,120,WORLD.w-120),y:clamp(P.y-dy*270,120,WORLD.h-120),dx,dy,age:0,life:15,radius:185,worldW:WORLD.w,worldH:WORLD.h,forced};
 affected=new WeakSet();lastSlot=Math.floor(elapsed/120);
 api.notify?.("竜巻接近！ 渦から離れろ",3);
 return true;
}
function force(api){if(owner!==api.P){reset();owner=api.P;}lastTime=api.elapsed;return start(api,true);}
function immune(o){return !o||o.hp<=0||o.worldEndBoss||o.type==="worldEnd"||o._ufoAbducting||o._ufoAbducted||o.spirit?.anchor;}
function mass(o){return clamp(22/(Number(o.r)||18),.15,1.65)*(o.strongBoss||["elephant","giantElephant","hippo","giantHippo","rhino"].includes(o.type)?.35:1);}
function tick(dt,api){
 const {P,mobs=[],elapsed,weather,WORLD,move,insideShelter,cover,onCapture,onLand}=api;
 if(!P||!Number.isFinite(elapsed)||!Number.isFinite(dt)||dt<=0)return;
 if(owner!==P||elapsed<lastTime||elapsed-lastTime>2){reset();owner=P;}
 lastTime=elapsed;dt=Math.min(.035,dt);
 const slot=Math.floor(elapsed/120),phase=elapsed%120;
 if(!event&&!airborne.size&&slot>=5&&slot%3===2&&slot!==lastSlot&&phase>=20&&phase<45&&["WIND","THUNDER"].includes(weather))start(api);
 if(event){
  event.age+=dt;
  if(event.age>=event.life)event=null;
  else if(event.age>=WARNING_SECONDS){
   event.x=clamp(event.x+event.dx*TRAVEL_SPEED*dt,100,WORLD.w-100);
   event.y=clamp(event.y+event.dy*TRAVEL_SPEED*dt,100,WORLD.h-100);
   const pull=o=>{
    if(immune(o)||affected.has(o)||airborne.has(o)||insideShelter(o))return;
    const vx=event.x-o.x,vy=event.y-o.y,d=Math.hypot(vx,vy);
    if(d>event.radius+(o.r||0))return;
    const k=mass(o),shelter=cover(o,event)? .25:1;
    if(d<58&&shelter===1&&k>=.26&&airborne.size<16){
     affected.add(o);
     airborne.set(o,{age:0,height:0,peak:clamp(135*k,55,220),angle:Math.atan2(o.y-event.y,o.x-event.x),releaseX:event.dx,releaseY:event.dy});
     onCapture?.(o);return;
    }
    if(d>1){const f=(1-clamp(d/event.radius,0,1))*180*k*shelter;
     move(o,(vx/d-vy/d*.44)*f*dt,(vy/d+vx/d*.44)*f*dt);}
   };
   pull(P);for(const m of mobs)if(m!==P&&Math.hypot(m.x-P.x,m.y-P.y)<750)pull(m);
  }
 }
 for(const [o,s] of airborne){
  if(immune(o)||(o!==P&&!mobs.includes(o))){airborne.delete(o);continue;}
  s.age+=dt;
  if(s.age<2.15){
   const t=s.age/2.15;s.height=s.peak*Math.sin(t*Math.PI/2);
   const angle=s.angle+s.age*7.8;
   move(o,Math.cos(angle)*105*dt,Math.sin(angle)*105*dt);
  }else if(s.age<3.45){
   const t=(s.age-2.15)/1.30;s.height=s.peak*(1-t*t);
   move(o,s.releaseX*105*(1-t*.7)*dt,s.releaseY*105*(1-t*.7)*dt);
  }else{
   airborne.delete(o);
   const damage=Math.round(clamp(s.peak*.18,10,40));
   onLand?.(o,damage);
  }
 }
}
// Ground overlay shares movement bounds so it does not predict an off-map route.
function trackAt(e,seconds){
 const t=clamp(seconds,0,Math.max(0,e.life-Math.max(e.age,WARNING_SECONDS)));
 return {x:clamp(e.x+e.dx*TRAVEL_SPEED*t,100,e.worldW-100),
         y:clamp(e.y+e.dy*TRAVEL_SPEED*t,100,e.worldH-100)};
}
function drawTrack(ctx,e,project,active){
 const start=trackAt(e,0),end=trackAt(e,TRACK_AHEAD_SECONDS);
 const distance=Math.hypot(end.x-start.x,end.y-start.y);if(distance<18)return;
 const ax=(end.x-start.x)/distance,ay=(end.y-start.y)/distance;
 const point=(t,offset)=>project(start.x+(end.x-start.x)*t-ay*offset,
                                 start.y+(end.y-start.y)*t+ax*offset,2);
 ctx.save();ctx.globalAlpha=active?.32:.60;
 ctx.strokeStyle=active?"#f3d6a1":"#ffe098";ctx.lineWidth=2;
 // The broken edges mark the pull zone; chevrons point downwind.
 for(const side of [-1,1])for(let j=0;j<5;j++){
  const a=point(j/5,side*e.radius),b=point((j+.63)/5,side*e.radius);
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
 }
 for(const t of [.38,.72]){
  const a=point(t-.14,-20),b=point(t,0),c=point(t-.14,20);
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.stroke();
 }
 ctx.restore();
}
function draw(ctx,{project,vw,vh,elapsed}){
 if(!event)return;
 const e=event,p=project(e.x,e.y,0),top=project(e.x,e.y,340);
 if(Math.max(p.x,top.x)<-240||Math.min(p.x,top.x)>vw+240||Math.max(p.y,top.y)<-240||Math.min(p.y,top.y)>vh+240)return;
 const active=e.age>=WARNING_SECONDS;drawTrack(ctx,e,project,active);
 ctx.save();ctx.globalAlpha=active?.82:.43;
 // A projected world-space funnel: widening rings of dust and curved cloud wall.
 const levels=16;
 for(let j=0;j<levels;j++){
  const z=j*22,r=19+Math.pow(j/(levels-1),1.25)*102;
  const lean=j*2.8,xc=e.x+e.dx*lean,yc=e.y+e.dy*lean;
  ctx.beginPath();
  for(let k=0;k<=20;k++){
   const a=k/20*TAU+elapsed*4.3+j*.42;
   const rr=r*(1+.13*Math.sin(a*3+j));
   const q=project(xc+Math.cos(a)*rr,yc+Math.sin(a)*rr,z);
   if(k)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);
  }
  ctx.closePath();ctx.fillStyle=j%3===0?"rgba(82,78,70,.38)":"rgba(144,137,121,.20)";ctx.fill();
  ctx.strokeStyle=j%2?"rgba(215,203,180,.50)":"rgba(76,75,70,.68)";ctx.lineWidth=2.4;ctx.stroke();
 }
 for(let i=0;i<44;i++){
  const a=elapsed*(4+i%3)+i*2.399,z=(i*29+elapsed*94)%340,r=24+z*.27+i%5*7;
  const q=project(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,z);
  ctx.fillStyle=i%3===0?"#b6a287":"#5e5b51";ctx.fillRect(q.x,q.y,2+i%4,2+i%3);
 }
 ctx.globalAlpha=active?.65:.85;ctx.strokeStyle=active?"#bdb5a0":"#f8cc75";ctx.lineWidth=2;ctx.beginPath();
 for(let i=0;i<=40;i++){const a=i/40*TAU,q=project(e.x+Math.cos(a)*e.radius,e.y+Math.sin(a)*e.radius,1);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}
 ctx.stroke();ctx.restore();
}
function state(){return event?{...event}:null;}
root.WildTornado=Object.freeze({tick,force,clear,reset,lift,captured,draw,state,trackAt});
})(typeof window!=="undefined"?window:globalThis);
