/* Dock to city: choose the quay-side detour or time a crossing under a swinging cargo load. */
(function(root){"use strict";
const DOCK={x:6370,y:6650},YARD={x:6340,y:6350},EXIT={x:6260,y:5665};
const BAND=6120,CENTRE=6340,AMP=118,W=52,PERIOD=5.6;
let owner=null,stage=0,known=false,lastHit=-999,lastTell=-999,crossed=false,detour=false;
const d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const eligible=p=>p?.hp>0&&p.type!=="carp"&&!p.flying&&(p.groundZ||0)<11&&(p.jumpHeight||0)<18&&!p._ufoAbducted&&!p._ufoAbducting&&!root.WildTornado?.captured(p);
const reset=()=>{stage=0;lastHit=-999;lastTell=-999;crossed=false;detour=false;};
const restore=s=>{owner=null;known=s?.known===true;reset();};
const snapshot=()=>({known});
function loadAt(time){
 const t=((time%PERIOD)+PERIOD)%PERIOD, angle=t*Math.PI*2/PERIOD;
 return {x:CENTRE+Math.cos(angle)*AMP,y:BAND+Math.sin(angle)*11,t,
 moving:t>0.27&&t<2.53||t>3.03&&t<5.34,
 warning:t<.35||t>2.52&&t<3.08};
}
function tick(p,elapsed,api={}){
 if(p!==owner){owner=p;reset();}
 const coast=root.WildCoast;
 if(!coast||!eligible(p)||api.disabled||!Number.isFinite(elapsed)){reset();return;}
 if(p.x<5740||p.x>7070||p.y<5480||p.y>6960){reset();return;}
 if(!stage&&d(p,DOCK)<81&&!coast.depth(p.x,p.y)){stage=1;api.notice?.(api.en?"Dock trail: follow the loading lights":"荷役灯をたどって市街へ","start");}
 if(stage===1&&d(p,YARD)<97){stage=2;api.notice?.(api.en?"Duck through the gap or detour along the quay":"荷のすきを抜けるか、西側を回り込もう","approach");}
 const nearLane=stage>=2&&p.y>BAND-170&&p.y<BAND+192;
 if(nearLane){
  const load=loadAt(elapsed),side=p.x<CENTRE-AMP-W-15||p.x>CENTRE+AMP+W+15;
  if(Math.abs(p.y-BAND)<55&&side)detour=true;
  if(load.warning&&!side&&elapsed-lastTell>5.5&&Math.abs(p.y-BAND)<165){
   lastTell=elapsed;api.notice?.(api.en?"Cargo is about to swing":"頭上の荷がまもなく揺れる","warning");
  }
  const reach=W+Math.min(40,(p.r||14)*.65);
  if(!side&&load.moving&&Math.abs(p.x-load.x)<reach&&Math.abs(p.y-load.y)<43&&elapsed-lastHit>1.2){
   lastHit=elapsed;crossed=false;
   api.move?.(p,0,(p.y<load.y?-1:1)*46);
   p.sp=Math.max(0,p.sp-11);
   api.notice?.(api.en?"Clipped by cargo. Try the gap or go around.":"荷に押し戻された。すき間か迂回を選ぼう","hit");
  }
  if(p.y<BAND-74)crossed=true;
 }
 if(stage>=2&&crossed&&d(p,EXIT)<108&&!api.lineBlocked?.(p,EXIT)){
  const first=!known,usedDetour=detour;known=true;reset();api.finish?.(first,usedDetour);
 }
}
function draw(ctx,p,{project,width,height,elapsed,en=false}){
 if(!p||p.x<5630||p.x>7100||p.y<5400||p.y>7100)return;
 const a=loadAt(elapsed),z=project(a.x,a.y,44),q=project(a.x,a.y,0),pole=project(CENTRE+165,BAND,0),tip=project(CENTRE+165,BAND,87);
 const on=c=>c&&isFinite(c.x)&&isFinite(c.y)&&c.x> -100&&c.x<width+100&&c.y> -100&&c.y<height+100;
 if(on(z)&&d(p,a)<640){
  ctx.save();ctx.strokeStyle="#594e51";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(pole.x,pole.y);ctx.lineTo(tip.x,tip.y);ctx.lineTo(z.x,z.y-15);ctx.lineTo(z.x,z.y-5);ctx.stroke();
  ctx.fillStyle="#0c151b77";ctx.beginPath();ctx.ellipse(q.x,q.y,21,7,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=a.warning?"#efa76d":"#a48159";ctx.fillRect(z.x-19,z.y-9,38,16);
  ctx.strokeStyle="#30353b";ctx.lineWidth=1.5;ctx.strokeRect(z.x-19,z.y-9,38,16);
  ctx.strokeRect(z.x-14,z.y-6,28,10);ctx.strokeRect(z.x-2,z.y-6,4,10);
  ctx.restore();
 }
 const p1=stage===0?DOCK:stage===1?YARD:EXIT,m=project(p1.x,p1.y,14);
 if(!on(m)||d(p,p1)>640)return;
 ctx.save();ctx.font="700 12px sans-serif";ctx.textAlign="center";ctx.strokeStyle="#192426";ctx.lineWidth=3;ctx.fillStyle="#ffda98";
 ctx.fillRect(m.x-3,m.y-3,6,6);
 const label=stage===0?(en?"Dock trail":"港の荷役灯"):stage===1?(en?"Loading yard":"荷役場"):(en?"City access":"市街地への出口");
 ctx.strokeText(label,m.x,m.y-12,152);ctx.fillText(label,m.x,m.y-12,152);ctx.restore();
}
function map(ctx,X,Y,p,span=2200){
 if(!p||d(p,YARD)>span*.8)return;
 ctx.save();ctx.setLineDash([5,3]);ctx.strokeStyle=known?"#c1e0c2":"#e6bb82";ctx.lineWidth=1.6;
 ctx.beginPath();ctx.moveTo(X(DOCK.x),Y(DOCK.y));ctx.lineTo(X(YARD.x),Y(YARD.y));ctx.lineTo(X(CENTRE),Y(BAND));ctx.lineTo(X(EXIT.x),Y(EXIT.y));ctx.stroke();ctx.setLineDash([]);
 const q=stage===0?DOCK:stage===1?YARD:EXIT;ctx.beginPath();ctx.arc(X(q.x),Y(q.y),5,0,Math.PI*2);ctx.stroke();ctx.restore();
}
root.WildPortCrossing=Object.freeze({DOCK,YARD,EXIT,BAND,CENTRE,AMP,loadAt,tick,draw,map,snapshot,restore});
})(typeof window!=="undefined"?window:globalThis);
