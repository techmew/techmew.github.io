"use strict";
const A=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const now=fs.readFileSync(path.join(__dirname,"mountain.js"),"utf8");
const before=process.argv[2]?fs.readFileSync(process.argv[2],"utf8"):now.replace("height,fitTrailScenery,snowCover,active","height,fitTrailScenery,snowCover:(x,y,t=0)=>active(x,y)?rawSnowCover(x,y,t):0,active");
function load(s){
 let trig=0, M=Object.create(Math);M.sin=(...p)=>{trig++;return Math.sin(...p);};M.cos=(...p)=>{trig++;return Math.cos(...p);};
 const window={};const ctx={window,Math:M};
 vm.runInNewContext(s,ctx);
 return {a:window.WildMountain,count:()=>trig};
}
const old=load(before),newer=load(now);
const sample=(a,coords)=>coords.map(p=>a.snowCover(...p));
const grid=[];
for(let x=10320;x<=13536;x+=96)for(let y=2640;y<=5040;y+=96)grid.push([x,y]);
const known=sample(old.a,grid);
A.deepEqual(sample(newer.a,grid),known);
const priorOld=old.count(),priorNew=newer.count();
A.deepEqual(sample(old.a,grid),known);A.deepEqual(sample(newer.a,grid),known);
const oldCalls=old.count()-priorOld,newCalls=newer.count()-priorNew;
A(oldCalls>20000&&newCalls<oldCalls/9,[oldCalls,newCalls]);
for(let x=8500;x<=13600;x+=139)for(let y=880;y<5400;y+=213){
 for(const p of [[x,y,-20],[x+.5,y+.25,0],[x,y,24],[x,y,0]]){
  A.equal(newer.a.snowCover(...p),old.a.snowCover(...p));
 }
}
for(let x=10400;x<12500;x++)for(let n=0;n<4;n++){
 let y=2760+n*64;A.equal(newer.a.snowCover(x,y),old.a.snowCover(x,y));
}
A.deepEqual(sample(newer.a,grid),known,"cache eviction preserves exact coverage");
console.log(JSON.stringify({samples:grid.length,mathCallsBefore:oldCalls,mathCallsWarm:newCalls,contourParity:true}));
