"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const read=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
const w={};
for(const file of ["coast.js","marine.js","severe-weather.js"])new Function("window",read(file))(w);
const A=w.WildMarine,C=w.WildCoast;
const choose=(x,y,type="cat")=>{
 const P={x,y,type,r:16,hp:100};A.reset(P);A.tick(.03,{P,elapsed:120});return P;
};
function paints(P,mode){
 const strokes=[],stack=[],ctx=new Proxy({stroke(){strokes.push(this.strokeStyle);},save(){stack.push(this.strokeStyle);},restore(){this.strokeStyle=stack.pop();}}, {get:(o,k)=>o[k]??(()=>{})});
 if(mode==="map")A.drawMap(ctx,x=>x,y=>y,P);
 else A.effects(ctx,{project:(x,y)=>({x,y}),vw:14000,vh:8100});
 return strokes;
}
function water(a,b){
 for(let i=0;i<=30;i++){
  const x=a.x+(b.x-a.x)*i/30,y=a.y+(b.y-a.y)*i/30;
  assert(C.depth(x,y)>=.55&&!C.blocked(x,y,22));
 }
}
function minDist(a,b,s){
 const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
 const t=Math.max(0,Math.min(1,((s.x-a.x)*dx+(s.y-a.y)*dy)/len));
 return Math.hypot(s.x-a.x-dx*t,s.y-a.y-dy*t);
}
for(const year of [0,25,55,100]){
 C.setYear(year);
 const A0=choose(3120,7420),direct=A.wreckApproach(A0);
 assert(direct&&!direct.via&&!direct.caution);
 assert.equal(direct.wreck.x,3380);
 water(A0,direct.wreck);
 for(const m of ["map","scene"])assert(paints(A0,m).includes("#8cbfff"));
 const P=choose(2880,7680),before=JSON.stringify(P),route=A.wreckApproach(P);
 assert(route?.via&&!route.caution);
 water(P,route.via);water(route.via,route.wreck);
 const shark=A.state().find(a=>a.offshore&&a.preyHomeX===3300);
 assert(minDist(P,route.wreck,shark)<160);
 assert(minDist(P,route.via,shark)>=160&&minDist(route.via,route.wreck,shark)>=160);
 for(const m of ["map","scene"])assert(paints(P,m).includes("#bcb4ff"));
 assert.equal(JSON.stringify(P),before,"guide does not move player or change save data");
 const Q=choose(2960,7800),c=A.wreckApproach(Q);
 assert(c?.caution&&!c.via);
 for(const m of ["map","scene"])assert(paints(Q,m).includes("#ff9b6a"));
 const E=choose(9750,7500,"dog");
 assert.equal(A.wreckApproach(E)?.wreck.x,9635,"east wreck also receives live guidance");
 assert.equal(A.wreckApproach({...P,flying:true}),null);
 assert.equal(A.wreckApproach({...P,y:4000}),null);
 assert.equal(A.wreckApproach({...P,x:3350,y:7855}),null,"stop local guide inside discovery radius");
 const S=w.WildSevereWeather;
 A.reset(Q);
 S.tick(.03,{P:Q,elapsed:7,weather:"THUNDER",windDirection:0});
 for(const m of ["map","scene"]){
  const colors=paints(Q,m);
  assert(!colors.some(col=>["#ff9b6a","#bcb4ff","#8cbfff"].includes(col)));
  assert(colors.includes("#ffe481"),"severe-weather return remains visible");
 }
}
const game=read("game.js"),html=read("index.html");
assert(game.includes('id:"westWreck",x:3380,y:7885')&&game.includes('id:"eastWreck",x:9635,y:7920'));
assert(game.includes('seaWreck?98:125'));
assert(html.includes("surfstorm1-wreck-scout1"));
console.log("Offshore wrecks: direct, validated detour, caution, both landmarks, 4 eras, map/scene, storm priority; movement and save unchanged.");
