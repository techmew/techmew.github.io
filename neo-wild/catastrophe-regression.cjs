"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),read=n=>fs.readFileSync(__dirname+"/"+n,"utf8");
const w={};for(const n of ["coast.js","mountain.js","catastrophe.js"])new Function("window",read(n))(w);
const C=w.WildCatastrophe;
for(const n of ["game.js","webgl3d.js"])new Function(read(n));
const P={x:3000,y:6200,r:16,hp:100,type:"cat"},fish={x:3000,y:6600,r:15,hp:100,type:"carp"},roof={x:3000,y:6400,r:15,hp:100,groundZ:50},boss={x:3000,y:6400,r:100,hp:100,type:"worldEnd"};
let hits=[],moves=[],api={P,mobs:[fish,roof,boss],elapsed:0,move:(o,dx,dy)=>{moves.push([o,dx,dy]);o.x+=dx;o.y+=dy;},insideShelter:()=>false,onHit:(o,d,k)=>hits.push([o,d,k])};
assert(C.force("tsunami",api));assert(!C.force("volcano",api));
let max=0;for(let i=0;i<1000;i++){api.elapsed+=.03;C.tick(.03,api);max=Math.max(max,C.depth(3000,6200));if(i<160){assert.equal(hits.length,0);assert.equal(moves.length,0);}}
assert(max>.3);assert(hits.length>0&&hits.every(([o,d,k])=>o===P&&d<=12&&k==="tsunami"));assert(moves.some(v=>v[2]<0));assert(!C.state());assert.equal(C.depth(3000,6200),0);
P.x=11300;P.y=w.WildMountain.center(11300)+100;api.mobs=[];hits=[];assert(C.force("volcano",api));let meshes=0;
for(let i=0;i<350;i++){api.elapsed+=.03;C.tick(.03,api);if(i%20===0)C.mesh((p,c)=>{assert(p.flat().every(Number.isFinite));meshes++;});}
assert(meshes>0);assert(hits.some(v=>v[2]==="volcano"));C.clear();assert(!C.state());
assert(!C.ruin({seed:200,y:3000,roofZ:30},100));assert(!C.ruin({seed:200,y:3000,interior:true},100));assert(!C.ruin({seed:200,y:3000},20));assert(C.ruin({seed:200,y:3000},100));let a=0,b=0;C.sandTiles(20,()=>a++);C.sandTiles(100,()=>b++);assert(a===0&&b>100);
assert(read("game.js").includes("WildCatastrophe?.depth(x,y)")&&read("webgl3d.js").includes("WildCatastrophe?.mesh")&&read("game.js").includes("WildCatastrophe?.ruin"));
console.log("PASS tsunami warning/advance/retreat/recovery, aquatic/roof/boss protection, volcanic lava damage and geometry, age decay and protected roofs");
