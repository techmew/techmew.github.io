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
  const sm=window.WildFactoryCart,{origin,dock,rampDock,laneY,fork,pathY}=sm;const events=[];
  function options(o){return {...o,signal:(...args)=>{events.push(args);o.signal(...args);}};}
  const old=sm.tick,oldActive=sm.activate;
  sm.tick=(p,t,dt,o)=>old(p,t,dt,options(o));sm.activate=(p,t,o)=>oldActive(p,t,options(o));
  P.x=origin-43;P.y=laneY;P.hunger=37;P.sp=22;P.vx=P.vy=0;
  const map=[];
  sm.map({fillRect:(...a)=>map.push(a)},x=>x,y=>y,P,elapsed,factoryCartOptions());
  function step(n=1){for(let i=0;i<n;i++){mobs.length=0;update(1/30);}}
  function aim(dx,dy,power){
   joy.x=VIEW.a*dx+VIEW.c*dy;joy.y=VIEW.b*dx+VIEW.d*dy;
   const l=Math.hypot(joy.x,joy.y)||1;joy.x*=power/l;joy.y*=power/l;
  }
  function walk(x,y){
   for(let i=0;i<115&&Math.hypot(P.x-x,P.y-y)>9;i++){
    const dx=x-P.x,dy=y-P.y;aim(dx,dy,Math.min(.48,Math.max(.15,Math.hypot(dx,dy)/40)));step();
   }
   joy.x=joy.y=0;step(8);
  }
  function cartPos(){
   let q=null;sm.map({fillRect:(x,y)=>{if(!q)q={x:x+3,y:y+2};}},x=>x,y=>y,P,elapsed,factoryCartOptions());return q;
  }
  function push(lane,forward,target){
   const sign=forward?1:-1;
   for(let i=0;i<440&&!events.some(e=>e[0]==="finish");i++){
    const c=cartPos();if(!c)break;
    if(forward&&c.x>=target||!forward&&c.x<=target)break;
    // Follow the visible rail under the feet, not the cart's diagonal offset.
    const dx=sign*18,dy=pathY(P.x+dx,lane)-P.y;aim(dx,dy,.38);step();
   }
   joy.x=joy.y=0;step(22);
  }
  contextAction(false);const short=events.length;contextAction(true);
  let lane="short",afterReverse=null;
  if(scenario!=="short"){
   walk(origin-14,laneY);walk(origin-14,laneY+46);step(25);contextAction(true);lane="ramp";
   walk(origin-22,laneY);
   if(scenario==="switch"){
    push("ramp",true,fork+46);
    const q=cartPos();
    walk(P.x,P.y+47);walk(q.x+47,pathY(q.x+47,"ramp")+39);walk(q.x+46,pathY(q.x+46,"ramp"));
    push("ramp",false,fork-13);
    afterReverse=cartPos();
    walk(fork-4,laneY-28);step(20);contextAction(true);lane="short";
    walk((cartPos()?.x??origin)-39,laneY);
   }
  }
  push(lane,true,lane==="ramp"?rampDock:dock);
  return {events,map,short,x:P.x,y:P.y,afterReverse,cart:cartPos(),save:!!getAutoSnapshot()};
 };
 `+game.slice(end),"game.js");
 return world.trial(type,scenario,year,weatherKind);
}
for(const type of ["cat","fox","deer"])for(const scenario of ["short","ramp","switch"])for(const era of [1,56]){
 const r=traverse(type,scenario,era,"CLEAR"),kinds=Array.from(r.events,e=>e[0]);
 try {
  assert.equal(r.short,0);assert.equal(r.map.length,3);assert(r.save);
  assert(!kinds.includes("jam")&&kinds.includes("take")&&kinds.includes("switch"));
  assert.equal(kinds.at(-1),"finish");
  if(scenario!=="short")assert(kinds.includes("ramp"));
  if(scenario==="switch")assert(r.afterReverse.x<4424&&kinds.includes("short"),JSON.stringify(r));
  assert.equal(r.events.at(-1)[2][2],scenario==="ramp"?"ramp":"short");
 } catch(e){ console.error(JSON.stringify({type,scenario,era,r}));throw e; }
}
const ctx={window:{}};vm.runInNewContext(read("factory-cart.js"),ctx);
const m=ctx.window.WildFactoryCart;
function fixture(kind){
 const p={x:m.origin-42,y:m.laneY,hp:55,hunger:20,sp:30,type:"cat"};
 let t=160,save=kind!=="retry";const ev=[];
 const o={clear:()=>true,closed:false,vx:63,save:()=>save,signal:(e)=>ev.push(e)};
 assert(m.activate(p,t,o));
 function watch(){let v=0;m.map({fillRect:(x,y)=>{v=v||x+3}},x=>x,y=>y,p,t,o);return v;}
 function step(){
  const x=watch();if(x)p.x=x-38;
  o.dash=kind==="jam"&&ev.includes("warning")&&!ev.includes("jam");
  t+=.033;m.tick(p,t,.033,o);
 }
 for(let i=0;i<340&&!ev.includes("saveError")&&!ev.includes("finish");i++)step();
 if(kind==="retry"){assert.equal(ev.at(-1),"saveError");assert.equal(p.hunger,20);save=true;for(let i=0;i<45;i++)step();}
 assert.equal(ev.at(-1),"finish");assert.equal(p.hunger,kind==="jam"?31:42);
}
fixture("jam");fixture("retry");
console.log("Forked cart: 18 actual steering/action journeys (short track, ramp track, reverse + change route); two distinct deliveries, saved rewards, old jam and retry.");

// Two choices are only labelled while the real hold-action gate is open.
function cueTest(blockedRamp=false){
 const q={x:m.origin-42,y:m.laneY,hp:55,type:"cat"},drawn=[],actions=[];
 const o={clear:p=>!blockedRamp||p.y<=m.laneY,closed:false,vx:110,
  save:()=>true,signal:(e)=>actions.push(e),project:(x,y)=>({x:x-4150,y:y-4060}),width:390,height:740};
 const c=new Proxy({fillText:t=>drawn.push(t)},{get:(o,k)=>o[k]??(()=>{})});
 const text=(y,en=false)=>{q.y=y;drawn.length=0;m.draw(c,q,163.65,{...o,en});return [...drawn];};
 assert(m.activate(q,160,o));q.x=m.fork-50;
 const ramp=text(m.laneY+36),short=text(m.laneY-17,true);
 if(blockedRamp){
  assert(!ramp.some(t=>t.includes("坂道を選ぶ")));assert(!short.some(t=>t.includes("choose")));
  q.y=m.laneY+36;assert(m.activate(q,164,o));assert.equal(actions.at(-1),"blocked");return;
 }
 assert(ramp.includes("○長押し：坂道を選ぶ"));assert(short.includes("Hold action: choose shortcut"));
 q.y=m.laneY+36;assert(m.activate(q,164,o));assert.equal(actions.at(-1),"ramp");
 q.flying=true;assert(!text(m.laneY+36).some(t=>t.includes("を選ぶ")));
 q.flying=false;
 for(let i=0;i<90;i++){
  let x=null;m.map({fillRect:(u)=>{if(x===null)x=u+3;}},x=>x,y=>y,q,164+i/30,o);
  if(Number.isFinite(x)){q.x=x-39;q.y=m.pathY(q.x,"ramp");}
  m.tick(q,164+i/30,1/30,o);
  if(x>m.fork+8)break;
 }
 const now=167.2;drawn.length=0;m.draw(c,q,now,o);
 assert(!drawn.some(t=>t.includes("を選ぶ")));assert.equal(m.activate(q,now,o),false);
}
cueTest();cueTest(true);
console.log("Cart fork cues: JA ramp and EN shortcut follow the same hold-action eligibility; single track, air and passed branch never offer a choice.");
