"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),read=n=>fs.readFileSync(__dirname+"/"+n,"utf8");
const w={};for(const n of ["coast.js","marine.js"])new Function("window",read(n))(w);
const C=w.WildCoast,A=w.WildMarine;
const game=read("game.js"),cb=game.slice(game.indexOf("  onScavenge:piece=>"),game.indexOf("  onOpen:a=>",game.indexOf("  onScavenge:piece=>"))).trim().replace(/,$/,""),food=[],messages=[],sounds=[];
const cb1=new Function("carcasses","window","label","playEffect","return ({"+cb+"}).onScavenge")(food,{},(...x)=>messages.push(x),(...x)=>sounds.push(x));
let successes=0;
for(let yr=0;yr<=100;yr+=5)for(const sx of [3300,9500]){
 C.setYear(yr);food.length=0;
 const P={x:sx,y:(sx===3300?7800:7840)-460,hp:130,r:16};A.reset(P);
 const shark=A.state().find(a=>a.preyHomeX===sx),initial=A.schoolState().find(s=>s.homeX===sx).members;
 let t=116;
 const frame=()=>A.tick(.03,{P,elapsed:t+=.03,onScavenge(piece){
  assert(t>=120);assert.equal(piece.source,shark.id);
  assert(C.depth(piece.x,piece.y)>.53&&!C.blocked(piece.x,piece.y,56));assert.equal(piece.ttl,24);
  assert(A.schoolState().find(s=>s.homeX===sx).members<initial);
  return cb1(piece);
 }});
 for(let i=0;i<120;i++)frame();
 assert.equal(food.length,0,"no scrap before year one");
 while(t<135&&!food.length)frame();
 assert.equal(food.length,1,yr+":"+sx);
 assert.equal(food[0].seaCatch,"fish");assert.equal(food[0].amount,7);
 assert.equal(cb1({x:1,y:1,source:shark.id,ttl:24}),false,"duplicate food suppressed");
 const remote=A.state().find(a=>a.offshore&&a.id!==shark.id);
 assert(!remote.feedSplash);
 const a=A.state().find(a=>a.id===shark.id);
 P.x=a.x;P.y=a.y-128;
 for(let j=0;j<33;j++)frame();
 assert(A.state().find(a=>a.id===shark.id).hunting,"feeding shark still retargets nearby swimmer");
 assert.equal(food.length,1);
 assert(sounds.at(-1)[0]==="stepWater"&&messages.at(-1)[2].includes("小魚"));
 successes++;
}
assert.equal(successes,42);
assert(game.includes("scraps:carcasses")&&read("index.html").match(/shark-scrap1/g).length===2);
new Function(game);
console.log("PASS 42 live offshore hunts, actual catch before food, no early/duplicate food, open-water checks, normal retargeting, 24-second existing food");
