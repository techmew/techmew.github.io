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
