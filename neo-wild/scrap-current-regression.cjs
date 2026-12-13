"use strict";
const fs=require("node:fs"),a=require("node:assert/strict"),read=n=>fs.readFileSync(__dirname+"/"+n,"utf8");
let wave=false;
const w={WildCatastrophe:{state:()=>wave?{kind:"tsunami"}:null}};
for(const n of ["coast.js","marine.js"])new Function("window",read(n))(w);
const C=w.WildCoast,M=w.WildMarine;
let count=0,maxArrival=0,minArrival=24;
const sameActor=(P,q)=>a.deepEqual(P,q,"food drift must not move the player");
for(let year=0;year<=100;year+=5)for(const [x,y,landing] of [[3300,7800,3500],[9500,7840,9330]]){
 C.setYear(year);
 const P={x,y:y-450,hp:130,r:16},initial={...P};
 M.reset(P);let f,ts=119;
 while(ts<139&&!f)M.tick(.03,{P,elapsed:ts+=.03,onScavenge:v=>{f={...v,sharkScrap:v.source,amount:7};return true;}});
 a.ok(f&&f.ttl===24,"real encounter");
 const start={...f}; wave=true; M.tickScrap(f,.03,P); wave=false; a.deepEqual(f,start,"tsunami pauses drift");
 let at=0,arrivals=0;
 const bank={x:landing,y:C.shore(landing)+27};
 while(f.ttl>.03){
  f.ttl-=.03;const oldY=f.y;
  M.tickScrap(f,.03,bank,()=>{arrivals++;at=24-f.ttl;});
  a.ok(f.y<=oldY+.000001&&C.depth(f.x,f.y)>=.083,"fish must move shoreward in water");
  a.equal(C.blocked(f.x,f.y,16),false,"no object overlap");
  if(f.driftBank)a.equal(f.x,landing);
 }
 a.ok(at>7&&at<20,"valid fast/deep and delayed/shallows windows: "+year+":"+x+":"+at);
 a.equal(arrivals,1,"one landing notification");a.equal(f.amount,7);a.ok(C.depth(f.x,f.y)<.18&&C.canWade(f.x,f.y));
 a.ok(!M.state().some(s=>s.kind==="shark"&&Math.hypot(s.x-f.x,s.y-f.y)<115),"already outside nearby bite radius");
 maxArrival=Math.max(maxArrival,at);minArrival=Math.min(minArrival,at);
 sameActor(P,initial);count++;
}
for(const f of [{x:3500,y:7500,ttl:24,amount:7},{x:3500,y:7500,ttl:24,amount:7,sharkScrap:32},{x:3500,y:7500,ttl:0,amount:7,sharkScrap:30}]){
 const q={...f};M.tickScrap(f,.06,{x:3500,y:7500});a.deepEqual(f,q);
}
const g=read("game.js"),m=read("marine.js"),i=read("index.html");
a.match(g,/if\(\(food.ttl-=dt\)<=0\).*\n  else if\(food.sharkScrap!=null\)window.WildMarine\?\.tickScrap/);
a.match(g,/else if\(food.sharkScrap!=null\).*\n[^\n]+\n[^\n]+小魚が足元の浅瀬/);a.match(m,/drawScrapCurrent\(ctx,f,\{project,vw,vh\},a\)/);
a.equal((i.match(/scrap-current1/g)||[]).length,2);new Function(g);new Function(m);
console.log("PASS",count,"real shark catches to shallow-water pickups after "+minArrival.toFixed(1)+"–"+maxArrival.toFixed(1)+"s, no player motion or food duplication.");
