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
 claims={};lastGuide=null;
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
 P.hunger=(P.hunger||0)+hunger;P.sp=(P.sp||0)+stamina;claims[site.id]=phase(site,elapsed).cycle;lastGuide=null;
 if(save()!==true){
  P.hunger=hp;P.sp=sp;
  if(old===undefined)delete claims[site.id];else claims[site.id]=old;
  return {status:"save_error"};
 }return {status:"foraged",site,hunger,stamina};
}
// Recommend only sites that appear reachable with enough slack before high tide.
const nativeWater=new Set(["carp","otter","hippo","frog","giantTreeFrog","pacmanFrog"]);
const stateAt=(p,t)=>{
 const a=phase(p,t),passed=(Math.max(0,Number(t)||0)+p.offset)%CYCLE;
 const harvested=claims[p.id]===a.cycle,open=a.low&&!harvested;
 return {open,harvested,seconds:Math.ceil(open?LOW-passed:CYCLE-passed)};
};
function routeCost(points,P,C,elapsed,weather){
 const rough=weather==="WIND"||weather==="THUNDER";
 const land=Math.max(38,Number(P.speed)||180),native=nativeWater.has(P.type),r=P.r||16;
 let seconds=0,wait=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],distance=Math.hypot(b.x-a.x,b.y-a.y);
  const pieces=Math.max(1,Math.ceil(distance/29));
  for(let j=1;j<=pieces;j++){
   const weight=j/pieces,x=a.x+(b.x-a.x)*weight,y=a.y+(b.y-a.y)*weight;
   if(x<r+12||x>C.WIDTH-r-12||y<C.START||C.blocked(x,y,r))return null;
   const d=C.depth(x,y);
   if(P.type==="carp"&&d<.036)return null;
   if(!native&&d>0&&!C.canPaddle(x,y))return null;
   const speed=d>0?(native?land*.83:land*(d<=C.STROKE_DEPTH?.74:C.paddleSpeed(P.type))):land;
   const step=(distance/pieces)/speed;
   // A route through an active/warning surf band should not promise a tide
   // window without allowing time to let the surge pass from dry ground.
   if(rough&&P.type!=="carp"&&C.backwashExposed?.(x,y,r)){
    const arrival=elapsed+seconds+step,phase=C.backwashPhase?.(arrival,weather);
    if(phase){
     const delay=phase.remaining+.12;
     wait+=delay;seconds+=delay;
    }
   }
   seconds+=step;
  }
 }
 return {eta:seconds,wait};
}
function guidance(P,t,reach=1200,weather=root.WildSevereWeather?.frameWeather?.(P)?.weather){
 const C=root.WildCoast;
 if(!P||!C||P.y<C.START||P.flying||P.hp<=0)return null;
 let best=null;
 const origin={x:P.x,y:P.y};
 for(const site of sites){
  const p=point(site);
  if(!p||!stateAt(p,t).open||Math.abs(p.x-P.x)>reach||Math.abs(p.y-P.y)>reach||(!p.offshore&&P.type==="carp"))continue;
  // Compare a direct path with simple dry-side / water-side detours around ports.
  const options=[[origin,p]];
  for(const d of [-60,385])options.push([origin,{x:P.x,y:C.shore(P.x)+d},{x:p.x,y:C.shore(p.x)+d},p]);
  for(const points of options){
   const cost=routeCost(points,P,C,t,weather);
   if(!cost||cost.eta+3>=stateAt(p,t).seconds||best&&cost.eta>=best.eta)continue;
   best={site:p,eta:cost.eta,wait:cost.wait,points};
  }
 }
 return best;
}
let lastGuide=null;
function mapGuide(P,t,reach){
 const C=root.WildCoast;
 const weather=root.WildSevereWeather?.frameWeather?.(P)?.weather;
 const key=[P.type,P.r,P.speed,Math.floor(P.x/28),Math.floor(P.y/28),Math.floor(t*2),C?.stage(),reach,weather].join(":");
 if(lastGuide?.key!==key)lastGuide={key,value:guidance(P,t,reach,weather)};
 return lastGuide.value;
}
function drawMap(ctx,X,Y,P,elapsed,reach=Infinity){
 if(!P)return;
 if(!sites.some(s=>Math.abs(P.x-s.x)<=reach&&Math.abs(P.y-(root.WildCoast?.shore(s.x)||0)-s.d)<=reach))return;
 const selected=mapGuide(P,elapsed,Math.min(1300,reach));
 ctx.save();
 if(selected){
  ctx.strokeStyle=selected.wait>0?"#ffa963":"#fff2b7";ctx.lineWidth=1.8;
  ctx.setLineDash(selected.wait>0?[2,5]:[4,4]);ctx.beginPath();
  for(const [i,p] of selected.points.entries()){
   if(i)ctx.lineTo(X(p.x),Y(p.y));else ctx.moveTo(X(P.x),Y(P.y));
  }
  ctx.stroke();ctx.setLineDash([]);
 }
 ctx.lineWidth=1.3;ctx.strokeStyle="#213f46";
 for(const site of sites){
  const p=point(site);if(!p||Math.abs(p.x-P.x)>reach||Math.abs(p.y-P.y)>reach)continue;
  const a=X(p.x),b=Y(p.y),r=site.offshore?4.8:3.7;
  if(selected?.site.id===site.id){
   ctx.save();ctx.strokeStyle=selected.wait>0?"#ffa963":"#fff0b0";ctx.beginPath();
   if(selected.wait>0){ctx.moveTo(a,b-r-5);ctx.lineTo(a+r+4,b+3);ctx.lineTo(a-r-4,b+3);ctx.closePath();}
   else ctx.arc(a,b,r+3,0,2*Math.PI);
   ctx.stroke();ctx.restore();
  }
  ctx.fillStyle=ready(p,elapsed)?"#fbdea0":"#758991";
  ctx.beginPath();ctx.moveTo(a,b-r);ctx.lineTo(a+r,b);ctx.lineTo(a,b+r);ctx.lineTo(a-r,b);ctx.closePath();ctx.fill();ctx.stroke();
  if(site.offshore){ctx.fillStyle="#346473";ctx.fillRect(a-1,b-1,2,2);}
 }ctx.restore();
}
// A field cue, not a new route marker. Only advertise exposed food the
// player can walk to without swimming or entering a telegraphed attack.
function shoreFind(P,p,t,weather){
 const C=root.WildCoast;
 if(!C||p.offshore||!P||P.hp<=0||P.type==="carp"||P.flying||P.jumpTime>0||P.jumpHeight>16||P.fallTime>0||P.pounceTime>0||P._ufoAbducting||root.WildTornado?.captured?.(P))return false;
 if(weather==="WIND"||weather==="THUNDER"||!ready(p,t)||P.hunger>=99&&P.sp>=(P.maxSp||100)-1)return false;
 const d=Math.hypot(p.x-P.x,p.y-P.y),r=P.r||16;
 if(d<68||d>440||stateAt(p,t).seconds<=d/Math.max(38,Number(P.speed)||180)+3)return false;
 const n=Math.ceil(d/22);
 for(let i=0;i<=n;i++){
  const x=P.x+(p.x-P.x)*i/n,y=P.y+(p.y-P.y)*i/n;
  if(y<C.START||C.depth(x,y)>0||C.blocked(x,y,r))return false;
 }
 return !root.WildMarine?.activeAttackCrosses?.(P,p);
}
function shoreFindGlints(ctx,p,t,project){
 ctx.save();
 for(let i=0;i<3;i++){
  const a=(t*.84+i/3)%1,n=5+i*6;
  const q=project(p.x+(i-1)*24,p.y-5,9+a*29);
  ctx.globalAlpha=(.16+Math.sin(a*Math.PI)*.68);
  ctx.fillStyle=i===1?"#fff4bd":"#ffd584";
  ctx.beginPath();ctx.moveTo(q.x,q.y-n*.48);ctx.lineTo(q.x+n*.34,q.y);ctx.lineTo(q.x,q.y+n*.48);ctx.lineTo(q.x-n*.34,q.y);ctx.closePath();ctx.fill();
 }
 ctx.restore();
}
function effects(ctx,{P,elapsed,project,vw,vh}){
 if(!P||P.y<(root.WildCoast?.START||6000)-600)return;
 const weather=root.WildSevereWeather?.frameWeather?.(P)?.weather;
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
  if(active&&shoreFind(P,p,elapsed,weather))shoreFindGlints(ctx,p,elapsed,project);
  if(Math.hypot(P.x-p.x,P.y-p.y)<165){
   const en=root.WildI18n?.locale==="en";
   const state=stateAt(p,elapsed),seconds=state.seconds;
   const backwash=root.WildCoast?.backwashPhase?.(elapsed,weather);
   const exposed=backwash&&root.WildCoast?.backwashExposed?.(P.x,P.y,P.r||16);
   const text=active?(en?"○ Forage · "+seconds+"s":"○ 磯の食料 あと"+seconds+"秒"):
    (en?(state.harvested?"Refills in ":"Low tide in ")+seconds+"s":(state.harvested?"補充まで":"引き潮まで")+seconds+"秒");
   ctx.textAlign="center";ctx.font="bold 12px sans-serif";ctx.strokeStyle="#18333b";ctx.lineWidth=3;
   ctx.strokeText(text,o.x,o.y-23);ctx.fillStyle=active?"#fff0c7":"#dee8df";ctx.fillText(text,o.x,o.y-23);
   if(active&&exposed){
    const note=en?"Backwash · wait on sand":"引き波：砂浜で待つ";
    ctx.strokeText(note,o.x,o.y-38);ctx.fillStyle="#ffa963";ctx.fillText(note,o.x,o.y-38);
   }
  }
  ctx.restore();
 }
}
root.WildTideLine=Object.freeze({sites,point,phase,stateAt,guidance,ready,nearest,forage,effects,drawMap,restore,snapshot:()=>({...claims})});
})(typeof window!=="undefined"?window:globalThis);
