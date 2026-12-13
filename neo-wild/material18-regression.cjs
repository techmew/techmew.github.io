// Run: node neo-wild/material18-regression.cjs
"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/webgl3d.js","utf8");new Function(source);
const a=source.indexOf("function drawStrongAnimal3D("),b=source.indexOf("\n return true;\n}",a)+"\n return true;\n}".length;
const harness=(fn)=>new Function("m","clock","fail",`let actorDetail={id:99},original=actorDetail,calls=[];const window={WildDodgeCounter:{pawLift:()=>.6,scrape:()=>.4}};function ellipsoid(...args){calls.push({id:actorDetail.id,args});if(fail&&actorDetail.id===-1)throw Error("test")}function pyramid(...args){ellipsoid(...args)}\n`+fn+`\nlet threw=false;try{drawStrongAnimal3D(m,clock)}catch(e){if(e.message!=="test")throw e;threw=true}return {calls,restored:actorDetail===original&&actorDetail.id===99,threw};`);
const run=harness(source.slice(a,b)),rules={"alpha":{"#d3cbb3":-1,"#ebbb61":-1,"#10191b":-1,"#e3dcc9":-1,"#171f22":-1},"giantGorilla":{"#262827":-1,"#8d8076":-1,"#35332f":-1,"#b5aa9b":-1},"giantElephant":{"#e9e0cc":-1,"#323936":-1},"albinoWolf":{"#cf9e9e":-1},"giantLizard":{"#ddbf75":-1,"#19291f":-1},"rhino":{"#e7ddc6":-1,"#c7bda8":-1,"#252521":-1},"giantCrocodile":{"#3a2827":-1,"#ece1c3":-1,"#e8d188":-1,"#192b22":-1},"giantHippo":{"#2a2528":-1,"#4b383b":-1},"giantAnaconda":{"#dfcc82":-1},"giantSnake":{"#f4da86":-1,"#172521":-1,"#cb6e75":-1},"oldBear":{"#efdfbb":-1,"#e8bd82":-1,"#281f1b":-1},"giantBoar":{"#f4e5bf":-1,"#4b352e":-1},"oneEyedWolf":{"#d6b276":-1,"#171d1e":-1,"#f4e8b8":-1,"#b08c86":-1},"whiteTiger":{"#d9ae70":-1},"blackPanther":{"#b9bec5":-1,"#e8b85e":-1,"#12151b":-1,"#9ca3aa":-1,"#a65a65":-1},"giantLion":{"#966438":26,"#a36c37":26,"#f6d19a":-1},"giantMoose":{"#d6bb8b":-1,"#261d19":-1},"giantBuffalo":{"#e2d4af":-1,"#e8c78a":-1},"giantHyena":{"#f0d398":-1}},cases=[{},{"vx":100,"steps":2,"step":2,"attackAction":0.3,"jawSnap":0.5,"deathRollPose":0.3,"hornCharge":0.6,"chargeTime":0.3,"rock":{"x":20,"y":30}},{"vx":10,"steps":3,"step":3,"attackAction":0.1,"jawSnap":0}];
let checks=0;
for(const [type,rule] of Object.entries(rules))for(const pose of cases){
 const m={type,x:10,y:20,r:30,dir:.3,...pose},r=run(m,2,false);
 assert(r.restored);assert(r.calls.some(c=>c.id===99));assert(r.calls.some(c=>c.id===-1));
 for(const c of r.calls){const id=rule[c.args[6]];if(id!==undefined)assert.equal(c.id,id,type+" "+c.args[6]);checks++;}
 const failed=run(m,2,true);assert(failed.threw&&failed.restored);
}
const eagle=run({type:"giantEagle",x:10,y:20,r:30},2,false);assert(eagle.restored&&eagle.calls.some(c=>c.id===-1));
console.log("PASS boss material assignments",checks,"parts, scope restoration, eagle regression");
