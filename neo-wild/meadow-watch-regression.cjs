const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,reverse,year=1,weatherKind="SNOW"){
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
 for(const file of ["meadow-seed.js","meadow-watch.js","east-gate-route.js","forest-rabbit.js","cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);

 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,reverse,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.2;weatherTimer=100;mobs.length=0;
  const service=window.WildMeadowSeed;
  const events=[],watch=[],labels=[],map=[];
  const tick=service.tick;
  service.tick=(p,now,dt,o)=>tick(p,now,dt,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
  const [flower,...beds]=service.points(meadowSeedOptions());
  [P.x,P.y]=flower;P.x-=37;P.hunger=37;P.sp=36;P.vx=P.vy=0;
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk([x,y]){
   for(let i=0;i<215&&Math.hypot(P.x-x,P.y-y)>9;i++){
    const dx=x-P.x,dy=y-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const length=Math.hypot(joy.x,joy.y)||1;const gain=Math.min(.56,Math.max(.16,Math.hypot(dx,dy)/50));joy.x*=gain/length;joy.y*=gain/length;step();
   }
   joy.x=joy.y=0;step(5);return Math.hypot(P.x-x,P.y-y);
  }
  function display(){
   service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...meadowSeedOptions(),width:800,height:400,project:(x,y,z)=>({x:400+(x-P.x)*.65,y:200+(y-P.y)*.65-(z||0)*.4})});
   service.map({fillRect:(...a)=>map.push(a)},x=>x,y=>y,P,elapsed,meadowSeedOptions());
  }
  display();const misses=[walk(flower)];display();
  if(reverse)beds.reverse();
  const trail=[10760,MOUNTAIN.center(10760)+804];
  misses.push(walk(trail),walk(beds[0]),walk(trail),walk(beds[1]));display();
  
  const w=window.WildMeadowWatch, o=meadowWatchOptions(), q=w.mark(o);
  const tickWatch=w.update;
  w.update=(p,t,dt,op)=>tickWatch(p,t,dt,{...op,signal:(...args)=>{watch.push(args);op.signal(...args);}});
  misses.push(walk([10760,MOUNTAIN.center(10760)+804]),walk([q.x,q.y]));
  carcasses.length=0;mobs.length=0;P.hp=P.maxHp-20;P.sp=41;
  const [x,y]=o.beds[0];
  const animal={x,y,r:species.deer.r,type:"deer",hp:75,forageNeed:.96,forageCooldown:0,alert:0,dir:0};
  const d=dist(P,animal);
  const grazed=forageWildBerries(animal,species.deer,.03,false,d);
  const nearbyRejected=forageWildBerries({...animal,forageNeed:.96,forageCooldown:0},species.deer,.03,false,85)===null;
  step(47);
  const clear=[flower,...beds].map(a=>meadowSeedOptions().clear(...a));
  return {flower,beds,events,watch,clear,misses,labels,map,d,grazed,nearbyRejected,pose:animal.foragePose,x:P.x,y:P.y,save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,reverse,year,weatherKind);
}

for(const era of [1,56])for(const type of ["cat","fox","deer"]){
 const r=traverse(type,false,era,"CLEAR"),kinds=Array.from(r.watch,e=>e[0]);
 try {
  assert(r.misses.every(d=>d<28)&&r.grazed&&r.pose>0&&r.d>115&&r.nearbyRejected,JSON.stringify(r));
  assert.deepEqual(kinds,["wait","finish"]);assert.equal(Math.round(r.watch.at(-1)[2][0]),10);assert(r.save);
 } catch(e){console.error({era,type,r});throw e;}
}
const ctx={window:{}};vm.runInNewContext(read("meadow-watch.js"),ctx);
const mod=ctx.window.WildMeadowWatch;
const p={x:10745,y:4830,hp:40,maxHp:70,sp:50,maxSp:100,type:"fox",speed:180},events=[];
const a={x:10832,y:4660,hp:72,type:"deer"};
let time=181,saving=false;
const o={center:()=>3910,beds:[[a.x,a.y]],clear:()=>true,visible:()=>true,speed:0,closed:false,save:()=>saving,signal:(tag)=>events.push(tag)};
const each=(n=1)=>{for(let j=0;j<n;j++){time+=.04;mod.update(p,time,.04,o);}};
mod.feeding(p,time,a,{...a,companion:true},o);each(45);assert.deepEqual(events,["wait"]);
mod.feeding(p,time,a,a,o);o.speed=95;each(36);assert.deepEqual(events,["wait"]);
o.speed=0;mod.feeding(p,time,a,a,o);each(32);
assert.equal(events.at(-1),"saveError");assert.equal(p.hp,40);assert.equal(p.sp,50);
saving=true;mod.feeding(p,time,a,a,o);each(30);assert.equal(events.at(-1),"finish");assert.equal(p.hp,50);assert.equal(p.sp,64);
mod.feeding(p,time,a,a,o);each(30);assert.equal(events.filter(k=>k==="finish").length,1);
console.log("Meadow watching: 6 real seed-to-bloom journeys and observations, native deer actually feeds; proximity exclusion, stationary read, save rollback, one-time credit.");
