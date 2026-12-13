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
 for(const file of ["meadow-seed.js","east-gate-route.js","forest-rabbit.js","cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);

 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,reverse,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.2;weatherTimer=100;mobs.length=0;
  const service=window.WildMeadowSeed;
  const events=[],labels=[],map=[];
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
  const clear=[flower,...beds].map(a=>meadowSeedOptions().clear(...a));
  return {flower,beds,events,clear,misses,labels,map,x:P.x,y:P.y,save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,reverse,year,weatherKind);
}
for(const era of [1,56])for(const type of ["cat","fox","deer"])for(const reverse of [false,true]){
 const r=traverse(type,reverse,era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 try {
  assert(r.clear.every(Boolean)&&r.misses.every(d=>d<28)&&r.map.length>=4&&r.labels.length>0,JSON.stringify(r));
  assert.deepEqual(kinds,["take","plant","finish"]);
  assert.equal(Math.round(r.events.at(-1)[2][0]),16);assert(r.save);
 } catch(e){ console.error({type,era,reverse,r});throw e; }
}
const ctx={window:{}};vm.runInNewContext(read("meadow-seed.js"),ctx);
const mod=ctx.window.WildMeadowSeed;
function fixture(kind){
 const p={x:10760,y:4700,hp:60,hunger:20,sp:37,speed:120,type:"cat"};
 const events=[];let time=160,canSave=kind!=="retry";
 const opt={center:()=>3910,closed:false,clear:()=>true,speed:50,save:()=>canSave,signal:(event)=>events.push(event)};
 const [first,...beds]=mod.points(opt);
 function at(a,n=1){[p.x,p.y]=a;for(let j=0;j<n;j++){time+=.05;mod.tick(p,time,.05,opt);}}
 at(first);assert.deepEqual(events,["take"]);
 if(kind==="rush"){opt.speed=145;at(beds[0],20);assert(events.includes("rustle")&&events.includes("lost"));assert.equal(p.hunger,20);return;}
 at(beds[0]);if(kind==="retry"){
  at(beds[1]);assert.equal(events.at(-1),"saveError");assert.equal(p.hunger,20);assert.equal(p.sp,37);
  canSave=true;at(beds[1],22);
 }else at(beds[1]);
 assert.equal(events.at(-1),"finish");assert.equal(p.hunger,36);assert.equal(p.sp,58);
 at(first);at(beds[0]);at(beds[1]);assert.equal(p.hunger,36);
}
["rush","retry","steady"].forEach(fixture);
console.log("Meadow seeds: 12 real deposit routes with both orders; blooms, rush/spill, award and rollback, retry and cooldown.");
