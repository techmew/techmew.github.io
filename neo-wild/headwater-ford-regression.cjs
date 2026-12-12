// Navigate the real generated highland ford, with the same movement and collision as play.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,reverse,year=1,weatherKind="RAIN",scenario="walk"){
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
 for(const file of ["headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,reverse,year,weatherKind,scenario){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27;weatherTimer=100;mobs.length=0;
  const x=11400,y=window.WildMountain.headwater.yAt(x),side=reverse?1:-1;
  P.x=x;P.y=y+side*50;P.hunger=42;P.sp=44;P.vx=P.vy=0;
  const events=[],labels=[],gains=[];
  const tick=window.WildHeadwaterFord.tick;
  window.WildHeadwaterFord.tick=(p,now,dt,o)=>{
   const food=p.hunger,sp=p.sp;
   tick(p,now,dt,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
   if(p.hunger>food&&events.at(-1)?.[0]==="finish")gains.push([p.hunger-food,p.sp-sp]);
  };
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk(q){
   for(let i=0;i<220&&Math.hypot(P.x-x,P.y-q)>14;i++){
    const dx=x-P.x,dy=q-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;const length=Math.hypot(joy.x,joy.y)||1;joy.x/=length;joy.y/=length;step();
   }
   joy.x=joy.y=0;step(4);return Math.hypot(P.x-x,P.y-q);
  }
  function probe(){
   window.WildHeadwaterFord.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...headwaterFordOptions(),width:800,height:400,project:(x,y)=>({x:400+(x-P.x)*.4,y:200+(y-P.y)*.4})});
  }
  probe();step(3);
  let miss=0;
  if(scenario==="walk")miss=walk(y-side*50);
  if(scenario==="wet"){
   miss=walk(y);elapsed=year*120+33.85;step(20);probe();
   miss=Math.max(miss,walk(y-side*50));
  }
  if(scenario==="repeat"){
   miss=walk(y-side*50);P.x=11710;step(1);
   P.x=x;P.y=y-side*50;step(1);walk(y+side*50);
  }
  return {clear:[side*50,-side*50].every(d=>headwaterFordOptions().clear(x,y+d)),wet:window.WildMountain.headwater.fordAt(x,y),events,labels,gains,miss,save:saveAuto()===true&&!!getAutoSnapshot(),x:P.x,y:P.y};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,reverse,year,weatherKind,scenario);
}
for(const era of [1,12,56,99])for(const animal of ["cat","dog","deer"])for(const rev of [false,true]){
 const r=traverse(animal,rev,era);
 try{assert(r.clear&&r.wet&&r.miss<30);assert.deepEqual(Array.from(r.events,e=>e[0]),["finish"]);assert.equal(Math.round(r.gains[0][0]),12);assert(r.save&&r.labels.length);}
 catch(e){console.error({era,animal,rev,r});throw e;}
}
const wet=traverse("cat",false,12,"RAIN","wet");assert(wet.events.some(a=>a[0]==="hit")&&wet.events.some(a=>a[0]==="crossed")&&!wet.gains.length,JSON.stringify(wet));
const repeat=traverse("cat",false,5,"RAIN","repeat");assert.equal(repeat.gains.length,1);
for(const [year,mode,type] of [[0,"RAIN","cat"],[5,"CLEAR","cat"],[5,"THUNDER","cat"],[5,"RAIN","carp"]]){
 const r=traverse(type,false,year,mode,"idle");assert.equal(r.events.length,0);assert.equal(r.labels.length,0);
}
console.log("Highland ford: 24 real two-way crossings; log hit, dry reward, no cooldown reset, map weather/era/species separation, save.");
