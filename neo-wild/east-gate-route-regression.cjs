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
 for(const file of ["east-gate-route.js","forest-rabbit.js","cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);

 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,route,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.2;weatherTimer=100;mobs.length=0;
  const service=window.WildEastGateRoute;
  const events=[],labels=[],map=[];
  const tick=service.tick;
  service.tick=(p,now,dt,o)=>tick(p,now,dt,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
  [P.x,P.y]=service.start;P.hunger=37;P.sp=36;P.vx=P.vy=0;
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk([x,y]){
   for(let i=0;i<175&&Math.hypot(P.x-x,P.y-y)>10;i++){
    const dx=x-P.x,dy=y-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const length=Math.hypot(joy.x,joy.y)||1;const gain=Math.min(1,Math.max(.18,Math.hypot(dx,dy)/54));joy.x*=gain/length;joy.y*=gain/length;step();
   }
   joy.x=joy.y=0;step(4);return Math.hypot(P.x-x,P.y-y);
  }
  step(2);
  service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...eastGateRouteOptions(),width:800,height:400,project:(x,y,z)=>({x:400+(x-P.x)*.55,y:200+(y-P.y)*.55-(z||0)*.4})});
  service.map({fillRect:(...a)=>map.push(a)},x=>x,y=>y,P,elapsed,eastGateRouteOptions());
  const misses=service.routes[route].points.map(walk);
  return {events,misses,labels,map,x:P.x,y:P.y,save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,route,year,weatherKind);
}
for(const era of [1,56])for(const type of ["cat","fox","deer"])for(const route of [0,1]){
 const r=traverse(type,route,era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 try {
  assert(r.misses.every(d=>d<30)&&r.map.length===2&&r.labels.length===2,JSON.stringify(r));
  assert.deepEqual(kinds.filter(k=>!["noticed","alarm"].includes(k)),["entry",route?"hedge":"street","finish"]);
  assert(!route||(!kinds.includes("noticed")&&!kinds.includes("alarm")));
  assert.equal(Math.round(r.events.at(-1)[2][0]),route?21:kinds.includes("alarm")?6:12);
  assert(r.save);
 } catch(e){ console.error({type,era,route,r});throw e; }
}
const ctx={window:{}};vm.runInNewContext(read("east-gate-route.js"),ctx);
const mod=ctx.window.WildEastGateRoute;
function fixture(lane,delay,fail){
 const p={x:8432,y:1680,hp:60,hunger:20,sp:37,type:"cat"};
 const events=[];let saved=!fail,alerts=0,time=170;
 const opt={clear:()=>true,watch:()=>true,alert:()=>alerts++,save:()=>saved,signal:(event)=>events.push(event)};
 function at(a,d=1){[p.x,p.y]=a;for(let j=0;j<d;j++){time+=.05;mod.tick(p,time,.05,opt);}}
 at(mod.start);
 const pts=mod.routes[lane].points;at(pts[0]);at(pts[1],delay?84:1);
 for(const a of pts.slice(2))at(a);
 if(fail){assert.equal(p.hunger,20);assert.equal(p.sp,37);assert.equal(events.at(-1),"saveError");saved=true;at(pts.at(-1),22);}
 assert.equal(alerts,delay&&lane===0?1:0);
 assert.equal(p.hunger,20+(lane===1?21:delay?6:12));assert.equal(events.at(-1),"finish");
 const h=p.hunger;at(mod.start);for(const a of pts)at(a);assert.equal(p.hunger,h);
}
fixture(0,false,false);fixture(0,true,false);fixture(1,true,false);fixture(1,false,true);
console.log("East gate: 12 actual route completions; both styles, animal checks, exposure vs cover, failed save recovery and reward cooldown.");
