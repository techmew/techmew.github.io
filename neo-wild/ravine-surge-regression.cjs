// Move both ways along the real generated north pass.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,reverse,year=1,weatherKind="CLEAR",scenario="walk"){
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
 for(const file of ["ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`

 window.trial=function(type,reverse,year,weatherKind,scenario){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+24;weatherTimer=100;
  mobs.length=0;
  const g=window.WildMountain.gorge,y=g.bridgeY,x=g.xAt(y); const path=[[x-127,y],[x,y],[x+127,y]];
  if(reverse)path.reverse();
  [P.x,P.y]=path[0];P.hunger=35; P.sp=44;P.vx=P.vy=0;
  const clear=path.map(q=>[q,ravineSurgeOptions().clear(...q)]);
  const events=[], labels=[], gains=[], drift=[];
  const tick=window.WildRavineSurge.tick;
  window.WildRavineSurge.tick=(p,now,dt,q)=>{
   const food=p.hunger, sp=p.sp;
   tick(p,now,dt,{...q,move:(...a)=>{drift.push([a[1],a[2]]);q.move(...a);},signal:(...args)=>{events.push(args);q.signal(...args);}});
   if(p.hunger>food&&events.at(-1)?.[0]==="finish")gains.push([p.hunger-food,p.sp-sp]);
  };
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk([x,y]){
   for(let i=0;i<230&&Math.hypot(P.x-x,P.y-y)>23;i++){
    const dx=x-P.x,dy=y-P.y;
    joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;const len=Math.hypot(joy.x,joy.y)||1;joy.x/=len;joy.y/=len;
    step();
   }
   joy.x=joy.y=0;step(10);
   return Math.round(Math.hypot(P.x-x,P.y-y));
  }
  function probe(){
   window.WildRavineSurge.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...ravineSurgeOptions(),width:800,height:400,project:(x,y)=>({x:400+(x-P.x)*.4,y:200+(y-P.y)*.4})});
  }
  probe();step(30);probe(); if(scenario==="wet"){elapsed=year*120+29.5;step(10);}
  const miss=[];
  if(scenario==="walk"||scenario==="wet")for(const q of path.slice(1)){miss.push(walk(q));probe();}
  return {clear,events,labels,gains,drift:drift.length,miss,sp:P.sp,food:P.hunger,save:!!getAutoSnapshot(),x:P.x,y:P.y};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,reverse,year,weatherKind,scenario);
}
for(const era of [1,12,56,99])for(const animal of ["cat","dog","deer"])for(const rev of [false,true]){
 const r=traverse(animal,rev,era,"RAIN");
 try {assert(r.clear.every(a=>a[1]));assert(r.events.some(a=>a[0]==="finish"));assert(Math.round(r.gains[0]?.[0])===18);assert(r.save);assert(r.labels.length);}
 catch(e){console.error({era,animal,rev,r});throw e;}
}
const wet=traverse("cat",false,12,"RAIN","wet");
assert(wet.drift>0&&wet.events.some(a=>a[0]==="wet")&&!wet.gains.length);
for(const [year,mode,type] of [[0,"RAIN","cat"],[5,"CLEAR","cat"],[5,"THUNDER","cat"],[5,"RAIN","carp"]]){
 const r=traverse(type,false,year,mode,"idle");assert.equal(r.events.length,0);
}
console.log("Ravine surge: 24 real two-way dry crossings; surge push and no wet reward; weather and species; 2D projected markers and save.");
