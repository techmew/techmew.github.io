// Exercise the real movement, flight, roof collisions and update in the generated city.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function traverse(type,direction,storm=false,offBand=false){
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
 for(const file of ["roofwind.js","mountain.js","east-expedition.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`
  window.trial=function(type,direction,storm=false,offBand=false){
   choice=type;if(!start(false))throw Error("start failed");
   elapsed=147.4;weatherTimer=100;weather=debugWeatherOverride=storm?"THUNDER":"CLEAR";
   const points=[7,8].map(seed=>{const b=buildings.find(q=>q.seed===seed);
    return {x:b.x+b.w*.5,y:b.y+b.h*.5,z:b.roofZ};});
   const from=points[direction],to=points[1-direction];
   P.x=from.x;P.y=from.y;P.groundZ=P.jumpHeight=from.z;P.sp=38;
   if(!storm&&(type==="crow"||type==="pigeon")){
    P.vx=0;P.vy=0;P.flying=true;P.flightAltitude=110;P.groundZ=0;P.jumpHeight=110;P.flightLanding=true;
   }
   const oldDraw=window.WildRoofWind.markers,oldTick=window.WildRoofWind.tick,oldLift=window.WildRoofWind.lift;
   const notices=[];let lifted=0,minimum=100;
   const traced=[];
   window.WildRoofWind.tick=(p,t,opt)=>oldTick(p,t,{...opt,notice:(text,k)=>notices.push([k,text])});
   window.WildRoofWind.lift=(p,d)=>{const liftedNow=oldLift(p,d);if(liftedNow)lifted++;return liftedNow;};
   function render(ctx={}){return oldDraw(new Proxy(ctx,{get:(o,k)=>o[k]??(()=>{})}),P,elapsed,{project:(x,y,z)=>({x:280+(x-P.x)*.45,y:210+(y-P.y)*.45-z*.6}),width:560,height:420,...roofWindOptions()});}
   function step(n=1){for(let i=0;i<n;i++){update(1/30);minimum=Math.min(minimum,P.sp);}}
   function steer(tx,ty){
    const dx=tx-P.x,dy=ty-P.y;
    const sx=VIEW.a*dx+VIEW.c*dy,sy=VIEW.b*dx+VIEW.d*dy,len=Math.hypot(sx,sy),strength=Math.min(1,Math.hypot(dx,dy)/36);
    joy.x=len?sx/len*strength:0;joy.y=len?sy/len*strength:0;
   }
   let landedFirst=false;
   for(let i=0;i<90;i++){if(P.flying)steer(from.x,from.y);step();if(!P.flying){landedFirst=true;break;}}
   if(!landedFirst)throw Error("normal rooftop landing failed");
   joy.x=0;joy.y=0;P.sp=38;step(2);render({fillText:str=>traced.push(str)});
   if(storm||type==="cat")return {notices,lifted,traced};
   if(!jump())throw Error("launch failed");
   step(2);render({fillText:str=>traced.push(str)});
   const approach={x:to.x,y:to.y};
   let i=0;
   if(offBand){approach.x=(from.x+to.x)*.5;approach.y=(from.y+to.y)*.5+300;}
   while(Math.hypot(approach.x-P.x,approach.y-P.y)>42&&i++<220&&P.flying){
    steer(approach.x,approach.y);step();
   }
   if(offBand){
    i=0;while(Math.hypot(to.x-P.x,to.y-P.y)>42&&i++<220&&P.flying){steer(to.x,to.y);step();}
   }
   joy.x=0;joy.y=0;step(6);const airborne=P.flying;
   if(airborne)jump();
   step(65);const landed=Math.hypot(P.x-to.x,P.y-to.y)<84&&!P.flying;
   const saved=getAutoSnapshot(); // Existing save contract, no timed route or actor mutations serialized.
   if(!saved||"roofwind" in saved||"roofWind" in saved)throw Error("Unexpected save change");
   step(90); // Completing the route cannot immediately re-arm it.
   return {notices,traced,lifted,minimum,airborne,landed,hp:P.hp,sp:P.sp};
  };
 `+game.slice(end),"game.js");
 return world.trial(...arguments);
}
for(const type of ["crow","pigeon"])for(const way of [0,1]){
 const result=traverse(type,way);
 console.log(type,way,result);
 assert(result.airborne&&result.landed&&result.lifted>40&&result.hp>0);
 assert.deepEqual(Array.from(result.notices,n=>n[0]),["ready","done"]);
 assert(result.traced.includes("屋上渡り"));
}
for(const [type,storm] of [["cat",false],["pigeon",true]]){
 const result=traverse(type,0,storm);
 assert.equal(result.notices.length,0);assert.equal(result.lifted,0);assert.equal(result.traced.length,0);
}
const stray=traverse("pigeon",0,false,true);
assert(!stray.notices.some(n=>n[0]==="done"));
console.log("PASS live generated town bidirectional rooftop flight, landing, markers, storm/non-bird exclusion, no off-corridor reward");
