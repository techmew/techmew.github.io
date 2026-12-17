"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync(process.argv[2]||__dirname+"/game.js","utf8");
const section=(head,end)=>src.slice(src.indexOf(head),src.indexOf(end,src.indexOf(head)));
const seen=new Map();
const P={x:8875,y:1764,hp:90,sp:100,maxHp:100,type:"cat",groundZ:0,squadIndividualId:"test-cat"};
const near={id:"close-locked",x:8800,y:1764,seed:1,siegeTotal:1,guardState:"engaged",guardianAwake:true};
const open={id:"other-open",x:8957,y:1764,seed:2,siegeTotal:1,guardState:"engaged",guardianAwake:true};
assert.equal(open.x-near.x,157,"genuine possible spacing ≥155");
const guard1={type:"dog",x:8810,y:1804,hp:100,salvageCacheId:near.id};
const guard2={type:"dog",x:8940,y:1804,hp:100,salvageCacheId:open.id,salvageOpeningUntil:482};
const mobs=[guard1,guard2];const flags={blocked:null,high:null};let saves=0,notifications=[];
const window={localStorage:{getItem:k=>seen.get(k)??null,setItem:(k,v)=>seen.set(k,String(v))}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y), height=(x,y)=>flags.high&&flags.high.x===x&&flags.high.y===y?97:0;
const ctx={window,P,Math,console,dist,MOUNTAIN:{height},mobs,weaponScraps:[near,open],elapsed:481,mode:"play",carcasses:[],species:{dog:{name:"Dog"},cat:{name:"Cat"}},totalScore:0,worldEventJournal:[],
 lineBlocked:(_p,q)=>q===flags.blocked,salvageUpgradeStats:()=>null,salvageUpgradeHomeGoal:()=>null,starterText:(_j,e)=>e,
 wakeWeaponScrapGuardian:()=>false,label:()=>{},syncHUD:()=>{},saveAuto:()=>{saves++;return true;},notify:(x)=>notifications.push(x)};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+"/wild-arsenal.js","utf8"),ctx);
const {nearestWeaponScrap,scrapOpening,pickWeaponScrap,eastSalvageObjective}=vm.runInContext(
 section("function nearestWeaponScrap(","function spawnWeaponScrap(")+
 section("function scrapLivingGuardian(","function equipWeaponAtDen(")+
 section("function eastSalvageObjective(","// A route home is an alternative")+
 ";({nearestWeaponScrap,scrapOpening,pickWeaponScrap,eastSalvageObjective})",ctx);
const action=()=>nearestWeaponScrap()?.id;
const guide=()=>eastSalvageObjective();
if(process.env.BASELINE){
 assert.equal(action(),near.id);assert.equal(guide().scrapId,near.id);assert.ok(pickWeaponScrap());
 assert.equal(ctx.weaponScraps.length,2);assert.equal(window.WildArsenal.read().vault.items.length,0);
 console.log("REPRO: normal pickup targets the closer locked cache while another legitimately open cache is reachable.");
 process.exit(0);
}
assert.equal(action(),open.id); assert.equal(guide().scrapId,open.id);assert.match(guide().label,/snatch/);
flags.blocked=open;assert.equal(action(),near.id);flags.blocked=null;
flags.high=open;assert.equal(action(),near.id);flags.high=null;
open.x=8980;assert.equal(action(),near.id);open.x=8957;
ctx.elapsed=482;assert.equal(action(),near.id);ctx.elapsed=481;
open.siegeTotal=2;assert.equal(action(),near.id);open.siegeTotal=1;
const other={...guard2,x:8948};mobs.push(other);assert.equal(action(),near.id);mobs.pop();
guard1.salvageOpeningUntil=482;assert.equal(action(),near.id,"two open selects closest");guard1.salvageOpeningUntil=0;
assert.equal(scrapOpening(open,guard2),true);
assert.ok(pickWeaponScrap(),"same selection powers actual context action");
assert.deepEqual(Array.from(ctx.weaponScraps,q=>q.id),[near.id]);
assert.equal(window.WildArsenal.read().vault.items.length,1);
assert.equal(window.WildArsenal.alreadyClaimed(open.id),true);
assert.equal(window.WildArsenal.alreadyClaimed(near.id),false);
assert.equal(guard2.hp,100);assert.equal(guard1.hp,100);assert.equal(guard1.salvageCacheId,near.id);assert.equal(guard2.salvageCacheId,undefined);
assert.equal(saves,1);assert.equal(ctx.totalScore,0);assert.equal(ctx.carcasses.length,0);assert.equal(P.hp,90);
assert.ok(notifications.some(x=>x.includes("ガラクタ奪取")));
assert.equal(action(),near.id);assert.equal(guide().scrapId,near.id);
console.log("PASS: reachable time-limited pickup and guide agree, range/LOS/altitude guards, no award for locked cache, real Arsenal commit once and living guardians.");
