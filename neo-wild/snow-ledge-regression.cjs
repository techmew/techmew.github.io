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
 for(const file of ["snow-ledge.js","meadow-seed.js","meadow-watch.js","east-gate-route.js","forest-rabbit.js","cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);


 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,route,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.2;weatherTimer=100;mobs.length=0;
  const service=window.WildSnowLedge, {west,edge,east,low}=service;
  const reverse=route.startsWith("r"), jumpRoute=route.endsWith("jump"), slideRoute=route.endsWith("slide");
  const from=reverse?east:west,to=reverse?west:east,sgn=reverse?-1:1;
  const events=[],labels=[],map=[];
  const tick=service.tick;
  service.tick=(p,now,dt,o)=>tick(p,now,dt,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
  P.x=from.x;P.y=from.y;P.hunger=37;P.sp=48;P.vx=P.vy=0;
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function aim(dx,dy,gain){
   joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
   const length=Math.hypot(joy.x,joy.y)||1;joy.x*=gain/length;joy.y*=gain/length;
  }
  function walk({x,y},top=1){
   for(let i=0;i<340&&Math.hypot(P.x-x,P.y-y)>9;i++){
    const dx=x-P.x,dy=y-P.y;aim(dx,dy,Math.min(top,Math.max(.16,Math.hypot(dx,dy)/47)));step();
   }
   joy.x=joy.y=0;step(5);return Math.hypot(P.x-x,P.y-y);
  }
  service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...snowLedgeOptions(),width:800,height:400,project:(x,y,z)=>({x:400+(x-P.x)*.65,y:200+(y-P.y)*.65-(z||0)*.4})});
  service.map({fillRect:(...a)=>map.push(a)},x=>x,y=>y,P,elapsed,snowLedgeOptions());
  step(3);
  const misses=[];let usedJump=false;const carefulRoute=route.endsWith("careful");
  let slideDelta=0;
  if(slideRoute){
   misses.push(walk(edge,.30));const y=P.y;step(36);slideDelta=P.y-y;
   misses.push(walk({x:to.x,y:low.y}));
  }else if(jumpRoute){
   misses.push(walk({x:edge.x-sgn*54,y:edge.y}));
   aim(sgn,0,1);usedJump=jump();step(17);joy.x=joy.y=0;
  }else if(carefulRoute){
   misses.push(walk({x:edge.x-sgn*61,y:edge.y}));
  }else{
   misses.push(walk({x:from.x,y:low.y}),walk(low),walk({x:to.x,y:low.y}));
  }
  if(carefulRoute&&reverse)keys.add("c");
  misses.push(walk(to,carefulRoute?(reverse?.55:.30):1));
  if(carefulRoute)keys.delete("c");
  const clear=[from,edge,low,to].map(q=>snowLedgeOptions().walkable(q));
  return {events,clear,usedJump,slideDelta,misses,labels,map,x:P.x,y:P.y,save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,route,year,weatherKind);
}
for(const type of ["cat","fox","deer"])for(const route of ["fjump","rjump","fdetour","rdetour","fcareful","rcareful"]){
 const r=traverse(type,route,route.startsWith("f")?1:56,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 try {
  assert(r.clear.every(Boolean)&&r.misses.every(d=>d<28)&&r.map.length===4&&r.labels.length>0,JSON.stringify(r));
  assert.deepEqual(kinds,["start","finish"]);assert.equal(r.usedJump,route.endsWith("jump"));
  assert.equal(Math.round(r.events.at(-1)[2][0]),route.endsWith("jump")?14:route.endsWith("careful")?16:19);assert(r.save);
 } catch(e){ console.error(JSON.stringify({type,route,r}));throw e; }
}
for(const type of ["cat","fox","deer"])for(const route of ["fslide","rslide"]){
 const r=traverse(type,route,route.startsWith("f")?1:56,"SNOW"),k=Array.from(r.events,e=>e[0]);
 assert(k.includes("crack")&&k.includes("slide")&&k.includes("finish"),JSON.stringify({type,route,r}));
 assert(r.save&&r.clear.every(Boolean)&&r.slideDelta>35,JSON.stringify({type,route,r}));
 assert.equal(Math.round(r.events.at(-1)[2][0]),7);
}
const ctx={window:{}};vm.runInNewContext(read("snow-ledge.js"),ctx);
const mod=ctx.window.WildSnowLedge;
function fixture(scenario,type){
 const p={...mod.west,hp:60,hunger:20,sp:37,speed:120,type,maxSp:100};
 const events=[];let time=160,canSave=scenario!=="retry";
 const opt={walkable:()=>true,closed:false,speed:90,save:()=>canSave,signal:(event)=>events.push(event)};
 function at(a,n=1){Object.assign(p,a);for(let j=0;j<n;j++){time+=.04;mod.tick(p,time,.04,opt);}}
 at(mod.west);assert.deepEqual(events,["start"]);
 if(scenario==="break"){
  at(mod.edge,17);assert(events.includes("crack")&&events.includes("collapse"));assert.equal(p.sp,25);at(mod.east);
  assert.equal(p.hunger,27);assert.equal(p.sp,34);return;
 }
 at(mod.low);at(mod.east);assert.equal(events.at(-1),"saveError");assert.equal(p.hunger,20);assert.equal(p.sp,37);
 canSave=true;at(mod.east,28);assert.equal(events.at(-1),"finish");assert.equal(p.hunger,39);assert.equal(p.sp,53);
 at(mod.west);at(mod.low);at(mod.east);assert.equal(p.hunger,39);
}
fixture("break","deer");fixture("break","cat");fixture("retry","fox");
console.log("Snow ledge: 18 real full crossings, actual jump, rockside detour and careful progress, 3 player species, 2 eras, both directions; crack/collapse, save failure, cooldown.");
