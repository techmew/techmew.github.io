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
 for(const file of ["pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`

 window.trial=function(type,reverse,year,weatherKind,scenario){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.4;weatherTimer=100;
  mobs.length=0;
  const path=[[10320,2280],[10440,2360],[10585,2470],[10740,2590],[10850,2910],[10960,3280]];
  if(reverse)path.reverse();
  [P.x,P.y]=path[0];P.hunger=35;P.sp=44;P.vx=P.vy=0;
  const clear=path.map(q=>[q,passWindlineOptions().clear(...q)]);
  const events=[], labels=[], gains=[], drift=[];
  const tick=window.WildPassWindline.tick;
  window.WildPassWindline.tick=(p,now,dt,q)=>{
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
   window.WildPassWindline.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...passWindlineOptions(),width:800,height:400,project:(x,y)=>({x:400+(x-P.x)*.4,y:200+(y-P.y)*.4})});
  }
  probe();step(30);probe();
  const miss=[];
  if(scenario==="walk")for(const q of path.slice(1)){miss.push(walk(q));probe();}
  return {clear,events,labels,gains,drift:drift.length,miss,sp:P.sp,food:P.hunger,save:!!getAutoSnapshot(),x:P.x,y:P.y};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,reverse,year,weatherKind,scenario);
}
for(const era of [1,8,32,68,99])for(const animal of ["cat","deer","badger"])for(const direction of [false,true]){
 const r=traverse(animal,direction,era);
 try{
  assert(r.clear.every(a=>a[1]),"every mark dry/passable");
  assert.deepEqual(Array.from(r.events,a=>a[0]).filter(x=>!["warn","gust"].includes(x)),["start","shelter","shelter","shelter","shelter","finish"]);
  assert.equal(Math.round(r.gains[0]?.[0]),16);
  assert(r.save);
 }catch(e){console.error({era,animal,direction,r});throw e;}
}
assert.equal(traverse("cat",false,0,"CLEAR","idle").events.length,0);
assert.equal(traverse("cat",false,4,"THUNDER","idle").events.length,0);
assert.equal(traverse("carp",false,4,"CLEAR","idle").events.length,0);
console.log("Pass windline: 30 real two-way runs, markers, food/stamina, existing saves, weather and species gates.");
{
 const ctx={window:{}};vm.runInNewContext(read("pass-windline.js"),ctx);
 const w=ctx.window.WildPassWindline,events=[],moves=[];
 const p={x:10320,y:2280,hp:75,type:"dog",sp:33,hunger:25};
 const o={clear:()=>true,speed:0,signal:k=>events.push(k),move:(_p,x,y)=>moves.push([x,y])};
 const tick=(t,dt=.1)=>w.tick(p,t,dt,o);
 tick(125);tick(125.6);
 assert.deepEqual(events,["start"]);
 const warned=Array.from({length:60},(_,i)=>126+i/10).find(t=>w.phase(t)==="warn");
 const hit=Array.from({length:70},(_,i)=>warned+i/10).find(t=>w.phase(t)==="gust");
 tick(hit,0.2);assert.equal(p.sp,33);assert.equal(moves.length,0,"windbreak blocks gust and stamina drain");
 p.x=10390;p.y=2310;
 // Separate wind cycles, preserving chronologically increasing time.
 const warnNext=Array.from({length:75},(_,i)=>hit+i/10).find(t=>w.phase(t)==="warn");
 tick(warnNext);
 const hitNext=Array.from({length:70},(_,i)=>warnNext+i/10).find(t=>w.phase(t)==="gust");
 tick(hitNext,.2);assert(events.includes("warn"));assert(events.includes("gust"));
 assert.equal(p.sp,31.8);assert(moves[0][0]<0&&moves[0][1]>0);
 o.snow=true;tick(hitNext+.1,.2);assert(moves[1][0]<moves[0][0],"snow increases gust strength");
 o.closed=true;tick(hitNext+.2,.2);assert.equal(moves.length,2);
}
