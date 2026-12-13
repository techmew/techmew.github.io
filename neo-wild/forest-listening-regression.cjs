// Exercise real movement and boar contact on two generated forest routes.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,route,scenario="normal",year=1){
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
 for(const file of ["forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,route,scenario,year){
  choice=type;if(!start(false))throw Error("start failed");
  elapsed=year*120+27.4;weatherTimer=100;weather=debugWeatherOverride="CLEAR";
  const origin=[9380,1770],paths={brush:[[9480,1730],[9635,1720],[9780,1735]],ridge:[[9530,1860],[9720,1900],[9900,1850]]};
  P.x=origin[0];P.y=origin[1];P.hunger=35;P.sp=44;P.vx=P.vy=0;
  // Freeze unrelated wildlife so event tests aren't driven by random attacks.
  mobs.length=0;
  const events=[], labels=[], gains=[];
  const t=window.WildForestListening.tick;
  window.WildForestListening.tick=(p,now,dt,q)=>{
   const food=p.hunger, sp=p.sp;
   t(p,now,dt,{...q,signal:(...args)=>{events.push(args);q.signal(...args);}});
   if(p.hunger>food&&events.at(-1)?.[0]==="finish")gains.push([p.hunger-food,p.sp-sp]);
  };
  const press=(x,y)=>{joy.x=VIEW.a*x+VIEW.c*y;joy.y=VIEW.b*x+VIEW.d*y;const len=Math.hypot(joy.x,joy.y)||1;joy.x/=len;joy.y/=len;};
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk([x,y],spd){
   for(let i=0;i<130&&Math.hypot(P.x-x,P.y-y)>24;i++){
    press(x-P.x,y-P.y);joy.x*=spd;joy.y*=spd;step();
   }
   joy.x=joy.y=0;step(8);
  }
  function probe(){
   window.WildForestListening.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),
    P,elapsed,{...boarDeadfallOptions(),width:800,height:400,project:(x,y)=>({x:400+(x-P.x)*.4,y:200+(y-P.y)*.4})});
  }
  probe();step(43);probe();
  if(scenario!=="idle"){
   walk(paths[route][0],.67);probe();
   for(const target of paths[route].slice(1)){walk(target,scenario==="rush"?1:.46);probe();}
  }
  const snapshot=getAutoSnapshot();
  return {events,labels,gains,food:P.hunger,sp:P.sp,snapshot:!!snapshot,x:P.x,y:P.y};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,route,scenario,year);
}
for(const year of [1,4,10,25,49,70,99])for(const animal of ["cat","dog","deer"])for(const route of ["brush","ridge"]){
 const r=traverse(animal,route,"normal",year);
 try{
  assert.deepEqual(Array.from(r.events,a=>a[0]),["listen","enter","mark","finish"]);
  assert.equal(Math.round(r.gains[0]?.[0]),route==="brush"?22:12);
  assert(r.snapshot);
 }catch(e){console.error({year,animal,route,r});throw e;}
}
const rush=traverse("dog","brush","rush");
assert(rush.events.some(a=>a[0]==="lost"));assert(!rush.events.some(a=>a[0]==="finish"));
assert.equal(traverse("cat","brush","idle",0).events.length,0);
assert.equal(traverse("carp","brush","idle").events.length,0);
console.log("42 generated-world walks across 7 eras; rush abort, early-year and species guards");
{
 const sandbox={window:{}};vm.runInNewContext(read("forest-listening.js"),sandbox);
 const forest=sandbox.window.WildForestListening,log=[];
 const p={x:9380,y:1770,hp:80,type:"deer",speed:210,hunger:28,sp:22,maxSp:100};
 const o={dry:()=>true,block:()=>false,speed:0,signal:k=>log.push(k)};
 const touch=(x,y,t,dt=.2)=>{p.x=x;p.y=y;forest.tick(p,t,dt,o);};
 touch(9380,1770,130,1.05);
 touch(9530,1860,131);touch(9720,1900,132);touch(9900,1850,133);
 assert.deepEqual(log,["listen","enter","mark","finish"]);
 assert.deepEqual([p.hunger,p.sp],[40,54]);
 touch(9380,1770,181,1.05);assert.equal(log.length,4);
 touch(9380,1770,185.1,1.05);assert.equal(log.at(-1),"listen");
 touch(9480,1730,186);o.closed=true;touch(9635,1720,187);o.closed=false;touch(9780,1735,188);
 assert.equal(log.filter(k=>k==="finish").length,1);
}
