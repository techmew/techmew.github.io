// Run: node neo-wild/material17-regression.cjs
"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/webgl3d.js","utf8");
new Function(source);
const a=source.indexOf("function drawCommonAnimal3D("),b=source.indexOf("\n return true;\n}",a)+"\n return true;\n}".length;
const fn=source.slice(a,b);
const harness=(fn)=>new Function("m","clock","fail",`let actorDetail={id:99},original=actorDetail,calls=[];const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2,window={WildFauna:{visualState:()=>({})}},combatLimbPose=()=>({dx:0,dz:0});function ellipsoid(...args){calls.push({id:actorDetail.id,args});if(fail&&actorDetail.id===-1)throw Error("test")}function pyramid(...args){ellipsoid(...args)}\n`+fn+`\nlet threw=false;try{drawCommonAnimal3D(m,clock)}catch(e){if(e.message!=="test")throw e;threw=true}return {calls,restored:actorDetail===original,threw};`);
const run=harness(fn);
const rules={"rat":{"plain":["\"#bd9892\"","\"#171c1a\"","\"#ddd0bd\"","\"#d49e9b\"","\"#c49d96\""]},"chimpanzee":{"plain":["skin","palm","\"#161a1a\"","\"#aaa398\"","\"#856342\"","\"#a27b4c\""]},"macaque":{"plain":["pink","hand","\"#242a29\"","\"#918b7c\"","\"#a69c8c\""]},"deer":{"plain":["\"#3d3931\"","\"#36322d\"","\"#28251e\"","\"#a88a62\"","\"#d5bc91\""]},"elephant":{"plain":["\"#a9a99a\"","\"#313b37\"","\"#e7dfc7\""]},"lion":{"plain":["\"#352c24\"","\"#382b24\"","\"#efe2c9\""],"tiles":{"\"#8d663d\"":26,"\"#a67a47\"":26}},"giraffe":{"plain":["\"#574332\"","\"#876643\""]},"zebra":{"plain":["\"#282d2d\"","\"#454847\""]}},samples=[{},{"vx":80,"step":2,"swing":0.2,"lionRoarPose":0.7,"chimpTell":1,"chimpAttackKind":"branch","macaqueTell":1},{"chimpTell":1,"chimpAttackKind":"rock","macaqueThrowPose":0.1,"foragePose":1}];
let checks=0;
for(const [type,rule] of Object.entries(rules))for(const pose of samples){
 const m={type,x:10,y:20,r:20,dir:.3,...pose},result=run(m,2,false);
 assert(result.restored);assert(result.calls.some(c=>c.id===99));assert(result.calls.some(c=>c.id===-1));
 for(const c of result.calls){const key=JSON.stringify(c.args[6]);if(rule.plain.includes(key)||(["chimpanzee","macaque"].includes(type)&&["#978274","#827164","#b7847b","#c8958b"].includes(c.args[6])))assert.equal(c.id,-1,type+" "+key);if(rule.tiles?.[key]!==undefined)assert.equal(c.id,rule.tiles[key]);checks++;}
 const failure=run(m,2,true);assert(failure.threw&&failure.restored);
}
console.log("material17 regression PASS",checks,"geometry calls");
