"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const W={};
for(const f of ["coast.js","marine.js"]) new Function("window",fs.readFileSync(__dirname+"/"+f,"utf8"))(W);
const C=W.WildCoast,M=W.WildMarine;
const P={x:850,y:C.shore(850)+460,hp:100,r:16,type:"dog"};
function render(project,viewport=1000){
 let moves,strokes=[];
 const ctx=new Proxy({
  beginPath(){moves=[];},
  moveTo(x,y){moves?.push([x,y]);},
  lineTo(x,y){moves?.push([x,y]);},
  stroke(){strokes.push({moves,color:this.strokeStyle,width:this.lineWidth});}
 },{get:(o,k)=>o[k]??(()=>{})});
 M.effects(ctx,{project,vw:viewport,vh:viewport});
 return strokes.filter(s=>s.color==="#c4fff2");
}
function gate(strokes){return strokes.find(s=>s.width===2&&s.moves?.length===6);}
const project=(x,y)=>({x:x-P.x+500,y:y-P.y+500});
M.reset(P);
const original={...P};
const route=M.shoreReturn(P);assert(route&&!route.via);
const x=project(route.landing.x,route.landing.y);
assert.deepEqual(gate(render(project)).moves,[[x.x-10,x.y-13],[x.x-10,x.y],[x.x-5,x.y],[x.x+10,x.y-13],[x.x+10,x.y],[x.x+5,x.y]]);
assert(!gate(render(project,340)),"no endpoint outside the viewport");
assert.deepEqual(P,original);
for(const change of [{type:"carp"},{hp:0},{y:C.shore(850)-40}]){
 const p={...P,...change};M.reset(p);assert(!gate(render(project)));
}
const port=C.piers[0];let near=null;
for(let d=185;d<port.h+225&&!near;d+=5)for(let x=port.x-200;x<port.x+port.w+200&&!near;x+=5){
 const p={...P,x,y:C.shore(x)+d,type:"cat"};M.reset(p);
 const q=M.shoreReturn(p),v=q?.via;
 if(v&&Math.hypot(v.x-x,v.y-p.y)>=23&&Math.hypot(v.x-x,v.y-p.y)<66)near={p,q};
}
assert(near,"real port offers a near turn");
M.reset(near.p);
const moves=render((x,y)=>({x:x-near.p.x+500,y:y-near.p.y+500}));
assert(!gate(moves),"detour must not advertise a shortcut");
const tiny=moves.find(s=>s.moves?.length===3);
assert(tiny,"an arrow remains at a nearby turn");
const v=near.q.via,dx=v.x-near.p.x,dy=v.y-near.p.y;
assert(tiny.moves.every(([x,y])=>((x-500)*dx+(y-500)*dy)<dx*dx+dy*dy),"arrow never overshoots the turn");
console.log("Shore gate: safe exit projection, viewport, near-turn arrow, detour suppression and unchanged state passed.");
