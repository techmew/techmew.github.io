// Exercise real movement, daylight, terrain and predator perception around the herd.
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
  function steps(n){for(let i=0;i<n;i++){mobs.length=0;update(1/60);}}
  function walk(x,y,limit=180){
   for(let i=0;i<limit&&Math.hypot(P.x-x,P.y-y)>4;i++){
    const dx=x-P.x,dy=y-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const n=Math.hypot(joy.x,joy.y)||1;joy.x*=.50/n;joy.y*=.50/n;steps(1);
   }
   joy.x=joy.y=0;steps(1);return Math.hypot(P.x-x,P.y-y);
  }
  const phase=api.state(P,elapsed,foothillHerdOptions()), cycleStart=120-12+(phase.cycle+(scenario==="reverse"?1:0))*29;
  const dryAt=cycleStart+4.83, w=api.state(P,dryAt,foothillHerdOptions());
  const candidates=api.dustPatches(w,foothillHerdOptions());
  const patch=candidates.find(q=>[-1,1].some(k=>!collides(q.x+k*27,q.y,P.r,P)));
  if(!patch)throw Error("No accessible dust at real crossing");
  const side=[-1,1].find(k=>!collides(patch.x+k*27,patch.y,P.r,P));
  P.x=patch.x+side*27;P.y=patch.y;P.inv=5;elapsed=dryAt-.27;
  const path=walk(patch.x,patch.y,50),q={x:P.x,y:P.y};
  const options=foothillHerdOptions(),frame=api.state(P,elapsed,options),cover=api.dustPatches(frame,options);
  let actual=null;
  for(let i=0;i<12&&!actual;i++){
   const angle=i*Math.PI/6;
   const a={type:"dog",x:q.x+118*Math.cos(angle),y:q.y+118*Math.sin(angle),r:14,hp:50,maxHp:50,dir:angle+Math.PI};
   if(collides(a.x,a.y,a.r,a)||lineBlocked(a,P)||!sharesPlayerElevation(a))continue;
   actual=a;
  }
  if(!actual)throw Error("No real unobstructed observer near "+[P.x,P.y]);
  P.hidden=false;
  const masked=api.dustCover(P,elapsed,actual,118), current=detectsPlayer(actual,species.dog,118);
  const bossMask=api.dustCover(P,elapsed,{...actual,strongBoss:true},118),
   closeMask=api.dustCover(P,elapsed,actual,48);
  P.dashTime=.25;const dashMask=api.dustCover(P,elapsed,actual,118);P.dashTime=0;
  const drawn=[];const c=new Proxy({ellipse:(...a)=>drawn.push(a)},{get:(o,k)=>o[k]??(()=>{})});
  api.draw(c,P,elapsed,{...options,width:850,height:400,project:(x,y,z)=>({x:425+x-P.x,y:210+y-P.y-z})});
  const cloudDraw=drawn.some(q=>q[2]>=19&&q[3]>=4);
  api.tick(P,elapsed,{...options,wet:true});const wet=detectsPlayer(actual,species.dog,118);
  let wetDraw=0;api.draw(new Proxy({ellipse:(x,y,r)=>{if(r>=19)wetDraw++}},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,{
   ...options,wet:true,width:850,height:400,project:(x,y,z)=>({x:425+x-P.x,y:210+y-P.y-z})
  });
  elapsed=cycleStart+13;steps(1);
  const expired=api.dustCover(P,elapsed,actual,118);
  const after=detectsPlayer(actual,species.dog,118);
  const saved=saveAuto();const save=JSON.stringify(getAutoSnapshot());
  return {path,mask:masked,current,bossMask,closeMask,dashMask,wet,expired,after,cloudDraw,wetDraw,count:cover.length,save:saved&&save.length>30&&!save.includes("dustCover"),dir:Math.sign(w.to.y-w.from.y),year,scenario,type};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year);
}
for(const type of ["cat","dog","deer"])for(const year of [1,12,99])for(const scenario of ["normal","reverse"]){
 const r=traverse(type,scenario,year);
 assert(r.path<10&&r.mask&&!r.current&&!r.bossMask&&!r.closeMask&&!r.dashMask&&r.wet&&!r.expired&&r.after&&r.cloudDraw&&r.wetDraw===0&&r.count<=5&&r.save,JSON.stringify(r));
 console.log(JSON.stringify(r));
}
console.log("18 real foothill runs: hooves create a timed dry dust route; detection returns outside it.");
