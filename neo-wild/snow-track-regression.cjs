// Actual game steering and terrain movement across Whitepeak, with no teleport or forced crossing.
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
  choice="cat";if(!start(false))throw Error("start failed");
  elapsed=year*120+41;day=year+1;weather=debugWeatherOverride="SNOW";weatherTimer=200;
  const q=MOUNTAIN.rockGap,sign=scenario==="reverse"?-1:1,r=species[type].r;
  P.x=q.x+115*sign;P.y=q.y;mobs.length=0;
  const m={type,r,hp:50,alert:5,x:q.x-115*sign,y:q.y};
  const path=[];
  for(let i=0;i<240&&Math.hypot(P.x-m.x,P.y-m.y)>10;i++){
   elapsed+=.03;navPlansThisFrame=0;
   const a=steerPursuit(m,P.x,P.y);
   move(m,Math.cos(a)*3.2,Math.sin(a)*3.2);path.push([m.x,m.y]);
  }
  const api=window.WildSnowGap;
  const marks=api.tracks(P,q,elapsed);
  const mid=marks.filter(a=>Math.abs(a.x-q.x)<55);
  const away=api.tracks(P,q,elapsed+9);
  const volumes=[];
  const render=new Proxy({ellipse:(x,y,r1,r2)=>volumes.push([r1,r2])},{get:(o,k)=>o[k]??(()=>{})});
  api.draw(render,P,{...snowGapOptions(),now:elapsed+9,width:1000,height:700,project:(x,y)=>({x:500+(x-P.x)*.4,y:350+(y-P.y)*.4})});
  return {r,marks,mid,away,volumes,sign,arrived:Math.hypot(P.x-m.x,P.y-m.y)<10,widest:Math.max(...path.map(a=>Math.abs(a[1]-q.y))),
   crossed:path.some(a=>Math.abs(a[0]-q.x)<4),stayedClear:path.every(a=>!collides(a[0],a[1],m.r,m))};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year);
}
const results=[];
for(const type of ["strayCat","wildFox","dog","oneEyedWolf"])for(const year of [1,12,99])for(const dir of ["normal","reverse"]){
 const r=traverse(type,dir,year);results.push({type,year,dir,...r});
 assert(r.arrived&&r.crossed&&r.stayedClear,JSON.stringify(results.at(-1)));
 assert(r.marks.length>2&&r.marks.length<=30,JSON.stringify({type,dir,year,count:r.marks.length}));
 assert(r.mid.length>0&&r.mid.some(v=>r.sign*v.dx>.6));
 assert(r.r*2<38?r.mid.every(v=>Math.abs(v.y-3701)<25&&!v.broad):r.mid.some(v=>Math.abs(v.y-3701)>90&&v.broad));
 assert.equal(r.away.length,0);assert(!r.volumes.some(([x,y])=>x===3.1&&y===2.1));
 assert(r.r*2<38?r.widest<9:r.widest>100,JSON.stringify(results.at(-1)));
}
console.log("24 real steerPursuit + move trials: small predators squeeze through, large predators circle a safe rock edge.");

console.log("Active predators leave direction- and species-sized marks on their actual routes; evidence expires.");
