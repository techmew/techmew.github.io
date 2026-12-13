const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,route,year=1,weatherKind="SNOW"){
 const noop=()=>{}, nodes=new Map(), store=new Map();
 const canvas=new Proxy({measureText:()=>({width:40}),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
 function element(){
  const classes=new Set();
  return {parentElement:{setAttribute:noop,classList:{toggle:noop}},style:{setProperty:noop},dataset:{},children:[],value:"",classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:noop},
  getContext:()=>canvas,addEventListener:noop,setAttribute:noop,removeAttribute:noop,append:noop,replaceChildren:noop,
  querySelector:()=>null,querySelectorAll:()=>[],getBoundingClientRect:()=>({width:100,height:100})};
 }
 const document={getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);},
  querySelectorAll:()=>[],querySelector:()=>null,createElement:element,addEventListener:noop,body:element(),documentElement:element()};
 const world={console,document,innerWidth:850,innerHeight:400,performance:{now:()=>0},addEventListener:noop,requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,navigator:{},location:{search:""},URLSearchParams,
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}};
 world.window=world;vm.createContext(world);
 function run(code,file){return vm.runInContext(code,world,{filename:file});}
 run("let seed=42;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);","seed");
 for(const file of ["snow-shelter.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,route,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27;weatherTimer=100;mobs.length=0;
  const mod=window.WildSnowShelter, events=[],labels=[], ticks=[];
  [P.x,P.y]=mod.start;P.hunger=25;P.sp=30;P.vx=P.vy=0;
  const initial=P.sp, oldTick=mod.tick;
  mod.tick=(p,t,dt,o)=>{oldTick(p,t,dt,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});ticks.push(p.sp);};
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk(a){
   for(let i=0;i<380&&Math.hypot(P.x-a[0],P.y-a[1])>16;i++){
    const dx=a[0]-P.x,dy=a[1]-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const len=Math.hypot(joy.x,joy.y)||1,f=Math.min(1,len/80);joy.x*=f/len;joy.y*=f/len;step();
   }
   joy.x=joy.y=0;step(3);
   return Math.hypot(P.x-a[0],P.y-a[1]);
  }
  step(3);
  const probe=()=>mod.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
   {...snowShelterOptions(),width:1000,height:700,project:(x,y)=>({x:500+(x-P.x)*.4,y:350+(y-P.y)*.4})});
  probe();
  const misses=[];
  for(const [i,a] of mod.routes[route].points.entries()){misses.push(walk(a));if(route===1&&i===0){step(95);probe();}}
  const info={misses,events,labels,min:Math.min(...ticks),initial,hunger:P.hunger,sp:P.sp,save:!!getAutoSnapshot(),phase:mode};
  return info;
 };
 `+game.slice(end),"game.js");
 return world.trial(type,route,year,weatherKind);
}
for(const era of [1,35,90])for(const type of ["cat","fox","deer"])for(const route of [0,1]){
 const r=traverse(type,route,era), events=Array.from(r.events,e=>e[0]);
 try{assert(r.misses.every(x=>x<30));assert.equal(events[0],"choose");assert.equal(events[1],"start");assert.equal(events.at(-1),"finish");assert.equal(events.includes("shelter"),route===1);assert(r.save&&r.labels.length);assert(Math.round(r.events.at(-1)[3][0])===(route===1?17:10));}
 catch(e){console.error(JSON.stringify({era,type,route,r}));throw e;}
}
for(const [animal,era,weather] of [["cat",0,"SNOW"],["cat",10,"CLEAR"],["carp",10,"SNOW"],["cat",10,"THUNDER"]]){
 const r=traverse(animal,0,era,weather);assert.equal(r.events.length,0);
}
console.log("Snowfield: 18 real route completions, rest bonus, hints, snow/species/era gating, auto-save.");
const context={window:{}};vm.runInNewContext(read("snow-shelter.js"),context);
const trial=context.window.WildSnowShelter;
function fixture(type){
 let rejected=true, time=150;
 const p={x:12440,y:3560,hp:80,sp:80,maxSp:100,hunger:33,type};
 const events=[];
 const o={snow:true,closed:false,speed:80,clear:()=>true,save:()=>!rejected,signal:(kind)=>events.push(kind)};
 function at(a,n){[p.x,p.y]=a;for(let i=0;i<n;i++){time+=.05;trial.tick(p,time,.05,o);}}
 at(trial.start,1);const pts=trial.routes[0].points;at(pts[0],1);at(pts[0],110);
 const pace=trial.pace(p,time,o);assert(pace<1);
 at(pts[1],1);const before=p.hunger;at(pts[2],1);
 assert.equal(p.hunger,before);assert.equal(events.at(-1),"saveError");
 at(pts[2],3);assert.equal(events.filter(e=>e==="saveError").length,1);
 rejected=false;at(pts[2],22);assert.equal(events.at(-1),"finish");
 const after=p.hunger;at(trial.start,1);at(pts[0],1);assert.equal(p.hunger,after);
 return pace;
}
assert(fixture("cat")<fixture("deer"),"deer retains more speed in the cold");
console.log("Snowfield: animal-specific slowdown, save rollback, retry throttle, supply cooldown.");
