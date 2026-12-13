// Exercise the real movement, swimming, water collision and update in the Asagiri River.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,direction,scenario="normal"){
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
 for(const file of ["river-slalom.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
  window.trial=function(type,direction,scenario){
   choice=type;if(!start(false))throw Error("start failed");
   elapsed=147.4;weatherTimer=100;weather=debugWeatherOverride=scenario==="storm"?"THUNDER":"CLEAR";
   const path=[[0,1312],[-63,1423],[62,1530],[-62,1637],[0,1748]].map(([dx,y])=>({x:riverAxis(y)+dx,y}));
   if(direction<0)path.reverse();
   P.x=path[0].x;P.y=path[0].y;P.vx=0;P.vy=0;P.hunger=45;P.sp=35;
   const events=[],drift=[],traced=[];
   const {tick,flow}=window.WildRiverSlalom;
   window.WildRiverSlalom.tick=(p,t,o)=>tick(p,t,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
   window.WildRiverSlalom.flow=(p,t,o)=>{const velocity=flow(p,t,o);drift.push(velocity);return velocity;};
   function step(n=1){for(let i=0;i<n;i++)update(1/30);}
   function steer(g){
    const dx=g.x-P.x,dy=g.y-P.y,sx=VIEW.a*dx+VIEW.c*dy,sy=VIEW.b*dx+VIEW.d*dy,len=Math.hypot(sx,sy);
    joy.x=len?sx/len:0;joy.y=len?sy/len:0;
   }
   function reach(g){
    for(let i=0;i<100;i++){if(Math.hypot(g.x-P.x,g.y-P.y)<25)return;steer(g);step();}
    throw Error("Cannot swim to " + JSON.stringify({g,x:P.x,y:P.y,type}));
   }
   step(2);
   window.WildRiverSlalom.draw(new Proxy({fillText:s=>traced.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...riverSlalomOptions(),project:(x,y)=>({x:300+(x-P.x)*.24,y:200+(y-P.y)*.24}),width:600,height:400});
   if(scenario==="storm"||type==="cat")return {events,traced};
   if(scenario==="timeout"){
    const anchor={x:riverAxis(1368),y:1368};reach(anchor);
    for(let i=0;i<310;i++){
     if(Math.hypot(anchor.x-P.x,anchor.y-P.y)>14)steer(anchor);
     else joy.x=joy.y=0;
     step();
    }
    return {events,traced};
   }
   if(scenario==="skip"){reach(path[4]);return {events,traced};}
   for(const g of path.slice(1))reach(g);
   const food=P.hunger;
   step(10);
   const saved=getAutoSnapshot();
   if(!saved||"riverSlalom" in saved)throw Error("Unexpected save change");
   return {events,drift,traced,food};
  };

 `+game.slice(end),"game.js");
 return world.trial(...arguments);
}
for(const type of ["otter","carp"])for(const direction of [1,-1]){
 const result=traverse(type,direction);
 console.log(type,direction,result.events,result.food);
 assert.deepEqual(Array.from(result.events,a=>a[0]),["start","gate","gate","gate","finish"]);
 assert(result.traced.some(s=>s.startsWith("1/4")));
 assert(result.drift.some(d=>d<0)&&result.drift.some(d=>d>0));
 assert(result.food>55);
}
for(const [type,scenario] of [["cat","normal"],["carp","storm"]]){
 const result=traverse(type,1,scenario);
 assert.equal(result.events.length,0);assert.equal(result.traced.length,0);
}
assert(!traverse("otter",1,"skip").events.some(e=>e[0]==="finish"));
assert(traverse("carp",1,"timeout").events.some(e=>e[0]==="expired"));
console.log("PASS river slalom: real swimming in both directions, sequential gates, reversing current, food, visible countdown, timeout/skip, species/storm, save schema");
