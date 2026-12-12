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
 for(const file of ["forest-rabbit.js","cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);

 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.2;weatherTimer=100;mobs.length=0;
  const service=window.WildForestRabbit, trail=window.WildMountain.northTrail;
  const events=[],labels=[],map=[];
  const tick=service.tick;
  service.tick=(p,now,dt,o)=>tick(p,now,dt,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
  P.x=9980;P.y=trail(P.x);P.hunger=37;P.sp=36;P.vx=P.vy=0;
  service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...forestRabbitOptions(),width:800,height:400,project:(x,y,z)=>({x:400+(x-P.x)*.55,y:200+(y-P.y)*.55-(z||0)*.4})});
  service.map({fillRect:(...a)=>map.push(a)},x=>x,y=>y,P,elapsed,forestRabbitOptions());
  const clear=[9980,10060,10132,10204,10276,10348,10422].map(x=>!collides(x,trail(x),P.r));
  for(let i=0;i<550&&!events.some(e=>["finish","scare","lost"].includes(e[0]));i++){
   const x=Math.min(10365,9980+68*i/30),tx=Math.min(x,P.x+24);
   const dx=tx-P.x,dy=trail(tx)-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
   const mag=Math.hypot(joy.x,joy.y)||1;const gain=Math.min(.63,Math.hypot(dx,dy)/26);joy.x*=gain/mag;joy.y*=gain/mag;update(1/30);
  }
  return {events,clear,labels,map,x:P.x,y:P.y,save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,year,weatherKind);
}
for(const era of [1,12,56,99])for(const type of ["cat","fox","deer"]){
 const r=traverse(type,0,era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 try {
  assert(r.clear.every(Boolean)&&r.map.length===2&&r.labels.length>0,JSON.stringify(r));
  assert.equal(kinds[0],"start");assert.equal(kinds.filter(k=>k==="hop").length,4);assert.equal(kinds.at(-1),"finish");assert(r.save);
 } catch(e){ console.error({type,era,r});throw e; }
}
const ctx={window:{}};vm.runInNewContext(read("forest-rabbit.js"),ctx);
const mod=ctx.window.WildForestRabbit;
function fixture(kind){
 const p={x:9980,y:1670,hp:60,hunger:20,sp:37,speed:120,type:"cat"};
 const events=[];let last=10060,canSave=kind!=="fail";
 const opt={trail:()=>1670,speed:55,clear:()=>true,save:()=>canSave,signal:(event,q)=>{events.push(event);if(event==="hop")last=q.x;}};
 let time=160;
 function tick(){time+=.05;mod.tick(p,time,.05,opt);}
 tick();assert.equal(events[0],"start");
 if(kind==="rushing"){p.x=10050;opt.speed=125;for(let j=0;j<14;j++)tick();assert.equal(events.at(-1),"scare");}
 else if(kind==="lost"){p.x=10355;tick();assert.equal(events.at(-1),"lost");}
 else if(kind==="fail"){
  for(let j=0;j<190;j++){p.x=last-68;tick();}
  assert(events.includes("saveError"));assert.equal(p.hunger,20);assert.equal(p.sp,37);
  canSave=true;for(let j=0;j<21;j++)tick();
  assert.equal(events.at(-1),"finish");assert.equal(p.hunger,34);assert.equal(p.sp,62);
  for(let j=0;j<25;j++)tick();assert.equal(events.filter(e=>e==="finish").length,1);
 }
}
["rushing","lost","fail"].forEach(fixture);
for(const [type,t,closed] of [["cat",0,false],["carp",140,false],["cat",140,true]]){
 let n=0;mod.tick({type,x:9980,y:1670,hp:40},t,.1,{trail:()=>1670,closed,signal:()=>n++});assert.equal(n,0);
}
console.log("Forest hare: 12 player-input escorts; route and minimap; fright/loss, failed-save recovery, cooldown, species and era exclusions.");
