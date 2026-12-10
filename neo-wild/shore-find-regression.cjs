"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),read=n=>fs.readFileSync(__dirname+"/"+n,"utf8");
const w={};for(const f of ["coast.js","marine.js","tideline.js"])new Function("window",read(f))(w);
const C=w.WildCoast,A=w.WildTideLine,M=w.WildMarine;
let weather="CLEAR";w.WildSevereWeather={frameWeather:()=>({weather})};
function glints(P,t,zoom=1){
 const hits=[],ctx=new Proxy({fill(){if(this.fillStyle==="#fff4bd"||this.fillStyle==="#ffd584")hits.push(this.fillStyle);}}, {get:(o,k)=>o[k]??(()=>{})});
 A.effects(ctx,{P,elapsed:t,project:(x,y,z)=>({x:250+(x-P.x)*zoom,y:250+(y-P.y)*zoom-z}),vw:500,vh:500});
 return hits.length;
}
for(const yr of [0,25,50,75,100]){
 C.setYear(yr);A.restore(null,20);
 const p=A.point(A.sites[0]),P={type:"cat",x:p.x-215,y:p.y-48,hp:80,r:14,speed:210,hunger:60,sp:95,maxSp:100},old={...P};
 M.reset(P);
 assert.equal(M.activeAttackCrosses(P,p),false);
 assert.equal(glints(P,20),3,"nearby shore-food discovery at year "+yr);
 assert.equal(glints({...P,type:"dog"},20),3);
 assert.equal(glints({...P,y:C.shore(P.x)+2},20),0);
 assert.equal(glints({...P,flying:true},20),0);
 assert.equal(glints({...P,type:"carp"},20),0);
 assert.equal(glints({...P,hunger:100,sp:100},20),0);
 assert.equal(glints(P,20,4),0);
 assert.equal(glints(P,93),0,"no light when prior to arrival the tide closes");
 assert.equal(glints(P,94),0,"no light at high tide");
 for(const rough of ["WIND","THUNDER"]){weather=rough;assert.equal(glints(P,20),0);}
 weather="CLEAR";
 w.WildCoast={...C,blocked:(x,y,r)=>C.blocked(x,y,r)||(x>p.x-145&&x<p.x-80)};
 assert.equal(glints(P,20),0,"same shore point, but direct path obstructed");
 w.WildCoast=C;
 w.WildMarine={...M,activeAttackCrosses:()=>true};
 assert.equal(glints(P,20),0,"no attraction into an active warning");
 w.WildMarine=M;
 const eater={...P,x:p.x,y:p.y};
 assert.equal(A.forage(eater,20,()=>true,()=>true).status,"foraged");
 assert.equal(glints(P,20),0,"glints disappear after actual collection");
 const saved=A.snapshot();A.restore(saved,20);assert.equal(glints(P,20),0);
 A.restore(null,20);assert.equal(glints(P,20),3,"old save without supplemental state works");
 assert.deepEqual(P,old);
}
assert(read("index.html").includes("tideline.js?rev=wr19-forage2-tide-watch1-shore-find1"));
assert(read("index.html").includes("entry-foam1-shore-find1"));
console.log("Shore food discovery: 5 eras, JP/EN-independent, tide, terrain, telegraphed hazard, harvest/continue and old-save checks PASS");
