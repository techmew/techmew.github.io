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
 for(const file of ["factory-cart.js","snow-yeti.js","yeti-shape.js","snow-ledge.js","meadow-seed.js","meadow-watch.js","east-gate-route.js","forest-rabbit.js","cave-rockfall.js","combat-levels.js","headwater-ford.js","ravine-surge.js","pass-windline.js","forest-listening.js","boar-deadfall.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js","snow-shelter.js"])run(read(file),file);



 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
 window.trial=function(type,scenario,year,weatherKind){
  choice=type;if(!start(false))throw Error("start failed");
  weather=debugWeatherOverride=weatherKind;elapsed=year*120+40.2;weatherTimer=100;mobs.length=0;
  const service=window.WildFactoryCart,{origin,dock,laneY}=service;const events=[],labels=[],map=[];
  function options(o){return {...o,signal:(...args)=>{events.push(args);o.signal(...args);}};}
  const tick=service.tick,act=service.activate;
  service.tick=(p,t,dt,o)=>tick(p,t,dt,options(o));
  service.activate=(p,t,o)=>act(p,t,options(o));
  P.x=origin-43;P.y=laneY;P.hunger=37;P.sp=36;P.vx=P.vy=0;
  service.draw(new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,
    {...factoryCartOptions(),width:800,height:400,project:(x,y,z)=>({x:400+(x-P.x)*.65,y:200+(y-P.y)*.65-(z||0)*.4})});
  service.map({fillRect:(...a)=>map.push(a)},x=>x,y=>y,P,elapsed,factoryCartOptions());
  const buttonStarts=()=>events.filter(e=>e[0]==="take").length;
  contextAction(false);const short=buttonStarts();contextAction(true);
  for(let i=0;i<260&&P.x<dock-19;i++){
   joy.x=VIEW.a;joy.y=VIEW.b;const len=Math.hypot(joy.x,joy.y)||1;joy.x*=.39/len;joy.y*=.39/len;
   mobs.length=0;update(1/30);
  }
  joy.x=joy.y=0;for(let i=0;i<18;i++)update(1/30);
  return {events,labels,map,short,buttonStarts:buttonStarts(),x:P.x,y:P.y,save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year,weatherKind);
}
for(const type of ["cat","fox","deer"])for(const era of [1,9,56,99]){
 const r=traverse(type,"careful",era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 try {
  assert.equal(r.short,0);assert.equal(r.buttonStarts,1);
  assert.deepEqual(kinds,["take","warning","passed","finish"]);
  assert(r.map.length===2&&r.labels.length===1&&r.save);assert.equal(Math.round(r.events.at(-1)[2][0]),22);
 } catch(e){ console.error({type,era,r});throw e; }
}
const ctx={window:{}};vm.runInNewContext(read("factory-cart.js"),ctx);
const mod=ctx.window.WildFactoryCart;
function fixture(kind){
 const p={x:mod.origin-42,y:mod.laneY,hp:65,hunger:20,sp:40,type:"cat"};
 const calls=[];let t=151,save=kind!=="retry";
 const o={clear:()=>true,closed:false,vx:55,signal:(event)=>calls.push(event),save:()=>save};
 const readX=()=>{let x=0;mod.map({fillRect:(v)=>{x=x||v+3}},u=>u,u=>u,p,t,o);return x;};
 function one(dt=.033){
  const x=readX();if(x)p.x=x-39;
  t+=dt;mod.tick(p,t,dt,o);
 }
 assert(mod.activate(p,t,o));
 for(let i=0;i<320&&!calls.includes("finish")&&!calls.includes("saveError");i++){
  if(kind==="jam"){o.dash=calls.includes("warning")&&!calls.includes("jam");o.vx=o.dash?126:55;}
  one();
 }
 if(kind==="retry"){
  assert.equal(calls.at(-1),"saveError");assert.equal(p.hunger,20);assert.equal(p.sp,40);
  save=true;for(let i=0;i<33;i++)one();
 }
 assert.equal(calls.at(-1),"finish");assert.equal(p.hunger,kind==="jam"?31:42);
 p.x=mod.origin-41;assert.equal(mod.activate(p,t+.8,o),false);
}
fixture("jam");fixture("retry");fixture("clean");
console.log("Factory cart: 12 full real-input transports (3 animal species and 4 eras), hold activation, shared map, gentle pass, jam/recover, save retry and cooldown.");
