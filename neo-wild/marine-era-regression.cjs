"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),read=n=>fs.readFileSync(__dirname+"/"+n,"utf8");
const w={};for(const n of ["coast.js","mountain.js","marine.js"])new Function("window",read(n))(w);
const C=w.WildCoast,M=w.WildMountain,A=w.WildMarine;
for(const n of ["game.js","webgl3d.js"])new Function(read(n));
for(let y=4100;y<=6050;y+=10)assert(!M.blocked(10080,y,20),"south route "+y);
assert(M.blocked(10400,5700,20));let s0=C.shore(3000);C.setYear(100);assert(C.shore(3000)<s0-100);assert(C.depth(3000,s0-30)>0);assert(C.depth(6400,6600)===0);assert.equal(C.stage(),100);C.setYear(0);assert.equal(C.shore(3000),s0);
let P={x:850,y:7100,hp:100,r:16};A.reset(P);const all=A.state();assert(all.filter(a=>a.kind==="shark").length>=6);assert.equal(all.filter(a=>a.kind==="whale").length,4);
let warn=0,hits=0;let api={P,elapsed:121,onWarn:()=>warn++,onHit:(a,d,k)=>{if(k==="shark"){assert.equal(d,22);hits++;}}};
for(let i=0;i<40;i++){api.elapsed+=.03;A.tick(.03,api);}
assert(warn>0);assert(hits<=1);assert(hits===1);
P.x=6400;P.y=6600;let before=hits;for(let i=0;i<400;i++){api.elapsed+=.03;A.tick(.03,api);}assert.equal(hits,before);
for(const a of A.state().filter(a=>a.id<100))assert(A.safe(a.x,a.y,a.r));
for(const a of A.state().filter(a=>a.id<100)){let n=0;A.geometry(a,(...v)=>{assert(v.slice(0,6).every(Number.isFinite));n++;},(p,q,r)=>{assert([p,q,r].flat().every(Number.isFinite));n++;});assert(n>=9);}
assert(read("game.js").includes("WildMarine?.tick(dt,")&&read("webgl3d.js").includes("WildMarine.geometry")&&read("index.html").includes("marine.js"));
console.log("PASS marine safe patrol, shark bite cooldown, dry pier safety, geometry, south route, year coast erosion and reset");

// The player's fish tell is tied to actual nearby sharks, not random panic.
P={x:850,y:C.shore(850)+325,hp:100,r:16};
A.reset(P);
assert(A.schoolState().length>=8);
const was=A.schoolState().find(a=>a.homeX===850);
let foxed=0,maxFear=0,hunting=false;
const fixture={P,elapsed:121,onHit(){foxed++}};
for(let i=0;i<61;i++){
 fixture.elapsed+=.03;A.tick(.03,fixture);
 const school=A.schoolState().find(a=>a.homeX===850);
 assert(C.depth(school.x,school.y)>.53&&!C.blocked(school.x,school.y,54));
 maxFear=Math.max(maxFear,school.fear);
 hunting||=A.state().some(a=>a.kind==="shark"&&a.hunting);
}
const is=A.schoolState().find(a=>a.homeX===850);
assert(hunting&&maxFear>.5&&Math.hypot(is.x-was.x,is.y-was.y)>20);
let strokes=0,fishFills=0,mapArrows=0;
const pen=new Proxy({stroke(){strokes++},fill(){fishFills++},rotate(){mapArrows++}},
 {get:(o,k)=>o[k]??(()=>{})});
A.effects(pen,{project:(x,y)=>({x:x-P.x+250,y:y-P.y+250}),vw:500,vh:500});
A.drawMap(pen,x=>x/10,y=>y/10,P);
assert(strokes>0&&fishFills>=7&&mapArrows>0);
P.y=C.shore(P.x)-60;
for(let i=0;i<25;i++){fixture.elapsed+=.03;A.tick(.03,fixture);}
assert(!A.state().some(a=>a.kind==="shark"&&a.hunting));
const old=A.schoolState().map(a=>a.x);P.y=4100;
for(let i=0;i<30;i++){fixture.elapsed+=.03;A.tick(.03,fixture);}
assert.deepEqual(A.schoolState().map(a=>a.x),old,"inland simulation stays dormant");
console.log("PASS fish scatter, water bounds, 2D/WebGL shared overlay, shark map arrows and dormant inland simulation");
const caster={x:0,y:0,hp:125,r:17};
function attackAt(kind){
 A.reset(caster);
 const a=A.state().find(s=>s.kind===kind);
 caster.x=a.x-39;caster.y=a.y;
 const swing={facing:0,arc:1.12,reach:51,damage:500};
 assert.equal(A.strikePlayerTarget({...caster,flying:true},150,swing),null);
 assert.equal(A.strikePlayerTarget(caster,150,{...swing,lineBlocked:()=>true}),null);
 assert.equal(A.strikePlayerTarget(caster,150,{...swing,facing:Math.PI}),null);
 const hit=A.strikePlayerTarget(caster,150,swing);
 assert.equal(hit?.kind,kind);
 assert(hit.killed);
 assert.equal(A.state().find(s=>s.id===a.id).hp,0);
 assert.equal(A.strikePlayerTarget(caster,151,swing),null,"cannot hit the same dead individual");
}
for(const kind of ["crab","eel","shark","whale"])attackAt(kind);
A.reset(caster);
const school=A.schoolState().find(s=>s.homeX===2260);
caster.x=school.x-14;caster.y=school.y;
const fish=A.strikePlayerTarget(caster,160,{facing:0,arc:Math.PI,reach:30,damage:22});
assert.equal(fish?.kind,"fish");assert(fish.killed);
assert.equal(A.schoolState().find(s=>s.homeX===2260).members,8);
console.log("PASS coastal melee targeting, port/angle/air checks, HP and fish depletion");
const beach={x:850,y:C.shore(850)-55,hp:85,r:16};
A.reset(beach);
const wormSwing={facing:0,arc:1.05,reach:45,damage:350};
assert.equal(A.strikePlayerTarget(beach,130,wormSwing),null,"buried worm has no melee hitbox");
for(let i=0;i<82;i++){beach.x=850+i%2*6;A.tick(.03,{P:beach,elapsed:130+i*.03});}
const worm=A.state().find(a=>a.kind==="worm"&&a.homeX===850);
assert(worm.splash>0);
beach.x=worm.tx-41;beach.y=worm.ty;
assert.equal(A.strikePlayerTarget(beach,132.48,wormSwing)?.kind,"worm","worm receives damage while above ground");
const observer={x:3300,y:7340,hp:130,r:16};
A.reset(observer);
const pelagic=A.state().filter(a=>a.offshore);
assert.equal(pelagic.length,2);
assert(pelagic.every(a=>a.y>=7800&&A.safe(a.x,a.y,a.r)));
const prey=()=>A.schoolState().find(s=>s.homeX===3300);
assert.equal(prey().members,13);
let feedTell=false,feedSplash=false,nearId=pelagic[0].id,elapsed=130;
const offshoreTick=()=>A.tick(.03,{P:observer,elapsed:elapsed+=.03});
const predator=()=>A.state().find(a=>a.id===nearId);
for(let i=0;i<116;i++){
 offshoreTick();
 feedTell ||= predator().feedTell>0;
 feedSplash ||= predator().feedSplash>0;
 assert(!predator().hunting,"distant swimmer can watch the feed without becoming the target");
 assert(A.safe(predator().x,predator().y,predator().r));
}
assert(feedTell&&feedSplash);
assert.equal(prey().members,12,"one warned attack removes one fish, without per-frame damage");
assert.equal(A.schoolState().find(s=>s.homeX===9500).members,13,"far encounter remains dormant");
const a0=predator();observer.x=a0.x;observer.y=a0.y-130;
for(let i=0;i<35;i++)offshoreTick();
assert(predator().hunting,"nearby swimmer becomes the new target");
assert.equal(predator().feedTell,0);
assert.equal(prey().members,12,"chasing the player cancels feeding");
assert(read("index.html").includes("wr19-ocean-combat1-offshore1"),"new encounter is loaded by public entry point");
console.log("PASS offshore feeding warning, one fish removed, dormant remote pair and swimmer retarget");

for(let era=0;era<=100;era+=5){
 C.setYear(era);
 const routes=A.offshoreBuoys();
 assert.equal(routes.length,2);
 assert(routes===A.offshoreBuoys(),"no per-frame route rebuilding");
 for(const {x,points} of routes){
  assert.equal(points.length,5);
  assert(points.at(-1).warn&&points.slice(0,-1).every(p=>!p.warn));
  assert(points[0].y>C.shore(x)&&points.at(-1).y<C.END);
  for(let y=points[0].y;y<=points.at(-1).y;y+=9)
   assert(C.depth(x,y)>.25&&!C.blocked(x,y,28),"route crosses dry land or a port");
 }
}
C.setYear(0);
const buoy=A.offshoreBuoys()[0].points[0];
let markers=0,dash=0;
const markerPen=new Proxy({setLineDash(loc){if(loc.length)dash++;},fill(){if(this.fillStyle==="#ffdd9a"||this.fillStyle==="#ff9e54")markers++;}},
 {get:(o,k)=>o[k]??(()=>{})});
A.drawMap(markerPen,x=>x/64,y=>y/64,{x:buoy.x,y:buoy.y-100});
assert(markers===5&&dash===1);
A.drawMap(markerPen,x=>x/64,y=>y/64,{x:buoy.x,y:buoy.y-1100});
assert(markers===5&&dash===1,"inland HUD remains uncluttered");
A.effects(markerPen,{project:(x,y,z)=>({x:200+x-buoy.x,y:250+y-buoy.y-z}),vw:450,vh:450});
assert(markers>5,"visible buoys use the shared scene projection");
assert(read("index.html").includes("offshore1-buoys1"));
console.log("PASS buoy route in every coastal era, projected world marker, and quiet inland map");

function jellyTrial(mode){
 const player={x:12030,y:7850,hp:100,r:15};
 A.reset(player);
 const spot=A.state().find(a=>a.kind==="jelly"&&a.homeX===12030);
 assert(spot&&A.safe(spot.x,spot.y,48));
 let warned=0,hit=0,total=0,t=160;
 for(let i=0;i<49;i++){
  A.tick(.03,{P:player,elapsed:t+=.03,onWarn(a){
   if(a.id!==spot.id)return;
   warned++;
   if(mode==="escape")player.x+=106;
   if(mode==="attack"){
    player.x=a.x-25;player.y=a.y;
    const result=A.strikePlayerTarget(player,t,{damage:60,facing:0,arc:1,reach:45});
    assert.equal(result?.kind,"jelly");assert(result.killed);
   }
  },onHit(a,d,kind){if(a.id===spot.id){assert.equal(kind,"jelly");hit++;total+=d;assert(i>32);}}});
 }
 assert.equal(warned,1);
 assert.equal(hit,mode==="stay"?1:0);assert.equal(total,mode==="stay"?14:0);
}
for(const mode of ["stay","escape","attack"])jellyTrial(mode);
A.reset({x:12030,y:7850});
assert.equal(A.state().filter(a=>a.kind==="jelly").length,4);
assert(read("game.js").includes('jelly:"Jellyfish sting"')&&read("index.html").includes('buoys1-jelly1'));
console.log("PASS four deep-water jellyfish; visible windup then one pulse; escape or defeat cancels damage");

for(const year of [0,50,100]){
 C.setYear(year);
 for(const [x,y,r] of [[3300,7810,16],[6950,7700,20],[10860,7750,46],[12080,7980,22],[90,8010,17]]){
  const swimmer={type:"cat",x,y,hp:100,r},route=A.shoreReturn(swimmer);
  assert(route,"no return path at "+[x,y,year]);
  assert(A.shoreReturn(swimmer)===route,"stationary guide recomputes unnecessarily");
  assert(C.canWade(route.landing.x,route.landing.y));
  let a=swimmer;
  for(const b of [route.via,route.landing].filter(Boolean)){
   const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/9);
   for(let i=1;i<=n;i++){
    const u=a.x+(b.x-a.x)*i/n,v=a.y+(b.y-a.y)*i/n;
    assert(C.depth(u,v)>0&&!C.blocked(u,v,r+6),"return guide intersects an obstacle");
   }
   a=b;
  }
  if(x===6950||x===10860)assert(Math.abs(route.landing.x-x)>=100,"port return needs a detour");
  assert.equal(A.shoreReturn({...swimmer,type:"carp"}),null);
  assert.equal(A.shoreReturn({...swimmer,flying:true}),null);
  assert.equal(A.shoreReturn({...swimmer,y:C.shore(x)+160}),null);
 }
}
C.setYear(0);
const returner={x:3300,y:7800,hp:100,r:16,type:"dog"};
A.reset(returner);
let routeMarks=0;
const returnPen=new Proxy({stroke(){if(this.strokeStyle==="#c4fff2")routeMarks++;}}, {get:(o,k)=>o[k]??(()=>{})});
A.effects(returnPen,{project:(x,y,z)=>({x:x-returner.x+225,y:y-returner.y+225-z}),vw:450,vh:450});
assert(routeMarks>=3,"return arrows absent from the scene");
A.drawMap(returnPen,x=>x/60,y=>y/60,returner);
assert(routeMarks>=4,"return path missing on the map");
assert(read("index.html").includes("jelly1-return1"));
console.log("PASS return route avoids pier and boats over changing shoreline; map, scene arrows and aquatic exclusion");
