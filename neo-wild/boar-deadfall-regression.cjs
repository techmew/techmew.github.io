// Exercise real movement and boar contact on two generated forest routes.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,site,scenario="normal"){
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
 for(const file of ["boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
  window.trial=function(type,site,scenario){

   choice=type;if(!start(false))throw Error("start failed");
   elapsed=147.4;weatherTimer=100;weather=debugWeatherOverride="CLEAR";
   const a=site;
   P.x=a[0]-125;P.y=a[1];P.hunger=40;P.sp=60;P.vx=P.vy=0;
   if(scenario==="year0")elapsed=80;
   const events=[],traced=[];
   const tick=window.WildBoarDeadfall.tick;
   window.WildBoarDeadfall.tick=(p,t,o)=>tick(p,t,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
   function step(n=1){for(let i=0;i<n;i++)update(1/30);}
   const l=Math.hypot(VIEW.a,VIEW.b);
   function hit(dir=1,frames=4){
    joy.x=dir*VIEW.a/l;joy.y=dir*VIEW.b/l;
    if(scenario!=="walk"){P.dashTime=.5;P.dashDir=dir===1?0:Math.PI;P.dashX=dir;P.dashY=0;P.dx=dir;P.dy=0;}
    step(frames);
   }
   function probe(){
    window.WildBoarDeadfall.draw(new Proxy({fillText:s=>traced.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
     {...boarDeadfallOptions(),project:(x,y)=>({x:300+(x-P.x)*.24,y:200+(y-P.y)*.24}),width:600,height:400});
   }
   probe();hit();probe();
   const first={x:P.x,y:P.y,z:P.groundZ,dry:boarDeadfallOptions().dry(...a)};
   if(scenario==="normal"){
    joy.x=joy.y=0;P.dashTime=0;step(6);
    hit(-1,4);P.dashTime=0;hit();probe();
   }
   const saved=getAutoSnapshot();
   if(saved&&"boarDeadfall" in saved)throw Error("Unexpected save change");
   return {events,traced,food:P.hunger,noise:P.noiseBurst,first,final:{x:P.x,y:P.y,z:P.groundZ,hp:P.hp,dash:P.dashTime}};
  };
 `+game.slice(end),"game.js");
 return world.trial(type,site,scenario);
}
for(const site of [[9220,1980],[9580,2050]]){
 const result=traverse("boar",site);
 console.log(site,result);
 assert.deepEqual(Array.from(result.events,a=>a[0]),["crack","open"]);
 assert(result.traced.includes("離れてもう一度突進"));
 assert(result.food>54);
}
for(const [type,scenario] of [["cat","normal"],["boar","walk"],["boar","year0"]]){
 assert.equal(traverse(type,[9220,1980],scenario).events.length,0);
}
