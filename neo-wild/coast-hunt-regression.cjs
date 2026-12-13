// Exercise real start, movement, update and restore with in-memory DOM and clock.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type){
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
 for(const file of ["combat-levels.js","coast.js","tideline.js","marine.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
  window.trial=function(type){
   choice=type;if(!start(false))throw Error("start failed");

   const C=window.WildCoast,A=window.WildMarine,shore=C.shore(850);
   const startY=shore-18;
   P.x=850;P.y=startY;P.hp=P.maxHp=500;
   elapsed=10;
   const horizontal=(dx,dy)=>{const sx=VIEW.a*dx+VIEW.c*dy,sy=VIEW.b*dx+VIEW.d*dy,n=Math.hypot(sx,sy);joy.x=sx/n;joy.y=sy/n;};
   const speedIn=(y)=>{
    P.y=y;P.x=380;P.vx=P.vy=0;horizontal(1,0);
    for(let i=0;i<18;i++)update(1/30);
    const v=Math.hypot(P.vx,P.vy);joy.x=0;joy.y=0;return v;
   };
   const landSpeed=speedIn(C.shore(380)-85);
   const swimSpeed=speedIn(C.shore(380)+220);
   if(!(swimSpeed>35&&swimSpeed<landSpeed*.73))throw Error("swimming did not slow this animal: "+[type,landSpeed,swimSpeed]);
   if(!P.coastPaddling||jump()||dash())throw Error("swimming locomotion was not active");
   P.x=850;P.y=shore-18;P.vx=P.vy=0;P.hp=P.maxHp=500;
   elapsed=121;
   move(P,0,130);
   const depth=waterDepth(P.x,P.y),wadeY=P.y;
   if(depth<=C.WADE_LIMIT)throw Error("player cannot go past old wading boundary: "+depth);
   if(collides(P.x,P.y,P.r,P))throw Error("swimming is not valid in full collision");
   move(P,0,1600);
   if(P.y<C.END-P.r-24||P.y>C.END-P.r-12+.1)throw Error("did not reach the far edge of the open sea: "+P.y);
   move(P,0,wadeY-P.y);
   if(Math.abs(P.y-wadeY)>1)throw Error("cannot swim back inside");
   P.y=shore+700;if(!C.canPaddle(P.x,P.y))throw Error("old nearshore line still blocks sea");
   if(!saveAuto())throw Error("could not save offshore");
   const deepSave=getAutoSnapshot();if(!restoreSnapshot(deepSave)||P.y<shore+680)throw Error("offshore continue moved player to shore");
   P.y=wadeY;
   if(!saveAuto())throw Error("could not save wading state");const snapshot=getAutoSnapshot();
   const restored=restoreSnapshot(snapshot);if(!restored||Math.abs(P.y-wadeY)>1)throw Error("wade restore moved the player: "+[restored,P.y,wadeY,snapshot?.player?.y]);
   const hp=P.hp;
   let chased=false,sharkHit=false;
   for(let frame=0;frame<280;frame++){
    update(1/30);
    chased||=A.state().some(a=>a.kind==="shark"&&a.id===0&&a.y<shore+220);
    sharkHit||=A.state().some(a=>a.kind==="shark"&&a.bit);
    if(sharkHit)break;
   }
   if(!chased||!sharkHit||P.hp>hp-21)throw Error("shark did not chase and bite a real wading player");
   for(let i=0;i<40;i++)move(P,0,-5);
   if(P.y>=shore)throw Error("player could not leave the shallows");
   if(playerPaddling(P))throw Error("swim pose persisted onto shore");
   if(!collides(7500,1700,P.r,P)&&waterDepth(7500,1700)>.05)throw Error("land animals should not gain swimming in inland channels");

   const tide=window.WildTideLine,site=tide.point(tide.sites.find(s=>s.id==="outer-west"));
   elapsed=180;window.WildCoast.setYear(elapsed/120);tide.restore(null,elapsed);
   P.x=site.x;P.y=site.y;P.hunger=47;P.sp=41;P.maxSp=100;P.eatCD=0;
   if(!nearTideFood()||!playerPaddling(P))throw Error("swimmer could not reach an available shell bed");
   const bx=P.x,by=P.y;
   contextAction(false);
   if(P.hunger!==71||P.sp!==55||nearTideFood())throw Error("action did not harvest once");
   const tideSaved=getAutoSnapshot();
   if(!tideSaved?.tideClaims?.["outer-west"]||!restoreSnapshot(tideSaved))throw Error("tidal claim not saved");
   if(P.x!==bx||P.y!==by||nearTideFood())throw Error("reloading refreshed today's claim or moved the swimmer");
   elapsed=336;
   if(!nearTideFood())throw Error("resource should replenish next low tide");
   const crab=A.state().find(a=>a.kind==="crab"&&a.homeX===1750);
   P.x=crab.x-45;P.y=crab.y;P.dir=0;P.jumpHeight=0;P.groundZ=0;
   A.reset(P);
   const beforeCrab=A.state().find(a=>a.kind==="crab"&&a.homeX===1750).hp;
   P.pendingStrike=true;P.rushActiveStep=3;resolveAttack();
   const afterCrab=A.state().find(a=>a.kind==="crab"&&a.homeX===1750).hp;
   if(!(afterCrab<beforeCrab))throw Error("ordinary attack did not damage a real coastal crab");
   P.damage=800;A.reset(P);
   P.pendingStrike=true;P.rushActiveStep=3;resolveAttack();
   const claws=carcasses.filter(c=>c.seaCatch==="crab");
   if(claws.length!==1||claws[0].amount!==12)throw Error("defeated crab did not leave exactly one edible catch");
   P.pendingStrike=true;resolveAttack();
   if(carcasses.filter(c=>c.seaCatch==="crab").length!==1)throw Error("dead crab produced food twice");

   elapsed=400;A.reset(P);
   const school=A.schoolState().find(a=>a.homeX===2260);
   P.x=school.x-18;P.y=school.y;P.dir=0;P.hunger=40;P.eatCD=0;
   P.pendingStrike=true;P.rushActiveStep=3;resolveAttack();
   const fish=carcasses.find(c=>c.seaCatch==="fish");
   if(!fish||fish.amount!==7||!nearbyFood())throw Error("fish unavailable to the normal Action button");
   if(!saveAuto()||!restoreSnapshot(getAutoSnapshot())||!carcasses.some(c=>c.seaCatch==="fish"))throw Error("floating food lost on continue");
   contextAction(false);
   if(P.hunger<=40||carcasses.some(c=>c.seaCatch==="fish"))throw Error("Action did not consume the fish exactly once");
   if(!restoreSnapshot(getAutoSnapshot())||carcasses.some(c=>c.seaCatch==="fish"))throw Error("consumed fish returned on continue");
   const w=EXPLORE_SITES.find(s=>s.id==="westWreck"),e=EXPLORE_SITES.find(s=>s.id==="eastWreck");
   for(const ship of [w,e]){
    if(!C.canPaddle(ship.x,ship.y))throw Error("wreck is ashore or outside map");
   }
   const oldSpeed=P.speed,slow=speedIn(C.shore(380)+205);
   P.x=w.x;P.y=w.y;P.jumpHeight=0;P.groundZ=0;P.vx=P.vy=0;
   update(1/30);
   if(!earnedDiscoveries.includes(w.id)||!discoveredSites.includes(w.id))throw Error("swimming to west wreck did not unlock it");
   P.speed=oldSpeed;
   const fast=speedIn(C.shore(380)+205);
   if(fast/slow<1.065||fast/slow>1.095)throw Error("west perk not applied to swimming: "+[slow,fast]);
   P.x=e.x;P.y=e.y;P.vx=P.vy=0;
   const oldHp=P.maxHp;
   update(1/30);
   if(!earnedDiscoveries.includes(e.id)||P.maxHp!==oldHp+10)throw Error("east wreck did not grant max HP");
   for(let i=0;i<6;i++)update(1/30);
   if(P.maxHp!==oldHp+10)throw Error("wreck granted reward more than once");
   if(!restoreSnapshot(getAutoSnapshot())||P.maxHp!==oldHp+10||!earnedDiscoveries.includes(w.id)||!earnedDiscoveries.includes(e.id))
    throw Error("wreck discovery lost or reapplied on continue");
   return {depth,shore};
  };
 `+game.slice(end),"game.js");
 return {result:world.trial(type),world};
}
traverse("dog");
const {world}=traverse("cat"),C=world.WildCoast,A=world.WildMarine;
assert(!C.canWade(850,C.shore(850)+110));
assert(!C.canWade(850,C.shore(850)+60,.5),"coastal shallows cannot bypass flood water");
assert(!C.canWade(6400,6600),"pier is dry");
assert(C.canPaddle(850,C.shore(850)+300),"ocean accessible to paddling land animals");
assert(C.canPaddle(850,C.shore(850)+C.NEARSHORE_BAND+5),"old nearshore border is not a wall");
assert(!C.canPaddle(850,C.END+1),"cannot leave map");
assert(!C.canPaddle(7500,1700),"land paddling does not open rivers");
assert(!C.canPaddle(850,C.shore(850)+60,.5),"paddling does not override inland-type flood water");
assert(C.paddleSpeed("dog")>C.paddleSpeed("cat"));
const strokes=(type,t)=>{const frames=[];C.stroke({type,r:16,vx:100},t,(...p)=>frames.push(p));return frames;};
assert.equal(strokes("dog",.32).length,4);
assert.notDeepEqual(strokes("dog",.32),strokes("cat",.32));
assert.notDeepEqual(strokes("cat",.32),strokes("cat",.52));
function test(kind,x,offset,escape){
 const player={x,y:C.shore(x)+offset,hp:100,r:16};
 let warnings=0,hits=0,dmg=0,eruption=0;let elapsed=125;
 A.reset(player);
 for(let i=0;i<113;i++){
  if(kind==="worm"&&warnings===0)player.x=x+((i%2)*6);
  A.tick(.03,{P:player,elapsed:elapsed+=.03,onWarn(a){if(a.kind!==kind)return;warnings++;if(escape)player.x+=125;},onHit(a,d,k){if(k===kind){hits++;dmg=d;}}});
  const a=A.state().find(a=>a.kind===kind&&a.homeX===x);
  assert(a,kind+" must spawn");
  if(a.splash>0)A.geometry(a,(...args)=>{assert(args.slice(0,6).every(Number.isFinite));eruption=Math.max(eruption,args[2]);},(u,v,w)=>assert([u,v,w].flat().every(Number.isFinite)));
 }
 assert.equal(warnings,1,kind+" warning");
 assert.equal(hits,escape?0:1,kind+" hit");
 if(kind==="worm")assert(eruption>180,"giant, visibly tall worm");
 return dmg;
}
assert.equal(test("worm",850,-55,false),36);
test("worm",850,-55,true);
assert.equal(test("crab",1750,-22,false),18);
assert.equal(test("eel",2840,85,false),24);
test("eel",2840,85,true);
function footfall(pattern){
 const x=850,player={x,y:C.shore(x)-50,hp:100,r:16};
 A.reset(player);
 let warnings=0,maxMound=0;
 for(let i=0;i<155;i++){
  player.x=pattern(i,x);
  A.tick(.03,{P:player,elapsed:125+i*.03,onWarn:a=>{if(a.kind==="worm")warnings++;}});
  const a=A.state().find(a=>a.kind==="worm"&&a.homeX===x);
  if(a.tell===0&&a.signal>0)maxMound=Math.max(maxMound,a.x-x);
 }
 return {warnings,maxMound};
}
assert.equal(footfall((i,x)=>x).warnings,0,"standing still lets the worm lose you");
assert.equal(footfall((i,x)=>x+78+(i%2)*1.7).warnings,0,"slow footsteps don't provoke an ambush");
assert.equal(footfall((i,x)=>x+(i===0?160:0)).warnings,0,"teleport is not interpreted as a footfall");
assert.equal(footfall((i,x)=>x+78+(i<8?(i%2)*6:0)).warnings,0,"stopping before lock-on cancels detection");
const sprint=footfall((i,x)=>x+78+(i%2)*6);
assert(sprint.warnings>0&&sprint.maxMound>28,"burrowing worm approaches footsteps before the alert");
const shader=read("webgl3d.js"),html=read("index.html");
assert(shader.includes("WildMarine.geometry")&&html.includes("wr19-ocean-combat1"));
console.log("PASS cat/dog speed and movement via real game loop in mock DOM; swimming limit/restore/return; marine attacks and escape");
