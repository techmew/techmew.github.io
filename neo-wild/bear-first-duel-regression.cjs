const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync(__dirname+'/game.js','utf8');
const part=(start,end)=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)));
const result=vm.runInNewContext(`
 let elapsed=100,P={type:'cat',level:1},style='reach',gear=true;
 const window={WildArsenal:{damage:(_p,_e,n)=>n}};
 const equippedWeapon=()=>gear?{id:'first-gear-v1:'+P.type,bearCounter:style}:null;
 const label=()=>{},starterText=ja=>ja;
 ${part('const oldBearWindows=new WeakMap();','function updateBossSignature')}
 ${part('function weaponHitDamage(','// First expedition')}
 const bear=(args={})=>({type:'oldBear',strongBoss:true,hp:365,maxHp:365,signature:null,...args});
 let m=bear();
 const basic=weaponHitDamage(m,4,true);
 openBearCounter(m,{shape:'cross'});
 const wrong=weaponHitDamage(m,4,true);
 openBearCounter(m,{shape:'ground'});
 const ranged=weaponHitDamage(m,4,false);
 const first=weaponHitDamage(m,4,true),used=weaponHitDamage(m,4,true);
 style='quick';m=bear({maxHp:378});openBearCounter(m,{shape:'cross'});
 const multi=Array.from({length:3},()=>weaponHitDamage(m,5,true));
 style='reach';m=bear({sealGuardian:true,salvageCacheId:'cache'});openBearCounter(m,{shape:'ground'});
 const salvage=weaponHitDamage(m,4,true);
 m=bear({apexHunter:true});openBearCounter(m,{shape:'ground'});const apex=weaponHitDamage(m,4,true);
 m=bear({type:'alpha'});openBearCounter(m,{shape:'ground'});const other=weaponHitDamage(m,4,true);
 m=bear();openBearCounter(m,{shape:'ground'});P.flying=true;const airborne=weaponHitDamage(m,4,true);
 P.flying=false;elapsed+=2;const late=weaponHitDamage(m,4,true);
 P.level=6;openBearCounter(m,{shape:'ground'});const veteran=weaponHitDamage(m,4,true);
 P.level=1;gear=false;openBearCounter(m,{shape:'ground'});const unequipped=weaponHitDamage(m,4,true);
 ({basic,wrong,ranged,first,used,multi:[...multi],salvage,apex,other,airborne,late,veteran,unequipped})
`);
for(const k of ['basic','wrong','ranged','used','salvage','apex','other','airborne','late','unequipped'])a.equal(result[k],4,k);
a.equal(result.first,51);
a.equal(result.veteran,6);
a.deepEqual(Array.from(result.multi),[26,26,5]);
console.log('PASS starter Old Bear damage: one reach, two short, no ranged/airborne/expired/unowned/alternate-boss/late-game effects.');
