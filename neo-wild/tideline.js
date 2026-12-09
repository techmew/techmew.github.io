/* Local food sources for the coastal swim loop. No shoreline physics changes. */
(function(root){"use strict";
const CYCLE=156,LOW=94;
const sites=Object.freeze([
 ["west-pool",1460,-22,false],["outer-west",2660,274,true],
 ["central-pool",3970,-27,false],["outer-harbor",7910,292,true],
 ["east-pool",9310,-24,false],["outer-east",12170,281,true]
].map(([id,x,d,offshore],i)=>Object.freeze({id,x,d,offshore,offset:[0,32,53,74,16,97][i]})));
let claims={};
function phase(site,elapsed){const t=Math.max(0,Number(elapsed)||0)+site.offset;return {cycle:Math.floor(t/CYCLE),low:t%CYCLE<LOW};}
function restore(value,elapsed){
 claims={};
 for(const site of sites){
  const n=value?.[site.id],end=phase(site,elapsed).cycle;
  if(Number.isInteger(n)&&n>=0&&n<=end)claims[site.id]=n;
 }
}
function point(site){const coast=root.WildCoast;
 if(!coast)return null;
 const y=coast.shore(site.x)+site.d,wet=coast.depth(site.x,y);
 if(coast.blocked(site.x,y,28)||(site.offshore?wet<=.35:wet>0))return null;
 return {...site,y};
}
function ready(site,elapsed){const p=phase(site,elapsed);return p.low&&claims[site.id]!==p.cycle;}
function nearest(P,elapsed,canSee=()=>true){
 if(!P||P.hp<=0||P.flying||(P.jumpHeight||0)>16||P.jumpTime>0||P.pounceTime>0||P.fallTime>0||P._ufoAbducting||root.WildTornado?.captured(P))return null;
 let best=null,distance=52+(P.r||16)*.23;
 for(const site of sites){
  const p=point(site);if(!p||!ready(p,elapsed)||!canSee(p))continue;
  if(p.offshore&&root.WildCoast.depth(P.x,P.y)<.35)continue;
  const d=Math.hypot(p.x-P.x,p.y-P.y);
  if(d<distance){best=p;distance=d;}
 }return best;
}
function forage(P,elapsed,canSee,save){
 const site=nearest(P,elapsed,canSee);if(!site)return null;
 const hunger=Math.max(0,Math.min(site.offshore?24:14,100-(P.hunger||0)));
 const stamina=Math.max(0,Math.min(site.offshore?14:8,(P.maxSp||100)-(P.sp||0)));
 if(hunger+stamina<1)return {status:"full"};
 const old=claims[site.id],hp=P.hunger,sp=P.sp;
 P.hunger=(P.hunger||0)+hunger;P.sp=(P.sp||0)+stamina;claims[site.id]=phase(site,elapsed).cycle;
 if(save()!==true){
  P.hunger=hp;P.sp=sp;
  if(old===undefined)delete claims[site.id];else claims[site.id]=old;
  return {status:"save_error"};
 }return {status:"foraged",site,hunger,stamina};
}
function drawMap(ctx,X,Y,P,elapsed,reach=Infinity){
 if(!P)return;
 ctx.save();ctx.lineWidth=1.3;ctx.strokeStyle="#213f46";
 for(const site of sites){
  const p=point(site);if(!p||Math.abs(p.x-P.x)>reach||Math.abs(p.y-P.y)>reach)continue;
  const a=X(p.x),b=Y(p.y),r=site.offshore?4.8:3.7;
  ctx.fillStyle=ready(p,elapsed)?"#fbdea0":"#758991";
  ctx.beginPath();ctx.moveTo(a,b-r);ctx.lineTo(a+r,b);ctx.lineTo(a,b+r);ctx.lineTo(a-r,b);ctx.closePath();ctx.fill();ctx.stroke();
 }ctx.restore();
}
function effects(ctx,{P,elapsed,project,vw,vh}){
 if(!P||P.y<(root.WildCoast?.START||6000)-600)return;
 for(const site of sites){
  const p=point(site);if(!p||Math.abs(p.x-P.x)>1250||Math.abs(p.y-P.y)>900)continue;
  const o=project(p.x,p.y,4);
  if(o.x<-85||o.y<-85||o.x>vw+85||o.y>vh+85)continue;
  const active=ready(p,elapsed);
  ctx.save();ctx.lineWidth=2;ctx.fillStyle=site.offshore?"rgba(37,99,116,.55)":"rgba(74,104,91,.58)";
  ctx.strokeStyle=active?"#ffe1a1":"#8faab1";
  ctx.beginPath();
  for(let k=0;k<=20;k++){const ang=k/20*Math.PI*2,n=38+4*Math.sin(ang*3);
   const q=project(p.x+Math.cos(ang)*n,p.y+Math.sin(ang)*n*.83,3);
   if(k)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}
  ctx.fill();ctx.stroke();
  for(let i=0;i<6;i++){
   const theta=i*Math.PI/3,q=project(p.x+Math.cos(theta)*28,p.y+Math.sin(theta)*22,4);
   ctx.fillStyle=active?(i%2?"#fff1b7":"#e6af72"):"#647a7b";
   ctx.beginPath();ctx.ellipse(q.x,q.y,3+i%2,2.5,theta,0,Math.PI*2);ctx.fill();
  }
  if(Math.hypot(P.x-p.x,P.y-p.y)<165){
   const en=root.WildI18n?.locale==="en";
   const text=active?(en?"○  Forage":"○  磯の食料"):phase(p,elapsed).low?(en?"Already gathered":"採取済み"):(en?"Available at low tide":"引き潮で採取可");
   ctx.textAlign="center";ctx.font="bold 12px sans-serif";ctx.strokeStyle="#18333b";ctx.lineWidth=3;
   ctx.strokeText(text,o.x,o.y-23);ctx.fillStyle=active?"#fff0c7":"#dee8df";ctx.fillText(text,o.x,o.y-23);
  }
  ctx.restore();
 }
}
root.WildTideLine=Object.freeze({sites,point,phase,ready,nearest,forage,effects,drawMap,restore,snapshot:()=>({...claims})});
})(typeof window!=="undefined"?window:globalThis);
