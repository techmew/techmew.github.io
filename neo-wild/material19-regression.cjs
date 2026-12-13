"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/webgl3d.js","utf8");new Function(source);
const a=source.indexOf(" // Explicit material scopes for smooth details;"),b=source.indexOf("\n animalLift=0;animalCollapseTransform=null;\n}",a);
const harness=(section)=>new Function("type","pose","fail",`const m={type,...pose},r=20,clock=2,player=true,cat=type==="cat",fox=type==="fox",wolf=type==="wolf",rabbit=type==="rabbit",rat=type==="rat",pigeon=type==="pigeon",large=wolf||type==="boar",base="#aabbcc",torso="#998877",belly="#eeeedd",h=20,dir=.3,attackReach=pose.attackReach||0,attackPrep=.2,rushPose=pose.rushPose||3,chargePose=false,gait=.4,moving=.5,crouch=.1,kickPose=0,resting=false,collapse=0,phase=.4,bodyBob=.3,bodyDrive=.2,turboPose=0,headAttention=.1,TAU=Math.PI*2,foreDrive=(s,v)=>v,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),fx=(x,y)=>x,fy=(x,y)=>y,color=c=>c,collapseVertex=v=>v;let animalLift=0,actorDetail={id:99},scope=actorDetail,calls=[];function draw(kind,args){calls.push({kind,args,id:actorDetail.id});if(fail&&actorDetail.id===-1)throw Error("test")}const ellipsoid=(...args)=>draw("orb",args),pyramid=(...args)=>draw("pyramid",args),triangle=(...args)=>draw("triangle",args),quad=(...args)=>draw("quad",args);let threw=false;try{`+section+`}catch(e){if(e.message!=="test")throw e;threw=true}return {calls,restored:actorDetail===scope&&scope.id===99,threw};`);
const run=harness(source.slice(a,b));
const types=["cat","dog","wolf","fox","rabbit","rat","boar","pigeon","alpha"],poses=[{},{"attackReach":0.7,"rushPose":3},{"attackReach":0.4,"rushPose":5,"jumpTime":1}];
let checks=0;
for(const type of types)for(const pose of poses){
 const q=run(type,pose,false);assert(q.restored);assert(q.calls.some(c=>c.id===99));assert(q.calls.some(c=>c.id===-1));
 for(const c of q.calls){
 const col=c.kind==="orb"?c.args[6]:c.kind==="pyramid"?c.args[6]:c.kind==="triangle"?c.args[3]:null;
 if(["#dfaa9c","#ba9a83","#e9d7ad","#d6b46c","#ba928b","#b27672","#c69590","#dedbcb","#28302b","#d1f18e","#edcc88","#172420"].includes(col))assert.equal(c.id,-1,type+" "+col);
 if(["#f6efe0","#f1dfbf"].includes(col))assert.equal(c.id,31,type+" "+col);
 checks++;
 }
 const fail=run(type,pose,true);assert(fail.threw&&fail.restored);
}
console.log("PASS primary animal materials",checks,"parts and scope recovery");
