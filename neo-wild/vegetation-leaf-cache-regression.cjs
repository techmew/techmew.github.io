"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),vm=require("node:vm");
const {createHash}=require("node:crypto");
const current=fs.readFileSync(require("node:path").join(__dirname,"webgl3d.js"),"utf8");
function simulate(src){
 const plants=Array.from({length:28},(_,i)=>({x:120+i*3,y:500+i,r:8+i*2,type:i%3,phase:i/11,denSite:i%7===0,trainingCover:i%11===0}));
 let tris=[],calls=0;
 const math=Object.create(Math);
 for(const k of ["sin","cos"])math[k]=x=>{calls++;return Math[k](x)};
 const env={Math:math,color:c=>c,triangle:(...x)=>tris.push(x),plants,
 window:{WildMountain:{height:(x,y)=>x/20+y/23},WildEastExpedition:{brushMotion:(p,t)=>({x:p.x*t/1000,y:p.y*t/-1750})}}};
 vm.createContext(env);
 vm.runInContext(src.slice(src.indexOf("const SEASONAL_FOLIAGE"),src.indexOf("// Food shares depth")),env);
 return [1,1,1,0,2,3,3,2,1,0].map((season,i)=>{
  const t=i*3.17;
  if(i===3)plants[11].x+=30;
  if(i===5)plants[7].phase+=.3;
  if(i===6){plants[19].r+=7;plants[4].type=2;}
  if(i===8)plants[9]={...plants[9],y:777};
  tris=[];calls=0;
  Object.assign(env,{t,season});
  vm.runInContext("for(const p of plants)vegetation(p,t,season);",env);
  return [calls,tris.length,createHash("sha256").update(JSON.stringify(tris)).digest("hex")];
 });
}
const after=simulate(current);
const total=v=>v.reduce((sum,row)=>sum+row[0],0);
if(process.argv[2]){
 const before=simulate(fs.readFileSync(process.argv[2],"utf8"));
 assert.deepEqual(after.map(x=>x.slice(1)),before.map(x=>x.slice(1)));
 assert.ok(after.every((x,i)=>x[0]<before[i][0]));
 console.log(JSON.stringify({before,after,beforeTotal:total(before),afterTotal:total(after)}));
}else{
 const baseline=[
  [2094, 1396, "74fb51cd385e8541b43d6dc32e834e5288e427a6ad3751fe8749cb7ee08a6a1d"],
  [698, 1396, "5e0621c92dadd7429f9e55691c52529de82e6ac2c43f0d96c7a95a64dedaf615"],
  [698, 1396, "9509475515a9724109c6d90e2fc282145e1daab4253e9c3c61e2a3fe5d6fa5b6"],
  [460, 920, "97fb5c3c612f3d61458adb551a934065af00ecf2c173de7904b8e1a7d3b459e6"],
  [698, 1396, "c3e589114f7a8e203e50b2cc051e33717552b3e54f0a2ca1a98f4a74b4b2e8db"],
  [746, 1396, "c6bbf83c6d2c1c1d0e763556b2ab1b523a10f52f9f4bfbd135fbc6a53dc89095"],
  [840, 1448, "376baddf2bdab08ee6489604067d04d8ac07732b27247fde85fe1dcae297d472"],
  [724, 1448, "7befc64a0b6dd83865068c5b758f71d4c1f56136e01d2410505488e8fa39f620"],
  [772, 1448, "c2be7c6a036ba11a8f724018f498146cc33279fe5ec6fbe8f2ea94e1d07dbd0f"],
  [452, 904, "a8e71ff3b34656cbf5bd0b35c26d38e015f138d8a3d1dc0771ae526503fc5a90"]
 ];
 assert.deepEqual(after,baseline);
 console.log("Vegetation: exact dynamic geometry/colors across seasons, motion and cache invalidations");
}
