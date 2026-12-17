const assert=require("node:assert/strict"), fs=require("node:fs"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8"),src=read("game.js");
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+5);assert.ok(i>=0&&j>i);return src.slice(i,j)};
const code=part("function equippedWeapon()","// First expedition")+part("function attack()","// BOAR_DASH_RAM_V1");
const locker=new Map();
const storage={getItem:k=>locker.get(k)??null,setItem:(k,v)=>locker.set(k,v)};
const window={localStorage:storage};
for(const name of ["wild-arsenal.js","dodge-counter.js"])new Function("window",read(name))(window);
const ar=window.WildArsenal,dodge=window.WildDodgeCounter,log=[];
const gear=[{id:"midgame-worn",owner:"cat",rarity:"worn",name:"Light"},
 {id:"midgame-rare",owner:"cat",rarity:"rare",name:"Power"},{id:"midgame-improved",owner:"cat",rarity:"improved",name:"Light 2"}];
assert.ok(ar.write({version:1,items:gear,equipped:{},lostIds:["prior-lost"]}));
const P={x:43,y:0,r:14,hp:85,level:8,atk:.48,sp:100,type:"cat",rate:.63,dir:0,squadIndividualId:"original",rushWindow:.5};
const fixture={P,window,elapsed:0,mode:"play",isControlBlocked:()=>false,bonePressConsumed:false,
  heldActions:{},keys:new Set(),AERIAL_POUNCE_PROFILES:{},aerialPounceState:new Map(),nextRushStep:()=>2,
  RUSH_COST:[0,7,8,9,10,12],emitCombatFX:()=>{},animalVoice:()=>{},bearStyle:()=>null,
  bearCounter:()=>null,combatAim:()=>null,combatMotion:()=>"claw",ambushTarget:null,
  downwindAmbushTarget:null,starterText:(j,e)=>e,label:(x,y,m)=>log.push(m),playEffect:()=>{}};
const actions=new Function("ctx","with(ctx){"+code+";return {weaponHitDamage,attack}}")(fixture);
function run(item,opt={}){
 const now=fixture.elapsed+5;fixture.elapsed=now;
 ar.equip(P,item?.id??null);
 Object.assign(P,{level:8,x:43,y:0,atk:.48,jumpTime:0,flying:false,rushStep:1,pendingStrike:false,sp:40,inv:0},opt.actor??{});
 const enemy={type:"giantBoar",strongBoss:true,windup:.15,windupTotal:.64,x:0,y:0,r:31,hp:220,strikeDir:0,...opt.enemy};
 if(!opt.noDodge){
  assert.equal(dodge.begin(P,enemy,now,96),!enemy.salvageCacheId);
  assert.ok(Number.isFinite(dodge.sidestep(P,now+.09,{x:0,y:1})));
  P.y=28;
  assert.ok(dodge.miss(P,enemy,now+.19,()=>false));
 }
 fixture.elapsed+=.2;
 const damage=actions.weaponHitDamage(enemy,40,opt.normalContact!==false),timer=P.atk;
 if(opt.second)assert.equal(actions.weaponHitDamage(enemy,40,true),ar.damage(P,enemy,40));
 P.atk=Math.max(0,P.atk-.365);actions.attack();
 return {damage,timer,fired:P.pendingStrike};
}
const light=run(gear[0],{second:true}),power=run(gear[1]);
assert.ok(light.timer<.32&&light.fired);assert.equal(power.timer,.48);assert.equal(power.fired,false);assert.ok(power.damage>light.damage);
assert.ok(run(gear[2],{enemy:{type:"oldBear"}}).fired);
assert.equal(run(gear[0],{actor:{level:5}}).timer,.48);
assert.equal(run(gear[0],{noDodge:true}).timer,.48);
assert.equal(run(gear[0],{normalContact:false}).timer,.48);
assert.equal(run(null).timer,.48);
assert.equal(run(gear[0],{actor:{jumpTime:.1}}).timer,.48);
assert.equal(run(gear[0],{enemy:{salvageCacheId:"existing-cache"}}).timer,.48);
assert.equal(run(gear[0],{enemy:{apexHunter:true}}).timer,.48);
assert.deepEqual(ar.read().vault.items,gear);
assert.deepEqual(ar.read().vault.lostIds,["prior-lost"]);
assert.ok(log.some(m=>m.includes("Recover faster")));
console.log("PASS",JSON.stringify({light,power,faces:"Old Bear and Giant Boar / real dodge and attack cadence","gates":"air, special, no dodge, first duel, cache, apex and unequipped excluded"}));
class El {
 constructor(){this.children=[];this.dataset={};this.events={};}
 replaceChildren(){this.children=[]}
 append(...nodes){this.children.push(...nodes)}
 addEventListener(event,fn){this.events[event]=fn;}
}
const dom=new Map(["weapon-vault-list","weapon-vault-status","weapon-unequip"].map(k=>[k,new El()]));
const vaultFixture={window,P,mode:"inventory",atDen:()=>true,document:{createElement:()=>new El()},
 $:k=>dom.get(k),salvageHomeUpgrade:()=>null,starterText:(j,e)=>e,rendered:null,syncHUD:()=>{},
 notify:()=>{}};
const vaultUI=new Function("ctx","with(ctx){"+part("function equipWeaponAtDen(","// Close-range world-space label")+part("function midgameGearLight(","function recoverLightBossCounter(")+";return renderWeaponVault}")(vaultFixture);
ar.equip(P,gear[0].id);
vaultUI();
const children=dom.get("weapon-vault-list").children;
const category=rows=>rows.map(r=>r.children[0].children.find(c=>c.dataset.bossGearRole)).map(n=>n.dataset.bossGearRole);
assert.deepEqual(category(children),["power","light","light"]);
assert.equal(children[0].children[1].textContent,"Equip");
children[0].children[1].events.click();
assert.equal(ar.equippedFor(P).id,gear[1].id);
assert.equal(dom.get("weapon-vault-list").children[0].children[1].textContent,"Equipped");
assert.deepEqual(ar.read().vault.items,gear);
console.log("PASS actual vault render, role explanations, persistent equip through existing click handler.");
