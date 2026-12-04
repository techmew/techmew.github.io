"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"game.js"),"utf8");
const a=source.indexOf("const BONE_LIFETIME=45"),b=source.indexOf("function normalizeRemains(",a);
assert(a>=0&&b>a);
const P={nextXp:100,xp:0,hp:100,x:0,y:0,r:15},species={rat:{},dog:{},elephant:{},trex:{dinosaur:true},alpha:{}},carcasses=[];
const api=new Function("P","species","carcasses","dist","lineBlocked","awardCombatXp","label","playEffect","checkCombatLevelUp","saveAuto",source.slice(a,b)+";return {claimBoneCollectionXp,toBones,nearestGrowthBone};")(P,species,carcasses,(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),()=>false,n=>{P.xp+=n;return true},()=>{},()=>{},()=>{},()=>{});
for(const [type,tier,xp,size] of [["rat","small",5,.7],["dog","normal",5,1],["elephant","large",10,1.5],["trex","dinosaur",15,2],["alpha","boss",25,3]]){
 const pile={type:"corpse",animalType:type,x:10,y:0};api.toBones(pile);carcasses.push(pile);
 assert.equal(pile.boneTier,tier);assert.equal(pile.boneSize,size);
 assert.equal(api.nearestGrowthBone(),pile);assert.equal(api.claimBoneCollectionXp(pile),xp);assert.equal(pile.boneCount,2);
 assert.equal(api.claimBoneCollectionXp(JSON.parse(JSON.stringify(pile))),0);assert.equal(api.nearestGrowthBone(),null);
}
assert.equal(P.xp,60);assert.equal(api.claimBoneCollectionXp({type:"bones",ttl:45,boneCount:6}),0);
const ctx=source.slice(source.indexOf("function contextAction("),source.indexOf("const RUSH_COST"));
const attack=source.slice(source.indexOf("function handleBonePress("),source.indexOf("function attack(){"));
assert(ctx.includes("claimBoneCollectionXp(bone)"));assert(!attack.includes("claimBoneCollectionXp"));assert(!source.includes("awardBoneXp("));assert(!source.includes("boneKill"));
console.log("PASS circle-only growth, tier XP, bone consumption, serialized duplicate prevention, no attack bonus");
