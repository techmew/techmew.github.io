// Navigate the real generated ruined shop, with the same movement and collision as play.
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
 for(const file of ["ruin-supply.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,reverse,year,weatherKind,scenario){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+25.2;weatherTimer=100;mobs.length=0;
  const service=window.WildRuinSupply,q=service.location(buildings);
  P.x=q.safe.x;P.y=q.safe.y;P.hunger=34;P.sp=24;P.hp=Math.max(1,P.maxHp-32);P.vx=P.vy=0;P.carry=null;
  const events=[],labels=[],gains=[];
  const tick=service.tick,interact=service.interact;
  service.tick=(p,now,o)=>{
   const before=[p.hunger,p.sp];
   tick(p,now,{...o,save:scenario.endsWith("fail")?()=>false:o.save,signal:(...args)=>{events.push(args);o.signal(...args);}});
   if(p.hunger>before[0]&&events.at(-1)?.[0]==="finish")gains.push([p.hunger-before[0],p.sp-before[1]]);
  };
  service.interact=(p,now,o)=>interact(p,now,{...o,save:scenario.endsWith("fail")?()=>false:o.save,signal:(...args)=>{events.push(args);o.signal(...args);}});
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk({x,y},throttle=1,tolerance=11){
   for(let i=0;i<260&&Math.hypot(P.x-x,P.y-y)>tolerance;i++){
     const dx=x-P.x,dy=y-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
     const length=Math.hypot(joy.x,joy.y)||1;const gain=Math.min(throttle,Math.max(.18,Math.hypot(dx,dy)/68));joy.x*=gain/length;joy.y*=gain/length;step();
   }
   joy.x=joy.y=0;step(6);return Math.hypot(P.x-x,P.y-y);
  }
  function probe(){
   service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...ruinSupplyOptions(),width:800,height:400,project:(x,y)=>({x:400+(x-P.x)*.5,y:200+(y-P.y)*.5})});
  }
  if(scenario==="idle"){probe();step(4);return {labels,events};}
  if(scenario==="wild"){
   P.x=q.x;P.y=q.from+28;
   const wild={type:"wolf",hp:25,x:q.x,y:q.from+75,alert:0,search:0};
   const animal={...wild,companion:true},behindWall={...wild,x:q.x+310};
   mobs.push(wild,animal,behindWall);
   ruinSupplyOptions(140).signal("creak",P);
   service.map({fillRect:(x,y)=>labels.push([x,y])},x=>x,y=>y,P,elapsed,ruinSupplyOptions());
   return {wild,animal,behindWall,labels};
  }
  const miss=[];
  if(scenario.startsWith("parcel")){
   probe();const t0=elapsed;miss.push(walk(q.door));miss.push(walk({x:q.x,y:q.from-27},1,14));miss.push(walk({x:q.parcel.x,y:q.from-12},1,18));miss.push(walk(q.parcel,1,15));probe();
   contextAction(false);contextAction(true);probe();
   const handled=service.burden(P),first=events.find(x=>x[0]==="take");
   miss.push(walk({x:q.parcel.x,y:q.from-2},1,19));miss.push(walk({x:q.x,y:q.from-27},1,16));miss.push(walk(q.door,1,18));miss.push(walk(q.safe,1,22));
   const returned=elapsed-t0;
   if(scenario==="parcel-repeat"){miss.push(walk(q.door));miss.push(walk(q.crate));contextAction(true);}
   return {miss,handled,first,afterBurden:service.burden(P),gains,events,labels,returned,save:!!getAutoSnapshot()};
  }
  if(scenario==="medic-full")P.hp=P.maxHp;
  const t0=elapsed;probe();miss.push(walk(q.door));miss.push(walk({x:q.x,y:q.from-12}));
  if(scenario!=="noise"){
   miss.push(walk({x:q.x-35,y:q.from-12}));
   miss.push(walk({x:q.x-35,y:q.to+12}));
  }
  miss.push(walk(q.crate));probe();contextAction(false);contextAction(true);
  const burden=service.burden(P);probe();
  if(scenario==="decoy"){
   miss.push(walk({x:q.x-35,y:q.to+12}));miss.push(walk({x:q.x-35,y:q.from-12}));miss.push(walk(q.door));miss.push(walk(q.rattle,1,16));
   probe();contextAction(false);const armedByTap=events.some(e=>e[0]==="rattleSet");
   contextAction(true);contextAction(true);const before=events.some(e=>e[0]==="rattle");
   miss.push(walk(q.door));step(44);
   const hits=events.filter(e=>e[0]==="rattle");
   const decal={type:"wolf",hp:30,x:q.rattle.x-44,y:q.rattle.y-30,r:16,alert:0,search:0};
   const excluded={...decal,strongBoss:true};
   const busy={...decal,windup:.3};
   P.x=q.safe.x;P.y=q.safe.y;mobs.push(decal,excluded,busy);
   ruinSupplyOptions().signal("rattle",q.rattle);
   mobs.length=0;
   miss.push(walk(q.safe));step(2);
   return {miss,events,labels,armedByTap,before,hits,decal,excluded,busy,gains,save:!!getAutoSnapshot(),rattle:q.rattle};
  }
  if(scenario!=="noise"){
   miss.push(walk({x:q.x-35,y:q.to+12}));
   miss.push(walk({x:q.x-35,y:q.from-12}));
  }
  miss.push(walk(q.door));probe();
  const attempt=[P.hunger,P.sp];
  if(scenario.startsWith("medic")){
   miss.push(walk(q.corner,1,16));probe();
   const hp=P.hp;miss.push(walk(q.bench,1,16));probe();
   const passive=events.some(e=>e[0]==="finish");
   if(scenario!=="medic-pass"){
    contextAction(false);
    if(events.some(e=>e[0]==="finish")!==passive)throw Error("Tap unexpectedly delivered the bag");
    contextAction(true);
   }
   const didAid=events.some(e=>e[0]==="finish"&&e[2]?.aid),beforeSupply=service.burden(P);
   if(scenario==="medic-full"||scenario==="medic-pass"){
    miss.push(walk(q.corner,1,16));miss.push(walk({x:q.x,y:q.safe.y+18},1,22));miss.push(walk(q.safe,1,12));
   }
   return {miss,events,labels,passive,didAid,beforeSupply,hp: P.hp-hp,burden:service.burden(P),save:!!getAutoSnapshot()};
  }
  miss.push(walk(q.safe));probe();
  const afterBurden=service.burden(P);
  if(scenario==="repeat"){
   P.x=q.crate.x;P.y=q.crate.y;
   contextAction(true);
  }
  return {q,miss,events,labels,gains,burden,afterBurden,attempt,returned:elapsed-t0,after:[P.hunger,P.sp],save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,reverse,year,weatherKind,scenario);
}
for(const year of [1,12,56,99])for(const type of ["cat","dog","deer"]){
 const r=traverse(type,false,year,"CLEAR","walk");
 try{assert(r.miss.every(d=>d<42));assert.equal(Array.from(r.events,e=>e[0]).join(","),"take,finish");assert(r.burden<1&&r.afterBurden===1);assert.equal(Math.round(r.gains[0]?.[0]),23);assert(r.save&&r.labels.length>=4);}
 catch(e){console.error({year,type,r});throw e;}
}
const noisy=traverse("cat",false,12,"CLEAR","noise");
assert(noisy.events.some(a=>a[0]==="creak")&&noisy.events.some(a=>a[0]==="take"));assert.equal(Math.round(noisy.gains[0]?.[0]),14);
const fail=traverse("cat",false,12,"CLEAR","fail");assert(fail.events.some(a=>a[0]==="saveError"));assert(!fail.gains.length&&fail.afterBurden<1);
const repeat=traverse("cat",false,12,"CLEAR","repeat");assert.equal(repeat.gains.length,1);assert(repeat.events.some(a=>a[0]==="restock"));
const wild=traverse("cat",false,12,"CLEAR","wild");assert.ok(wild.wild.alert>2&&wild.animal.alert===0&&wild.behindWall.alert===0&&wild.labels.length===1);
const early=traverse("cat",false,0,"CLEAR","idle");assert.equal(early.labels.length,0);assert.equal(early.events.length,0);
console.log("Dry city supplies: 12 real enter→collect→return runs, worn floor penalty, load burden, actual wild alert, map, save rollback, cooldown, and initial-year exclusion.");

for(const year of [1,12,99])for(const type of ["cat","dog","deer"]){
 const small=traverse(type,false,year,"CLEAR","parcel"),deep=traverse(type,false,year,"CLEAR","walk");
 assert(small.miss.every(d=>d<35));assert(small.first?.[2].light,true);assert(small.handled>deep.burden);assert(small.afterBurden===1);
 assert(small.returned+1<deep.returned,JSON.stringify({type,year,light:small.returned,deep:deep.returned}));
 assert.equal(Array.from(small.events,e=>e[0]).join(","),"take,finish");
 assert.equal(Math.round(small.gains[0][0]),11);assert(small.gains[0][1]>=0&&small.gains[0][1]<=18);
 assert(small.save&&small.labels.some(t=>t.includes("軽い小包")));
}
const lightFail=traverse("cat",false,12,"CLEAR","parcel-fail");
assert(!lightFail.gains.length&&lightFail.afterBurden===.97&&lightFail.events.some(e=>e[0]==="saveError"));
const oneOnly=traverse("cat",false,12,"CLEAR","parcel-repeat");
assert(oneOnly.gains.length===1&&oneOnly.events.some(e=>e[0]==="restock"));
console.log("Side parcel: nine live engine journeys, faster retreat and lower burden than deep sack, smaller reward, one shared cooldown and rollback.");

for(const year of [1,12,99])for(const type of ["cat","dog","deer"]){
 const r=traverse(type,false,year,"CLEAR","medic");
 try {
  assert(r.miss.every(d=>d<42));
  assert.equal(r.events.filter(e=>e[0]==="corner").length,1);
  const finish=r.events.find(e=>e[0]==="finish");assert(finish?.[2].aid);
  assert.equal(Math.round(finish[2].food),9);assert.equal(Math.round(r.hp),25);
  assert(!r.passive&&r.save&&r.burden===1&&r.labels.some(t=>t.includes("袋と引き換えに手当て")));
 }catch(e){console.error({year,type,r});throw e;}
}
const medicFail=traverse("dog",false,12,"CLEAR","medic-fail");
assert(medicFail.events.some(e=>e[0]==="saveError"));assert.equal(medicFail.hp,0);assert(medicFail.burden<1);
for(const scenario of ["medic-full","medic-pass"]){
 const r=traverse("cat",false,12,"CLEAR",scenario);
 try{
  assert.equal(r.passive,false);assert.equal(r.didAid,false);assert(r.beforeSupply<1);assert(r.save);
  assert.equal(r.events.filter(e=>e[0]==="finish").length,1);
  assert.equal(r.events.find(e=>e[0]==="finish")[2].food,23);
  if(scenario==="medic-full")assert(!r.labels.some(t=>t.includes("手当て")));
 }catch(e){console.error({scenario,r});throw e;}
}
console.log("First aid: nine intentional hold deliveries; walking/tap cannot spend bag; full-health bypass, uninjured no false cue, food-only branch, and HP rollback.");

for(const year of [1,12,99])for(const type of ["cat","dog","deer"]){
 const r=traverse(type,false,year,"CLEAR","decoy");
 try{assert(r.miss.every(d=>d<35));assert(!r.armedByTap&&!r.before);
 assert.equal(r.events.filter(e=>e[0]==="rattleSet").length,1);assert.equal(r.hits.length,1);
 assert(r.labels.some(s=>s.includes("木箱の音")));assert.equal(r.decal.decoyX,r.rattle.x);assert.equal(r.decal.decoyY,r.rattle.y);
 assert(!r.excluded.decoyUntil&&!r.busy.decoyUntil);assert(r.save&&Math.round(r.gains[0]?.[0])===23);}
 catch(e){console.error({type,year,r});throw e;}
}
console.log("Shop crate diversion: nine real movement hunts; action, delay, cooldown, AI target, attack/boss exceptions and ordinary reward.");
