"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const W={};
for(const f of ["coast.js","marine.js"])new Function("window",fs.readFileSync(__dirname+"/"+f,"utf8"))(W);
const C=W.WildCoast,M=W.WildMarine;
const weather={};W.WildSevereWeather={frameWeather:()=>weather};
function measure(P,viewport=1000){
 M.reset(P);let left,segments=[];
 const ctx=new Proxy({
  stack:[],save(){this.stack.push(this.strokeStyle);},restore(){this.strokeStyle=this.stack.pop();},
  moveTo(x,y){left={x:x+P.x-500,y:y+P.y-500};},
  lineTo(x,y){if(this.strokeStyle==="#e7faf3"||this.strokeStyle==="#9ddad9")segments.push([this.strokeStyle,left,{x:x+P.x-500,y:y+P.y-500}]);}
 },{get:(o,k)=>o[k]??(()=>{})});
 M.effects(ctx,{project:(x,y)=>({x:x-P.x+500,y:y-P.y+500}),vw:viewport,vh:viewport});
 return segments;
}
const x=2030;
for(const year of [0,50,85,100]){
 C.setYear(year);
 for(const type of ["cat","dog"]){
  const P={x,y:C.shore(x)-45,type,hp:100,r:16},orig={...P};
  const bands=measure(P);
  assert(bands.length>=20);
  for(const [color,...points] of bands)for(const pt of points)
   assert(Math.abs(C.depth(pt.x,pt.y)-(color==="#e7faf3"?.05:.28))<1e-6);
  assert.deepEqual(P,orig);
  assert(!measure(P,300).length);
  for(const patch of [{y:C.shore(x)-180},{y:C.shore(x)+65},{type:"carp"},{type:"deer"},{hp:0},{flying:true},{jumpHeight:20},{_ufoAbducting:true}]){
   assert(!measure({...P,...patch}).length,JSON.stringify(patch));
  }
  for(const storm of ["WIND","THUNDER"]){weather.weather=storm;assert(!measure(P).length);delete weather.weather;}
 }
}
C.setYear(0);
const pier=C.piers[0],P={x:pier.x-125,y:C.shore(pier.x-125)-47,type:"dog",hp:100,r:16};
const clipped=measure(P);assert(clipped.length);
for(const [,a,b] of clipped)assert(Math.max(a.x,b.x)<=pier.x-P.r,"foam must not cut across pier edge");
assert(!measure({...P,x:pier.x+100,y:C.shore(pier.x+100)-35}).length);
console.log("Shore foam: true coast depth in four eras; cat/dog only; pier, severe weather, aerial and viewport clipping PASS");
