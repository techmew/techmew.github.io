"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const w={};
for(const n of ["coast.js","marine.js"])new Function("window",fs.readFileSync(__dirname+"/"+n,"utf8"))(w);
const C=w.WildCoast,M=w.WildMarine;
function paints(color){
 const strokes=[];
 const pen=new Proxy({stroke(){strokes.push(this.strokeStyle);}}, {get:(o,k)=>o[k]??(()=>{})});
 M.effects(pen,{project:(x,y)=>({x,y}),vw:15000,vh:8500});
 return strokes.includes(color);
}
function fixture(id,type,elapsed=123){
 const P={x:3100,y:7800,type,r:16,hp:100,speed:180};M.reset(P);
 const get=()=>M.state().find(a=>a.id===id);
 const spawn=get();
 Object.assign(P,{x:spawn.x-314,y:spawn.y});M.reset(P);
 assert(C.depth(P.x,P.y)>=.55);
 let clock=elapsed;
 const step=(dx=0,dy=0)=>{P.x+=dx;P.y+=dy;clock+=.03;M.tick(.03,{P,elapsed:clock});return get();};
 return {P,step,get};
}
for(const [id,type] of [[30,"dog"],[31,"cat"]]){
 C.setYear(id===30?0:55);
 const f=fixture(id,type);
 assert(!f.step().hunting);
 assert(!f.step(.3).hunting,"quiet swimming outside near-range");
 assert(!paints("#ffd6a4"));
 assert(f.step(2.8).hunting,"actual fast paddle causes distant pursuit");
 assert(paints("#ffd6a4"),"visible wake tied to pursuit");
 f.P.flying=true;
 assert(!f.step(2.8).hunting);
 assert(!paints("#ffd6a4"));
 const g=fixture(id,type,0);
 assert(!g.step(3).hunting,"startup safety retained");
 assert(!paints("#ffd6a4"));
 const t=fixture(id,type);
 assert(!t.step(-90).hunting,"teleport does not create paddle noise");
 assert(!paints("#ffd6a4"));
 const close=fixture(id,type);
 close.P.x=close.get().x-171;
 assert(close.step().hunting,"holding still does not hide from a close shark");
}
C.setYear(25);
const f=fixture(30,"dog");
assert(f.step(-3.1).hunting);
assert(f.step().hunting,"wake persists for more than one frame after stopping");
let released=false;
for(let i=0;i<30;i++){
 if(!f.step(-6.3).hunting){released=true;break;}
}
assert(released,"retreat past hearing range lets the shark disengage");
const other=fixture(0,"dog");
other.P.x=other.get().x-110;
assert(other.step().hunting,"coastal attack not gated by wake");
console.log("PASS offshore pace, distance, visible wake, early-game guard, teleport, and coastal baseline");
