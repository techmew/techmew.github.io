"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/game.js","utf8"),start=source.indexOf("function plantDrawLayers(");
assert.ok(start>=0);
let calls=0,off=0,tilt=.4,snow=false;
const visible=(x,y,r)=>Math.abs(x-off)<610+r&&Math.abs(y)<730+r;
const visibleShrub=p=>!snow&&p.type===2;
const screenDepth=(x,y)=>x*tilt+y*.8;
const convert=({layers,covers})=>JSON.stringify([layers,[...covers].map(([e,p])=>[e.id,p])]);
const env={visible,visibleShrub,screenDepth,Math:Object.assign(Object.create(Math),{hypot:(...xs)=>{calls++;return Math.hypot(...xs)}})};
const newer=vm.runInNewContext(source.slice(start,source.indexOf("\nfunction drawScene(",start))+"\nplantDrawLayers",env);
function older(plants,entities){
 const layers=[],covers=new Map(entities.map(e=>[e,[]]));
 for(const p of plants){
  if(!visible(p.x,p.y,p.r))continue;
  let depth=screenDepth(p.x,p.y+p.r*.12);
  if(visibleShrub(p))for(const e of entities){
   calls++;
   if(Math.hypot(e.x-p.x,e.y-p.y)<p.r*.82){
    covers.get(e).push(p);
    depth=Math.min(depth,screenDepth(e.x,e.y)-.1);
   }
  }
  layers.push({depth,kind:0,o:p});
 }
 return {layers,covers};
}
let before=0,after=0,covered=0;
for(let i=0;i<48;i++){
 off=i*43;tilt=i%2?.45:-.35;snow=i%8===3;
 const plants=Array.from({length:500},(_,j)=>({id:j,x:(j*437)%4400-2200+off,y:(j*229)%2400-1200,r:10+j%53,type:j%3}));
 const entities=Array.from({length:25},(_,j)=>({id:j,x:(j*347+i*11)%1220-610+off,y:(j*443+i*5)%1440-720}));
 plants.push({id:500,x:off,y:0,r:100,type:2});
 for(const [dx,dy] of [[82,0],[81.9999,0],[59,59],[0,0],[-82,0],[0,-81.999],[Infinity,0],[NaN,0]])entities.push({id:entities.length,x:off+dx,y:dy});
 calls=0;const a=older(plants,entities);before+=calls;
 covered+=[...a.covers.values()].reduce((n,s)=>n+s.length,0);
 calls=0;const b=newer(plants,entities);after+=calls;
 assert.equal(convert(b),convert(a),"same layers, depth and cover order at view "+i);
}
assert.ok(covered>100&&after<before*.08,JSON.stringify({covered,before,after}));
console.log("48 Canvas2D views, identical plant layers and cover order; distance tests",before,"→",after);
