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
  const {paths}=a;
  const q=svc.sideBoards(a)[scenario==="upper"?0:1];
  if(!q)throw Error("side path not available");
  const route=paths.find(p=>p[1].y===q.y);
  P.x=route[0].x;P.y=route[0].y;P.hunger=80;P.sp=78;P.vx=P.vy=0;
  mobs.length=0;
  day=year+1;
  hunt: for(const dx of [275,285,297,315])for(const dy of [0,22,-22,45,-45,70,-70,-90,90])for(const kind of ["wildFox","weasel","raccoonDog","dog"]){
   const h={x:q.x+dx,y:q.y+dy};
   if(!lineBlocked(h,q)&&spawnMob(false,false,false,h,kind)){if(!species[mobs.at(-1).type]?.prey)break hunt;mobs.pop();}
  }
  if(!mobs.length)throw Error("fixture predator failed to enter the biome "+type+"/"+year+" "+JSON.stringify(q));
  const enemy=mobs.pop();enemy.dir=0;enemy.wander=2;
  const events=[], labels=[];
  let framesApproaching=0;
  const tick=svc.tick;
  svc.tick=(p,t,o,dt)=>{tick(p,t,{...o,signal:(a,n)=>events.push({x:a.x,y:a.y,n,t,from:enemy.x,range:dist(enemy,q),d:dist(enemy,P),enemyType:enemy.type,windup:enemy.windup,block:lineBlocked(enemy,q),hp:enemy.hp})},dt);};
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
  const misses=[walk(route[1],.66),walk(q,.18,4)];
  for(const en of [false,true])svc.draw(probe,P,elapsed,{...forestEchoOptions(),en,width:850,height:400,project:(x,y)=>({x:425+(x-P.x)*.55,y:200+(y-P.y)*.55})});
  svc.map(probe,x=>x,y=>y,P,elapsed,forestEchoOptions());
  step(42);
  if(events.length)throw Error("should wait for departure");
  mobs.push(enemy);
  const leave={x:q.x-59,y:q.y};
  for(let i=0;i<60&&dist(P,leave)>8;i++){
   const angle=Math.atan2(leave.y-P.y,leave.x-P.x), dx=Math.cos(angle),dy=Math.sin(angle);
   joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
   const v=Math.hypot(joy.x,joy.y)||1;joy.x*=.65/v;joy.y*=.65/v;step();
  }
  const before=events.length;
  joy.x=joy.y=0;step(27);
  const after={decoy:enemy.decoyUntil>elapsed,dx:enemy.decoyX,dy:enemy.decoyY};
  const back=walk(q,.22,5);step(26);walk(leave,.58);step(35);
  step(120);
  return {q,events,after,before,back,framesApproaching,misses,labels,labMarks,save:!!getAutoSnapshot(),expired:!(enemy.decoyUntil>elapsed)};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year);
}

const years=process.argv[2]?[Number(process.argv[2])]:[1,12,99];
const types=process.argv[3]?[process.argv[3]]:["cat","dog","deer"];
for(const year of years)for(const type of types)for(const scenario of ["upper","lower"]){
 const r=traverse(type,scenario,year);
 try{
  assert(r.misses.every(d=>d<18)&&r.back<18);
  assert(r.labels.includes("Pause on the board, then step off")&&r.labels.includes("板の上で止まってから離れる"));
  assert.equal(r.before,0);assert.equal(r.events.length,1);
  assert.equal(r.events[0].n,1);
  assert.equal(r.after.dx,r.q.x);assert.equal(r.after.dy,r.q.y);
  assert(r.after.decoy&&r.framesApproaching>=5&&r.expired&&r.save&&r.labMarks>=7);
 }catch(e){console.error(JSON.stringify({year,type,scenario,r}));throw e;}
 console.log("pass",year,type,scenario,r.framesApproaching);
}
console.log(years.length*types.length*2+" live engine crossings: remote branch decoys, delay, direction, approaching wildlife, cooldown, bilingual drawing and minimap");
