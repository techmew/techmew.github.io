"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const read=n=>fs.readFileSync(__dirname+"/"+n,"utf8");
const [src,game,mountain,web,index]=["coast.js","game.js","mountain.js","webgl3d.js","index.html"].map(read);
for(const s of [src,game,mountain,web])new Function(s);
const w={};new Function("window",src)(w);new Function("window",mountain)(w);const C=w.WildCoast,M=w.WildMountain;
assert.equal(C.START,6000);assert.equal(C.END,8100);
let count=0;C.eachSurface((p,c,z)=>{assert(p.every(a=>a.every(Number.isFinite)));count++;});
assert.equal(count,412);
for(let x=10;x<C.WIDTH;x+=137){assert.equal(C.depth(x,5900),0);assert.equal(C.depth(x,6100),0);assert.equal(C.depth(x,7900),1);assert.equal(M.height(x,6300),0);assert(!M.blocked(x,6300,16));assert(Math.abs(C.shore(x+.01)-C.shore(x))<.1);}
for(const p of C.piers){assert.equal(C.depth(p.x+p.w*.5,p.y+p.h-10),0);}
for(const p of C.props)assert(C.blocked(p.x+p.w/2,p.y+p.h/2,14));
const extract=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const water=extract(game,"function waterDepth(","function swimWaterDepth(");
const f=new Function("window","elapsed","riverAxis","canalAxis","roadsX","roadsY",water+";return waterDepth;")(w,0,()=>7505,()=>5025,[],[]);
assert.equal(f(3000,7900),1);assert.equal(f(3000,6100),0);assert(f(7505,1700)>.9);
const code=extract(game,"function updateWeather(dt)","function rainShelterPoint(");
const qa=new Function("target",`let weather="CLEAR",debugWeatherOverride=target,windDirection=0,thunderTimer=10,lightningStrike=null,weatherTimer=0,nextWeather=null,elapsed=0,thunderFlash=0,TWO=Math.PI*2;const notices=[];const rnd=(a,b)=>a,notify=t=>notices.push(t),scheduleLightning=()=>{}; ${code} updateWeather(.03);return {weather,notices};`);
for(const sky of ["RAIN","SNOW","WIND","CLOUDY","FOG","CLEAR"])assert.equal(qa(sky).notices.length,0);
assert.equal(qa("THUNDER").notices.length,1);
assert(game.includes("window.WildCoast?.draw2D(ctx,visible)")&&game.includes("WildCoast?.drawMap(bm,X,Y)")&&game.includes("WildCoast?.drawMap(base,X,Y")&&game.includes("WildCoast?.blocked(x,y,r)")&&web.includes("coast?.eachSurface"));
assert(index.indexOf("coast.js")<index.indexOf("mountain.js"));
console.log("PASS coast geometry/water/pier/prop/collision/map/renderer, legacy river, weather notification policy");
