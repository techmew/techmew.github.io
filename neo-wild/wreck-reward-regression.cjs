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
 const labels=[];
 canvas.fillText=(text)=>labels.push(String(text));
 run(game.slice(0,end)+`
  window.trial=function(){
   choice="dog";if(!start(false))throw Error("start failed");
   const assert=(test,msg)=>{if(!test)throw Error(msg);};
   const wsite=EXPLORE_SITES.find(s=>s.id==="westWreck"),esite=EXPLORE_SITES.find(s=>s.id==="eastWreck");
   assert(wreckDiscoveryCopy(wsite,false,false,false).benefit.includes("+8%"),"west location should read real +8% benefit");
   assert(wreckDiscoveryCopy(esite,false,false,true).benefit==="Max health +10","east location English perk");
   assert(wreckDiscoveryCopy(wsite,true,false,false).status==="発見済み","legacy discovered/earned flags stay distinct");
   assert(wreckDiscoveryCopy(esite,true,true,true).status==="Perk earned","English earned flag");
   projectGroundLabel=()=>({x:vw/2,y:vh/2});
   elapsed=100;weather="CLEAR";P.x=wsite.x-200;P.y=wsite.y;
   const startHp=P.maxHp;
   window.renderedLabels().length=0;
   drawWreckDiscovery();
   let out=window.renderedLabels();
   assert(out.some(s=>s.includes("未発見"))&&out.some(s=>s.includes("+8%")),"local scene should show reward before approach");
   assert(!earnedDiscoveries.includes("westWreck")&&P.maxHp===startHp,"preview must not claim any perk");
   weather="THUNDER";out.length=0;drawWreckDiscovery();
   assert(out.length===0,"storm guidance takes precedence");
   weather="CLEAR";P.x=wsite.x-60;
   update(1/30);
   assert(earnedDiscoveries.includes("westWreck")&&discoveredSites.includes("westWreck"),"normal underwater approach still earns the reward");
   const saved=getAutoSnapshot();
   assert(saved&&restoreSnapshot(saved),"restores ordinary save flow");
   weather="CLEAR";out.length=0;drawWreckDiscovery();
   assert(out.some(s=>s.includes("報酬獲得済み"))&&out.some(s=>s.includes("+8%")),"earned state follows save after restore");
   window.WildI18n={locale:"en"};
   P.x=esite.x-180;P.y=esite.y;out.length=0;drawWreckDiscovery();
   assert(out.some(s=>s.includes("East cargo wreck"))&&out.includes("Max health +10"),"English scene uses existing east discovery benefit");
   P.flying=true;out.length=0;drawWreckDiscovery();
   assert(!out.length,"flying cannot present the swimmer prompt");
  };
 `+game.slice(end),"game.js");
 world.renderedLabels=()=>labels;
 world.trial(type);
}
traverse("dog");
assert(read("index.html").includes("wreck-perks1"));
console.log("Wreck benefit preview: JP/EN, actual discovery and legacy distinction, authoritatively earned after save restore; storm and flying suppression.");
