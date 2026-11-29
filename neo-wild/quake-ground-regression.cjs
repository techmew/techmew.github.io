"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const events=[{kind:"fissure",x:800,y:800,length:110,width:14,year:0,duration:5,angle:0},
 {kind:"fallen_tree",x:1000,y:900,year:0,duration:5,angle:0,scale:3}];
const memory={getItem:()=>JSON.stringify({events,paceVersion:3}),setItem(){}};
const window={};vm.runInNewContext(fs.readFileSync(__dirname+"/disaster-world.js","utf8"),{window,localStorage:memory});
const api=window.WildDisaster,p={x:800,y:800,r:14,hp:100};
assert(!api.blocked(p.x,p.y,p.r,1,p));assert(api.blocked(p.x,p.y,p.r,1));
assert(!api.fallAt({...p,jumpTime:.2},1));assert(!api.fallAt({...p,flying:true},1));assert(!api.fallAt({...p,y:825},1));
assert(api.fallAt(p,1));assert.equal(p.hp,0);assert.equal(p.deathReason,"fissure");
assert(!api.fallAt({...p,hp:100},6));
const jumper={x:1000,y:840,r:14,hp:100};
assert(api.blocked(1000,900,14,1,jumper));
const vault=api.vault(jumper,Math.PI/2,1,70);assert(vault.distance>105);
assert(!api.blocked(1000,900,14,1,{...jumper,logVault:vault,jumpTime:.15}));
assert(!api.blocked(1000,840+vault.distance,14,1,jumper));
console.log("PASS fissure entry, airborne crossing, landing, expiry and giant log vault");
