/* WR-26: natural cover in selected coastal kelp beds. No control or save changes. */
(function(root){"use strict";
const SITES=Object.freeze([[2460,360],[4760,355],[8810,385],[11600,390]].map(Object.freeze));
const R=92, CHARGE=.75;
let actor=null,id=-1,held=0,covered=false,announced=-100;
const center=(c,i)=>({x:SITES[i][0],y:c.shore(SITES[i][0])+SITES[i][1]});
function reset(){actor=null;id=-1;held=0;covered=false;announced=-100;}
function indexAt(p,c){
 if(!p||p.y<c.START)return -1;
 for(let i=0;i<SITES.length;i++){
  if(Math.abs(SITES[i][0]-p.x)>R)continue;
  const a=center(c,i);
  if(Math.hypot(p.x-a.x,p.y-a.y)<=R)return i;
 }
 return -1;
}
function tick(p,dt,t,{ground=false,pace=0,onChange}={}){
 const c=root.WildCoast;
 if(actor!==p){reset();actor=p;}
 if(!p||!c||!Number.isFinite(dt)||dt<=0||!Number.isFinite(t))return false;
 const i=ground&&c.depth(p.x,p.y)>=.35&&!c.blocked(p.x,p.y,p.r||16)?indexAt(p,c):-1;
 if(i!==id){id=i;held=0;}
 const can=i>=0&&pace<Math.max(22,(p.speed||175)*.25);
 const was=covered;
 if(!can){held=0;covered=false;}
 else{held=Math.min(CHARGE,held+Math.min(.05,dt));covered=held>=CHARGE;}
 if(was!==covered&&t-announced>.62){announced=t;onChange?.(covered,i);}
 return covered;
}
// Close sharks, warnings already underway, and contact attacks remain dangerous.
const sense=(range,hidden)=>hidden?Math.min(range,Math.max(153,range*.31)):range;
function draw(ctx,p,{project,width,height,elapsed,en=false}){
 const c=root.WildCoast;if(!c||!p||p.y<c.START-185)return;
 for(let i=0;i<SITES.length;i++){
  if(Math.abs(p.x-SITES[i][0])>540)continue;
  const q=center(c,i),d=Math.hypot(q.x-p.x,q.y-p.y);if(d>510)continue;
  const a=project(q.x,q.y,4);
  if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.y)||a.x<-25||a.x>width+25||a.y<-30||a.y>height+20)continue;
  ctx.save();ctx.lineWidth=1.5;
  // Short bounded strokes on the water plane in the existing 2D and 3D projection.
  for(let j=0;j<17;j++){
   const angle=j*2.39996,r=20+57*Math.sqrt((j+.3)/17),x=q.x+Math.cos(angle)*r,y=q.y+Math.sin(angle)*r;
   const b=project(x,y,3),tip=project(x+Math.sin(elapsed*1.5+j)*11,y-8,9+(j%4)*3);
   if(![b?.x,b?.y,tip?.x,tip?.y].every(Number.isFinite))continue;
   ctx.strokeStyle=j%3===0?'#76b6a0':'#3d847b';ctx.globalAlpha=.60+(j%3)*.07;
   ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.quadraticCurveTo((b.x+tip.x)/2-2,tip.y+3,tip.x,tip.y);ctx.stroke();
  }
  ctx.globalAlpha=1;
  if(d<240){
   const active=actor===p&&id===i,now=active&&covered;
   const t=now?(en?"Kelp cover":"海藻に隠れている"):active&&held>0?(en?"Hold still":"静かに待つ"):(en?"Kelp bed · slow down":"海藻帯：ゆっくり泳ぐ");
   ctx.textAlign='center';ctx.font='700 12px sans-serif';ctx.lineWidth=4;ctx.strokeStyle='#12313c';ctx.fillStyle=now?'#d4ffcb':'#a4ddcb';
   ctx.strokeText(t,a.x,a.y-21,160);ctx.fillText(t,a.x,a.y-21,160);
   if(active&&held>0&&!now){ctx.lineWidth=2;ctx.beginPath();ctx.arc(a.x,a.y,10,-Math.PI/2,-Math.PI/2+Math.PI*2*held/CHARGE);ctx.strokeStyle='#9bdabc';ctx.stroke();}
  }
  ctx.restore();
 }
}
function map(ctx,X,Y,p,span=2850){
 const c=root.WildCoast;if(!c||!p||p.y<c.START-1100)return;
 for(let i=0;i<SITES.length;i++){
  const q=center(c,i);
  if(Math.abs(q.x-p.x)>Math.min(span,1250)||Math.abs(q.y-p.y)>Math.min(span,950))continue;
  const x=X(q.x),y=Y(q.y);ctx.save();ctx.strokeStyle='#9bdabc';ctx.fillStyle='#203a3e';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x,y+3);ctx.quadraticCurveTo(x-3,y-1,x+2,y-4);ctx.stroke();ctx.restore();
 }
}
root.WildKelpCover=Object.freeze({SITES,center,indexAt,reset,tick,sense,draw,map});
})(typeof window!=="undefined"?window:globalThis);
