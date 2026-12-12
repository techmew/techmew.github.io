const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,scenario,year=1,weatherKind="SNOW"){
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
 for(const file of ["snow-yeti.js","yeti-shape.js","snow-ledge.js","meadow-seed.js","meadow-watch.js","east-gate-route.js","forest-rabbit.js","cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js","snow-shelter.js"])run(read(file),file);


 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,scenario,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+40.2;weatherTimer=100;mobs.length=0;
  const S=window.WildSnowYeti, home=S.home, events=[],damage=[];
  const base=S.tick;
  S.tick=(p,t,dt,o)=>base(p,t,dt,{...o,signal:(kind,q)=>{events.push(kind);o.signal(kind,q);},hit:a=>{const hp=p.hp;o.hit(a);damage.push(hp-p.hp);}});
  P.x=home.x-198;P.y=home.y;P.hunger=80;P.hp=P.maxHp;P.sp=75;P.vx=P.vy=0;
  function step(n=1){for(let i=0;i<n;i++){mobs.length=0;update(1/30);}}
  step(6);const exists=!!S.get(P),firstMarks=S.prints(P).length;
  const actor=S.get(P);
  if(!actor)return {events,exists,firstMarks,clear:snowYetiOptions().clear(home,39)};
  const trail=[];
  for(let i=0;i<190&&!events.includes("windup");i++){step();if(i%25===0)trail.push([actor.x,actor.y,actor.phase]);}
  const hp=P.hp;
  if(scenario==="escape"){P.x=actor.x-165;P.y=actor.y+15;}else{P.x=actor.x-54;P.y=actor.y;P.inv=0;P.jumpHeight=0;P.flying=false;}
  step(33);
  const hit=damage.reduce((a,b)=>a+b,0);
  P.x=actor.x-390;P.y=actor.y;step(45);
  return {events,exists,firstMarks,trail,hit,mode,cleared:!S.get(P)||S.get(P).phase==="retreat",charge:snowYetiOptions().clear(home,39),save:saveAuto()===true&&!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year,weatherKind);
}
for(const [type,scenario,year] of [["cat","hit",7],["fox","escape",25],["deer","hit",70]]){
 const r=traverse(type,scenario,year,"SNOW");
 try {
  assert(r.exists&&r.firstMarks>=3&&r.events.includes("warning")&&r.events.includes("windup")&&r.events.includes("stomp"),JSON.stringify(r));
  assert(r.events.includes("foot")&&r.trail.length>0&&r.cleared&&r.save,JSON.stringify(r));
  assert(scenario==="hit"?r.hit>0&&r.hit<30:r.hit===0,JSON.stringify(r));
 }catch(e){console.error({type,scenario,year,r});throw e;}
}
assert.equal(traverse("cat","absent",0,"SNOW").exists,false);
assert.equal(traverse("carp","absent",8,"SNOW").exists,false);
const c={window:{}};vm.runInNewContext(read("yeti-shape.js"),c);
const shape=c.window.WildYetiShape;
function model(m,lod) {
 const tris=[];
 shape.body(m,(a,b,c,col)=>tris.push([a,b,c,col]),lod);
 const all=tris.flatMap(t=>t.slice(0,3));
 assert(all.every(p=>p.every(Number.isFinite)));
 assert(Math.max(...all.map(p=>p[2]))>200);assert(Math.min(...all.map(p=>p[2]))<9);
 assert(new Set(tris.map(t=>t[3])).size>=12);
 assert(tris.length>=950&&tris.length<12000);
 return tris;
}
const idle={x:12700,y:3790,dir:.2,age:1,pace:0,stride:0,stance:0,phase:"patrol"};
const neutral=model(idle,1), detail=model({...idle,phase:"windup",stance:.95,pace:.7,stride:1.7},1);
assert.notEqual(JSON.stringify(neutral),JSON.stringify(detail));
assert(model(idle,0).length<neutral.length*.66);
let painted=0;const canvas=new Proxy({fill:()=>painted++},{get:(o,k)=>o[k]??(()=>{})});
shape.canvas(canvas,idle,{project:(x,y,z)=>({x:380+(x-idle.x)*.74,y:400+(y-idle.y)*.52-z*.7}),width:760,height:480});
assert(painted>900);
console.log("Snow yeti: native movement/game-loop encounters (3 species/eras), footprints, stomp/escape and recovery, safe species/era gates, save, mesh bounds/color and pose, 2D mesh fallback.");
