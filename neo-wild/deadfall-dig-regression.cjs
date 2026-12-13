// Exercise real movement and boar contact on two generated forest routes.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,site,slot,scenario="normal",year=1){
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
 for(const file of ["combat-levels.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,site,slot,scenario,year){
  choice=type;if(!start(false))throw Error("start failed");
  elapsed=year*120+24.5;weatherTimer=100;weather=debugWeatherOverride="CLEAR";mobs.length=0;
  const delta=slot===0?[-45,-60]:[45,-60],q=[site[0]+delta[0],site[1]+delta[1]];
  const other=[site[0]-delta[0],site[1]+delta[1]];
  P.x=q[0]+(slot===0?35:-35);P.y=q[1];P.hunger=35;P.sp=44;P.hp=P.maxHp-30;P.vx=P.vy=0;
  const events=[],labels=[],coords=[],pts=[];
  const tick=window.WildBoarDeadfall.tick;
  window.WildBoarDeadfall.tick=(p,t,o)=>tick(p,t,{...o,
    save:()=>scenario!=="rollback"||events.some(e=>e[0]==="saveError")?o.save():false,
    signal:(...args)=>{events.push(args);o.signal(...args);}
  });
  const step=n=>{for(let i=0;i<n;i++)update(1/30);};
  function walk([x,y]){
   for(let i=0;i<120&&Math.hypot(P.x-x,P.y-y)>16;i++){
    let a=x-P.x,b=y-P.y,l=Math.hypot(a,b)||1;
    joy.x=(VIEW.a*a+VIEW.c*b)/l*.37;joy.y=(VIEW.b*a+VIEW.d*b)/l*.37;step(1);
   }
   joy.x=joy.y=0;
  }
  const c=new Proxy({fillText:s=>labels.push(s),fillRect:(x,y)=>coords.push([x,y])},{get:(o,k)=>o[k]??(()=>{})});
  window.WildBoarDeadfall.draw(c,P,elapsed,{...deadfallDigOptions(),width:800,height:400,project:(x,y)=>({x:400+(x-P.x)*.4,y:200+(y-P.y)*.4})});
  window.WildBoarDeadfall.map(c,x=>x,y=>y,P,elapsed,deadfallDigOptions());pts.push(coords.slice());
  walk(q);step(scenario==="dashOut"?20:70);
  if(scenario==="dashOut"){walk([q[0]+(slot===0?35:-35),q[1]]);step(60);}
  const after=[P.hunger,P.sp,P.hp,P.x,P.y,deadfallDigOptions().clear(...q,P),lineBlocked(P,{x:q[0],y:q[1]})];
  if(scenario==="rollback")step(100);
  else if(scenario==="normal"){walk(other);step(70);}
  return {events,labels,pts,after,food:P.hunger,sp:P.sp,hp:P.hp,snapshot:!!getAutoSnapshot(),position:[P.x,P.y]};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,site,slot,scenario,year);
}
for(const year of [1,25,99])for(const animal of ["cat","dog","fox"])for(const site of [[9220,1980],[9580,2050]])for(const slot of [0,1]){
 const r=traverse(animal,site,slot,"normal",year);
 try{
  assert.deepEqual(Array.from(r.events,a=>a[0]),["dig","dug"]);
  const [food,sp,hp]=Array.from(r.events[1][4],Math.round);assert.deepEqual([food,hp],slot===0?[20,0]:[0,7]);assert(sp>=0&&sp<=24);
  assert(r.labels.includes(slot===0?"止まって掘る：食料":"止まって掘る：回復"));
  assert(r.snapshot);
 }catch(e){console.error({year,animal,site,slot,r});throw e;}
}
for(const [type,mode,yr] of [["cat","dashOut",1],["cat","normal",0],["deer","normal",1],["carp","normal",1]])assert(!traverse(type,[9220,1980],0,mode,yr).events.some(e=>e[0]==="dug"));
const recovery=traverse("cat",[9220,1980],0,"rollback",1);
assert.deepEqual(Array.from(recovery.events,a=>a[0]),["dig","saveError","dug"]);
assert(recovery.after[0]<36&&recovery.food>45);
assert.equal(Math.round(recovery.events[2][4][0]),20);
console.log("36 live routes · two sites, two pockets, three species, three eras · rollback, cooldown and cancellation");
