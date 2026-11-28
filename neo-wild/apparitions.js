/* WILD RECLAIM: rare wandering apparitions, physical panic and persistent sightings. */
(function(){
"use strict";
const KEY="wild-reclaim-apparitions-v1", MAX=18;
let ghost=null, nextYear=0, sightings=[], persistClock=0;
let hallucinations=[], hallucinationCooldown=0, encounterClock=0;
const finite=n=>Number.isFinite(Number(n))?Number(n):0;
 const eraYear=y=>window.WildWorldClock?.eventYear?.(y)??y*3;
 const eventDelay=y=>window.WildWorldClock?.eventIntervalYears?.(y)??y/3;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(!s||typeof s!=="object")return;
 nextYear=Math.max(0,finite(s.nextYear));sightings=Array.isArray(s.sightings)?s.sightings.filter(x=>x&&Number.isFinite(x.x)&&Number.isFinite(x.y)).slice(-MAX):[];
 if(s.paceVersion!==3&&sightings.length){const last=Math.max(...sightings.map(h=>Math.max(0,finite(h.year))));nextYear=Math.max(last,last+Math.max(0,nextYear-last)/3);}
  const e=s.ghost;if(e&&["wander","manifest","fade"].includes(e.stage)&&Number.isFinite(e.x)&&Number.isFinite(e.y))ghost={x:e.x,y:e.y,originX:finite(e.originX),originY:finite(e.originY),t:Math.max(0,finite(e.t)),stage:e.stage,seed:finite(e.seed),fear:Math.max(0,finite(e.fear)),kind:["stalker","mimic","wraith"].includes(e.kind)?e.kind:"stalker",pulse:Math.max(0,finite(e.pulse))};
 }catch(_){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({paceVersion:3,ghost,nextYear,sightings:sightings.slice(-MAX)}))}catch(_){}}
function record(kind,year,x,y){sightings.push({kind,year,x:Math.round(x),y:Math.round(y)});sightings=sightings.slice(-MAX);save()}
function summon(x,y,year=50/3){if(!Number.isFinite(x)||!Number.isFinite(y))return false;
 ghost={x,y,originX:x,originY:y,t:0,stage:"wander",seed:Math.random()*6.28,fear:0,kind:["stalker","mimic","wraith"][Math.floor(Math.random()*3)],pulse:0};
 nextYear=Math.max(nextYear,year+eventDelay(6));save();return true}
function wildTarget(m){
 return m&&m.hp>0&&!m.dead&&!m.companion&&!m.ownedId&&!m.releasedId&&!m.wildReleaseId&&
  !m.squadIndividualId&&!m.releasedIndividualId&&!m.bossIndividualId&&!m.strongBoss;
}
function tick(dt,w){
 if(!w||!w.P||w.mode!=="play"||!Number.isFinite(dt)||dt<=0)return;
 const {P,mobs}=w,year=Math.max(0,finite(w.worldYear??w.elapsed/120));
  // No natural ghost possession or cross-world ghost before YEAR10.
  if(year<10&&!window.WildDebugSandbox?.active){
   const previousThreat=!!ghost||hallucinations.length>0;
   ghost=null;hallucinations=[];encounterClock=0;hallucinationCooldown=0;
   if((Number(P.ghostPossessedUntil)||0)>0)P.ghostPossessedUntil=0;
   if(previousThreat)save();
   return;
  }

 persistClock+=dt;if(persistClock>=3){persistClock=0;save()}
 hallucinationCooldown=Math.max(0,hallucinationCooldown-dt);
 hallucinations=hallucinations.filter(h=>(h.life-=dt)>0);
 if(!ghost){
  // Schedule a nearby encounter by active-play seconds, not a rare
  // lottery locked behind 45 event-era years.
  encounterClock+=dt;
  if((Number(w.elapsed)||0)<25||encounterClock<70||(year<nextYear&&encounterClock<115))return;
  const phase=Math.random()*Math.PI*2;
  let spot=null;
  for(let i=0;i<16;i++){
   const a=phase+i*Math.PI/8,r=125+(i%3)*24;
   const test={x:Math.max(45,P.x+Math.cos(a)*r),y:Math.max(45,P.y+Math.sin(a)*r)};
   if(!w.lineBlocked?.(P,test)){spot=test;break}
  }
  if(!spot)return;
  summon(spot.x,spot.y,year);encounterClock=0;
  w.notify?.("近くに亡霊が現れた！ 隠れるか反撃しろ");return;
 }
 const g=ghost;g.t+=dt;g.pulse=Math.max(0,finite(g.pulse)-dt);
 if(g.stage==="wander"){
  const a=g.seed+g.t*.38;g.x+=Math.cos(a)*dt*12;g.y+=Math.sin(a)*dt*12;
  if(g.t>4){g.stage="manifest";g.t=0;w.notify("冷たい気配が近づいてくる…")}
 }else if(g.stage==="manifest"){
  const d=distance(g,P),blocked=!!w.lineBlocked?.(P,g);
  // Blocked pursuit rematerializes in an open lane. Possession still
  // requires direct visibility and never passes through solid cover.
  if(!P.hidden&&d<520){
   const speed=g.kind==="wraith"?96:g.kind==="mimic"?86:(d<85?66:92);
   if(!blocked){
    g.blockedFor=0;
    const step=Math.min(Math.max(0,d-28),speed*dt);
    if(d>1){g.x+=(P.x-g.x)/d*step;g.y+=(P.y-g.y)/d*step}
   }else{
    g.blockedFor=Math.max(0,finite(g.blockedFor))+dt;
    if(g.blockedFor>2.1&&g.pulse<=0){
     const phase=g.seed+g.t*.65;
     for(let i=0;i<12;i++){
      const angle=phase+i*Math.PI/6;
      const target={x:Math.max(45,P.x+Math.cos(angle)*92),y:Math.max(45,P.y+Math.sin(angle)*92)};
      if(w.lineBlocked?.(P,target))continue;
      hallucinations.push({x:g.x,y:g.y,life:1.6,maxLife:1.6,seed:g.seed});
      hallucinations=hallucinations.slice(-3);
      g.x=target.x;g.y=target.y;g.blockedFor=0;g.pulse=5;
      w.notify?.("亡霊が影から近くに現れた！");
      w.onEvent?.("ghost-shadow-approach",{year,x:g.x,y:g.y});break;
     }
    }
   }
  }else g.blockedFor=0;
  // Timed counterplay: a directed species attack can repel a manifested spirit.
  // No new UI is needed; the existing attack and special-action inputs apply.
  g.repulseCooldown=Math.max(0,finite(g.repulseCooldown)-dt);
  const striking=(finite(P.swing)>.015||finite(P.attackAction)>.12||finite(P.specialVisual)>.10);
  const special=(finite(P.specialVisual)>.10||finite(P.specialWindup)>.02);
  const strikeRange=special?135:Math.max(55,finite(P.r)*2.9);
  const towardX=g.x-P.x,towardY=g.y-P.y,reach=Math.hypot(towardX,towardY)||1;
  const facing=(towardX*Math.cos(finite(P.dir))+towardY*Math.sin(finite(P.dir)))/reach;
  if(g.repulseCooldown<=0&&striking&&reach<strikeRange&&facing>(special?.12:.55)&&!w.lineBlocked?.(P,g)){
   g.repulseCooldown=special?7:4;
   g.fear=0;
   const shove=special?145:85;
   const tx=g.x+towardX/reach*shove,ty=g.y+towardY/reach*shove;
   if(!w.lineBlocked?.(g,{x:tx,y:ty})){g.x=tx;g.y=ty;}
   g.t+=special?8:3;
   if(special){g.stage="fade";g.t=0;}
   w.notify?.(special?"固有技で亡霊を退散させた！":"攻撃で亡霊を押し返した！");
   w.onEvent?.("ghost-repelled",{year,kind:g.kind,special,x:g.x,y:g.y});
  }
  const near=distance(g,P),exposed=!P.hidden&&!w.lineBlocked?.(P,g)&&near<66;
  if(exposed){
   g.fear=Math.min(3,g.fear+dt);
   if(g.fear>=1.15 && !(P.ghostPossessedUntil>0)){
    const duration=g.kind==="wraith"?6:g.kind==="mimic"?5.2:4.8;
    P.ghostPossessedUntil=duration;
    P.ghostWanderAngle=Math.random()*Math.PI*2;
    P.ghostWanderClock=0;
    P.hauntedTime=Math.max(finite(P.hauntedTime),duration);
    g.stage="fade";g.t=0;
    w.onPossession?.(duration,g.kind);
    w.notify("霊に乗り移られた！ 操作不能");
    w.onEvent?.("ghost-possession",{year,kind:g.kind,duration});
   }
  }else g.fear=Math.max(0,g.fear-dt*1.7);
  // Prolonged exposure produces phantom silhouettes, never real enemies.
  // Cover and hiding halt new hallucinations, so evasion remains actionable.
  if(exposed&&g.fear>.8&&hallucinationCooldown<=0){
   hallucinationCooldown=(g.kind==="mimic"?1.2:2.8)+Math.random()*2;
   const a=Math.random()*Math.PI*2, radius=65+Math.random()*100;
   hallucinations.push({x:P.x+Math.cos(a)*radius,y:P.y+Math.sin(a)*radius,life:2.8,maxLife:2.8,seed:Math.random()*6.28});
   hallucinations=hallucinations.slice(-3);
   w.notify("視界に幻影が現れた");w.onEvent?.("ghost-hallucination",{year});
  }

  // The stalker hunts by disappearing into the player's blind side. It cannot
  // phase through a wall, enter the player's cover, or teleport on top of them.
  if(g.kind==="stalker"&&g.pulse<=0&&!P.hidden&&near>125&&near<330){
   const facing=Number.isFinite(P.dir)?P.dir:Math.atan2(P.y-g.y,P.x-g.x);
   const side=Math.sin(g.seed+g.t*1.3)>0?1:-1;
   const a=facing+Math.PI+side*.56;
   const target={x:P.x+Math.cos(a)*112,y:P.y+Math.sin(a)*112};
   if(!w.lineBlocked?.(P,target)&&!w.lineBlocked?.(g,target)){
    hallucinations.push({x:g.x,y:g.y,life:2.5,maxLife:2.5,seed:g.seed});
    hallucinations=hallucinations.slice(-3);
    g.x=target.x;g.y=target.y;g.pulse=7.8;g.fear=0;
    w.onEvent?.("ghost-shadow-step",{year,x:g.x,y:g.y});
    w.notify?.("背後から冷たい視線を感じる…");
   }
  }
  // Wraiths sap stamina before taking control. Hiding and solid walls
  // prevent this; the drain has a strict rate and cannot kill the player.
  if(g.kind==="wraith"&&exposed&&!(P.ghostPossessedUntil>0)){
   const drain=Math.min(Math.max(0,finite(P.sp)),dt*4.5);
   P.sp=Math.max(0,finite(P.sp)-drain);
   P.hauntedTime=Math.max(finite(P.hauntedTime),1.2);
  }
  // A wraith haunts one ordinary wild animal. Owned/released individuals are protected.
  if(g.kind==="wraith"&&g.pulse<=0){
   const candidates=(mobs||[]).filter(m=>wildTarget(m)&&distance(m,g)<125);
   candidates.sort((a,b)=>distance(a,g)-distance(b,g));
   const victim=candidates[0];
   if(victim&&!w.lineBlocked?.(victim,g)){
    g.pulse=5.5;
    victim.hauntedTime=Math.max(finite(victim.hauntedTime),3.2);
    victim.flee=Math.max(finite(victim.flee),3.2);
    victim.alert=Math.max(finite(victim.alert),3.2);
    victim.lastX=g.x;victim.lastY=g.y;
    // A possessed wild animal actively breaks away from the spirit; the existing
    // navigation AI continues handling walls, water and later movement.
    const fleeAngle=Math.atan2(victim.y-g.y,victim.x-g.x);
    const fleeSpeed=Math.max(85,Math.hypot(finite(victim.vx),finite(victim.vy)));
    victim.dir=fleeAngle;
    victim.vx=Math.cos(fleeAngle)*fleeSpeed;
    victim.vy=Math.sin(fleeAngle)*fleeSpeed;
    victim.hp=Math.max(1,victim.hp-Math.min(5,Math.max(1,victim.hp*.08)));
    w.onEvent?.("ghost-animal-haunt",{year,x:victim.x,y:victim.y,species:victim.type||victim.species||"unknown"});
    w.notify?.("亡霊が野生動物に取り憑いた！");
   }
  }
  // A mimic changes position, leaving a short-lived phantom decoy.
  if(g.kind==="mimic"&&g.pulse<=0&&near<260&&!P.hidden){
   const angle=g.seed+g.t*2.7,tx=P.x+Math.cos(angle)*125,ty=P.y+Math.sin(angle)*125;
   if(!w.lineBlocked?.({x:tx,y:ty},g)){
    hallucinations.push({x:g.x,y:g.y,life:3.4,maxLife:3.4,seed:g.seed});
    hallucinations=hallucinations.slice(-3);
    g.x=tx;g.y=ty;g.pulse=5;
    w.onEvent?.("ghost-mimic",{year,x:g.x,y:g.y});
   }
  }
  // The mimic projects a false predator call: nearby ordinary wildlife scatters,
  // while strong bosses and owned/released animals remain unaffected.
  if(g.kind==="mimic"&&g.stage==="manifest"&&g.pulse>0&&g.pulse<4.8){
   for(const m of mobs||[]){
    if(!wildTarget(m)||!Number.isFinite(m.x)||!Number.isFinite(m.y))continue;
    const d=distance(m,g);if(d>230||w.lineBlocked?.(m,g))continue;
    m.flee=Math.max(finite(m.flee),2.4);
    m.alert=Math.max(finite(m.alert),2.4);
    m.lastX=g.x;m.lastY=g.y;
   }
  }
  // Nearby animals react in their existing flee/navigation AI rather than visual-only effects.
  for(const m of mobs||[]){
   // Never override the movement of owned, permanently released, or boss animals.
   // Walls also block the panic stimulus, consistent with the possession rules.
   if(!wildTarget(m)||!Number.isFinite(m.x)||!Number.isFinite(m.y)||distance(m,g)>150||w.lineBlocked?.(m,g))continue;
   const a=Math.atan2(m.y-g.y,m.x-g.x);
   m.flee=Math.max(finite(m.flee),1.6);m.alert=Math.max(finite(m.alert),1.5);
   m.lastX=g.x;m.lastY=g.y;m.wander=0;
   m.dir=a;
   const escapeSpeed=Math.max(70,Math.hypot(finite(m.vx),finite(m.vy)));
   m.vx=Math.cos(a)*escapeSpeed;m.vy=Math.sin(a)*escapeSpeed;
  }
  if(g.t>34||distance(g,P)>850){g.stage="fade";g.t=0}
 }else if(g.t>2){record("亡霊遭遇",year,g.x,g.y);ghost=null;nextYear=year+eventDelay(8+Math.random()*15);save()}
}
const spiritPortraits=new Map();
function portrait(kind){
 if(spiritPortraits.has(kind))return spiritPortraits.get(kind);
 const tile=document.createElement("canvas");tile.width=216;tile.height=240;
 const c=tile.getContext("2d");c.scale(2,2);c.translate(54,67);
 const wraith=kind==="wraith",mimic=kind==="mimic";
 const ice=wraith?"#cab9ff":mimic?"#acd9ba":"#bbdbea";
 function shape(path,fill,stroke,width=1){
  const outline=new Path2D(path);
  if(fill){c.fillStyle=fill;c.fill(outline);}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(outline);}
 }
 function wash(x,y,endX,endY,stops){
  const g=c.createLinearGradient(x,y,endX,endY);
  stops.forEach(([at,col])=>g.addColorStop(at,col));return g;
 }
 c.lineJoin="round";c.lineCap="round";
 const mantle=wash(-17,-35,19,41,[[0,ice],[.25,"#56616c"],[.48,"#18232d"],[.72,"#414b59"],[1,"#35435b00"]]);
 shape("M-9 -28 Q-19 -26 -26 -12 Q-28 0 -39 15 Q-28 14 -19 4 Q-22 20 -30 32 Q-18 29 -9 13 Q-12 34 -20 46 Q-7 39 1 22 Q0 38 7 46 Q10 30 15 19 Q22 26 35 27 Q22 16 25 1 Q32 9 41 7 Q28 -6 23 -19 Q17 -28 6 -29 Z",mantle);
 for(let i=0;i<17;i++){
  const x=-22+i*2.7,y=-23+Math.abs(i-8)*.9;
  c.strokeStyle=i%3===0?"#c8e0e866":"#1219248c";c.lineWidth=i%3===0?.7:1.6;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-4,y+11,x+6,3,x*.89-8+Math.sin(i)*8,18+i%5*4);c.stroke();
 }
 // Hinged wrists and tapered, individually curled fingers.
 for(const side of [-1,1]){
  c.save();c.scale(side,1);if(side===1)c.rotate(wraith?-.44:-.16);
  shape("M17 -18 Q23 -20 25 -10 L29 0 Q32 -2 32 -8 L34 -10 Q36 -4 33 3 L30 8 Q24 10 22 4 L21 -5 Q17 -3 13 -6 Z",wash(18,-12,32,7,[[0,"#171d2c"],[.6,"#73818a"],[1,ice]]));
  for(let j=0;j<4;j++){
   const x=26+j*2.2,y=4-j*.65;c.strokeStyle=j%2?ice:"#a1a9ae";c.lineWidth=1.25-j*.1;
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+2,y+6,x+6+j,y+3,x+6+j,y-2-j*1.35);c.stroke();
  }c.restore();
 }
 c.save();c.translate(-1,-1);c.rotate(mimic?.16:wraith?-.11:-.19);
 if(!mimic&&!wraith)for(const side of [-1,1]){
  c.save();c.scale(side,1);shape("M8 -44 C13 -46 17 -52 18 -61 Q17 -54 14 -53 L13 -61 Q11 -49 6 -48 Z","#9aa8ac");c.restore();
 }
 const hair=wash(-17,-45,16,-14,[[0,ice],[.19,"#596773"],[.54,"#111726"],[.8,"#242635"],[1,"#6b7282"]]);
 shape("M-15 -26 C-24 -45 -15 -56 -1 -55 Q15 -58 20 -42 Q22 -32 18 -23 Q16 -16 22 -6 Q12 -8 8 -17 Q2 -13 -4 -14 Q-11 -13 -18 -6 Q-15 -19 -15 -26 Z",hair);
 const bone=wash(-12,-45,12,-22,[[0,"#fff1da"],[.28,"#dbd4bb"],[.55,"#aab4b0"],[.77,"#74818b"],[1,"#30323d"]]);
 shape("M-11 -46 Q-6 -52 3 -50 Q13 -49 14 -42 Q16 -36 11 -32 L10 -25 Q6 -22 2 -17 Q-3 -16 -6 -23 L-10 -29 Q-16 -34 -13 -41 Z",bone);
 shape("M-12 -38 Q-8 -41 -2 -37 Q-4 -31 -9 -33 Q-12 -34 -12 -38 Z","#171b25");
 shape("M2 -38 Q9 -43 13 -40 Q12 -34 4 -33 Z","#171b25");
 shape("M0 -37 Q-2 -30 -4 -28 L1 -29 L2 -27",null,"#535a61",.95);
 shape(wraith?"M-5 -25 Q1 -31 6 -28 Q7 -21 2 -18 Q-3 -17 -5 -25 Z":mimic?"M-9 -29 Q-1 -24 10 -32 Q5 -22 1 -22 Q-5 -23 -9 -29 Z":"M-6 -26 Q1 -29 6 -27 L2 -21 Q-3 -20 -6 -26 Z","#27212b");
 shape("M-11 -40 Q-7 -44 -2 -40 M3 -40 Q8 -45 12 -43 M-11 -31 L-7 -29",null,"#e7e3d1",.95);
 shape("M4 -50 L2 -46 L4 -44 L1 -42 M10 -31 L7 -28",null,"#5d646a",.7);
 // One eye catches the light. The rest of the sockets stay hollow.
 shape("M5 -37 Q7 -39 9 -38 L7 -36 Z",wraith?"#f6ad98":"#f3f5c8");
 shape("M-16 -39 Q-18 -57 0 -54 Q7 -55 11 -51 Q-4 -48 -6 -39 Q-10 -32 -15 -28 Q-12 -36 -12 -41 Z",hair);
 shape("M-2 -53 Q-7 -46 -8 -38 Q-11 -29 -19 -22 Q-13 -32 -13 -39 Q-13 -48 -9 -51 Z","#313843");
 shape("M6 -52 Q-1 -47 -2 -39 Q-3 -33 -8 -31 Q-4 -37 -5 -41 Q-5 -47 0 -51 Z","#202733");
 shape("M-13 -46 Q-15 -38 -14 -34 Q-14 -23 -23 -16 M1 -51 Q-5 -44 -5 -39",null,"#879396",.65);
 if(mimic){
  shape("M8 -42 Q15 -48 21 -40 L20 -32 L16 -27 L11 -31 Z",bone);
  shape("M12 -38 L18 -39 Q17 -35 13 -35 Z M14 -32 L18 -34 L16 -31 Z","#272832");
 }
 c.restore();spiritPortraits.set(kind,tile);return tile;
}
function spiritFigure(ctx,kind,t,scale=1){
 const image=portrait(kind),sway=Math.sin(t*.72);
 ctx.save();ctx.rotate(sway*.045);ctx.scale(scale,scale);
 // The shroud trails the body; the head holds still between uneven tilts.
 ctx.strokeStyle=kind==="wraith"?"#ba9dde88":"#afc9cb88";ctx.lineWidth=1.2;
 for(let i=0;i<4;i++){
  const x=(i-1.4)*9,wave=Math.sin(t+i)*7;
  ctx.beginPath();ctx.moveTo(x,5);ctx.bezierCurveTo(x-8,21,x+wave,32,x-10+wave,41+i%2*6);ctx.stroke();
 }
 ctx.drawImage(image,-54,-67,108,120);ctx.restore();
}
function draw(ctx,project,w){
 if(!w||w.mode!=="play")return;
 ctx.save();
 for(const h of hallucinations){
  const v=project(h.x,h.y);if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y))continue;
  const alpha=Math.max(0,Math.min(.4,h.life/h.maxLife*.38));
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(v.x,v.y-17+Math.sin(h.life*6+h.seed)*4);
  spiritFigure(ctx,ghost?.kind||"mimic",h.life*3+h.seed,.76);ctx.restore();
 }
 ctx.restore();
 // The spirit remains visible as an aura after it enters the player's body.
 if(w.P?.ghostPossessedUntil>0){
  const p=project(w.P.x,w.P.y);
  if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){
   const pulse=.45+.25*Math.sin(Date.now()*.009);
   ctx.save();ctx.globalAlpha=pulse;ctx.strokeStyle="#b9dcff";ctx.shadowColor="#a4e6ff";ctx.shadowBlur=19;ctx.lineWidth=2;
   ctx.beginPath();ctx.ellipse(p.x,p.y-20,19,31,0,0,Math.PI*2);ctx.stroke();
   ctx.lineWidth=1;ctx.globalAlpha=pulse*.55;ctx.beginPath();ctx.ellipse(p.x,p.y-20,26,39,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
 }
 if(!ghost)return;
 const g=ghost,q=project(g.x,g.y);if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;
 const alpha=g.stage==="fade"?Math.max(0,1-g.t/2):g.stage==="wander"?.30:.82;
 const t=g.t*3+g.seed,bob=Math.sin(t)*4;
 ctx.save();ctx.translate(q.x,q.y-16);ctx.globalAlpha=alpha;
 ctx.save();ctx.translate(0,bob);spiritFigure(ctx,g.kind,t,1.04);ctx.restore();
 if(g.stage==="manifest"){
  ctx.globalAlpha=alpha;ctx.textAlign="center";ctx.font="bold 12px sans-serif";ctx.fillStyle="#effaff";
  if(g.fear>0){
   const progress=Math.min(1,g.fear/1.15);
   ctx.fillStyle="#24313f";ctx.fillRect(-21,-83+bob,42,5);
   ctx.fillStyle=progress>.7?"#ffb093":"#b9e6ff";ctx.fillRect(-21,-83+bob,42*progress,5);
  }
  ctx.fillStyle="#effaff";ctx.fillText(g.kind==="wraith"?"憑依霊":g.kind==="mimic"?"幻惑霊":"亡霊",0,-65+bob);
 }
 ctx.restore();
}
load();
window.WildApparitions={tick,draw,summon,history:()=>sightings.slice(),saveState:()=>({ghost,nextYear,sightings:sightings.slice(-MAX)}),get active(){return ghost},resetWorld(){ghost=null;nextYear=0;sightings=[];persistClock=0;hallucinations=[];hallucinationCooldown=0;encounterClock=0;save();return true;},debugClear(){ghost=null;hallucinations=[];hallucinationCooldown=0;save();return true;},get hallucinationCount(){return hallucinations.length}};
})();