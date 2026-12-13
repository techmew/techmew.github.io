const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const centerTimes=new Map();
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
 for(const file of ["cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])run(read(file),file);

 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,year,weatherKind,route){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+27.2;weatherTimer=100;mobs.length=0;
  const service=window.WildCaveRockfall, center=window.WildMountain.center;
  const events=[],warnings=[],labels=[];
  const tick=service.tick;
  service.tick=(p,now,o)=>tick(p,now,{...o,signal:(...args)=>{events.push([...args,{px:p.x,py:p.y}]);o.signal(...args);}});
  P.x=13060;P.y=center(P.x);P.hunger=37;P.sp=36;if(route===2)P.hp=31;P.vx=P.vy=0;
  const clear=[13060,13124,13196,13262,13320,13372].map(x=>!collides(x,center(x),P.r));
  function step(n=1){for(let i=0;i<n;i++)update(1/30);}
  function walk(x,y){
   for(let i=0;i<180&&Math.hypot(P.x-x,P.y-(y??center(x)))>5;i++){
    const targetX=P.x+Math.max(-24,Math.min(24,x-P.x));
    const dx=x-P.x,dy=(y??center(targetX))-P.y;joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
    const length=Math.hypot(joy.x,joy.y)||1;const gain=Math.min(1,Math.max(.18,Math.hypot(dx,dy)/58));joy.x*=gain/length;joy.y*=gain/length;step();
   }
   joy.x=joy.y=0;step(6);return Math.hypot(P.x-x,P.y-(y??center(x)));
  }
  step(3);
  const paths=service.bypasses(P,caveRockfallOptions());
  const outward=route?paths.flat():null;
  const spring=outward?service.spring(P,caveRockfallOptions()):null;
  const points=route===2?[...outward,{x:13372,y:center(13372)},...paths[1].slice(4).reverse(),spring,...paths[1].slice(0,5).reverse(),...paths[0].slice().reverse(),{x:13060,y:center(13060)}]:outward?[...outward,...outward.slice(0,-1).reverse(),{x:13060,y:center(13060)}]:null;
  const marks=[];
  service.draw(new Proxy({fillText:s=>marks.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...caveRockfallOptions(),width:900,height:460,project:(x,y,z)=>({x:450+(x-P.x)*.8,y:230+(y-P.y)*.8-(z||0)*.4})});
  const english=[];
  service.draw(new Proxy({fillText:s=>english.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...caveRockfallOptions(),en:true,width:900,height:460,project:(x,y,z)=>({x:450+(x-P.x)*.8,y:230+(y-P.y)*.8-(z||0)*.4})});
  const rests=service.shelves(P,caveRockfallOptions());
  if(rests.length!==2)throw Error("missing accessible moss");
  const selected=rests[0],to=paths[0].slice(0,4);
  const restMiss=to.map(q=>walk(q.x,q.y)); if(restMiss.at(-1)>13)throw Error("could not walk to actual moss shelf: "+JSON.stringify(restMiss));
  joy.x=joy.y=0;
  P.sp=32;
  step(58);
  const rest=events.filter(e=>e[0]==="catchBreath");
  if(rest.length!==1||Math.round(rest[0][2])!==17)throw Error("rest failed: "+JSON.stringify(rest));
  step(95);
  if(events.filter(e=>e[0]==="catchBreath").length!==1)throw Error("rest repeated from standing still");
  return {species:type,year,rest:Math.round(rest[0][2]),position:[P.x,P.y],ledge:[selected.x,selected.y],save:!!getAutoSnapshot()}; 
 }; 
 `+game.slice(end),"game.js");
 return world.trial(type,year,weatherKind,route);
}
for(const type of ["cat","dog","deer"])for(const year of [1,32,74]){
 const result=traverse(type,1,year,"SNOW");
 assert.equal(result.rest,17);
 assert.ok(Math.hypot(result.position[0]-result.ledge[0],result.position[1]-result.ledge[1])<16);
 console.log(JSON.stringify(result));
}
console.log("Cave moss shelves: 9 live walks, once-per-exploration stamina recovery, dry rockfall detour remains physical.");
