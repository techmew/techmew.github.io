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
 for(const file of ["snow-gap.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,scenario,year){
  choice=type;if(!start(false))throw Error("start failed");

  elapsed=year*120+41; day=year+1; weather=debugWeatherOverride="SNOW"; weatherTimer=200;
  const api=window.WildSnowGap,q=window.WildMountain.rockGap;
  const dir=scenario==="reverse"?-1:1,map=[],labels=[],events=[];
  function spot(dx,dy){P.x=q.x+dx*dir;P.y=q.y+dy;P.hp=P.maxHp;P.groundZ=0;P.vx=P.vy=0;}
  spot(-108,0);mobs.length=0;
  const small=api.small(P,q);
  const widths=[16,18,23,26,32].map(r=>!collides(q.x,q.y,r));
  const opts=snowGapOptions();
  const check=new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})});
  for(const en of [false,true])api.draw(check,P,{...opts,en,width:850,height:400,project:(x,y,z)=>({x:425+(x-P.x)/2,y:200+(y-P.y)/2-z})});
  api.map({fillRect:(...x)=>map.push(x)},x=>x,y=>y,P,opts);
  function go(dx,dy){
   const x=q.x+dx*dir,y=q.y+dy;
   for(let i=0;i<100&&Math.hypot(x-P.x,y-P.y)>3;i++){
    move(P,Math.sign(x-P.x)*Math.min(4,Math.abs(x-P.x)),Math.sign(y-P.y)*Math.min(4,Math.abs(y-P.y)));
    elapsed+=.08;
    api.tick(P,elapsed,{...opts,feedback:(a,b)=>events.push([a.x,b.x])});
   }
   return Math.hypot(P.x-x,P.y-y);
  }
  const direct=go(108,0);
  spot(-110,0);
  const routes=[];
  for(const sign of [1,-1]){
   spot(-110,0);
   const misses=[go(-100,sign*140),go(100,sign*140),go(110,0)];
   routes.push(misses);
  }
  // A large animal loaded in the crack from an old save must be freed on input.
  if(!small){spot(0,0);move(P,2,0);}
  const unstuck=!collides(P.x,P.y,P.r,P);
  return {small,widths,labels,map,events,direct,routes,save:saveAuto()===true&&!!getAutoSnapshot(),unstuck};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year);
}
for(const type of ["cat","dog","wolf","deer"])for(const year of [1,12,99])for(const dir of ["normal","reverse"]){
 const r=traverse(type,dir,year);
 assert.deepEqual([...r.widths],[true,true,false,false,false],JSON.stringify(r));
 assert(r.routes.some(line=>line.every(x=>x<10)),JSON.stringify(r));
 assert(r.save&&r.unstuck&&r.map.length===3&&r.labels.length===2,JSON.stringify(r));
 if(r.small)assert(r.direct<7&&r.events.length===1,JSON.stringify(r));
 else assert(r.direct>80&&!r.events.length,JSON.stringify(r));
}
console.log("24 game movement runs: real width collision, both sides, species detours, old-save recovery and map labels.");
