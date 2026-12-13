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
 for(const file of ["forest-echo.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,scenario,year){
  choice=type;if(!start(false))throw Error("start failed");
  elapsed=year*120+27.4;weatherTimer=100;weather=debugWeatherOverride="CLEAR";
  const svc=window.WildForestEcho, center=window.WildMountain.center;
  const a=svc.marks(P,forestEchoOptions());
  if (!a) throw Error("missing crossing for "+type);
  const {q,paths}=a;
  P.x=q.x-(scenario==="fast"?92:148);P.y=q.y;P.hunger=80;P.sp=78;P.vx=P.vy=0;
  mobs.length=0;
  day=year+1;
  hunt: for(const dx of [248,265,285,295])for(const dy of [-45,-58,-76,-90,0,15,-15,35,-35])for(const kind of ["wildFox","weasel","raccoonDog","dog"]){
   const h={x:q.x+dx,y:q.y+dy};
   if(!lineBlocked(h,q)&&spawnMob(false,false,false,h,kind)){if(!species[mobs.at(-1).type]?.prey)break hunt;mobs.pop();}
  }
  if(!mobs.length)throw Error("fixture predator failed to enter the biome "+type+"/"+year+" "+JSON.stringify(q));
  const enemy=mobs[0];enemy.dir=0;enemy.wander=2;
  const events=[], labels=[];
  let framesApproaching=0;
  const tick=svc.tick;
  svc.tick=(p,t,o)=>{tick(p,t,{...o,signal:(a,n)=>events.push({x:a.x,y:a.y,n,t,from:enemy.x,range:dist(enemy,q),d:dist(enemy,P),enemyType:enemy.type,windup:enemy.windup,block:lineBlocked(enemy,q),hp:enemy.hp})});};
  function step(n=1){
   for(let i=0;i<n;i++){
    const old=dist(enemy,q);update(1/30);
    if(enemy.decoyUntil>elapsed&&old-dist(enemy,q)>.25)framesApproaching++;
   }
  }
  function walk(to,throttle,stop=10){
   for(let i=0;i<235&&dist(P,to)>stop;i++){
    const dx=to.x-P.x,dy=to.y-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const n=Math.hypot(joy.x,joy.y)||1;joy.x*=throttle/n;joy.y*=throttle/n;step();
   }
   joy.x=joy.y=0;step(2);
   return dist(P,to);
  }
  const probe=new Proxy({fillText:s=>labels.push(s),fillRect:()=>labMarks++},{get:(o,k)=>o[k]??(()=>{})});
  let labMarks=0;
  for(const en of [false,true])svc.draw(probe,P,elapsed,{...forestEchoOptions(),en,width:850,height:400,project:(x,y)=>({x:425+(x-P.x)*.55,y:200+(y-P.y)*.55})});
  svc.map(probe,x=>x,y=>y,P,elapsed,forestEchoOptions());
  const pts=scenario==="quiet"?[{x:q.x+40,y:q.y}]:scenario==="bypass"?paths[0]:[{x:q.x-18,y:q.y},{x:q.x-61,y:paths[0][1].y},{x:q.x+73,y:paths[0][2].y}];
  let misses=pts.map(v=>walk(v,scenario==="quiet"?.52:1));
  const after={decoy:enemy.decoyUntil>elapsed,dx:enemy.decoyX,dy:enemy.decoyY};
  if(scenario==="fast"){walk({x:q.x-62,y:q.y},.8);walk({x:q.x+33,y:q.y},1);step(120);}
  return {q,events,after,framesApproaching,misses,labels,labMarks,save:!!getAutoSnapshot(),expired:!(enemy.decoyUntil>elapsed)};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year);
}
for(const year of [1,12,99])for(const type of ["cat","dog","deer"])for(const scenario of ["quiet","fast","bypass"]){
 const r=traverse(type,scenario,year);
 try{
  assert(r.misses.every(d=>d<24), JSON.stringify(r));
  assert(r.labels.includes("Run over the boards to lure predators")&&r.labels.includes("走って板を鳴らすと、捕食者が寄る"));
  if(scenario==="fast"){
   assert.equal(r.events.length,1);
   assert.equal(r.events[0].n,1);
   assert.equal(r.after.dx,r.q.x);
   assert.equal(r.after.dy,r.q.y);
   assert(r.framesApproaching>=6);
   assert(r.expired);
  }else assert.equal(r.events.length,0);
  assert(r.save&&r.labMarks>=5);
 }catch(e){console.error(JSON.stringify({year,type,scenario,r}));throw e;}
}
console.log("27 engine crossings: quiet, decoy and detour; approach, decay, cooldown, bilingual signs and minimap");
