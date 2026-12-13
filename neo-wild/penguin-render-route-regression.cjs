"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const s=fs.readFileSync(__dirname+"/webgl3d.js","utf8");new Function(s);
const start=s.indexOf(" if(drawPlayableBird3D(m,clock))"),end=s.indexOf(' if((type==="crocodile"',start);
assert(start>=0&&end>start);
const route=new Function("m","clock",`
 let animalLift=7,animalCollapseTransform={};const calls=[];
 const branch=(n,types)=>{calls.push(n);return types.includes(m.type)};
 const drawPlayableBird3D=()=>branch("bird",["crow","pigeon"]);
 const drawAquaticPlayable3D=()=>branch("aquatic",["otter","carp"]);
 const drawForestPlayable3D=()=>branch("forest",["badger","blackBear","tanuki"]);
 const drawDistinctWildlife3D=()=>branch("distinct",["penguin","armadillo","hedgehog","hyena"]);
 const drawJapaneseForestMammals3D=()=>branch("japanese",["serow"]);
 const drawPlayableFrog3D=()=>branch("frog",["frog"]);
 const drawRarePlayable3D=()=>branch("rare",["manul","tibetanFox","shoebill"]);
 const drawPenguinPlayable3D=()=>branch("penguin",["penguin"]);
 const go=()=>{${s.slice(start,end)}};
 go();return {last:calls.at(-1),clean:animalLift===0&&animalCollapseTransform===null,calls};`);
for(const [type,last] of [["penguin","penguin"],["crow","bird"],["otter","aquatic"],["badger","forest"],["hyena","distinct"],["serow","japanese"],["frog","frog"],["manul","rare"]]){
 const q=route({type},1);assert.equal(q.last,last);assert(q.clean);if(type==="penguin")assert(!q.calls.includes("distinct"));
}
const a=s.indexOf("function drawPenguinPlayable3D("),b=s.indexOf("\n/* SQUAD_WORLD_SPECIES_MESHES_V1 */",a);
assert(a>=0&&b>a);
const model=new Function("m","clock","fail",`
 let actorDetail={id:99};const scope=actorDetail,calls=[];
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function ellipsoid(...args){calls.push({kind:"orb",args,id:actorDetail.id});if(fail&&actorDetail.id===-1)throw Error("test")}
 function pyramid(...args){calls.push({kind:"bill",args,id:actorDetail.id})}
 ${s.slice(a,b)}
 let threw=false;try{drawPenguinPlayable3D(m,clock)}catch(e){if(e.message!=="test")throw e;threw=true}
 return {calls,restored:actorDetail===scope&&actorDetail.id===99,threw};`);
const run=(pose,clock=.05,fail=false)=>model({type:"penguin",x:0,y:0,r:20,dir:0,...pose},clock,fail);
const feet=q=>q.calls.filter(c=>c.kind==="orb"&&c.args[6]==="#d69b51");
const bills=q=>q.calls.filter(c=>c.kind==="bill");
const base=run({}),walk=run({vx:125,steps:.4}),slide=run({vx:125,bellySlide:.8}),jab=run({beakVisual:.18},.02),strike=run({attackAction:.3,flipperStrike:.45});
for(const q of [base,walk,slide,jab,strike]){
 assert(q.restored);assert.equal(feet(q).length,2);assert.equal(bills(q).length,2);
 assert(q.calls.every(c=>c.args.slice(0,6).every(Number.isFinite)));
 assert(feet(q).every(c=>c.args[2]-c.args[5]>=-1e-8));
 assert(bills(q).every(c=>c.id===-1));
 assert(q.calls.some(c=>c.id===34));assert(q.calls.some(c=>c.id===33));
}
assert(Math.abs(feet(slide)[0].args[0]-feet(slide)[1].args[0])>1);
assert(Math.abs(feet(slide)[0].args[2]-feet(slide)[1].args[2])>.1);
assert(bills(jab)[0].args[0]>bills(base)[0].args[0]);
assert(bills(jab)[0].args[2]-bills(jab)[1].args[2]>bills(base)[0].args[2]-bills(base)[1].args[2]);
assert(bills(slide)[0].args[2]<bills(base)[0].args[2]);
const flipper=q=>q.calls.find(c=>c.kind==="orb"&&c.args[6]==="#1b303a");
assert(flipper(strike).args[2]>flipper(base).args[2]);
const fail=run({},.05,true);assert(fail.threw&&fail.restored);
console.log("PASS penguin dispatch, 8 species routes, slide kicks, two-piece bill, attack, material restoration");
