const a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const h=fs.readFileSync(__dirname+'/game.js','utf8');
function take(start,end){return h.slice(h.indexOf(start),h.indexOf(end,h.indexOf(start)));}
const den=take('function starterDepositReady(){','function breakFirstGearCrate(){');
const routes=take('function contextAction(longPress=false){','const RUSH_COST=');
const pantry=take('function carryFood(){','// Predator claim release and meat pickup');
const tail=pantry.replace(/\s*$/,'')+'\nreturn false;\n}';
function create(opts={}){
 const events=[],H={at:true,blocked:false,lvl:1,failPantry:false,failWorld:false,...opts};
 const c={mode:'play',P:{eatCD:0,starterCargo:true,carry:{type:'berries',amount:10}},denLevel:1,DEN_MAX_LEVEL:3,
  denStash:H.stored??0,denStores:{berries:H.stored??0,meat:0},denMeatLots:[],mission:0,
  starterGrounded:()=>true,atDen:()=>H.at,denCapacity:()=>200,window:{WildArsenal:{depositStarter(){events.push('kit');return {ok:true,item:{name:'kit'}}}}},
  isControlBlocked:()=>H.blocked,nearestGrowthBone:()=>null,pickWeaponScrap:()=>false,nearbyFood:()=>false,nearTideFood:()=>false,tryEastTrailSupplies:()=>false,tryReleaseCaveSeal:()=>false,
  foodBalance:()=>({stash:1}),foodName:()=> 'food',syncHUD:()=>{},checkMission:()=>{},firstGearDrop:()=>null,syncDenStash:()=>{c.denStash=c.denStores.berries+c.denStores.meat},
  saveDenStash:()=>{events.push('pantry');return !H.failPantry},saveAuto:()=>{events.push('world');return !H.failWorld},
  starterText:(a,b)=>a,notify:s=>events.push('message'),openDenInventory:()=>events.push('inventory'),putDownFood:()=>events.push('putDown'),eat:()=>events.push('eat')};
 vm.createContext(c);vm.runInContext(den+routes+tail,c);return {c,events,H};
}
let {c,events,H}=create();
c.contextAction();a.equal(c.P.carry,null);a.equal(c.denStash,10);a.equal(c.P.starterCargo,true);a(!events.includes('kit'));a(!events.includes('inventory'));
c.contextAction();a.equal(c.P.starterCargo,false);a.equal(c.denStash,10);a.equal(events.filter(e=>e==='kit').length,1);a.ok(events.includes('inventory'));
({c,events,H}=create({stored:200}));c.contextAction();a.equal(c.P.carry.amount,10);a.equal(c.denStash,200);a(events.includes('kit'));
({c,events,H}=create({stored:198}));c.contextAction();a.equal(c.denStash,200);a.equal(c.P.carry.amount,8);a.equal(c.P.starterCargo,true);c.contextAction();a.equal(c.P.carry.amount,8);a.equal(c.P.starterCargo,false);
({c,events,H}=create({failPantry:true}));c.contextAction();a.equal(c.P.carry.amount,10);a.equal(c.P.starterCargo,true);a.equal(c.denStash,0);a(!events.includes('kit'));
({c,events,H}=create({failWorld:true}));c.contextAction();a.equal(c.P.carry.amount,10);a.equal(c.P.starterCargo,true);a.equal(c.denStash,0);a(!events.includes('kit'));
({c,events,H}=create({at:false}));c.contextAction();a(events.includes('eat'));a(!events.includes('pantry'));a(!events.includes('kit'));
a.match(h,/starterAction=starterFoodFirst\(\)\?starterText\("食料を預ける","Store food"\)/);
console.log('PASS actual den handlers: food before kit, explicit HUD, full/partial/failure checks, no changes away from den.');
