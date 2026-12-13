const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const centerTimes=new Map();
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
 for(const file of ["cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);

 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,year,weatherKind,route){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.2;weatherTimer=100;mobs.length=0;
  const service=window.WildCaveRockfall, center=window.WildMountain.center;
  const events=[],warnings=[],labels=[];
  const tick=service.tick;
  service.tick=(p,now,o)=>tick(p,now,{...o,signal:(...args)=>{events.push([...args,{px:p.x,py:p.y}]);o.signal(...args);}});
  P.x=13060;P.y=center(P.x);P.hunger=37;P.sp=36;if(route===2)P.hp=31;P.vx=P.vy=0;
  const clear=[13060,13124,13196,13262,13320,13372].map(x=>!collides(x,center(x),P.r));
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk(x,y){
   for(let i=0;i<180&&Math.hypot(P.x-x,P.y-(y??center(x)))>5;i++){
    const targetX=P.x+Math.max(-24,Math.min(24,x-P.x));
    const dx=x-P.x,dy=(y??center(targetX))-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const length=Math.hypot(joy.x,joy.y)||1;const gain=Math.min(1,Math.max(.18,Math.hypot(dx,dy)/58));joy.x*=gain/length;joy.y*=gain/length;step();
   }
   joy.x=joy.y=0;step(6);return Math.hypot(P.x-x,P.y-(y??center(x)));
  }
  step(3);
  const paths=service.bypasses(P,caveRockfallOptions());
  const outward=route?paths.flat():null;
  const spring=outward?service.spring(P,caveRockfallOptions()):null;
  const points=route===2?[...outward,{x:13372,y:center(13372)},...paths[1].slice(4).reverse(),spring,...paths[1].slice(0,5).reverse(),...paths[0].slice().reverse(),{x:13060,y:center(13060)}]:outward?[...outward,...outward.slice(0,-1).reverse(),{x:13060,y:center(13060)}]:null;
  const marks=[];
  service.draw(new Proxy({fillText:s=>marks.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...caveRockfallOptions(),width:900,height:460,project:(x,y,z)=>({x:450+(x-P.x)*.8,y:230+(y-P.y)*.8-(z||0)*.4})});
  const english=[];
  service.draw(new Proxy({fillText:s=>english.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...caveRockfallOptions(),en:true,width:900,height:460,project:(x,y,z)=>({x:450+(x-P.x)*.8,y:230+(y-P.y)*.8-(z||0)*.4})});
  const t0=elapsed;
  const misses=points?points.map(spot=>walk(spot.x,spot.y)):[13124,13196,13262,13320,13372,13320,13262,13196,13124,13060].map(x=>walk(x));
  const took=elapsed-t0;
  service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...caveRockfallOptions(),width:800,height:400,project:(x,y,z)=>({x:400+(x-P.x)*.55,y:200+(y-P.y)*.55-(z||0)*.4})});
  return {events,clear,misses,labels,marks,english,pathCount:paths.length,took,x:P.x,y:P.y,save:!!getAutoSnapshot(),oldLedger:caveRouteProgress()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,year,weatherKind,route);
}
for(const era of [1,12,56,99])for(const type of ["cat","fox","deer"]){
 const r=traverse(type,0,era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 try {
  assert(r.clear.every(Boolean)&&r.misses.every(d=>d<30),JSON.stringify(r));
  assert(kinds.includes("entry")&&kinds.includes("turn")&&kinds.includes("finish")&&r.save,JSON.stringify(r));
  assert.equal(r.oldLedger.join(","),"entrance,narrows,depths");
  centerTimes.set(type+":"+era,r.took);
 } catch(e){ console.error({type,era,r});throw e; }
}
for(const era of [1,12,99])for(const type of ["cat","dog","deer"]){
 const r=traverse(type,1,era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 assert.equal(r.pathCount,2,JSON.stringify({type,era,r}));
 assert(r.misses.every(d=>d<21),JSON.stringify({type,era,r}));
 assert(kinds.includes("turn")&&kinds.includes("finish")&&r.save,JSON.stringify({type,era,r}));
 assert(!kinds.includes("hit"),JSON.stringify({type,era,r}));
 assert.equal(kinds.filter(k=>k==="ledge").length,2,JSON.stringify({type,era,r}));
 assert.equal(Math.round(r.events.find(e=>e[0]==="finish")[2][0]),23,JSON.stringify({type,era,r}));
 assert(r.marks.includes("岩ぞいの迂回"),JSON.stringify({type,era,r}));
 assert(r.english.includes("Wall-side detour"),JSON.stringify({type,era,r}));
 if(centerTimes.has(type+":"+era))assert(r.took>centerTimes.get(type+":"+era)+2);
}
{
 const where={center:()=>3800,clear:(_,r)=>r<30};
 const sample={r:18};
 const loaded={window:{}};
 vm.runInNewContext(read("cave-rockfall.js"),loaded);
 const checker=loaded.window.WildCaveRockfall;
 assert.equal(checker.bypasses(sample,where).length,2);
 sample.r=54;
 assert.equal(checker.bypasses(sample,where).length,0,"do not advertise a cramped path to a large animal");
}
for(const era of [1,12,99])for(const type of ["cat","dog","deer"]){
 const r=traverse(type,2,era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 assert(kinds.includes("springFill")&&kinds.includes("springFinish")&&r.save,JSON.stringify({type,era,r}));
 assert(!kinds.includes("springSpill"),JSON.stringify({type,era,r}));
 assert.equal(r.events.find(e=>e[0]==="springFinish")[2],24);
}
const context={window:{}};vm.runInNewContext(read("cave-rockfall.js"),context);
const mod=context.window.WildCaveRockfall;
function fixture(type,scenario){
 const p={x:13060,y:3800,hp:50,hunger:26,sp:80,r:13,type};const calls=[];
 let canSave=scenario!=="retry";
 const o={center:()=>3800,closed:false,save:()=>canSave,signal:(...args)=>calls.push(args)};
 const at=(x,time,y=3800)=>{p.x=x;p.y=y;mod.tick(p,time,o);};
 at(13060,129.2);
 if(scenario==="hit"){
  at(13196,129.35);at(13196,131.08);at(13196,131.13);at(13196,131.18);
  assert.equal(p.sp,type==="deer"?69:64);
  assert.equal(calls.filter(e=>e[0]==="hit").length,1);
 }
 if(scenario==="evade"){at(13196,129.66);at(13196,131.11,3861);assert.equal(p.sp,80);}
 if(scenario==="air"){p.jumpHeight=28;at(13196,131.08);p.jumpHeight=0;assert.equal(p.sp,80);}
 at(13372,132);
 at(13060,136);if(scenario==="retry"){
  assert.equal(p.hunger,26);assert.equal(p.sp,80);assert.equal(calls.at(-1)[0],"saveError");
  at(13060,136.1);assert.equal(calls.filter(e=>e[0]==="saveError").length,1);
  canSave=true;at(13060,137.1);
 }
 const expected=scenario==="hit"?34:43;
 assert.equal(p.hunger,expected);assert.equal(calls.at(-1)[0],"finish");
 at(13372,139);at(13060,141);assert.equal(p.hunger,expected);
}
for(const [type,scenario] of [["cat","hit"],["deer","hit"],["cat","evade"],["fox","air"],["cat","retry"]])fixture(type,scenario);
for(const [type,t,closed] of [["cat",0,false],["carp",140,false],["cat",140,true]]){
 let n=0;mod.tick({type,x:13060,y:3800,hp:40},t,{center:()=>3800,closed,signal:()=>n++});assert.equal(n,0);
}
console.log("Cave rockfall: 12 centre and 9 ledge round trips across species/eras; timing and ledge reward tradeoff, JP/EN, size gating, old ledger, dodge/jump, per-pulse hit, rollback and cooldown.");

for(const scenario of ["spill","retry","carry","dry"]){
 const p={x:13060,y:3800,hp:35,maxHp:100,hunger:26,sp:80,r:13,type:"cat"};
 const events=[];let saved=scenario!=="retry";
 const o={center:()=>3800,clear:()=>true,closed:false,save:()=>saved,signal:(...args)=>events.push(args[0])};
 const step=(x,t,y=3800)=>{p.x=x;p.y=y;mod.tick(p,t,o)};
 step(13060,125);step(13372,127);
 if(scenario==="carry")p.carry={id:"held"};
 if(scenario!=="dry")step(13344,128,3885);
 if(scenario==="spill"){step(13196,131.08);step(13344,131.5,3885);}
 step(13060,136);
 if(scenario==="retry"){assert.equal(p.hp,35);assert.equal(events.at(-1),"saveError");saved=true;step(13060,137.2);}
 assert.equal(p.hp,scenario==="retry"?59:35);
 assert.equal(events.filter(e=>e==="springFill").length,["retry","spill"].includes(scenario)?1:0);
 assert.equal(events.filter(e=>e==="springSpill").length,scenario==="spill"?1:0);
 step(13060,139);
 assert.equal(events.filter(e=>e==="springFinish").length,scenario==="retry"?1:0);
}
console.log("Cave spring: 9 live ledge pickups and returns, spill-timing, carried-item exclusion, optional dry route, and atomic rollback.");
