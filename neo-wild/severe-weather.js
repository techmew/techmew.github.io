/* WR-20/22: bounded deterministic gusts and visible lightning columns.
 * No new persistent state: weather/time/direction already belong to the save. */
(function(root){"use strict";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
function gust(seconds,weather,direction){
 if(!Number.isFinite(seconds)||!Number.isFinite(direction)||!["WIND","THUNDER"].includes(weather))return null;
 const phase=((seconds%13)+13)%13;
 if(phase<2||phase>=6.6)return null;
 const strength=Math.sin(Math.PI*(phase-2)/4.6)**1.15*(weather==="THUNDER"?1:.78);
 return {x:Math.cos(direction),y:Math.sin(direction),strength};
}
function drift(actor,g,dt,{sheltered=false,covered=false}={}){
 if(!actor||!(actor.hp>0)||!g||!Number.isFinite(dt)||dt<=0||sheltered||actor._ufoAbducting||actor._ufoAbducted||actor.spirit?.anchor)return {dx:0,dy:0};
 const radius=clamp(Number(actor.r)||18,7,180);
 const heavy=actor.strongBoss||["elephant","giantElephant","hippo","giantHippo","rhino","worldEnd"].includes(actor.type);
 const mass=clamp(22/radius,.17,1.8)*(heavy?.24:1);
 const air=actor.flying?1.5:1;
 const speed=102*g.strength*mass*air*(covered?.22:1);
 return {dx:g.x*speed*Math.min(dt,.035),dy:g.y*speed*Math.min(dt,.035)};
}
// Rendering-only bridge: refresh even between gusts, never persist it.
let visualWeatherOwner=null,visualWeather=null;
function frameWeather(P){return P&&P===visualWeatherOwner?visualWeather:null;}
function tick(dt,api){
 const {P,mobs,elapsed,weather,windDirection,move,insideShelter,cover}=api;
 visualWeatherOwner=P||null;
 visualWeather=P&&Number.isFinite(elapsed)?Object.freeze({weather,elapsed}):null;
 const current=root.WildCoast?.backwashStep?.(P,elapsed,weather,dt);
 if(current)move(P,current.dx,current.dy);
 const g=gust(elapsed,weather,windDirection);if(!g||!P||P.hp<=0)return;
 const apply=o=>{
  if(!o||o.hp<=0||o._ufoAbducting||o._ufoAbducted)return;
  const d=drift(o,g,dt,{sheltered:insideShelter(o),covered:cover(o,g)});
  if(d.dx||d.dy)move(o,d.dx,d.dy);
 };
 apply(P);
 // Distant NPCs are simulated by their normal AI; no extra physics work there.
 for(const m of mobs||[])if(m!==P&&Math.hypot(m.x-P.x,m.y-P.y)<650)apply(m);
}
function drawGust(ctx,api){
 const {P,elapsed,weather,windDirection,project,vw,vh}=api;
 const g=gust(elapsed,weather,windDirection);if(!P||!g||g.strength<.015)return;
 const px=Math.floor(P.x/240)*240,py=Math.floor(P.y/240)*240;
 ctx.save();ctx.lineCap="round";
 // World-anchored streaks convey actual wind direction under camera rotation.
 // At most 36 streaks; no allocations retained across frames.
 for(let i=0;i<36;i++){
  const ox=((i*137.5+elapsed*126)%1200)-600;
  const oy=((i*173.3)%1200)-600;
  const x=px+g.x*ox-g.y*oy,y=py+g.y*ox+g.x*oy;
  const a=project(x,y,12+i%4*7),b=project(x+g.x*(42+i%5*13)*g.strength,y+g.y*(42+i%5*13)*g.strength,12+i%4*7);
  if(Math.max(a.x,b.x)<-30||Math.min(a.x,b.x)>vw+30||Math.max(a.y,b.y)<-30||Math.min(a.y,b.y)>vh+30)continue;
  ctx.globalAlpha=g.strength*(.16+(i%4)*.07);
  ctx.strokeStyle=i%3?"#e9e5d4":"#cfb78c";ctx.lineWidth=1+i%3*.65;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  if(i%3===0){ctx.fillStyle="#c7bc8c";ctx.fillRect(b.x,b.y,2.5,2);}
 }
 ctx.restore();
}
// Project world-space samples so the warning matches the damage area even
// while the camera is rotated or the footprint straddles sloping ground.
function lightningFootprint(ctx,project,e,radius,warningSeconds){
 const segments=32,points=[];
 for(let i=0;i<=segments;i++){
  const a=i*TAU/segments,q=project(e.x+Math.cos(a)*radius,e.y+Math.sin(a)*radius);
  if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;
  points.push(q);
 }
 const trace=(last=segments)=>{ctx.beginPath();for(let i=0;i<=last;i++){
  const {x,y}=points[i];if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
 }};
 ctx.save();
 trace();ctx.closePath();ctx.fill();ctx.stroke();
 if(e.countdown>0){
  const last=Math.floor(clamp(1-e.countdown/warningSeconds,0,1)*segments);
  if(last>0){trace(last);ctx.strokeStyle="#fff6cc";ctx.lineWidth=5;ctx.stroke();}
 }
 ctx.restore();
}
function lightningColumn(ctx,p,e,zoom){
 if(!e||e.countdown>0||e.afterglow<=.18)return;
 const alpha=clamp((e.afterglow-.18)/.30,0,1),scale=clamp(zoom,.35,1.6);
 const top=Math.min(-24,p.y-230*scale);
 ctx.save();ctx.globalAlpha=alpha;ctx.lineJoin="round";ctx.lineCap="round";
 const pts=[];for(let i=0;i<=10;i++)pts.push([p.x+(i===10?0:Math.sin(e.x*.03+i*9.1)*(13+i*2)*scale),top+(p.y-top)*i/10]);
 function path(){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));}
 for(const [width,color] of [[32,"rgba(93,135,255,.19)"],[15,"rgba(154,196,255,.68)"],[6,"#d4eaff"],[2.8,"#ffffff"]]){
  path();ctx.strokeStyle=color;ctx.lineWidth=width*scale;ctx.stroke();
 }
 for(const j of [3,5,7]){
  const [x,y]=pts[j],sign=j===5?-1:1;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+sign*37*scale,y+13*scale);ctx.lineTo(x+sign*65*scale,y-22*scale);ctx.strokeStyle="#d0e4ff";ctx.lineWidth=2*scale;ctx.stroke();
 }
 // Expanding ground flash: the impact point remains tied to actual damage.
 const r=(1-alpha)*45*scale+12*scale;
 ctx.globalAlpha=alpha*.75;ctx.strokeStyle="#edf8ff";ctx.lineWidth=3*scale;
 ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.55,0,0,TAU);ctx.stroke();
 ctx.restore();
}
root.WildSevereWeather=Object.freeze({gust,drift,tick,frameWeather,drawGust,lightningColumn,lightningFootprint});
})(typeof window!=="undefined"?window:globalThis);

