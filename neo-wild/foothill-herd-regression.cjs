// Real input, terrain, and wildlife AI on the forest echo crossing.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,scenario,year=1){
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
 for(const file of ["foothill-herd.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,scenario,year){
  choice=type;if(!start(false))throw Error("start failed");

  weather=debugWeatherOverride="CLEAR";weatherTimer=200;
  elapsed=year*120+27;P.x=10245;P.y=window.WildMountain.center(P.x);P.sp=80;P.hunger=80;mobs.length=0;
  const api=window.WildFoothillHerd,route=api.survey(P,foothillHerdOptions());if(!route)throw Error("No passable deer crossing");
  const q=route.q, events=[], original=api.tick;
  api.tick=(p,t,o)=>original(p,t,{...o,beat:(a,w)=>events.push(w?"warning":"hooves"),hit:(a,r)=>{events.push("hit");o.hit(a,r);}});
  function steps(n){for(let i=0;i<n;i++){mobs.length=0;update(1/30);}}
  function walk(x,y){
   for(let i=0;i<230&&Math.hypot(P.x-x,P.y-y)>7;i++){
    const dx=x-P.x,dy=y-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const n=Math.hypot(joy.x,joy.y)||1;const g=Math.min(.80,Math.max(.13,Math.hypot(dx,dy)/75));joy.x*=g/n;joy.y*=g/n;steps(1);
   }
   joy.x=joy.y=0;steps(4);return Math.hypot(P.x-x,P.y-y);
  }
  let cycle=api.state(P,elapsed,foothillHerdOptions()).cycle;
  if(scenario==="reverse")cycle++;
  elapsed=120-12+cycle*29+.1;weatherTimer=200;
  const phase=api.state(P,elapsed,foothillHerdOptions());
  P.x=q.x-91;P.y=q.y;
  steps(95);const map=[];api.map({fillRect:(...m)=>map.push(m)},x=>x,y=>y,P,elapsed,foothillHerdOptions());
  let draws=0;const c=new Proxy({beginPath:()=>draws++},{get:(o,k)=>o[k]??(()=>{})});
  api.draw(c,P,elapsed,{...foothillHerdOptions(),width:800,height:450,project:(x,y,z)=>({x:400+(x-P.x)*.5,y:225+(y-P.y)*.5-z*.5})});
  if(scenario==="hit"){
   P.inv=0;const d=walk(q.x,q.y);
   steps(120);
   return {d,events,x:P.x,y:P.y,inv:P.inv,sp:P.sp,hp:P.hp,save:!!getAutoSnapshot(),map,draws};
  }
  steps(155);
  const before=P.hp;
  return {d:walk(q.x+92,q.y),events,save:!!getAutoSnapshot(),direction:Math.sign(phase.to.y-phase.from.y),map,draws,hp:P.hp,before};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year);
}
for(const type of ["cat","dog","deer"])for(const year of [1,12,99])for(const scenario of ["hit","safe","reverse"]){
 const r=traverse(type,scenario,year);
 assert(r.save&&r.map.length===3&&r.draws>=5&&r.events.includes("warning")&&r.events.includes("hooves"),JSON.stringify({type,year,scenario,r}));
 if(scenario==="hit")assert.equal(r.events.filter(x=>x==="hit").length,1,JSON.stringify(r));
 else assert(r.d<25&&!r.events.includes("hit")&&r.hp===r.before,JSON.stringify({type,year,scenario,r}));
}
for(const type of ["cat","dog","deer"])assert.equal(traverse(type,"safe",12).direction,-traverse(type,"reverse",12).direction);
console.log("27 real movement tests: sound/draw/map, ungulate contact once, safe crossing and reverse herds; saves available");
