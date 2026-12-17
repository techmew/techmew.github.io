"use strict";
const fs=require("node:fs"),vm=require("node:vm"),a=require("node:assert/strict");
const src=fs.readFileSync(process.argv[2]||__dirname+"/game.js","utf8");
const from=src.indexOf("function eastSalvageObjective(){"),to=src.indexOf("function applyWildHit(",from);
a.ok(from>0&&to>from);
const player={type:"cat",hp:40,maxHp:100,level:7,x:8970,y:1764,r:14,groundZ:0,hunger:84,lastCombatAt:430};
const cache={id:"stock1",x:9220,y:1750,siegeTotal:1,guardState:"engaged",guardianAwake:true};
const guard={type:"dog",hp:190,x:9210,y:1764,salvageCacheId:cache.id};
const west=fs.readFileSync(__dirname+"/east-expedition.js","utf8");
let blocked=true,route=true;
const env={P:player,mode:"play",elapsed:480,mobs:[guard],mission:7,freeStep:0,weaponScraps:[cache],
 eastTrailMask:255,eastTrailSupplyYears:[4,1,4,4,4,4,4,4],
 window:{WildArsenal:{read:()=>null}},species:{dog:{name:"野犬"},cat:{name:"猫"}},carcasses:[],
 starterText:(ja,en)=>env.window.WildI18n?.locale==="en"?en:ja,firstGearGoal:()=>null,
 salvageUpgradeHomeGoal:()=>env.upgrade||null,
 lineBlocked:(p,q)=>blocked&&((p===player&&q===guard)||(q===player&&p===guard)),
 dist:(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),routeClear:()=>route,
 scrapOpening:()=>guard.salvageOpeningUntil>env.elapsed,
 scrapLivingGuardian:()=>guard.hp>0?guard:null,salvageRemaining:()=>1};
const nearestStart=src.indexOf("function nearestWeaponScrap("),nearestEnd=src.indexOf("function spawnWeaponScrap(",nearestStart);
a.ok(nearestStart>0&&nearestEnd>nearestStart);
env.MOUNTAIN=null;
const cx=vm.createContext(env);
vm.runInContext(west,cx);
const {getObjective,eastRecoveryObjective}=vm.runInContext(src.slice(nearestStart,nearestEnd)+src.slice(from,to)+"; ({getObjective,eastRecoveryObjective})",cx);
const obj=()=>getObjective(),kind=()=>obj()?.salvagePhase;
a.equal(eastRecoveryObjective()?.targetX,8700,"same valid resupply opportunity on candidate and old version");
if(process.env.BASELINE){
 a.equal(kind(),"fight");
 console.log("REPRO: reachable available supplies but old guidance points back to engaged guardian behind a wall");
 process.exit(0);
}
const initial=JSON.stringify([player,guard,cache,env.eastTrailSupplyYears]);
a.equal(obj()?.targetX,8700);a.equal(obj()?.recovery,true);a.match(obj().label,/番人から離れた/);
env.window.WildI18n={locale:"en",translate:()=>"Overgrown suburb"};a.match(obj().label,/Left the guards.*Overgrown suburb/);
a.equal(JSON.stringify([player,guard,cache,env.eastTrailSupplyYears]),initial,"routing must not modify any world data");
blocked=false;a.equal(kind(),"fight","near visible guard stays first");blocked=true;
guard.x=9090;a.equal(kind(),"fight","close guard stays first, even across a corner");guard.x=9210;
player.lastCombatAt=479;a.equal(kind(),"fight","recent damage stays a fight");player.lastCombatAt=430;
guard.salvageOpeningUntil=481;a.equal(kind(),"pickup","throwing away a legitimate snatch window would be wrong");delete guard.salvageOpeningUntil;
const other={...guard,x:9055};env.mobs.push(other);a.equal(kind(),"fight","second living guard is also checked");env.mobs.pop();
player.hp=49;a.equal(kind(),"fight","healthy player");player.hp=40;
player.groundZ=23;a.equal(kind(),"fight","other altitude");player.groundZ=0;
player.carry={type:"berries"};a.equal(kind(),"fight","carrier keeps prior action priorities");player.carry=null;
player.hunger=23;a.equal(kind(),"fight","emergency hunger not overridden");player.hunger=84;
route=false;env.elapsed=481;a.equal(kind(),"fight","no recovery arrow through an impassable wall");route=true;env.elapsed=482;
env.eastTrailSupplyYears[1]=3;a.equal(kind(),"fight","no expired supply route");env.eastTrailSupplyYears[1]=1;
env.mobs.push({type:"dog",hp:10,x:8708,y:1764,windup:1});a.equal(kind(),"fight","an unrelated active threat blocks the supply post");env.mobs.pop();
player.x=8708;guard.x=9230;cache.x=9220;env.elapsed=483;
a.match(obj().label,/Hold ○/);
player.hp=95;a.equal(kind(),"fight","resuming remains possible after recovering");
console.log("PASS: actual cache/recovery objective priority, low-health retreat and resupply, JA/EN, visible/near/recent guards, opening, carry, hunger, cooldown, route, multiple threats, no data writes");
