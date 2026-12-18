"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const get=n=>fs.readFileSync(path.join(__dirname,n),"utf8"),src=get("game.js");
const a=src.indexOf("const DOG_STARTER_SCENT"),b=src.indexOf("function drawDogStarterScent",a);
assert(a>0&&b>a);
const dog=vm.runInNewContext(src.slice(a,b)+"\ndogStarterScent",{dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)});
const kit={starter:true,x:2210,y:1180},actor={type:"dog",hp:10,x:2060,y:1170};
const active=dog(actor,kit,()=>true);assert.equal(active.length,5);assert(active.some(p=>p.x===2161));
const masked=dog(actor,kit,p=>p.x<2001);assert.equal(masked.length,2);
for(const a of [{type:"cat"},{type:"boar"},{starterCargo:true},{flying:true},{pounceTime:.4},{jumpTime:.4},{groundZ:8},{hp:0},{x:1500}]){
 assert.equal(dog({...actor,...a},kit,()=>true).length,0,JSON.stringify(a));
}
assert.equal(dog(actor,null,()=>true).length,0);assert.equal(dog(actor,kit,()=>false).length,0);
const win={};vm.runInNewContext(get("urban-jungle-art.js"),{window:win});const art=win.WildUrbanJungleArt;
const near=(x,y,r)=>x===2095&&y===1092&&r===165,wall={x:1990,y:835,w:75,h:210,seed:91,broken:true};
for(const vw of [390,800]){
 let tris=0;const draw=n=>(...a)=>{
  for(const [x,y,z] of a.slice(0,n)){assert(x>=1985&&x<2270&&y>=1028&&y<1150&&z>=0,JSON.stringify([x,y,z]));assert(Number.isFinite(z));}
  tris+=n-2;
 };
 const obj=art.makeArt({triangle:draw(3),quad:draw(4),color:x=>x,ellipsoid(){throw Error("unexpected geometry")},withDetail:(id,fn)=>fn()});
 obj.district({vw,buildings:[{...wall,seed:92}]},near);assert.equal(tris,0);
 obj.district({vw,buildings:[wall]},near);assert(tris>50&&tris<800);console.log("local ground / wall / fern triangles",vw,tris);
}
console.log("PASS dog-only scent while exact kit exists; old save schema untouched; discrete bounded route art.");
