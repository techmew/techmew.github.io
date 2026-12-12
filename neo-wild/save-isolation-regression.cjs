// Real game bootstrap: pantry isolation, field eating and guardian snatch.
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm"), assert=require("node:assert/strict");
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8");
function sandbox(store=new Map()){
 let writeBlock=null;
 const noop=()=>{}, nodes=new Map();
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
 const world={console:{...console,warn:noop},document,innerWidth:850,innerHeight:400,performance:{now:()=>0},
  addEventListener:noop,requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,
  navigator:{},location:{search:""},URLSearchParams,
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(k===writeBlock){const e=new Error("full");e.name="QuotaExceededError";throw e;}store.set(k,String(v));},removeItem:k=>store.delete(k)}};
 world.window=world;vm.createContext(world);
 function run(code,file){return vm.runInContext(code,world,{filename:file});}
 run("let seed=42;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);","seed");
 for(const file of ["boar-deadfall.js","mountain.js","east-expedition.js","combat-levels.js","world-time.js","era-ecology.js","fauna.js","boss-patterns.js","pack-tactics.js","disaster-world.js","wild-arsenal.js","dodge-counter.js"])
  run(read(file),file);
 const game=read("game.js"),end=game.lastIndexOf("})();");
 run(game.slice(0,end)+`

  window.trial={
   start(){choice="cat";if(!start(false))throw Error("start failed");elapsed=487;P.hp=35;P.hunger=40;},
   pantryStores(){return {...denStores};},freeze(){return pantrySaveConflict;},
   rescan(){return restoreSharedDen();},save(){return saveAuto();},status(){return lastSaveFailure;},
   resume(){return restoreSnapshot(getAutoSnapshot());},
   fields(){return {hp:P.hp,hunger:P.hunger,meals,denLevel,denStash,denStores:{...denStores}};},
   tryMeal(){
    const c={x:P.x,y:P.y,r:9,amount:12,type:"corpse",animalType:"rabbit",ttl:150,phase:0};
    carcasses=[c];const ok=eat();return {ok,amount:c.amount,corpseType:c.type,counters:{hp:P.hp,hunger:P.hunger,meals}};
   },
   trySnatch(id){
    P.x=8580;P.y=1705;
    const drop={id,seed:424242,x:P.x,y:P.y,foundAt:4,guardianAwake:true,guardState:"engaged",siegeTotal:1,siegeDefeated:0};
    const guard={type:"dog",x:P.x+44,y:P.y,alert:0,hp:68,salvageCacheId:id,salvageOpeningUntil:elapsed+1.7};
    weaponScraps=[drop];mobs=[guard];
    const ok=pickWeaponScrap();return {ok,scraps:weaponScraps.length,link:guard.salvageCacheId,guardHp:guard.hp};
   },
   hasLoot(id){return window.WildArsenal.alreadyClaimed(id);},
   changePantry(){return saveDenStash();}
  };
 `+game.slice(end),"game.js");
 return {api:world.trial,store,block:(key)=>{writeBlock=key}};
}

const A="wild-reclaim-autosave-v2",D="wild-reclaim-shared-den-v1",K="wild-reclaim-weapon-vault-v1";
const f=sandbox();f.api.start();assert(f.api.save());
const prior=JSON.parse(f.store.get(A));
const pantry=JSON.stringify({version:1,level:2,stores:{meat:16,berries:0,legacy:0},meatLots:[{animalType:"boar",points:16}],updatedAt:1000});
f.store.set(D,pantry);
assert(f.api.rescan());assert(f.api.freeze());assert.equal(f.api.pantryStores().meat,16);
assert.equal(f.api.changePantry(),false);
let m=f.api.tryMeal();assert(m.ok);assert.equal(m.corpseType,"bones");assert(m.counters.hp>35);
let raw=f.store.get(A),snap=JSON.parse(raw);
assert.equal(snap.carcasses[0].type,"bones");assert.equal(snap.player.hp,m.counters.hp);assert.equal(snap.meals,1);
assert.deepEqual(snap.denStores,prior.denStores);assert.equal(snap.denLevel,prior.denLevel);assert.equal(f.store.get(D),pantry);
const loot="scrap:pantry-mismatch";
assert.deepEqual(JSON.parse(JSON.stringify(f.api.trySnatch(loot))),{ok:true,scraps:0,guardHp:68});
assert(f.api.hasLoot(loot));
snap=JSON.parse(f.store.get(A));assert.equal(snap.weaponScraps.length,0);assert.deepEqual(snap.denStores,prior.denStores);assert.equal(f.store.get(D),pantry);
assert(f.api.resume());assert(f.api.freeze(),"reload must continue to detect the old mismatch");
assert(f.api.hasLoot(loot));assert.equal(f.api.pantryStores().meat,16);

// True quota failure rolls the whole meal back, retains old raw bytes, and
// leaves the previous snapshot recoverable on refresh.
raw=f.store.get(A);
const vitals=f.api.fields();f.block(A);m=f.api.tryMeal();
assert.equal(m.ok,false);assert.equal(m.corpseType,"corpse");assert.equal(m.amount,12);
assert.equal(m.counters.hp,vitals.hp);assert.equal(m.counters.hunger,vitals.hunger);
assert.equal(f.api.status(),"quota");assert.equal(f.store.get(A),raw);assert.equal(f.store.get(D),pantry);
f.block(K);
const rejected="scrap:quota";
assert.equal(f.api.trySnatch(rejected).scraps,1);assert(!f.api.hasLoot(rejected));assert.equal(f.store.get(A),raw);

// Foreign ownership remains strict. Only taking over the precise verified
// world via Continue can permit a save; a stale tab cannot steal it.
const newer={...JSON.parse(raw),saveSessionId:"other-tab",savedAt:prior.savedAt+9000};
f.store.set(A,JSON.stringify(newer));f.block(null);
assert.equal(f.api.save(),false);assert.equal(f.api.status(),"other_tab");
assert.equal(f.store.get(A),JSON.stringify(newer));
const g=sandbox(f.store);assert(g.api.resume());assert(g.api.tryMeal().ok);
assert.equal(g.store.get(D),pantry);
console.log("PASS real food and snatch with pantry isolated, reload, quota rollback, foreign-tab ownership and Continue");
