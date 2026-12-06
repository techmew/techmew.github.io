/* WILD RECLAIM: persistent local earthquake and fallen-tree ecology. */
(function(){
"use strict";
const KEY="wild_reclaim_disasters_v1",MAX=12,PACE=3,MAX_SIMULTANEOUS=2;
// Only disaster events and recovery are compressed; the world year and animal lifespans remain unchanged.
const eventDelay=years=>window.WildWorldClock?.eventIntervalYears?.(years)??years/PACE;
const retryDelay=()=>eventDelay(1);
 // A progressively less stable world: schedule attempts get closer with age,
 // but two simultaneous warnings/events is still the global safety limit.
 // World year is P.elapsed/120, not the accelerated disaster event year.
 const FLOOD_ADAPTED=new Set(["frog","giantTreeFrog","pacmanFrog","otter","hippo","crocodile","carp","penguin","giantCrocodile","giantHippo","giantAnaconda"]);
 const hazardIntensity=year=>year>=100?2.75:year>=75?2.25:year>=50?1.8:year>=25?1.35:1;
 const evolvingDelay=(years,year)=>Math.max(eventDelay(2.3),eventDelay(years)/hazardIntensity(year));
let events=[],nextYear=eventDelay(5+Math.random()*10),warning=null,lastYear=0;
let seismicSeconds=0,seismicPhase=0;
let nextFloodYear=eventDelay(6+Math.random()*9),floodWarning=null,history=[];
let nextFireYear=eventDelay(7+Math.random()*8),fireWarning=null;
// Meteor impacts become permanent terrain scars, kept outside temporary disaster slots.
let nextMeteorYear=Math.max(17,eventDelay(60+Math.random()*70)),meteorWarning=null,craters=[];
let nextSlideYear=eventDelay(12+Math.random()*16),slideWarning=null;
const MAX_CRATERS=96;

 // Stable giant tree landmarks: position is fixed; the quake victim is random.
 const TREE_SITES=[];
 for(const x of [810,1040,1660,1910,2580,2790,3620,3880,4820,5060,5870,6740,7780])
  for(const y of [3220,3460,4210,4450,5210,5390])
   TREE_SITES.push({id:"tree-"+x+"-"+y,x,y,scale:3});
 const siteHash=t=>{const v=Math.sin(t.x*.02171+t.y*.03713)*41392.31;return v-Math.floor(v)};
 let worldTrees=null;
 function ensureTrees(api){
  if(worldTrees)return worldTrees;
  if(!api?.WORLD)return [];
  const {WORLD,roadsX=[],roadsY=[],buildings=[]}=api;
  const possible=TREE_SITES.filter(t=>t.x>230&&t.y>230&&t.x<WORLD.w-400&&t.y<WORLD.h-320&&
   !roadsX.some(v=>Math.abs(t.x-v)<185)&&!roadsY.some(v=>Math.abs(t.y-v)<185)&&
   !buildings.some(b=>t.x>b.x-150&&t.x<b.x+b.w+150&&t.y>b.y-150&&t.y<b.y+b.h+150))
   .sort((a,b)=>siteHash(a)-siteHash(b));
  worldTrees=[];
  for(const site of possible){
   if(worldTrees.length>=16)break;
   if(worldTrees.some(t=>Math.hypot(t.x-site.x,t.y-site.y)<460))continue;
   worldTrees.push(site);
  }
  return worldTrees;
 }
 function standingTrees(year=lastYear){
  return (worldTrees||[]).filter(t=>!events.some(e=>e.kind==="fallen_tree"&&e.treeId===t.id&&active(e,year)));
 }
 function fallingAngle(site,api){
  const roadX=api.roadsX||[],roadY=api.roadsY||[],buildings=api.buildings||[];
  for(let i=0;i<12;i++){
   const a=Math.random()*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
   let safe=true;
   for(let j=1;j<=6;j++){
    const x=site.x+c*j*50,y=site.y+s*j*50;
    if(x<130||y<130||x>api.WORLD.w-130||y>api.WORLD.h-130||
     roadX.some(v=>Math.abs(x-v)<96)||roadY.some(v=>Math.abs(y-v)<96)||
     buildings.some(b=>x>b.x-45&&x<b.x+b.w+45&&y>b.y-45&&y<b.y+b.h+45)){safe=false;break;}
   }
   if(safe)return a;
  }
  return null;
 }

const finite=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
function restore(){
 try{const x=JSON.parse(localStorage.getItem(KEY)||"null");if(!x)return;
 events=Array.isArray(x.events)?x.events.filter(e=>e&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.year)).slice(-MAX):[];
 nextYear=Math.max(0,finite(x.nextYear,eventDelay(5)));lastYear=Math.max(0,finite(x.lastYear,0));
 warning=x.warning&&Number.isFinite(x.warning.x)?x.warning:null;
 nextFloodYear=Math.max(0,finite(x.nextFloodYear,eventDelay(6)));
 floodWarning=x.floodWarning&&Number.isFinite(x.floodWarning.x)&&Number.isFinite(x.floodWarning.y)?x.floodWarning:null;
 history=Array.isArray(x.history)?x.history.filter(e=>e&&Number.isFinite(e.year)&&["fallen_tree","fissure","flood","wildfire","meteor","landslide"].includes(e.kind)).slice(-60):[];
 nextFireYear=Math.max(0,finite(x.nextFireYear,eventDelay(7)));
 fireWarning=x.fireWarning&&Number.isFinite(x.fireWarning.x)&&Number.isFinite(x.fireWarning.y)?x.fireWarning:null;
 nextMeteorYear=Math.max(17,finite(x.nextMeteorYear,Math.max(17,eventDelay(65))));
 meteorWarning=x.meteorWarning&&Number.isFinite(x.meteorWarning.x)&&Number.isFinite(x.meteorWarning.y)&&Number.isFinite(x.meteorWarning.seconds)?x.meteorWarning:null;
 craters=Array.isArray(x.craters)?x.craters.filter(e=>e?.kind==="meteor"&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.year)&&e.year>=0&&Number.isFinite(e.radius)&&e.radius>=24&&e.radius<=140).slice(0,MAX_CRATERS):[];
 nextSlideYear=Math.max(0,finite(x.nextSlideYear,lastYear+eventDelay(10)));
 slideWarning=x.slideWarning&&Number.isFinite(x.slideWarning.x)&&Number.isFinite(x.slideWarning.y)&&Number.isFinite(x.slideWarning.seconds)&&x.slideWarning.seconds>0?x.slideWarning:null;
 // Legacy schedules are converted once; old disasters, world age and history are not rewritten.
 if(x.paceVersion!==PACE){
  const migrate=due=>lastYear+Math.max(retryDelay(),Math.max(0,due-lastYear)/PACE);
  nextYear=migrate(nextYear);nextFloodYear=migrate(nextFloodYear);nextFireYear=migrate(nextFireYear);
  // Meteor scheduling is a new optional field; its modern default is already compressed.
  if(x.nextMeteorYear!=null)nextMeteorYear=Math.max(17,migrate(nextMeteorYear));
  if(x.nextSlideYear!=null)nextSlideYear=migrate(nextSlideYear);
 }
 }catch(_){}
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({paceVersion:PACE,events,nextYear,lastYear,warning,nextFloodYear,floodWarning,nextFireYear,fireWarning,nextMeteorYear,meteorWarning,craters,nextSlideYear,slideWarning,history}));}catch(_){}}
function active(e,year){return year>=e.year&&(e.permanent||year-e.year<e.duration);}
function canSchedule(year){return events.filter(e=>active(e,year)).length+(warning?1:0)+(floodWarning?1:0)+(fireWarning?1:0)+(meteorWarning?1:0)+(slideWarning?1:0)<MAX_SIMULTANEOUS;}
const recoveryYears=e=>e.paceVersion===PACE?eventDelay(7):7;
const leafYears=e=>e.paceVersion===PACE?eventDelay(4):4;
function fallenAngle(e){
 const seed=Math.sin(e.x*.031+e.y*.067)*43758.5453;
 return Number.isFinite(e.angle)?e.angle:-.48+((seed-Math.floor(seed))-.5)*.74;
}
// The same cross sections form the visible banks and the walkable-ground boundary.
const ruptureCache=new WeakMap();
function rupture(e){
 let shape=ruptureCache.get(e);if(shape)return shape;
 const angle=e.angle||0,c=Math.cos(angle),s=Math.sin(angle),length=e.length||110,width=e.width||14;
 const sections=[],faces=[];
 let seed=(Math.round(e.x)*73856093^Math.round(e.y)*19349663)>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const point=(u,v,z)=>[e.x+c*u-s*v,e.y+s*u+c*v,z];
 for(let i=0;i<=12;i++){
  const t=i/12,u=(t-.5)*length,taper=Math.sin(t*Math.PI)**.67;
  const mid=(Math.sin(t*8)*.55+(rand()-.5)*1.1)*width*taper;
  const lo=mid-width*(.72+rand()*.4)*taper,hi=mid+width*(.78+rand()*.35)*taper;
  const row=[point(u,lo-taper*3,3),point(u,lo,4+taper*2),point(u,lo+(hi-lo)*.28,2.6),
   point(u,hi-(hi-lo)*.16,2.6),point(u,hi,3.8),point(u,hi+taper*2,3)];
  sections.push({u,mid,lo,hi,row});
  if(i){
   const prev=sections[i-1].row,colors=["#9a8064",i%3?"#655042":"#765f4c","#17171a",i%2?"#332d2a":"#413630","#796450"];
   for(let j=0;j<5;j++)faces.push({section:i,points:[prev[j],row[j],row[j+1],prev[j+1]],color:colors[j]});
   if(i%3===2){
    const side=i%2?1:-1,bank=side>0?hi:lo,tip=bank+side*(width*.7+rand()*8);
    faces.push({section:i,points:[point(u-5,bank,3.2),point(u+2,bank,3.2),point(u+10,tip,3.2)],color:"#4b423a"});
    const shard=tip+side*(1+i%3),lip=point(u+1,shard,3.4);
    faces.push({section:i,points:[lip,point(u+6,shard+side*2,4.8),point(u+9,shard-side*2,3.4)],color:"#907960"});
    faces.push({section:i,points:[lip,point(u+9,shard-side*2,3.4),point(u+6,shard-side*3,3)],color:"#5b5045"});
    faces.push({section:i,points:[point(u+10,tip,3.2),point(u+8,tip-side*2,3.2),point(u+18,tip+side*4,3.2)],color:"#574c40"});
   }
  }
 }
 shape={c,s,length,sections,faces};ruptureCache.set(e,shape);return shape;
}
function openSections(e,year){
 return Number.isFinite(e.openAt)?Math.max(0,Math.min(12,Math.floor((year*120-e.openAt)*9))):12;
}
function fissureGap(e,x,y,year){
 const d=rupture(e),dx=x-e.x,dy=y-e.y,u=dx*d.c+dy*d.s,v=dy*d.c-dx*d.s;
 const f=(u/d.length+.5)*12;
 if(year!==undefined&&(openSections(e,year)===0||f>openSections(e,year)))return Infinity;
 if(f<0||f>12)return Math.hypot(Math.max(0,Math.abs(u)-d.length/2),v);
 const i=Math.min(11,Math.floor(f)),t=f-i,a=d.sections[i],b=d.sections[i+1];
 return Math.max(a.lo+(b.lo-a.lo)*t-v,v-a.hi-(b.hi-a.hi)*t);
}
function fallAt(p,year){
 if(!p||p.hp<=0||p.flying||p.jumpTime>0||p.fallTime>0||(p.groundZ||0)>2||(p.jumpHeight||0)>4)return false;
 for(const e of events)if(e.kind==="fissure"&&active(e,year)&&Math.abs(p.x-e.x)<(e.length||110)&&Math.abs(p.y-e.y)<(e.length||110)&&fissureGap(e,p.x,p.y,year)<-.2){
  const d=rupture(e),along=(p.x-e.x)*d.c+(p.y-e.y)*d.s;
  const f=Math.max(0,Math.min(12,(along/d.length+.5)*12)),i=Math.min(11,Math.floor(f));
  const mid=d.sections[i].mid+(d.sections[i+1].mid-d.sections[i].mid)*(f-i);
  p.fissureFall={fromX:p.x,fromY:p.y,toX:e.x+d.c*along-d.s*mid,toY:e.y+d.s*along+d.c*mid};
  p.hp=0;p.deathReason="fissure";return true;
 }
 return false;
}
function logContact(e,x,y,r){
 const a=fallenAngle(e),c=Math.cos(a),s=Math.sin(a),size=e.scale===3?3:1,along=(x-e.x)*c+(y-e.y)*s;
 const n=Math.max(-43*size,Math.min(56*size,along)),radius=(13-(n/size+43)/33)*size;
 return Math.hypot(x-e.x-n*c,y-e.y-n*s)<r+radius;
}
function vault(p,dir,year,distance){
 const c=Math.cos(dir),s=Math.sin(dir);
 for(const e of events)if(e.kind==="fallen_tree"&&active(e,year)&&Math.hypot(e.x-p.x,e.y-p.y)<340){
  let entry=-1;
  for(let d=0;d<=Math.max(185,distance);d+=4){
   if(logContact(e,p.x+c*d,p.y+s*d,p.r)){if(entry<0)entry=d}
   else if(entry>=0)return {x:e.x,y:e.y,distance:Math.max(distance,d+8),height:e.scale===3?88:44};
   if(entry<0&&d>38)break;
  }
 }
 return null;
}
function slideGap(e,x,y,r=0){
 return Math.hypot((x-e.x)/(Math.max(24,e.rx||70)+Math.max(0,r)),
                   (y-e.y)/(Math.max(18,e.ry||42)+Math.max(0,r)));
}
function blocked(x,y,r,year,player=null){
 // The inner basin is impassable, while the outer rim stays traversable.
 if(craters.some(e=>year>=e.year&&Math.hypot(x-e.x,y-e.y)<Math.max(0,r)+Math.min(65,e.radius*.56)))return true;
 if(standingTrees(year).some(t=>Math.hypot(x-t.x,y-t.y)<Math.max(0,r)+24))return true;
 return events.some(e=>{
  if(e.kind==="landslide")return active(e,year)&&slideGap(e,x,y,r)<1;
  if(e.kind==="fissure")return !player&&active(e,year)&&fissureGap(e,x,y,year)<r;
  if(e.kind!=="fallen_tree"||!active(e,year))return false;
  if(player?.jumpTime>0&&(player.jumpHeight>=(e.scale===3?65:23)||
   player.logVault?.x===e.x&&player.logVault.y===e.y))return false;
  return logContact(e,x,y,Math.max(0,r));
 });
}
function floodStrength(e,year){
 const age=Math.max(0,year-e.year),rate=e.paceVersion===PACE?1/PACE:1;
 return 1.4*Math.min(1,(age+.10*rate)/(.28*rate),Math.max(0,(e.duration-age)/(.35*rate)));
}
function floodDepth(x,y,year){
 let depth=0;
 for(const e of events){
  if(e.kind!=="flood"||!active(e,year))continue;
  const d=Math.hypot(x-e.x,y-e.y);
  if(d>=e.radius)continue;
  // Shallow inundation grows and recedes; a dry way around remains outside the limited circle.
  depth=Math.max(depth,Math.min(.85,(1-d/e.radius)*floodStrength(e,year)));
 }
 return depth;
}
function fireIntensity(x,y,year){
 let intensity=0;
 for(const e of events)if(e.kind==="wildfire"&&active(e,year)){
  const d=Math.hypot(x-e.x,y-e.y),age=Math.max(0,year-e.year);
  if(d>=e.radius)continue;
  const rate=e.paceVersion===PACE?1/PACE:1;
   const ramp=Math.min(1,(age+.04*rate)/(.16*rate)),cool=Math.min(1,Math.max(0,(e.duration-age)/(.25*rate)));
  intensity=Math.max(intensity,(1-d/e.radius)*ramp*cool);
 }
 return intensity;
}
function habitatQuality(x,y,year){
 let quality=1;
 for(const e of events){
  if(e.kind!=="wildfire")continue;
  const distance=Math.hypot(x-e.x,y-e.y),age=year-e.year;
  const recoverIn=recoveryYears(e);
   if(distance>=e.radius||age<0||age>e.duration+recoverIn)continue;
  const recovery=Math.max(0,Math.min(1,(age-e.duration)/recoverIn));
  quality=Math.min(quality,1-.94*(1-recovery)*(1-distance/e.radius));
 }
 // Meteor-struck soil remains scarce but does not stop the world recovering elsewhere.
 for(const e of craters)if(year>=e.year){
  const d=Math.hypot(x-e.x,y-e.y),range=e.radius+85;
  if(d<range)quality=Math.min(quality,.25+.75*d/range);
 }
 for(const e of events)if(e.kind==="landslide"&&active(e,year)){
  const gap=slideGap(e,x,y);
  if(gap<1.8){
   const recovered=Math.min(1,Math.max(0,(year-e.year)/Math.max(.1,e.duration)));
   quality=Math.min(quality,1-.75*(1-recovered)*(1-gap/1.8));
  }
 }
 return Math.max(.06,Math.min(1,quality));
}
function scheduleFire(api,year,forcedPosition=null){
 if(fireWarning||events.some(e=>e.kind==="wildfire"&&active(e,year)))return false;
 if(api.weather==="RAIN"||api.weather==="THUNDER")return false;
 const r=118,{WORLD,P,collides,roadsX=[],roadsY=[],buildings=[]}=api;
 const valid=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>r+140&&y>r+140&&
 x<WORLD.w-r-140&&y<WORLD.h-r-140&&Math.hypot(x-P.x,y-P.y)>r+180&&
 !roadsX.some(v=>Math.abs(v-x)<r+75)&&!roadsY.some(v=>Math.abs(v-y)<r+75)&&
 !buildings.some(b=>x>b.x-r-40&&x<b.x+b.w+r+40&&y>b.y-r-40&&y<b.y+b.h+r+40)&&
 !collides(x,y,18,null,true)&&
 [[r+60,0],[-r-60,0],[0,r+60],[0,-r-60]].filter(([dx,dy])=>!collides(x+dx,y+dy,18,null,true)).length>=3;
 let spot=forcedPosition&&valid(forcedPosition.x,forcedPosition.y)?forcedPosition:null;
 if(!spot)for(let k=0;k<80;k++){
  const x=250+Math.random()*Math.max(1,WORLD.w-500);
  const y=2600+Math.random()*Math.max(1,WORLD.h-2900);
  if(valid(x,y)){spot={x,y};break;}
 }
 if(!spot)return false;
 fireWarning={x:spot.x,y:spot.y,radius:r,seconds:7,year};
 announceEscape(fireWarning,api.mobs);
 if(Math.hypot(P.x-spot.x,P.y-spot.y)<1100)api.notify("焦げた臭いがする。山火事に警戒");
 persist();return true;
}
function announceEscape(event,mobs){
 for(const m of mobs||[]){
  if(!m||m.hp<=0||!Number.isFinite(m.x)||!Number.isFinite(m.y))continue;
  if(Math.hypot(m.x-event.x,m.y-event.y)>event.radius+180)continue;
  m.flee=Math.max(m.flee||0,4.2);
  m.fleeThreatX=event.x;m.fleeThreatY=event.y;
  m.dir=Math.atan2(m.y-event.y,m.x-event.x);
  m.resting=false;m.restTime=0;m.foragePose=0;
 }
}
function floodSite(x,y,r,api){
 const {WORLD,P,collides,roadsX=[],roadsY=[],buildings=[]}=api;
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<r+105||y<r+105||x>WORLD.w-r-105||y>WORLD.h-r-105)return false;
 // Reserve existing roads/bridges as permanent dry detours.
 if(roadsX.some(v=>Math.abs(x-v)<r+70)||roadsY.some(v=>Math.abs(y-v)<r+70))return false;
 if(P&&Math.hypot(x-P.x,y-P.y)<r+135)return false;
 if(buildings.some(b=>{
  const bx=Math.max(b.x,Math.min(x,b.x+b.w)),by=Math.max(b.y,Math.min(y,b.y+b.h));
  return Math.hypot(x-bx,y-by)<r+18;
 }))return false;
 if(collides(x,y,14,null,true))return false;
 // Do not create a flooded circle whose outer edge is walled in.
 const open=[[r+40,0],[-r-40,0],[0,r+40],[0,-r-40]]
  .filter(([dx,dy])=>!collides(x+dx,y+dy,20)).length;
 return open>=3;
}
function scheduleFlood(api,year,forcedPosition=null){
 if(floodWarning||events.some(e=>e.kind==="flood"&&active(e,year)))return false;
 const radius=122;
 let spot=null;
 if(forcedPosition&&floodSite(forcedPosition.x,forcedPosition.y,radius,api))spot=forcedPosition;
 const {riverAxis,canalAxis}=api;
 if(!spot&&typeof riverAxis==="function"&&typeof canalAxis==="function"){
  for(let k=0;k<54;k++){
   const river=k%2===0;
   const along=river?260+Math.random()*1980:5740+Math.random()*2480;
   const side=Math.random()<.5?-1:1,offset=river?145:120;
   const x=river?riverAxis(along)+side*offset:along;
   const y=river?along:canalAxis(along)+side*offset;
   if(floodSite(x,y,radius,api)){spot={x,y};break;}
  }
 }
 if(!spot)return false;
 floodWarning={x:spot.x,y:spot.y,year,seconds:6,radius};
 if(Math.hypot(api.P.x-spot.x,api.P.y-spot.y)<1100)api.notify("川の水位が急上昇！高台へ避難");
 announceEscape({x:spot.x,y:spot.y,radius},api.mobs);
 persist();return true;
}
function safeSite(x,y,api){const {P,collides,WORLD}=api;
 if(x<120||y<120||x>WORLD.w-120||y>WORLD.h-120)return false;
 if(Math.hypot(x-P.x,y-P.y)<230)return false;
 // Keep main paths and entrances passable: no debris on an already blocked site.
 if(collides(x,y,34))return false;
 // Reserve a wide clear bypass on every side; never create a complete barrier.
 return [[0,110],[0,-110],[110,0],[-110,0]].filter(([dx,dy])=>!collides(x+dx,y+dy,24)).length>=3;
}
// One optional rupture per earthquake. Check the playable terrain and keep at
// least three clear escape directions; never block a road, den or the player.
function quakeFissure(api,year,site,fallAngle){
 if(Math.random()>.76)return null;
 const turns=[Math.PI/2,-Math.PI/2,Math.PI*.78,-Math.PI*.78,0,Math.PI];
 for(const offset of turns){
  const a=fallAngle+offset,dist=180+(Math.abs(offset)<.01?65:0);
  const x=site.x+Math.cos(a)*dist,y=site.y+Math.sin(a)*dist;
  if(!safeSite(x,y,api))continue;
  if(events.some(e=>active(e,year)&&Math.hypot(x-e.x,y-e.y)<210))continue;
  return {kind:"fissure",x,y,angle:fallAngle+Math.PI/2,length:178,width:16,
   year,duration:eventDelay(8+Math.random()*6),paceVersion:PACE,permanent:false};
 }
 return null;
}
function schedule(api,year){
 ensureTrees(api);
 const available=standingTrees(year),near=available.filter(t=>{
  const dist=Math.hypot(api.P.x-t.x,api.P.y-t.y);return dist>=330&&dist<=2200;
 });
 const choices=(near.length?near:available).slice();
 for(let k=0;k<Math.min(24,choices.length);k++){
  const index=Math.floor(Math.random()*choices.length),site=choices.splice(index,1)[0];
  if(!site)break;
  const angle=fallingAngle(site,api);
  if(angle===null)continue;
  warning={x:site.x,y:site.y,treeId:site.id,angle,year,seconds:4.5,rupture:quakeFissure(api,year,site,angle)};
  api.notify?.("大木が大きく揺れている！ 倒木に注意");
  persist();return true;
 }
 nextYear=year+retryDelay();persist();return false;
}
// Rainfall loosens only the actual mountain slopes; main paths and bridges stay open.
function slideSpot(x,y,api,year){
 const mountain=window.WildMountain;
 if(!mountain?.active?.(x,y)||typeof mountain.center!=="function"||
    typeof mountain.height!=="function"||x<11070||x>12550)return null;
 const side=Math.sign(y-mountain.center(x)),dy=Math.abs(y-mountain.center(x));
 if(!side||dy<195||dy>460)return null;
 const fromY=y+side*150,rx=68,ry=41;
 if(!mountain.active(x,fromY)||mountain.height(x,fromY)<mountain.height(x,y)+1.5)return null;
 const {WORLD,P,collides,roadsX=[],roadsY=[],buildings=[]}=api;
 if(!P||x<220||y<220||x>WORLD.w-220||y>WORLD.h-220||
    Math.hypot(x-P.x,y-P.y)<220)return null;
 if(roadsX.some(v=>Math.abs(x-v)<rx+100)||roadsY.some(v=>Math.abs(y-v)<ry+100))return null;
 if(buildings.some(b=>x>b.x-rx-75&&x<b.x+b.w+rx+75&&y>b.y-ry-75&&y<b.y+b.h+ry+75))return null;
 if(events.some(e=>active(e,year)&&Math.hypot(x-e.x,y-e.y)<220)||
    craters.some(e=>Math.hypot(x-e.x,y-e.y)<e.radius+rx+90))return null;
 if(collides(x,y,20)||collides(x,fromY,14))return null;
 if([[rx+65,0],[-rx-65,0],[0,ry+75],[0,-ry-75]]
    .filter(([dx,dy])=>mountain.active(x+dx,y+dy)&&!collides(x+dx,y+dy,20)).length<3)return null;
 return {x,y,fromX:x,fromY,rx,ry};
}
function scheduleSlide(api,year,forced=null){
 if(slideWarning||!canSchedule(year)||!["RAIN","THUNDER"].includes(api.weather))return false;
 const mountain=window.WildMountain;
 if(!mountain)return false;
 let site=forced?slideSpot(forced.x,forced.y,api,year):null;
 for(let i=0;!site&&i<72;i++){
  const x=11070+Math.random()*1480,side=Math.random()<.5?-1:1;
  site=slideSpot(x,mountain.center(x)+side*(225+Math.random()*165),api,year);
 }
 if(!site)return false;
 slideWarning={kind:"landslide-warning",...site,year,seconds:7};
 announceEscape({...site,radius:160},api.mobs);
 if(Math.hypot(api.P.x-site.x,api.P.y-site.y)<1400)
  api.notify?.("山肌から異音！土砂崩れに警戒、斜面を離れろ");
 persist();return true;
}
function settleSlide(api,year){
 if(!slideWarning)return;
 const {x,y,fromX,fromY,rx,ry}=slideWarning;
 slideWarning=null;
 const deposit={kind:"landslide",x,y,fromX,fromY,rx,ry,year,
  duration:eventDelay(6+Math.random()*7),paceVersion:PACE,permanent:false};
 events.push(deposit);events=events.slice(-MAX);
 history.push({kind:"landslide",year,x,y});history=history.slice(-60);
 announceEscape({...deposit,radius:160},api.mobs);
 const hit=actor=>{
  if(!actor||actor.hp<=0||!Number.isFinite(actor.x)||!Number.isFinite(actor.y))return;
  const exposure=slideGap(deposit,actor.x,actor.y);
  if(exposure>1.35)return;
  const severity=Math.max(0,1-exposure/1.35);
  actor.hp=Math.max(0,actor.hp-(8+Math.max(15,actor.maxHp||actor.hp)*.32)*severity);
  if(Number.isFinite(actor.sp))actor.sp=Math.max(0,actor.sp-severity*12);
  if(actor.hp<=0)return;
  actor.stun=Math.max(actor.stun||0,.5*severity);
  if(slideGap(deposit,actor.x,actor.y,actor.r||18)>=1)return;
  const angle=Math.atan2(actor.y-y,actor.x-x),radius=Math.max(12,actor.r||18);
  for(let k=0;k<12;k++){
   const a=angle+(k%2===0?-1:1)*Math.floor((k+1)/2)*Math.PI/6;
   const xx=x+Math.cos(a)*(rx+radius+42),yy=y+Math.sin(a)*(ry+radius+42);
   if(xx<75||yy<75||xx>api.WORLD.w-75||yy>api.WORLD.h-75||
      api.collides(xx,yy,radius,actor))continue;
   actor.x=xx;actor.y=yy;
   if(Number.isFinite(actor.vx))actor.vx=0;
   if(Number.isFinite(actor.vy))actor.vy=0;
   break;
  }
 };
 hit(api.P);
 for(const m of api.mobs||[])if(m?.hp>0&&slideGap(deposit,m.x,m.y)<1.6){
  hit(m);
  if(m.hp<=0&&!m._landslideDeathProcessed){
   m._landslideDeathProcessed=true;api.onAnimalDeath?.(m,"landslide");
  }
 }
 if(Math.hypot(api.P.x-x,api.P.y-y)<1400)
  api.notify?.("土砂崩れ発生！岩と泥の堆積を迂回");
 persist();
}
// Meteor sites keep roads, buildings, water, existing craters and den approach paths clear.
function meteorSite(x,y,r,api,year){
 const {WORLD,P,collides,roadsX=[],roadsY=[],buildings=[]}=api;
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<r+170||y<r+170||x>WORLD.w-r-170||y>WORLD.h-r-170)return false;
 if(Math.hypot(x-P.x,y-P.y)<r+370)return false;
 if(roadsX.some(v=>Math.abs(x-v)<r+100)||roadsY.some(v=>Math.abs(y-v)<r+100))return false;
 if(buildings.some(b=>x>b.x-r-80&&x<b.x+b.w+r+80&&y>b.y-r-80&&y<b.y+b.h+r+80))return false;
 if(craters.some(e=>Math.hypot(x-e.x,y-e.y)<r+e.radius+200))return false;
 if(events.some(e=>active(e,year)&&Math.hypot(x-e.x,y-e.y)<r+150))return false;
 // Never place a dry-land crater inside a river, canal, deep pool or sea.
 if(collides(x,y,20))return false;
 return [[r+65,0],[-r-65,0],[0,r+65],[0,-r-65]]
   .filter(([dx,dy])=>!collides(x+dx,y+dy,24)).length>=3;
}
function scheduleMeteor(api,year,forcedPosition=null){
 if(meteorWarning||craters.length>=MAX_CRATERS)return false;
 const radius=96;let spot=null;
 if(forcedPosition&&meteorSite(forcedPosition.x,forcedPosition.y,radius,api,year))spot=forcedPosition;
 if(!spot)for(let attempt=0;attempt<65;attempt++){
  const a=Math.random()*Math.PI*2,d=radius+400+Math.random()*1750;
  const x=api.P.x+Math.cos(a)*d,y=api.P.y+Math.sin(a)*d;
  if(meteorSite(x,y,radius,api,year)){spot={x,y};break;}
 }
 if(!spot)return false;
 meteorWarning={kind:"meteor-warning",x:spot.x,y:spot.y,radius,year,seconds:9};
 announceEscape(meteorWarning,api.mobs);
 api.notify?.("夜空に赤い流星！落下地点から離れろ");
 persist();return true;
}
function strikeMeteor(api,year){
 if(!meteorWarning)return;
 const {x,y,radius}=meteorWarning;
 meteorWarning=null;
 const crater={kind:"meteor",x,y,radius,year,permanent:true,paceVersion:PACE};
 craters.push(crater);
 history.push({kind:"meteor",year,x,y});history=history.slice(-60);
 seismicSeconds=Math.max(seismicSeconds,1.8);seismicPhase=Math.random()*Math.PI*2;
 announceEscape({...crater,radius:radius+90},api.mobs);
 // Avoid trapping a surviving actor inside a permanent collision crater.
 // The site was selected with clear bypass routes; this short knockback uses
 // the game's existing collision/water rules and never moves a dead character.
 const pushToRim=actor=>{
  if(!actor||actor.hp<=0||Math.hypot(actor.x-x,actor.y-y)>=radius*.56+Math.max(10,actor.r||18))return;
  const base=Math.atan2(actor.y-y,actor.x-x);
  for(let i=0;i<12;i++){
   const a=base+(i%2===0?1:-1)*Math.ceil(i/2)*Math.PI/6;
   const nx=x+Math.cos(a)*(radius+110),ny=y+Math.sin(a)*(radius+110);
   if(nx<60||ny<60||nx>api.WORLD.w-60||ny>api.WORLD.h-60||
      api.collides(nx,ny,Math.max(10,actor.r||18),actor))continue;
   actor.x=nx;actor.y=ny;
   if(Number.isFinite(actor.vx))actor.vx=0;
   if(Number.isFinite(actor.vy))actor.vy=0;
   return;
  }
 };
 const p=api.P,d=Math.hypot(p.x-x,p.y-y);
 if(d<radius+45&&p.hp>0&&!api.isSheltered?.(p)){
  const factor=1-d/(radius+45);
  p.hp=Math.max(0,p.hp-(22+Math.max(15,p.maxHp||p.hp)*.66)*factor);
  p.sp=Math.max(0,(p.sp||0)-25*factor);
 }
 pushToRim(p);
 for(const m of api.mobs||[]){
  if(!m||m.hp<=0)continue;
  const distance=Math.hypot(m.x-x,m.y-y);if(distance>radius+100)continue;
  const factor=Math.max(0,1-distance/(radius+100));
  m.hp=Math.max(0,m.hp-(25+(m.maxHp||m.hp)*.70)*factor);
  if(m.hp<=0&&!m._meteorDeathProcessed){m._meteorDeathProcessed=true;api.onAnimalDeath?.(m,"meteor");}
  else pushToRim(m);
 }
 if(d<1000){
  api.notify?.("隕石落下！クレーターが残った。迂回して探索");
  window.WildTrophies?.record?.("disaster-witness",{kind:"meteor",distance:d,radius},api.notify);
 }
 persist();
}
function tick(dt,api){
 if(!api?.P||api.mode!=="play")return;
 const year=api.elapsed/120;
 ensureTrees(api);
 seismicSeconds=Math.max(0,seismicSeconds-dt);
 for(const tree of events)if(tree.kind==="fallen_tree"&&Number.isFinite(tree.fallAtSeconds)){
  const since=api.elapsed-tree.fallAtSeconds-1.4;
  if(!tree.landed&&since>=0&&since<dt+.00001){tree.landed=true;api.onTreeImpact?.(tree)}
 }
 if(year<lastYear)lastYear=year; // Old SAVE_SCHEMA2 resumes must not erase world history.
 if(warning){
  warning.seconds-=dt;
  if(warning.seconds<=0){
   const isGiant=!!warning.treeId,angle=Number(warning.angle)||0;
    const e={x:warning.x+(isGiant?129*Math.cos(angle):0),
     y:warning.y+(isGiant?129*Math.sin(angle):0),
     treeId:warning.treeId||null,angle:isGiant?angle:undefined,
     scale:isGiant?3:1,fallAtSeconds:isGiant?api.elapsed:undefined,
     year,kind:"fallen_tree",radius:isGiant?102:34,duration:eventDelay(5+Math.random()*9),
     paceVersion:PACE,permanent:false};
   const fissure=warning.rupture===undefined?quakeFissure(api,year,warning,angle):warning.rupture;
   if(fissure){fissure.year=year;fissure.openAt=api.elapsed}
   events.push(e);if(fissure)events.push(fissure);events=events.slice(-MAX);warning=null;
   history.push({kind:e.kind,year:e.year,x:e.x,y:e.y});
   if(fissure)history.push({kind:"fissure",year,x:fissure.x,y:fissure.y});
   history=history.slice(-60);
   api.onQuake?.();seismicSeconds=3.4;seismicPhase=Math.random()*Math.PI*2;
   api.notify(fissure?"地震発生！地割れが開いた。足元と迂回路に注意":"地震発生！倒木と地割れに警戒");
   if(fissure)announceEscape({...fissure,radius:100},api.mobs);
   for(const m of api.mobs||[])if(m.hp>0&&Math.hypot(m.x-e.x,m.y-e.y)<210){
    const a=Math.atan2(m.y-e.y,m.x-e.x);m.flee=Math.max(m.flee||0,3.6);m.fleeThreatX=e.x;m.fleeThreatY=e.y;m.dir=a;m.resting=false;m.restTime=0;
   }
   persist();
  }
 }else if(year>=nextYear){
  if(canSchedule(year)&&!floodWarning&&!fireWarning){nextYear=year+evolvingDelay(5+Math.random()*10,year);schedule(api,year);}
  else nextYear=year+retryDelay();
  persist();
 }
 if(floodWarning){
  floodWarning.seconds-=dt;
  if(floodWarning.seconds<=0){
   const event={kind:"flood",x:floodWarning.x,y:floodWarning.y,radius:floodWarning.radius,
     year,duration:eventDelay(1.4+Math.random()*2.1),paceVersion:PACE,permanent:false};
   events.push(event);events=events.slice(-MAX);
   history.push({kind:"flood",year,x:event.x,y:event.y});history=history.slice(-60);
   floodWarning=null;
   announceEscape(event,api.mobs);
   if(Math.hypot(api.P.x-event.x,api.P.y-event.y)<1100)api.notify("河川が氾濫。冠水した道を迂回");
   persist();
  }
 }else if(year>=nextFloodYear){
  if(canSchedule(year)&&!warning&&!fireWarning){nextFloodYear=year+evolvingDelay(5+Math.random()*10,year);
   if(!scheduleFlood(api,year))nextFloodYear=year+retryDelay();}
  else nextFloodYear=year+retryDelay();persist();
 }
 // Animals already in the expanding water retreat; no teleport or damage without warning.
 for(const e of events)if(e.kind==="flood"&&active(e,year)){
  for(const m of api.mobs||[])if(m?.hp>0){
   const depth=floodDepth(m.x,m.y,year);
   if(depth<=.1)continue;
   // Amphibians and aquatic animals exploit flooding instead of fleeing it.
   // Land species still retreat; no new death or save schema side effects.
   if(FLOOD_ADAPTED.has(m.type)){
    m.flee=Math.max(0,(m.flee||0)-dt*.8);
    m.fleeThreatX=null;m.fleeThreatY=null;
    m.resting=false;m.restTime=0;
    continue;
   }
   m.flee=Math.max(m.flee||0,2.0+depth*2);
   m.fleeThreatX=e.x;m.fleeThreatY=e.y;
   m.resting=false;m.restTime=0;m.foragePose=0;
   // Floodwater interrupts feeding and resting until the animal reaches dry ground.
   // Avoid arbitrary HP loss: aquatic species and legacy saves share this path.
  }
 }
 if(fireWarning){
  fireWarning.seconds-=dt;
  if(fireWarning.seconds<=0){
   const e={kind:"wildfire",x:fireWarning.x,y:fireWarning.y,radius:fireWarning.radius,
    year,duration:eventDelay(1.2+Math.random()*1.5),paceVersion:PACE,permanent:false};
   events.push(e);events=events.slice(-MAX);
   history.push({kind:e.kind,year,x:e.x,y:e.y});history=history.slice(-60);
   fireWarning=null;announceEscape(e,api.mobs);
   if(Math.hypot(api.P.x-e.x,api.P.y-e.y)<1100)api.notify("山火事発生！煙と炎から離れろ");
   persist();
  }
 }else if(year>=nextFireYear){
  if(canSchedule(year)&&!warning&&!floodWarning){nextFireYear=year+evolvingDelay(5+Math.random()*10,year);
   if(!scheduleFire(api,year))nextFireYear=year+retryDelay();}
  else nextFireYear=year+retryDelay();persist();
 }
 // Rain-soaked slope can collapse after seven seconds of warning.
 if(slideWarning){
  slideWarning.seconds-=dt;
  if(slideWarning.seconds<=0)settleSlide(api,year);
 }else if(year>=nextSlideYear){
  if(canSchedule(year)&&!warning&&!floodWarning&&!fireWarning&&!meteorWarning){
   if(scheduleSlide(api,year))nextSlideYear=year+evolvingDelay(12+Math.random()*18,year);
   else nextSlideYear=year+eventDelay(1.5);
  }else nextSlideYear=year+retryDelay();
  persist();
 }
 for(const e of events)if(e.kind==="landslide"&&active(e,year)){
  for(const m of api.mobs||[])if(m?.hp>0&&slideGap(e,m.x,m.y)<2){
   m.flee=Math.max(m.flee||0,2.4);m.fleeThreatX=e.x;m.fleeThreatY=e.y;
   m.resting=false;m.restTime=0;m.foragePose=0;
  }
 }
 // Meteor warnings are intentionally short; after impact only the small
 // crater collision and a modest local food penalty remain in the saved world.
 if(meteorWarning){
  meteorWarning.seconds-=dt;
  if(meteorWarning.seconds<=0)strikeMeteor(api,year);
  else if(Math.floor(meteorWarning.seconds*2)!==Math.floor((meteorWarning.seconds+dt)*2))persist();
 }else if(year>=nextMeteorYear){
  if(canSchedule(year)&&!warning&&!floodWarning&&!fireWarning){
   nextMeteorYear=year+evolvingDelay(65+Math.random()*85,year);
   if(!scheduleMeteor(api,year))nextMeteorYear=year+retryDelay();
  }else nextMeteorYear=year+retryDelay();
  persist();
 }
 // Existing animals leave scorched habitat and return as vegetation recovers.
 for(const m of api.mobs||[]){
  if(!m||m.hp<=0||habitatQuality(m.x,m.y,year)>=.78)continue;
  const scar=events.find(e=>e.kind==="wildfire"&&year>=e.year&&year<e.year+e.duration+recoveryYears(e)&&Math.hypot(m.x-e.x,m.y-e.y)<e.radius);
  if(!scar)continue;
  m.flee=Math.max(m.flee||0,Math.min(2.8,1.2+dt*2));
  m.fleeThreatX=scar.x;m.fleeThreatY=scar.y;
  m.resting=false;m.foragePose=0;m.habitatDisplaced=true;
 }
 // Falling into a live fissure is fatal. Check the player separately from
 // terrain blocking so collision resolution cannot turn a lethal gap into a wall.
 if(fallAt(api.P,year)){
  api.onEvent?.("fissure-fall",{year,x:api.P.x,y:api.P.y});api.notify?.("地割れに落ちた！");api.beginDeath?.();
 }
 // Existing wildlife remembers the ruptured ground as a navigational obstacle.
 // Only nearby NPCs flee; never teleport the player or modify owned companions.
 for(const e of events)if(e.kind==="fissure"&&active(e,year)){
  for(const m of api.mobs||[]){
   if(!m||m.hp<=0||fissureGap(e,m.x,m.y)>95)continue;
   m.flee=Math.max(m.flee||0,1.8);
   m.fleeThreatX=e.x;m.fleeThreatY=e.y;
   m.resting=false;m.restTime=0;m.foragePose=0;
  }
 }
 // NPCs avoid the permanent crater without flooding the world with new actors.
 for(const e of craters)if(year>=e.year){
  for(const m of api.mobs||[]){
   if(!m||m.hp<=0||Math.hypot(m.x-e.x,m.y-e.y)>e.radius+90)continue;
   m.flee=Math.max(m.flee||0,1.6);
   m.fleeThreatX=e.x;m.fleeThreatY=e.y;
   m.resting=false;m.foragePose=0;
  }
 }
 // Wildfire is an actual lethal hazard. Keep corpses in the main game's normal remains system.
 const playerHeat=fireIntensity(api.P.x,api.P.y,year);
 if(playerHeat>.12&&api.P.hp>0&&!api.isSheltered?.(api.P)){
  api.P.hp=Math.max(0,api.P.hp-dt*(4+19*playerHeat));
  api.P.sp=Math.max(0,(api.P.sp||0)-dt*8*playerHeat);
  api.P.fireBurnTime=Math.max(api.P.fireBurnTime||0,1.4);
 }
 for(const m of api.mobs||[]){
  if(!m||m.hp<=0)continue;
  const heat=fireIntensity(m.x,m.y,year);
  if(heat<=.04)continue;
  const fire=events.find(e=>e.kind==="wildfire"&&active(e,year)&&Math.hypot(m.x-e.x,m.y-e.y)<e.radius);
  if(fire){m.flee=Math.max(m.flee||0,3);m.fleeThreatX=fire.x;m.fleeThreatY=fire.y;
   m.resting=false;m.restTime=0;}
  m.hp=Math.max(0,m.hp-dt*(3+16*heat));
  if(m.hp===0&&!m.wildfireCorpseMade){
   m.wildfireCorpseMade=true;api.onAnimalDeath?.(m,"wildfire");
  }
 }
 if(Math.floor(year)!==Math.floor(lastYear)){
  const before=events.length;events=events.filter(e=>active(e,year));if(events.length!==before)persist();
 }
 lastYear=year;
}
// Reuse the shoreline samples. Only active, on-screen floods submit paths.
const floodCircle=Array.from({length:40},(_,i)=>[Math.cos(i*Math.PI/20),Math.sin(i*Math.PI/20)]);
function drawFlood(ctx,ground,e,year,width,height){
 const center=ground(e.x,e.y),radius=e.radius,power=floodStrength(e,year);
 if(!center||!(power>.0001))return;
 const margin=radius*2.5+80;
 if(center.x< -margin||center.x>width+margin||center.y< -margin||center.y>height+margin)return;
 function contour(depth,fill){
  const r=radius*(1-depth/power);
  if(r<=0)return false;
  ctx.beginPath();
  for(let i=0;i<floodCircle.length;i++){
   const [dx,dy]=floodCircle[i],q=ground(e.x+dx*r,e.y+dy*r);
   if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y);
  }
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();return true;
 }
 ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
 contour(.0001,"rgba(38,128,152,.48)");
 ctx.strokeStyle="rgba(12,45,60,.86)";ctx.lineWidth=4;ctx.stroke();
 ctx.strokeStyle="#c2fcf2";ctx.lineWidth=1.6;ctx.stroke();
 contour(.24,"rgba(18,87,122,.44)");
 contour(.55,"rgba(12,63,98,.52)");
 const phase=year*120;
 ctx.beginPath();
 for(let i=0;i<12;i++){
  const angle=i*2.39996,r=radius*Math.sqrt((i+.5)/12)*.83;
  const x=e.x+Math.cos(angle)*r,y=e.y+Math.sin(angle)*r;
  const drift=Math.sin(phase*1.25+i)*4,len=5+radius*.037;
  const a=ground(x-len+drift,y),b=ground(x+drift,y-3),c=ground(x+len+drift,y);
  ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(b.x,b.y,c.x,c.y);
 }
 ctx.strokeStyle="rgba(204,250,244,.86)";ctx.lineWidth=1.6;ctx.stroke();
 ctx.font="bold 12px sans-serif";ctx.textAlign="center";
 ctx.fillStyle="rgba(9,38,49,.92)";ctx.fillRect(center.x-24,center.y-25,48,19);
 ctx.fillStyle="#e4fff8";ctx.fillText("冠水",center.x,center.y-11);
 ctx.restore();
}
function drawQuakeMotion(ctx,ground,year){
 const now=year*120;
 function chip(x,y,height,r,tone){
  const p=ground(x,y,Math.max(0,height)),floor=ground(x,y,0);
  ctx.fillStyle="rgba(26,22,19,.35)";ctx.beginPath();ctx.ellipse(floor.x,floor.y,r*1.3,r*.45,0,0,7);ctx.fill();
  ctx.fillStyle=tone;ctx.beginPath();ctx.moveTo(p.x-r,p.y);ctx.lineTo(p.x-r*.3,p.y-r);ctx.lineTo(p.x+r,p.y-r*.55);ctx.lineTo(p.x+r*.7,p.y+r*.35);ctx.closePath();ctx.fill();
 }
 function trace(e,start,end){
  const d=rupture(e);ctx.beginPath();
  for(let i=start;i<=end;i++){const q=d.sections[i],p=ground(e.x+d.c*q.u-d.s*q.mid,e.y+d.s*q.u+d.c*q.mid,1);
   if(i===start)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)}
  ctx.strokeStyle="#43382d";ctx.lineWidth=1.8;ctx.stroke();
 }
 function shadow(x,y,angle,length,opacity){
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>ground(x+u*c-v*s,y+u*s+v*c,1);
  const a=at(0,0),b=at(length,0),left=at(length*.76,-28),right=at(length*.76,28);
  ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle="#1e231c";ctx.lineCap="round";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  ctx.beginPath();ctx.ellipse((left.x+right.x)/2,(left.y+right.y)/2,Math.max(5,Math.hypot(b.x-a.x,b.y-a.y)*.26),Math.max(4,Math.hypot(left.x-right.x,left.y-right.y)*.46),Math.atan2(b.y-a.y,b.x-a.x),0,7);ctx.fillStyle="#20251d";ctx.fill();ctx.restore();
 }
 ctx.save();
 if(warning){
  const u=Math.max(0,Math.min(1,1-warning.seconds/4.5)),e=warning.rupture;
  shadow(warning.x,warning.y,warning.angle||0,297*(.60+.40*u),.22+.33*u);
  if(!e)for(let j=0;j<5;j++){const a=j*2.4;chip(warning.x+Math.cos(a)*30,warning.y+Math.sin(a)*28,Math.abs(Math.sin(now*10+j))*(2+4*u),2+j%2,"#a08c74")}
  if(e){const end=Math.min(12,Math.floor(u*17));trace(e,0,end);
   for(let i=1;i<=end;i+=2){const q=rupture(e).sections[i].row[i%3?1:4];chip(q[0],q[1],Math.abs(Math.sin(now*11+i))*6,2+i%3,"#a08c74")}}
 }
 for(const e of events){
  if(e.kind==="fissure"&&Number.isFinite(e.openAt)){
   const age=now-e.openAt;if(age<0||age>1.75)continue;
   const n=openSections(e,year);if(n<12)trace(e,n,12);
   for(let i=Math.max(1,n-3);i<=n;i++){
    const t=(age-i/9)/.40;if(t<0||t>=1)continue;
    const q=rupture(e).sections[i],side=i%2?1:4,edge=q.row[side],mid=q.row[2];
    chip(edge[0]+(mid[0]-edge[0])*t,edge[1]+(mid[1]-edge[1])*t,Math.sin(t*Math.PI)*8,(1-t)*3.4,"#b79a78");
   }
  }else if(e.kind==="fallen_tree"&&Number.isFinite(e.fallAtSeconds)){
   const age=now-e.fallAtSeconds;if(age<0||age>2.15)continue;
   const a=fallenAngle(e),c=Math.cos(a),s=Math.sin(a),scale=e.scale||1;
   if(age<1.4){shadow(e.x-43*scale*c,e.y-43*scale*s,a,99*scale,.55);continue}
   const u=(age-1.4)/.75;ctx.save();ctx.globalAlpha=(1-u)*.52;
   for(let j=0;j<10;j++){const along=(-32+j*9)*scale,side=(j%2?1:-1)*(6+u*(16+j%4*4));
    const p=ground(e.x+c*along-s*side,e.y+s*along+c*side,3+14*u);
    ctx.fillStyle=j%3?"#b59978":"#d0b795";ctx.beginPath();ctx.ellipse(p.x,p.y,3+u*10,2+u*6,0,0,7);ctx.fill()}
   ctx.restore();
  }
 }
 ctx.restore();
}
function draw(ctx,project,year,webglActive=false,ground=project,width=Infinity,height=Infinity){
 // Cull only fully off-screen fixed-pixel overlay geometry. Warnings,
 // moving quake debris and flood contours retain their own drawing paths.
 const onScreen=(p,margin)=>!!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&
  p.x>=-margin&&p.x<=width+margin&&p.y>=-margin&&p.y<=height+margin;
 // Weather-driven rubble is a real world-space obstacle, shared by WebGL and 2D.
 for(const e of events)if(e.kind==="landslide"&&active(e,year)){
  const p=project(e.x,e.y);if(!onScreen(p,Math.max(Math.abs(e.rx||0),Math.abs(e.ry||0))+120))continue;
  const dust=Math.max(0,1-(year-e.year)*120/7);
  ctx.save();
  // WebGL already has cached raised rock meshes; avoid painting a flat opaque
  // copy over the 3D world. Canvas2D retains the identical hazard footprint.
  if(!webglActive){
   ctx.fillStyle="#665a4a";ctx.strokeStyle="#a79680";ctx.lineWidth=2;
   ctx.beginPath();ctx.ellipse(p.x,p.y,e.rx,e.ry,-.18,0,Math.PI*2);ctx.fill();ctx.stroke();
   for(let j=0;j<9;j++){
    const a=j*2.39996+e.x*.018,t=.24+.62*((j*7%11)/11);
    const px=p.x+Math.cos(a)*e.rx*t,py=p.y+Math.sin(a)*e.ry*t;
    ctx.fillStyle=j%3===0?"#aba498":j%3===1?"#45423c":"#82796e";
    ctx.beginPath();ctx.moveTo(px-7,py+4);ctx.lineTo(px-1,py-7);
    ctx.lineTo(px+7,py+2);ctx.closePath();ctx.fill();
   }
  }
  if(dust>0){ctx.fillStyle="rgba(186,171,143,"+(dust*.23)+")";
   ctx.beginPath();ctx.ellipse(p.x,p.y-13,e.rx+24,e.ry+19,0,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle="#f6e6c8";ctx.font="bold 12px sans-serif";ctx.textAlign="center";
  ctx.fillText("土砂崩れ・迂回",p.x,p.y-e.ry-16);ctx.restore();
 }
 if(slideWarning){
  const p=project(slideWarning.x,slideWarning.y),from=project(slideWarning.fromX,slideWarning.fromY);
  if(p&&from){ctx.save();ctx.strokeStyle="#ffb57a";ctx.lineWidth=3;
   ctx.setLineDash([9,6]);ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(p.x,p.y);ctx.stroke();
   ctx.setLineDash([]);ctx.strokeStyle="#e78f53";ctx.beginPath();
   ctx.ellipse(p.x,p.y,slideWarning.rx,slideWarning.ry,0,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle="#ffe6c9";ctx.font="bold 13px sans-serif";ctx.textAlign="center";
   ctx.fillText("斜面崩落予兆・避難",p.x,p.y-60);ctx.restore();}
 }

 // Surface markers share the existing world-overlay canvas in 2D and WebGL.
 for(const e of craters)if(year>=e.year){
  const p=project(e.x,e.y);if(!onScreen(p,Math.abs(e.radius||0)+120))continue;
  ctx.save();ctx.fillStyle="rgba(32,29,28,.86)";ctx.strokeStyle="#80614b";ctx.lineWidth=5;
  ctx.beginPath();ctx.ellipse(p.x,p.y,e.radius*.92,e.radius*.52,-.16,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle="rgba(196,130,76,.65)";ctx.lineWidth=2;
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*e.radius*.43,p.y+Math.sin(a)*e.radius*.23);
   ctx.lineTo(p.x+Math.cos(a)*e.radius*.8,p.y+Math.sin(a)*e.radius*.39);ctx.stroke();
  }
  ctx.fillStyle="#f5d2a7";ctx.font="bold 12px sans-serif";ctx.textAlign="center";
  ctx.fillText("隕石跡・通行注意",p.x,p.y-e.radius*.55);ctx.restore();
 }
 if(meteorWarning){
  const p=project(meteorWarning.x,meteorWarning.y);if(p){
   ctx.save();ctx.strokeStyle="rgba(255,107,52,.96)";ctx.fillStyle="rgba(242,79,32,.16)";ctx.lineWidth=3;
   ctx.beginPath();ctx.ellipse(p.x,p.y,meteorWarning.radius*.96,meteorWarning.radius*.53,0,0,Math.PI*2);ctx.fill();ctx.stroke();
   ctx.fillStyle="#ffdbb5";ctx.font="bold 14px sans-serif";ctx.textAlign="center";
   ctx.fillText("隕石落下予兆・避難",p.x,p.y-65);ctx.restore();
  }
 }
 if(!webglActive)for(const t of standingTrees(year)){
  const p=project(t.x,t.y);if(!onScreen(p,200))continue;
  ctx.save();ctx.translate(p.x,p.y);
  ctx.fillStyle="rgba(12,32,21,.28)";ctx.beginPath();ctx.ellipse(25,14,67,24,-.25,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#65503b";ctx.lineWidth=22;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(-7,-105);ctx.stroke();
  for(let i=0;i<5;i++){
   const a=i*2.42,x=-7+Math.cos(a)*37,y=-111+Math.sin(a)*18-(i%3)*8;
   ctx.fillStyle=["#2f5c3e","#416e45","#527b4a","#315e43","#4d754c"][i];
   ctx.beginPath();ctx.ellipse(x,y,40+(i%2)*7,36+(i%3)*4,a*.15,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }
 for(const e of events)if(e.kind==="wildfire"&&active(e,year)){
  const p=project(e.x,e.y);if(!onScreen(p,Math.abs(e.radius||0)+120))continue;
  ctx.save();ctx.fillStyle="rgba(235,87,22,.23)";ctx.strokeStyle="#f9a044";ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(p.x,p.y,e.radius*.84,e.radius*.5,-.25,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle="#ffe5b3";ctx.font="bold 13px sans-serif";ctx.textAlign="center";
  ctx.fillText("山火事・危険",p.x,p.y-55);ctx.restore();
 }
 if(fireWarning){const p=project(fireWarning.x,fireWarning.y);if(p){
  ctx.save();ctx.strokeStyle="#ffc06b";ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,46,0,Math.PI*2);ctx.stroke();
  ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.fillStyle="#ffe6b3";
  ctx.fillText("煙の予兆・避難",p.x,p.y-54);ctx.restore();
 }}
 for(const e of events)if(e.kind==="flood"&&active(e,year))drawFlood(ctx,ground,e,year,width,height);
 if(floodWarning){const p=project(floodWarning.x,floodWarning.y);if(p){
  ctx.save();ctx.strokeStyle="#7adaff";ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,42,0,Math.PI*2);ctx.stroke();
  ctx.font="bold 14px sans-serif";ctx.fillStyle="#dff7ff";ctx.textAlign="center";
  ctx.fillText("氾濫警戒・避難",p.x,p.y-58);ctx.restore();
 }}
 for(const e of events){if(e.kind!=="fallen_tree"||!active(e,year)||webglActive)continue;
  const angle=fallenAngle(e),ca=Math.cos(angle),sa=Math.sin(angle);
  const size=e.scale===3?3:1;
  const rootX=e.x-43*size*ca,rootY=e.y-43*size*sa;
  const tilt=(Number.isFinite(e.fallAtSeconds)?1-Math.max(0,Math.min(1,(year*120-e.fallAtSeconds)/1.4)):0)*Math.PI/2;
  const span=99*size,reach=Math.cos(tilt)*span;
  const root=ground(rootX,rootY,0),tip=ground(rootX+reach*ca,rootY+reach*sa,Math.sin(tilt)*span);
  if(!root||!tip)continue;
  const dx=tip.x-root.x,dy=tip.y-root.y,length=Math.hypot(dx,dy);
  if(length<1)continue;
  const seed=Math.sin(e.x*.029+e.y*.013)*19327.17;
  const random=seed-Math.floor(seed),leafy=year-e.year<leafYears(e);
  ctx.save();ctx.translate(root.x,root.y);ctx.rotate(Math.atan2(dy,dx));
  ctx.scale(Math.max(.32,length/99),size===3?3:Math.max(.42,Math.min(1.4,length/99)));
  // Contact shadow and raised, tapered bark. The root end is not a yellow disc.
  ctx.fillStyle="rgba(15,28,21,.3)";ctx.beginPath();ctx.ellipse(49,8,61,16,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#4b4136";ctx.beginPath();ctx.ellipse(0,0,16,12,0,0,Math.PI*2);ctx.fill();
  for(let i=0;i<4;i++){
   ctx.strokeStyle=i%2?"#66513c":"#44382e";ctx.lineWidth=3.5;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(2,(i-1.5)*5);ctx.lineTo(-14-i*2,(i-1.5)*9);ctx.stroke();
  }
  ctx.fillStyle="#543c2c";ctx.beginPath();ctx.moveTo(0,-12);ctx.bezierCurveTo(27,-11,59,-7,99,-4);
  ctx.lineTo(99,5);ctx.bezierCurveTo(63,7,27,11,0,12);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#9a7854";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(2,-7);
  ctx.bezierCurveTo(35,-6,67,-3,95,-2);ctx.stroke();
  for(let i=0;i<7;i++){
   ctx.strokeStyle=i%3===0?"#3c3027":"#75563d";ctx.lineWidth=1.1;
   ctx.beginPath();ctx.moveTo(7+i*12,-8+i*.45);ctx.lineTo(14+i*12,2+i*.2);ctx.stroke();
  }
  // Root-side end grain: dark concentric rings without the old solid marker.
  ctx.fillStyle="#6d4e37";ctx.beginPath();ctx.ellipse(0,0,6,10,0,0,Math.PI*2);ctx.fill();
  for(let i=0;i<3;i++){
   ctx.strokeStyle=i%2?"#9e7752":"#493526";ctx.lineWidth=1;
   ctx.beginPath();ctx.ellipse(0,0,2+i*1.3,3+i*2.2,0,0,Math.PI*2);ctx.stroke();
  }
  for(let i=0;i<5;i++){
   const bx=26+i*14,side=i%2?1:-1,by=side*(17+(i%3)*7);
   ctx.strokeStyle="#684d38";ctx.lineWidth=4-i*.45;ctx.lineCap="round";
   ctx.beginPath();ctx.moveTo(bx,0);ctx.quadraticCurveTo(bx+7,by*.5,bx+19,by);ctx.stroke();
   ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(bx+12,by*.65);ctx.lineTo(bx+22,by*1.12);ctx.stroke();
   if(leafy)for(let j=0;j<3;j++){
    const xx=bx+13+j*5,yy=by+(j-1)*6;
    ctx.fillStyle=["#345e3d","#507b4c","#416d44"][(i+j)%3];
    ctx.beginPath();ctx.ellipse(xx,yy,10-j,6+j*.6,random*.5,0,Math.PI*2);ctx.fill();
   }
  }
  ctx.restore();
 }
 drawQuakeMotion(ctx,ground,year);
}
restore();
function quakeShake(now=0){
 if(seismicSeconds<=0)return {x:0,y:0,rotation:0,strength:0};
 const fade=Math.min(1,seismicSeconds/.75),time=Number(now)||0;
 const intensity=fade*(.55+.45*Math.sin((3.4-seismicSeconds)/3.4*Math.PI));
 return {x:(Math.sin(time*42+seismicPhase)*9+Math.cos(time*73)*4)*intensity,
  y:(Math.cos(time*34+seismicPhase)*7+Math.sin(time*62)*3)*intensity,
  rotation:Math.sin(time*19+seismicPhase)*.010*intensity,strength:intensity};
}
window.WildDisaster={openSections,rupture,fallAt,vault,drawFissures(ctx,visible,year){
 for(const e of events)if(e.kind==="fissure"&&active(e,year)&&visible(e.x,e.y,220)){
  const count=openSections(e,year);for(const f of rupture(e).faces){if(f.section>count)break;ctx.fillStyle=f.color;ctx.beginPath();for(let i=0;i<f.points.length;i++){const [x,y]=f.points[i];if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}ctx.closePath();ctx.fill()}
 }
},tick,draw,quakeShake,blocked,floodDepth,fireIntensity,habitatQuality,history:()=>history.slice(),
 events:()=>[...events,...craters],standingTrees:()=>standingTrees(),fixedTrees:()=>worldTrees?.slice()||[],
 getState:()=>({paceVersion:PACE,hazardIntensity:hazardIntensity(lastYear),events:events.slice(),craters:craters.slice(),nextYear,warning,nextFloodYear,floodWarning,nextFireYear,fireWarning,nextMeteorYear,meteorWarning,nextSlideYear,slideWarning,history:history.slice()}),
 resetWorld(){
  // Only an explicit NEW GAME resets the world. Continue/retry retain history.
  events=[];craters=[];history=[];warning=null;floodWarning=null;fireWarning=null;meteorWarning=null;slideWarning=null;
  lastYear=0;seismicSeconds=0;seismicPhase=0;
  nextYear=eventDelay(5+Math.random()*10);
  nextFloodYear=eventDelay(6+Math.random()*9);
  nextFireYear=eventDelay(7+Math.random()*8);
  nextMeteorYear=Math.max(17,eventDelay(60+Math.random()*70));
  nextSlideYear=eventDelay(12+Math.random()*16);
  persist();return true;
 },
 debugClear(){events=[];warning=null;floodWarning=null;fireWarning=null;meteorWarning=null;slideWarning=null;seismicSeconds=0;persist();return true;},
 force:(api)=>schedule(api,api.elapsed/120),
 forceFlood:(api,x,y)=>scheduleFlood(api,api.elapsed/120,Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null),
 forceFire:(api,x,y)=>scheduleFire(api,api.elapsed/120,Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null),
 forceMeteor:(api,x,y)=>scheduleMeteor(api,api.elapsed/120,Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null),
 forceSlide:(api,x,y)=>scheduleSlide(api,api.elapsed/120,Number.isFinite(x)&&Number.isFinite(y)?{x,y}:null)};
})();