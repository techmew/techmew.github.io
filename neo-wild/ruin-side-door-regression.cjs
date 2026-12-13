// Exercise the opened side-door geometry with the real movement and supply loop.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,reverse,year=1,weatherKind="RAIN",scenario="walk"){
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
 for(const file of ["ruin-side-door.js","ruin-supply.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,reverse,year,weatherKind,scenario){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+25.2;weatherTimer=100;mobs.length=0;
  const service=window.WildRuinSupply,q=service.location(buildings);
  P.x=q.safe.x;P.y=q.safe.y;P.hunger=34;P.sp=24;P.hp=Math.max(1,P.maxHp-32);P.vx=P.vy=0;P.carry=null;
  const events=[],labels=[],gains=[];
  const tick=service.tick,interact=service.interact;
  service.tick=(p,now,o)=>{
   const before=[p.hunger,p.sp];
   tick(p,now,{...o,save:scenario.endsWith("fail")?()=>false:o.save,signal:(...args)=>{events.push(args);o.signal(...args);}});
   if(p.hunger>before[0]&&events.at(-1)?.[0]==="finish")gains.push([p.hunger-before[0],p.sp-before[1]]);
  };
  service.interact=(p,now,o)=>interact(p,now,{...o,signal:(...args)=>{events.push(args);o.signal(...args);}});
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk({x,y},throttle=1,tolerance=11){
   for(let i=0;i<260&&Math.hypot(P.x-x,P.y-y)>tolerance;i++){
     const dx=x-P.x,dy=y-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
     const length=Math.hypot(joy.x,joy.y)||1;const gain=Math.min(throttle,Math.max(.18,Math.hypot(dx,dy)/68));joy.x*=gain/length;joy.y*=gain/length;step();
   }
   joy.x=joy.y=0;step(6);return Math.hypot(P.x-x,P.y-y);
  }
  function probe(){
   service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...ruinSupplyOptions(),width:800,height:400,project:(x,y)=>({x:400+(x-P.x)*.5,y:200+(y-P.y)*.5})});
  }
  if(scenario==="idle"){probe();step(4);return {labels,events};}
  if(scenario==="wild"){
   P.x=q.x;P.y=q.from+28;
   const wild={type:"wolf",hp:25,x:q.x,y:q.from+75,alert:0,search:0};
   const animal={...wild,companion:true},behindWall={...wild,x:q.x+310};
   mobs.push(wild,animal,behindWall);
   ruinSupplyOptions(140).signal("creak",P);
   service.map({fillRect:(x,y)=>labels.push([x,y])},x=>x,y=>y,P,elapsed,ruinSupplyOptions());
   return {wild,animal,behindWall,labels};
  }

  const b=buildings.find(window.WildRuinSideDoor.isShop),api=window.WildRuinSideDoor,s=api.center(b),out={x:s.x+63,y:s.y},inside={x:s.x-68,y:s.y};
  const collision=()=>collides(s.x-6,s.y,P.r,P);
  if(scenario==="outside"){
   P.x=out.x;P.y=out.y;contextAction(true);return {opened:api.opened(b),wall:collision()};
  }
  function row(y,x=q.x){return {x,y};}
  const miss=[walk(q.door),walk(row(q.from-16)),walk(row(q.from-12,q.x-35)),walk(row(q.to+16,q.x-35)),walk(q.crate,1,17)];
  contextAction(true);
  let stashResults=null;
  if(scenario==="stash"){
   const loaded=service.burden(P);
   miss.push(walk(q.stash,1,13));
   contextAction(true);
   const empty=service.burden(P);
   const marks=[],words=[];
   service.map({fillRect:(...v)=>marks.push(v)},x=>x,y=>y,P,elapsed,ruinSupplyOptions());
   for(const en of [false,true])service.draw(new Proxy({fillText:t=>words.push(t)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...ruinSupplyOptions(),width:720,height:450,en,project:(x,y)=>({x:360+(x-P.x)/2,y:225+(y-P.y)/2})});
   miss.push(walk(row(q.from-17,q.stash.x),1,14),walk(q.stash,1,13));
   contextAction(true);
   stashResults={loaded,empty,again:service.burden(P),marks,words};
  }
  miss.push(walk(row(s.y)),walk(inside,1,12));
  const wall=collision(),blocked=lineBlocked(inside,out),sack=service.burden(P);
  if(scenario==="jam"){
   streetProps.push({type:"barrier",x:out.x,y:out.y,r:30});
   contextAction(true);return {miss,jammed:!api.opened(b)&&collision()};
  }
  const real=api.activate;
  api.activate=(p,t,o)=>real(p,t,{...o,signal:(k,v)=>{events.push([k,v]);o.signal(k,v)}});
  contextAction(true);
  const afterWall=collision(),afterSight=lineBlocked(inside,out);
  miss.push(walk(out,1,15));
  if(scenario==="roundtrip"){
   miss.push(walk(inside,1,14));miss.push(walk(out,1,16));
  }
  miss.push(walk(row(q.safe.y,out.x),1,15));
  miss.push(walk(q.safe,1,20));
  const released=service.burden(P);
  const map=[],fields=[];
  P.x=out.x;P.y=out.y;
  api.map({fillRect:(...v)=>map.push(v)},x=>x,y=>y,P,elapsed,ruinSideOptions());
  for(const en of [false,true])api.draw(new Proxy({fillText:t=>fields.push(t)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
   {...ruinSideOptions(),width:720,height:450,en,project:(x,y)=>({x:360+(x-P.x)/2,y:225+(y-P.y)/2})});
  const save=!!getAutoSnapshot();
  api.reset();
  return {stashResults,miss,wall,blocked,sack,afterWall,afterSight,events,released,map,fields,save,wallAfterRestart:collision()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,reverse,year,weatherKind,scenario);
}
let n=0;
for(const year of [1,12,99])for(const type of ["cat","dog","deer"])for(const scenario of ["oneway","roundtrip"]){
 const r=traverse(type,false,year,"CLEAR",scenario);
 assert(r.miss.every(d=>d<26),JSON.stringify({year,type,scenario,r}));
 assert(r.wall&&r.blocked&&!r.afterWall&&!r.afterSight&&r.wallAfterRestart);
 assert(r.sack<1&&r.released===1&&r.save);
 assert.equal(r.events.filter(e=>e[0]==="open").length,1);
 assert.equal(r.events.filter(e=>e[0]==="finish").length,1);
 assert(r.map.length&&r.fields.includes("Side alley open")&&r.fields.includes("脇道が開いた"));
 n++;
}
for(const kind of ["outside","jam"]){
 const r=traverse("cat",false,12,"CLEAR",kind);
 assert(kind==="jam"?r.jammed:r.wall&&!r.opened,JSON.stringify({kind,r}));
}
console.log(n+" real movement runs across 3 species and eras, alternate supply return, double-back, line of sight, bilingual markers and reset; blocked exit and exterior latch checked");

let stashes=0;
for(const year of [1,12,99])for(const type of ["cat","dog","deer"]){
 const r=traverse(type,false,year,"CLEAR","stash"),q=r.stashResults;
 assert(r.miss.every(d=>d<26),JSON.stringify({year,type,r}));
 assert(q.loaded<1&&q.empty===1&&q.again===q.loaded,JSON.stringify({year,type,r}));
 assert(q.marks.length===1&&q.words.includes("Hold: take the bag")&&q.words.includes("長押し：荷物を取り出す"));
 assert(r.events.filter(e=>e[0]==="stash").length===1&&r.events.filter(e=>e[0]==="retrieve").length===1);
 assert(r.events.filter(e=>e[0]==="finish").length===1&&r.released===1&&r.save);
 stashes++;
}
console.log(stashes+" real movement runs: stash → move unburdened → retrieve → take side exit → single saved reward");
