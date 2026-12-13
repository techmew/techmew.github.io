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
  const events=[],tick=service.tick;
  service.tick=(p,t,o)=>tick(p,t,{...o,signal:(kind,q)=>events.push(kind)});
  const x=13196,other=service.bypasses(P,caveRockfallOptions())[0][3];
  const origin=Math.ceil(elapsed/7.2)*7.2;
  const trials=[];
  for(const [type,q,phase] of [["settled",{x,y:center(x)},5.5],["rubble",{x,y:center(x)},2.2],["side",other,2.2]]){
   elapsed=origin+phase;P.x=q.x;P.y=q.y;P.vx=P.vy=0;P.sp=70;P.hp=P.maxHp;P.jumpHeight=0;P.dashTime=0;
   const o=caveRockfallOptions();
   const pace=service.pace(P,elapsed,o), beforeX=P.x,beforeY=P.y;
   assertInside();
   joy.x=VIEW.a;joy.y=VIEW.b;
   const n=Math.hypot(joy.x,joy.y);joy.x*=.55/n;joy.y*=.55/n;
   for(let j=0;j<10;j++)update(1/30);
   joy.x=joy.y=0;
   trials.push({type,pace,d:Math.hypot(P.x-beforeX,P.y-beforeY),stamina:P.sp});
  }
  function assertInside(){if(!service.near(P))throw Error("invalid cave fixture");}
  P.x=x;P.y=center(x);elapsed=origin+2.25;
  const paint=[];
  service.draw(new Proxy({fillRect:(...v)=>paint.push(v)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...caveRockfallOptions(),width:900,height:460,project:(x,y,z)=>({x:450+(x-P.x)*.8,y:230+(y-P.y)*.8-(z||0)*.4})});
  return {type,year,trials,crunch:events.filter(x=>x==="rubbleStep").length,paint:paint.length,save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,year,weatherKind,route);
}
const types=process.argv[2]?[process.argv[2]]:["cat","dog","deer"];
for(const type of types)for(const year of [1,32,74]){
 const r=traverse(type,1,year,"CLEAR");
 const [settled,loose,side]=r.trials;
 try{
 assert.equal(settled.pace,1);assert.equal(side.pace,1);
 assert.equal(loose.pace,type==="deer"?.85:.68);
 assert.ok(loose.d<settled.d*.92&&loose.d>settled.d*.43,{settled,loose});
 assert.ok(side.d>settled.d*.78);
 assert.ok(r.crunch===1&&r.paint>=12&&r.save);
 }catch(e){console.error(JSON.stringify(r));throw e;}
 console.log("pass",JSON.stringify(r));
}
