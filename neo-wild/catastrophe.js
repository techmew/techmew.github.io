/* WR-25/26/32/23: local catastrophes and deterministic city decay.
 * Active hazards are transient; only world age determines permanent visual decay. */
(function(root){"use strict";
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
let event=null,owner=null,last=-1,slot=-1,hit=new WeakMap();
const ground=(x,y)=>root.WildMountain?.height(x,y)||0;
const shore=x=>root.WildCoast?.shore(x)||6580;
const rand=n=>{const x=Math.sin(n*78.233+3.137)*43758.5453;return x-Math.floor(x)};
function reset(){event=null;owner=null;last=-1;slot=-1;hit=new WeakMap();}
function clear(){event=null;hit=new WeakMap();}
function start(kind,{P,elapsed,notify},force=false){
 if(!P||P.hp<=0||event||!["tsunami","volcano"].includes(kind))return false;
 if(!force&&(kind==="tsunami"?P.y<5400:P.x<10300||P.y>5200))return false;
 const x=kind==="tsunami"?clamp(P.x,850,12750):clamp(P.x,10700,12400);
 const y=kind==="tsunami"?shore(x):root.WildMountain?.center(x)||3770;
 event={kind,x,y,age:0,warning:kind==="tsunami"?5:4,life:kind==="tsunami"?28:34};
 slot=Math.floor(elapsed/120);hit=new WeakMap();
 notify?.(kind==="tsunami"?"津波接近！ 海岸から高い場所へ":"火山噴火の予兆！ 山から離れろ",4);return true;
}
function force(kind,api){if(owner!==api.P){reset();owner=api.P;}last=api.elapsed;return start(kind,api,true);}
function wave(e){
 const t=e.age-e.warning;
 if(t<0)return null;
 // 0..9s advance, 9..23s retreat; front follows the curved coast.
 const advance=t<9?t/9:Math.max(0,1-(t-9)/14);
 return {reach:Math.max(0,advance)*1250,flow:t<9?-1:1,strength:Math.sin(Math.PI*clamp(t/23,0,1))};
}
function depth(x,y){
 const e=event;if(!e||e.kind!=="tsunami")return 0;
 const w=wave(e);if(!w||w.reach<=0||y>shore(x)+350||ground(x,y)>22)return 0;
 const lateral=Math.max(0,1-Math.pow((x-e.x)/1250,2));if(!lateral)return 0;
 const front=shore(x)-w.reach*lateral;
 if(y<=front)return 0;
 return Math.min(.84,(y-front)/250)*Math.min(1,lateral*2)*Math.min(1,w.strength*3);
}
function lava(e,x,y){
 const t=e.age-e.warning;if(t<0)return 0;
 const len=Math.min(1150,t*65),dy=y-e.y;if(dy<0||dy>len)return 0;
 const center=e.x+90*Math.sin(dy/210),width=45+dy*.095;
 return Math.max(0,1-Math.abs(x-center)/width)*Math.min(1,(len-dy)/60);
}
function immune(o){return !o||o.hp<=0||o.worldEndBoss||o.type==="worldEnd"||o._ufoAbducting||o._ufoAbducted||root.WildTornado?.captured(o)||o.spirit?.anchor;}
function tick(dt,api){
 const {P,mobs=[],elapsed,move,onHit,notify,insideShelter}=api;
 if(!P||!Number.isFinite(dt)||dt<=0||!Number.isFinite(elapsed))return;
 if(owner!==P||elapsed<last||elapsed-last>2){reset();owner=P;}
 last=elapsed;dt=Math.min(.035,dt);
 const year=Math.floor(elapsed/120),phase=elapsed%120;
 if(!event&&slot!==year&&phase>22&&phase<72){
  if(year>=8&&year%7===1&&P.y>5400)start("tsunami",api);
  else if(year>=10&&year%9===1&&P.x>10300&&P.y<5200)start("volcano",api);
 }
 if(!event)return;
 const e=event;e.age+=dt;if(e.age>=e.life){clear();return;}
 if(e.age<e.warning)return;
 const w=e.kind==="tsunami"?wave(e):null;
 const apply=o=>{
  if(immune(o)||o.flying||(o.groundZ||0)>22||(o.jumpHeight||0)>32)return;
  const intensity=e.kind==="tsunami"?depth(o.x,o.y):lava(e,o.x,o.y);
  if(intensity<.04)return;
  if(e.kind==="tsunami"){
   const resistance=clamp(24/(o.r||18),.25,1.45)*(o.strongBoss?.28:1);
   const shelter=insideShelter?.(o)?.35:1;
   // Existing move engine prevents passage through buildings and lets land
   // animals retreat toward shallower water, never teleports through walls.
   move(o,Math.sin(e.age*3+o.x*.01)*18*intensity*dt,w.flow*175*intensity*resistance*shelter*dt);
  }
  const aquatic=["carp","otter","hippo","frog","giantTreeFrog","pacmanFrog"].includes(o.type);
  if((e.kind==="tsunami"&&aquatic)||o.inv>0)return;
  const next=hit.get(o)||0;
  if(intensity>.24&&e.age>=next){
   hit.set(o,e.age+(e.kind==="tsunami"?2.2:1.7));
   onHit?.(o,Math.round((e.kind==="tsunami"?12:24)*Math.max(.5,intensity)),e.kind);
  }
 };
 apply(P);for(const m of mobs)if(m!==P&&Math.hypot(m.x-P.x,m.y-P.y)<950)apply(m);
}
function state(){return event?{...event}:null;}
function mesh(visit,visible=()=>true){
 const e=event;if(!e||e.age<e.warning)return;
 if(e.kind==="tsunami"){
  const w=wave(e);if(!w)return;
  for(let i=-12;i<12;i++){
   const x=e.x+i*100,x2=x+100;
   const a=shore(x)-w.reach*Math.max(0,1-Math.pow((x-e.x)/1250,2)),b=shore(x2)-w.reach*Math.max(0,1-Math.pow((x2-e.x)/1250,2));
   if(!visible((x+x2)/2,(a+b)/2,400)||ground(x,a)>22||ground(x2,b)>22)continue;
   const h=12+68*w.strength;
   visit([[x,a,3],[x2,b,3],[x2,b+48,h],[x,a+48,h]],"#91c6cc");
   visit([[x,a+48,h],[x2,b+48,h],[x2,b+125,5],[x,a+125,5]],"#438ba3");
   visit([[x,a+48,h+.6],[x2,b+48,h+.6],[x2,b+58,h-3],[x,a+58,h-3]],"#e0f1e9");
   for(let y=130;y<600;y+=110){
    if(depth(x+50,(a+b)/2+y)<.10)break;
    if(ground(x,a+y)>22||ground(x2,b+y)>22)break;
    visit([[x,a+y,4],[x2,b+y,4],[x2,b+y+110,4],[x,a+y+110,4]],y%2?"#457e90":"#518c9b");
   }
  }
 }else{
  const len=Math.min(1150,(e.age-e.warning)*65);
  for(let dy=0;dy<len;dy+=65){
   const d2=Math.min(len,dy+65),x=e.x+90*Math.sin(dy/210),x2=e.x+90*Math.sin(d2/210),r=45+dy*.095,r2=45+d2*.095;
   if(!visible(x,e.y+dy,230))continue;
   const p=(xx,yy)=>[xx,yy,ground(xx,yy)+2.5];
   visit([p(x-r,e.y+dy),p(x+r,e.y+dy),p(x2+r2,e.y+d2),p(x2-r2,e.y+d2)],"#8d3d29");
   visit([p(x-r*.45,e.y+dy),p(x+r*.45,e.y+dy),p(x2+r2*.45,e.y+d2),p(x2-r2*.45,e.y+d2)],dy%3?"#f6a33f":"#ea652a");
  }
 }
}
function draw(ctx,{project,vw,vh,elapsed,use3D}){
 const e=event;if(!e)return;
 const p=project(e.x,e.y,0);
 if(e.kind==="volcano"&&(p.x<-900||p.x>vw+900||p.y<-900||p.y>vh+900))return;
 ctx.save();ctx.lineJoin="round";
 if(!use3D)mesh((pts,col)=>{ctx.fillStyle=col;ctx.beginPath();pts.forEach(([x,y,z],i)=>{const q=project(x,y,Math.max(0,z-ground(x,y)));if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);});ctx.closePath();ctx.fill();},(x,y,r)=>{const q=project(x,y,0);return q.x>-r&&q.x<vw+r&&q.y>-r&&q.y<vh+r});
 if(e.kind==="tsunami"){
  const w=wave(e);
  for(let i=-12;i<=12;i++){
   const x=e.x+i*90,y=shore(x)-(w?.reach||0)*Math.max(0,1-Math.pow((x-e.x)/1250,2)),q=project(x,y,Math.max(2,(w?.strength||0)*65));
   if(q.x<-120||q.x>vw+120||q.y<-120||q.y>vh+120)continue;
   ctx.globalAlpha=w?.strength||.5;ctx.strokeStyle=w?"#e4f2ed":"#e2b977";ctx.lineWidth=w?3:2;
   ctx.beginPath();ctx.moveTo(q.x-22,q.y+3);ctx.lineTo(q.x+20,q.y-5);ctx.stroke();
   if(w)for(let j=0;j<3;j++){const f=rand(i*19+j+Math.floor(elapsed*5));ctx.fillStyle="#dcefeb";ctx.fillRect(q.x+(f-.5)*80,q.y-rand(i+j*17)*30,3+j,3);}
  }
 }else{
  const active=e.age>=e.warning;
  for(let i=0;i<30;i++){
   const z=(i*19+e.age*(active?72:22))%490,r=18+z*.13,a=i*2.399+e.age;
   const q=project(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,z);
   ctx.globalAlpha=.22*(1-z/650);ctx.fillStyle=i%3?"#504b49":"#7c6b5e";ctx.beginPath();ctx.arc(q.x,q.y,12+z*.07,0,TAU);ctx.fill();
  }
  if(active)for(let i=0;i<28;i++){
   const t=((e.age*1.4+i*.137)%1),a=i*2.399,d=t*(65+rand(i+20)*230),z=Math.sin(t*Math.PI)*(70+rand(i)*130);
   const q=project(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,z);
   ctx.globalAlpha=1-t*.6;ctx.fillStyle=i%2?"#ffb64a":"#e86d30";ctx.fillRect(q.x,q.y,3+i%3,3+i%3);
  }
 }
 ctx.restore();
}
function ruin(b,year){
 // Keep every enterable shelter and usable roof, including saved den sites.
 if(!b||b.interior||b.roofZ||b.seed<100||b.y<2450)return false;
 const gate=45+Math.floor(rand(b.seed+71)*50);
 return year>=gate;
}
function sandTiles(year,visit,visible=()=>true){
 if(year<20)return;
 const n=clamp((year-20)/80,0,1);
 for(let x=0;x<5600;x+=190)for(let y=2850;y<6000;y+=190){
  const k=x*3+y*7,priority=rand(k),south=(y-2850)/3150;
  if(priority>n*(.28+.65*south)||!visible(x+95,y+95,155))continue;
  const r=55+rand(k+3)*75,xx=x+rand(k+7)*40,yy=y+rand(k+9)*40;
  visit(xx,yy,Math.min(r,5600-xx),Math.min(r*.7,6000-yy),year>=60?"#bda77d":"#a49470");
 }
}
function map(ctx,X,Y,P){if(!event||!P)return;const e=event;ctx.save();ctx.strokeStyle=e.kind==="tsunami"?"#93d8e3":"#f09955";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(X(e.x),Y(e.y),Math.abs(X(e.x+(e.kind==="tsunami"?1000:500))-X(e.x)),0,TAU);ctx.stroke();ctx.restore();}
root.WildCatastrophe=Object.freeze({tick,force,clear,reset,state,depth,mesh,draw,map,ruin,sandTiles});
})(typeof window!=="undefined"?window:globalThis);
