/* WILD RECLAIM V1.0 — UFO encounter. Independent of save schema. */
(function(){
"use strict";
const key="wild-reclaim-ufo-events-v1";
let event=null, cooldown=0, history=[], traces=[], alienSites=[], encounterClock=0;
const MAX_HISTORY=80;
const eraYear=y=>window.WildWorldClock?.eventYear?.(y)??y*3;
const fleetChance=era=>era>=260?.82:era>=180?.56:era>=100?.30:0;
const fleetEscorts=era=>era>=260?4:era>=180?3:era>=100?2:0;
const fleetPace=era=>era>=260?2.5:era>=180?2:era>=100?1.5:1;
function playerLockTime(event){
 const active=event.playerBeamCount||0;
 return active>=5?1:active>=3?2:3;
}
const wingmenForEra=era=>Array.from({length:fleetEscorts(era)},(_,i)=>{
 const n=fleetEscorts(era),angle=i*Math.PI*2/n+Math.PI/4;
 return {dx:Math.round(Math.cos(angle)*155),dy:Math.round(Math.sin(angle)*137),victim:null,beam:0,playerBeam:0,cooldown:0};
});
// Multiple craft actually cooperate when near the same animal.
// Each extra beam is line-of-sight gated; concealment is handled by scan AI.
function tractorStrength(e,actor,world){
 if(!e||!actor||!Array.isArray(e.wingmen))return 1;
 let assistants=0;
 for(const wing of e.wingmen){
  const craft=escortPosition(e,wing);
  if((Number(wing.disabled)||0)<=0&&distance(actor,craft)<=195&&distance(e,craft)<=245&&!safeBlocked(world,actor,craft))assistants++;
 }
 return Math.min(2.05,1+assistants*.34);
}
const safeBlocked=(world,a,b)=>typeof world.lineBlocked==="function"&&world.lineBlocked(a,b);
// Shared per-frame wildlife index: avoid repeated full-array scans and wall raycasts
// for each escort while retaining exact final range and LOS checks.
const UFO_CELL=240;
function wildlifeIndex(mobs){
 const cells=new Map();
 for(const mob of mobs){
  if(!abductable(mob)||!Number.isFinite(mob.x)||!Number.isFinite(mob.y))continue;
  const x=Math.floor(mob.x/UFO_CELL),y=Math.floor(mob.y/UFO_CELL),key=x+","+y;
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(mob);
 }
 return function near(spot,radius){
  const list=[],minX=Math.floor((spot.x-radius)/UFO_CELL),maxX=Math.floor((spot.x+radius)/UFO_CELL);
  const minY=Math.floor((spot.y-radius)/UFO_CELL),maxY=Math.floor((spot.y+radius)/UFO_CELL);
  const r2=radius*radius;
  for(let x=minX;x<=maxX;x++)for(let y=minY;y<=maxY;y++){
   const cell=cells.get(x+","+y);if(!cell)continue;
   for(const m of cell){const dx=m.x-spot.x,dy=m.y-spot.y;if(dx*dx+dy*dy<r2&&abductable(m))list.push(m);}
  }
  return list;
 };
}
function closestVisible(near,spot,radius,world,preferred=null){
 const candidates=near(spot,radius);
 let best=null,bestSq=radius*radius;
 // Retain an existing beam lock when it remains competitive, preventing
 // jitter and repeatedly resetting the capture timer in a moving herd.
 if(preferred){
  const m=candidates.find(a=>(a.id??a.uid??a)===preferred);
  if(m&&!safeBlocked(world,m,spot)){best=m;const dx=m.x-spot.x,dy=m.y-spot.y;bestSq=(dx*dx+dy*dy)*.81;}
 }
 for(const m of candidates){
  if(m===best)continue;
  const dx=m.x-spot.x,dy=m.y-spot.y,sq=dx*dx+dy*dy;
  if(sq<bestSq&&!safeBlocked(world,m,spot)){best=m;bestSq=sq;}
 }
 return best;
}
const escortPosition=(e,wing)=>({x:Number.isFinite(wing.x)?wing.x:e.x+(Number(wing.dx)||0),y:Number.isFinite(wing.y)?wing.y:e.y+(Number(wing.dy)||0)});
// Physical escort positions migrate lazily from older formation saves.
function moveEscorts(e,world,near,dt){
 if(!Array.isArray(e.wingmen))return;
 const width=Math.max(600,Number(world.WORLD?.w)||8400),height=Math.max(600,Number(world.WORLD?.h)||6000);
 for(const wing of e.wingmen){
  const pos=escortPosition(e,wing);wing.x=pos.x;wing.y=pos.y;
  const player=world.P;
  // Physical counterplay: a timed, facing attack disables one escort and
  // interrupts its beam. This never harms a saved or owned animal.
  wing.disabled=Math.max(0,(Number(wing.disabled)||0)-dt);
  wing.counterCooldown=Math.max(0,(Number(wing.counterCooldown)||0)-dt);
  wing.counterFlash=Math.max(0,(Number(wing.counterFlash)||0)-dt);
  const strike=player&&player.hp>0&&!player._ufoAbducting&&
    ((Number(player.swing)||0)>.015||(Number(player.attackAction)||0)>.12||
     (Number(player.specialVisual)||0)>.10);
  if(strike&&wing.disabled<=0&&wing.counterCooldown<=0){
   const dx=wing.x-player.x,dy=wing.y-player.y,d=Math.hypot(dx,dy)||1;
   const ultimate=(Number(player.specialVisual)||0)>.10;
   const range=ultimate?145:Math.max(58,(Number(player.r)||20)*3.2);
   const facing=(dx*Math.cos(Number(player.dir)||0)+dy*Math.sin(Number(player.dir)||0))/d;
   if(d<range&&facing>(ultimate?.1:.45)&&!safeBlocked(world,player,wing)){
    wing.disabled=ultimate?6:3.2;wing.counterCooldown=ultimate?8:4.5;
    wing.beam=0;wing.playerBeam=0;wing.victim=null;wing.pursuitId=null;
    wing.acquireDelay=wing.disabled;
    // A timed special disrupts nearby escorts too, only with clear sight lines.
    let chain=0;
    if(ultimate)for(const other of e.wingmen){
     if(other===wing||(Number(other.disabled)||0)>0)continue;
     const nearby=escortPosition(e,other);
     if(distance(wing,nearby)>185||safeBlocked(world,wing,nearby)||safeBlocked(world,player,nearby))continue;
     other.disabled=3.4;other.counterCooldown=5.2;
     other.beam=0;other.playerBeam=0;other.victim=null;other.pursuitId=null;
     other.acquireDelay=other.disabled;chain++;
    }
    wing.counterFlash=1.1;
    world.notify?.(ultimate?(chain?"固有技でUFO編隊"+(chain+1)+"機を停止！":"固有技でUFO子機を長時間停止！"):"UFO子機を撃退！ 今のうちに逃げろ");
    world.onEvent?.("ufo-escort-counterattack",{year:Math.floor((Number(world.elapsed)||0)/120),
     x:wing.x,y:wing.y,ultimate,duration:wing.disabled});
   }
  }
  if(wing.disabled>0){wing.beam=0;wing.playerBeam=0;wing.victim=null;continue;}
  const era=eraYear((Number(world.elapsed)||0)/120);
  const canHuntPlayer=era>=100&&player&&player.hp>0&&!player._ufoAbducting&&!player.hidden&&
    !world.isPlayerConcealed?.()&&distance(player,pos)<(era>=180?1200:610)&&!safeBlocked(world,player,pos);
  // Budget expensive wide-area LOS acquisition across frames. An existing
  // pursuit is revalidated every frame (including cover and death), so hiding
  // remains immediate while 3 escorts no longer raycast the entire herd at 60 FPS.
  const nearby=near(pos,720);
  let prey=wing.pursuitId==null?null:nearby.find(m=>(m.id??m.uid)===wing.pursuitId);
  if(prey&&safeBlocked(world,prey,pos))prey=null;
  wing.acquireDelay=Math.max(0,(Number(wing.acquireDelay)||0)-dt);
  if(wing.acquireDelay<=0||!prey){
   // Stagger escorts to avoid synchronized expensive scan frames.
   wing.acquireDelay=.18+(Math.abs(Number(wing.dx)||0)%5)*.014;
   const candidate=closestVisible(near,pos,720,world,wing.pursuitId);
   prey=candidate||null;
  }
  const nearest=prey?distance(prey,pos):720;
  wing.pursuitId=prey?(prey.id??prey.uid??null):null; // Never persist a live mob object in UFO saves.
  const target=canHuntPlayer&&(era>=180||!prey||distance(player,pos)<nearest*.85)?player:
    prey||{x:e.x+(Number(wing.dx)||0),y:e.y+(Number(wing.dy)||0)};
  const dx=target.x-wing.x,dy=target.y-wing.y,d=Math.hypot(dx,dy),hover=prey?45:12;
  if(d>hover){const step=Math.min(d-hover,Math.max(0,dt)*580);wing.x+=dx/d*step;wing.y+=dy/d*step;}
  wing.x=Math.max(45,Math.min(width-45,wing.x));wing.y=Math.max(45,Math.min(height-45,wing.y));
 }
}
const beamRange=138, playerBeamRange=112;
const UFO_PURSUE_SPEED=930, UFO_PATROL_SPEED=760, UFO_DETECTION_RANGE=1250, UFO_NPC_LOCK_TIME=.82;
const abductable=m=>m&&m.hp>0&&!m.companion&&!m.strongBoss&&!m.releasedIndividualId&&!m._ufoAbducted;
const stateKey="wild-reclaim-ufo-state-v2";
try{const saved=JSON.parse(localStorage.getItem(stateKey)||"null");if(saved&&typeof saved==="object"){cooldown=Math.max(0,(Number(saved.cooldown)||0)/(saved.paceVersion===3?1:3));traces=Array.isArray(saved.traces)?saved.traces.slice(-12):[];alienSites=Array.isArray(saved.alienSites)?saved.alienSites.slice(-4):[];if(saved.event&&["approach","scan","depart","warp-out","warp-in"].includes(saved.event.stage))event=saved.event}}catch(_){}
let persistTimer=0;
function persist(){try{localStorage.setItem(stateKey,JSON.stringify({paceVersion:3,event,cooldown,traces:traces.slice(-12),alienSites:alienSites.slice(-4)}))}catch(_){}}
function trace(kind,year,x,y){traces.push({kind,year,x,y,age:0});traces=traces.slice(-12);persist()}
try{const v=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(v))history=v.slice(-MAX_HISTORY)}catch(_){}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function record(kind,year,x,y){history.push({kind,year,x:Math.round(x),y:Math.round(y)});history=history.slice(-MAX_HISTORY);try{localStorage.setItem(key,JSON.stringify(history))}catch(_){}}
// Snapshot of the ACTUAL abducting formation; kept after the flying-away event
// is disposed, until the recorded death image has been composed.
let lastPlayerCapture=null;
// Bone flights live only for the current player and encounter. Hull damage is saved with the craft.
const boneFlights=[],boneBursts=[];
const BONE_RANGE=380,BONE_BURST_LIFE=.52;
function addBoneBurst(x,y,z,destroyed,ground=false){
 boneBursts.push({x,y,z,age:0,destroyed,ground});
 if(boneBursts.length>12)boneBursts.shift();
}
const BONE_GROUND_SPEED=940,BONE_GROUND_LIFETIME=1.1;
function boneEnemyValid(m,actor){
 return !!m&&m!==actor&&m.hp>0&&!m.companion&&!m._ufoAbducted&&!m._ufoAbducting&&Number.isFinite(m.x)&&Number.isFinite(m.y);
}
function nearestBoneEnemy(origin,mobs,actor,range=BONE_RANGE){
 let best=null,nearest=range+.001;
 for(const m of mobs||[]){
  if(!boneEnemyValid(m,actor))continue;
  const gap=distance(origin,m);
  if(gap<nearest){nearest=gap;best=m;}
 }
 return best;
}
function throwBone(actor,blocked,mobs=[]){
 if(boneFlights.length>=8)return false;
 const e=event;let target=null,pos=null,bestThreat=-1,nearest=381;
 if(e?.stage==="scan"){
  for(const craft of [e,...(e.wingmen||[])]){
   const spot=craft===e?e:escortPosition(e,craft),gap=distance(actor,spot);
   if(gap>380||blocked?.(actor,spot))continue;
   const tracking=craft===e?e.beam>0:craft.trackingPlayer||craft.playerBeam>0;
   const threat=tracking?1:0;
   if(threat>bestThreat||threat===bestThreat&&gap<nearest){target=craft;pos=spot;nearest=gap;bestThreat=threat;}
  }
 }
 const enemy=target?null:nearestBoneEnemy(actor,mobs,actor);
 if(enemy){pos=enemy;nearest=distance(actor,enemy);}
 const dir=pos&&nearest>1?Math.atan2(pos.y-actor.y,pos.x-actor.x):actor.dir||0;
 actor.dir=dir;
 boneFlights.push({owner:actor,event:e,target,enemy,x:actor.x,y:actor.y,z:Math.max(actor.groundZ||0,actor.jumpHeight||0)+(actor.r||16)*.8,
  endX:pos?.x??actor.x+Math.cos(dir)*195,endY:pos?.y??actor.y+Math.sin(dir)*195,age:0,
  time:target||enemy ? .14+Math.min(nearest,BONE_RANGE)/1050:.45,
  ground:!!enemy,flyX:actor.x,flyY:actor.y,prevX:actor.x,prevY:actor.y,flyProgress:0});
 return true;
}
function updateBones(dt,world){
 for(let i=boneBursts.length-1;i>=0;i--)if((boneBursts[i].age+=dt)>BONE_BURST_LIFE)boneBursts.splice(i,1);
 for(let i=boneFlights.length-1;i>=0;i--){
  const shot=boneFlights[i],e=event,craft=shot.target;
  if(shot.owner!==world.P){boneFlights.splice(i,1);continue;}
  const live=craft&&shot.event===e&&e?.stage==="scan"&&(craft===e||e.wingmen?.includes(craft));
  if(live){const spot=craft===e?e:escortPosition(e,craft);shot.endX=spot.x;shot.endY=spot.y;}
  shot.age+=dt;
  if(shot.ground){
   // A lob travels towards the live body, not the original aim point.
   // Ground throws arc above obstacles; only UFOs use the straight LOS gate.
   let enemy=shot.enemy;
   if(!boneEnemyValid(enemy,shot.owner)||!world.mobs.includes(enemy)){
    enemy=nearestBoneEnemy({x:shot.flyX,y:shot.flyY},world.mobs,shot.owner,220);
    shot.enemy=enemy;
   }
   if(!enemy||shot.age>BONE_GROUND_LIFETIME){boneFlights.splice(i,1);continue;}
   shot.endX=enemy.x;shot.endY=enemy.y;
   shot.prevX=shot.flyX;shot.prevY=shot.flyY;
   const dx=enemy.x-shot.flyX,dy=enemy.y-shot.flyY,gap=Math.hypot(dx,dy);
   const travel=Math.min(gap,BONE_GROUND_SPEED*Math.max(0,dt));
   if(gap>0){shot.flyX+=dx/gap*travel;shot.flyY+=dy/gap*travel;}
   shot.flyProgress=Math.min(1,shot.age/Math.max(.18,shot.time));
   if(gap-travel>Math.max(5,(enemy.r||16)*.45)||shot.age<.12)continue;
   boneFlights.splice(i,1);
   const point={x:enemy.x,y:enemy.y};
   if(world.onBoneEnemyHit?.(enemy,shot)>0){
    addBoneBurst(point.x,point.y,(enemy.groundZ||0)+(enemy.r||16)*.65,enemy.hp<=0,true);
    world.onBoneImpact?.(point,enemy.hp<=0,false);
   }
   continue;
  }
  if(shot.age<shot.time)continue;
  boneFlights.splice(i,1);
  const point={x:shot.endX,y:shot.endY};
  if(live&&!safeBlocked(world,shot,point)){
   hitCraft(e,craft,point,world,1);world.onBoneImpact?.(point,craft.hull===0,true);
  }
 }
}
function slashCraft(world,front){
 const e=event;if(e?.stage!=="scan")return null;
 let best=null,point=null,range=115;
 for(const craft of [e,...(e.wingmen||[])]){
  const spot=craft===e?e:escortPosition(e,craft),d=distance(world.P,spot);
  if(d<range&&front(spot)&&!safeBlocked(world,world.P,spot)){best=craft;point=spot;range=d}
 }
 if(best)hitCraft(e,best,point,world,Infinity);return point;
}
function hitCraft(e,craft,spot,world,damage){
  const mother=craft===e,maxHull=mother?(e.formation?6:4):3;
  craft.hull=Math.max(0,(craft.hull??maxHull)-damage);
  const destroyed=craft.hull===0;
  addBoneBurst(spot.x,spot.y,mother?110:85,destroyed);
  const name=mother?(e.formation?"母船":"単独UFO"):"子機";
  if(mother){
   e.beam=0;e.npcBeam=0;e.jammed=1.6;e.npcCooldown=1.6;
  }else{
   craft.disabled=Math.max(craft.disabled||0,1.6);craft.beam=0;craft.playerBeam=0;craft.trackingPlayer=false;
  }
  if(destroyed){
   if(mother){
    const lift=e.lifts?.[0];
    if(lift?.player){world.P._ufoAbducting=false;world.P.stun=0;}
    else if(!lift?.synthetic&&lift?.rescuedMob)world.mobs.push(lift.rescuedMob);
    event=null;cooldown=90;encounterClock=0;
   }else e.wingmen.splice(e.wingmen.indexOf(craft),1);
   record(name+"撃墜",Math.floor(world.elapsed/120),spot.x,spot.y);
  }
  world.notify?.(destroyed?name+"を撃墜！":name+"に命中！ 残り"+craft.hull+"発");
  persist();
}
function drawBone(ctx,x,y,angle){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.strokeStyle="#493e32";ctx.lineWidth=6;ctx.lineCap="round";
 ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(6,0);ctx.stroke();ctx.strokeStyle="#fff0c9";ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle="#fff0c9";ctx.beginPath();for(const end of [-6,6])for(const side of [-2,2]){ctx.moveTo(end+2.3,side);ctx.arc(end,side,2.3,0,Math.PI*2);}ctx.fill();ctx.restore();
}
function drawBones(ctx,project,world){
 const p=world.P;
 if(p?.heldBone){
  const x=p.x+Math.cos(p.dir)*p.r*.75,y=p.y+Math.sin(p.dir)*p.r*.75;
  const at=world.projectGroundLabel?.(x,y,Math.max(p.groundZ||0,p.jumpHeight||0)+p.r*.8)||project(x,y);
  drawBone(ctx,at.x,at.y,-.45);
 }
 for(const shot of boneFlights){
  if(shot.ground){
   const t=shot.flyProgress,enemy=shot.enemy;
   const targetZ=(enemy?.groundZ||0)+(enemy?.r||16)*.65;
   const height=shot.z+(targetZ-shot.z)*t+55*4*t*(1-t);
   const at=world.projectGroundLabel?.(shot.flyX,shot.flyY,height)||project(shot.flyX,shot.flyY);
   const tail=world.projectGroundLabel?.(shot.prevX,shot.prevY,height)||project(shot.prevX,shot.prevY);
   ctx.save();ctx.globalAlpha=.8;ctx.strokeStyle="#ffe7a1";ctx.lineWidth=5;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(at.x,at.y);ctx.stroke();ctx.restore();
   drawBone(ctx,at.x,at.y,shot.age*26);continue;
  }
  const t=Math.min(1,shot.age/shot.time),at=world.projectGroundLabel?.(shot.x,shot.y,shot.z)||project(shot.x,shot.y);
  const height=shot.target?(shot.target===shot.event?110:85):shot.enemy?(shot.enemy.groundZ||0)+(shot.enemy.r||16)*.65:0;
  const end=shot.enemy&&world.projectGroundLabel?world.projectGroundLabel(shot.endX,shot.endY,height):project(shot.endX,shot.endY);
  const endY=shot.enemy&&world.projectGroundLabel?end.y:end.y-height;
  const position=q=>({x:at.x+(end.x-at.x)*q,y:at.y+(endY-at.y)*q-42*4*q*(1-q)});
  const now=position(t),tail=position(Math.max(0,t-.16));
  ctx.save();ctx.globalAlpha=.65;ctx.strokeStyle="#ffe7a1";ctx.lineWidth=4;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(now.x,now.y);ctx.stroke();ctx.restore();
  drawBone(ctx,now.x,now.y,t*12);
 }
}
function drawBoneBursts(ctx,project,world){
 for(const burst of boneBursts){
  const t=Math.min(1,burst.age/BONE_BURST_LIFE),fade=1-t,ease=1-fade*fade;
  const at=burst.ground&&world.projectGroundLabel?world.projectGroundLabel(burst.x,burst.y,burst.z):project(burst.x,burst.y);
  if(!at||!Number.isFinite(at.x)||!Number.isFinite(at.y))continue;
  const radius=(burst.destroyed?105:72)*ease+8;
  ctx.save();ctx.translate(at.x,at.y-(burst.ground&&world.projectGroundLabel?0:burst.z));
  ctx.globalAlpha=fade*fade*.8;ctx.fillStyle="#fff5d1";
  ctx.beginPath();ctx.arc(0,0,18+radius*.24,0,Math.PI*2);ctx.fill();
  for(let j=0;j<2;j++){
   ctx.globalAlpha=fade*(j?.48:.85);ctx.lineWidth=(j?2:5)*fade+1;
   ctx.strokeStyle=j?"#ffae58":burst.ground?"#fff3c5":"#a8f4ff";
   ctx.beginPath();ctx.ellipse(0,0,radius*(j?.65:1),radius*(j?.48:.73),0,0,Math.PI*2);ctx.stroke();
  }
  const count=burst.destroyed?20:14;
  ctx.globalAlpha=fade;ctx.lineWidth=2.5;ctx.lineCap="round";ctx.strokeStyle=burst.ground?"#ffdb80":"#ffbd64";ctx.beginPath();
  for(let i=0;i<count;i++){
   const a=i*Math.PI*2/count+(i%3)*.11,d=radius*(.68+(i%4)*.19);
   ctx.moveTo(Math.cos(a)*d*.52,Math.sin(a)*d*.43);ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d*.83);
  }
  ctx.stroke();ctx.restore();
 }
}
function resetTransient(){boneFlights.length=boneBursts.length=0;event=null;lastPlayerCapture=null;cooldown=80/3;persist()}
// Debug forcing is immediate; normal era, spawn and cooldown rules remain intact.
function debugSummon(x,y){
 const e=summon(x,y,false);
 e.stage="scan";e.t=0;e.beam=0;e.npcCooldown=0;e.scanSeconds=16;
 e.debugImmediate=true;e.debugHold=1.5;e.panicPulse=2.4;
 persist();return e;
}
function actorSnapshot(m){
 const keys=["type","species","name","r","dir","step","steps","speed","rate","atk","swing","color","belly","ear","age","sex","level","maxHp","vx","vy"];
 const out={};for(const k of keys)if(typeof m[k]==="number"||typeof m[k]==="string")out[k]=m[k];
 out.x=Number(m.x)||0;out.y=Number(m.y)||0;
 out.r=Math.max(8,Math.min(65,Number(m.r)||20));
 out.type=typeof out.type==="string"?out.type:"rabbit";
 return out;
}
function beginLift(e,m,spot,player=false,notify){
 if(!e||!m||e.lifts?.length||e.stage!=="scan")return false;
 const lift={actor:actorSnapshot(m),x:Number(m.x)||0,y:Number(m.y)||0,spotX:spot.x,spotY:spot.y,seconds:0,duration:2.4,player,actorId:player?String(m.squadIndividualId||m.ownedId||m.id||""):""};
 if(player&&window.WildApparitions?.substitute?.(m)){
  Object.assign(lift,{player:false,synthetic:true,stone:true,actorId:""});e.lifts=[lift];e.beam=0;e.npcBeam=0;e.victim=null;
  m.inv=Math.max(m.inv||0,2.5);notify?.("身代わり！ 地蔵が代わりに吸い上げられた");persist();return false;
 }
 if(!player)lift.rescuedMob={...m};
 e.lifts=[lift];e.beam=0;e.npcBeam=0;e.victim=null;
 if(player){m._ufoAbducting=true;m.hidden=false;m.vx=0;m.vy=0;}
 else{
  m._ufoAbducted=true;m._killRegistered=true;m.dead=true;m.corpse=false;m.meat=0;m.food=0;m.hp=0;
 }
 persist();return true;
}
// The saucer must actually enter the player's view; world-scale random spawns
// used to produce a notification with no craft visible on mobile.
function nearPlayer(world,preferPrey=false,initial=false){
 const P=world.P,bounds=world.WORLD||{w:8400,h:6000};
 const maxW=Math.max(250,Number(bounds.w)||8400),maxH=Math.max(250,Number(bounds.h)||6000);
 const living=(world.mobs||[]).filter(m=>abductable(m)&&Number.isFinite(m.x)&&Number.isFinite(m.y)&&
  distance(P,m)<290);
 let anchor=null;
 if(preferPrey&&living.length){
  living.sort((a,b)=>distance(a,P)-distance(b,P));
  anchor=living[0];
 }
 const direction=anchor?Math.atan2(anchor.y-P.y,anchor.x-P.x):Math.random()*Math.PI*2;
 const radius=initial?115:anchor?Math.min(135,Math.max(87,distance(P,anchor))):110+Math.random()*35;
 return {x:Math.max(45,Math.min(maxW-45,P.x+Math.cos(direction)*radius)),
         y:Math.max(45,Math.min(maxH-45,P.y+Math.sin(direction)*radius))};
}
function summon(x,y,formation=false,era=100){
 event={x,y,t:0,stage:"warp-out",era,beam:0,victim:null,npcBeam:0,lifts:[],
  originX:x,originY:y,formation:!!formation,scanSeconds:40+Math.random()*12,
  captured:0,npcCooldown:0,lastSeen:0,roamX:null,roamY:null,roamUntil:0,
  flightSeed:Math.random()*Math.PI*2,heading:0,
  wingmen:formation?wingmenForEra(Math.max(100,era)):[]};
 persist();return event;
}
function tick(dt,world){
 if(!world||!world.P||world.mode!=="play")return;
 if(boneFlights.length||boneBursts.length)updateBones(dt,world);
 const {P,mobs,elapsed}=world,year=Math.floor(elapsed/120),presentEra=eraYear((Number(elapsed)||0)/120);
  // Natural UFOs are unavailable for the first eight calendar years.
  // Do not carry an old world's active craft/alien hazard into YEAR0.
  if(year<8&&!event?.debugImmediate&&!window.WildDebugSandbox?.active){
   const previousThreat=!!event||alienSites.length>0;
   event=null;alienSites=[];encounterClock=0;
   if(P._ufoAbducting)P._ufoAbducting=false;
   if(previousThreat)persist();
   return;
  }

 // Alien observation sites are physical hazards: animals flee, the player can hide or leave.
 for(const site of alienSites){
  site.age+=dt;if(site.age>210)continue;
  site.rescueCooldown=Math.max(0,(Number(site.rescueCooldown)||0)-dt);
  // Three distinct alien observation behaviours; old saves default to hostile.
  const disposition=["hostile","neutral","friendly"].includes(site.disposition)?site.disposition:"hostile";
  const d=distance(P,site),visible=!P.hidden&&!world.isPlayerConcealed?.()&&!safeBlocked(world,P,site);
  site.pulse=(Number(site.pulse)||0)+dt;
  // An observation base deploys a moving scout. Its patrol is a real hazard, not decoration.
  // Patrol position is deterministic from saved age, so reloads cannot teleport it randomly.
  const patrolRadius=Math.min(105,45+site.age*.35);
  // A defending herd physically drives a disrupted scout away, creating an escape window.
  const retreat=Math.max(0,Number(site.scoutDisrupted)||0);
  const retreatX=Number.isFinite(site.retreatX)?site.retreatX:Math.cos(site.age*.55);
  const retreatY=Number.isFinite(site.retreatY)?site.retreatY:Math.sin(site.age*.55);
  const scout={x:site.x+Math.cos(site.age*.55)*patrolRadius+retreatX*retreat*23,
               y:site.y+Math.sin(site.age*.55)*patrolRadius+retreatY*retreat*23};
  const scoutDistance=distance(P,scout);
  const scoutVisible=!P.hidden&&!world.isPlayerConcealed?.()&&!safeBlocked(world,P,scout);
  site.scoutX=scout.x;site.scoutY=scout.y;
  // A real player counterattack: face the drone and time a strike. The
  // 0.24s hit window and per-scout cooldown prevent passive aura farming.
  // Ordinary blows disrupt briefly; a species ultimate can disable the
  // drone long enough to escape its scanning beam.
  site.playerCounterCooldown=Math.max(0,(Number(site.playerCounterCooldown)||0)-dt);
  const attackActive=(Number(P.swing)||0)>.015||(Number(P.attackAction)||0)>.12;
  const ultimateActive=(Number(P.specialVisual)||0)>.10||(Number(P.specialWindup)||0)>.02;
  const playerAttacking=attackActive||ultimateActive;
  const range=ultimateActive?112:Math.max(40,(Number(P.r)||20)*2.8);
  const faceX=Math.cos(Number(P.dir)||0),faceY=Math.sin(Number(P.dir)||0);
  const dx=scout.x-P.x,dy=scout.y-P.y,hitDistance=Math.hypot(dx,dy)||1;
  const facing=(dx*faceX+dy*faceY)/hitDistance;
  const counterPossible=disposition==="hostile"&&site.scoutDisrupted<=0&&
    site.playerCounterCooldown<=0&&playerAttacking&&hitDistance<range&&
    facing>(ultimateActive?.18:.48)&&!safeBlocked(world,P,scout);
  if(counterPossible){
   const disruption=ultimateActive?5.5:2.2;
   site.scoutDisrupted=disruption;
   site.playerCounterCooldown=ultimateActive?7:3.5;
   site.retreatX=dx/hitDistance;site.retreatY=dy/hitDistance;
   site.scoutCharge=0;site.wildlifePulse=0;
   site.counterattacks=(Number(site.counterattacks)||0)+1;
   site.counterFlash=.55;
   world.notify?.(ultimateActive?"固有技が偵察機に直撃！ 長時間停止させた":"偵察機を撃退！ 今のうちに逃げろ");
   world.onEvent?.("alien-scout-player-counterattack",{year,x:scout.x,y:scout.y,
    species:P.type||"unknown",ultimate:ultimateActive,duration:disruption});
  }
  site.counterFlash=Math.max(0,(Number(site.counterFlash)||0)-dt);
  if(disposition==="hostile"&&(Number(site.scoutDisrupted)||0)<=0&&scoutDistance<62&&scoutVisible){
   site.scoutCharge=(Number(site.scoutCharge)||0)+dt;
   P.sp=Math.max(0,(Number(P.sp)||0)-dt*2.6);
   if(site.scoutCharge>=3){
    site.scoutCharge=0;
    P.hp=Math.max(0,(Number(P.hp)||0)-Math.max(2,Math.ceil((Number(P.maxHp)||30)*.065)));window.WildAudio?.playAnimal?.(P.type,{kind:"hurt",player:true,level:1});
    world.notify?.("異星の偵察機が攻撃！ 遮蔽物に隠れろ");
    world.onEvent?.("alien-scout-attack",{year,x:scout.x,y:scout.y});
    if(P.hp<=0)world.beginDeath?.();
   }
  }else site.scoutCharge=Math.max(0,(Number(site.scoutCharge)||0)-dt*2);
  // Scouts interact with actual wildlife as well as the player. Hostile patrols
  // wound nearby animals; neutral patrols observe; friendly patrols aid them.
  site.wildlifePulse=(Number(site.wildlifePulse)||0)+dt;
  if(site.wildlifePulse>=2.8){
   site.wildlifePulse=0;
   const nearby=mobs.filter(m=>m&&m.hp>0&&!m.companion&&!m._ufoAbducted&&distance(m,scout)<78&&!safeBlocked(world,m,scout));
   if(disposition==="hostile"&&(Number(site.scoutDisrupted)||0)<=0){
    const victim=nearby.sort((a,b)=>distance(a,scout)-distance(b,scout))[0];
    if(victim){
     const damage=Math.max(1,Math.ceil((Number(victim.maxHp)||20)*.075));
     victim.hp=Math.max(0,victim.hp-damage);
     victim.flee=Math.max(Number(victim.flee)||0,4);
     victim.alert=Math.max(Number(victim.alert)||0,4);
     victim.lastX=scout.x;victim.lastY=scout.y;
     // The strike also scatters the surrounding herd; cover blocks the panic signal.
     for(const other of mobs){if(other===victim||!other||other.hp<=0||other.companion||distance(other,victim)>155||safeBlocked(world,other,scout))continue;other.flee=Math.max(Number(other.flee)||0,2.5);other.alert=Math.max(Number(other.alert)||0,2.5);other.lastX=scout.x;other.lastY=scout.y;}
     if(victim.hp===0){
      victim._alienScoutKilled=true;victim._killRegistered=true;
      world.onAnimalDeath?.(victim,"alien-scout");
      world.onEvent?.("alien-scout-wildlife-kill",{year,x:victim.x,y:victim.y,species:victim.species??victim.type??"wildlife"});
     }
    }
   }else if(disposition==="friendly"){
    const injured=nearby.filter(m=>Number(m.maxHp)>0&&m.hp<m.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    if(injured)injured.hp=Math.min(injured.maxHp,injured.hp+Math.max(2,Math.ceil(injured.maxHp*.08)));
   }
  }
  // Nearby alerted wild animals can temporarily disrupt a hostile scout.
  site.scoutDisrupted=Math.max(0,(Number(site.scoutDisrupted)||0)-dt);
  if(site.scoutDisrupted===0){site.retreatX=0;site.retreatY=0;}
  site.herdCounterClock=(Number(site.herdCounterClock)||0)+dt;
  if(disposition==="hostile"&&site.scoutDisrupted<=0&&site.herdCounterClock>=1.6){
   site.herdCounterClock=0;
   const defenders=mobs.filter(m=>m&&m.hp>0&&!m.companion&&!m._ufoAbducted&&
    Number(m.attack??m.atk??m.damage)>0&&distance(m,scout)<68&&!safeBlocked(world,m,scout)&&
    ((Number(m.alert)||0)>0||(Number(m.flee)||0)>0));
   if(defenders.length>=2){
    const strength=defenders.slice(0,5).reduce((sum,m)=>sum+Math.max(1,Number(m.attack??m.atk??m.damage)||1),0);
    const disruption=Math.min(6,1.5+strength*.035);
    site.scoutDisrupted=disruption;
    const herdCenter=defenders.slice(0,5).reduce((p,m)=>({x:p.x+m.x,y:p.y+m.y}),{x:0,y:0});
    const awayX=scout.x-herdCenter.x/Math.min(5,defenders.length),awayY=scout.y-herdCenter.y/Math.min(5,defenders.length);
    const awayLength=Math.hypot(awayX,awayY)||1;
    site.retreatX=awayX/awayLength;site.retreatY=awayY/awayLength;
    site.scoutCharge=0;
    site.wildlifePulse=0;
    site.counterattacks=(Number(site.counterattacks)||0)+1;
    world.onEvent?.("alien-scout-herd-counterattack",{year,x:scout.x,y:scout.y,defenders:defenders.length,duration:disruption});
    if(distance(P,scout)<180)world.notify?.("野生動物の群れが偵察機を追い払った！");
   }
  }
  if(disposition==="friendly"&&scoutDistance<75&&scoutVisible&&site.pulse>=4){
   site.pulse=0;
   P.sp=Math.min(Number(P.maxSp)||100,(Number(P.sp)||0)+9);
   world.notify?.("友好的な偵察機が持久力を回復した");
  }
  if(d<145&&visible){
   if(disposition==="hostile"){
    P.sp=Math.max(0,(Number(P.sp)||0)-dt*1.8);
    if(d<75&&site.pulse>=2.5){site.pulse=0;P.hp=Math.max(0,(Number(P.hp)||0)-Math.max(1,Math.ceil((Number(P.maxHp)||30)*.045)));window.WildAudio?.playAnimal?.(P.type,{kind:"hurt",player:true,level:1});world.notify?.("異星の観測光線を浴びた！");if(P.hp<=0)world.beginDeath?.()}
    if(!site.warned){world.notify?.("危険な異星基地だ！ 身を隠すか離れろ");site.warned=true}
   }else if(disposition==="friendly"){
    if(d<95&&site.pulse>=5){site.pulse=0;const cap=Math.max(Number(P.maxHp)||0,Number(P.hp)||0);P.hp=Math.min(cap,(Number(P.hp)||0)+Math.max(2,Math.round(cap*.06)));world.notify?.("友好的な異星基地が傷を癒した")}
    if(!site.warned){world.notify?.("友好的な異星基地がこちらを観察している");site.warned=true}
   }else if(!site.warned){world.notify?.("中立の異星基地が静かに観測している");site.warned=true}
  }
  for(const m of mobs){if(m.hp<=0||Math.min(distance(m,site),distance(m,scout))>155)continue;
   if(disposition==="hostile"){m.flee=Math.max(Number(m.flee)||0,1.4);m.alert=Math.max(Number(m.alert)||0,1.4);m.lastX=site.x;m.lastY=site.y}
   else if(disposition==="friendly"&&site.pulse>=3&&m.hp<m.maxHp)m.hp=Math.min(m.maxHp,m.hp+dt*1.2);
  }
 }
 alienSites=alienSites.filter(site=>site.age<210);
 traces.forEach(t=>t.age=Math.min(7200,(t.age||0)+dt));traces=traces.filter(t=>t.age<7200);
 persistTimer+=dt;if(persistTimer>2){persistTimer=0;persist()}
 if(!event){
  // A craft now enters the local area after active play, rather than a
  // 50-era-year prerequisite followed by an unpredictable long lottery.
  cooldown=Math.max(0,Math.min(95,cooldown)-dt);
  encounterClock+=dt;
  const interval=presentEra>=180?55:presentEra>=100?65:75;
  if((Number(elapsed)||0)>=35&&encounterClock>=interval&&(cooldown===0||encounterClock>=145)){
   const formation=presentEra>=100&&Math.random()<fleetChance(presentEra);
   const spot=nearPlayer(world,false,true);
   summon(spot.x,spot.y,formation,presentEra);
   encounterClock=0;cooldown=(formation?90:60)/fleetPace(presentEra);
   world.notify?.(formation?"上空にUFO編隊！ 光のワープが始まる":"上空にUFO出現！ 光に包まれてワープを開始");
  }
  return;
 }
 const e=event;e.t+=dt;e.jammed=Math.max(0,(e.jammed||0)-dt);
 if(!e.bonesSupplied&&world.supplyEncounterBones){world.supplyEncounterBones(e.formation?6+(e.wingmen?.length||0)*3:4);e.bonesSupplied=true;}
 if(!Array.isArray(e.lifts))e.lifts=[];
 // Migrate an off-screen, pre-patch encounter without erasing its world state.
 // Do not transport a captured player or NPC in a way that changes death flow.
 if(e.stage==="scan"&&!e.lifts.length&&!e.localArrival&&distance(P,e)>850){
  const landing=nearPlayer(world,presentEra<100);
  e.x=landing.x;e.y=landing.y;e.stage="warp-in";e.t=0;e.localArrival=true;
  e.roamX=null;e.roamY=null;
  for(const wing of e.wingmen||[]){wing.x=e.x+(Number(wing.dx)||0);wing.y=e.y+(Number(wing.dy)||0);wing.beam=0;wing.playerBeam=0;}
  world.notify?.("UFOが光の中から近くに出現した！");
  persist();return;
 }
 if(e.stage==="warp-out"){
  if(e.t>=1.05){
   const landing=nearPlayer(world,presentEra<100);
   e.x=landing.x;e.y=landing.y;e.stage="warp-in";e.t=0;e.localArrival=true;
   e.roamX=null;e.roamY=null;
   for(const wing of e.wingmen||[]){
    wing.x=e.x+(Number(wing.dx)||0);wing.y=e.y+(Number(wing.dy)||0);
    wing.beam=0;wing.playerBeam=0;
   }
   world.notify?.("UFOが光に包まれ、近くへワープしてきた！");
   persist();
  }
  return;
 }
 if(e.stage==="warp-in"){
  if(e.t>=1.05){
   e.stage="scan";e.t=0;e.lastSeen=0;e.playerSpotted=false;
   world.notify?.(presentEra<100?
    "UFOが動物を探している！ 見つかると自キャラも吸い上げられる":
    "UFOがこちらを狙って追ってくる！ 隠れて視線を切れ");
   persist();
  }
  return;
 }
 // The abductee is removed from ordinary AI, but remains visibly suspended.
 if(e.lifts.length){
  const lift=e.lifts[0];lift.seconds=Math.max(0,(Number(lift.seconds)||0)+dt);
  // Never transfer an in-flight capture to a different selected individual after reload.
  if(lift.player&&lift.actorId&&lift.actorId!==String(P.squadIndividualId||P.ownedId||P.id||"")){
   e.lifts=[];e.playerCaptured=false;e.stage="depart";e.t=0;persist();
  }
  if(e.lifts.length&&lift.player){P._ufoAbducting=true;P.stun=Math.max(Number(P.stun)||0,.16);P.vx=0;P.vy=0;}
  if(e.lifts.length&&lift.seconds>=lift.duration){
   const kind=String(lift.actor.species??lift.actor.type??"不明な動物");
   if(lift.stone){e.stage="depart";e.t=0;e.departRise=0;world.notify?.("身代わり地蔵を乗せ、UFOが去った")}else if(lift.player){
    lastPlayerCapture={craftCount:1+(Array.isArray(e.wingmen)?e.wingmen.length:0),
     year,x:lift.x,y:lift.y,actor:lift.actor,formation:!!e.formation};
    e.playerCaptured=true;e.stage="depart";e.t=0;e.departRise=0;
    record("UFO捕獲",year,lift.x,lift.y);trace("UFO捕獲",year,lift.x,lift.y);
    world.onEvent?.("ufo-player-abduction",{year,x:lift.x,y:lift.y});
    world.notify?.("UFOに吸い込まれた！ 円盤が飛び去っていく");
   }else{
    if(!lift.synthetic){
    record("NPC誘拐:"+kind,year,lift.x,lift.y);
    trace("キャトルミューティレーション",year,lift.x,lift.y);
    world.onEvent?.("ufo-npc-abduction",{year,x:lift.x,y:lift.y,species:kind,removed:true});
    }
    e.captured=(Number(e.captured)||0)+1;
    if(!Number.isFinite(e.firstCaptureAt))e.firstCaptureAt=e.t;
    if(distance(P,e)<360)world.notify?.("動物が光に吸われ、円盤へ消えた！");
    // Debug preview should show the complete NPC sequence without forcibly killing the tester.
    if(e.debugImmediate){e.stage="depart";e.t=0;e.departRise=0;e.lastSeen=0;world.notify?.("デバッグ：捕獲完了。UFOが上昇して飛び去る");}
   }
   e.lifts=[];e.npcCooldown=.55;
   persist();
  }
 }
 if(e.stage==="approach"&&e.t>=1.45){e.stage="scan";e.t=0;world.notify?.("UFOが街を高速巡回！ 隠れれば追跡を振り切れる")}
 if(e.stage==="scan"){
  // Sustained high-speed hunt: visible players attract a relentless pursuit.
  // Hiding or breaking line of sight makes it chase the last known position briefly,
  // then it returns to nearby wildlife. All travel is finite (never teleport).
  e.npcCooldown=Math.max(0,(Number(e.npcCooldown)||0)-dt);
  // QA: capture a real nearby wild animal on the first simulation frame,
  // without waiting for a wildlife encounter roll or the normal lock timer.
  if(e.debugImmediate&&!e.debugCaptured&&!e.lifts.length){
   const wildlife=mobs.filter(m=>abductable(m)&&distance(m,e)<360).sort((a,b)=>distance(a,e)-distance(b,e));
   const subject=wildlife[0];
   e.debugCaptured=true;
   if(!subject){
    // No wildlife eligible (e.g. an empty debug region): a preview animal
    // exercises the exact animation without awarding a real capture/trophy.
    const preview={type:"rabbit",species:"rabbit",name:"デバッグ用",x:e.x,y:e.y,r:17,speed:0,hp:1};
    if(beginLift(e,preview,{x:e.x,y:e.y},false)){
     e.lifts[0].synthetic=true;
     world.notify?.("デバッグ：野生動物なし。演出用モデルを吸引");
    }
   }else{
    e.x=subject.x;e.y=subject.y;
    if(beginLift(e,subject,{x:e.x,y:e.y},false)){
     const idx=mobs.indexOf(subject);if(idx>=0)mobs.splice(idx,1);
     world.notify?.("デバッグ：UFOが動物を即座に吸引開始");
    }
   }
  }
  // Vegetation and buildings immediately break scanner sight.
  const concealed=!!(P.hidden||world.isPlayerConcealed?.());
  const obstructed=safeBlocked(world,P,e);
  // Early sightings still hunt wildlife, but a player who stays exposed
  // can be abducted in year zero. A sustained lock is never just a stun.
  const earlyThreat=e.t>=4&&Math.floor((e.t-4)/27)%2===0;
  const playerSeen=!e.jammed&&(presentEra>=100||earlyThreat)&&P.hp>0&&!P._ufoAbducting&&!concealed&&!obstructed&&
   distance(P,e)<(presentEra>=180?Math.max(1800,UFO_DETECTION_RANGE):UFO_DETECTION_RANGE);
  if(playerSeen){
   e.lastSeen=.85;e.lastPlayerX=P.x;e.lastPlayerY=P.y;
   if(!e.playerSpotted){e.playerSpotted=true;world.notify?.("UFOに発見された！ 木・大岩・建物に隠れろ")}
  }else if(concealed||obstructed){
   e.lastSeen=0;e.playerSpotted=false;e.beam=0;e.lastPlayerX=null;e.lastPlayerY=null;
  }else{
   e.lastSeen=Math.max(0,(Number(e.lastSeen)||0)-dt);
   if(e.lastSeen<=0)e.playerSpotted=false;
  }
  const nearWildlife=wildlifeIndex(mobs);
  const nearestPrey=closestVisible(nearWildlife,e,presentEra<100?460:700,world,e.victim);
  // Change patrol waypoint repeatedly, covering distant districts rather than idling.
  const boundsW=Math.max(600,Number(world.WORLD?.w)||8400),boundsH=Math.max(600,Number(world.WORLD?.h)||6000);
  if(!Number.isFinite(e.roamX)||!Number.isFinite(e.roamY)||e.t>=(Number(e.roamUntil)||0)||
     Math.hypot(e.x-e.roamX,e.y-e.roamY)<130){
   const angle=Math.random()*Math.PI*2,radius=140+Math.random()*180;
   e.roamX=Math.max(45,Math.min(boundsW-45,P.x+Math.cos(angle)*radius));
   e.roamY=Math.max(45,Math.min(boundsH-45,P.y+Math.sin(angle)*radius));
   e.roamUntil=e.t+4+Math.random()*4;
  }
  const pursueLast=e.lastSeen>0&&!concealed&&!obstructed;
  const target=e.lifts.length?{x:e.lifts[0].spotX,y:e.lifts[0].spotY}
    :playerSeen?P:pursueLast?{x:e.lastPlayerX,y:e.lastPlayerY}
    :nearestPrey||{x:e.roamX,y:e.roamY};
  if(target&&!e.lifts.length){
   const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy);
   const chasingAnimal=!playerSeen&&!pursueLast&&target===nearestPrey;
   const hover=playerSeen?35:chasingAnimal?14:100;
   if(d>hover){
    const speed=playerSeen||pursueLast?UFO_PURSUE_SPEED:chasingAnimal?UFO_PURSUE_SPEED*.92:UFO_PATROL_SPEED;
    const step=Math.min(Math.max(0,d-hover),speed*dt);
    e.x+=dx/d*step;e.y+=dy/d*step;
    e.heading=Math.atan2(dy,dx);
   }
  }
  if(world.WORLD){e.x=Math.max(45,Math.min(world.WORLD.w-45,e.x));e.y=Math.max(45,Math.min(world.WORLD.h-45,e.y));}
  // Periodic low-frequency gravitic sweep: distant wildlife hears the saucer
  // before it arrives, turns away and stampedes toward safe ground. This is
  // a gameplay response (AI flee/velocity), not a cosmetic pulse.
  e.panicPulse=(Number(e.panicPulse)||0)+dt;
  if(e.panicPulse>=2.4){
   e.panicPulse%=2.4;
   let scattered=0;
   for(const animal of mobs){
    if(!abductable(animal)||distance(animal,e)>440||safeBlocked(world,animal,e))continue;
    const dx=animal.x-e.x,dy=animal.y-e.y,dist=Math.hypot(dx,dy)||1;
    const fear=3.2+(440-dist)/440*2.2;
    animal.flee=Math.max(Number(animal.flee)||0,fear);
    animal.alert=Math.max(Number(animal.alert)||0,fear);
    animal.lastX=e.x;animal.lastY=e.y;
    animal.dir=Math.atan2(dy,dx);
    // Set an escape impulse only when the animal is not already moving away.
    // Existing fauna movement/obstacle handling takes over next frame.
    const speed=Math.min(210,Math.max(95,Number(animal.speed)||125));
    const vx=Number(animal.vx)||0,vy=Number(animal.vy)||0;
    if(vx*dx+vy*dy<speed*dist*.3){
     animal.vx=dx/dist*speed;
     animal.vy=dy/dist*speed;
    }
    scattered++;
   }
   if(scattered>0){
    e.lastStampedeCount=scattered;
    world.onEvent?.("ufo-wildlife-stampede",{year,x:e.x,y:e.y,count:scattered});
   }
  }
  // Escort craft move and seek prey independently; each beam uses its own physical origin.
  if(!e.lifts.length)moveEscorts(e,world,nearWildlife,dt);
   // Every physical escort has an independent, cover-gated player tractor beam.
   // Capture is serialized by beginLift to protect the permanent-death flow.
  const motherInRange=playerSeen&&!e.lifts.length&&distance(P,e)<playerBeamRange&&!safeBlocked(world,P,e);
  e.playerBeamCount=motherInRange?1:0;
  for(const wing of e.wingmen||[]){
   const spot=escortPosition(e,wing);
   wing.trackingPlayer=presentEra>=100&&!(wing.disabled>0)&&!e.lifts.length&&P.hp>0&&!P._ufoAbducting&&!concealed&&
    distance(P,spot)<playerBeamRange&&!safeBlocked(world,P,spot);
   if(wing.trackingPlayer)e.playerBeamCount++;
  }
  for(const wing of e.wingmen||[]){
    const spot=escortPosition(e,wing);
    if(wing.trackingPlayer&&!e.lifts.length){
     wing.playerBeam=Math.min(5,(Number(wing.playerBeam)||0)+dt);
     wing.beam=0;wing.victim=null;
     if(wing.playerBeam>=playerLockTime(e)&&beginLift(e,P,spot,true,world.notify)){
      wing.playerBeam=0;
      world.onPlayerAbductionStart?.();
      world.notify?.("UFO子機の吸引光線に捕まった！ 遮蔽物へ逃げろ");
     }
    }else if(concealed)wing.playerBeam=0;
    else wing.playerBeam=Math.max(0,(Number(wing.playerBeam)||0)-dt*3.5);
   }
  // Rare formation: escort saucers independently lock onto wildlife. They never bypass cover.
  if(!e.lifts.length&&!playerSeen&&Array.isArray(e.wingmen))for(const wing of e.wingmen){
   const spot=escortPosition(e,wing);
   wing.cooldown=Math.max(0,(Number(wing.cooldown)||0)-dt);
   if(wing.cooldown>0||(Number(wing.disabled)||0)>0)continue;
   const prey=closestVisible(nearWildlife,spot,beamRange,world,wing.victim);
   const id=prey&&(prey.id??prey.uid??prey);
   if(!prey){wing.victim=null;wing.beam=0;continue}
   if(wing.victim!==id){wing.victim=id;wing.beam=0}
   wing.beam+=dt*tractorStrength(e,prey,world);
   prey.flee=Math.max(Number(prey.flee)||0,3.5);
   prey.alert=Math.max(Number(prey.alert)||0,3.5);
   prey.lastX=spot.x;prey.lastY=spot.y;
   if(wing.beam<1.15)continue;
   const did=beginLift(e,prey,spot,false);
   if(did){
    const idx=mobs.indexOf(prey);if(idx>=0)mobs.splice(idx,1);
    wing.victim=null;wing.beam=0;wing.cooldown=3.1;
    for(const other of mobs)if(other.hp>0&&distance(other,prey)<260){other.flee=Math.max(Number(other.flee)||0,4);other.alert=Math.max(Number(other.alert)||0,4)}
    world.notify?.("編隊の円盤が動物を吸い上げ始めた！");
   }
  }
  // NPC can be abducted before the player: nearest living wildlife in beam.
  const nearestBeamTarget=closestVisible(nearWildlife,e,beamRange,world,e.victim);
  // All nearby animals react; only the locked victim is subject to capture.
  for(const animal of mobs){if(animal.hp<=0||animal.companion||distance(animal,e)>180)continue;
   animal.flee=Math.max(Number(animal.flee)||0,1.8);
   animal.alert=Math.max(Number(animal.alert)||0,1.8);
   animal.lastX=e.x;animal.lastY=e.y;
  }
  // NPCs receive a visible, escapable lock-on instead of instantaneous removal.
  const m=nearestBeamTarget;
  if(!playerSeen&&m&&e.t>.3&&e.npcCooldown<=0){
   const id=m.id??m.uid??m;
   const species=String(m.species??m.type??m.kind??m.name??"不明な動物");
   if(e.victim!==id){e.victim=id;e.npcBeam=0}
   e.npcBeam=(e.npcBeam||0)+dt*tractorStrength(e,m,world);
   m.flee=Math.max(Number(m.flee)||0,2.8);
   m.alert=Math.max(Number(m.alert)||0,2.8);
   m.lastX=e.x;m.lastY=e.y;
   const d=distance(m,e)||1;
   m.dir=Math.atan2(m.y-e.y,m.x-e.x);
   m.vx=(m.x-e.x)/d*Math.max(105,Number(m.speed)||105);
   m.vy=(m.y-e.y)/d*Math.max(105,Number(m.speed)||105);
   if(!e.lifts.length&&e.npcBeam>=UFO_NPC_LOCK_TIME&&distance(m,e)<beamRange&&!safeBlocked(world,m,e)){
    if(beginLift(e,m,{x:e.x,y:e.y},false)){
     const idx=mobs.indexOf(m);if(idx>=0)mobs.splice(idx,1);
     for(const other of mobs){if(other.hp<=0||distance(other,m)>260)continue;other.flee=Math.max(Number(other.flee)||0,4.5);other.alert=Math.max(Number(other.alert)||0,4.5);other.lastX=e.x;other.lastY=e.y}
     world.notify?.("UFOが動物を光で吸い上げている！");
    }
   }
  }else{e.victim=null;e.npcBeam=Math.max(0,(e.npcBeam||0)-dt*2)}
  // Friendly alien scouts actively intercept a saucer's capture beam.
  // Interception is range- and cover-limited, with a cooldown saved on the site.
  // The rescue window lets the player escape, but does not make them invulnerable.
  if(e.stage==="scan"&&e.beam>0&&distance(P,e)<playerBeamRange&&!concealed){
   const protector=alienSites.find(site=>site.disposition==="friendly"&&site.age<210&&
    (Number(site.rescueCooldown)||0)<=0&&distance(P,{x:Number(site.scoutX)||site.x,y:Number(site.scoutY)||site.y})<115&&
    !safeBlocked(world,P,site)&&!safeBlocked(world,site,e));
   if(protector){
    e.beam=0;e.npcBeam=Math.max(0,(e.npcBeam||0)-1);
    e.x+=(e.x-P.x)/(distance(e,P)||1)*52;
    e.y+=(e.y-P.y)/(distance(e,P)||1)*52;
    protector.rescueCooldown=24;
    world.notify?.("友好的な偵察機が捕獲光線を妨害！ 今のうちに逃げろ");
    world.onEvent?.("alien-scout-rescue",{year,x:protector.scoutX??protector.x,y:protector.scoutY??protector.y});
   }
  }
  e.harassCooldown=Math.max(0,(Number(e.harassCooldown)||0)-dt);
  if(!e.lifts.length&&playerSeen&&!concealed&&distance(P,e)<playerBeamRange&&!safeBlocked(world,P,e)){
   e.groupBeamStrength=1;e.beam+=dt;
   if(presentEra<100&&e.beam>=1.15&&e.harassCooldown<=0){
    // Warning burst does not discard the lock. Previous e.beam=0 made
    // early player abduction impossible, even with uninterrupted exposure.
    const vitality=Math.max(1,Number(P.hp)||1);
    P.hp=Math.max(1,vitality-Math.max(1,Math.min(4,Math.ceil((Number(P.maxHp)||vitality)*.035))));
    P.sp=Math.max(0,(Number(P.sp)||0)-13);
    P.stun=Math.max(Number(P.stun)||0,.20);
    e.harassCooldown=5.5;
    world.notify?.("UFOの重力光線！ 逃げないと吸い上げられる！");
    world.onEvent?.("ufo-player-harass",{year,x:P.x,y:P.y});
   }
   const fullLock=playerLockTime(e);
   if(e.beam>=fullLock&&beginLift(e,P,{x:e.x,y:e.y},true,world.notify)){
    e.beam=0;
    world.onPlayerAbductionStart?.();
    world.notify?.("UFOに捕獲された！ 光に吸い上げられている！");
    world.onEvent?.("ufo-player-lift-start",{year,x:P.x,y:P.y});
   }
  }else{e.beam=Math.max(0,e.beam-dt*2);e.groupBeamStrength=1;}
  if(!e.lifts.length&&(e.t>Math.max(34,Number(e.scanSeconds)||44)||Number.isFinite(e.firstCaptureAt)&&e.t-e.firstCaptureAt>22)){
   e.stage="depart";e.t=0;e.departRise=0;world.notify?.("UFOが急上昇して遠ざかっていく");
  }
 }
 if(e.stage==="depart"){
  e.departRise=Math.max(0,(Number(e.departRise)||0)+dt*160);
  if(!Number.isFinite(e.departHeading))e.departHeading=Math.atan2(e.y-P.y,e.x-P.x);
  const bearing=e.departHeading;
  // The saucer banks away and accelerates after the abductee docks.
  // Preserve a smooth flight path in world space instead of teleporting off-screen.
  const acceleration=Math.min(2.8,1+e.t*.68);
  e.x+=Math.cos(bearing)*390*acceleration*dt;
  e.y+=Math.sin(bearing)*390*acceleration*dt;
 }
 if(e.stage==="depart"&&e.t>2.7){
  if(e.playerCaptured){
   P.hp=0;P.deathReason="ufo";P._ufoAbducting=false;
   P._ufoAbducted=true;P.corpse=false;P.meat=0;P.food=0;
   world.beginDeath?.();
  }
  if(e.formation&&alienSites.length<4&&Math.random()<.42){alienSites.push({x:e.originX,y:e.originY,age:0,warned:false,pulse:0,disposition:(Math.random()<.5?"hostile":Math.random()<.6?"neutral":"friendly")});record("異星観測基地",year,e.originX,e.originY);world.onEvent?.("alien-observation-site",{year,x:e.originX,y:e.originY});world.notify?.("円盤が去った跡に奇妙な観測装置が残った")}event=null;cooldown=Math.max(cooldown,300/3);persist()}
}
// Layered procedural saucer: armoured plates, glowing portholes, glass dome,
// rotating sensor ring and lower propulsion. Canvas overlay works in WebGL and 2D.
function renderSaucer(ctx,x,y,r,t,variant="main"){
 ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*3.6)*.035);
 const isScout=variant==="scout",cold=variant==="friendly";
 const accent=cold?"#8ff6be":isScout?"#b6d7ff":"#89e9ff";
 const metal=ctx.createLinearGradient(-r,-r*.5,r,r*.55);
 metal.addColorStop(0,"#a3bac7");metal.addColorStop(.22,"#516779");
 metal.addColorStop(.47,"#d3e5e9");metal.addColorStop(.75,"#263c52");metal.addColorStop(1,"#182936");
 ctx.shadowColor="rgba(82,225,255,.5)";ctx.shadowBlur=r*.26;
 ctx.fillStyle="#071723";ctx.beginPath();ctx.ellipse(0,r*.12,r*.88,r*.25,0,0,Math.PI*2);ctx.fill();
 ctx.shadowBlur=0;
 const underside=ctx.createLinearGradient(0,-r*.05,0,r*.58);
 underside.addColorStop(0,"#59748a");underside.addColorStop(.52,"#223748");underside.addColorStop(1,"#091820");
 ctx.fillStyle=underside;ctx.beginPath();ctx.moveTo(-r*.93,0);
 ctx.quadraticCurveTo(-r*.64,r*.42,0,r*.52);ctx.quadraticCurveTo(r*.64,r*.42,r*.93,0);
 ctx.closePath();ctx.fill();
 // Three concentric hull plates with visible bevels.
 ctx.fillStyle=metal;ctx.strokeStyle="#a9bdc7";ctx.lineWidth=1.6;
 ctx.beginPath();ctx.ellipse(0,-r*.08,r,r*.28,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.strokeStyle="#233a4b";ctx.lineWidth=2;
 ctx.beginPath();ctx.ellipse(0,-r*.035,r*.91,r*.19,0,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle=accent;ctx.globalAlpha=.7;ctx.lineWidth=1.6;
 ctx.beginPath();ctx.ellipse(0,r*.11,r*.78,r*.125,0,0,Math.PI);ctx.stroke();ctx.globalAlpha=1;
 // Illuminated windows chase clockwise around the rotating outer band.
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8+t*1.7,px=Math.cos(a)*r*.83,py=Math.sin(a)*r*.17-r*.02;
  if(py<-.02*r)continue;
  ctx.fillStyle=i%4===0?"#ffcd86":accent;
  ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=3;
  ctx.beginPath();ctx.ellipse(px,py,Math.max(1.5,r*.045),Math.max(1,r*.032),0,0,Math.PI*2);ctx.fill();
 }
 ctx.shadowBlur=0;
 // Armoured central dome and luminous translucent canopy.
 const dome=ctx.createLinearGradient(-r*.38,-r*.65,r*.35,0);
 dome.addColorStop(0,"#effeff");dome.addColorStop(.26,"#8daebd");dome.addColorStop(.57,"#2e6d7b");dome.addColorStop(1,"#102e42");
 ctx.fillStyle=dome;ctx.strokeStyle="#bed7df";ctx.lineWidth=1.7;
 ctx.beginPath();ctx.moveTo(-r*.46,-r*.14);
 ctx.bezierCurveTo(-r*.39,-r*.74,r*.37,-r*.74,r*.46,-r*.14);
 ctx.quadraticCurveTo(0,r*.04,-r*.46,-r*.14);ctx.fill();ctx.stroke();
 ctx.strokeStyle="rgba(200,245,255,.5)";ctx.lineWidth=1.1;
 for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*r*.15,-r*.48);ctx.lineTo(i*r*.25,-r*.15);ctx.stroke();}
 ctx.fillStyle="rgba(251,255,255,.7)";ctx.beginPath();ctx.ellipse(-r*.16,-r*.44,r*.12,r*.06,-.4,0,Math.PI*2);ctx.fill();
 // Active scanner + a central gravity projector.
 ctx.fillStyle=accent;ctx.shadowColor=accent;ctx.shadowBlur=r*.38;
 ctx.beginPath();ctx.ellipse(0,r*.31,r*.16,r*.07,0,0,Math.PI*2);ctx.fill();
 ctx.shadowBlur=0;
 ctx.strokeStyle="#d3e8ee";ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(-r*.44,-r*.10);ctx.lineTo(-r*.31,-r*.29);
 ctx.moveTo(r*.44,-r*.1);ctx.lineTo(r*.31,-r*.29);ctx.stroke();
 ctx.restore();
}
function renderTractor(ctx,x,y,roof,span,t){
 const pulse=.52+.24*Math.sin(t*12),grad=ctx.createLinearGradient(x,roof,x,y);
 grad.addColorStop(0,"rgba(181,246,255,.62)");grad.addColorStop(.43,"rgba(102,236,252,.21)");
 grad.addColorStop(1,"rgba(108,242,226,.035)");
 ctx.save();ctx.fillStyle=grad;ctx.globalAlpha=pulse;
 ctx.beginPath();ctx.moveTo(x-span*.15,roof);ctx.lineTo(x-span,y);
 ctx.lineTo(x+span,y);ctx.lineTo(x+span*.15,roof);ctx.closePath();ctx.fill();
 ctx.strokeStyle="rgba(174,246,255,.5)";ctx.lineWidth=1.5;
 for(const edge of [-1,1]){ctx.beginPath();ctx.moveTo(x+edge*span*.15,roof);ctx.lineTo(x+edge*span,y);ctx.stroke();}
 for(let i=0;i<5;i++){
  const k=(i*.23+t*.32)%1,py=y-(y-roof)*k,spread=span*(1-k*.85);
  ctx.fillStyle="rgba(202,253,255,"+(.55*(1-k))+")";
  ctx.beginPath();ctx.arc(x+Math.sin(i*3.9+t*4)*spread*.6,py,1.5+2*k,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
// Light compresses the craft horizontally while stretching it vertically;
// rematerialization plays the exact reverse geometry, including wingmen.
function renderWarp(ctx,x,y,r,t,stage,variant){
 const out=stage==="warp-out",progress=Math.max(0,Math.min(1,t/1.05));
 const pinch=out?progress:1-progress;
 ctx.save();ctx.translate(x,y);
 ctx.globalAlpha*=1-pinch*.33;
 ctx.shadowColor="#d5fcff";ctx.shadowBlur=15+pinch*46;
 ctx.scale(1-pinch*.88,1+pinch*2.9);
 renderSaucer(ctx,0,0,r,t,variant);
 ctx.restore();
 ctx.save();
 ctx.globalAlpha=.20+.68*pinch;
 ctx.shadowColor="#bff9ff";ctx.shadowBlur=25;
 ctx.strokeStyle="#defaff";ctx.lineWidth=2+pinch*8;
 ctx.beginPath();ctx.ellipse(x,y,10+pinch*4,17+pinch*68,0,0,Math.PI*2);ctx.stroke();
 const g=ctx.createRadialGradient(x,y,1,x,y,16+pinch*25);
 g.addColorStop(0,"rgba(255,255,255,.98)");
 g.addColorStop(.38,"rgba(181,242,255,.65)");
 g.addColorStop(1,"rgba(105,196,245,0)");
 ctx.fillStyle=g;ctx.fillRect(x-44,y-85,88,170);
 ctx.restore();
}
function drawScene(ctx,project,world){
 if(!world||world.mode!=="play")return;
 drawBones(ctx,project,world);
 // Recorded abductions remain in history; do not render colored circled X street marks.
 for(const site of alienSites){
  const q=project(site.x,site.y);if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))continue;
  ctx.save();ctx.globalAlpha=Math.max(0,Math.min(.9,(210-site.age)/30));
  ctx.strokeStyle="#82f1cb";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x,q.y,24,12,0,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(q.x,q.y-38);ctx.lineTo(q.x-16,q.y);ctx.lineTo(q.x+16,q.y);ctx.closePath();ctx.stroke();
  if(Number.isFinite(site.scoutX)&&Number.isFinite(site.scoutY)){
   const scout=project(site.scoutX,site.scoutY);
   if(scout&&Number.isFinite(scout.x)&&Number.isFinite(scout.y)){
    renderSaucer(ctx,scout.x,scout.y-33,14,site.age,site.disposition==="friendly"?"friendly":"scout");
    if(site.counterFlash>0||site.scoutDisrupted>0){
     const alpha=Math.min(.9,Math.max((Number(site.counterFlash)||0)*1.4,.15));
     ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle="#9effd9";ctx.lineWidth=3;
     ctx.beginPath();ctx.arc(scout.x,scout.y-33,18+Math.sin(site.age*11)*3,0,Math.PI*2);ctx.stroke();
     for(let k=0;k<4;k++){const a=site.age*6+k*Math.PI/2;
      ctx.beginPath();ctx.moveTo(scout.x+Math.cos(a)*21,scout.y-33+Math.sin(a)*13);
      ctx.lineTo(scout.x+Math.cos(a)*29,scout.y-33+Math.sin(a)*19);ctx.stroke();}
     ctx.restore();
    }
    if(site.disposition==="hostile"&&site.scoutCharge>0){
     ctx.strokeStyle="#fcaf88";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(scout.x,scout.y-21);ctx.lineTo(scout.x,scout.y);ctx.stroke();
    }
   }
  }
  ctx.restore();
 }
 if(!event)return;
 const e=event,p=project(e.x,e.y);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
 if(e.stage==="warp-out"||e.stage==="warp-in"){
  renderWarp(ctx,p.x,p.y-110,41,e.t,e.stage,"main");
  for(const wing of e.wingmen||[]){
   const pos=escortPosition(e,wing),q=project(pos.x,pos.y);
   if(q&&Number.isFinite(q.x)&&Number.isFinite(q.y))
    renderWarp(ctx,q.x,q.y-85,26,e.t,e.stage,"scout");
  }
  return;
 }
 const opacity=e.stage==="depart"?Math.max(0,1-e.t/2.9):Math.min(1,.5+e.t);
 const skyDrop=e.stage==="approach"?Math.max(0,1-e.t/1.45)*470:0;
 ctx.save();ctx.globalAlpha=opacity;
 if(Array.isArray(e.wingmen))for(const wing of e.wingmen){
  const wingPos=escortPosition(e,wing);
  const w=project(wingPos.x,wingPos.y);
  if(!w||!Number.isFinite(w.x)||!Number.isFinite(w.y))continue;
  if(e.stage==="scan"&&(Number(wing.disabled)||0)<=0&&(wing.beam>0||wing.playerBeam>0))renderTractor(ctx,w.x,w.y,w.y-85,56+Math.min(26,(Number(wing.playerBeam)||0)*10),e.t);
  const disabled=(Number(wing.disabled)||0)>0;
  const craftY=w.y-85-skyDrop+(disabled?Math.sin(e.t*5+wing.dx)*5+13:0);
  renderSaucer(ctx,w.x,craftY,26,e.t+wing.dx*.02,"scout");
  if(disabled){
   // Canvas overlay is shared by 2D and WebGL: readable disabled state.
   ctx.save();ctx.translate(w.x,craftY);ctx.strokeStyle="#ffb56f";
   ctx.lineWidth=2.6;ctx.globalAlpha=opacity*(.65+.25*Math.sin(e.t*13));
   ctx.setLineDash([8,5]);ctx.beginPath();ctx.ellipse(0,0,32,13,-.15,0,Math.PI*2);ctx.stroke();
   ctx.setLineDash([]);
   for(let i=0;i<3;i++){
    const a=e.t*7+i*Math.PI*2/3;
    ctx.beginPath();ctx.moveTo(Math.cos(a)*19,Math.sin(a)*11);
    ctx.lineTo(Math.cos(a+.4)*33,Math.sin(a+.4)*19);
    ctx.lineTo(Math.cos(a-.15)*27,Math.sin(a-.15)*23);ctx.stroke();
   }
   ctx.font="bold 12px sans-serif";ctx.textAlign="center";
   ctx.fillStyle="#ffe6b6";ctx.strokeStyle="#251c20";ctx.lineWidth=3;
   const remaining=Math.ceil(Number(wing.disabled)||0)+"秒停止";
   ctx.strokeText(remaining,0,-38);ctx.fillText(remaining,0,-38);
   ctx.restore();
  }
 }
 if(e.stage==="scan"){
  if(e.lifts?.length){
   const lift=e.lifts[0],floor=project(lift.x,lift.y);
   if(floor&&Number.isFinite(floor.x)&&Number.isFinite(floor.y)){
    const origin=project(lift.spotX,lift.spotY);
    if(origin&&Number.isFinite(origin.x)&&Number.isFinite(origin.y))
     renderTractor(ctx,origin.x,floor.y,origin.y-104,Math.max(55,Math.abs(floor.x-origin.x)+38),e.t);
   }
  }else if(e.beam>0||e.npcBeam>0){
   // The beam now appears only with a real target, in both 2D and WebGL overlay.
   renderTractor(ctx,p.x,p.y,p.y-104,Math.min(94,55+Math.max(e.beam,e.npcBeam)*12),e.t);
  }
 }
 // Actual captured actor geometry ascends, shrinks and docks beneath the saucer.
 for(const lift of e.lifts||[]){
  const start=project(lift.x,lift.y),top=project(lift.spotX,lift.spotY);
  if(!start||!top||!Number.isFinite(start.x)||!Number.isFinite(top.x))continue;
  const progress=Math.max(0,Math.min(1,(Number(lift.seconds)||0)/(lift.duration||2.4)));
  const ease=progress*progress*(3-2*progress);
  // The victim visibly spirals inside the beam, then aligns with the hatch.
  const orbit=Math.sin(progress*Math.PI)*Math.sin(progress*Math.PI*5)*Math.max(5,(Number(lift.actor.r)||16)*.65);
  const sx=start.x+(top.x-start.x)*ease+orbit+Math.sin(e.t*13)*3*(1-ease);
  const sy=start.y+(top.y-102-start.y)*ease;
  const scale=Math.max(.045,1-.955*ease);
  if(lift.stone){ctx.save();ctx.filter="grayscale(1)";world.drawAbductee?.(ctx,lift.actor,sx,sy,scale,false);ctx.restore();
   ctx.save();ctx.translate(sx,sy);ctx.scale(scale,scale);ctx.fillStyle="#929a96";ctx.fillRect(-14,0,28,5);
   ctx.fillStyle="#d74740";ctx.beginPath();ctx.moveTo(-8,-13);ctx.lineTo(8,-13);ctx.lineTo(2,-4);ctx.fill();ctx.restore();
  }else if(world.drawAbductee){world.drawAbductee(ctx,lift.actor,sx,sy,scale,!!lift.player)}
  else{ctx.save();ctx.fillStyle="#cfeaf0";ctx.translate(sx,sy);ctx.scale(scale,scale);ctx.beginPath();ctx.ellipse(0,0,Math.max(6,lift.actor.r),Math.max(7,lift.actor.r*.55),0,0,Math.PI*2);ctx.fill();ctx.restore();}
 }

 // Layered saucer remains legible against night skies and mountain scenery.
 renderSaucer(ctx,p.x,p.y-110-skyDrop-(e.stage==="depart"?(e.departRise||0):0),41*(e.stage==="depart"?Math.max(.18,1-e.t*.29):1),e.t,"main");
 if(e.stage==="scan"&&(e.beam>0||e.npcBeam>0)){
  ctx.fillStyle=e.groupBeamStrength>1?"#ffbcee":"#fce6aa";
   ctx.fillRect(p.x-37,p.y-150,74*Math.min(1,Math.max(e.beam/playerLockTime(e),(e.npcBeam||0)/UFO_NPC_LOCK_TIME)),4);
   if(e.groupBeamStrength>1){ctx.font="bold 12px sans-serif";ctx.textAlign="center";
    ctx.fillText("編隊吸引 ×"+e.groupBeamStrength.toFixed(1),p.x,p.y-156);}
 }
 if(e.stage==="scan"&&world.P&&!e.lifts?.some(lift=>lift.player)){
  const lock=Math.max(e.beam||0,...(e.wingmen||[]).map(w=>w.disabled>0?0:w.playerBeam||0));
  if(lock>0){
   const at=project(world.P.x,world.P.y);
   if(at&&Number.isFinite(at.x)&&Number.isFinite(at.y)){
    const progress=Math.min(1,lock/playerLockTime(e));
    const y=at.y-40;
    ctx.lineWidth=5;ctx.strokeStyle="#17232d";ctx.beginPath();
    ctx.arc(at.x,y,12,0,Math.PI*2);ctx.stroke();
    ctx.lineWidth=3;ctx.strokeStyle=progress>.7?"#ff846b":"#ffe8a2";ctx.beginPath();
    ctx.arc(at.x,y,12,-Math.PI/2,-Math.PI/2+progress*Math.PI*2);ctx.stroke();
   }
  }
 }
 ctx.restore();
}
function draw(ctx,project,world){
 if(!world||world.mode!=="play")return;
 drawScene(ctx,project,world);drawBoneBursts(ctx,project,world);
}
// Death-card evidence: reproduce the saucers that really participated in this
// abduction using the identical game renderer, rather than relying on a distant
// offscreen frame captured after the 2.7-second exit flight.
function drawDeathCard(ctx,x,y,w,h){
 const shot=lastPlayerCapture;
 if(!shot)return false;
 const n=Math.max(1,Math.min(4,shot.craftCount||1));
 ctx.save();
 const glow=ctx.createLinearGradient(x,y,x,y+h);
 glow.addColorStop(0,"rgba(4,19,28,.73)");
 glow.addColorStop(.50,"rgba(5,23,33,.14)");
 glow.addColorStop(1,"rgba(9,22,29,.78)");
 ctx.fillStyle=glow;ctx.fillRect(x,y,w,h);
 const cx=x+w*.5,cy=y+h*.31;
 // The last victim was already fully absorbed. Draw no corpse on the ground.
 // The beam and original 3D-form saucer art explain the abduction cause.
 const beam=ctx.createLinearGradient(cx,cy,cx,y+h*.94);
 beam.addColorStop(0,"rgba(120,242,255,.76)");
 beam.addColorStop(1,"rgba(119,215,248,0)");
 ctx.fillStyle=beam;ctx.beginPath();
 ctx.moveTo(cx-21,cy+31);ctx.lineTo(cx+21,cy+31);
 ctx.lineTo(cx+w*.20,y+h*.96);ctx.lineTo(cx-w*.20,y+h*.96);
 ctx.closePath();ctx.fill();
 const radius=Math.min(w*.105,h*.26);
 if(n>1)for(let i=1;i<n;i++){
  const angle=Math.PI+Math.PI*(i/(n));
  const px=cx+Math.cos(angle)*w*.34;
  const py=cy+Math.sin(angle)*h*.08-h*.03;
  renderSaucer(ctx,px,py,radius*.70,shot.year+i,"scout");
 }
 renderSaucer(ctx,cx,cy,radius,shot.year,"main");
 ctx.restore();return true;
}
function resetWorld(){boneFlights.length=boneBursts.length=0;event=null;lastPlayerCapture=null;cooldown=0;encounterClock=0;history=[];traces=[];alienSites=[];persistTimer=0;try{localStorage.setItem(key,"[]")}catch(_){}persist();return true}
window.WildUFO={slashCraft,tick,draw,throwBone,drawDeathCard,resetTransient,resetWorld,summon,debugSummon,history:()=>history.slice(),abductions:()=>history.filter(h=>h.kind.startsWith("NPC誘拐:")||h.kind==="UFO捕獲"),traces:()=>traces.slice(),alienSites:()=>alienSites.slice(),saveState:()=>({event,cooldown,traces:traces.slice(-12),alienSites:alienSites.slice(-4)}),get active(){return event}};
})();
