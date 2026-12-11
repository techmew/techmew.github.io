/* Coastal wildlife and telegraphed ambushes; no changes to permanent IDs. */
(function(root){"use strict";
const T=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let owner=null,actors=[],schools=[],last=-1,lastX=0,lastY=0,wake=0,wakeNear=false;
const sites=[[850,7100],[2600,7140],[4200,7160],[5700,7350],[7600,7250],[9250,7190],[12050,7170],[12900,7350],[1800,7660],[4950,7690],[8100,7700],[11350,7700]];
// Offshore encounters pair one pelagic shark with a fish school; no extra spawns in the shallows.
const offshore=[[3300,7800],[9500,7840]];
const predators=[["worm",850],["worm",3300],["worm",5500],["worm",9730],["worm",12400],["crab",1750],["crab",4770],["crab",7350],["crab",11270],["eel",2840],["eel",7950],["eel",11730]];
const abilities={worm:{radius:87,range:240,warning:1.3,cooldown:9,damage:36},crab:{radius:66,range:127,warning:.81,cooldown:5,damage:18},eel:{radius:94,range:174,warning:1.05,cooldown:6,damage:24}};
const SHARK_TELL=.85,SHARK_CHARGE=.22,SHARK_SPEED=370,SHARK_NOSE=61,SHARK_BITE=29;
const QUIET_RANGE=225,WAKE_RANGE=380,WAKE_HOLD=.9;
const WHALE_WINDUP=16.05,WHALE_RISE=17,WHALE_LAND=19.2,WHALE_RING=95;
const whaleRadius=P=>WHALE_RING+(P?.r||16);
const OCTOPUS_HOMES=Object.freeze([[5700,7700],[10350,7610]].map(Object.freeze));
const WORM_EXPOSED=3.25,WORM_SWING_RADIUS=190;
const OCTOPUS_TELL=1.30,OCTOPUS_ARM=188,OCTOPUS_HALF=23,OCTOPUS_OPEN=2.65;
const life={octopus:94,shark:105,whale:290,worm:185,crab:74,eel:58,jelly:52};
const colors={octopus:"#df998a",worm:"#d56e48",crab:"#e18659",eel:"#85dfff",shark:"#f08b73",whale:"#aad9e1",jelly:"#d8a8ff"};
function safe(x,y,r){
 const c=root.WildCoast;if(!c||x<r+25||x>c.WIDTH-r-25||y>c.END-r-25)return false;
 const shark=r===82,foot=shark?31:r,limit=shark?.155:.65;
 for(const [dx,dy] of [[0,0],[foot,0],[-foot,0],[0,foot],[0,-foot],[foot*.7,foot*.7],[-foot*.7,foot*.7],[foot*.7,-foot*.7],[-foot*.7,-foot*.7]])
  if(c.depth(x+dx,y+dy)<limit||c.blocked(x+dx,y+dy,4))return false;
 return true;
}
function reset(P){
 root.WildKelpCover?.reset();owner=P;last=-1;lastX=P.x;lastY=P.y;actors=[];schools=[];wake=0;wakeNear=false;
 const c=root.WildCoast;
 if(c)for(const [i,x] of [850,2260,2910,4250,5190,7590,8050,9220,12140,12840].entries()){
  const d=310+i%3*49,y=c.shore(x)+d;
  if(schoolWater(c,x,y))schools.push({x,y,homeX:x,d,dir:i*1.71,time:i*1.58,fear:0,members:9,fishHp:16});
 }
 for(let i=0;i<sites.length;i++){
  const [x,y]=sites[i],kind=i<8?"shark":"whale",r=kind==="shark"?82:155;
  if(safe(x,y,r))actors.push({id:i,kind,x,y,homeX:x,homeY:y,r,dir:i*2.4,clock:i*1.73,hp:life[kind],cool:0,tell:0,splash:0,breach:0,spout:0,dive:0});
 }
 for(const [i,[x,y]] of offshore.entries()){
  if(!safe(x-180,y,82)||!schoolWater(c,x,y))continue;
  actors.push({id:30+i,kind:"shark",offshore:true,preyHomeX:x,x:x-180,y,homeX:x-180,homeY:y,r:82,
   dir:0,clock:i*2.2,hp:life.shark,cool:0,tell:0,splash:0});
  schools.push({x,y,homeX:x,homeY:y,d:0,dir:0,time:0,fear:0,members:13,capacity:13,fishHp:16});
 }
 for(const [i,[x,y]] of [[1610,7530],[3850,7680],[8900,7540],[12030,7850]].entries()){
  if(safe(x,y,48))actors.push({id:40+i,kind:"jelly",x,y,homeX:x,homeY:y,r:48,dir:0,clock:i*1.9,
   hp:life.jelly,cool:0,tell:0,splash:0});
 }
 for(const [i,[x,y]] of OCTOPUS_HOMES.entries()){
  if(safe(x,y,56))actors.push({id:60+i,kind:"octopus",x,y,homeX:x,homeY:y,r:56,dir:i*1.57,clock:i*.6,
   hp:life.octopus,cool:0,tell:0,splash:0});
 }
 for(let i=0;i<predators.length;i++){
  const [kind,x]=predators[i],a={id:100+i,kind,x,y:0,homeX:x,r:abilities[kind].radius,dir:0,clock:0,hp:life[kind],cool:0,tell:0,splash:0};
  if(root.WildCoast&&place(a))actors.push(a);
 }
}
function place(a){
 const c=root.WildCoast;const offset=a.kind==="worm"?-57:a.kind==="crab"?-17:89;
 a.x=a.homeX;a.y=c.shore(a.x)+offset;
 return !c.blocked(a.x,a.y,a.r*.35)&&c.area(a.x,a.y)===(a.kind==="eel"?"shallows":"beach");
}
// Audible footfalls charge a localized ambush. The moving mound is not a hitbox.
function wormApproach(a,P,terrain,dt,hear){
 const c=root.WildCoast;
 a.signal=clamp((a.signal||0)+(hear?dt*1.6:-dt*2.2),0,1);
 if(a.signal<=0){place(a);return false;}
 if(hear){a.heardX=P.x;a.heardY=P.y;}
 const x=a.x+clamp((a.heardX??a.x)-a.x,-143*dt,143*dt);
 const tx=clamp(x,a.homeX-255,a.homeX+255);
 const ty=clamp(a.y+clamp((a.heardY??a.y)-a.y,-103*dt,103*dt),c.shore(tx)-155,c.shore(tx)-17);
 if(terrain(tx,ty)){a.dir=Math.atan2(ty-a.y,tx-a.x);a.x=tx;a.y=ty;}
 return hear&&a.signal>=.84&&Math.hypot(P.x-a.x,P.y-a.y)<118;
}
function shoreTick(a,P,dt,elapsed,ground,pace,onWarn,onHit,onOpen){
 const c=root.WildCoast,b=abilities[a.kind];
 const terrain=(x,y)=>{const d=c.depth(x,y),zone=c.area(x,y);
  if(c.blocked(x,y,3))return false;
  if(a.kind==="eel")return d>.15;
  if(a.kind==="crab")return zone==="beach"||(d>0&&d<=c.WADE_LIMIT);
  return zone==="beach"&&y>=c.shore(x)-198;
 };
 if(a.tell<=0&&a.splash<=0&&!(a.kind==="worm"&&a.signal>0)){if(!place(a))return;}
 const distance=Math.hypot(P.x-a.x,P.y-a.y);
 if(distance>1000){a.tell=0;a.splash=0;a.signal=0;a.fractured=false;return;}
 a.clock+=dt;a.cool=Math.max(0,a.cool-dt);a.splash=Math.max(0,a.splash-dt);
 if(a.tell>0){
  a.tell=Math.max(0,a.tell-dt);
  if(a.tell===0){
   const offset=Math.hypot(P.x-a.tx,P.y-a.ty);
   const live=ground()&&terrain(P.x,P.y)&&terrain(a.tx,a.ty);
   const caught=live&&offset<b.radius;
   // Only a real step out of the ring opens the shell, not invulnerability or flying.
   a.fractured=a.kind==="worm"&&live&&!caught&&offset<=WORM_SWING_RADIUS;
   a.splash=a.kind==="worm"?(a.fractured?WORM_EXPOSED:1.65):a.kind==="crab"?1.45:.6;
   a.cool=b.cooldown;a.signal=0;
   if(caught&&!(P.inv>0))onHit?.(a,b.damage,a.kind);
   else if(a.fractured)onOpen?.(a);
  }
  return;
 }
 if(a.splash>0||a.cool>0||elapsed<120)return;
 const eligible=ground()&&terrain(P.x,P.y);
 if(a.kind==="worm"){
  const hear=eligible&&distance<b.range&&pace>=131;
  if(!wormApproach(a,P,terrain,dt,hear))return;
 }else if(distance>b.range||!eligible)return;
 a.dir=Math.atan2(P.y-a.y,P.x-a.x);
 const step=Math.max(0,distance-(a.kind==="worm"?0:a.kind==="crab"?38:47));
 a.tx=a.kind==="worm"?P.x:a.x+Math.cos(a.dir)*step;
 a.ty=a.kind==="worm"?P.y:a.y+Math.sin(a.dir)*step;
 if(!terrain(a.tx,a.ty)){a.tx=a.x;a.ty=a.y;}
 a.tell=b.warning;onWarn?.(a);
}
function turn(a,b,limit){let d=((b-a+Math.PI)%T+T)%T-Math.PI;return a+clamp(d,-limit,limit);}
function move(a,heading,speed,dt){
 for(const off of [0,.65,-.65,1.3,-1.3,Math.PI]){
  const d=heading+off,x=a.x+Math.cos(d)*speed*dt,y=a.y+Math.sin(d)*speed*dt;
  if(safe(x,y,a.r)){a.x=x;a.y=y;a.dir=d;return true;}
 }return false;
}
function schoolWater(c,x,y){return x>50&&x<c.WIDTH-50&&y<c.END-50&&c.depth(x,y)>.53&&!c.blocked(x,y,56);}
function tickSchools(c,P,dt){
 const sharks=actors.filter(a=>a.kind==="shark"&&a.hp>0);
 for(const a of schools){
  if(a.members<=0){
   if(last>=(a.refillAt||Infinity)&&Math.hypot(a.x-P.x,a.y-P.y)>420){a.members=a.capacity||9;a.fishHp=16;}
   continue;
  }
  if(Math.hypot(a.x-P.x,a.y-P.y)>1050)continue;
  a.time+=dt;
  let closest=null,min=168;
  for(const shark of sharks){
   const distance=Math.hypot(shark.x-a.x,shark.y-a.y);
   if(distance<min){closest=shark;min=distance;}
  }
  const fleeing=(a.fleeUntil||0)>last;
  a.fear=closest||fleeing?Math.min(1,a.fear+dt*4):Math.max(0,a.fear-dt*.69);
  const homeY=a.homeY??c.shore(a.homeX)+a.d;
  const desired=fleeing?Math.atan2(a.y-a.fleeY,a.x-a.fleeX):closest?Math.atan2(a.y-closest.y,a.x-closest.x):
   Math.atan2(homeY+Math.sin(a.time*.91)*48-a.y,a.homeX+Math.cos(a.time*.53)*108-a.x);
  const dir=turn(a.dir,desired,dt*(closest?10:3)),stride=dt*(42+a.fear*98);
  for(const offset of [0,.67,-.67,1.48,-1.48,Math.PI]){
   const h=dir+offset,x=a.x+Math.cos(h)*stride,y=a.y+Math.sin(h)*stride;
   if(Math.hypot(x-a.homeX,y-homeY)>276||!schoolWater(c,x,y))continue;
   a.x=x;a.y=y;a.dir=h;break;
  }
 }
}
function loseFish(a,elapsed){
 a.members--;a.fishHp=16;
 if(a.members===0)a.refillAt=elapsed+65;
}
function feedOffshore(a,P,dt,elapsed,onScavenge){
 const prey=schools.find(s=>s.homeX===a.preyHomeX);
 if(!prey?.members||elapsed<120||a.feedCool>0||Math.hypot(P.x-a.x,P.y-a.y)>780||!clearWater(a,prey)){
  a.feedTell=0;return false;
 }
 const d=Math.hypot(prey.x-a.x,prey.y-a.y);
 if(d>540){a.feedTell=0;return false;}
 const aim=Math.atan2(prey.y-a.y,prey.x-a.x);
 if(!a.feedTell&&d<101)a.feedTell=.56;
 if(a.feedTell>0){
  a.feedTell=Math.max(0,a.feedTell-dt);
  if(!a.feedTell){
   a.feedCool=5.5;
   if(d<165){
    loseFish(prey,elapsed);a.feedSplash=1.1;a.feedX=prey.x;a.feedY=prey.y;
    prey.fear=1;prey.fleeUntil=elapsed+1.6;prey.fleeX=a.x;prey.fleeY=a.y;
    // A real catch sheds one edible piece off the attack line. The piece is not
    // produced on a miss, before year one, or on every take from the school.
    if(onScavenge&&elapsed>=(a.scavengeAt||0)){
     const c=root.WildCoast,x=prey.x,y=prey.y,dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy)||1;
     const choices=[[x-dy/d*55,y+dx/d*55],[x+dy/d*55,y-dx/d*55],[x,y]];
     const q=choices.find(([x,y])=>schoolWater(c,x,y)&&Math.hypot(x-P.x,y-P.y)<660);
     if(q&&onScavenge({x:q[0],y:q[1],source:a.id,angle:aim,ttl:24})===true){
      a.scavengeAt=elapsed+43;
     }
    }
   }
   return true;
  }
 }
 move(a,turn(a.dir,aim,dt*5.1),a.feedTell>0?275:185,dt);
 return true;
}
// Fixed floating markers, placed from the current shoreline without opening any collision.
let buoyCache=null;
function offshoreBuoys(){
 const c=root.WildCoast;if(!c)return [];
 const era=c.stage();
 if(buoyCache?.era===era&&buoyCache.coast===c)return buoyCache.routes;
 const routes=offshore.flatMap(([x,destination])=>{
  const waterFrom=c.shore(x)+81,waterTo=destination-114;
  const points=[0,.25,.50,.75,1].map((t,i)=>Object.freeze({x,y:waterFrom+(waterTo-waterFrom)*t,warn:i===4}));
  for(let y=waterFrom;y<=waterTo;y+=12)if(c.depth(x,y)<.25||c.blocked(x,y,28))return [];
  if(c.depth(x,waterTo)<.25||c.blocked(x,waterTo,28))return [];
  return [Object.freeze({x,points:Object.freeze(points)})];
 });
 buoyCache={era,coast:c,routes:Object.freeze(routes)};
 return buoyCache.routes;
}
function buoyEffects(ctx,project,vw,vh){
 const routes=offshoreBuoys();
 for(const {points} of routes)for(const b of points){
  const p=project(b.x,b.y,3);
  if(p.x<-32||p.x>vw+32||p.y<-36||p.y>vh+36)continue;
  const bob=1+Math.sin(last*2.25+b.y*.02)*1.8;
  const top=project(b.x,b.y,21+bob);
  ctx.save();
  ctx.strokeStyle="rgba(206,237,232,.60)";ctx.lineWidth=1.25;
  ctx.beginPath();ctx.ellipse(p.x,p.y,12,4,0,0,T);ctx.stroke();
  ctx.strokeStyle="#293742";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(top.x,top.y+4);ctx.stroke();
  ctx.fillStyle=b.warn?"#ff9e54":"#ffdd9a";ctx.strokeStyle="#293742";ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(top.x,top.y-5);ctx.lineTo(top.x+6,top.y);ctx.lineTo(top.x,top.y+5);ctx.lineTo(top.x-6,top.y);ctx.closePath();ctx.fill();ctx.stroke();
  if(b.warn){ctx.fillStyle="#3c3028";ctx.fillRect(top.x-1,top.y-2,2,4);}
  ctx.restore();
 }
}
function buoyMap(ctx,X,Y,P){
 const routes=offshoreBuoys();
 for(const {x,points} of routes){
  if(P.y<points[0].y-520||Math.abs(x-P.x)>1200)continue;
  const a=points[0],b=points[points.length-1];
  ctx.save();ctx.strokeStyle="#e2bc83";ctx.lineWidth=1.5;ctx.setLineDash([3,5]);
  ctx.beginPath();ctx.moveTo(X(a.x),Y(a.y));ctx.lineTo(X(b.x),Y(b.y));ctx.stroke();ctx.setLineDash([]);
  for(const p of points){
   const u=X(p.x),v=Y(p.y),r=p.warn?5:2.5;
   ctx.fillStyle=p.warn?"#ff9e54":"#ffdd9a";ctx.strokeStyle="#382e2c";ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(u,v-r);ctx.lineTo(u+r,v);ctx.lineTo(u,v+r);ctx.lineTo(u-r,v);ctx.closePath();ctx.fill();ctx.stroke();
  }
  ctx.restore();
 }
}
// The guide uses the actual changing coast, but never moves the actor.
let returnCache=null;
// On an undisturbed coast only severe weather makes the route appear earlier. Normal rain and
// ordinary swimming keep the existing quiet guide; no HUD or save state added.
const stormReturn=weather=>weather==="THUNDER"||weather==="WIND";
// Reuse attack telegraphs for navigation, not each animal's idle position.
// Sample the short, fixed shark corridor with overlapping safety discs.
function returnThreats(P,r){
 const result=[];
 for(const a of actors){
  if(a.hp<=0||Math.abs(a.x-P.x)>800||Math.abs(a.y-P.y)>730)continue;
  if(a.kind==="whale"&&a.breachTell)result.push({x:a.x,y:a.y,r:whaleRadius(P)+12});
  else if(a.kind==="shark"&&(a.tell>0||(a.charge>0&&!a.bit))){
   const travel=chargeWaterLength(a,(a.charge>0?a.charge:SHARK_CHARGE)*SHARK_SPEED);
   if(travel<=0)continue;
   const dx=Math.cos(a.dir),dy=Math.sin(a.dir),n=Math.ceil((travel+SHARK_NOSE)/21);
   for(let i=0;i<=n;i++){
    const d=i*(travel+SHARK_NOSE)/n;
    result.push({x:a.x+dx*d,y:a.y+dy*d,r:SHARK_BITE+r+16});
   }
  }else if(a.kind==="octopus"&&a.tell>0){
   const travel=a.armLength||0;
   for(let i=0;i<=travel;i+=20)result.push({x:a.x+Math.cos(a.dir)*i,y:a.y+Math.sin(a.dir)*i,r:OCTOPUS_HALF+r+12});
  }else if(a.kind==="jelly"&&a.tell>0)result.push({x:a.x,y:a.y,r:jellyRange+r+12});
  else if(abilities[a.kind]&&a.tell>0)result.push({x:a.tx,y:a.ty,r:abilities[a.kind].radius+r+12});
 }
 return result;
}
function clearsReturnThreats(a,b,threats,allowExit=false){
 for(const h of threats){
  if(segmentDistance(h,a,b)>=h.r)continue;
  // Starting inside an attack zone is possible. Allow an outward-only first
  // leg, never a path crossing deeper or a waypoint still inside.
  if(!allowExit||Math.hypot(a.x-h.x,a.y-h.y)>=h.r||
     Math.hypot(b.x-h.x,b.y-h.y)<h.r||
     (a.x-h.x)*(b.x-a.x)+(a.y-h.y)*(b.y-a.y)<0) return false;
 }
 return true;
}
function shoreReturn(P,weather){
 const storm=stormReturn(weather);
 const c=root.WildCoast;
 if(!c||!P||P.type==="carp"||P.flying||P.hp<=0||P._ufoAbducting||P._ufoAbducted||root.WildTornado?.captured(P)||(P.jumpHeight||0)>=18||
    c.depth(P.x,P.y)<.12)return null;
 const r=clamp(P.r||16,12,76),era=c.stage(),shoreDistance=P.y-c.shore(P.x);
 const offshore=shoreDistance>=(storm?270:410)&&c.depth(P.x,P.y)>=.65;
 const port=c.piers.filter(p=>P.x>=p.x-245&&P.x<=p.x+p.w+245&&P.y<=p.y+p.h+315);
 const threats=owner===P?returnThreats(P,r):[];
 const directLanding={x:P.x,y:c.shore(P.x)+19};
 const directBeach={x:P.x,y:directLanding.y-41};
 const avoid=!clearsReturnThreats(P,directBeach,threats);
 if(!offshore&&!avoid&&(!port.length||shoreDistance<185))return null;
 // A changing attack must invalidate even a stationary swimmer's cache.
 const threatKey=threats.map(h=>[Math.round(h.x/5),Math.round(h.y/5),Math.round(h.r)].join(":")).join("|");
 if(returnCache?.owner===P&&returnCache.era===era&&returnCache.r===r&&returnCache.storm===storm&&returnCache.offshore===offshore&&returnCache.avoid===avoid&&returnCache.threatKey===threatKey&&
    Math.hypot(P.x-returnCache.x,P.y-returnCache.y)<(avoid?4:port.length?7:19))return returnCache.route;
 const remember=route=>{returnCache={owner:P,r,era,storm,offshore,avoid,threatKey,x:P.x,y:P.y,route};return route;};
 const inWater=(x,y,edgeOkay=false)=>x>r+12&&x<c.WIDTH-r-12&&y<=c.END-r*.48&&
  !c.blocked(x,y,r+6)&&!c.piers.some(p=>x>p.x-r*.74&&x<p.x+p.w+r*.74&&y>p.y-r*.74&&y<p.y+p.h+r*.74)&&
  (edgeOkay||c.depth(x,y)>.015);
 const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
 const clear=(a,b)=>{
  if(!clearsReturnThreats(a,b,threats,a===P))return false;
  const n=Math.ceil(distance(a,b)/(port.length?5:18));
  for(let i=1;i<=n;i++){
   const t=i/n;if(!inWater(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;
  }
  return true;
 };
 const landingClear=(x,y)=>!port.some(p=>x>p.x-r-22&&x<p.x+p.w+r+22&&y>p.y-r-22&&y<p.y+p.h+r+22);
 if(!offshore&&!avoid&&landingClear(P.x,directLanding.y)&&inWater(P.x,directLanding.y-41,true)&&clear(P,directLanding))return remember(null);
 let score=Infinity,route=null;
 // Candidate exits immediately beside the real pier and hull edges, not arbitrary
 // increments which can skip the narrow channel between two structures.
 const structures=port.length?[...port,...c.props.filter(o=>o.kind==="boat"&&
  Math.abs(P.x-o.x-o.w/2)<660&&Math.abs(P.y-o.y)<530)]:[];
 const safeMargin=r+22;
 const edges=structures.flatMap(p=>[p.x-safeMargin-P.x,p.x+p.w+safeMargin-P.x]);
 const wayYs=structures.map(p=>p.y+p.h+safeMargin).filter(y=>Math.abs(y-P.y)<650);
 for(const offset of [0,-100,100,-210,210,-335,335,-480,480,-650,650,-850,850,...edges]){
  const x=clamp(P.x+offset,r+16,c.WIDTH-r-16),s=c.shore(x),landing={x,y:s+19};
  if(!landingClear(x,landing.y)||!inWater(x,s-22,true)||!inWater(x,landing.y)||!inWater(x,s+50)||
     !clearsReturnThreats(landing,{x,y:s-22},threats))continue;
  const straight=distance(P,landing);
  if(straight>=score)continue;
  if(clear(P,landing)){route={landing,via:null,avoid};score=straight;continue;}
  // Try going around a hull or pier before swimming toward the beach.
  for(const y of [Math.min(c.END-r,P.y+125),P.y,P.y-125,...wayYs]){
   const via={x,y},length=distance(P,via)+distance(via,landing);
   if(y<=landing.y+75||length>=score||!inWater(x,y)||!clear(P,via)||!clear(via,landing))continue;
   route={landing,via,avoid};score=length;
  }
 }
 return remember(route);
}
function shoreReturnMap(ctx,X,Y,P,weather,elapsed=0){
 const route=shoreReturn(P,weather);if(!route)return;
 const a=route.landing;
 const storm=stormReturn(weather);
 ctx.save();ctx.strokeStyle=storm?"#ffe481":"#c4fff2";ctx.lineWidth=storm?2.5:route.avoid?2.4:1.75;ctx.setLineDash(storm?[8,4]:route.avoid?[10,4]:[6,4]);
 if(storm&&Number.isFinite(elapsed))ctx.lineDashOffset=-(elapsed*18)%12;
 ctx.beginPath();ctx.moveTo(X(P.x),Y(P.y));
 if(route.via)ctx.lineTo(X(route.via.x),Y(route.via.y));
 ctx.lineTo(X(a.x),Y(a.y));ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle=storm?"#ffe481":"#86e5d1";ctx.strokeStyle="#1d474d";ctx.lineWidth=1.5;
 ctx.beginPath();
 if(storm){const x=X(a.x),y=Y(a.y);ctx.moveTo(x,y-6);ctx.lineTo(x+6,y);ctx.lineTo(x,y+6);ctx.lineTo(x-6,y);ctx.closePath();}
 else ctx.arc(X(a.x),Y(a.y),5,0,T);
 ctx.fill();ctx.stroke();ctx.restore();
}
function shoreReturnEffects(ctx,project,player,weather,elapsed=0,vw=0,vh=0){
 const route=shoreReturn(player,weather);if(!route)return;
 const next=route.via||route.landing,dir=Math.atan2(next.y-player.y,next.x-player.x);
 const dist=Math.hypot(next.x-player.x,next.y-player.y);
 const mark=(q,r)=>project(player.x+Math.cos(dir)*q-Math.sin(dir)*r,player.y+Math.sin(dir)*q+Math.cos(dir)*r,5);
 const storm=stormReturn(weather),pulse=storm&&Number.isFinite(elapsed)?((elapsed*20)%20+20)%20:0;
 ctx.save();ctx.strokeStyle=storm?"#ffe481":"#c4fff2";ctx.lineWidth=storm?3:route.avoid?2.8:2;ctx.lineCap="round";
 // Keep one smaller arrow before a nearby turn instead of pointing past it.
 const markers=dist>=66+pulse?[56,86,116]:dist>=23?[dist*.53]:[];
 for(const [i,n] of markers.entries()){
  const short=markers.length===1,d=n+(short?0:pulse),size=short?.7:1;
  if(d+10*size>dist)break;
  const a=mark(d-5*size,-9*size),b=mark(d+8*size,0),c=mark(d-5*size,9*size);
  ctx.globalAlpha=.83-i*.16;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.stroke();
 }
 // A small gate uses the validated exit, never the visual edge of a pier.
 // Leave it hidden before a detour so it cannot invite a shortcut through danger.
 if(!route.via){
  const {x,y}=route.landing,p=project(x,y,5);
  if(p.x>15&&p.x<vw-15&&p.y>24&&p.y<vh-14){
   ctx.globalAlpha=.92;ctx.lineWidth=2;
   ctx.beginPath();
   ctx.moveTo(p.x-10,p.y-13);ctx.lineTo(p.x-10,p.y);ctx.lineTo(p.x-5,p.y);
   ctx.moveTo(p.x+10,p.y-13);ctx.lineTo(p.x+10,p.y);ctx.lineTo(p.x+5,p.y);
   ctx.stroke();
  }
 }
 ctx.restore();
}
const jellyRange=77,jellyWindup=1.12;
// Coordinates mirror the two existing game discovery landmarks; no new save ID.
const wrecks=Object.freeze([
 Object.freeze({x:3380,y:7885,sharkHome:3300}),
 Object.freeze({x:9635,y:7920,sharkHome:9500})
]);
const WRECK_RISK=160;
function segmentDistance(o,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,n=dx*dx+dy*dy;
 const t=n?clamp(((o.x-a.x)*dx+(o.y-a.y)*dy)/n,0,1):0;
 return Math.hypot(o.x-a.x-dx*t,o.y-a.y-dy*t);
}
function wreckApproach(P,weather){
 const c=root.WildCoast;
 if(!c||!P||P.hp<=0||P.flying||P._ufoAbducting||P._ufoAbducted||
    root.WildTornado?.captured(P)||(P.jumpHeight||0)>=18||stormReturn(weather))return null;
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 // Keep this local to the two offshore encounters; no inland HUD or new controls.
 const wreck=wrecks.find(a=>d(P,a)<=555);
 if(!wreck||d(P,wreck)<105||c.depth(P.x,P.y)<.6)return null;
 const r=clamp(P.r||16,12,76);
 const water=(x,y)=>x>r+12&&x<c.WIDTH-r-12&&y<c.END-r*.48&&
  c.depth(x,y)>=.55&&!c.blocked(x,y,r+6)&&
  !c.piers.some(a=>x>a.x-r*.74&&x<a.x+a.w+r*.74&&y>a.y-r*.74&&y<a.y+a.h+r*.74);
 const clear=(a,b)=>{
  const steps=Math.max(1,Math.ceil(d(a,b)/18));
  for(let i=1;i<=steps;i++){
   const t=i/steps;if(!water(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;
  }
  return true;
 };
 const shark=last>=120?actors.find(a=>a.offshore&&a.hp>0&&
  a.preyHomeX===wreck.sharkHome&&d(a,P)<650):null;
 const risk=shark&&segmentDistance(shark,P,wreck)<WRECK_RISK;
 if(!risk)return clear(P,wreck)?{wreck,via:null,caution:false}:null;
 if(d(P,shark)<WRECK_RISK||d(wreck,shark)<WRECK_RISK)return {wreck,via:null,caution:true};
 const dir=Math.atan2(wreck.y-P.y,wreck.x-P.x);
 let via=null,length=Infinity;
 for(const side of [-1,1])for(const extra of [235,320,410]){
  const m={x:shark.x-Math.sin(dir)*extra*side,y:shark.y+Math.cos(dir)*extra*side};
  const l=d(P,m)+d(m,wreck);
  if(l>=length||segmentDistance(shark,P,m)<WRECK_RISK||segmentDistance(shark,m,wreck)<WRECK_RISK||
     !clear(P,m)||!clear(m,wreck))continue;
  via=m;length=l;
 }
 return {wreck,via,caution:!via};
}
function wreckGuideColor(g){return g.caution?"#ff9b6a":g.via?"#bcb4ff":"#8cbfff";}
function wreckGuideMap(ctx,X,Y,P,weather){
 const g=wreckApproach(P,weather);if(!g)return;
 const {wreck,via,caution}=g,x=X(wreck.x),y=Y(wreck.y);
 ctx.save();ctx.strokeStyle=wreckGuideColor(g);ctx.lineWidth=1.5;
 if(!caution){
  ctx.setLineDash(via?[3,4]:[3,8]);
  ctx.beginPath();ctx.moveTo(X(P.x),Y(P.y));
  if(via)ctx.lineTo(X(via.x),Y(via.y));
  ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);
 }
 // Different shapes as well as different colors: brackets = destination;
 // cross = resident shark prevents a checked detour.
 ctx.beginPath();
 if(caution){
  ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y+5);ctx.moveTo(x-5,y+5);ctx.lineTo(x+5,y-5);
 }else{
  ctx.moveTo(x-7,y-5);ctx.lineTo(x-7,y+5);ctx.moveTo(x+7,y-5);ctx.lineTo(x+7,y+5);
 }
 ctx.stroke();ctx.restore();
}
function wreckGuideEffects(ctx,project,P,weather){
 const g=wreckApproach(P,weather);if(!g)return;
 const q=g.via||g.wreck,dir=Math.atan2(q.y-P.y,q.x-P.x),cos=Math.cos(dir),sin=Math.sin(dir);
 const mark=(u,v)=>project(P.x+cos*u-sin*v,P.y+sin*u+cos*v,4);
 ctx.save();ctx.strokeStyle=wreckGuideColor(g);ctx.lineWidth=2;
 ctx.beginPath();
 if(g.caution){
  const a=mark(70,-8),b=mark(86,8),c=mark(70,8),d=mark(86,-8);
  ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.moveTo(c.x,c.y);ctx.lineTo(d.x,d.y);
 }else for(const side of [-1,1]){
  const a=mark(74,10*side),b=mark(95,10*side);
  ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
 }
 ctx.stroke();ctx.restore();
}
function jellyTick(a,P,dt,elapsed,wet,onWarn,onHit){
 if(a.tell>0){
  a.tell=Math.max(0,a.tell-dt);
  if(!a.tell){
   a.cool=5.6;a.splash=.72;
   if(wet()&&!(P.inv>0)&&Math.hypot(P.x-a.x,P.y-a.y)<jellyRange&&clearWater(a,P))onHit?.(a,14,"jelly");
  }
  return;
 }
 if(a.splash>0)return;
 const d=Math.hypot(P.x-a.x,P.y-a.y);
 if(elapsed>=120&&a.cool<=0&&d<jellyRange+18&&wet()&&clearWater(a,P)){
  a.tell=jellyWindup;onWarn?.(a);return;
 }
 const x=a.homeX+Math.cos(a.clock*.24)*129,y=a.homeY+Math.sin(a.clock*.38)*72;
 const dx=x-a.x,dy=y-a.y;
 if(Math.hypot(dx,dy)>3)move(a,Math.atan2(dy,dx),27,dt);
}
function jellyGeometry(a,orb){
 const z=12+Math.sin(a.clock*2.6)*3,spread=1+Math.sin(a.clock*3.0)*.11;
 const color=a.tell>0?"#ffd7f8":"#a67ac9";
 orb(a.x,a.y,z+13,27*spread,27*spread,12,color,a.dir);
 orb(a.x,a.y,z+4,31*spread,31*spread,5,"#63508d",a.dir);
 for(let i=0;i<7;i++){
  const q=i*T/7+a.clock*.45,r=(17+Math.sin(i+a.clock*3)*3)*spread;
  const x=a.x+Math.cos(q)*r,y=a.y+Math.sin(q)*r;
  orb(x,y,z-3,2.9,2.6,9.5,i%2?"#ae8ce7":"#8276ad",q);
  orb(x+Math.cos(q)*4,y+Math.sin(q)*4,Math.max(2,z-11),2.2,2.1,5.5,"#b1b3ff",q+.4);
 }
}
function fishPoint(a,i){
 const cp=Math.cos(a.dir),sp=Math.sin(a.dir),f=-i*(5+a.fear*2.9);
 const side=(i%3-1)*(8+a.fear*13)+Math.sin(a.time*8+i*1.23)*4;
 return {x:a.x+cp*f-sp*side,y:a.y+sp*f+cp*side};
}
// All motion and geometry are derived from one water-bounded attack corridor.
function octopusLength(a){
 const c=root.WildCoast,dx=Math.cos(a.dir),dy=Math.sin(a.dir);
 for(let f=12;f<=OCTOPUS_ARM;f+=8){
  const x=a.x+dx*f,y=a.y+dy*f;
  for(const side of [-1,0,1]){
   const tx=x-dy*OCTOPUS_HALF*side,ty=y+dx*OCTOPUS_HALF*side;
   if(c.depth(tx,ty)<=.35||c.blocked(tx,ty,3))return Math.max(0,f-8);
  }
 }
 return OCTOPUS_ARM;
}
function octopusTick(a,P,dt,elapsed,wet,onWarn,onHit,onOpen){
 if(a.tell>0){
  a.tell=Math.max(0,a.tell-dt);
  if(a.tell<=0){
   const dx=P.x-a.x,dy=P.y-a.y,c=Math.cos(a.dir),s=Math.sin(a.dir),f=dx*c+dy*s,side=Math.abs(-dx*s+dy*c);
   const pad=Math.min(17,(P.r||16)*.65),travel=a.armLength=octopusLength(a);
   const hit=wet()&&!(P.inv>0)&&travel>0&&f>=-pad&&f<=travel+pad&&side<=OCTOPUS_HALF+pad&&clearWater(a,P);
   a.lash=.32;a.splash=hit?1.6:OCTOPUS_OPEN;a.cool=hit?4.40:OCTOPUS_OPEN+1.20;
   if(hit)onHit?.(a,19,"octopus");else if(wet()&&Math.hypot(dx,dy)<330)onOpen?.(a);
  }
  return;
 }
 if(a.splash>0||elapsed<120||a.cool>0||!wet()||Math.hypot(P.x-a.x,P.y-a.y)>167||!clearWater(a,P))return;
 a.dir=Math.atan2(P.y-a.y,P.x-a.x);
 a.armLength=octopusLength(a);if(a.armLength<75)return;
 a.tell=OCTOPUS_TELL;onWarn?.(a);
}
function octopusGeometry(a,orb){
 const active=a.tell>0||a.splash>0;
 const color=a.tell>0?"#f7b88f":a.splash>0?"#c77f81":"#5b7677";
 const inner=a.splash>0?"#f0b4a5":a.tell>0?"#eeb999":"#8b9184";
 orb(a.x,a.y,15,29,25,17,color,a.dir);
 orb(a.x+Math.cos(a.dir)*12,a.y+Math.sin(a.dir)*12,7,26,19,8,inner,a.dir);
 const opening=a.splash>0?Math.min(a.splash/.30,1):0;
 for(let i=0;i<8;i++){
  const q=i*T/8+a.dir, curl=Math.sin(a.clock*4+i)*.28;
  for(let j=0;j<3;j++){
   const rr=24+j*11,u=q+curl*j*.8;
   const dir=u+(i>3?1:-1)*j*.19,x=a.x+Math.cos(dir)*rr,y=a.y+Math.sin(dir)*rr;
   orb(x,y,5+opening*Math.sin(i*.8+j*.6)*3,12-j*2,5.8-j*.88,5-j*.7,j===2?inner:color,dir);
  }
 }
 const swing=a.lash||0,span=(a.armLength||0)*Math.min(1,swing/.19);
 if(swing>0)for(let i=1;i<=9;i++){
  const f=i/9,d=span*f,curve=Math.sin(f*Math.PI)*12;
  const x=a.x+Math.cos(a.dir)*d-Math.sin(a.dir)*curve,y=a.y+Math.sin(a.dir)*d+Math.cos(a.dir)*curve;
  orb(x,y,8+Math.sin(f*Math.PI)*11,span/15+3,10-6*f,8-5*f,i%2?"#e5a292":"#bb706b",a.dir);
 }
 if(active)for(const k of [-1,1]){
  const x=a.x+Math.cos(a.dir)*22-Math.sin(a.dir)*k*10,y=a.y+Math.sin(a.dir)*22+Math.cos(a.dir)*k*10;
  orb(x,y,19,3.3,3.3,3.3,"#ffe1b2",a.dir);
 }
}
function octopusEffects(ctx,a,project){
 if(a.tell<=0&&a.splash<=0)return;
 const c=Math.cos(a.dir),s=Math.sin(a.dir),span=a.armLength||0,w=OCTOPUS_HALF;
 const pt=(x,y,z=3)=>project(a.x+x*c-y*s,a.y+x*s+y*c,z);
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 if(a.tell>0&&span>0){
  const fill=[pt(6,-w),pt(span,-w),pt(span,w),pt(6,w)];
  ctx.fillStyle="rgba(244,179,150,.26)";ctx.strokeStyle="#ffc8a9";ctx.lineWidth=2.1;
  ctx.setLineDash([7,5]);ctx.beginPath();fill.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.fill();ctx.stroke();ctx.setLineDash([]);
  const f=1-clamp(a.tell/OCTOPUS_TELL,0,1),k=pt(span*f,0,10);
  ctx.fillStyle="#fff5cb";ctx.beginPath();ctx.arc(k.x,k.y,3.5,0,T);ctx.fill();
 }
 if(a.splash>0){
  const middle=pt(0,0,14),size=Math.max(5,Math.min(48,Math.abs(pt(55,0).x-middle.x)+25));
  ctx.strokeStyle="#a9dcd5";ctx.fillStyle="rgba(66,59,91,.42)";ctx.lineWidth=1.8;ctx.globalAlpha=Math.min(.85,a.splash*.9);
  ctx.beginPath();ctx.ellipse(middle.x,middle.y+9,size,size*.56,0,0,T);ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
const crabOpening=a=>a.kind==="crab"&&a.splash>.03&&a.splash<=1.23;
function crabBack(a,P){
 const dx=P.x-a.x,dy=P.y-a.y;
 return crabOpening(a)&&dx*Math.cos(a.dir)+dy*Math.sin(a.dir)<-.48*Math.hypot(dx,dy);
}
function strikePlayerTarget(P,t,{facing,reach,arc,damage,lineBlocked=()=>false}={}){
 const c=root.WildCoast;
 if(!c||!P||P.hp<=0||P.y<c.START-30||P.flying||(P.jumpHeight||0)>=22||
    P._ufoAbducting||!Number.isFinite(damage)||damage<1)return null;
 if(owner!==P)reset(P);
 const wet=c.depth(P.x,P.y),isWater=k=>k==="shark"||k==="whale"||k==="eel"||k==="fish"||k==="jelly"||k==="octopus";
 let best=null;
 const check=(a,kind,x,y,r)=>{
  const d=Math.hypot(x-P.x,y-P.y);
  if(d>reach+(P.r||16)+r||c.blocked(x,y,3)||lineBlocked(P,{x,y}))return;
  const theta=d<.001?facing:Math.atan2(y-P.y,x-P.x);
  if(d>4&&Math.abs(Math.atan2(Math.sin(theta-facing),Math.cos(theta-facing)))>arc)return;
  if(isWater(kind)&&(wet<=.035||c.depth(x,y)<=.12))return;
  if(kind==="worm"&&(wet>.05||c.depth(x,y)>.05))return;
  const n=Math.max(1,Math.ceil(d/19));
  for(let i=1;i<n;i++){
   const ax=P.x+(x-P.x)*i/n,ay=P.y+(y-P.y)*i/n;
   if(c.blocked(ax,ay,5)||isWater(kind)&&c.depth(ax,ay)<=.015)return;
  }
  const score=d-r*.36;if(!best||score<best.score)best={a,kind,x,y,theta,score};
 };
 for(const a of actors){
  if(a.hp<=0||a.kind==="worm"&&a.splash<=0||a.kind==="whale"&&a.dive>.68)continue;
  const o=origin(a),r=a.kind==="whale"?95:a.kind==="shark"?53:a.kind==="worm"?57:a.kind==="crab"?38:a.kind==="octopus"?34:33;
  check(a,a.kind,o.x,o.y,r);
 }
 if(wet>.035)for(const a of schools){
  if(!a.members||Math.hypot(a.x-P.x,a.y-P.y)>reach+(P.r||16)+130)continue;
  for(let i=0;i<a.members;i++){const o=fishPoint(a,i);check(a,"fish",o.x,o.y,7);}
 }
 if(!best)return null;
 const {a,kind,x,y,theta}=best;
 let killed=false,remaining,applied=damage,max=life[kind]||16;
 if(kind==="fish"){
  a.fishHp-=damage;a.fear=1;a.fleeUntil=t+1.25;a.fleeX=P.x;a.fleeY=P.y;
  killed=a.fishHp<=0;remaining=killed?0:a.fishHp;
  if(killed)loseFish(a,t);
 }else{
  const soak=kind==="octopus"?(a.splash>0?1.60:.34):kind==="worm"&&a.fractured&&a.splash>0?1.75:crabBack(a,P)?1.5:1;
  applied=(kind==="octopus"||kind==="worm")?Math.max(1,Math.round(damage*soak)):damage*soak;
  a.hp=Math.max(0,a.hp-applied);remaining=a.hp;killed=a.hp===0;
  a.hitPulse=.27;a.healthDisplay=3.5;
  if(killed){a.reviveAt=t+72;a.tell=0;a.charge=0;a.signal=0;a.hunting=false;a.feedTell=0;a.feedSplash=0;}
 }
 return {kind,x,y,theta,killed,remaining,max,...((kind==="octopus"||kind==="worm")?{applied}:{})};
}
function schoolEffects(ctx,project,vw,vh){
 const c=root.WildCoast;if(!c)return;
 ctx.save();
 for(const a of schools){
  if(!a.members)continue;
  const z=3.5,q=project(a.x,a.y,z);
  if(q.x<-92||q.y<-92||q.x>vw+92||q.y>vh+92)continue;
  const cp=Math.cos(a.dir),sp=Math.sin(a.dir);
  for(let i=0;i<a.members;i++){
   const {x,y}=fishPoint(a,i);
   if(c.depth(x,y)<=.4||c.blocked(x,y,2))continue;
   const n=project(x+cp*6,y+sp*6,z),l=project(x-cp*5-sp*2,y-sp*5+cp*2,z),r=project(x-cp*5+sp*2,y-sp*5-cp*2,z);
   const shine=.38+.52*Math.max(0,Math.sin(a.time*5+i*.93));
   ctx.fillStyle="rgba(186,239,225,"+shine+")";
   ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(l.x,l.y);ctx.lineTo(r.x,r.y);ctx.closePath();ctx.fill();
  }
 }
 ctx.restore();
}
function clearWater(a,P){const c=root.WildCoast,n=Math.max(1,Math.ceil(Math.hypot(P.x-a.x,P.y-a.y)/20));for(let i=1;i<=n;i++){const t=i/n,x=a.x+(P.x-a.x)*t,y=a.y+(P.y-a.y)*t;if(c.depth(x,y)<(a.kind==="shark"?.18:.35)||c.blocked(x,y,6))return false;}return true;}
// The visible danger corridor and the bite use the same fixed direction and stop
// at the first dry/blocked point. Never damage a player on a cancelled step.
function chargeWaterLength(a,distance){
 const dx=Math.cos(a.dir),dy=Math.sin(a.dir);
 let clear=0;
 while(clear<distance){
  const step=Math.min(distance,clear+6),x=a.x+dx*step,y=a.y+dy*step;
  if(!safe(x,y,a.r))break;
  clear=step;
 }
 return clear;
}
function chargeBite(a,P,dx,dy,travel){
 const along=clamp((P.x-a.x)*dx+(P.y-a.y)*dy,0,travel+SHARK_NOSE);
 return Math.hypot(P.x-a.x-dx*along,P.y-a.y-dy*along)<(P.r||16)+SHARK_BITE;
}
function sharkCorridor(ctx,a,project){
 const dx=Math.cos(a.dir),dy=Math.sin(a.dir);
 const travel=chargeWaterLength(a,SHARK_CHARGE*SHARK_SPEED);
 if(travel<=0)return;
 const coast=root.WildCoast,width=SHARK_BITE;
 let length=0;
 while(length<travel+SHARK_NOSE){
  const next=Math.min(travel+SHARK_NOSE,length+6),x=a.x+dx*next,y=a.y+dy*next;
  if(coast.depth(x,y)<.18||coast.blocked(x,y,6))break;
  length=next;
 }
 if(length<=0)return;
 ctx.save();
 ctx.fillStyle="rgba(254,121,69,.23)";
 ctx.strokeStyle="#ffac75";ctx.lineWidth=2;ctx.setLineDash([8,6]);
 ctx.beginPath();
 [[0,-width],[length,-width],[length,width],[0,width]].forEach(([u,v],i)=>{
  const p=project(a.x+dx*u-dy*v,a.y+dy*u+dx*v,4);
  if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);
 });
 ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function tick(dt,{P,elapsed,onWarn,onHit,onKelp,onOpen,onScavenge}){
 if(!P||!Number.isFinite(elapsed)||!Number.isFinite(dt)||dt<=0)return;
 if(owner!==P||elapsed<last)reset(P);
 const delta=Math.hypot(P.x-lastX,P.y-lastY);
 const pace=delta>52?0:delta/Math.max(.008,dt); // Skip spawn/teleport displacement.
 lastX=P.x;lastY=P.y;last=elapsed;dt=Math.min(dt,.035);
 const c=root.WildCoast;wakeNear=false;if(!c||P.y<c.START-600){wake=0;root.WildKelpCover?.reset();return;}
 const ground=()=>P.hp>0&&!P.flying&&!P._ufoAbducting&&!P._ufoAbducted&&!root.WildTornado?.captured(P)&&(P.groundZ||0)<5&&(P.jumpHeight||0)<18;
 const wet=()=>ground()&&c.depth(P.x,P.y)>.35;
 const kelp=elapsed>=120&&root.WildKelpCover?.tick(P,dt,elapsed,{ground:ground()&&delta<52,pace,onChange:onKelp});
 // Offshore detection uses actual movement, not a new button. A slow stick,
 // sneak input or waiting shrinks the wake; a large displacement is a teleport.
 const deep=elapsed>=120&&ground()&&c.depth(P.x,P.y)>=.55;
 const landSpeed=Number.isFinite(P.speed)&&P.speed>0?P.speed:175;
 wake=!deep||delta>52?0:pace>=landSpeed*.25?WAKE_HOLD:Math.max(0,wake-dt);
 for(const a of actors){
  if(a.hp<=0){
   if(elapsed>=(a.reviveAt||Infinity)&&Math.hypot(P.x-a.x,P.y-a.y)>510){
    a.hp=life[a.kind];a.cool=1;a.tell=0;a.splash=0;a.charge=0;a.signal=0;a.healthDisplay=0;a.hitPulse=0;a.lash=0;a.feedCool=0;a.feedTell=0;a.feedSplash=0;a.breachTell=false;a.fractured=false;
    if(abilities[a.kind])place(a);else{a.x=a.homeX;a.y=a.homeY;}
   }else continue;
  }
  a.hitPulse=Math.max(0,(a.hitPulse||0)-dt);a.healthDisplay=Math.max(0,(a.healthDisplay||0)-dt);
  if(abilities[a.kind]){shoreTick(a,P,dt,elapsed,ground,pace,onWarn,onHit,onOpen);continue;}
  const d=Math.hypot(P.x-a.x,P.y-a.y);
  if(d>1500){a.tell=0;a.charge=0;a.lash=0;a.hunting=false;a.feedTell=0;a.feedSplash=0;continue;}
  a.clock+=dt;a.cool=Math.max(0,a.cool-dt);a.splash=Math.max(0,a.splash-dt);
  if(a.kind==="jelly"){jellyTick(a,P,dt,elapsed,wet,onWarn,onHit);continue;}
  if(a.kind==="octopus"){a.lash=Math.max(0,(a.lash||0)-dt);octopusTick(a,P,dt,elapsed,wet,onWarn,onHit,onOpen);continue;}
  if(a.kind==="shark"){
   const baseline=a.offshore?(wake>0?WAKE_RANGE:QUIET_RANGE):720;
   const reach=root.WildKelpCover?.sense(baseline,kelp)??baseline;
   const active=ground()&&d<reach&&elapsed>=120&&c.depth(P.x,P.y)>=.18&&clearWater(a,P);
   if(a.offshore&&wake>0&&active&&d>=QUIET_RANGE)wakeNear=true;
   a.hunting=active;
   if(a.offshore){
    a.feedCool=Math.max(0,(a.feedCool||0)-dt);
    a.feedSplash=Math.max(0,(a.feedSplash||0)-dt);
    if(active||a.tell>0||a.charge>0)a.feedTell=0;
   }
   if(!safe(a.x,a.y,a.r)){a.x=a.homeX;a.y=a.homeY;a.tell=0;a.charge=0;a.hunting=false;continue;}
   const aim=Math.atan2(P.y-a.y,P.x-a.x);
   const wander=Math.atan2(a.homeY+Math.sin(a.clock*.29)*140-a.y,a.homeX+Math.cos(a.clock*.19)*290-a.x);
   if(a.charge>0){
    const stepTime=Math.min(dt,a.charge);
    a.charge=Math.max(0,a.charge-dt);
    const dx=Math.cos(a.dir),dy=Math.sin(a.dir);
    const travel=SHARK_SPEED*stepTime,distance=chargeWaterLength(a,travel);
    if(distance<travel)a.charge=0;
    const contact=active||(kelp&&ground()&&d<baseline&&c.depth(P.x,P.y)>=.18&&clearWater(a,P));
    const bite=distance===travel&&!a.bit&&contact&&!(P.inv>0)&&chargeBite(a,P,dx,dy,distance);
    a.x+=dx*distance;a.y+=dy*distance;
    if(bite){a.bit=true;a.splash=.8;onHit?.(a,22,"shark");}
   }else if(a.tell>0){
    a.tell=Math.max(0,a.tell-dt);
    if(a.tell===0){a.charge=SHARK_CHARGE;a.cool=4.5;a.bit=false;}
   }else if(active&&d<115&&a.cool===0){a.dir=aim;a.tell=SHARK_TELL;onWarn?.(a);}
   else if(active||!a.offshore||!feedOffshore(a,P,dt,elapsed,onScavenge)){
    move(a,turn(a.dir,active?aim:wander,dt*3.5),active&&d>75?217:active?85:65,dt);
   }
  }else{
   const phase=((a.clock+a.id*2)%23+23)%23;
   const landing=phase>=WHALE_LAND&&phase-dt<WHALE_LAND;
   a.breach=phase>WHALE_RISE&&phase<WHALE_LAND?Math.sin((phase-WHALE_RISE)/(WHALE_LAND-WHALE_RISE)*Math.PI):0;
   a.breachTell=phase>=WHALE_WINDUP&&phase<WHALE_LAND;
   a.spout=phase>4&&phase<5.4?Math.sin((phase-4)/1.4*Math.PI):0;
   a.dive=phase>7&&phase<15?Math.sin((phase-7)/8*Math.PI):0;
   // Hold the warned point until impact, so swimming out of the ring works.
   if(landing){
    a.impactX=a.x;a.impactY=a.y;a.splash=1.05;
    if(wet()&&d<whaleRadius(P)&&a.cool===0&&!(P.inv>0)&&clearWater(a,P)){a.cool=9;onHit?.(a,12,"whale");}
   }else if(!a.breachTell){
    const heading=Math.atan2(a.homeY+Math.sin(a.clock*.13)*95-a.y,a.homeX+Math.cos(a.clock*.085)*390-a.x);
    move(a,turn(a.dir,heading,dt*.75),38,dt);
   }
  }
 }
 tickSchools(c,P,dt);
}
function origin(a){return a.kind==="worm"&&(a.tell>0||a.splash>0)?{x:a.tx,y:a.ty}:a;}
function each(visible,visit){for(const a of actors){if(a.hp<=0)continue;const o=origin(a);if(visible(o.x,o.y,a.r*2+200))visit(a);}}
function shoreGeometry(a,orb,tri){
 const o=origin(a),c=Math.cos(a.dir),s=Math.sin(a.dir),pulse=a.splash;
 const pt=(x,y,z)=>[o.x+x*c-y*s,o.y+x*s+y*c,z+2];
 const e=(x,y,z,rx,ry,rz,col)=>orb(...pt(x,y,z),rx,ry,rz,col,a.dir);
 if(a.kind==="worm"){
  if(pulse<=0){
   if(a.signal>.06&&a.tell<=0){
    for(let i=0;i<5;i++){const x=-i*21;e(x,Math.sin(i*.9+a.clock*9)*11,2,28-i*3,18-i*1.9,3.5,"#a58454");}
   }
   return;
  }
  if(a.fractured){
   // The head falls low and splits. The first burst and final sink are brief.
   const age=WORM_EXPOSED-pulse,rise=clamp(age/.24,0,1),settle=clamp((age-.28)/.49,0,1),sink=clamp(pulse/.43,0,1);
   const top=(198-138*settle)*rise*sink;
   for(let i=0;i<8;i++){const t=i/7,r=62-t*15;e(t*41,Math.sin(i*.86+a.clock*3.2)*t*11,t*top,r,r*.76,13+i*.9,i%2?"#8e4631":"#b8794d");}
   e(41,0,top+10,41,36,8,"#342238");
   for(const side of [-1,1]){
    e(45,side*20,top+16,34,12,7,"#c48457");
    for(let i=0;i<4;i++)tri(pt(25+i*13,side*25,top+15),pt(26+i*13,side*13,top+27),pt(33+i*13,side*24,top+15),"#ffdea2");
   }
   if(sink>.35){
    e(41,0,top+17,19,8,4,"#ffd17c");
    e(38,0,top+21,10,4,3,"#fff0b1");
   }
   return;
  }
  const height=Math.sin(Math.PI*clamp(pulse/1.65,0,1))**.46*198;
  for(let i=0;i<8;i++){const t=i/7,r=63-t*16;e(t*t*52,Math.sin(i*.77+a.clock*7)*t*15,t*height,r,r*.8,17+i*.9,i%2?"#944d33":"#c8814c");}
  e(52,0,height+10,46,39,12,"#1c1118");
  for(let i=0;i<13;i++){
   const angle=i*T/13,q=angle+.14;
   tri(pt(52+Math.cos(angle)*43,Math.sin(angle)*37,height+15),pt(52+Math.cos(q)*43,Math.sin(q)*37,height+15),pt(52+Math.cos(angle)*24,Math.sin(angle)*20,height+31),"#f4ddaa");
  }
 }else if(a.kind==="crab"){
  e(0,0,19,48,52,22,"#ac4f32");
  for(const side of [-1,1]){
   for(let i=0;i<4;i++){const x=22-i*17;tri(pt(x,side*28,18),pt(x-12,side*72,2),pt(x-4,side*32,6),"#6f3326");}
   const dx=a.tell>0?18:a.splash>1.23?31:0;
   const lift=a.tell>0?12+13*(1-a.tell/abilities.crab.warning):0;
   e(50+dx,side*42,17+lift,27,16,11,"#e2704a");e(69+dx,side*43,18+lift,16,5,6,"#f69b65");
   if(crabOpening(a))e(-36,side*11,22,8,5,4,"#ffe19a");
   e(33,side*18,34,4,4,5,"#ffe2b0");
  }
 }else{
  for(let i=0;i<7;i++)e(41-i*18,Math.sin(i*.9+a.clock*7)*10,6,18,13-i,10-i*.7,i%2?"#416f72":"#98b98a");
  e(48,0,10,20,11,10,"#46675f");e(58,6,15,3,3,3,"#d8fbff");e(58,-6,15,3,3,3,"#d8fbff");
 }
}
function geometry(a,orb,tri){
 if(a.kind==="jelly"){jellyGeometry(a,orb);return;}
 if(a.kind==="octopus"){octopusGeometry(a,orb);return;}
 if(abilities[a.kind]){shoreGeometry(a,orb,tri);return;}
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
  if(a.kind==="jelly"||a.kind==="octopus"||abilities[a.kind]){
   ctx.save();
   geometry(a,(x,y,z,rx,ry,rz,col,dir)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y-z*.38,rx,ry,dir,0,T);ctx.fill();},
    (p,q,r,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(p[0],p[1]-p[2]*.38);ctx.lineTo(q[0],q[1]-q[2]*.38);ctx.lineTo(r[0],r[1]-r[2]*.38);ctx.closePath();ctx.fill();});
   ctx.restore();return;
  }
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.dir);ctx.globalAlpha=1-(a.dive||0)*.8;
  const whale=a.kind==="whale",L=whale?145:68,W=whale?32:14;
  ctx.fillStyle=whale?"#536f7e":"#496875";ctx.beginPath();ctx.ellipse(0,0,L*.75,W,0,0,T);ctx.fill();
  ctx.fillStyle="#b0c5c5";ctx.beginPath();ctx.ellipse(L*.32,0,L*.27,W*.68,0,0,T);ctx.fill();
  ctx.fillStyle="#344e5b";ctx.beginPath();ctx.moveTo(-L*.15,-W*.6);ctx.lineTo(-L*.45,0);ctx.lineTo(-L*.15,W*.6);ctx.closePath();ctx.fill();
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-L*.66,0);ctx.lineTo(-L,side*W*1.45);ctx.lineTo(-L*.96,0);ctx.closePath();ctx.fill();}
  ctx.restore();
 });
}
function paddleWakeEffects(ctx,project,vw,vh){
 if(!wakeNear||!owner||owner.hp<=0)return;
 const center=project(owner.x,owner.y,4);
 if(center.x<-85||center.x>vw+85||center.y<-85||center.y>vh+85)return;
 ctx.save();ctx.strokeStyle="#ffd6a4";ctx.lineWidth=1.5;
 for(let ring=0;ring<2;ring++){
  const phase=(last*1.33+ring*.5)%1;
  ctx.globalAlpha=(1-phase)*.83*Math.min(1,wake/.3);
  const r=19+phase*64;
  ctx.beginPath();for(let i=0;i<=20;i++){
   const t=i*T/20,p=project(owner.x+Math.cos(t)*r,owner.y+Math.sin(t)*r,4);
   if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);
  }ctx.stroke();
 }
 ctx.restore();
}
function whaleBreachEffects(ctx,a,project){
 if(!(a.breachTell||a.splash>0)||!owner||Math.hypot(a.x-owner.x,a.y-owner.y)>400||
    root.WildCoast.depth(owner.x,owner.y)<.2)return;
 const impact=a.splash>0,r=whaleRadius(owner),x=impact?a.impactX:a.x,y=impact?a.impactY:a.y;
 ctx.save();ctx.lineWidth=impact?3.6:2.8;ctx.strokeStyle=impact?"#e8fbff":"#ffc880";
 if(!impact)ctx.setLineDash([7,6]);
 for(const radius of impact?[r*(.37+.5*(1-a.splash/1.05)),r*(.62+.4*(1-a.splash/1.05))]:[r]){
  ctx.globalAlpha=impact?Math.min(.92,a.splash*1.4):.92;
  ctx.beginPath();
  for(let i=0;i<=32;i++){
   const t=i*T/32,p=project(x+Math.cos(t)*radius,y+Math.sin(t)*radius,4);
   if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);
  }
  ctx.stroke();
 }
 ctx.restore();
}
// Readable water depth from the beach: short shoreline foam bands, not a
// path, a guaranteed safe zone, or an extra HUD prompt. The depth and pier
// clipping come from the live coast so the bands follow each era's shoreline.
const FOAM_BANDS=[[.05,"#e7faf3",2,.58],[.28,"#9ddad9",1.3,.34]];
let foamMesh=null;
// Cache only immutable terrain checks. The camera, fades, and live attack
// warnings are evaluated every draw, including on a stationary player.
function foamSegments(c,base,r){
 const era=c.stage();
 if(foamMesh?.c===c&&foamMesh.era===era&&foamMesh.base===base&&foamMesh.r===r)return foamMesh.bands;
 const bands=FOAM_BANDS.map(([depth])=>{
  let previous=null;
  const segments=[];
  for(let i=-9;i<=9;i++){
   const x=base+i*30,y=c.shore(x)+235*depth;
   if(x<r+20||x>c.WIDTH-r-20||Math.abs(c.depth(x,y)-depth)>.005||
      c.blocked(x,y,r+7)||c.piers.some(p=>x>p.x-r&&x<p.x+p.w+r&&y>p.y-r&&y<p.y+p.h+r)){
    previous=null;continue;
   }
   const point={x,y};
   if(previous){
    const mx=(previous.x+x)/2,my=(previous.y+y)/2;
    if(c.depth(mx,my)>.015&&!c.blocked(mx,my,r+7))segments.push({a:previous,b:point});
   }
   previous=point;
  }
  return segments;
 });
 foamMesh={c,base,r,era,bands};
 return bands;
}
function shoreEntryFoam(ctx,project,P,weather,vw,vh){
 const c=root.WildCoast;
 if(!c||!P||(P.type!=="cat"&&P.type!=="dog")||P.hp<=0||P.flying||P._ufoAbducting||P._ufoAbducted||root.WildTornado?.captured(P)||(P.jumpHeight||0)>=18||stormReturn(weather))return;
 const edge=P.y-c.shore(P.x);
 if(edge< -170||edge>48||c.area(P.x,P.y)==="port")return;
 const fade=clamp((edge+170)/75,0,1)*clamp((48-edge)/24,0,1);
 if(fade<=0)return;
 const r=clamp(P.r||16,12,76),threats=owner===P?returnThreats(P,r):[];
 const bands=foamSegments(c,Math.floor(P.x/30)*30,r);
 const visible=p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=12&&p.x<=vw-12&&p.y>=12&&p.y<=vh-12;
 ctx.save();ctx.lineCap="round";
 for(let i=0;i<FOAM_BANDS.length;i++){
  const [,color,width,alpha]=FOAM_BANDS[i];
  ctx.strokeStyle=color;ctx.globalAlpha=alpha*fade;ctx.lineWidth=width;
  ctx.beginPath();
  let lastPoint=null,lastScreen=null;
  for(const {a,b} of bands[i]){
   if(Math.abs(a.x-P.x)>265||Math.abs(b.x-P.x)>265||!clearsReturnThreats(a,b,threats))continue;
   const sa=lastPoint===a?lastScreen:project(a.x,a.y,2),sb=project(b.x,b.y,2);
   lastPoint=b;lastScreen=sb;
   if(visible(sa)&&visible(sb)){ctx.moveTo(sa.x,sa.y);ctx.lineTo(sb.x,sb.y);}
  }
  ctx.stroke();
 }
 ctx.restore();
}
// Surface fish follow a shoreward current; no force is applied to the player.
const driftMouth=Object.freeze({30:3500,31:9330}),DRIFT_DEPTH=24;
function driftGoal(f,c){
 if(f?.sharkScrap!==30&&f?.sharkScrap!==31)return null;
 const x=driftMouth[f.sharkScrap];
 if(!c||!Number.isFinite(f.x)||!Number.isFinite(f.y)||Math.abs(f.x-x)>590||f.y>c.END||f.y<c.START)return null;
 return {x,y:c.shore(x)+DRIFT_DEPTH};
}
function tickScrap(f,dt,P,onBank){
 if(!(dt>0&&f?.ttl>0&&f.amount>0)||f.driftBank===true||root.WildCatastrophe?.state?.()?.kind==="tsunami")return;
 const c=root.WildCoast,target=driftGoal(f,c);
 if(!target||c.depth(f.x,f.y)<.07)return;
 const dx=target.x-f.x,dy=target.y-f.y,distance=Math.hypot(dx,dy);
 const speed=96+(Math.sin(f.ttl*.78)*11);
 const fraction=distance<.01?1:Math.min(1,speed*Math.min(dt,.06)/distance);
 const x=f.x+dx*fraction,y=f.y+dy*fraction;
 if(c.depth(x,y)<.083||c.blocked(x,y,16))return;
 f.x=x;f.y=y;
 if(fraction===1){
  f.driftBank=true;
  if(P&&Math.hypot(P.x-x,P.y-y)<360)onBank?.(f);
 }
}
function drawScrapCurrent(ctx,f,{project,vw,vh},anchor){
 const c=root.WildCoast,target=driftGoal(f,c);
 if(!target)return;
 const angle=Math.atan2(target.y-f.y,target.x-f.x),d=Math.hypot(target.x-f.x,target.y-f.y);
 const on=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>-14&&p.x<vw+14&&p.y>-14&&p.y<vh+14;
 ctx.save();ctx.lineWidth=1.5;ctx.strokeStyle="#ffeda3";ctx.fillStyle="#ffeda3";ctx.lineCap="round";
 if(f.driftBank){
  const a=Math.max(0,Math.min(1,f.ttl/2));
  ctx.globalAlpha=.72*a;
  ctx.beginPath();ctx.moveTo(anchor.x-7,anchor.y-8);ctx.lineTo(anchor.x,anchor.y-3);ctx.lineTo(anchor.x+7,anchor.y-8);ctx.stroke();
 }else{
  const ux=Math.cos(angle),uy=Math.sin(angle),pulse=((last*34)%40+40)%40;
  for(let i=0;i<3;i++){
   const forward=pulse+15+i*40;
   if(d<forward+10)continue;
   const x=f.x+ux*forward,y=f.y+uy*forward;
   if(c.depth(x,y)<.084||c.blocked(x,y,15))continue;
   const a=project(x-ux*6+uy*7,y-uy*6-ux*7,4),b=project(x+ux*6,y+uy*6,4),z=project(x-ux*6-uy*7,y-uy*6+ux*7,4);
   if(!on(a)||!on(b)||!on(z))continue;
   ctx.globalAlpha=.58-.13*i;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(z.x,z.y);ctx.stroke();
  }
 }
 ctx.restore();
}
function effects(ctx,{project,vw,vh,scraps}){
 if(owner&&scraps&&owner.y>root.WildCoast?.START-10){
  for(const f of scraps){
   if(f.sharkScrap==null||f.amount<=0||Math.hypot(f.x-owner.x,f.y-owner.y)>560)continue;
   const a=project(f.x,f.y,7);
   if(!Number.isFinite(a?.x)||!Number.isFinite(a?.y)||a.x<-30||a.x>vw+30||a.y<-30||a.y>vh+30)continue;
   const wave=((last*1.6+f.sharkScrap)%1+1)%1;
   ctx.save();ctx.globalAlpha=.82-wave*.5;ctx.strokeStyle="#f1eca2";ctx.lineWidth=2;
   ctx.beginPath();ctx.ellipse(a.x,a.y,7+wave*13,3+wave*6,0,0,T);ctx.stroke();
   ctx.fillStyle="#efffc3";ctx.fillRect(a.x-2,a.y-3,4,3);ctx.restore();
   drawScrapCurrent(ctx,f,{project,vw,vh},a);
  }
 }
 const {weather,elapsed}=root.WildSevereWeather?.frameWeather?.(owner)||{};
 shoreEntryFoam(ctx,project,owner,weather,vw,vh);
 buoyEffects(ctx,project,vw,vh);
 shoreReturnEffects(ctx,project,owner,weather,elapsed,vw,vh);
 wreckGuideEffects(ctx,project,owner,weather);
 paddleWakeEffects(ctx,project,vw,vh);
 schoolEffects(ctx,project,vw,vh);
 each((x,y,r)=>{const p=project(x,y,0);return p.x>-r&&p.x<vw+r&&p.y>-r&&p.y<vh+r},a=>{
  if(a.healthDisplay>0){
   const o=origin(a),bar=project(o.x,o.y,(a.kind==="worm"?(a.fractured&&a.splash>0?102:170):a.kind==="whale"?58:36));
   const w=a.kind==="whale"?55:42;
   ctx.save();ctx.fillStyle="#203638";ctx.fillRect(bar.x-w/2,bar.y-3,w,5);
   ctx.fillStyle=a.hitPulse>0?"#ffe7a4":"#ef9c78";ctx.fillRect(bar.x-w/2+1,bar.y-2,(w-2)*a.hp/life[a.kind],3);ctx.restore();
  }
  if(abilities[a.kind]){
   const b=abilities[a.kind];
   if(a.tell<=0&&a.splash<=0){
    if(a.kind==="worm"&&a.signal>.06){
     ctx.save();ctx.fillStyle="#edc68d";ctx.globalAlpha=Math.min(.9,a.signal+.21);
     for(let i=0;i<11;i++){
      const d=(i+1)*9,t=a.dir+Math.PI,side=Math.sin(a.clock*10+i*1.7)*14;
      const p=project(a.x+Math.cos(t)*d-Math.sin(t)*side,a.y+Math.sin(t)*d+Math.cos(t)*side,4+(i%3)*3);
      ctx.fillRect(p.x,p.y,2+i%3,2+i%3);
     }
     ctx.restore();
    }
    return;
   }
   if(a.kind==="worm"&&a.fractured&&a.splash>0){
    const age=WORM_EXPOSED-a.splash;
    ctx.save();ctx.globalAlpha=Math.min(1,a.splash/.4);ctx.lineWidth=2.6;
    ctx.strokeStyle="#ffd88f";
    ctx.beginPath();
    for(let i=0;i<=14;i++){const theta=a.dir+Math.PI*(.15+1.7*i/14),p=project(a.tx+Math.cos(theta)*63,a.ty+Math.sin(theta)*63,6);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);}
    ctx.stroke();
    if(age<.46)for(let j=0;j<13;j++){
     const t=j*T/13,p=project(a.tx+Math.cos(t)*(40+age*116),a.ty+Math.sin(t)*(40+age*116),2+(1-age/.46)*(10+j%4*4));
     ctx.fillStyle=j%3?"#b38152":"#ffdc94";ctx.fillRect(p.x,p.y,3+j%3,2+j%2);
    }
    ctx.restore();return;
   }
   if(crabOpening(a)){
    ctx.save();ctx.strokeStyle="#ffde90";ctx.lineWidth=2.8;
    ctx.globalAlpha=Math.min(1,a.splash*3);
    // Match the rear damage arc, not the old attack ring.
    ctx.beginPath();
    const angle=Math.acos(.48);
    for(let i=0;i<=14;i++){
     const t=a.dir+Math.PI+angle*(i/7-1),p=project(a.x+Math.cos(t)*57,a.y+Math.sin(t)*57,4);
     if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);
    }
    ctx.stroke();ctx.restore();return;
   }
   ctx.save();ctx.lineWidth=a.kind==="worm"?3.5:2.5;
   ctx.strokeStyle=colors[a.kind];
   if(a.tell>0)ctx.setLineDash([9,6]);
   const radius=b.radius*(a.tell>0?1:.9);
   ctx.beginPath();for(let i=0;i<=28;i++){const t=i/28*T,p=project(a.tx+Math.cos(t)*radius,a.ty+Math.sin(t)*radius,4);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);}ctx.stroke();ctx.setLineDash([]);
   for(let i=0;i<14;i++){
    const t=i*T/14+a.clock*.88,r=b.radius*(.2+(i%4)*.17);
    const z=a.splash>0?12+Math.sin(a.clock*9+i)**2*(a.kind==="worm"?87:24):4+Math.sin(a.clock*14+i)**2*9;
    const p=project(a.tx+Math.cos(t)*r,a.ty+Math.sin(t)*r,z);
    ctx.fillStyle=i%2?colors[a.kind]:"#ffdda1";ctx.fillRect(p.x,p.y,3+i%3,3+i%3);
    if(a.kind==="eel"&&a.splash>0){const q=project(a.tx+Math.cos(t+.20)*r*1.3,a.ty+Math.sin(t+.20)*r*1.3,8);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
   }
   ctx.restore();return;
  }
  if(a.kind==="jelly"){
   const intensity=a.tell>0?1-a.tell/jellyWindup:a.splash>0?1:0;
   if(a.tell>0||a.splash>0){
    ctx.save();ctx.lineWidth=a.splash>0?4:2.5;ctx.strokeStyle=a.splash>0?"#f4bbff":"#d79af0";
    ctx.globalAlpha=a.splash>0?.35+a.splash*.8:.65+intensity*.30;
    if(a.tell>0)ctx.setLineDash([4,5]);
    ctx.beginPath();
    for(let i=0;i<=32;i++){const q=i*T/32,p=project(a.x+Math.cos(q)*jellyRange,a.y+Math.sin(q)*jellyRange,4);
     if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);}
    ctx.stroke();ctx.restore();
   }
   return;
  }
  if(a.kind==="octopus"){octopusEffects(ctx,a,project);return;}
  if(a.kind==="whale")whaleBreachEffects(ctx,a,project);
  const p=project(a.x,a.y,3),q=project(a.x-Math.cos(a.dir)*a.r*.7,a.y-Math.sin(a.dir)*a.r*.7,3);
  ctx.save();ctx.strokeStyle="rgba(205,239,237,.6)";ctx.lineWidth=1.8;
  const r=a.kind==="whale"?28:11;ctx.beginPath();ctx.ellipse(q.x,q.y,r*1.6,r*.55,0,0,T);ctx.stroke();
  if(a.tell>0||a.splash>0||a.breach>.3){ctx.strokeStyle=a.tell>0?"#f3bb82":"#d6f7ed";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(p.x,p.y,r*2.4,r,0,0,T);ctx.stroke();}
  if(a.kind==="shark"&&(a.hunting||a.charge>0||a.feedTell>0)){
   for(const side of [-1,1]){
    const u=Math.cos(a.dir),v=Math.sin(a.dir);
    const start=project(a.x-u*24-v*side*8,a.y-v*24+u*side*8,4);
    const end=project(a.x-u*(a.charge>0?130:85)-v*side*32,a.y-v*(a.charge>0?130:85)+u*side*32,4);
    ctx.strokeStyle=a.charge>0?"rgba(255,166,125,.93)":a.feedTell>0?"rgba(175,239,231,.87)":"rgba(253,228,178,.70)";
    ctx.lineWidth=a.charge>0?3:1.8;ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();
   }
  }
  if(a.feedSplash>0){
   const o=project(a.feedX,a.feedY,5),spread=1.1-a.feedSplash;
   ctx.globalAlpha=Math.min(.85,a.feedSplash);ctx.strokeStyle="#d1f3ed";ctx.lineWidth=2.5;
   for(const f of [1,.72]){
    const r=(19+spread*48)*f;
    ctx.beginPath();ctx.ellipse(o.x,o.y,r,r*.43,0,0,T);ctx.stroke();
   }
   ctx.globalAlpha=1;
  }
  if(a.kind==="shark"&&a.tell>0)sharkCorridor(ctx,a,project);
  if(a.spout>0){const top=project(a.x,a.y,30+a.spout*115);ctx.strokeStyle="rgba(218,249,245,.78)";ctx.lineWidth=3;for(let i=-3;i<=3;i++){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(top.x+i*9,top.y-8,top.x+i*17,top.y+Math.abs(i)*7);ctx.stroke();}}
  ctx.restore();
 });
}
function drawMap(ctx,X,Y,P){
 if(!P)return;
 const {weather,elapsed}=root.WildSevereWeather?.frameWeather?.(P)||{};
 buoyMap(ctx,X,Y,P);
 shoreReturnMap(ctx,X,Y,P,weather,elapsed);
 wreckGuideMap(ctx,X,Y,P,weather);
 ctx.save();
 for(const a of actors){
  if(a.hp<=0||(a.kind==="worm"||a.kind==="octopus")&&a.tell<=0&&a.splash<=0)continue;
  const o=origin(a);if(Math.hypot(o.x-P.x,o.y-P.y)>850)continue;
  const x=X(o.x),y=Y(o.y);
  if(a.kind==="shark"&&(a.hunting||a.tell>0||a.charge>0)){
   const tx=X(o.x+Math.cos(a.dir)*60)-x,ty=Y(o.y+Math.sin(a.dir)*60)-y;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(ty,tx));
   ctx.fillStyle=a.tell>0||a.charge>0?"#ff805d":"#ffc48b";ctx.strokeStyle="#502d2c";ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-4,4);ctx.lineTo(-2,0);ctx.lineTo(-4,-4);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }else{ctx.fillStyle=colors[a.kind];ctx.beginPath();ctx.arc(x,y,a.kind==="worm"?5:a.kind==="whale"?4:3,0,T);ctx.fill();}
 }
 ctx.restore();
}
root.WildMarine=Object.freeze({tick,tickScrap,reset,safe,activeAttackCrosses:(P,to)=>!!P&&!!to&&!clearsReturnThreats(P,to,returnThreats(P,P.r||16)),each,geometry,draw2D,effects,drawMap,strikePlayerTarget,offshoreBuoys,shoreReturn,wreckApproach,state:()=>actors.map(a=>({...a})),schoolState:()=>schools.map(a=>({...a}))});
})(typeof window!=="undefined"?window:globalThis);
