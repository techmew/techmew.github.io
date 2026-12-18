"use strict";
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const win={};vm.runInNewContext(read("urban-jungle-art.js"),{window:win});
const api=win.WildUrbanJungleArt;assert.ok(api.contains(1860,1170));assert.ok(!api.contains(4800,1480));
const m=api.materials;assert.equal(new Set(Object.values(m)).size,10);
function frame(){
 const polys=[];let material=-1;
 const draw=(n,args)=>{const xyz=args.slice(0,n);
   for(const p of xyz)assert.equal(p.length,3);
   for(const p of xyz)assert.ok(p.every(Number.isFinite));
   polys.push({n,xyz,material,color:args[n]});};
 const art=api.makeArt({triangle:(...a)=>draw(3,a),quad:(...a)=>draw(4,a),color:x=>x,
  ellipsoid:(...a)=>{assert.ok(a.slice(0,6).every(Number.isFinite));polys.push({sphere:a,material,n:0});},
  withDetail:(id,fn)=>{const old=material;material=id;try{fn()}finally{material=old;}}});
 return {art,polys};
}
const dist={roadsX:[1410,2320],roadsY:[1170],buildings:[{x:1640,y:880,w:320,h:170,seed:8,kind:3,roofZ:120},
 {x:1640,y:1410,w:350,h:255,seed:13,kind:1,roofZ:0,interior:true}]};
const a=frame();a.art.district(dist,()=>true);
assert.ok(a.polys.filter(p=>p.material===m.road).length>=10);
assert.ok(a.polys.some(p=>p.material===m.bark));assert.ok(a.polys.some(p=>p.material===m.litter));
assert.ok(a.polys.some(p=>p.sphere&&p.sphere[2]>82));
for(const p of a.polys.filter(p=>p.xyz))for(const q of p.xyz){
 if(q[1]>1130&&q[1]<1210)assert.ok(q[2]<1.4,"new geometry leaves the central walking lane visually clear");
}
const far=frame();far.art.district(dist,()=>false);assert.equal(far.polys.length,0);
assert.equal(far.art.car({x:7600,y:4800,type:"car",dir:.7}),false);assert.equal(far.polys.length,0);
const shed=frame();assert.ok(shed.art.shelterRoof(dist.buildings[1],83));assert.ok(shed.polys.some(p=>p.material===m.slates));assert.equal(shed.art.shelterRoof(dist.buildings[0],83),false);
const vehicle=frame();const x=1250,y=1170;assert.ok(vehicle.art.car({x,y,type:"car",dir:Math.PI/2,seed:65}));
assert.ok(vehicle.polys.filter(p=>p.material===m.glass).length>=6);
assert.ok(vehicle.polys.filter(p=>p.material===m.rust).length>=4);
assert.ok(vehicle.polys.filter(p=>p.color==="#252c2a").length>=40);
assert.ok(vehicle.polys.flatMap(p=>p.xyz).some(q=>q[2]<.7));
for(const q of vehicle.polys.flatMap(p=>p.xyz))assert.ok(Math.hypot(q[0]-x,q[1]-y)<47,"does not imply a wider blocked footprint");
const triangles=p=>p.reduce((cnt,p)=>cnt+(p.sphere?2*p.sphere[8]*(p.sphere[9]-1):p.n-2),0);
assert.ok(triangles(a.polys)<15800,"bounded static geometry");
assert.ok(triangles(vehicle.polys)<350,"one car is capped");
const mobile=frame();mobile.art.district({...dist,vw:390},()=>true);
assert.ok(triangles(mobile.polys)<triangles(a.polys)*.81,"small fronds use the lighter narrow-screen tessellation");
assert.deepEqual(a.polys,(()=>{const b=frame();b.art.district(dist,()=>true);return b.polys})(),"rendering must be deterministic");
const webgl=read("webgl3d.js"),html=read("index.html");
assert.ok(html.indexOf("urban-jungle-art.js?rev=")<html.indexOf("webgl3d.js?rev="));
assert.ok(webgl.includes("urbanArt?.district(o,staticVisible)")&&webgl.includes("gl.bufferData(gl.ARRAY_BUFFER,staticVertices,gl.STATIC_DRAW)"));
assert.ok(webgl.includes("urbanArt?.car(prop)")&&webgl.includes("urban_patinas"));
const img=fs.readFileSync(path.join(__dirname,"textures/urban_patinas_atlas_256.webp"));
assert.equal(img.toString("ascii",0,4),"RIFF");assert.equal(img.toString("ascii",8,12),"WEBP");assert.ok(img.length<20000);
console.log("PASS",JSON.stringify({pilotStaticTriangles:triangles(a.polys),carTriangles:triangles(vehicle.polys),patinaBytes:img.length,"outside-pilot":"zero extras"}));
const oldFerns=frame();
assert.equal(oldFerns.art.sapling({x:4800,y:1480}),false);
assert.equal(oldFerns.polys.length,0);
const actual={x:1640,y:705,w:330,h:295,kind:0,roofZ:0,seed:8},fa=frame();
assert.ok(fa.art.colonized(actual));assert.ok(fa.art.colonized(dist.buildings[1]));assert.ok(!fa.art.colonized(dist.buildings[0]));
fa.art.viewport(390);assert.ok(fa.art.sapling({x:1510,y:1010}));assert.ok(fa.polys.length>30);
fa.polys.length=0;
fa.art.district({...dist,buildings:[actual,dist.buildings[1]],vw:390},()=>true);
assert.ok(fa.polys.some(p=>p.material===m.moss&&p.xyz.some(q=>q[2]>74)),"aged ivy backdrop extends to vertical masonry");
const leafColors=new Set(["#9cab60","#739149","#688e4b","#83a25a","#536f40"]);
assert.ok(fa.polys.filter(p=>leafColors.has(p.color)).length>100,"freestanding folded ivy leaves");
for(const p of fa.polys.filter(p=>leafColors.has(p.color)))for(const [x,y] of p.xyz)if(y>1380&&y<1411)
 assert.ok(Math.abs(x-(1640+350/2))>=53,"shelter approach remains readable");
const wide=frame();wide.art.district({...dist,vw:1240,cam:{x:900,y:750}},()=>true);
assert.ok(triangles(wide.polys)<triangles(a.polys)*.85,"wide secondary mesh has a measured geometry saving");
const moved=frame();moved.art.district({...dist,vw:1240,cam:{x:2250,y:1300}},()=>true);
assert.deepEqual(wide.polys,moved.polys,"camera movement cannot retessellate a visible prop");
const signatures=state=>new Set(state.polys.filter(f=>f.xyz).flatMap(f=>f.xyz).map(p=>JSON.stringify(p)));
const outer=signatures(a),optimized=signatures(wide);
assert.ok([...optimized].every(p=>outer.has(p)),"optimized plants introduce no new outline points");
assert.ok(optimized.size>outer.size*.70,"preserve existing key outline points and large folds");
const otherMobile=frame();otherMobile.art.district({...dist,vw:390,zoom:2,cam:{x:1120,y:999}},()=>true);
assert.deepEqual(otherMobile.polys,mobile.polys,"mobile detail is fixed across camera movement");
console.log("PASS wide secondary mesh",triangles(a.polys),"=>",triangles(wide.polys));
