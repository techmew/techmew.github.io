// Exercise real start, movement, update and restore with in-memory DOM and clock.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type){
 const noop=()=>{}, nodes=new Map(), store=new Map();
 const canvas=new Proxy({measureText:()=>({width:40}),createLinearGradient:()=>({addColorStop:noop})},
  {get:(obj,key)=>obj[key]??noop});
 function element(){
  const classes=new Set();
  return {parentElement:{setAttribute:noop,classList:{toggle:noop}},style:{setProperty:noop},dataset:{},children:[],value:"",classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:noop},
  getContext:()=>canvas,addEventListener:noop,setAttribute:noop,removeAttribute:noop,append:noop,replaceChildren:noop,
  querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({width:100,height:100})};
 }
 const document={getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);},
  querySelectorAll:()=>[],querySelector:()=>null,createElement:element,addEventListener:noop,body:element(),documentElement:element()};
 const world={console,document,innerWidth:850,innerHeight:400,performance:{now:()=>0},
  addEventListener:noop,requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,
  navigator:{},location:{search:""},URLSearchParams,
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}};
 world.window=world;vm.createContext(world);
 function run(code,file){return vm.runInContext(code,world,{filename:file});}
 run("let seed=42;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);","seed");
 for(const file of ["combat-levels.js","coast.js","severe-weather.js","tideline.js","marine.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");

 run(game.slice(0,end)+`
  window.trial=function(type){
   choice=type;if(!start(false))throw Error("start failed");
   const A=window.WildCoast,x=850,baseY=A.shore(x);
   const step=(offset,phase,kind)=>{
    P.x=x;P.y=baseY+offset;P.vx=0;P.vy=0;P.hp=P.maxHp=500;
    elapsed=phase;debugWeatherOverride=kind;weather=kind;
    for(let n=0;n<10;n++)update(.03);
    return P.y-baseY-offset;
   };
   if(Math.abs(step(52,8.5,"WIND"))>.1)throw Error("warning displaced player");
   if(Math.abs(step(52,10.1,"RAIN"))>.1)throw Error("ordinary rain displaced swimmer");
   if(!(step(52,10.1,"WIND")>5))throw Error("exposed water did not push swimmer");
   if(Math.abs(step(-20,10.1,"WIND"))>.1)throw Error("dry sand must be protected");
   if(Math.abs(step(170,10.1,"WIND"))>.1)throw Error("deep water got shallow surf drift");
   if(!(step(52,10.1,"THUNDER")>10))throw Error("expected storm rush");
   const oldY=P.y;
   if(!saveAuto())throw Error("save failed");
   const old=getAutoSnapshot();
   if(!restoreSnapshot(old)||Math.abs(P.y-oldY)>.001)throw Error("legacy save restore mismatch");
  };
 `+game.slice(end),"game.js");
 world.trial(type);
}
const m={};
for(const f of ["coast.js","severe-weather.js"])new Function("window",read(f))(m);
const C=m.WildCoast,S=m.WildSevereWeather;
const actor=(x,y,props={})=>({x,y,type:"cat",r:16,hp:100,...props});
let strokes=[];
const canvas=new Proxy({stroke(){strokes.push(this.strokeStyle);}}, {get:(o,k)=>o[k]??(()=>{})});
for(const y of [0,25,60,100]){
 C.setYear(y);
 const P=actor(850,C.shore(850)+55);
 assert(C.backwashPhase(8.9,"WIND").warning);
 assert.equal(C.backwashStep(P,8.9,"WIND",.03),null);
 assert.equal(C.backwashPhase(10.4,"RAIN"),null);
 assert.equal(C.backwashStep(P,10.4,"THUNDER",0),null);
 assert(C.backwashStep(P,10.4,"THUNDER",.03).dy>C.backwashStep(P,10.4,"WIND",.03).dy);
 assert.equal(C.backwashStep(P,10.4,"THUNDER",1).dy,C.backwashStep(P,10.4,"THUNDER",.035).dy);
 for(const q of [{type:"carp"},{flying:true},{jumpHeight:18},{groundZ:15},{_ufoAbducting:true},{hp:0},{spirit:{anchor:true}},{y:C.shore(850)-10},{y:C.shore(850)+160},{x:6220,y:6700}])
  assert.equal(C.backwashStep({...P,...q},10.4,"THUNDER",.03),null);
 let moved=0;
 const api={P,weather:"THUNDER",windDirection:0,elapsed:8.9,move:()=>moved++,insideShelter:()=>false,cover:()=>false};
 const draw=()=>C.drawWaves(canvas,{P,elapsed:api.elapsed,project:(x,y)=>({x:x-P.x+450,y:y-P.y+240}),vw:900,vh:480});
 S.tick(.03,api);draw();
 assert(strokes.includes("#ffd59a")&&moved===0);
 strokes=[];api.elapsed=10.4;S.tick(.03,api);draw();
 assert(strokes.includes("#d9fdfb")&&moved===1);
 strokes=[];api.weather="RAIN";S.tick(.03,api);draw();
 assert(!strokes.includes("#ffd59a")&&!strokes.includes("#d9fdfb")&&moved===1);
}

for(const type of ["cat","dog"])traverse(type);
assert(read("index.html").includes("backwash1"));
console.log("Storm backwash: four eras, amber warning, timed visible push, native cat/dog gameplay & legacy snapshot, no effect on dry sand, deep sea or ordinary rain.");
