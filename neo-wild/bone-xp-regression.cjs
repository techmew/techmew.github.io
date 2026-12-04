"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"game.js"),"utf8");
function slice(a,b){const i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i);return source.slice(i,j)}
const xpCode=slice("function checkCombatLevelUp(){","function kill(m,boneKill=false){");
const hitCode=slice("function resolveBoneEnemyHit(m,shot){","function attack(){");
const messages=[],awards=[],kills=[],P={x:0,y:0,hp:100,maxHp:100,damage:20,level:1,xp:0,nextXp:5,type:"cat",squadIndividualId:"p",squadGrowthLevel:1};
const m={x:10,y:0,hp:100,r:10,type:"dog"};
const window={WildSquad:{addXp:n=>{awards.push(n);return {members:[]}}}};
const harness=new Function("P","window","mobs","label","recordKill",`
 let mode="play",elapsed=0,shake=0;
 const species={dog:{xp:4,prey:false}},RUSH_POWER=[0,.65],COMBAT_LEVELS={outgoing:()=>1};
 const rainStrength=()=>1,weaponHitDamage=(m,n)=>n,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const noop=()=>{},hurtVoice=noop,bossPoiseBreak=noop,provokePreyAfterPlayerHit=noop,emitCombatFX=noop,blood=noop,show=noop,playEffect=noop,saveAuto=noop;
 function kill(m,bone){recordKill(bone)}
 ${xpCode}
 ${hitCode}
 return {resolveBoneEnemyHit,boneImpactFeedback,awardCombatXp,checkCombatLevelUp,mode:()=>mode,resume:()=>{mode="play"}};
`)(P,window,[m],(...a)=>messages.push(a),b=>kills.push(b));
assert.equal(harness.resolveBoneEnemyHit(m,{owner:P,x:0,y:0}),20);
assert.equal(P.xp,1);assert.deepEqual(awards,[1]);
m.hp=10;harness.resolveBoneEnemyHit(m,{owner:P,x:0,y:0});assert.deepEqual(kills,[true]);assert.equal(P.xp,1);
harness.boneImpactFeedback(m,false,true);assert.equal(P.xp,3);
harness.boneImpactFeedback(m,true,true);assert.equal(P.level,2);assert.equal(P.xp,3);assert.equal(harness.mode(),"upgrade");
harness.boneImpactFeedback(m,false,false);assert.equal(P.xp,3);
assert.deepEqual(awards,[1,2,5]);assert(source.includes("const boneDNA=boneKill?Math.max(1,Math.round(baseDNA)):0;"));
assert(source.includes("if(boneKill)saveAuto();"));assert(source.includes("checkCombatLevelUp();saveAuto();"));
console.log("PASS bone hit XP, lethal hit routed to double kill XP, UFO hit/destruction XP, level-up and squad XP");
