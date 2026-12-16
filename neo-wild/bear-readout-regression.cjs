const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync(__dirname+"/game.js","utf8");
const start=source.indexOf("const oldBearWindows=new WeakMap();"),end=source.indexOf("function updateBossSignature",start);
const result=vm.runInNewContext(`
 let elapsed=3,P={};
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const equippedWeapon=()=>({id:"first-gear-v1:"+P.type,bearCounter:"reach"});
 const label=()=>{},starterText=s=>s;
 ${source.slice(start,end)}
 P.type="cat";
 const b={type:"oldBear",strongBoss:true,hp:100,signature:{shape:"ground",time:.6,total:1.2}};
 const before=bearReadout(b,"reach").ratio;
 const wrong=bearReadout(b,"quick");
 const blocked=bearReadout({...b,salvageCacheId:"special"},"reach");
 openBearCounter(b,b.signature);
 b.signature=null;
 const open=bearReadout(b,"reach").hits;
 elapsed+=.615;
 const half=bearReadout(b,"reach").ratio;
 P={type:"cat"};
 const stranger=bearReadout(b,"reach");
 openBearCounter(b,{shape:"ground"});
 oldBearWindows.get(b).hits=0;
 const spent=bearReadout(b,"reach");
 openBearCounter(b,{shape:"ground"});
 elapsed+=1.24;
 const expired=bearReadout(b,"reach");
 ({before,wrong,blocked,open,half,stranger,spent,expired})
`);
for(const key of ["wrong","blocked","stranger","spent","expired"])assert.equal(result[key],null,key);
assert.equal(result.before,.5);
assert.equal(result.open,1);
assert.ok(Math.abs(result.half-.5)<1e-9);
assert.match(source,/if\(cue&&!lineBlocked\(P,m\)&&!insideShelter\(P\)\)drawBearReadout\(m,cue\)/);
console.log("PASS bear readout: shared timing, style and actor ownership, no false/expired counter.");
