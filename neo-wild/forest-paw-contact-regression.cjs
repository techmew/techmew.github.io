// Run: node neo-wild/forest-paw-contact-regression.cjs
"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const src=fs.readFileSync(__dirname+"/webgl3d.js","utf8");new Function(src);
const harness=(src)=>{const a=src.indexOf("function drawJapaneseForestMammals3D("),b=src.indexOf("/* Native swimmer silhouettes",a),c=src.indexOf("function combatLimbPose("),d=src.indexOf("\nfunction ",c+1);return new Function("m","clock","fail",`const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let actorDetail={id:99},original=actorDetail,calls=[];function ellipsoid(...args){calls.push({kind:"orb",args,id:actorDetail.id})}function pyramid(...args){calls.push({kind:"claw",args,id:actorDetail.id});if(fail&&actorDetail.id===-1)throw Error("test");}\n`+src.slice(c,d)+"\n"+src.slice(a,b)+`\nlet threw=false;try{if(m.type==="raccoonDog"||m.type==="serow")drawJapaneseForestMammals3D(m,clock);else drawForestPlayable3D(m,clock)}catch(e){if(e.message!=="test")throw e;threw=true}return {calls,restored:actorDetail===original&&actorDetail.id===99,threw};`);},check=(run,types,poses)=>{let n=0;for(const type of types)for(const pose of poses){const m={type,x:0,y:0,r:20,dir:0,...pose},r=run(m,2,false);if(!r.restored||!r.calls.length)throw Error("scope "+type);
 const color=type==="badger"?"#383532":type==="blackBear"?"#302e2c":type==="serow"?"#302f2c":"#292927";
 const paws=r.calls.filter(c=>c.kind==="orb"&&c.args[6]===color);if(paws.length!==4)throw Error("paw count "+type);
 for(const p of paws){if(p.args[2]-p.args[5]<-1e-8)throw Error("below ground "+type);}
 if(type==="badger"||type==="blackBear"){const claws=r.calls.filter(c=>c.kind==="claw");if(claws.length!==6)throw Error("claw count");
 for(const c of claws){if(c.id!==-1)throw Error("claw material");const p=paws.reduce((a,b)=>Math.hypot(c.args[0]-a.args[0],c.args[1]-a.args[1])<Math.hypot(c.args[0]-b.args[0],c.args[1]-b.args[1])?a:b);if(Math.abs((c.args[2]-p.args[2])-(type==="badger"?-.4:-.8))>1e-8)throw Error("claw detached");}
 const fail=run(m,2,true);if(!fail.threw||!fail.restored)throw Error("scope leak");
 }
 if(r.calls.some(c=>c.args.slice(0,6).some(v=>!Number.isFinite(v))))throw Error("nonfinite");n+=r.calls.length;
}return n;};
const run=harness(src);
assert.equal(check(run,["badger","blackBear","raccoonDog","serow","tanuki"],[{},{"vx":125,"steps":0.4},{"vx":125,"steps":1.1,"swing":0.1,"attackAction":0.3,"attackActionStep":1,"rushActiveStep":1},{"vx":90,"steps":2,"swing":0.12,"attackAction":0.3,"attackActionStep":4,"rushActiveStep":4},{"ageStage":"young","vx":50,"steps":1.2}]),720);
console.log("PASS forest paw contact, claw attachment and scope recovery",720,"parts");
