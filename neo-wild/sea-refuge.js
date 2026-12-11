/* WR-25: use coastal spring eddies as a deliberate, interruptible rest stop. */
(function(root){"use strict";
const SPRINGS=Object.freeze([
 Object.freeze({x:3720,offset:245,hint:3670,ja:"藍の湧き潮",en:"Indigo spring"}),
 Object.freeze({x:11780,offset:296,hint:11840,ja:"翡翠の湧き潮",en:"Jade spring"})
]);
const MAX_DT=.065,REQUIRED=2.4,RADIUS=68,COOLDOWN=42;
let cooldown=[0,0],found=0,progress=0,slot=-1,about=null,disturbedUntil=0;
function restore(state,elapsed=0){
 const t=Number.isFinite(elapsed)?Math.max(0,elapsed):0;
 found=Number.isInteger(state?.found)&&state.found>=0&&state.found<=3?state.found:0;
 cooldown=SPRINGS.map((_,i)=>{const v=state?.cooldown?.[i];return Number.isFinite(v)&&v>t?Math.min(t+COOLDOWN,v):0;});
 progress=0;slot=-1;about=null;disturbedUntil=0;
}
const snapshot=()=>({found,cooldown:[...cooldown]});
const getSpot=(c,i)=>({x:SPRINGS[i].x,y:c.shore(SPRINGS[i].x)+SPRINGS[i].offset});
const hint=(c,i)=>({x:SPRINGS[i].hint,y:c.shore(SPRINGS[i].hint)-62});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const eligible=p=>p?.hp>0&&p.hunger>0&&!p.flying&&!p._ufoAbducted&&!p._ufoAbducting&&!(p.groundZ>7)&&!(p.jumpHeight>16)&&!root.WildTornado?.captured(p);
const nearby=p=>!p?-1:SPRINGS.findIndex(s=>Math.abs(s.x-p.x)<480);
function hit(p,t){
 if(!p||p!==about||slot<0)return;
 progress=0;disturbedUntil=Math.max(disturbedUntil,t+1.8);
}
function tick(p,t,dt,opt={}){
 const c=root.WildCoast,i=nearby(p);
 if(p!==about||slot!==i){about=p;slot=i;progress=0;disturbedUntil=0;}
 if(!c||i<0||opt.disabled||!eligible(p)||p.y<c.START||!Number.isFinite(t)||!Number.isFinite(dt)){progress=0;return;}
 const q=getSpot(c,i),state=(found&(1<<i))!==0;
 if(dist(p,q)>RADIUS||c.depth(p.x,p.y)<.34||c.blocked(p.x,p.y,p.r||16)||opt.lineBlocked?.(p,q)){
  progress=0;return;
 }
 if(t<cooldown[i]||t<disturbedUntil||Math.hypot(p.vx||0,p.vy||0)>23||opt.threatened?.(p)){
  progress=0;return;
 }
 const cap=p.maxSp||100;
 if(state&&p.sp>=cap-1)return;
 progress+=Math.max(0,Math.min(MAX_DT,dt));
 if(progress<REQUIRED)return;
 progress=0;cooldown[i]=t+COOLDOWN;found|=1<<i;
 p.sp=Math.min(cap,p.sp+(state?31:43));
 opt.onRest?.(i,!state);
}
function draw(ctx,p,{project,width,height,elapsed,en=false}){
 const c=root.WildCoast,i=nearby(p);if(!c||i<0||!eligible(p)||p.y<c.START-150||width<175||height<125)return;
 const s=SPRINGS[i],q=getSpot(c,i),a=hint(c,i),visible=dist(p,q)<420;
 const point=visible?q:a,range=dist(p,point);
 if(range>440)return;
 const xy=project(point.x,point.y,visible?12:4);
 if(!xy||!Number.isFinite(xy.x)||!Number.isFinite(xy.y)||xy.x<32||xy.x>width-32||xy.y<23||xy.y>height-56)return;
 const open=elapsed>=cooldown[i],working=slot===i&&about===p&&progress>0,unsafe=about===p&&elapsed<disturbedUntil;
 const color=unsafe?"#ffb899":open?(i===0?"#a0caff":"#a4f4c9"):"#a4b0be";
 const text=visible?(working?(en?"Stay still":"じっと待つ"):unsafe?(en?"Water disturbed":"水面が乱れた"):!open?(en?"Spring recharging":"湧き潮の回復待ち"):(en?"Rest in the rings":"輪の中で止まる")):(en?s.en+" offshore":s.ja+"は沖");
 ctx.save();ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=1.4;
 const x=xy.x,y=xy.y;
 if(visible){
  for(let k=0;k<3;k++){const m=((elapsed*.66+k/3)%1+1)%1;ctx.globalAlpha=(1-m)*(open?.60:.25);ctx.beginPath();ctx.ellipse(x,y,8+23*m,3+8*m,0,0,Math.PI*2);ctx.stroke();}
  ctx.globalAlpha=1;
  if(working){ctx.beginPath();ctx.arc(x,y,12,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,progress/REQUIRED));ctx.stroke();}
 }else{ctx.beginPath();ctx.moveTo(x-5,y-3);ctx.lineTo(x+5,y-3);ctx.lineTo(x,y+5);ctx.closePath();ctx.fill();}
 ctx.textAlign="center";ctx.font="700 12px sans-serif";ctx.strokeStyle="#112e39";ctx.lineWidth=3;ctx.strokeText(text,x,y-16,173);ctx.fillText(text,x,y-16,173);ctx.restore();
}
function map(ctx,X,Y,p,span=2900){
 const c=root.WildCoast;if(!c||!p)return;
 for(let i=0;i<SPRINGS.length;i++){
  const known=(found&(1<<i))!==0,q=known?getSpot(c,i):hint(c,i);
  if(Math.abs(p.x-q.x)>span||Math.abs(p.y-q.y)>span)continue;
  const x=X(q.x),y=Y(q.y);ctx.save();ctx.strokeStyle=known?"#b2f5d2":"#88bce6";ctx.fillStyle="#214252";ctx.lineWidth=1.25;
  ctx.beginPath();ctx.ellipse(x,y,span<1400?5:7,span<1400?3:4,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x-3,y+4);ctx.lineTo(x+3,y+4);ctx.stroke();ctx.restore();
 }
}
root.WildSeaRefuge=Object.freeze({SPRINGS,getSpot,hint,restore,snapshot,tick,hit,draw,map});
})(typeof window!=="undefined"?window:globalThis);
