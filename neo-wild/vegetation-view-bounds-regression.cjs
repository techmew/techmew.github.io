"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync(require("node:path").join(__dirname,"webgl3d.js"),"utf8");
const f=vm.runInNewContext(source.slice(source.indexOf("function forVisiblePlants("),source.indexOf("function render(o){"))+"\nforVisiblePlants");
let seed=5812;
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const plants=Array.from({length:2100},(_,i)=>({x:rand()*8400,y:rand()*6000,r:7+rand()*60,i}));
const views=Array.from({length:48},(_,i)=>[{x:rand()*12700-700,y:rand()*6500-750},i%2?390:1024,i%2?780:590,
 {a:.60+rand()*.45,b:-.29+rand()*.60,c:-.36+rand()*.75,d:.42+rand()*.31}]);
views.push([{x:500,y:1000},390,780,{a:-.95,c:.63,b:.18,d:.63}], [{x:0,y:0},390,780,{a:1,b:2,c:2,d:4}]);
let old=0,tested=0;
for(const [i,[cam,w,h,v]] of views.entries()){
 // Same frame sequence may move, resize, append or replace plants.
 plants[2].x=cam.x+w/2; plants[2].y=cam.y+h/2; plants[2].r=i%2===0?65:7;
 if(i===5)plants.push({x:2500,y:2300,r:85,i:2100});
 if(i===10)plants[1]={x:cam.x+w/2,y:cam.y+h/2,r:230,i:-1};
 const exact=(x,y,m)=>{
  const dx=x-cam.x-w/2,dy=y-cam.y-h/2;
  const sx=w/2+v.a*dx+v.c*dy,sy=h/2+v.b*dx+v.d*dy;
  return sx>-m&&sx<w+m&&sy>-m&&sy<h+m;
 };
 const expected=plants.filter(p=>exact(p.x,p.y,p.r*2+90)).map(p=>p.i),actual=[];
 f(plants,cam,w,h,v,(...args)=>{tested++;return exact(...args);},p=>actual.push(p.i));
 old+=plants.length;
 assert.deepEqual(actual,expected);
}
assert.ok(tested<old*.23);
console.log("Same plants and order across "+views.length+" views; exact projections "+old+" -> "+tested);
