"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const w={};
for(const file of ["coast.js","tideline.js"])new Function("window",fs.readFileSync(__dirname+"/"+file,"utf8"))(w);
const A=w.WildTideLine,C=w.WildCoast;
for(const year of [0,25,50,75,100]){
 C.setYear(year);
 for(const site of A.sites){
  const p=A.point(site);assert(p,site.id+" displaced or blocked at year "+year);
  if(site.offshore)assert(C.canPaddle(p.x,p.y));else assert.equal(C.depth(p.x,p.y),0);
 }
}
C.setYear(0);
const site=A.point(A.sites[1]),P={x:site.x,y:site.y,sp:40,maxSp:100,hunger:40,hp:100,r:17};
const yes=()=>true,no=()=>false;
assert(A.ready(site,0));assert(!A.ready(site,65));
assert.equal(A.nearest({...P,y:C.shore(P.x)-2},0),null);
assert.equal(A.nearest({...P,jumpTime:.4},0),null);
assert.equal(A.nearest(P,0,no),null);
assert.equal(A.forage(P,0,yes,no).status,"save_error");
assert.deepEqual([P.sp,P.hunger],[40,40]);
assert(A.ready(site,0));
assert.equal(A.forage(P,0,yes,yes).status,"foraged");
assert.deepEqual([P.sp,P.hunger],[54,64]);
assert.equal(A.forage(P,0,yes,yes),null);
const snapshot=A.snapshot();
A.restore({...snapshot,garbage:50,"west-pool":15},0);
assert.deepEqual(A.snapshot(),snapshot);
assert.equal(A.forage({...P,sp:100,hunger:100},156,yes,yes).status,"full");
assert.equal(A.forage(P,156,yes,yes).status,"foraged");
let calls=0;
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{calls++})});
A.drawMap(ctx,x=>x,y=>y,P,156);
A.effects(ctx,{P,elapsed:156,project:(x,y)=>({x:x-P.x+250,y:y-P.y+250}),vw:500,vh:500});
assert(calls>25);
console.log("PASS six tide sites in all eras, low-tide cycles, rollback, reload, reach and visuals");
