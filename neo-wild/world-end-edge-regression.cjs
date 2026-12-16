"use strict";
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=fs.readFileSync(__dirname+"/game.js","utf8").split("function meleeContacts(")[1].split("\nfunction resolveAttack")[0];
const actor={type:"cat",r:16,x:0,y:0,dir:0,groundZ:0},target={type:"worldEnd",worldEndBoss:true,r:345,x:393,y:0,hp:200,groundZ:0};
let barrier=125,last=null;
const env={P:actor,mobs:[target],window:{},dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),hitboxesOverlap:(a,b,d)=>d<=a.r+b.r,
 lineBlocked:(a,b)=>{last=b;return a.x<barrier&&b.x>=barrier;}};
vm.createContext(env);vm.runInContext("function meleeContacts("+code,env);
const hit=()=>env.meleeContacts(null,"claw");
assert.equal(hit().length,1);assert.equal(last.x,53);assert.equal(hit()[0].touch.x,53);
barrier=30;assert.equal(hit().length,0,"wall before contact still blocks");
barrier=125;target.x=410;assert.equal(hit().length,0,"no reach increase");
target.x=330;barrier=13;assert.equal(hit().length,0,"local wall still blocks when already within radius");
target.x=393;barrier=125;target.type="oldBear";target.worldEndBoss=false;
env.bearStyle=()=>null;assert.equal(hit().length,0,"ordinary target still needs line to center");assert.equal(last.x,393);
console.log("PASS world-end melee near edge, physical cover, preserved range, inside-radius cover, and ordinary targets.");
