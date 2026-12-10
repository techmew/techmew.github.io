"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const w={};
for(const file of ["coast.js","severe-weather.js","marine.js"]){
 new Function("window",fs.readFileSync(__dirname+"/"+file,"utf8"))(w);
}
const C=w.WildCoast,M=w.WildMarine,S=w.WildSevereWeather;
const make=(x,d,type="dog")=>({x,y:C.shore(x)+d,r:16,hp:65,type});
let tickCount=0;
function weather(P,weather,elapsed=7){
 S.tick(.03,{P,weather,elapsed,windDirection:0,move:()=>tickCount++,insideShelter:()=>false,cover:()=>false});
}
const color={normal:"#c4fff2",storm:"#ffe481"};
function observe(P,mode){
 const strokes=[],canvas=new Proxy({stroke(){strokes.push({color:canvas.strokeStyle,offset:canvas.lineDashOffset,width:canvas.lineWidth});}},{
  get:(o,k)=>o[k]??(()=>{})});
 if(mode==="map")M.drawMap(canvas,q=>q,q=>q,P);
 else M.effects(canvas,{project:(x,y)=>({x,y}),vw:14000,vh:8100});
 return strokes.filter(x=>x.color===color.storm||x.color===color.normal);
}
for(const year of [0,20,50,100]){
 C.setYear(year);
 const P=make(850,310),saved=JSON.stringify(P);
 M.reset(P);
 for(const kind of ["CLEAR","RAIN","SNOW","FOG"]){
  weather(P,kind);
  for(const mode of ["map","scene"])assert.equal(observe(P,mode).length,0,mode+"/"+kind);
 }
 for(const kind of ["WIND","THUNDER"]){
  weather(P,kind,7);
  assert(S.frameWeather(P));
  assert(observe(P,"map").some(x=>x.color===color.storm&&x.width===2.5&&x.offset!==0));
  assert(observe(P,"scene").some(x=>x.color===color.storm&&x.width===3));
  assert.equal(JSON.stringify(P),saved,"only presentation may change");
 }
 const q=make(850,310,"cat");
 assert.equal(S.frameWeather(q),null,"old weather owner cannot bleed across player changes");
 assert.equal(observe(q,"map").length,0);
 weather(P,"RAIN",8);
 assert.equal(observe(P,"map").length,0,"guide clears after storm");
 assert.equal(observe(P,"scene").length,0,"guide clears after storm");
 const deep=make(850,480,"cat");
 M.reset(deep);weather(deep,"CLEAR");
 assert(observe(deep,"map").some(x=>x.color===color.normal));
 assert(observe(deep,"scene").some(x=>x.color===color.normal));
 for(const [depth,fields] of [[200,{}],[310,{type:"carp"}],[310,{flying:true}],[310,{_ufoAbducting:true}],[310,{jumpHeight:18}],[310,{hp:0}],[310,{captured:true}]]){
  const a=Object.assign(make(850,depth),fields);
  w.WildTornado={captured:p=>p.captured===true};
  M.reset(a);weather(a,"THUNDER");
  assert.equal(observe(a,"map").length+observe(a,"scene").length,0,JSON.stringify(fields));
 }
}
assert.equal(tickCount,0,"fixture uses a storm interval outside actual gusts");
console.log("Storm shore guide: earlier in wind/thunder; normal rain unchanged; map/scene, actor handoff, guard checks and no motion/save side effects passed.");
