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
 for(const file of ["snow-gap.js","forest-roost.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`

 window.trial=function(type,scenario,year){
  choice=type;if(!start(false))throw Error("start failed");
  elapsed=year*120+43;day=year+1;weather=debugWeatherOverride="CLEAR";weatherTimer=200;
  const dir=scenario==="reverse"?-1:1;
  P.x=9290;P.y=MOUNTAIN.center(P.x);P.groundZ=0;mobs.length=0;
  const api=window.WildForestRoost,base=forestRoostOptions(),s=api.survey(P,base);
  if(!s)return {survey:false,r:P.r};
  const north=s[0],south=s[1],heard=[],draws=[],mapped=[];
  const o={...base,wing:q=>{heard.push(q);base.wing(q);}};
  let t=elapsed;
  const tick=(dt=.3)=>{t+=dt;api.tick(P,t,o)};
  const starts=north.path[dir>0?0:3];P.x=starts.x;P.y=starts.y;
  const prey={x:north.roost.x,y:north.roost.y,r:9,type:"rabbit",hp:10};
  const predator={x:north.roost.x,y:north.roost.y,r:16,type:"wildFox",hp:50};
  mobs.push(prey);tick();const harmless=heard.length===0;
  mobs.push(predator);tick();
  const first=heard.length===1&&heard[0].y===north.roost.y;
  const ctx=new Proxy({fillRect:(...q)=>draws.push(q),lineTo:(...q)=>draws.push(q)}, {get:(x,k)=>x[k]??(()=>{})});
  api.draw(ctx,P,t+.55,{...o,project:(x,y,z)=>({x:425+(x-P.x),y:200+(y-P.y)-z}),width:850,height:400});
  api.map({fillRect:(...q)=>mapped.push(q)},x=>x,y=>y,P,t,o);
  tick(12);const noRepeat=heard.length===1;
  predator.x+=150;tick();predator.x=south.roost.x;predator.y=south.roost.y;tick();
  const both=heard.length===2&&heard[1].y===south.roost.y;
  const cleared=s.map(v=>{
   const list=dir>0?v.path:[...v.path].reverse();P.x=list[0].x;P.y=list[0].y;P.vx=P.vy=0;
   return list.slice(1).every(q=>{
    for(let i=0;i<140&&Math.hypot(q.x-P.x,q.y-P.y)>3;i++){
     const dx=q.x-P.x,dy=q.y-P.y,d=Math.max(.1,Math.hypot(dx,dy));const step=Math.min(3.2,d);
     move(P,step*dx/d,step*dy/d);
    }
    return Math.hypot(q.x-P.x,q.y-P.y)<8&&!collides(P.x,P.y,P.r,P);
   });
  });
  return {survey:true,harmless,first,noRepeat,both,cleared,draws:draws.length,mapped:mapped.length,save:saveAuto()===true&&!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year);
}
let total=0;
for(const type of ["cat","dog","deer"])for(const y of [1,12,99])for(const dir of ["normal","reverse"]){
 const z=traverse(type,dir,y);
 assert(z.survey&&z.harmless&&z.first&&z.noRepeat&&z.both&&z.cleared.every(Boolean)&&z.draws>=8&&z.mapped===2&&z.save,JSON.stringify({type,y,dir,z}));total++;
}
console.log(total,"runs: real forest terrain, separate paths, true predator warnings, flock cue and reload-safe saves");
