(() => {
"use strict";
const $ = id => document.getElementById(id);
const canvas=$("scene"),ctx=canvas.getContext("2d",{alpha:true});
let warned3DFallback=false;
const mini=$("minimap"),mc=mini.getContext("2d");
const bigMap=$("world-map-canvas"),bm=bigMap.getContext("2d");
// The main game and maps draw text on Canvas, outside the HTML translator.
function localizedCanvasLabel(text){
 if(typeof text!=="string"||window.WildI18n?.locale!=="en")return text;
 if(!/[ぁ-んァ-ヶ一-龥]/.test(text))return text;
 const output=window.WildI18n.translate(text);
 if(output===text&&/^[ァ-ヶー]{2,24}$/.test(text))
  return window.WildI18n.displayAnimalName?.(text)||text;
 return output;
}
for(const context of [ctx,mc,bm]){
 if(!context)continue;
 const fill=context.fillText.bind(context),stroke=context.strokeText.bind(context);
 context.fillText=function(text,...args){return fill(localizedCanvasLabel(text),...args)};
 context.strokeText=function(text,...args){return stroke(localizedCanvasLabel(text),...args)};
}
const MOUNTAIN=window.WildMountain;
const TWO=Math.PI*2, WORLD={w:Math.max(10100,MOUNTAIN?.EAST||10100),h:window.WildCoast?.END||6000}, CITY_WIDTH=8400;
const animals={
 fox:{name:"アカギツネ",hp:110,speed:285,damage:22,rate:.39,r:19,color:"#d97947",belly:"#f4d3a0",ear:"#c06e42"},
 cat:{name:"ノラネコ",hp:85,speed:320,damage:16,rate:.28,r:16,color:"#abaf9d",belly:"#e7e7da",ear:"#8e998a"},
 wolf:{name:"オオカミ",hp:155,speed:175,damage:34,rate:.56,r:24,color:"#718991",belly:"#cad2c9",ear:"#546973"},
 crow:{name:"カラス",hp:64,speed:220,damage:10,rate:.39,r:14,color:"#313b44",belly:"#777a83",ear:"#252a34"},
 pigeon:{name:"ハト",hp:57,speed:202,damage:8,rate:.41,r:12,color:"#738c92",belly:"#e5e4d5",ear:"#4b6b73"},
 tiger:{name:"トラ",hp:355,speed:284,damage:36,rate:.52,r:40,color:"#bc834a",belly:"#e7d2ab",ear:"#966a3c"},
 cheetah:{name:"チーター",hp:106,speed:412,damage:20,rate:.34,r:23,color:"#d4b174",belly:"#eedbb1",ear:"#b18c59"},
 hyena:{name:"ハイエナ",hp:162,speed:272,damage:24,rate:.49,r:26,color:"#9b8565",belly:"#d1b997",ear:"#77654b"},
 dog:{name:"野犬",hp:125,speed:240,damage:19,rate:.42,r:22,color:"#9c785a",belly:"#e2c9a3",ear:"#72523c"},
 deer:{name:"ニホンジカ",hp:135,speed:275,damage:12,rate:.54,r:26,color:"#a77d53",belly:"#e4d1b3",ear:"#8e6745"},
 boar:{name:"イノシシ",hp:190,speed:205,damage:26,rate:.62,r:28,color:"#796358",belly:"#af9c87",ear:"#59453c"},
 tanuki:{name:"タヌキ",hp:80,speed:180,damage:11,rate:0.48,r:20,color:"#82735c",belly:"#c4b5a0",ear:"#5d5547"},
 badger:{name:"アナグマ",hp:110,speed:180,damage:17,rate:0.53,r:21,color:"#77736a",belly:"#d4c7b2",ear:"#554e45"},
 blackBear:{name:"ツキノワグマ",hp:326,speed:205,damage:31,rate:0.7,r:37,color:"#383635",belly:"#b2aaa0",ear:"#302e2b"},
 serow:{name:"ニホンカモシカ",hp:142,speed:275,damage:17,rate:0.55,r:23,color:"#756b5c",belly:"#c1b6a0",ear:"#605144"},
 giraffe:{name:"キリン",hp:251,speed:263,damage:26,rate:0.62,r:35,color:"#c99e65",belly:"#ead09f",ear:"#987442"},
 zebra:{name:"シマウマ",hp:145,speed:298,damage:20,rate:0.47,r:26,color:"#dfdbca",belly:"#404245",ear:"#555557"},
 wildDog:{name:"リカオン",hp:108,speed:340,damage:20,rate:0.39,r:21,color:"#8b785e",belly:"#d8c5a4",ear:"#625544"},
 armadillo:{name:"アルマジロ",hp:88,speed:150,damage:9,rate:0.57,r:17,color:"#8c7967",belly:"#b9a28a",ear:"#756251"},
 hedgehog:{name:"ハリネズミ",hp:54,speed:125,damage:7,rate:0.45,r:12,color:"#6b6053",belly:"#c6b39a",ear:"#655548"},
 manul:{name:"マヌルネコ",hp:94,speed:215,damage:21,rate:.37,r:18,color:"#b1a89a",belly:"#dbd4c2",ear:"#8b847a"},
 tibetanFox:{name:"チベットスナギツネ",hp:108,speed:257,damage:22,rate:.40,r:20,color:"#b8a18b",belly:"#f0deca",ear:"#8a7767"},
 otter:{name:"カワウソ",hp:72,speed:230,damage:12,rate:.43,r:16,color:"#705946",belly:"#d0b49a",ear:"#4d3d30"},
 carp:{name:"コイ",hp:62,speed:185,damage:8,rate:.55,r:15,color:"#97805c",belly:"#d6c09a",ear:"#725f49"},
 hippo:{name:"カバ",hp:420,speed:198,damage:33,rate:.77,r:46,color:"#807875",belly:"#b7a4a1",ear:"#655958"},
 shoebill:{name:"ハシビロコウ",hp:148,speed:142,damage:32,rate:.72,r:27,color:"#7d8990",belly:"#acb7ba",ear:"#57646b"},
 macaque:{name:"ニホンザル",hp:108,speed:246,damage:21,rate:.43,r:21,color:"#867361",belly:"#c5b39c",ear:"#b7847b"},
 gorilla:{name:"ゴリラ",hp:345,speed:168,damage:34,rate:.77,r:39,color:"#494746",belly:"#918781",ear:"#74716a"},
 crocodile:{name:"ワニ",hp:270,speed:174,damage:32,rate:.70,r:38,color:"#47664f",belly:"#a2b49a",ear:"#35523d"},
 lion:{name:"ライオン",hp:245,speed:340,damage:28,rate:.49,r:37,color:"#bc8e56",belly:"#e7c89b",ear:"#95683e"},
 elephant:{name:"ゾウ",hp:560,speed:173,damage:36,rate:.88,r:55,color:"#818c86",belly:"#b1bbb0",ear:"#66716c"},
 penguin:{name:"ペンギン",hp:95,speed:155,damage:16,rate:.45,r:23,color:"#263b46",belly:"#edf2e9",ear:"#263b46"},
 rhino:{name:"サイ",hp:540,speed:215,damage:43,rate:.81,r:46,color:"#88837c",belly:"#bbb3a9",ear:"#6a6560"},
 giantTreeFrog:{name:"巨大アマガエル",hp:132,speed:205,damage:19,rate:.50,r:28,color:"#63bb60",belly:"#d2e6a8",ear:"#489c51"},
 pacmanFrog:{name:"ベルツノガエル",hp:250,speed:138,damage:29,rate:.77,r:37,color:"#8a984a",belly:"#d8ba75",ear:"#656d39"}
};
// SOLO5: no lifespan cap. Legacy fields remain readable for SAVE_SCHEMA2 migration.
function initializeLife(player,seconds,restored=false){
 if(!player)return;
 if(!Number.isFinite(player.bornAtWorldSeconds))player.bornAtWorldSeconds=restored?Math.max(0,seconds-240):seconds;
 player.ageYears=Math.max(0,(seconds-player.bornAtWorldSeconds)/120);
 // Age is descriptive only. Never assign or enforce a lifespan.
 delete player.lifespanYears;
 delete player.ageWarningStage;
}

const species={
 rat:{hp:22,r:12,speed:131,damage:0,prey:true,xp:1,food:27,color:"#9b8b81",belly:"#d2bbb0"},
 rabbit:{hp:30,r:15,speed:204,damage:0,prey:true,xp:1,food:33,color:"#c8b899",belly:"#f0e5d5"},
 pigeon:{hp:18,r:12,speed:179,damage:0,prey:true,xp:1,food:19,color:"#738c92",belly:"#e5e4d5"},
 manul:{hp:94,r:18,speed:215,damage:21,prey:false,xp:6,food:28,color:"#b1a89a",belly:"#dbd4c2"},
 tibetanFox:{hp:108,r:20,speed:257,damage:22,prey:false,xp:6,food:32,color:"#b8a18b",belly:"#f0deca"},
 shoebill:{hp:148,r:27,speed:142,damage:32,prey:false,xp:8,food:41,color:"#7d8990",belly:"#acb7ba"},
 giantTreeFrog:{hp:132,r:28,speed:205,damage:19,prey:false,xp:8,food:70,color:"#63bb60",belly:"#d2e6a8"},
 pacmanFrog:{hp:250,r:37,speed:138,damage:29,prey:false,xp:11,food:108,color:"#8a984a",belly:"#d8ba75"},
 crocodile:{hp:270,r:38,speed:174,damage:32,prey:false,xp:11,food:118,color:"#47664f",belly:"#a2b49a"},
 penguin:{hp:95,r:23,speed:155,damage:16,prey:false,xp:5,food:38,color:"#263b46",belly:"#edf2e9"},
 rhino:{hp:540,r:46,speed:215,damage:43,prey:false,xp:18,food:158,color:"#88837c",belly:"#bbb3a9"},
 dog:{hp:124,r:22,speed:224,damage:16,prey:false,xp:3,food:29,color:"#9c785a",belly:"#e2c9a3"},
 boar:{hp:190,r:28,speed:232,damage:23,prey:false,xp:4,food:45,color:"#796358",belly:"#af9c87"},
 alpha:{hp:335,r:29,speed:231.4,damage:32,prey:false,xp:8,food:55,color:"#485b5c",belly:"#abc0b2"},
 giantSnake:{hp:290,r:32,speed:105,damage:27,prey:false,xp:12,food:68,color:"#426c50",belly:"#b5b884"},
 oldBear:{hp:480,r:43,speed:137,damage:44,prey:false,xp:17,food:100,color:"#654a3c",belly:"#b09a79"},
 giantBoar:{hp:410,r:40,speed:160,damage:37,prey:false,xp:14,food:92,color:"#57463d",belly:"#c9ad88"},
 blackPanther:{hp:270,r:29,speed:238,damage:31,prey:false,xp:13,food:68,color:"#232a31",belly:"#6d7c80"},
 oneEyedWolf:{hp:325,r:31,speed:224,damage:36,prey:false,xp:14,food:74,color:"#6e7276",belly:"#b8b5a8"},
 whiteTiger:{hp:395,r:40,speed:229,damage:41,prey:false,xp:18,food:94,color:"#e4e1d7",belly:"#f6f3e8"},
 giantHyena:{hp:355,r:35,speed:208,damage:33,prey:false,xp:15,food:76,color:"#a68b63",belly:"#d9c69d"},
 giantLion:{hp:465,r:43,speed:207,damage:42,prey:false,xp:19,food:106,color:"#cba56a",belly:"#e6cb96"},
 giantMoose:{hp:510,r:48,speed:156,damage:39,prey:false,xp:18,food:110,color:"#70523f",belly:"#b4a18b"},
 giantBuffalo:{hp:560,r:51,speed:169,damage:43,prey:false,xp:20,food:122,color:"#514237",belly:"#9c846b"},
 giantCrocodile:{hp:530,r:49,speed:148,damage:45,prey:false,xp:20,food:108,color:"#4d6451",belly:"#a5a785"},
 giantHippo:{hp:620,r:55,speed:127,damage:49,prey:false,xp:22,food:135,color:"#71636a",belly:"#b6a5a0"},
 giantAnaconda:{hp:420,r:42,speed:155,damage:35,prey:false,xp:19,food:96,color:"#3d705c",belly:"#b4bd8a"},
 giantLizard:{hp:385,r:37,speed:182,damage:35,prey:false,xp:17,food:85,color:"#60745b",belly:"#bdba91"},
 rhino:{hp:690,r:57,speed:174,damage:50,prey:false,xp:24,food:138,color:"#7e7770",belly:"#b5aca0"},
 giantGorilla:{hp:610,r:52,speed:147,damage:47,prey:false,xp:23,food:132,color:"#484844",belly:"#96918a"},
 giantElephant:{hp:880,r:69,speed:136,damage:55,prey:false,xp:29,food:176,color:"#878b87",belly:"#bfc0b5"},
 albinoWolf:{hp:375,r:33,speed:249,damage:38,prey:false,xp:19,food:83,color:"#e7e7dc",belly:"#faf7ec"},
 giantEagle:{hp:345,r:39,speed:248,damage:43,prey:false,xp:19,food:76,color:"#76583c",belly:"#d2b98a"}
};
Object.assign(species,window.WildFauna?.species||{});
// Mandatory YEAR 100 apex: a single unique colossal creature, no mass NPC spawns.
species.worldEnd={hp:3600,r:345,speed:19,damage:58,prey:false,xp:150,food:220,
 color:"#09090c",belly:"#14111a"};
for(const type of ['cat','fox','wolf'])if(!species[type])species[type]={...animals[type],prey:false,xp:4,food:35};
const COMBAT_LEVELS=window.WildCombatLevels;
const STRONG_NAMES={alpha:"アルファウルフ",giantSnake:"大蛇",oldBear:"老熊",giantBoar:"巨大イノシシ",blackPanther:"黒豹",oneEyedWolf:"隻眼の狼",whiteTiger:"白虎",giantHyena:"巨大ハイエナ",giantLion:"巨大ライオン",giantMoose:"巨大ヘラジカ",giantBuffalo:"巨大バッファロー",giantCrocodile:"巨大ワニ",giantHippo:"巨大カバ",giantAnaconda:"巨大アナコンダ",giantLizard:"巨大オオトカゲ",rhino:"サイ",giantGorilla:"巨大ゴリラ",giantElephant:"巨大ゾウ",albinoWolf:"アルビノの狼",giantEagle:"大鷲",worldEnd:"この世の終わり"};
// Dedicated boss forms are operable only after a real boss defeat; never enter gacha.
for(const [type,name] of Object.entries(STRONG_NAMES)){
 const base=species[type];
 if(!animals[type]&&base)animals[type]={name,hp:Math.round(base.hp),
  speed:type==="worldEnd"?85:Math.round(base.speed),
  damage:Math.round(base.damage),rate:.68,
  // Enemy keeps its full elephant x5 collision radius; controlled form has
  // separate navigable collision size and can pass doorways/legacy coordinates.
  r:type==="worldEnd"?96:base.r,color:base.color,belly:base.belly,ear:base.color};
}
// The encyclopedia is account-local and independent from SAVE_SCHEMA2 checkpoints.
window.WildBestiary?.configure(species,STRONG_NAMES);
function safeBossRoster(){
 try{return window.WildBossRoster?.load?.()||null}
 catch(error){console.warn("Boss ownership requires recovery",error);return null}
}
const STRONG_REGIONS={0:["alpha","blackPanther","oneEyedWolf","albinoWolf"],1:["alpha","oldBear","blackPanther","oneEyedWolf","albinoWolf"],2:["giantEagle","giantSnake","oldBear","giantBoar","whiteTiger","giantMoose","giantBuffalo","giantLizard","giantGorilla"],3:["giantEagle","oldBear","blackPanther","alpha","giantSnake","whiteTiger","giantLion","giantLizard","rhino","giantElephant"],4:["giantEagle","giantSnake","giantBoar","giantHyena","giantBuffalo","giantCrocodile","giantHippo","giantAnaconda"],5:["giantEagle","giantSnake","oldBear","giantBoar","blackPanther","whiteTiger","giantLion","giantMoose","giantBuffalo","giantLizard","rhino","giantGorilla","giantElephant"],6:["giantBoar","alpha","blackPanther","giantHyena","giantLion"],7:["giantEagle","giantSnake","blackPanther","giantHyena","giantMoose","giantCrocodile","giantHippo","giantAnaconda","albinoWolf"]};
// Each trophy is earned through an actual boss kill; the first five can be inherited at an LV2 den.
const STRONG_TRAITS={
 alpha:{name:"追跡の脚力",effect:"移動速度 +8%"},
 oldBear:{name:"熊の生命力",effect:"最大生命 +28"},
 blackPanther:{name:"黒豹の爪",effect:"攻撃力 +12%"},
 giantEagle:{name:"大鷲の夜目",effect:"夜間の前方視認距離 +22%"},
 giantLizard:{name:"鱗の止血",effect:"強敵の出血ダメージ -35%"},
 giantSnake:{name:"大蛇の脱皮",effect:"拘束による減速の回復 +50%"},
 giantBoar:{name:"猪の突進力",effect:"飛びつき距離 +14%"},
 oneEyedWolf:{name:"隻眼の奇襲",effect:"未発見からの攻撃 +20%"},
 whiteTiger:{name:"白虎の跳躍",effect:"ジャンプ移動距離 +16%"},
 giantHyena:{name:"ハイエナの持久食",effect:"空腹の減少 -18%"},
 giantLion:{name:"獅子の連撃",effect:"5段目の攻撃力 +22%"},
 giantMoose:{name:"大角の足腰",effect:"ジャンプ持久力消費 -25%"},
 giantBuffalo:{name:"野牛の押し",effect:"攻撃の吹き飛ばし距離 +35%"},
 giantCrocodile:{name:"水辺の活力",effect:"水辺で持久力回復 +4/秒"},
 giantHippo:{name:"河馬の皮膚",effect:"水辺で受ける物理ダメージ -14%"},
 giantAnaconda:{name:"水蛇の柔軟さ",effect:"拘束中の移動速度低下を軽減"},
 rhino:{name:"サイの装甲",effect:"受ける物理ダメージ -10%"},
 giantGorilla:{name:"剛腕の威圧",effect:"攻撃で敵をひるませる時間 +0.15秒"},
 giantElephant:{name:"巨象の休息",effect:"安全な巣で生命回復 +1.7/秒"},
 albinoWolf:{name:"白狼の忍び足",effect:"潜伏移動時の足音 -25%"}
};
// Real gameplay hooks consume the same saved boolean flags as the den inheritance action.
function hasStrongTrait(type){return !!(P&&P.inheritedTraits&&P.inheritedTraits[type]===true);}
function traitEffect(type,base,condition=true){
 if(!condition||!hasStrongTrait(type))return base;
 switch(type){
  case "giantSnake":return base*1.5;
  case "giantBoar":return base*1.14;
  case "oneEyedWolf":return base*1.20;
  case "whiteTiger":return base*1.16;
  case "giantHyena":return base*.82;
  case "giantLion":return base*1.22;
  case "giantMoose":return base*.75;
  case "giantBuffalo":return base*1.35;
  case "giantCrocodile":return base+4;
  case "giantHippo":return base*.86;
  case "giantAnaconda":return Math.min(1,base*1.35);
  case "rhino":return base*.90;
  case "giantGorilla":return base+.15;
  case "giantElephant":return base+1.7;
  case "albinoWolf":return base*.75;
  default:return base;
 }
}
function strongNearWater(){
 return !!P&&((P.y>=0&&P.y<2600&&P.x>6200&&Math.abs(P.x-riverAxis(P.y))<460)||
  (P.x>=5500&&P.y>=2600&&Math.abs(P.y-canalAxis(P.x))<370));
}
function strongDamageTaken(raw){
 const reduced=traitEffect("giantHippo",traitEffect("rhino",raw),strongNearWater());
 // Rare blows hurt, but a single hit still leaves a recovery window.
 return Math.max(1,Math.min(Math.round(reduced),Math.ceil((P?.maxHp||110)*(strongBossLimit()>1?.27:.24))));
}

let strongRolls={},strongTrophies={},strongRegionCurrent=-1;
// New-world scrap positions are in SAVE_SCHEMA2's optional world fields;
// identified weapons stay durably in an independent, all-species vault.
let weaponScraps=[],weaponScrapSerial=0,weaponScrapClock=0,weaponGuardianClock=0;
let salvageReturnUpgrade=null;
let vw=1,vh=1,dpr=1,cam={x:0,y:0},mode="menu",choice="fox",P=null,mobs=[],carcasses=[],plants=[],debris=[],buildings=[],lamps=[],particles=[],popups=[],birdFlocks=[],streetProps=[];
let deathSharePending=false;
let elapsed=0,day=1,kills=0,meals=0,hiddenHold=0,tutorialHuntBase=0,tutorialStashBase=0,expedition=1,freeStep=0,freeTarget=0,questReady=false,mission=0,missionComplete=false,totalScore=0,best=0,weather="CLEAR",scoreTimer=0,spawnTimer=0,uiTimer=0,shake=0,flash=0,toastTime=0,toastMessage="",last=performance.now(),rain=[],worldMade=false;
const AUTOSAVE_KEY="wild-reclaim-autosave-v2",CHECKPOINTS_KEY="wild-reclaim-checkpoints-v2",SAVE_SCHEMA=2;
// Per-page session ID; legacy SAVE_SCHEMA2 data remains readable unchanged.
const SAVE_TAB_ID=globalThis.crypto?.randomUUID?.()||"tab-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
let approvedForeignSaveAt=null;
const WORLD_CHRONICLE_KEY="wild-reclaim-world-chronicle-v1";
// The 85-second daylight loop starts at 06:00. New worlds begin at 08:00.
const NEW_WORLD_START_ELAPSED=85*(8-6)/24;
let worldChronicleSaveClock=0;
function cleanWorldEventJournal(records,limit=80){
 if(!Array.isArray(records))return [];
 return records.filter(e=>e&&Number.isFinite(e.year)&&e.year>=0&&Number.isFinite(e.at)&&e.at>=0&&
   typeof e.label==="string"&&e.label.length<=110&&
   ["offline-ecology","alien-scout","cave-seal"].includes(e.kind))
  .slice(-limit).map(e=>({year:e.year,at:e.at,kind:e.kind,label:e.label}));
}
function loadWorldChronicle(){
 try{
  const saved=JSON.parse(localStorage.getItem(WORLD_CHRONICLE_KEY)||"null");
  if(saved&&saved.version===1&&Number.isFinite(saved.elapsed)&&saved.elapsed>=0)
   return {elapsed:Math.min(saved.elapsed,1e10),lightningHistory:Array.isArray(saved.lightningHistory)?saved.lightningHistory.slice(-24):[],
    discoveredSites:Array.isArray(saved.discoveredSites)?saved.discoveredSites.filter(id=>typeof id==="string").slice(0,32):[],
    earnedDiscoveries:Array.isArray(saved.earnedDiscoveries)?saved.earnedDiscoveries.filter(id=>typeof id==="string").slice(0,32):[],
    worldEventJournal:cleanWorldEventJournal(saved.worldEventJournal)};
 }catch(_){}
 return {elapsed:0,lightningHistory:[],discoveredSites:[],earnedDiscoveries:[],worldEventJournal:[]};
}
function persistWorldChronicle(){
 if(debugTutorialSession)return false;
 const prior=loadWorldChronicle(),seconds=Math.max(prior.elapsed,Math.max(0,elapsed));
 const history=lightningHistory.length?lightningHistory.slice(-24):prior.lightningHistory;
 // Additive exploration journal survives a lost large autosave and older checkpoints.
 const sites=[...new Set([...(prior.discoveredSites||[]),...discoveredSites])].filter(id=>EXPLORE_SITES.some(site=>site.id===id));
 const perks=[...new Set([...(prior.earnedDiscoveries||[]),...earnedDiscoveries])].filter(id=>!!DISCOVERY_PERKS[id]);
 // Incidents outlive an animal's death (which clears the large autosave),
 // and old tabs may not erase prior records when they save an empty journal.
 const uniqueEvents=new Map();
 for(const e of [...cleanWorldEventJournal(prior.worldEventJournal),...cleanWorldEventJournal(worldEventJournal)]){
  uniqueEvents.set(e.kind+"|"+e.at+"|"+e.label,e);
 }
 const events=[...uniqueEvents.values()].sort((a,b)=>a.at-b.at).slice(-80);
 try{
  localStorage.setItem(WORLD_CHRONICLE_KEY,JSON.stringify({version:1,elapsed:seconds,worldYearsElapsed:Math.floor(seconds/120),lightningHistory:history,
   discoveredSites:sites,earnedDiscoveries:perks,worldEventJournal:events,savedAt:Date.now()}));
  return true;
 }catch(_){return false}
}
const TUTORIAL_ONCE_KEY="wild-reclaim-auto-tutorial-shown-v1",TUTORIAL_LESSONS_KEY="wild-reclaim-tutorial-lessons-v2";
const TUTORIAL_STAGES=[0,1,2,4];
// One lightweight purpose briefing replaces automatic four-step instruction
// windows. Existing quest/debug stages remain for older SAVE_SCHEMA2 saves.
const GAME_INTRO_SEEN_KEY="wild-reclaim-purpose-briefing-v1";
let gameIntroSeen=false,gameIntroPending=false,firstStepsPending=false;
try{gameIntroSeen=localStorage.getItem(GAME_INTRO_SEEN_KEY)==="1"}catch(_){}
let automaticTutorialShown=false;const tutorialLessonsSeenEver=new Set();
try{
 automaticTutorialShown=localStorage.getItem(TUTORIAL_ONCE_KEY)==="1";
 const stages=JSON.parse(localStorage.getItem(TUTORIAL_LESSONS_KEY)||"null");
 if(Array.isArray(stages))for(const stage of stages)if(TUTORIAL_STAGES.includes(stage)||stage===7)tutorialLessonsSeenEver.add(stage);
 // Previous flag only recorded the first popup; it must not suppress later lessons.
 if(automaticTutorialShown)tutorialLessonsSeenEver.add(0);
}catch(_){}
function rememberTutorialShown(){automaticTutorialShown=true;if(debugTutorialSession)return;try{localStorage.setItem(TUTORIAL_ONCE_KEY,"1")}catch(_){}}
function rememberTutorialStage(stage){
 tutorialSeen.add(stage);
 if(debugTutorialSession)return;
 tutorialLessonsSeenEver.add(stage);
 try{localStorage.setItem(TUTORIAL_LESSONS_KEY,JSON.stringify([...tutorialLessonsSeenEver]))}catch(_){}
 rememberTutorialShown();
}
function migrateSeenTutorial(snapshot){
 if(!snapshot||(Number(snapshot.mission)<=0&&!(Array.isArray(snapshot.tutorialSeen)&&snapshot.tutorialSeen.length>0)))return;
 tutorialLessonsSeenEver.add(0); // A pre-v2 saved run had already passed the introductory food lesson.
 rememberTutorialShown();
 if(!debugTutorialSession)try{localStorage.setItem(TUTORIAL_LESSONS_KEY,JSON.stringify([...tutorialLessonsSeenEver]))}catch(_){}
}
let autosaveClock=0,weatherTimer=35,nextWeather=null,thunderFlash=0,thunderTimer=10,windDirection=0;
// V1 storm hazard: the strike position and countdown survive SAVE_SCHEMA=2 snapshots.
const LIGHTNING_RADIUS=65,LIGHTNING_WARNING_SECONDS=1.65;
let lightningStrike=null,lightningHistory=[];
function scheduleLightning(){
 if(!P)return;
 // Near misses dominate. Trees and wild animals are real strike targets.
 const candidates=[{x:P.x+rnd(-235,235),y:P.y+rnd(-235,235),kind:"ground"}];
 for(const m of mobs)if(m.hp>0&&dist(P,m)<480)candidates.push({x:m.x,y:m.y,kind:"animal"});
 const tree=window.WildStormCover?.target(P,window.WildDisaster?.standingTrees?.()||[]);
 const exposed=P.hp>0&&!insideShelter(P)&&elapsed>=240;
 const target=exposed&&Math.random()<.24?{x:P.x,y:P.y,kind:"animal"}:
  tree&&Math.random()<.55?{x:tree.x,y:tree.y,kind:"tree"}:candidates[Math.floor(Math.random()*candidates.length)];
 if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.y))return;
 lightningStrike={x:clamp(target.x,24,WORLD.w-24),y:clamp(target.y,24,WORLD.h-24),kind:target.kind,countdown:LIGHTNING_WARNING_SECONDS,afterglow:0};
 notify("落雷予兆！ 地面の光から離れろ",1.8);
}
function burnAtTree(actor,fire,dt){
 if(insideShelter(actor))return;
 if(actor===P&&!(actor.fireBurnTime>0))label(actor.x,actor.y-28,"火傷！","#ffb36a");
 actor.hp=Math.max(0,actor.hp-8*dt);
 if(actor===P)actor.fireBurnTime=1.4;
 else{
  actor.flee=Math.max(actor.flee||0,2);actor.fleeThreatX=fire.x;actor.fleeThreatY=fire.y;
  if(actor.hp===0&&species[actor.type])carcasses.push(animalRemains(actor));
 }
}
function updateLightning(dt){
 if(P)P.fireBurnTime=Math.max(0,(P.fireBurnTime||0)-dt);
 window.WildStormCover?.tick(dt,weather,P,mobs,burnAtTree);
 if(weather!=="THUNDER"){lightningStrike=null;return;}
 const e=lightningStrike;if(!e)return;
 if(e.countdown>0){
  e.countdown-=dt;if(e.countdown>0)return;
  e.afterglow=.7;thunderFlash=Math.max(thunderFlash,.9);shake=Math.max(shake,3.2);
  const near=clamp(1-dist(P,e)/720,.18,1);
  playEffect("thunder",{volume:.13+.48*near,rate:.78+.22*near});
  if(e.kind==="tree"&&Math.random()<.75){window.WildStormCover?.ignite(e.x,e.y);notify("落雷で木が燃えた！");}
  const inStrike=o=>o&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<LIGHTNING_RADIUS&&!insideShelter(o);
  if(inStrike(P)){
   P.hp=Math.max(0,P.hp-38);hurtVoice(P,38);P.stun=Math.max(P.stun||0,1.1);
   P.sp=Math.max(0,P.sp-22);notify("落雷！ ダメージと麻痺");
  }
  for(const m of mobs){
   if(!inStrike(m))continue;
   m.hp=Math.max(0,m.hp-45);hurtVoice(m,45);m.stun=Math.max(m.stun||0,1.8);
   m.flee=Math.max(m.flee||0,3.5);m.fleeThreatX=e.x;m.fleeThreatY=e.y;
   if(m.hp===0&&species[m.type]&&!m.lightningCorpseMade){
    carcasses.push(animalRemains(m));m.lightningCorpseMade=true;
   }
  }
  lightningHistory.push({year:Math.floor(elapsed/120),x:Math.round(e.x),y:Math.round(e.y),kind:e.kind});
  if(lightningHistory.length>24)lightningHistory.shift();
  saveAuto();return;
 }
 e.afterglow=Math.max(0,e.afterglow-dt);
 if(e.afterglow===0)lightningStrike=null;
}
function drawLightning(){
 window.WildStormCover?.draw(ctx,projectGroundLabel,cameraZoom,elapsed,vw,vh);
 const e=lightningStrike;if(!e)return;
 const p=projectGroundLabel(e.x,e.y);if(!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
 ctx.save();ctx.lineWidth=3;ctx.strokeStyle=e.countdown>0?"#ffe47a":"#e6f7ff";
 ctx.fillStyle=e.countdown>0?"rgba(255,201,62,.24)":"rgba(230,247,255,.35)";
 const ring=window.WildSevereWeather?.lightningFootprint;
 if(ring)ring(ctx,projectGroundLabel,e,LIGHTNING_RADIUS,LIGHTNING_WARNING_SECONDS);
 else{ctx.beginPath();ctx.arc(p.x,p.y,LIGHTNING_RADIUS*cameraZoom,0,TWO);ctx.fill();ctx.stroke();}
 const radius=LIGHTNING_RADIUS*cameraZoom;
 window.WildSevereWeather?.lightningColumn?.(ctx,p,e,cameraZoom);
 ctx.textAlign="center";ctx.font="bold 13px sans-serif";ctx.fillStyle="#fff4c7";
 localizedCanvasText(ctx,"fillText",e.countdown>0?"落雷予兆！ 逃げろ":"落雷！",p.x,p.y-radius-12);ctx.restore();
}
// Presentation-only state: never stored in SAVE_SCHEMA=2.
const DEATH_SEQUENCE_SECONDS=2.2;
let deathSequenceTime=0;
let debugWeatherOverride=null; // Session-only weather preview; never stored in saves.
let debugTutorialSession=null; // QA-only sandbox; saved progress is restored on exit.
let soundEnabled=true,footstepTimer=0,audioTick=0,keys=new Set(),joy={id:null,x:0,y:0},heldDash=false,navPlansThisFrame=0,huntTarget=null,objectiveBannerTime=0,ambushTarget=null,huntSlowUntil=0,pounceStreaks=[];
const activeTouchPointers=new Map(),touchHoldTimers=new Map(),gamepadAxes={x:0,y:0};
// Transient input flags, never serialized into old save data.
const heldActions={touchAttack:false,padAttack:false,touchSprint:false,padSprint:false};
let pounceTouchConsumed=false,keyboardDashToken=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const VIEW={a:.94,b:.20,c:-.28,d:.68};
let VIEW_DET=VIEW.a*VIEW.d-VIEW.b*VIEW.c;
const CAMERA_ZOOM_MIN=.2,CAMERA_ZOOM_MAX=1.6;
let cameraYaw=0,cameraZoom=.8,guideWisp=null,guideGoal=null;
function updateCameraView(){
 const cs=Math.cos(cameraYaw),sn=Math.sin(cameraYaw),z=cameraZoom;
 VIEW.a=(.94*cs-.28*sn)*z;VIEW.c=(-.94*sn-.28*cs)*z;
 VIEW.b=(.20*cs+.68*sn)*z;VIEW.d=(-.20*sn+.68*cs)*z;
 VIEW_DET=VIEW.a*VIEW.d-VIEW.b*VIEW.c;
}
let renderedSceneCamera=null; // Last actual camera used for world rendering, including quake/shake.
function project(x,y){const c=renderedSceneCamera||cam,dx=x-c.x-vw/2,dy=y-c.y-vh/2;
 return {x:vw/2+VIEW.a*dx+VIEW.c*dy,y:vh/2+VIEW.b*dx+VIEW.d*dy}}
// Camera tracks the rendered feet, not the flat XY origin. On mountain ridges
// and roofs the model rises in WebGL, otherwise it drifts into the top HUD.
function playerVisualCameraTarget(){
 if(!P)return {x:cam.x,y:cam.y};
 const rise=Math.max(0,(window.WildMountain?.height?.(P.x,P.y)||0)+Math.max(0,P.groundZ||0));
 const screenLift=rise*.93*cameraZoom;
 const targetDX=-VIEW.c*screenLift/VIEW_DET,targetDY=VIEW.a*screenLift/VIEW_DET;
 return {
  x:clamp(P.x-vw/2-targetDX,0,Math.max(0,WORLD.w-vw)),
  y:clamp(P.y-vh/2-targetDY,0,Math.max(0,WORLD.h-vh))
 };
}
function unproject(x,y){const dx=x-vw/2,dy=y-vh/2;return {x:cam.x+vw/2+(VIEW.d*dx-VIEW.c*dy)/VIEW_DET,y:cam.y+vh/2+(-VIEW.b*dx+VIEW.a*dy)/VIEW_DET}}
function screenDepth(x,y){return VIEW.b*x+VIEW.d*y}
// Population is a density budget, not an endless wave-spawner.
const WILDLIFE={initial:10,cap:64,localRadius:700,localCap:7,separation:116,preyNeedRadius:440,farAI:1300,
 localTargetRain:4,localTargetClear:5,spawnInterval:11,packCooldown:130,packChanceEarly:.04,packChanceLate:.10};
let lastPackSpawnAt=-WILDLIFE.packCooldown;
/* Dynamic encounter difficulty. Scale relative to the player's LV, but cap each
 * damage and HP curve so an old long-lived save cannot become impossible. */
const PACK_TYPES=["dog","strayCat","wildFox","raccoonDog","weasel","venomSnake","lion","macaque","chimpanzee"];
function enemyChallengeTier(){return Math.max(0,Math.min(12,(P?.level||1)-1));}
function enemyHealthFactor(){return 1+enemyChallengeTier()*.085+Math.min(16,Math.max(0,day-1))*.025;}
function enemyDamageFactor(){return 1+enemyChallengeTier()*.045;}
/* BOSS-BALANCE-V2: bosses survive multiple full attack chains.
 * Damage-level based budget, not a runaway day counter. */
const BOSS_BALANCE_VERSION=2;
function bossHealthTarget(sp){
 if(!P)return Math.round(sp.hp*.85);
 // Species HP provides a minimum, but must NEVER cap HP to a small number
 // once the player has stacked fang/level damage upgrades. A rare enemy is
 // always a substantial, winnable single-target duel (~27 base-power hits).
 // Preserve each animal's weight class: a giant elephant should outlast a
 // wolf even at high player level, while both scale with player attack upgrades.
 const weight=clamp(Math.pow(sp.hp/420,.34),.92,1.34);
 const budget=Math.max(sp.hp*.76,(P.damage||20)*(P.level<6?19:23)*weight*(1+enemyChallengeTier()*.018));
 return Math.round(Math.min(200000,budget));
}
function bossStrikePower(m){
 return (m?.strongBoss?1.28+enemyChallengeTier()*.018:1)*
  (m?.strongBoss&&m.hp<m.maxHp*.45?1.16:1)*(m?.apexHunter?1.35:1);
}
function bossPoiseBreak(m,damage,heavy=false){
 if(!m?.strongBoss||m.hp<=0)return false;
 // Only accumulated strikes break the boss's stance. Normal pokes
 // no longer cancel a dangerous move on each frame.
 if(elapsed-(m.poiseLastAt||elapsed)>3.1)m.poise=0;
 m.poiseLastAt=elapsed;
 m.poise=clamp((Number(m.poise)||0)+damage*(heavy?2.2:1),0,m.maxHp);
 if(elapsed<(m.guardBreakUntil||0))return false;
 if(m.poise<Math.max(72,m.maxHp*.20))return false;
 m.poise=0;m.guardBreakUntil=elapsed+5.3;
 return true;
}
function strongBossLimit(){return !P||P.level<6?1:P.level<11?2:3;}
function activeStrongBosses(){return mobs.filter(m=>m.hp>0&&(m.strongBoss||Object.prototype.hasOwnProperty.call(STRONG_NAMES,m.type)));}
// When the player purchases a strong attack upgrade, living bosses remain
// proportionally wounded but cannot be trivialized by the new damage tier.
function syncStrongBossChallenge(){
 if(!P)return;
 for(const m of activeStrongBosses()){
  if(m.worldEndBoss||m.apexHunter)continue; // Preserve final and boss-hunter unique health.
  const sp=species[m.type];if(!sp)continue;
  const target=Math.round(bossHealthTarget(sp)*(m.sealGuardian?1.55:1)),old=Math.max(1,Number(m.maxHp)||sp.hp);
  if(m.bossBalanceVersion!==BOSS_BALANCE_VERSION||target>old*1.08){
   const ratio=clamp(m.hp/old,0,1);
   m.maxHp=target;m.hp=Math.max(1,Math.round(target*ratio));
   m.bossBalanceVersion=BOSS_BALANCE_VERSION;
  }
 }
}
function syncEnemyLevel(m){
 if(!m||m.hp<=0||m.strongBoss||m.type==="alpha"||species[m.type]?.prey)return;
 const spec=species[m.type];if(!spec)return;
 const target=Math.round(spec.hp*enemyHealthFactor());
 if(m.maxHp!==target){
  const ratio=clamp(m.hp/Math.max(1,m.maxHp||spec.hp),0,1);
  m.maxHp=target;m.hp=Math.max(1,Math.min(target,Math.round(target*ratio)));
 }
 m.damageScale=enemyDamageFactor();
 m.speedScale=1+Math.min(10,enemyChallengeTier())*.018;
}
function spawnLocalPack(){
 if(!P||P.level<2||mobs.length>WILDLIFE.cap-3)return false;
 if(elapsed-lastPackSpawnAt<WILDLIFE.packCooldown)return false;
 // At most one coordinated pack in the whole player neighbourhood.
 if(mobs.some(m=>m.hp>0&&m.packId&&dist(P,m)<950))return false;
 const nearby=mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius).length;
 // Lions only inhabit the zoo/greenbelt; no exotic packs appearing in city offices.
 const biome=regionAt(P.x,P.y);
 // Packs in the mountains use the mountain food web, not canal/city species.
 const mountain=mountainHabitat(P.x,P.y);
 const eligible=mountain?PACK_TYPES.filter(t=>["wildFox","raccoonDog","weasel","macaque","chimpanzee"].includes(t)&&
  (t!=="chimpanzee"||P.x>MOUNTAIN.FOOTHILL_END)):
  PACK_TYPES.filter(t=>t!=="macaque"&&t!=="chimpanzee"&&(window.WildFauna?.weight(t,biome,day,weather)||0)>0);
 if(!eligible.length)return false;
 const type=eligible[Math.floor(Math.random()*eligible.length)],before=mobs.length;
 const wanted=P.level>=8&&type!=="lion"?2:1;
 if(nearby>WILDLIFE.localCap-(wanted+1))return false;
 if(!spawnMob(false,false,true,null,type))return false;
 const leader=mobs[mobs.length-1];
 if(mobs.length!==before+1)return false;
 // A den may convert a proposed predator to harmless prey: count it once,
 // not as a failed pack followed by a duplicate spawn.
 if(leader.type!==type||nearDenLocation(leader.x,leader.y,265))return true;
 lastPackSpawnAt=elapsed;
 const id="pack-"+Math.round(elapsed*1000)+"-"+Math.round(leader.x)+"-"+Math.round(leader.y);
 leader.packId=id;leader.packOrder=0;let added=0;
 for(let i=0;i<wanted;i++)for(let attempt=0;attempt<18;attempt++){
  const a=leader.dir+i*Math.PI*1.2+rnd(-.95,.95);
  const r=rnd(110,188),x=leader.x+Math.cos(a)*r,y=leader.y+Math.sin(a)*r;
  if(x<55||y<55||x>WORLD.w-55||y>WORLD.h-55||nearDenLocation(x,y,265))continue;
  const count=mobs.length;
  if(spawnMob(false,false,false,{x,y},type)&&mobs.length===count+1&&mobs[mobs.length-1].type===type){
   const mate=mobs[mobs.length-1];mate.packId=id;mate.packOrder=i+1;added++;break;
  }
 }
 if(!added){delete leader.packId;delete leader.packOrder;}
 return true; // Even a failed companion placement already spawned the leader.
}
function rareEngagementBlocked(m){
 if(!P||!m.strongBoss||strongBossLimit()<2)return false;
 // Several rare animals exist, but only the nearest within battle reach may
 // attack at once. This prevents an unavoidable three-boss damage burst.
 const contenders=activeStrongBosses().filter(q=>dist(P,q)<355).sort((a,b)=>dist(P,a)-dist(P,b));
 return contenders.length>1&&contenders[0]!==m;
}
function signalPack(m,spotted){
 if(!m.packId||!P||species[m.type]?.prey)return;
 const mates=mobs.filter(q=>q!==m&&q.hp>0&&q.packId===m.packId&&dist(q,m)<360);
 if(spotted)for(const q of mates){
  if(territoryDetersDog(q))continue;
  q.lastX=P.x;q.lastY=P.y;q.alert=Math.max(q.alert||0,3.4);
  q.resting=false;q.restTime=0;
 }else if(m.alert<=0){
  const aware=mates.find(q=>q.alert>1.3&&dist(q,P)<460);
  if(aware){m.lastX=aware.lastX;m.lastY=aware.lastY;m.alert=2.5;}
 }
}
const roadsX=[530,1410,2320,3270,4400,5320,6260,7340,8070],roadsY=[465,1170,1890,2800,3760,4820,5650];
const districts=["霞町の廃庁街","桜坂駅跡","蔦ヶ丘の古町","白鷺の獣舎跡","朝霧川の土手","楠の森","汐浜の廃工場","潮見の水路"];
// The foothill shares the existing eighth ecology slot: old saves retain 8 entries.
function mountainHabitat(x,y){return !!MOUNTAIN&&x>=MOUNTAIN.CITY_EDGE&&MOUNTAIN.active(x,y);}
function strongHabitatKey(x,y){return mountainHabitat(x,y)?"7:foothill":regionAt(x,y);}
const FOOTHILL_STRONG=["oldBear","giantBoar","blackPanther","giantEagle"];
// Location labels describe actual traversable landscape rather than the old
// 8-slot ecology index or mountain.zone()'s broad legacy categories.
function eastLocationName(x,y){
 if(!mountainHabitat(x,y))return districts[regionAt(x,y)];
 if(y<2600){
  if(x<9000)return "草に沈む郊外";
  if(x<10450)return "北の原生林";
  return "峠の山道";
 }
 if(MOUNTAIN.zone(x)==="cave")return "山頂洞窟";
 if(x<10100)return "山麓の森";
 if(x<11750)return "山道・渓谷";
 if(x<12460)return "高地の水源";
 return "白峰の雪原";
}
function regionAt(x,y){
 if(y<2600){
  if(x<1400)return 0;if(x<2800)return 1;if(x<4200)return 2;if(x<6300)return 3;return 4;
 }
 if(x<2800)return 5;if(x<5600)return 6;return 7;
}
const EXPLORE_SITES=[
 {id:"zoo",x:5250,y:1460,name:"白鷺の獣舎跡",note:"大型動物の気配が残る獣舎"},
 {id:"river",x:7270,y:1700,name:"朝霧川の土手",note:"新たな水場と野鳥の生息地"},
 {id:"forest",x:1550,y:4380,name:"楠の森",note:"食料は豊富だが足元が見えにくい"},
 {id:"factory",x:4380,y:4260,name:"汐浜の廃工場",note:"高い足場と廃機械の残骸"},
 {id:"canal",x:7000,y:4850,name:"潮見の水路",note:"水路沿いの獣道"},
 {id:"ark",x:5520,y:2170,name:"山影の地下道入口",note:"都市の旧設備から異音が聞こえる"},
 {id:"northwood",x:9000,y:1740,name:"北の原生林",note:"獣道を越えて食料を見つける"},
 {id:"headwater",x:12520,y:3100,name:"高地の水源",note:"川を上流までたどった者だけが知る水場"},
 {id:"summit",x:12220,y:3850,name:"白峰の展望台",note:"雪の山頂で世界の広がりを見渡す"},
 {id:"deepcave",x:13220,y:3800,name:"奥山の洞窟",note:"危険な暗闇の奥に残る生存の知恵"},
 {id:"westWreck",x:3380,y:7885,seaWreck:1,name:"西沖の沈没船",nameEn:"West wreck",note:"ブイの先に残った古い漁船"},
 {id:"eastWreck",x:9635,y:7920,seaWreck:2,name:"東沖の沈没貨物船",nameEn:"East cargo wreck",note:"船尾が水面に残る貨物船"}
];
const START_LOCATIONS={
 home:{x:1860,y:1170,name:"霞町・草陰の巣"},
 zoo:{x:5250,y:1460,name:"上野・廃動物園"},
 forest:{x:1550,y:4380,name:"楠の森"},
 factory:{x:4380,y:4260,name:"汐浜の廃工場"},
 canal:{x:7000,y:4850,name:"潮見の水路・水路跡"},
 river:{x:7270,y:1700,name:"朝霧川の土手"}
};
// A fresh run begins in a different real biome, not a fixed hidden title setting.
// The existing saved actor position always wins on Continue/checkpoint restore.
const RANDOM_START_LAND=[
 {id:"town",name:"桜坂駅周辺",x:1860,y:1170,region:1},
 {id:"station",name:"桜坂駅跡",x:2460,y:1170,region:1},
 {id:"ivy",name:"蔦ヶ丘の古町",x:3550,y:1670,region:2},
 {id:"zoo",name:"白鷺の獣舎跡",x:5250,y:1460,region:3},
 {id:"riverbank",name:"朝霧川の土手",x:7200,y:1680,region:4},
 {id:"forest",name:"楠の森",x:1550,y:4380,region:5},
 {id:"factory",name:"汐浜の廃工場",x:4440,y:4240,region:6},
 {id:"canalbank",name:"潮見の水路",x:6960,y:4550,region:7},
 {id:"northwood",name:"北の原生林",x:9240,y:0,zone:"northwood"},
 {id:"foothill",name:"山麓の森",x:9760,y:0,zone:"foothill"},
 {id:"slope",name:"山道",x:10530,y:0,zone:"slope"},
 {id:"ravine",name:"渓谷",x:11330,y:0,zone:"slope"},
 {id:"source",name:"高地の水源",x:12380,y:0,zone:"summit",source:true},
 {id:"snow",name:"雪山",x:12600,y:0,zone:"summit"},
 {id:"cave",name:"山頂洞窟",x:13220,y:0,zone:"cave"}
];
const RANDOM_START_WATER=[
 {id:"river",name:"朝霧川の水中",x:0,y:1640,waterway:"river"},
 {id:"canal",name:"潮見の水路",x:6880,y:0,waterway:"canal"}
];
function randomizedStart(type,random=Math.random){
 const fish=type==="carp",radius=Math.max(10,Number(animals[type]?.r)||18);
 const sites=(fish?RANDOM_START_WATER:RANDOM_START_LAND).map(site=>{
  const x=site.waterway==="river"?riverAxis(site.y):site.x;
  const y=site.waterway==="canal"?canalAxis(site.x):site.zone==="northwood"?MOUNTAIN?.northTrail?.(x):
   site.source?MOUNTAIN?.headwater?.yAt?.(x)+155:site.zone?MOUNTAIN?.center?.(x):site.y;
  return {...site,x,y};
 }).filter(site=>Number.isFinite(site.x)&&Number.isFinite(site.y));
 // Fisher-Yates makes areas equally likely. Retries stay within their own biome.
 for(let i=sites.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,Number(random())||0)*(i+1)));[sites[i],sites[j]]=[sites[j],sites[i]];}
 for(const site of sites)for(const reach of [64,110,0,164,215,265]){
  const angle=Math.max(0,Number(random())||0)*TWO;
  for(let k=0;k<16;k++){
   const a=angle+k*TWO/16,x=site.x+Math.cos(a)*reach,y=site.y+Math.sin(a)*reach;
   if(x<radius+25||y<radius+25||x>WORLD.w-radius-25||y>WORLD.h-radius-25)continue;
   if(site.region!==undefined&&regionAt(x,y)!==site.region)continue;
   if(site.zone==="northwood"&&!MOUNTAIN?.northWood?.(x,y))continue;
   if(site.zone&&site.zone!=="northwood"&&(!mountainHabitat(x,y)||MOUNTAIN.zone(x)!==site.zone))continue;
   const depth=fish?swimWaterDepth(x,y):waterDepth(x,y);
   if(fish?(depth<=.09||collides(x,y,radius+5,null,true)):
      (depth>.0001||collides(x,y,radius+6)))continue;
   // Test a real exit corridor, not just a single passable start pixel.
   const extent=fish?42:72,step=fish?14:18;
   let escape=false;
   for(let heading=0;heading<8&&!escape;heading++){
    const vx=Math.cos(heading*TWO/8),vy=Math.sin(heading*TWO/8);
    let clear=true;
    for(let d=step;d<=extent;d+=step){
     const nx=x+vx*d,ny=y+vy*d;
     if(nx<radius+15||ny<radius+15||nx>WORLD.w-radius-15||ny>WORLD.h-radius-15||
      (fish?swimWaterDepth(nx,ny)<=.09||collides(nx,ny,radius+5,null,true):
       waterDepth(nx,ny)>.0001||collides(nx,ny,radius+6))){clear=false;break;}
    }
    if(clear)escape=true;
   }
   if(!escape)continue;
   return {id:site.id,name:site.name,x,y};
  }
 }
 // Even extreme collision configurations must not delete a save or strand carp on land.
 return fish?{...START_LOCATIONS.river,id:"river-fallback"}:{...START_LOCATIONS.home,id:"town-fallback"};
}
function starterFoodSpot(actor){
 // Reachable on the first tutorial step; river fish receive food in actual water.
 const fish=actor.type==="carp",r=Math.max(10,actor.r||16);
 for(const distance of [68,95,38,125,0])for(let k=0;k<16;k++){
  const angle=k*TWO/16,x=actor.x+Math.cos(angle)*distance,y=actor.y+Math.sin(angle)*distance;
  if(x<28||y<28||x>WORLD.w-28||y>WORLD.h-28)continue;
  if(fish?!fishWaterAt(x,y):waterBlocksLand(x,y))continue;
  if(lineBlocked(actor,{x,y}))continue;
  // Probe the whole approach with this animal's footprint. A visible meal
  // on the opposite side of a narrow bank can otherwise be unreachable.
  let reachable=true;
  const steps=Math.max(1,Math.ceil(distance/12));
  for(let j=1;j<=steps;j++){
   const px=actor.x+(x-actor.x)*j/steps,py=actor.y+(y-actor.y)*j/steps;
   if((fish?!fishWaterAt(px,py):waterBlocksLand(px,py))||collides(px,py,r,fish?actor:null,fish)){
    reachable=false;break;
   }
  }
  if(!reachable)continue;
  return {x,y};
 }
 return {x:actor.x,y:actor.y};
}

let discoveredSites=[],earnedDiscoveries=[];
const DISCOVERY_PERKS={
 zoo:{name:"強靭な生存力",description:"最大生命 +12"},
 river:{name:"長距離回復",description:"持久力回復 +3/秒"},
 forest:{name:"草地への適応",description:"空腹の進行 -20%"},
 factory:{name:"廃都の脚力",description:"走力 +5%"},
 canal:{name:"悪天候への適応",description:"雨の移動減速を軽減"},
 ark:{name:"研ぎ澄まされた本能",description:"固有能力の再使用 -15%"},
 northwood:{name:"森の採食術",description:"空腹の進行をさらに10%軽減"},
 headwater:{name:"源流の持久力",description:"スタミナ回復 +2/秒"},
 summit:{name:"山稜の脚力",description:"移動速度 +4%"},
 deepcave:{name:"洞窟の生存力",description:"最大生命 +14"},
 westWreck:{name:"沖の泳法",description:"海での犬かき・猫かきなどの速度 +8%",en:"Open-sea paddling",enDesc:"Coastal paddling speed +8%"},
 eastWreck:{name:"荒波の生存力",description:"最大生命 +10",en:"Rough-water resilience",enDesc:"Max health +10"}
};
function awardDiscovery(id,quiet=false){
 if(!P||earnedDiscoveries.includes(id)||!DISCOVERY_PERKS[id])return false;
 earnedDiscoveries.push(id);
 if(id==="zoo"){P.maxHp+=12;P.hp=Math.min(P.maxHp,P.hp+12)}
 if(id==="river")P.riverPerk=true;
 if(id==="forest")P.foragePerk=true;
 if(id==="factory")P.speed=Math.round(P.speed*1.05);
 if(id==="canal")P.rainGrip=true;
 if(id==="ark")P.instinctBonus=true;
 if(id==="northwood")P.northwoodPerk=true;
 if(id==="headwater")P.headwaterPerk=true;
 if(id==="summit")P.speed=Math.round(P.speed*1.04);
 if(id==="deepcave"){P.maxHp+=14;P.hp=Math.min(P.maxHp,P.hp+14)}
 if(id==="eastWreck"){P.maxHp+=10;P.hp=Math.min(P.maxHp,P.hp+10)}
 if(!quiet){
  const perk=DISCOVERY_PERKS[id];
  if(perk.en&&window.WildI18n?.locale==="en")notify("Discovery perk: "+perk.en+" ("+perk.enDesc+")");
  else notify("発見報酬："+perk.name+"（"+perk.description+"）");
  const xp=COMBAT_LEVELS.explorationXp(P.level);
  if(awardCombatXp(xp))label(P.x,P.y-62,"+"+xp+" DNA","#9aeac7");
 }
 return true;
}

// P3 eastward expedition: all eight posts use genuine collision-backed world XY.
// Optional fields are preserved in SAVE_SCHEMA2; legacy saves default to undiscovered.
let eastTrailMask=0,eastTrailSupplyYears=Array(8).fill(-99),eastWaterMask=0,eastWaterSupplyYears=Array(4).fill(-99),eastTrailClock=0,eastTrailHazardNoticeAt=-100;
function eastTrailFoodDrop(site,amount,wet=false){
 if(carcasses.length>=270)return false;
 const edible=site.food==="meat"?"meat":"berries";
 for(const radius of [34,56,82,105,0])for(let n=0;n<12;n++){
  const angle=n*TWO/12,x=site.x+radius*Math.cos(angle),y=site.y+radius*Math.sin(angle);
  if(x<30||y<30||x>WORLD.w-30||y>WORLD.h-30||
     (wet?(swimWaterDepth(x,y)<=.09||collides(x,y,12,P,true)):(collides(x,y,12)||waterBlocksLand(x,y)))||
     carcasses.some(c=>c.ttl>0&&Math.hypot(c.x-x,c.y-y)<30))continue;
  carcasses.push({x,y,r:10,amount,type:edible,
   animalType:edible==="meat"?"boar":null,ttl:420,phase:0});
  return true;
 }
 return false;
}
let eastArrival=null;
function eastTrailClaim(site,revisit=false){
 const route=window.WildEastExpedition;
 if(!route||!site||!P||mode!=="play"||P.hp<=0||debugTutorialSession)return false;
 const year=Math.floor(elapsed/120),known=route.visited(eastTrailMask,site.index);
 if(revisit?(!known||year-eastTrailSupplyYears[site.index]<3):known)return false;
 if(Math.hypot(P.x-site.x,P.y-site.y)>145)return false;
 const before={mask:eastTrailMask,years:[...eastTrailSupplyYears],score:totalScore,hp:P.hp,sp:P.sp,
  journal:worldEventJournal.slice(),carcasses:carcasses.length};
 const first=!known;
 eastTrailMask|=1<<site.index;
 eastTrailSupplyYears[site.index]=year;
 const points=first?site.score:Math.max(20,Math.round(site.score*.16));
 totalScore+=points;
 P.hp=Math.min(P.maxHp,P.hp+(first?Math.min(24,10+site.index*2):6));
 P.sp=Math.min(P.maxSp||100,P.sp+(first?Math.min(40,18+site.index*3):12));
 const amount=first?site.amount:Math.max(15,Math.floor(site.amount*.45));
 const placed=eastTrailFoodDrop(site,amount);
 worldEventJournal.push({year,at:Date.now(),kind:"east-expedition",
  label:(first?"東部踏破：":"補給再訪：")+site.name+"（"+site.area+"）"});
 worldEventJournal=worldEventJournal.slice(-40);
 if(saveAuto()!==true){
  eastTrailMask=before.mask;eastTrailSupplyYears=before.years;totalScore=before.score;
  P.hp=before.hp;P.sp=before.sp;carcasses.length=before.carcasses;
  worldEventJournal=before.journal;
  notify("東部探索の保存に失敗。報酬を付与せず記録を維持しました");
  return false;
 }
 persistWorldChronicle();
 if(first){
  const cleared=route.count(eastTrailMask);
  // Exactly one earned draw per two distinct stops; roster ledger is idempotent.
  if(cleared%2===0)awardGameplayGachaTicket("east-expedition",cleared/2);
  if(["northwood","ravine","deepcave"].includes(site.id)){
   startleCaveWildlife(P,310,5); // Real nearby wild prey flee through existing collision/AI.
   for(const m of mobs.filter(m=>m.hp>0&&!m.companion&&!m.strongBoss&&!species[m.type]?.prey&&
    Math.hypot(m.x-P.x,m.y-P.y)<320&&!lineBlocked(m,P)).slice(0,2)){
    m.alert=Math.max(Number(m.alert)||0,2.2);m.lastX=P.x;m.lastY=P.y;m.search=Math.max(Number(m.search)||0,1.8);
   }
  }
  window.WildTrophies?.record?.("explore-site",{site:site.id},notify);
 }
 eastArrival={site,points,at:elapsed,actor:P};
 if(first&&eastTrailMask===route.all)notify("東部踏破 8/8");
 else if(!placed)notify("食料を置く空きがありません");
 syncHUD();
 return true;
}

function eastAquaticClaim(site,revisit=false){
 const route=window.WildEastExpedition;
 if(!route||!site?.waterRoute||!P||P.type!=="carp"||P.hp<=0||mode!=="play"||debugTutorialSession)return false;
 if(swimWaterDepth(P.x,P.y)<=.09||Math.hypot(P.x-site.x,P.y-site.y)>105)return false;
 const year=Math.floor(elapsed/120),known=route.waterVisited(eastWaterMask,site.index);
 if(revisit?(!known||year-eastWaterSupplyYears[site.index]<3):known)return false;
 const before={mask:eastWaterMask,years:[...eastWaterSupplyYears],score:totalScore,
  hp:P.hp,sp:P.sp,journal:worldEventJournal.slice(),food:carcasses.length};
 eastWaterMask|=1<<site.index;eastWaterSupplyYears[site.index]=year;
 const points=known?Math.max(20,Math.round(site.score*.16)):site.score;
 totalScore+=points;P.hp=Math.min(P.maxHp,P.hp+(known?6:18));
 P.sp=Math.min(P.maxSp||100,P.sp+(known?12:30));
 const amount=known?Math.max(15,Math.floor(site.amount*.45)):site.amount;
 const placed=eastTrailFoodDrop(site,amount,true);
 worldEventJournal.push({year,at:Date.now(),kind:"east-aquatic",label:(known?"水中補給再訪：":"水域発見：")+site.name});
 worldEventJournal=worldEventJournal.slice(-40);
 if(saveAuto()!==true){
  eastWaterMask=before.mask;eastWaterSupplyYears=before.years;totalScore=before.score;
  P.hp=before.hp;P.sp=before.sp;carcasses.length=before.food;worldEventJournal=before.journal;
  notify("水中探索の保存に失敗。報酬を付与しません");return false;
 }
 persistWorldChronicle();
 if(!known){
  const cleared=route.waterStations.filter(s=>route.waterVisited(eastWaterMask,s.index)).length;
  if(cleared%2===0)awardGameplayGachaTicket("east-aquatic",cleared/2);
  window.WildTrophies?.record?.("explore-site",{site:site.id},notify);
 }
 eastArrival={site,points,at:elapsed,actor:P};
 if(!known&&eastWaterMask===15)notify("水域探索 4/4");
 else if(!placed)notify("食料を置く空きがありません");
 syncHUD();return true;
}

function tryEastTrailSupplies(){
 const route=window.WildEastExpedition;
 if(!route||!P||P.carry||mode!=="play")return false;
 if(P.type==="carp"){
  const site=route.waterReplenishable?.(P,eastWaterMask,eastWaterSupplyYears,Math.floor(elapsed/120));
  return site?eastAquaticClaim(site,true):false;
 }
 const site=route.replenishable(P,eastTrailMask,eastTrailSupplyYears,Math.floor(elapsed/120));
 return site?eastTrailClaim(site,true):false;
}
function tickEastTrail(dt){
 if(!P||P.hp<=0||mode!=="play")return;
 eastTrailClock+=dt;
 if(eastTrailClock<.42)return;
 const tick=eastTrailClock;eastTrailClock=0;
 const route=window.WildEastExpedition;
 if(!route)return;
 route.updateTracks?.(P,mobs,elapsed,weather,waterDepth);
 route.disturbBrush?.(P,mobs,plants,elapsed,visibleShrub);
 // P3: connected eastern habitat encounters run in the live update loop.
 const field=route.fieldStatus?.(P,P.type==="carp"?eastWaterMask:eastTrailMask,weather,Math.floor(elapsed/120));
 if(P.type!=="carp"&&field?.biome&&P.hp>0)
  route.wildlifeResponse?.(P,mobs,species,weather,Math.floor(elapsed/120),lineBlocked);
 if(P.type==="carp"){
  const aquatic=route.aquaticEncounter?.(P,mobs,species,weather,
   (x,y)=>swimWaterDepth(x,y)>.09&&!collides(x,y,15,P,true));
  // Stormy headwater currents tax stamina, not HP or permanent ownership.
  // No double drain on the western river/canal or early aquatic starts.
  if(aquatic?.pressure>=2&&aquatic.wet&&P.hunger>0){
   const current=weather==="THUNDER"?.8:.35;
   P.sp=Math.max(0,P.sp-tick*current*(aquatic.pressure-1));
  }
 }
 if(P.type==="carp"){
  const arrived=route.waterArrival?.(P,eastWaterMask);
  if(arrived)eastAquaticClaim(arrived,false);
 }else{
  const arrival=route.arrival(P,eastTrailMask);
  if(arrival)eastTrailClaim(arrival,false);
 }
 // P3 expedition: weather and actual regional predator AI create a
 // traversable survival encounter, not merely an advisory message. This
 // runs on the same 0.42s clock as route claims and uses existing mobs.
 // Three climates, four habitat bands, and a safe early-game pressure cap.
 const climate=weather==="THUNDER"?"storm":weather==="RAIN"?"rain":
  weather==="SNOW"?"snow":"clear";
 const eastX=P.x,siteIndex=eastX>=12800?7:eastX>=12500?6:
  eastX>=11900?5:eastX>=11000?4:eastX>=10100?3:
  eastX>=9000?2:eastX>=8600?1:0;
 const pressure=siteIndex>=6?3:siteIndex>=4?2:siteIndex>=2?1:0;
 const storm=climate==="storm"||climate==="rain";
 const dangerous=pressure>=2&&(storm||climate==="snow"||siteIndex===7);
 const patrolRadius=pressure>=3?460:pressure>=2?360:270;
 if(eastX>=8400&&P.type!=="carp"&&!P.hidden&&dangerous){
  let aggro=0;
  for(const m of mobs){
   if(aggro>=Math.min(3,pressure)||!m||m.hp<=0||m.companion||
    m.releasedIndividualId||m.strongBoss||species[m.type]?.prey||
    Math.hypot(m.x-P.x,m.y-P.y)>patrolRadius||lineBlocked(m,P))continue;
   // Actual pursuing predators, not cosmetic spawn markers.
   m.alert=Math.max(Number(m.alert)||0,1.5+pressure*.35);
   m.search=Math.max(Number(m.search)||0,1.2+pressure*.3);
   m.lastX=P.x;m.lastY=P.y;
   aggro++;
  }
 }
 // Storms affect travel across the ravine and headwater, while snow affects
 // the summit. Avoid compounding damage on a first-level random spawn.
 if(eastX>=8400&&P.type!=="carp"&&P.hunger>0&&pressure>=2){
  const exposure=climate==="storm"&&siteIndex>=4?1.1:
   climate==="rain"&&siteIndex===4?.55:
   climate==="snow"&&siteIndex>=6?.85:0;
  if(exposure>0)P.sp=Math.max(0,P.sp-tick*exposure);
 }
 // P3 eastern survival circuit: risk and NPC pressure use the same world XY
 // as the 2D/3D route posts. No new ownership, death or save-schema fields.
 const gorge=!!(MOUNTAIN?.gorge&&P.x>10950&&P.x<11600&&
  Math.abs(P.y-MOUNTAIN.center(P.x))<380);
 const snowDepth=Number(MOUNTAIN?.snowCover?.(P.x,P.y))||0;
 const snowy=snowDepth>.54&&P.x>=MOUNTAIN.SUMMIT_START;
 const wet=weather==="RAIN"||weather==="THUNDER";
 const headwater=P.x>12030&&P.x<12600&&P.y>2950&&P.y<3500;
 const cave=P.x>12920&&P.y>3510&&P.y<4160;
 const waterRisk=headwater&&wet;
 const caveRisk=cave&&(weather==="THUNDER"||Math.floor(elapsed/120)>=25);
 const drenched=gorge&&wet;
 const hazard=drenched||snowy||waterRisk||caveRisk;
 if(hazard&&P.hunger>0){
  const drain=drenched?1.55:snowy?1+snowDepth*.85:waterRisk?1.3:1.05;
  P.sp=Math.max(0,P.sp-tick*drain);
 }
 // In rain the headwater attracts wildlife; in the late cave, predators
 // investigate a live player using existing pursuit/search AI, not fake spawns.
 if((waterRisk||caveRisk)&&P.hp>0&&!P.hidden){
  const radius=caveRisk?390:280;
  let pressured=0;
  for(const m of mobs){
   if(pressured>=3)break;
   if(!m||m.hp<=0||m.companion||m.strongBoss||
      species[m.type]?.prey||Math.hypot(m.x-P.x,m.y-P.y)>radius||
      lineBlocked(m,P))continue;
   m.alert=Math.max(Number(m.alert)||0,caveRisk?2.6:1.4);
   m.lastX=P.x;m.lastY=P.y;
   m.search=Math.max(Number(m.search)||0,caveRisk?2.3:1.2);
   pressured++;
  }
 }
 if(elapsed-eastTrailHazardNoticeAt>28){
  if(P.type==="carp"&&P.x>=8200&&wet){
   eastTrailHazardNoticeAt=elapsed;
   notify("東部水路：増水で流れが速い。水中補給地点へ進み、水棲の敵を警戒",3);
  }else if(hazard&&P.type!=="carp"){
   eastTrailHazardNoticeAt=elapsed;
   notify(drenched?"渓谷の雨で足場が滑る。橋を越えて水源へ":
    snowy?"雪山の冷気でスタミナ消耗。洞窟前に補給":
    waterRisk?"水源の増水で持久力を消耗。周辺の獣にも注意":
    "洞窟の強敵が接近。遮蔽物を使い、補給地点へ戻れる",3);
  }
 }
}
// Presentation reads the original discovery/earned arrays. It cannot award a
// perk, alter player movement or add a field to an existing save.
function wreckDiscoveryCopy(site,found,earned,english){
 const perk=site?.seaWreck?DISCOVERY_PERKS[site.id]:null;
 if(!perk)return null;
 return {
  name:english?(site.nameEn||site.name):site.name,
  status:earned?(english?"Perk earned":"報酬獲得済み"):found?(english?"Discovered":"発見済み"):(english?"Undiscovered":"未発見"),
  benefit:english?(perk.enDesc||perk.description):perk.description
 };
}
function localWreckDiscovery(site){
 return wreckDiscoveryCopy(site,discoveredSites.includes(site.id),earnedDiscoveries.includes(site.id),window.WildI18n?.locale==="en");
}
function drawWreckDiscovery(){
 if(mode!=="play"||!P||P.hp<=0||P.flying||P._ufoAbducting||P._ufoAbducted||
    (P.jumpHeight||0)>18||window.WildTornado?.captured(P)||
    weather==="WIND"||weather==="THUNDER"||(window.WildCoast?.depth(P.x,P.y)||0)<.6)return;
 let nearest=null,best=390;
 for(const site of EXPLORE_SITES)if(site.seaWreck){
  const d=dist(P,site);
  if(d<best&&!lineBlocked(P,site)){nearest=site;best=d;}
 }
 if(!nearest)return;
 // Don't draw a tempting reward card during an unsafe approach.
 if(window.WildMarine?.wreckApproach?.(P,weather)?.caution)return;
 const p=projectGroundLabel(nearest.x,nearest.y,94);
 if(p.x<24||p.x>vw-24||p.y<48||p.y>vh-47)return;
 const copy=localWreckDiscovery(nearest),earned=earnedDiscoveries.includes(nearest.id);
 const headline=copy.name+"｜"+copy.status;
 ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 11px sans-serif";
 const width=clamp(Math.ceil(Math.max(ctx.measureText(headline).width,ctx.measureText(copy.benefit).width))+18,100,Math.min(270,vw-18));
 const x=clamp(p.x,width/2+5,vw-width/2-5),y=p.y;
 ctx.fillStyle="rgba(8,25,34,.84)";ctx.fillRect(x-width/2,y-13,width,34);
 ctx.fillStyle=earned?"#9eebc5":"#bce3ff";
 ctx.fillRect(x-width/2,y-13,2,34);
 ctx.fillText(headline,x,y-4,width-12);
 ctx.fillStyle="#f0f9fd";ctx.fillText(copy.benefit,x,y+11,width-12);
 ctx.restore();
}
function drawEastTrailScreenMarkers(){
 const route=window.WildEastExpedition;
 if(!route||!P||mode!=="play")return;
 const water=P.type==="carp",stations=water?route.waterStations:route.stops;
 if(!water&&P.x<stations[0].x-370)return;
 let nearest=null,best=370;
 for(const site of stations){
  const d=Math.hypot(site.x-P.x,site.y-P.y);
  if(d<best&&!lineBlocked(P,site)){nearest=site;best=d;}
 }
 if(!nearest)return;
 const p=projectGroundLabel(nearest.x,nearest.y,65);
 if(p.x<38||p.x>vw-38||p.y<52||p.y>vh-30)return;
 const known=water?route.waterVisited(eastWaterMask,nearest.index):route.visited(eastTrailMask,nearest.index);
 const age=eastArrival?.actor===P&&eastArrival.site===nearest?elapsed-eastArrival.at:Infinity;
 const arriving=age>=0&&age<1.8;
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.font="600 11px sans-serif";ctx.lineJoin="round";ctx.lineWidth=2.8;ctx.strokeStyle="#14221c";
 const caption=localizedCanvasLabel(nearest.name)+(arriving?"  +"+eastArrival.points:"");
 localizedCanvasText(ctx,"strokeText",caption,p.x,p.y-8);
 ctx.fillStyle=known?"#c3ecd1":water?"#b6eaf3":"#ffe5a3";
 localizedCanvasText(ctx,"fillText",caption,p.x,p.y-8);
 if(arriving){
  const ground=projectGroundLabel(nearest.x,nearest.y);
  const t=age/1.8;
  ctx.globalAlpha=1-t;ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(ground.x,ground.y,9+t*27,4+t*10,0,0,TWO);ctx.stroke();
 }
 ctx.restore();
}

const CLAN_NAMES=["霞町の野犬","桜坂の群れ","蔦ヶ丘のイノシシ","白鷺の獣群","朝霧川のカラス","楠の森の群れ","汐浜の野犬","潮見の水鳥"];
function initialEcology(){
 const prey=[31,28,43,36,48,59,23,39],predators=[10,13,12,15,8,9,16,9];
 return prey.map((n,i)=>({prey:n,predators:predators[i],food:55+(i%3)*13,pressure:0,dominance:i%2,events:0}));
}
let ecology=initialEcology(),ecologyClock=0,ecologyNews="生態系は変化し続けている";
let worldEventJournal=[]; // Factual, bounded events stored inside SAVE_SCHEMA2 snapshots.
let trophySurveyClock=0; // Runtime-only, no SAVE_SCHEMA2 or ownership changes.
// Hungry wild predators actively follow carcass scent across the existing terrain.
// The existing scavenging routine performs the actual eating once they arrive.
function seekWildCarcasses(){
 if(!P||!Array.isArray(mobs)||!Array.isArray(carcasses))return 0;
 let seekers=0;
 for(const m of mobs){
  if(seekers>=3)break;
  if(!m||m.hp<=0||m.companion||m.releasedIndividualId||m.strongBoss||species[m.type]?.prey||
    m.feedClaimToken&&m.feedClaimUntil>elapsed)continue;
  if(m.hp>=m.maxHp*.78||(m.alert||0)>0||(m.flee||0)>0||(m.stun||0)>0)continue;
  if(Math.hypot(m.x-P.x,m.y-P.y)<230)continue;
  let target=null,best=500;
  for(const c of carcasses){
   if(c.type!=="corpse"||c.ttl<=0||c.amount<5||
    c.claimedBy&&c.claimUntil>elapsed&&c.claimedBy!==m.feedClaimToken)continue;
   const d=Math.hypot(c.x-m.x,c.y-m.y);
   if(d<best&&d>Math.max(55,m.r+32)&&!lineBlocked(m,c)){target=c;best=d;}
  }
  if(!target)continue;
  const dx=(target.x-m.x)/best,dy=(target.y-m.y)/best;
  const stride=Math.min(72,best-Math.max(40,m.r+24));
  const nx=m.x+dx*stride,ny=m.y+dy*stride;
  if(stride<=0||nx<40||ny<40||nx>WORLD.w-40||ny>WORLD.h-40)continue;
  if(collides(nx,ny,m.r)||waterBlocksLand(nx,ny))continue;
  m.x=nx;m.y=ny;m.dir=Math.atan2(dy,dx);
  m.scavengeCooldown=Math.max(m.scavengeCooldown||0,1.5);
  seekers++;
 }
 return seekers;
}
// Wild scavengers consume actual carcasses, recover health, and deplete resources.
// Released veterans retain their unique behavior; this never creates extra NPCs.
function forageWildCarcasses(){
 if(!Array.isArray(carcasses)||!Array.isArray(mobs)||!P)return 0;
 let meals=0;
 for(const m of mobs){
  if(meals>=3)break;
  if(m.hp<=0||m.releasedIndividualId||m.companion||m.strongBoss||species[m.type]?.prey)continue;
  if(m.hp>=m.maxHp*.92||Math.hypot(m.x-P.x,m.y-P.y)<170)continue;
  const food=carcasses.find(c=>c.type==="corpse"&&c.ttl>0&&c.amount>=5&&
   !(c.claimedBy&&c.claimUntil>elapsed&&c.claimedBy!==m.feedClaimToken)&&
   Math.hypot(c.x-m.x,c.y-m.y)<Math.max(75,m.r+45)&&!lineBlocked(m,c));
  if(!food)continue;
  const bite=Math.min(food.amount,Math.max(5,Math.round(m.maxHp*.035)));
  food.amount-=bite;m.hp=Math.min(m.maxHp,m.hp+Math.max(3,Math.round(bite*.65)));
  m.feedAfterKill=Math.max(m.feedAfterKill||0,3);
  if(food.amount<=0){const index=carcasses.indexOf(food);if(index>=0)carcasses.splice(index,1);}
  const region=regionAt(m.x,m.y);
  if(ecology[region])ecology[region].food=clamp(ecology[region].food-1,10,94);
  meals++;
 }
 return meals;
}
// Grazing is performed by existing living herbivores, not by spawning food or NPCs.
// Three grazers per ecology tick prevents a herd from consuming every berry at once.
function forageWildPlants(){
 if(!P||!Array.isArray(carcasses)||!Array.isArray(mobs))return 0;
 let grazed=0;
 for(const m of mobs){
  if(grazed>=3)break;
  if(!m||m.hp<=0||m.releasedIndividualId||m.companion||m.strongBoss)continue;
  if(!species[m.type]?.prey&&!["deer","zebra","giraffe","boar","elephant","mountainGoat","rabbit","hedgehog"].includes(m.type))continue;
  if(Math.hypot(m.x-P.x,m.y-P.y)<95||(m.alert||0)>0||(m.flee||0)>0)continue;
  const food=carcasses.find(c=>c.type==="berries"&&c.amount>0&&c.ttl>0&&
   Math.hypot(c.x-m.x,c.y-m.y)<Math.max(70,m.r+38)&&!lineBlocked(m,c));
  if(!food)continue;
  const bite=Math.min(food.amount,5+Math.round(m.r*.16));
  food.amount-=bite;
  m.hp=Math.min(m.maxHp,m.hp+Math.max(1,Math.round(bite*.4)));
  m.feedAfterKill=Math.max(m.feedAfterKill||0,1.8);
  if(food.amount<=0){const index=carcasses.indexOf(food);if(index>=0)carcasses.splice(index,1);}
  const region=regionAt(m.x,m.y);
  if(ecology[region])ecology[region].food=clamp(ecology[region].food-1,10,94);
  grazed++;
 }
 return grazed;
}
// Actual wildlife migration: hungry herds travel across district borders.
// This operates on existing living NPCs only, never on owned/released animals.
function migrateLivingHerds(){
 if(!P||!Array.isArray(mobs)||!Array.isArray(ecology))return 0;
 let moved=0;
 const targets=[];
 for(let i=0;i<ecology.length;i++){
  const home=ecology[i];
  if(!home||home.food>=39||home.prey<=9)continue;
  const neighbors=(i<5?[i-1,i+1,i+5]:[i-5,i-1,i+1]).filter(j=>j>=0&&j<ecology.length);
  const dest=neighbors.sort((a,b)=>(ecology[b]?.food||0)-(ecology[a]?.food||0))[0];
  if(dest==null||!ecology[dest]||ecology[dest].food-home.food<16)continue;
  targets.push({from:i,to:dest});
 }
 for(const route of targets){
  if(moved>=5)break;
  const herd=mobs.filter(m=>m&&m.hp>0&&species[m.type]?.prey&&!m.releasedIndividualId&&!m.companion&&
   !m.strongBoss&&regionAt(m.x,m.y)===route.from&&dist(m,P)>210).slice(0,3);
  for(const m of herd){
   if(moved>=5)break;
   // Sample a reachable point within the destination district.
   let best=null,bestD=Infinity;
   for(let x=360;x<WORLD.w-300;x+=420)for(let y=350;y<WORLD.h-300;y+=420){
    if(regionAt(x,y)!==route.to)continue;
    const d=Math.hypot(x-m.x,y-m.y);
    if(d<bestD){best={x,y};bestD=d;}
   }
   if(!best)continue;
   const dx=best.x-m.x,dy=best.y-m.y,d=Math.hypot(dx,dy);
   if(d<1)continue;
   const stride=Math.min(65,d),nx=m.x+dx/d*stride,ny=m.y+dy/d*stride;
   if(nx<40||ny<40||nx>WORLD.w-40||ny>WORLD.h-40||
      collides(nx,ny,m.r)||waterBlocksLand(nx,ny))continue;
   m.x=nx;m.y=ny;m.dir=Math.atan2(dy,dx);
   m.flee=Math.max(m.flee||0,.45);
   m.fleeThreatX=m.x-dx/d*160;m.fleeThreatY=m.y-dy/d*160;
   m.migrationRegion=route.to;
   moved++;
  }
 }
 return moved;
}
function simulateEcology(dt){
 ecologyClock+=dt;if(ecologyClock<15)return;
 const tick=Math.min(6,Math.floor(ecologyClock/15));ecologyClock-=tick*15;
 for(let step=0;step<tick;step++)for(let i=0;i<ecology.length;i++){
  const e=ecology[i],oldPrey=e.prey,oldDominance=e.dominance;
  const growing=e.food>35&&e.prey<85?1+Math.floor((e.food-35)/35):0;
  const hunted=Math.min(e.prey,Math.floor(e.predators/8)+(e.pressure>2?1:0));
  e.prey=clamp(e.prey+growing-hunted,4,86);
  // World-year seasons and disasters change actual regional carrying capacity.
  // No new save keys: prey/predator/food remain in the existing 8-district
  // ecology array and therefore survive old SAVE_SCHEMA2 restoration.
  const era=window.WildEraEcology?.state?.(i,elapsed/120);
  const season=window.WildWorldClock?.at?.(elapsed)?.seasonIndex??-1;
  const snow=window.WildWorldClock?.snowpackAt?.(elapsed)??0;
  const foodMultiplier=era?.food??1;
  const drought=foodMultiplier<.85, winter=season===0;
  const seasonalGrowth=winter?-2:season===1?2:season===2?1:0;
  const weatherLoss=(weather==="THUNDER"||weather==="SNOW")?1:0;
  e.food=clamp(e.food+2-Math.floor(e.prey/22)+seasonalGrowth-(drought?2:0)-weatherLoss-Math.round(snow*2),10,94);
  if(era?.animals<.86&&e.prey>12)e.prey=Math.max(4,e.prey-1);
  const foodSupported=e.prey>=e.predators*1.6;
  e.predators=clamp(e.predators+(foodSupported&&step%2===0?1:0)-(!foodSupported?1:0),3,31);
  e.pressure=clamp(e.pressure+(e.prey<oldPrey?1:-1),0,5);
  if(e.pressure>=4&&(e.events+step+i)%3===0){
   e.dominance=(e.dominance+1)%3;e.pressure=0;e.events++;
  }
  if(oldDominance!==e.dominance)ecologyNews=districts[i]+"：群れの勢力が交代";
 }
 // Hungry predators approach carcasses before the existing scavenging/eating pass.
 seekWildCarcasses();
 forageWildCarcasses();
 forageWildPlants();
 migrateLivingHerds();
 // Real inter-district migration: animals leave low-food regions for neighboring
 // higher-food ones. This is population movement, not spawning/teleporting NPCs:
 // live local animals are retained; the destination's future birth pool rises.
 // Transfers are bounded and happen only once per 15-second ecology tick.
 for(let i=0;i<ecology.length;i++){
  const source=ecology[i];
  if(source.food>=31||source.prey<=8)continue;
  const candidates=(i<5?[i-1,i+1,i+5]:[i-5,i-1,i+1])
   .filter(j=>j>=0&&j<ecology.length&&j!==i);
  let best=-1,benefit=12;
  for(const j of candidates){
   const dest=ecology[j];
   const era=window.WildEraEcology?.state?.(j,elapsed/120);
   const food=dest.food*(era?.food??1);
   const diff=food-source.food;
   if(diff>benefit&&dest.prey<78){benefit=diff;best=j;}
  }
  if(best<0)continue;
  const migrating=Math.min(3,Math.floor((31-source.food)/7)+1,source.prey-7,86-ecology[best].prey);
  if(migrating<=0)continue;
  source.prey-=migrating;ecology[best].prey+=migrating;
  source.pressure=clamp(source.pressure+1,0,5);
  ecologyNews=districts[i]+"から"+districts[best]+"へ獣群が移動";
 }
}

const SAFE_DEN={x:1860,y:1170,r:90}; // Legacy location; saved data is unchanged.

const DEN_PATTERNS=[
 {id:"thicket",name:"草陰のねぐら",x:1890,y:1540,kind:"grass"},
 {id:"grove",name:"森の深い草むら",x:1490,y:4410,kind:"forest"},
 {id:"ruin",name:"崩れた塀の陰",x:5460,y:1650,kind:"ruin"},
 {id:"factory",name:"廃工場の裏庭",x:4690,y:4320,kind:"yard"},
 {id:"reeds",name:"水路脇の葦原",x:6920,y:4550,kind:"reeds"},
 {id:"roof",name:"高台の屋上",x:3460,y:1350,kind:"roof"},
 // Shared pantry access also exists for players born in the eastern wilderness.
 {id:"northwood",name:"原生林のねぐら",x:9510,y:2020,kind:"forest"},
 {id:"foothill",name:"山麓の岩陰",x:9870,y:3940,kind:"grass"},
 {id:"ravine",name:"渓谷の避難場所",x:11390,y:3510,kind:"grass"},
 {id:"alpine",name:"雪山の岩陰",x:12230,y:3950,kind:"grass"}
];
let denSites=[];
function nearDenLocation(x,y,r=255){return denSites.some(q=>Math.hypot(x-q.x,y-q.y)<r);}
function denAtActor(actor=P){
 if(!actor)return null;
 return denSites.find(q=>Math.abs((actor.groundZ||0)-q.z)<10&&Math.hypot(actor.x-q.x,actor.y-q.y)<=denRadius()+16)||null;
}
function closestDen(actor=P,groundOnly=false){
 if(!actor)return denSites[0]||SAFE_DEN;
 const sites=denSites.filter(q=>!groundOnly||q.z===0);
 const choices=sites.length?sites:denSites;
 return choices.reduce((best,q)=>{
  const score=Math.hypot(actor.x-q.x,actor.y-q.y)+(Math.abs((actor.groundZ||0)-q.z)>12?180:0);
  const old=best?Math.hypot(actor.x-best.x,actor.y-best.y)+(Math.abs((actor.groundZ||0)-best.z)>12?180:0):Infinity;
  return score<old?q:best;
 },null)||SAFE_DEN;
}
function initializeDenSites(){
 if(denSites.length)return denSites;
 const sites=[];
 for(const p of DEN_PATTERNS){
  if(p.kind==="roof"){
   const roofs=buildings.filter(b=>!b.interior&&b.roofZ>=26&&b.roofZ<=44&&b.w>=125&&b.h>=105&&
     !buildingOverlapsWater(b.x,b.y,b.w,b.h)&&
     !sites.some(q=>Math.hypot(q.x-b.x-b.w*.5,q.y-b.y-b.h*.5)<680))
     .sort((a,b)=>Math.hypot(a.x+a.w*.5-p.x,a.y+a.h*.5-p.y)-Math.hypot(b.x+b.w*.5-p.x,b.y+b.h*.5-p.y));
   if(roofs.length){const b=roofs[0];sites.push({...p,x:b.x+b.w*.5,y:b.y+b.h*.5,z:b.roofZ,r:65});}
   continue;
  }
  let found=null;
  for(const radius of [0,65,125,190,260,340,430]){
   for(let j=0;j<(radius===0?1:16);j++){
    const a=j*Math.PI/8,x=p.x+Math.cos(a)*radius,y=p.y+Math.sin(a)*radius;
    if(x<100||y<100||x>WORLD.w-100||y>WORLD.h-100||collides(x,y,54)||
       roadsX.some(road=>Math.abs(road-x)<102)||roadsY.some(road=>Math.abs(road-y)<96)||
       sites.some(q=>Math.hypot(q.x-x,q.y-y)<710))continue;
    found={...p,x,y,z:0,r:72};break;
   }
   if(found)break;
  }
  if(found)sites.push(found);
 }
 denSites=sites;
 return denSites;
}
function ensureDenCover(){
 for(const site of denSites){
  if(site.z>0||plants.some(q=>q.denSite===site.id))continue;
  for(let j=0;j<10;j++){
   const angle=j*TWO/10+.31,spread=122+(j%3)*17;
   const x=site.x+Math.cos(angle)*spread,y=site.y+Math.sin(angle)*spread;
   if(j===2||j===3||collides(x,y,38)||waterBlocksLand(x,y))continue;
   plants.push({x,y,r:47+(j%4)*5,type:2,phase:j*.93,hue:.24,denSite:site.id});
  }
  if(!plants.some(q=>q.denSite===site.id)&&!collides(site.x+76,site.y+30,24))
   plants.push({x:site.x+76,y:site.y+30,r:48,type:2,phase:1.1,denSite:site.id});
 }
}

const DEN_CAP=200, DEN_MAX_LEVEL=3, DEN_COSTS={2:60,3:120};
const FOOD_BALANCE={meat:{satiety:1.5,healing:.5,stash:1.5},berries:{satiety:.6,healing:.08,stash:.6}};
function foodName(c){return c?.type==="berries"?"食草":c?.seaCatch==="fish"?"小魚":c?.seaCatch==="crab"?"カニの身":c?.seaCatch==="octopus"?"タコの身":"肉"}
function foodBalance(c){return FOOD_BALANCE[c?.type==="berries"?"berries":"meat"]}
let denStash=0,denLevel=1,denStores={meat:0,berries:0,legacy:0};
function normalizeDenStores(raw,legacy=0){
 const out={meat:0,berries:0,legacy:0};let remaining=denCapacity();
 if(!raw||typeof raw!=="object"||Array.isArray(raw)){out.legacy=clamp(Math.round(Number(legacy)||0),0,remaining);return out}
 for(const key of ["meat","berries","legacy"]){
  const n=Number(raw[key]);out[key]=Math.min(remaining,Number.isFinite(n)?Math.max(0,Math.round(n)):0);remaining-=out[key];
 }
 return out;
}
// Every shelter in the current world accesses one shared pantry. The legacy
// per-species and SAVE_SCHEMA2 stores remain readable, never overwritten on load.
const SHARED_DEN_KEY="wild-reclaim-shared-den-v1";
const SHARED_DEN_BACKUP_KEY="wild-reclaim-shared-den-last-good-v1";
let denMeatLots=[];
// Freeze pantry changes, but allow independent world actions with the old pantry mirror.
let pantrySaveConflict=false;
function normalizeMeatLots(raw,meatPoints){
 const lots=[],target=Math.max(0,Math.round(Number(meatPoints)||0));let remaining=target;
 if(Array.isArray(raw))for(const part of raw.slice(0,80)){
  if(!part||typeof part!=="object"||!Number.isFinite(Number(part.points))||remaining<=0)continue;
  const points=Math.min(remaining,Math.max(0,Math.round(Number(part.points))));
  if(points<=0)continue;
  const animalType=typeof part.animalType==="string"&&part.animalType.length<64?part.animalType:null;
  lots.push({animalType,points});remaining-=points;
 }
 if(remaining>0)lots.push({animalType:null,points:remaining}); // legacy meat, never lost
 return lots;
}
function readSharedDen(){
 try{
  const raw=localStorage.getItem(SHARED_DEN_KEY);
  if(!raw)return null;
  const v=JSON.parse(raw);
  if(v?.version!==1||!v.stores||typeof v.stores!=="object"||Array.isArray(v.stores))return null;
  // Reject damaged quantities before they can be normalized into free or lost food.
  if(!["meat","berries","legacy"].every(k=>Number.isSafeInteger(v.stores[k])&&v.stores[k]>=0))return null;
  if(!Array.isArray(v.meatLots)||v.meatLots.length>80||!v.meatLots.every(part=>
   part&&typeof part==="object"&&Number.isSafeInteger(part.points)&&part.points>0&&
   (part.animalType==null||(typeof part.animalType==="string"&&part.animalType.length<64))))return null;
  if(v.meatLots.reduce((sum,part)=>sum+part.points,0)!==v.stores.meat)return null;
  return v;
 }catch(_){return null}
}
function restoreSharedDen(){
 pantrySaveConflict=false;
 // A damaged durable pantry is not an empty pantry. Preserve its raw bytes
 // and stop the session from silently treating older world food as authoritative.
 let rawPantry;
 try{rawPantry=localStorage.getItem(SHARED_DEN_KEY)}
 catch(_){pantrySaveConflict=true;notify("食料庫を読み込めません。保存データを保護するため食料操作を控えてください");return false}
 const shared=readSharedDen();
 if(rawPantry!==null&&!shared){
  // Recover only when an independently verified backup agrees exactly with
  // the last valid world snapshot. Never guess which divergent copy is newer.
  try{
   const backupRaw=localStorage.getItem(SHARED_DEN_BACKUP_KEY);
   const backup=backupRaw?JSON.parse(backupRaw):null;
   const world=getAutoSnapshot();
   const stores=world?.denStores;
   const validBackup=backup?.version===1&&backup.stores&&
    ["meat","berries","legacy"].every(k=>Number.isSafeInteger(backup.stores[k])&&backup.stores[k]>=0)&&
    Array.isArray(backup.meatLots)&&backup.meatLots.length<=80&&
    backup.meatLots.every(part=>part&&Number.isSafeInteger(part.points)&&part.points>0&&
      (part.animalType==null||(typeof part.animalType==="string"&&part.animalType.length<64)))&&
    backup.meatLots.reduce((sum,part)=>sum+part.points,0)===backup.stores.meat;
   const worldMatches=stores&&["meat","berries","legacy"].every(k=>
    Number.isSafeInteger(stores[k])&&stores[k]===backup?.stores?.[k]);
   if(validBackup&&worldMatches){
    // Keep corrupt bytes for JSON export; a failed write must not lose evidence.
    const damagedKey="wild-reclaim-shared-den-damaged-v1";
    localStorage.setItem(damagedKey,rawPantry);
    if(localStorage.getItem(damagedKey)!==rawPantry)throw Error("damaged pantry archive failed");
    localStorage.setItem(SHARED_DEN_KEY,backupRaw);
    if(localStorage.getItem(SHARED_DEN_KEY)!==backupRaw)throw Error("pantry restore failed");
    denLevel=clamp(Math.max(1,Math.round(Number(backup.level)||1)),1,DEN_MAX_LEVEL);
    denStores=normalizeDenStores(backup.stores,0);
    denMeatLots=normalizeMeatLots(backup.meatLots,denStores.meat);
    syncDenStash();
    notify("食料庫を検証済みバックアップから復旧しました");
    return true;
   }
  }catch(error){console.warn("WILD RECLAIM: pantry recovery withheld",error)}
  pantrySaveConflict=true; // Keep the damaged pantry and world save untouched until verified recovery.
  notify("食料庫データが破損しています。上書きせずJSONバックアップを確認してください");
  return false;
 }
 if(shared){
  // The shared pantry is a separate durable key. After a crash between its
  // write and the world autosave, the last verified world snapshot wins.
  const world=getAutoSnapshot();
  const worldStores=world?.denStores;
  const validWorld=worldStores&&["meat","berries","legacy"].every(
   k=>Number.isSafeInteger(worldStores[k])&&worldStores[k]>=0);
  const mismatch=validWorld&&["meat","berries","legacy"].some(
   k=>worldStores[k]!==shared.stores[k]);
  if(mismatch){
   pantrySaveConflict=true;
   // Do not destroy either copy. Keep the durable pantry and surface the
   // disagreement rather than silently changing food during Continue.
   denLevel=clamp(Math.max(1,Math.round(Number(shared.level)||1)),1,DEN_MAX_LEVEL);
   denStores=normalizeDenStores(shared.stores,0);
   denMeatLots=normalizeMeatLots(shared.meatLots,denStores.meat);
   syncDenStash();
   notify("世界セーブと食料庫の数量が一致しません。JSONバックアップを保存して確認してください");
   return true;
  }
  denLevel=clamp(Math.max(1,Math.round(Number(shared.level)||1)),1,DEN_MAX_LEVEL);
  denStores=normalizeDenStores(shared.stores,0);
  denMeatLots=normalizeMeatLots(shared.meatLots,denStores.meat);
  syncDenStash();
  return true;
 }
 denMeatLots=normalizeMeatLots([],denStores.meat);
 return false;
}
function saveSharedDen(){
 if(pantrySaveConflict){notify("世界セーブと食料庫が不一致です。保存せずJSONバックアップを確認してください");return false;}
 const lots=normalizeMeatLots(denMeatLots,denStores.meat);
 // Refuse to persist an inconsistent in-memory pantry; normalization must not mint or erase food.
 if(!denStores||!["meat","berries","legacy"].every(k=>Number.isSafeInteger(denStores[k])&&denStores[k]>=0)||
    !Array.isArray(denMeatLots)||denMeatLots.length>80||
    !denMeatLots.every(part=>part&&Number.isSafeInteger(part.points)&&part.points>0&&
      (part.animalType==null||(typeof part.animalType==="string"&&part.animalType.length<64)))||
    denMeatLots.reduce((sum,part)=>sum+part.points,0)!==denStores.meat||
    ["meat","berries","legacy"].reduce((sum,k)=>sum+denStores[k],0)>denCapacity()){
  notify("食料庫の数量が不正です。保存せずJSONバックアップを確認してください");return false;
 }
 const next=JSON.stringify({version:1,level:denLevel,stores:denStores,meatLots:lots,updatedAt:Date.now()});
 let previousRaw=null,previousRead=false;
 try{
  // A corrupted or inaccessible authoritative pantry must never be silently
  // replaced with a reconstructed/empty one during eating or withdrawal.
  previousRaw=localStorage.getItem(SHARED_DEN_KEY);
  previousRead=true;
  if(previousRaw!==null){
   let previous;
   try{previous=JSON.parse(previousRaw)}catch(_){throw Error("pantry JSON damaged")}
   if(!previous||previous.version!==1||!previous.stores||
      typeof previous.stores!=="object"||Array.isArray(previous.stores)||
      !["meat","berries","legacy"].every(k=>Number.isSafeInteger(previous.stores[k])&&previous.stores[k]>=0)||
      !Array.isArray(previous.meatLots))throw Error("pantry data damaged");
  }
  // Keep the last verified pantry bytes before replacing the authoritative key.
  // If the device stops during a write, this independent copy remains available.
  if(previousRaw!==null){
   const verified=readSharedDen();
   if(!verified)throw Error("pantry validation failed");
   localStorage.setItem(SHARED_DEN_BACKUP_KEY,previousRaw);
   if(localStorage.getItem(SHARED_DEN_BACKUP_KEY)!==previousRaw)throw Error("pantry backup mismatch");
  }
  // A write can succeed but its readback can fail (quota, storage eviction,
  // browser interruption). Keep the last verified bytes available for recovery.
  localStorage.setItem(SHARED_DEN_KEY,next);
  if(localStorage.getItem(SHARED_DEN_KEY)!==next)throw Error("pantry readback mismatch");
  denMeatLots=lots;return true;
 }catch(error){
  // Restore only a failed write we can identify. Never overwrite a newer unrelated save.
  if(previousRead)try{
   const current=localStorage.getItem(SHARED_DEN_KEY);
   if(current===next){
    if(previousRaw===null)localStorage.removeItem(SHARED_DEN_KEY);
    else localStorage.setItem(SHARED_DEN_KEY,previousRaw);
    if(localStorage.getItem(SHARED_DEN_KEY)!==previousRaw)throw Error("pantry rollback readback failed");
   }else if(current!==previousRaw){
    pantrySaveConflict=true;
   }
  }catch(rollbackError){
   pantrySaveConflict=true;
   console.warn("WILD RECLAIM: pantry rollback failed",rollbackError);
  }
  console.warn("WILD RECLAIM: pantry write rejected; previous durable copy retained when possible",error);
  notify("共通食料庫を保存できません。JSONバックアップを確認してください");
  return false;
 }
}
function meatSizeName(points){
 return points>=55?"特大":points>=32?"大":points>=16?"中":"小";
}
function denMeatListText(){
 const groups=new Map();
 for(const part of denMeatLots){
  const type=part.animalType||"旧備蓄",name=part.animalType?(animals[type]?.name||STRONG_NAMES[type]||type):"以前の肉";
  const found=groups.get(type)||{name,points:0,count:0};
  found.points+=part.points;found.count++;groups.set(type,found);
 }
 return [...groups.values()].map(x=>x.name+" "+x.points+"pt（"+x.count+"塊）").join(" / ")||"肉の備蓄なし";
}
function takeMeatFromDen(){
 if(mode!=="inventory"||!P||!atDen()||P.carry)return false;
 if(denStores.meat<=0){notify("巣に肉がありません");return false}
 denMeatLots=normalizeMeatLots(denMeatLots,denStores.meat);
 // Prefer a complete portable cut (up to 60pt) before splitting a larger carcass.
 // This makes stored prey sizes meaningful and avoids fragmenting large trophies.
 const portable=denMeatLots.map((p,i)=>({i,points:p.points})).filter(p=>p.points>0&&p.points<=60);
 const idx=portable.length?portable.reduce((best,p)=>p.points>best.points?p:best).i
  :denMeatLots.reduce((best,p,i,a)=>p.points>(a[best]?.points||0)?i:best,0);
 const item=denMeatLots[idx],points=Math.min(item.points,60);
 if(!points)return false;
 const beforeLots=denMeatLots.map(p=>({...p})),beforeMeat=denStores.meat;
 denStores.meat-=points;item.points-=points;
 if(item.points<=0)denMeatLots.splice(idx,1);
 syncDenStash();
 P.carry={type:"meat",animalType:item.animalType,amount:Math.max(.01,Number((points/FOOD_BALANCE.meat.stash).toFixed(2)))};
 if(!saveDenStash()){
  P.carry=null;
  denStores.meat=beforeMeat;
  denMeatLots=beforeLots;
  syncDenStash();
  notify("食料庫の保存に失敗したため、肉は取り出していません");
  return false;
 }
 // The pantry and carried item must agree with the durable world snapshot.
 // On autosave failure, restore the pantry before allowing another withdrawal.
 if(saveAuto()!==true){
  P.carry=null;
  denStores.meat=beforeMeat;denMeatLots=beforeLots;syncDenStash();
  if(!saveDenStash())notify("肉の取り出しを取り消しましたが食料庫の復元保存に失敗。JSONバックアップを確認してください");
  else notify("世界セーブに失敗したため、肉の取り出しを取り消しました");
  renderDenInventory();syncHUD();return false;
 }
 renderDenInventory();syncHUD();
 notify("共通食料庫から"+meatSizeName(points)+"の肉 "+points+"ptを取り出した");
 return true;
}
function syncDenStash(){denStash=denStores.meat+denStores.berries+denStores.legacy;return denStash}
function loadDenStores(animal){
 let old=0;try{old=Number(localStorage.getItem("wild-reclaim-den-v1-"+animal))||0}catch(_){}
 try{const raw=localStorage.getItem("wild-reclaim-den-stores-v1-"+animal);if(raw){const v=JSON.parse(raw);if(v&&typeof v==="object"&&!Array.isArray(v))return normalizeDenStores(v,old)}}catch(_){}
 return normalizeDenStores(null,old);
}
const TERRITORY_POSTS=[{x:1410,y:1170,name:"西の交差点"},{x:2320,y:1170,name:"東の交差点"},{x:1860,y:1890,name:"南の高架下"}];
let territoryClaims=[false,false,false],territoryLastSupply=[0,0,0];
function loadTerritoryClaims(animal){
 try{const a=JSON.parse(localStorage.getItem("wild-reclaim-territory-v1-"+animal)||"null");return Array.isArray(a)&&a.length===3?a.map(v=>v===true):[false,false,false]}catch(_){return [false,false,false]}
}
function saveTerritoryClaims(){if(debugTutorialSession)return;try{localStorage.setItem("wild-reclaim-territory-v1-"+P.type,JSON.stringify(territoryClaims))}catch(_){}}
function territoryOwned(){return territoryClaims.filter(Boolean).length}
function nearestTerritoryPost(radius=82){
 if(!P)return null;let best=null,d=radius;
 for(let i=0;i<3;i++){const p=TERRITORY_POSTS[i],n=dist(P,p);if(n<d){d=n;best={...p,index:i}}}
 return best;
}
function markTerritory(){
 const site=nearestTerritoryPost();if(!site)return false;
 if(denLevel<2){notify("縄張りの確保は巣LV2から");return true}
 if(territoryClaims[site.index]){notify(site.name+"は確保済み");return true}
 if(P.carry){notify("食料を巣に預けてから縄張りを確保");return true}
 if(P.jumpTime>0||P.pounceTime>0||P.fallTime>0||(P.groundZ||0)>0){notify("地上に降りてから縄張りを確保");return true}
 if(P.sp<20){notify("縄張りを確保する持久力が不足");return true}
 if(mobs.some(m=>m.hp>0&&!m.companion&&!species[m.type].prey&&dist(m,site)<190)){notify("敵を追い払ってから○長押し");return true}
 P.sp-=20;territoryClaims[site.index]=true;territoryLastSupply[site.index]=day;saveTerritoryClaims();
 notify(site.name+"を確保！ 巣の休息力が上昇・野犬を牽制");label(site.x,site.y-30,"縄張りを確保","#b5f4ba");syncHUD();return true;
}
function territorySupply(){
 if(denLevel<2)return;
 for(let i=0;i<3;i++){
  if(!territoryClaims[i]||territoryLastSupply[i]>=day)continue;
  territoryLastSupply[i]=day;
  const p=TERRITORY_POSTS[i],spot={x:p.x+27,y:p.y+20};
  if(collides(spot.x,spot.y,25)||carcasses.some(c=>dist(c,spot)<65))continue;
  carcasses.push({...spot,r:9,amount:18,type:"berries",ttl:220,phase:0});
 }
}
function territoryDetersDog(m){
 if(m.type!=="dog"||m.windup>0||m.chargeTime>0||m.stun>0)return false;
 return TERRITORY_POSTS.some((p,i)=>territoryClaims[i]&&dist(P,p)<155&&dist(m,p)<155);
}

function denCapacity(){return [0,200,300,450][denLevel]}
function denRadius(){return [0,SAFE_DEN.r,125,165][denLevel]}
function atDen(){return !!denAtActor()}
function denRestRate(){return [0,2.8,4.5,6.5][denLevel]+territoryOwned()*.9}
// Starvation is progressive. An empty stomach cannot be cancelled by passive den healing.
function inflictVenom(m){
 if(!P||P.hp<=0)return;
 const fresh=(P.poisonTime||0)<=0;
 P.poisonTime=Math.max(P.poisonTime||0,7.5);
 if(fresh){notify("毒ヘビに噛まれた！ 毒状態");label(P.x,P.y-55,"☠ 毒","#d3f29c");}
}
function updateVenom(dt){
 if(!P||(P.poisonTime||0)<=0)return;
 const poisonSeconds=Math.min(Math.max(0,dt),P.poisonTime);
 P.poisonTime=Math.max(0,P.poisonTime-poisonSeconds);
 if(P.hp>0&&P.hp<=poisonSeconds*1.45)P.deathReason="poison";
 P.hp=Math.max(0,P.hp-poisonSeconds*1.45);
}
function updateSurvivalNeeds(dt){
 const before=P.hunger;
 // Age is measured by the unaccelerated 120-second world year. Senior animals
 // require more food and recover more slowly, without permanently altering
 // inherited/base combat stats or corrupting SAVE_SCHEMA2 snapshots.
 const lifeFraction=Number.isFinite(P.ageYears)&&Number.isFinite(P.lifespanYears)&&P.lifespanYears>0
  ?clamp(P.ageYears/P.lifespanYears,0,1):0;
 const seniorNeed=1;
 const seniorRecovery=1;
 // Transporting meat has a modest survival cost; berries remain unaffected.
 const carryingMeat=!!(P.carry&&P.carry.type==="meat");
 // Larger carcasses cost more energy to haul. Clamp old/corrupt save amounts
 // so a malformed item cannot cause instant starvation or NaN vitals.
 const meatLoad=carryingMeat?clamp(Number(P.carry.amount)||0,0,8):0;
 const meatLoadDrain=carryingMeat?1.10+Math.min(.25,meatLoad*.04):1;
 const drain=(.38+Math.min(Math.max(0,day-1),24)*.035)*dt*(P.foragePerk?.80:1)*(P.northwoodPerk?.90:1)*traitEffect("giantHyena",1)*seniorNeed*meatLoadDrain;
 if(carryingMeat&&before>20&&before-drain<=20&&P.hp>0)
  notify("肉を運搬中：空腹が危険域です。巣に運ぶか食事を優先");
 P.hunger=clamp(before-drain,0,100);
 // Integrate the exact time at zero hunger even when a frame crosses the threshold.
 const emptySeconds=before<=0?dt:drain>0?dt*clamp((drain-before)/drain,0,1):0;
 // Only zero hunger causes starvation damage; a meal immediately stops it.
 if(emptySeconds>0){
  if(P.hp>0&&P.hp<=emptySeconds*2.4)P.deathReason="starvation";
  P.hp=Math.max(0,P.hp-emptySeconds*2.4);
 }
 if(before>0&&P.hunger===0&&P.hp>0)notify("空腹0：生命が減少中。食べ物を探そう");
 if(P.hp<=0)return false;
 if(P.hunger>0&&atDen()&&!denThreatNearby())
  P.hp=Math.min(P.maxHp,P.hp+traitEffect("giantElephant",denRestRate())*dt*seniorRecovery);
 return true;
}
// Only reachable enemies interrupt rooftop rest and wound recovery.
function denThreatNearby(){
 if(!P||!atDen())return false;
 return mobs.some(m=>m.hp>0&&!m.companion&&(!species[m.type]?.prey||WILD_PREDATOR_TYPES.has(m.type))&&dist(P,m)<165&&
  (m.type==="giantEagle"||Math.abs((m.groundZ||0)-(P.groundZ||0))<12)&&
  (m.type==="giantEagle"||!lineBlocked(P,m)));
}
function loadDenLevel(animal){
 try{const n=Number(localStorage.getItem("wild-reclaim-den-level-v1-"+animal));return Number.isInteger(n)?clamp(n,1,DEN_MAX_LEVEL):1}catch(_){return 1}
}
function saveDenLevel(){
 if(debugTutorialSession)return;
 try{localStorage.setItem("wild-reclaim-den-level-v1-"+P.type,String(denLevel))}catch(_){}
}
function loadDenStash(animal){
 try{return clamp(Number(localStorage.getItem("wild-reclaim-den-v1-"+animal))||0,0,denCapacity())}catch(_){return 0}
}
function saveDenStash(){
 syncDenStash();
 if(debugTutorialSession)return true;
 // The world-wide pantry is authoritative. Persist and verify it BEFORE the
 // optional per-species legacy mirror, so a quota error cannot silently lose food.
 const secured=saveSharedDen();
 if(!secured)return false;
 try{
  localStorage.setItem("wild-reclaim-den-v1-"+P.type,String(denStash));
  localStorage.setItem("wild-reclaim-den-stores-v1-"+P.type,JSON.stringify(denStores));
 }catch(_){/* Global verified copy remains authoritative. */}
 return true;
}
const STATION={x:2460,y:1170};
const TOP_SCORES_KEY="wild-reclaim-top5-v1";
// A retry from one of the three checkpoints is the same attempt for TOP5 purposes.
let scoreRunId=null;
function createScoreRunId(){return "attempt-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,11);}
function scoreRunIdFromSnapshot(snapshot){
 if(typeof snapshot?.scoreRunId==="string"&&snapshot.scoreRunId.length>=8&&snapshot.scoreRunId.length<=96)return snapshot.scoreRunId;
 // Old SAVE_SCHEMA=2 checkpoints have no lineage ID; retrying one must remain one entry.
 const at=Number.isFinite(snapshot?.savedAt)?Math.max(0,Math.floor(snapshot.savedAt)):0;
 const elapsedAtSave=Number.isFinite(snapshot?.elapsed)?Math.floor(snapshot.elapsed*1000):0;
 return "legacy-"+snapshot.player.type+"-"+at+"-"+elapsedAtSave;
}
try{best=+(localStorage.getItem("wild-reclaim-best")||0)}catch(e){}
if(!Number.isSafeInteger(best)||best<0)best=0;
// Only local best existed before the TOP 5 update. Keep that score as a legacy entry.
function loadTopScores(){
 let list=[];
 try{
  const parsed=JSON.parse(localStorage.getItem(TOP_SCORES_KEY)||"[]");
  if(Array.isArray(parsed))list=parsed.slice(0,30).filter(e=>e&&Number.isSafeInteger(e.score)&&e.score>=0).map((e,i)=>({
   id:typeof e.id==="string"&&e.id.length<=80?e.id:"imported-"+i,
   runId:typeof e.runId==="string"&&e.runId.length<=96?e.runId:null,
   score:e.score,animal:["cat","fox","wolf"].includes(e.animal)?e.animal:null,
   day:Number.isInteger(e.day)&&e.day>0?e.day:0,
   kills:Number.isInteger(e.kills)&&e.kills>=0?e.kills:0,
   level:Number.isInteger(e.level)&&e.level>0?e.level:0,
   at:Number.isFinite(e.at)&&e.at>0?e.at:0,legacy:!!e.legacy
  }));
 }catch(_){}
 if(best>0&&!list.some(e=>e.score===best))list.push({id:"legacy",score:best,animal:null,day:0,kills:0,level:0,at:0,legacy:true});
 return list.sort((a,b)=>b.score-a.score||b.at-a.at).slice(0,5);
}
function recordTopScore(score){
 const previousBest=best,list=loadTopScores();
 if(debugTutorialSession)return {list,id:null,high:false,saved:false,rank:0,test:true};
 if(!scoreRunId)scoreRunId=createScoreRunId();
 const prior=list.find(e=>e.runId===scoreRunId);
 // Keep only the highest score for a checkpoint lineage.
 if(prior&&score<=prior.score)return {list,id:prior.id,high:false,saved:true,rank:list.findIndex(e=>e.id===prior.id)+1,test:false,unchanged:true};
 const id=prior?.id||"run-"+Date.now()+"-"+Math.random().toString(36).slice(2,10);
 const entry={id,runId:scoreRunId,score,animal:P.type,day,kills,level:P.level,at:Date.now(),legacy:false};
 const next=[...list.filter(e=>e.runId!==scoreRunId),entry].sort((a,b)=>b.score-a.score||b.at-a.at).slice(0,5);
 let saved=false;
 try{localStorage.setItem(TOP_SCORES_KEY,JSON.stringify(next));saved=true}catch(_){}
 best=Math.max(previousBest,score);
 try{localStorage.setItem("wild-reclaim-best",String(best))}catch(_){}
 return {list:next,id,high:score>previousBest,saved,rank:next.findIndex(e=>e.id===id)+1,test:false,unchanged:false};
}
function renderTopScores(record){
 $("result-highscore").classList.toggle("hidden",!record.high);
 const list=$("result-top5-list");list.replaceChildren();
 for(const [i,e] of record.list.entries()){
  const row=document.createElement("li");
  if(e.id===record.id)row.classList.add("current");
  const rank=document.createElement("span");rank.className="score-rank";rank.textContent=String(i+1)+"位";
  const info=document.createElement("span");info.className="score-info";
  const animal=document.createElement("b");
  animal.textContent=e.legacy?"以前の最高記録":(animals[e.animal]?.name||"生存記録")+(e.id===record.id?"（今回）":"");
  const meta=document.createElement("small");meta.textContent=e.legacy?"旧データから引き継ぎ":"YEAR "+Math.floor((Math.max(1,Number(e.day)||1)-1)*85/120)+"・狩り "+e.kills+"・LV "+e.level;
  info.append(animal,meta);
  const points=document.createElement("strong");points.className="score-points";points.textContent=e.score.toLocaleString("ja-JP");
  row.append(rank,info,points);list.appendChild(row);
 }
 $("result-top5-status").textContent=record.test?"デバッグ通しテスト中：記録は保存しません":
  !record.saved?"記録を保存できませんでした。ブラウザの保存設定を確認してください。":
  record.unchanged?"同じ挑戦の最高記録を維持（"+record.rank+"位）":
  record.rank?"今回の順位："+record.rank+"位（この端末に保存）":"今回の記録は6位以下（TOP5は維持）";
}
if($("best-score"))$("best-score").textContent="BEST SCORE "+String(best).padStart(6,"0");
function noise(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
function nearBuilding(x,y,r=0){return buildings.some(b=>x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)}

/* Visual-only district identity; derived from world coordinates, never overwrites old saves. */
const BIOME_AREAS=[
 [0,0,1400,2600,"#455552","barrier"],[1400,0,1400,2600,"#584f47","rail"],
 [2800,0,1400,2600,"#31533a","ivy"],[4200,0,2100,2600,"#455447","cage"],
 [6300,0,2100,2600,"#69765b","reeds"],[0,2600,2800,3400,"#244c33","forest"],
 [2800,2600,2800,3400,"#554d48","factory"],[5600,2600,2800,3400,"#405960","dock"]
];
const riverAxis=y=>7505+68*Math.sin(y/390),canalAxis=x=>5025+35*Math.sin(x/390);
// Cut river and canal geometry at the same 80-unit bridge edges used by land travel.
const cityWater=[],cityBridges=[];
function buildCityWater(kind,start,end,axis,half,roads){
 const cuts=new Set([start,end]);
 for(let v=start+60;v<end;v+=60)cuts.add(v);
 for(const road of roads){
  if(road<=start||road>=end)continue;
  for(const edge of [road-80,road+80])cuts.add(Math.max(start,Math.min(end,edge)));
  cityBridges.push({x:kind==="river"?axis(road):road,y:kind==="river"?road:axis(road),kind,half});
 }
 const edge=[...cuts].sort((a,b)=>a-b);
 for(let i=1;i<edge.length;i++){
  const a=edge[i-1],b=edge[i],mid=(a+b)*.5;
  if(roads.some(v=>Math.abs(v-mid)<80))continue;
  const pt=(v,side)=>kind==="river"?[axis(v)+side*half,v]:[v,axis(v)+side*half];
  const side=kind==="river"?1:-1; // Both water surfaces face upward for WebGL lighting.
  cityWater.push({kind,cx:kind==="river"?axis(mid):mid,cy:kind==="river"?mid:axis(mid),
   pts:[pt(a,side),pt(b,side),pt(b,-side),pt(a,-side)]});
 }
}
buildCityWater("river",0,2600,riverAxis,133,roadsY);
buildCityWater("canal",5600,8400,canalAxis,100,roadsX);
const WATER_RIBBONS=[...cityWater,...(window.WildEastExpedition?.waterRibbons||[])];
let scenicProps=[];
function buildScenicProps(){
 if(scenicProps.length)return;
 for(const [zx,zy,zw,zh,color,kind] of BIOME_AREAS){
  const step=kind==="forest"?280:385;
  for(let y=zy+120;y<zy+zh-75;y+=step)for(let x=zx+120;x<zx+zw-75;x+=step){
   const n=noise(x*.011+y*.017,37),px=x+(n-.5)*65,py=y+(noise(x*.013-y*.021,17)-.5)*65;
   if(n<.20||roadsX.some(t=>Math.abs(px-t)<112)||roadsY.some(t=>Math.abs(py-t)<112)||nearBuilding(px,py,65))continue;
   if(kind==="reeds"&&Math.abs(px-riverAxis(py))<177||kind==="dock"&&Math.abs(py-canalAxis(px))<150)continue;
   scenicProps.push({x:px,y:py,kind});
  }
 }
 // Procedural urban rewilding is derived from coordinates and never depends on
 // the saved plants[] array. Old SAVE_SCHEMA2 worlds gain the same visual ruins.
 for(const [zx,zy,zw,zh,color,biome] of BIOME_AREAS){
  const step=biome==="forest"?250:["barrier","rail","ivy","cage"].includes(biome)?175:245;
  for(let yy=zy+96;yy<zy+zh-50;yy+=step)for(let xx=zx+96;xx<zx+zw-50;xx+=step){
   const n=noise(xx*.013+yy*.009,71);
   if(n<.25)continue;
   const px=xx+(noise(xx*.027,yy*.019)-.5)*80;
   const py=yy+(noise(yy*.017,xx*.013)-.5)*80;
   if(waterBlocksLand(px,py)||nearBuilding(px,py,46))continue;
   if(roadsX.some(v=>Math.abs(px-v)<83)||roadsY.some(v=>Math.abs(py-v)<83))continue;
   const kind=n>.91?"sapling":n>.79?"collapsed":"wildGrowth";
   scenicProps.push({x:px,y:py,kind,seed:Math.round((n+1)*1000)});
  }
 }
}
// These two lists are world geometry, not save data or moving entities.
const SCENE_2D_CELL=640,scene2DIndices=new WeakMap();
function scene2DNear(items,radius,xKey,yKey){
 const {a,b,c,d}=VIEW,det=VIEW_DET,camNow=renderedSceneCamera||cam;
 if(!Number.isFinite(det)||Math.abs(det)<1e-8||!Number.isFinite(camNow.x)||!Number.isFinite(camNow.y))return items;
 let idx=scene2DIndices.get(items);
 if(!idx||idx.length!==items.length){
  const cells=new Map();let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(let i=0;i<items.length;i++){
   const p=items[i],gx=Math.floor(p[xKey]/SCENE_2D_CELL),gy=Math.floor(p[yKey]/SCENE_2D_CELL);
   if(!Number.isFinite(gx)||!Number.isFinite(gy))return items;
   const key=gx+":"+gy;
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(i);
   left=Math.min(left,gx);right=Math.max(right,gx);top=Math.min(top,gy);bottom=Math.max(bottom,gy);
  }
  idx={cells,left,right,top,bottom,length:items.length};
  scene2DIndices.set(items,idx);
 }
 const margin=Math.max(100,radius*1.9),sx=vw/2+margin,sy=vh/2+margin;
 const hx=(Math.abs(d)*sx+Math.abs(c)*sy)/Math.abs(det)+1;
 const hy=(Math.abs(b)*sx+Math.abs(a)*sy)/Math.abs(det)+1;
 if(!Number.isFinite(hx)||!Number.isFinite(hy))return items;
 const cx=camNow.x+vw/2,cy=camNow.y+vh/2;
 const left=Math.max(idx.left,Math.floor((cx-hx)/SCENE_2D_CELL)),right=Math.min(idx.right,Math.floor((cx+hx)/SCENE_2D_CELL));
 const top=Math.max(idx.top,Math.floor((cy-hy)/SCENE_2D_CELL)),bottom=Math.min(idx.bottom,Math.floor((cy+hy)/SCENE_2D_CELL));
 if(right<left||bottom<top)return [];
 if((right-left+1)*(bottom-top+1)>=items.length)return items;
 const indices=[];
 for(let gy=top;gy<=bottom;gy++)for(let gx=left;gx<=right;gx++){
  const cell=idx.cells.get(gx+":"+gy);
  if(cell)for(const i of cell)indices.push(i);
 }
 // Preserve original overdraw order; the existing projection still decides exact visibility.
 if(indices.length===items.length)return items;
 return indices.sort((x,y)=>x-y).map(i=>items[i]);
}
function drawWater2D(){
 for(const seg of scene2DNear(WATER_RIBBONS,270,"cx","cy")){
  if(!visible(seg.cx,seg.cy,270))continue;
  const p=seg.pts;ctx.save();
  ctx.lineJoin="round";ctx.strokeStyle=seg.kind==="river"?"#abb392":"#969e93";
  ctx.lineWidth=5;ctx.beginPath();
  const [a,b,c,d]=p;
  const city=seg.kind==="river"||seg.kind==="canal";
  const end=city?b:d,other=city?d:b;
  ctx.moveTo(...a);ctx.lineTo(...end);ctx.moveTo(...other);ctx.lineTo(...c);ctx.stroke();
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.closePath();ctx.fillStyle=seg.kind==="river"?"#34788b":"#2c687f";ctx.fill();
  ctx.strokeStyle="#a8d2d080";ctx.lineWidth=2;ctx.beginPath();
  if(seg.kind==="river"){ctx.moveTo(seg.cx-32,seg.cy);ctx.lineTo(seg.cx+35,seg.cy);}
  else{ctx.moveTo(seg.cx,seg.cy-30);ctx.lineTo(seg.cx,seg.cy+25);}
  ctx.stroke();ctx.restore();
 }
 for(const deck of cityBridges){
  if(!visible(deck.x,deck.y,250))continue;
  ctx.save();ctx.translate(deck.x,deck.y);
  if(deck.kind==="canal")ctx.rotate(Math.PI/2);
  ctx.fillStyle="#726e5c";ctx.fillRect(-deck.half,-79,deck.half*2,158);
  ctx.fillStyle="#e1ce93";
  for(let x=-deck.half+8;x<deck.half-6;x+=37)ctx.fillRect(x,-2,19,4);
  for(const side of [-1,1]){
   ctx.fillStyle="#cdc7a7";ctx.fillRect(-deck.half,side*76-2,deck.half*2,4);
   ctx.fillStyle="#544f42";
   for(let x=-deck.half;x<=deck.half;x+=32)ctx.fillRect(x,side*76-3,8,6);
  }
  ctx.restore();
 }
}
function drawScenery2D(){
 for(const p of scene2DNear(scenicProps,145,"x","y")){if(!visible(p.x,p.y,145))continue;ctx.save();ctx.translate(p.x,p.y);
  if(p.kind==="barrier"){ctx.fillStyle="#999e94";ctx.fillRect(-34,-10,68,20);ctx.fillStyle="#c4a367";for(let k=-2;k<=2;k++)ctx.fillRect(k*12,-10,5,20);}
  else if(p.kind==="rail"){ctx.fillStyle="#a5957c";for(let k=-2;k<=2;k++)ctx.fillRect(k*14,-44,6,88);ctx.fillStyle="#55585a";ctx.fillRect(-37,-22,74,5);ctx.fillRect(-37,19,74,5);}
  else if(p.kind==="ivy"){ctx.fillStyle="#4c9454";for(let k=0;k<6;k++){const a=k*TWO/6;ctx.beginPath();ctx.ellipse(Math.cos(a)*22,Math.sin(a)*21,27,17,a,0,TWO);ctx.fill();}}
  else if(p.kind==="cage"){ctx.strokeStyle="#c1c8b9";ctx.lineWidth=4;ctx.strokeRect(-43,-30,86,60);ctx.lineWidth=2;for(let j=-28;j<=28;j+=14){ctx.beginPath();ctx.moveTo(j,-29);ctx.lineTo(j,29);ctx.stroke();}}
  else if(p.kind==="reeds"){ctx.strokeStyle="#b6bd85";ctx.lineWidth=3;for(let k=-4;k<=4;k++){ctx.beginPath();ctx.moveTo(k*7,22);ctx.lineTo(k*7+5,-18-k%3*6);ctx.stroke();}}
  else if(p.kind==="forest"){ctx.fillStyle="#716045";ctx.fillRect(-6,-32,12,55);ctx.fillStyle="#33834c";for(const [dx,dy] of [[-20,-24],[20,-24],[0,-45],[0,0]]){ctx.beginPath();ctx.ellipse(dx,dy,23,19,0,0,TWO);ctx.fill();}}
  else if(p.kind==="factory"){ctx.fillStyle="#a27e65";ctx.fillRect(-39,-19,78,38);ctx.fillStyle="#c7a884";ctx.fillRect(-39,-23,78,7);ctx.fillStyle="#75695d";ctx.fillRect(-31,19,8,28);ctx.fillRect(23,19,8,28);}
  else if(p.kind==="dock"){ctx.fillStyle="#9f907a";ctx.fillRect(-45,-29,90,58);ctx.strokeStyle="#66584c";ctx.lineWidth=3;for(let k=-3;k<=3;k++){ctx.beginPath();ctx.moveTo(k*12,-29);ctx.lineTo(k*12,29);ctx.stroke();}ctx.fillStyle="#abbab4";ctx.fillRect(35,-33,8,65);}
  else if(p.kind==="wildGrowth"){
   ctx.fillStyle="#183e2a78";ctx.beginPath();ctx.ellipse(0,8,35,17,0,0,TWO);ctx.fill();
   for(let j=0;j<15;j++){
    const a=j*2.4,r=8+(j%5)*5,h=21+(j%4)*8,x=Math.cos(a)*r,y=Math.sin(a)*r*.45;
    ctx.fillStyle=j%3?"#477e4f":"#8caa68";ctx.beginPath();ctx.moveTo(x-4,y+9);
    ctx.quadraticCurveTo(x-12,y-h*.45,x+Math.sin(a)*15,y-h);
    ctx.quadraticCurveTo(x+10,y-h*.4,x+5,y+8);ctx.fill();
   }
   for(let j=0;j<3;j++){ctx.fillStyle=j%2?"#d6bc73":"#d9e3ac";ctx.beginPath();ctx.arc((j-1)*13,-25-j%2*9,3.5,0,TWO);ctx.fill();}
  }else if(p.kind==="sapling"){
   ctx.fillStyle="#1f382c70";ctx.beginPath();ctx.ellipse(0,10,29,14,0,0,TWO);ctx.fill();
   ctx.strokeStyle="#63543d";ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,9);ctx.lineTo(-4,-47);ctx.stroke();
   for(let k=0;k<5;k++){const a=k*TWO/5;
    ctx.fillStyle=k%2?"#3c7d4d":"#6a9c58";ctx.beginPath();
    ctx.ellipse(-4+Math.cos(a)*24,-47+Math.sin(a)*15,21,16,a,0,TWO);ctx.fill();}
  }else if(p.kind==="collapsed"){
   ctx.fillStyle="#1b333066";ctx.beginPath();ctx.ellipse(0,11,43,20,0,0,TWO);ctx.fill();
   ctx.save();ctx.rotate(-.19);ctx.fillStyle="#646e69";ctx.fillRect(-33,-13,53,25);
   ctx.fillStyle="#424d47";ctx.fillRect(16,-17,14,18);
   ctx.strokeStyle="#9daba073";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-21,-10);ctx.lineTo(-2,1);ctx.lineTo(10,-5);ctx.stroke();ctx.restore();
   ctx.strokeStyle="#52815b";ctx.lineWidth=2;for(const k of [-22,6,25]){ctx.beginPath();ctx.moveTo(k,13);ctx.quadraticCurveTo(k+10,-3,k+4,-20);ctx.stroke();}
  }
  ctx.restore();
 }
}
/* Explicit dawn / noon / sunset / night lighting. Noon is the brightest period.
 * The time axis keeps the existing 85-second DAY cycle; no save/schema changes. */
const DAYLIGHT_KEYS=[
 [0,.12,0,.60,.74,1.11],[4.75,.12,0,.60,.74,1.11],
 [5.5,.30,.34,1.03,.77,.67],[6.5,.55,.74,1.19,.88,.67],
 [8.5,.81,.16,1.12,1.03,.91],[10,1.00,0,1.12,1.12,1.10],
 [12,1.16,0,1.20,1.19,1.14],[14,1.11,0,1.17,1.15,1.11],
 [16,.98,0,1.12,1.06,.96],[17,.72,.58,1.20,.83,.65],
 [18,.48,.91,1.24,.70,.51],[19,.29,.38,.83,.74,.88],
 [20,.12,0,.60,.73,1.08],[24,.12,0,.60,.74,1.11]
];
/* Lunar cycle uses elapsed time, without changing saves, weather or YEAR. */
function moonlightProfile(seconds=elapsed,sky=weather){
 const cycle=29.530588,age=(Math.max(0,seconds)/85)%cycle,phase=age/cycle;
 // One continuous phase controls the moon's side, icon, age and illumination.
 const illumination=(1-Math.cos(phase*TWO))*.5,waxing=phase<.5;
 const visibility=sky==="THUNDER"?.10:sky==="RAIN"?.20:sky==="FOG"?.28:sky==="CLOUDY"?.45:sky==="WIND"?.82:1;
 const name=age<1.5||age>=28.3?"新月":age<5.9?"三日月":age<9?"上弦":age<11.5?"満ちゆく月":age<13.6?"十三夜":age<15.8?"満月":age<17.8?"十六夜":age<20.8?"欠けゆく月":age<23.6?"下弦":"有明月";
 const symbol=["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"][Math.round(phase*8)%8];
 // Storms suppress moonlight but never erase the terrain and nearby animals.
 return {age,phase,illumination,visibility,ambient:.36+.14*illumination*visibility,name,waxing,symbol};
}
function dayLightProfile(seconds=elapsed,sky=weather){
 const hour=(6+((seconds%85+85)%85)/85*24)%24;
 for(let i=1;i<DAYLIGHT_KEYS.length;i++){
  const a=DAYLIGHT_KEYS[i-1],b=DAYLIGHT_KEYS[i];
  if(hour>b[0])continue;
  const t=clamp((hour-a[0])/(b[0]-a[0]),0,1),ease=t*t*(3-2*t);
  const v=j=>a[j]+(b[j]-a[j])*ease;
  // Moonlight blends into the original daylight curve without changing noon.
   const moon=moonlightProfile(seconds,sky);
   const nightWeight=hour<4.75||hour>=20?1:hour<6.5?clamp((6.5-hour)/1.75,0,1):hour>=17.5?clamp((hour-17.5)/2.5,0,1):0;
   return {hour,brightness:v(1)+nightWeight*(moon.ambient-.12),warmth:v(2),tint:[v(3),v(4),v(5)]};
 }
 return {hour,brightness:.12,warmth:0,tint:[.60,.74,1.11]};
}
function worldDaylight(){return dayLightProfile().brightness;}

/* Animal night vision: a soft 120-degree forward acuity field, not emitted light.
 * Shared parameters drive the WebGL material contrast and 2D darkness mask. */
function nightVisionProfile(seconds=elapsed,sky=weather,animalType=P?.type){
 const light=dayLightProfile(seconds,sky),hour=light.hour;
 const nightWeight=hour<4.75||hour>=20?1:hour<6.5?clamp((6.5-hour)/1.75,0,1):hour>=17.5?clamp((hour-17.5)/2.5,0,1):0;
 const lunar=moonlightProfile(seconds,sky);
 const weatherFactor=sky==="THUNDER"?.55:sky==="RAIN"?.68:sky==="FOG"?.72:sky==="CLOUDY"?.80:sky==="WIND"?.94:1;
 const nocturnal=animalType==="cat";
 const baseRange=nocturnal?990:animalType==="wolf"?760:650;
 const inheritedEagle=!!(P&&animalType===P.type&&P.inheritedTraits?.giantEagle);
 const range=baseRange*weatherFactor*(.84+.16*lunar.illumination*lunar.visibility)*(inheritedEagle?1.22:1);
 const strength=clamp(nightWeight*(nocturnal?.83:animalType==="wolf"?.63:.57)*(.84+.16*weatherFactor)*(inheritedEagle?1.10:1),0,1);
 return {range,strength,nightWeight,halfAngle:Math.PI/3,ambient:light.brightness};
}
const nightVisionCanvas=document.createElement("canvas"),nightVisionCtx=nightVisionCanvas.getContext("2d");
function drawNightVision2D(alpha){
 if(alpha<=0||!nightVisionCtx)return;
 const width=Math.max(1,Math.round(vw*dpr)),height=Math.max(1,Math.round(vh*dpr));
 if(nightVisionCanvas.width!==width||nightVisionCanvas.height!==height){nightVisionCanvas.width=width;nightVisionCanvas.height=height;}
 const n=nightVisionCtx;n.setTransform(dpr,0,0,dpr,0,0);n.clearRect(0,0,vw,vh);
 n.fillStyle="rgba(3,10,29,"+alpha+")";n.fillRect(0,0,vw,vh);
 if(P){
  const vision=nightVisionProfile(),origin=project(P.x,P.y);
  if(vision.strength>.001){
   n.save();n.globalCompositeOperation="destination-out";
   // Nested angular masks feather both edges of the 120-degree forward field.
   for(const [halfDeg,opacity] of [[72,.11],[64,.15],[57,.21],[50,.25]]){
    n.save();n.beginPath();n.moveTo(origin.x,origin.y);
    for(let k=0;k<=24;k++){
     const angle=P.dir+(k/24*2-1)*halfDeg*Math.PI/180;
     const pt=project(P.x+Math.cos(angle)*vision.range,P.y+Math.sin(angle)*vision.range);
     n.lineTo(pt.x,pt.y);
    }
    n.closePath();n.clip();
    const radius=Math.max(1,vision.range*cameraZoom*.91);
    const grad=n.createRadialGradient(origin.x,origin.y,0,origin.x,origin.y,radius);
    const power=vision.strength*opacity/.57;
    grad.addColorStop(0,"rgba(0,0,0,"+Math.min(.9,power)+")");
    grad.addColorStop(.53,"rgba(0,0,0,"+(power*.90)+")");
    grad.addColorStop(.82,"rgba(0,0,0,"+(power*.48)+")");
    grad.addColorStop(1,"rgba(0,0,0,0)");
    n.fillStyle=grad;n.fillRect(0,0,vw,vh);n.restore();
   }
   // Peripheral vision never drops to absolute black behind the animal.
   const near=n.createRadialGradient(origin.x,origin.y,0,origin.x,origin.y,Math.max(145,vision.range*cameraZoom*.55));
   near.addColorStop(0,"rgba(0,0,0,"+Math.min(.85,vision.strength*.72)+")");
   near.addColorStop(.55,"rgba(0,0,0,"+(vision.strength*.40)+")");
   near.addColorStop(1,"rgba(0,0,0,0)");
   n.fillStyle=near;n.fillRect(0,0,vw,vh);n.restore();
  }
 }
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.drawImage(nightVisionCanvas,0,0,vw,vh);ctx.restore();
}

/* Same river/canal geometry in 2D, 3D and movement. Road crossings are dry bridges. */
function waterDepth(x,y){
 // Flooded shorelines share the normal physics, AI route checks and WebGL water surface.
 let depth=window.WildDisaster?.floodDepth?.(x,y,elapsed/120)||0;
 if(y>=0&&y<2600&&x>=6300){
  const offset=Math.abs(x-riverAxis(y));
  if(offset<133&&!roadsY.some(ry=>Math.abs(y-ry)<80))depth=Math.max(depth,Math.min(1,(133-offset)/70));
 }
 if(x>=5600&&x<8400&&y>=2600){
  const offset=Math.abs(y-canalAxis(x));
  if(offset<100&&!roadsX.some(rx=>Math.abs(x-rx)<80))depth=Math.max(depth,Math.min(1,(100-offset)/55));
 }
 return Math.max(depth,window.WildEastExpedition?.surfaceDepth?.(x,y)||0,window.WildCoast?.depth(x,y)||0,window.WildCatastrophe?.depth(x,y)||0);
}
function swimWaterDepth(x,y){return Math.max(waterDepth(x,y),window.WildEastExpedition?.aquaticDepth?.(x,y)||0);}
function shallowWater(x,y){return waterDepth(x,y)>0;}
function waterBlocksLand(x,y){return waterDepth(x,y)>.0001;}
function coastWading(x,y,depth=waterDepth(x,y)){return !!window.WildCoast?.canWade(x,y,depth);}
function coastPaddleAllowed(x,y,depth=waterDepth(x,y)){return !!window.WildCoast?.canPaddle(x,y,depth);}
function coastPaddleLanding(o){
 const c=window.WildCoast;
 if(!c||c.depth(o.x,o.y)<=0||c.canPaddle(o.x,o.y,waterDepth(o.x,o.y)))return null;
 // A flooded or altered coast can leave a continued game outside ordinary coastal water.
 const lo=o.r+12,hi=WORLD.w-lo;
 for(const offset of [0,-72,72,-144,144,-216,216,-332,332]){
  const x=clamp(o.x+offset,lo,hi),y=c.shore(x)+34;
  if(coastPaddleAllowed(x,y)&&!collides(x,y,o.r,o))return {x,y};
 }
 return null;
}
function playerPaddling(o){
 const coast=window.WildCoast;
 return !!o&&o.hp>0&&!o.flying&&!WATER_PLAYABLES.has(o.type)&&!(o.groundZ>4)&&
   (o.jumpHeight||0)<18&&!o._ufoAbducting&&!o._ufoAbducted&&!!coast&&coast.depth(o.x,o.y)>coast.STROKE_DEPTH;
}
function syncCoastPaddle(o){
 o.coastPaddling=playerPaddling(o);
 if(!WATER_PLAYABLES.has(o.type))o.swimVisual=o.coastPaddling?1:0;
}
// All water travel shares the existing river/canal/flood collision field.
// Fish must remain in navigable water; otters/hippos can swim and walk on banks.
// Amphibian roster members can enter flooded wetlands and rivers rather than being blocked at the shore.
// The same collision, swim animation, continue/save restoration and navigation checks use this shared set.
const WATER_PLAYABLES=new Set(["otter","hippo","carp","frog","giantTreeFrog","pacmanFrog"]);
const FLYING_PLAYABLES=new Set(["crow","pigeon"]);
const fishWaterAt=(x,y)=>swimWaterDepth(x,y)>.035;
function buildingOverlapsWater(x,y,w,h){
 const l=x-18,r=x+w+18,t=y-18,b=y+h+18;
 if(r>6300&&t<2600&&b>0)for(let yy=Math.max(0,t);yy<=Math.min(2600,b)+32;yy+=32){
  const c=riverAxis(Math.min(2600,Math.min(b,yy)));if(l<c+133&&r>c-133)return true;
 }
 if(r>5600&&l<8400&&b>2600)for(let xx=Math.max(5600,l);xx<=Math.min(8400,r)+32;xx+=32){
  const c=canalAxis(Math.min(8400,Math.min(r,xx)));if(t<c+100&&b>c-100)return true;
 }
 // Reserve the joined channels from physical urban obstacles in newly generated worlds.
 for(let xx=l;xx<=r+24;xx+=24)for(let yy=t;yy<=b+24;yy+=24)
  if((window.WildEastExpedition?.channelDepth?.(xx,yy)||0)>.05)return true;
 return false;
}
function nearestDryBank(x,y,r){
 if(!waterBlocksLand(x,y))return {x,y};
 for(let d=18;d<450;d+=18)for(let k=0;k<24;k++){
  const a=k*Math.PI/12,px=clamp(x+d*Math.cos(a),r+13,WORLD.w-r-13),py=clamp(y+d*Math.sin(a),r+13,WORLD.h-r-13);
  if(!waterBlocksLand(px,py)&&!collides(px,py,r))return {x:px,y:py};
 }
 return null;
}
function waterSoundAt(x,y){
 const river=y>=0&&y<2600&&x>=6300?clamp(1-Math.max(0,Math.abs(x-riverAxis(y))-133)/350,0,1):0;
 const canal=x>=5600&&x<8400&&y>=2600?clamp(1-Math.max(0,Math.abs(y-canalAxis(x))-100)/330,0,1):0;
 const coast=y>=5700?clamp(1-Math.abs(y-(window.WildCoast?.shore(x)||6580))/600,0,1):0;
 return {waterKind:coast>Math.max(river,canal)?"ocean":river>=canal?"river":"canal",waterNear:Math.max(river,canal,coast)};
}

let endOriginalBuildings=null,endOriginalProps=null,endFood=[],endMapSignature="";
function syncWorldEndTerrain(force=false){
 const api=window.WildWorldEnd;
 if(!api||!endOriginalBuildings)return;
 const used=api.diet(api.read()),sig=used.join(",");
 if(!force&&sig===endMapSignature)return;
 endMapSignature=sig;const eaten=new Set(used);
 buildings=endOriginalBuildings.filter(b=>!eaten.has(api.foodKey(b,true)));
 streetProps=endOriginalProps.filter(o=>!eaten.has(api.foodKey(o,false)));
}
function generateWorld(){
 salvageReturnUpgrade=null;
 if(worldMade)return;worldMade=true;
 const xs=[80,755,1640,2570,3485],ys=[90,705,1410,2050];
 let k=0;
 for(const y of ys)for(const x of xs){const n=noise(k++,13),w=270+n*175,h=(y>1970?230:240)+noise(k,8)*110;
   const roofZ=k%7===0?60:k%5===0?46:k%4===0?30:0;
    buildings.push({x,y,w,h,seed:k,kind:k%4,sign:k%3===0,broken:k%5===0,roofZ:(x===1640&&y===1410)||(x===2570&&y===705)?0:roofZ,interior:(x===1640&&y===1410)||(x===2570&&y===705)});}
 const addBlock=(x,y,seed,biome)=>{
  if(x<4200&&y<2450)return;
  if(EXPLORE_SITES.some(site=>Math.hypot(site.x-x,site.y-y)<255))return;
  const n=noise(seed,17),w=biome===5?135+120*n:biome===4?155+95*n:205+155*n;
  const h=biome===5?105+92*noise(seed,4):175+155*noise(seed,4);
  if(x+w>WORLD.w-35||y+h>Math.min(6000,WORLD.h)-35)return;
  const roadCollision=roadsX.some(rx=>rx>x-42&&rx<x+w+42)||roadsY.some(ry=>ry>y-42&&ry<y+h+42);
  if(roadCollision||nearBuilding(x+w*.5,y+h*.5,Math.min(w,h)*.35)||buildingOverlapsWater(x,y,w,h))return;
  const roofZ=seed%7===0?70:seed%3===0?50:seed%4===0?32:0;
  buildings.push({x,y,w,h,seed,kind:biome===6?3:biome%4,sign:seed%5===0,broken:seed%4===0,roofZ});
 };
 let extSeed=240;
 for(const y of [125,840,1660]){
  for(const x of [4575,5500,6500,7490,8100])addBlock(x,y,extSeed++,regionAt(x,y));
 }
 for(const y of [2560,3260,4080,5010,5620]){
  for(const x of [100,980,1850,2780,3590,4600,5500,6550,7580,8120])
   addBlock(x,y,extSeed++,regionAt(x,y));
 }
 for(let iy=0;iy<roadsY.length-1;iy++)for(let ix=0;ix<roadsX.length-1;ix++){
  const left=roadsX[ix]+160,right=roadsX[ix+1]-220;
  const top=roadsY[iy]+140,bottom=roadsY[iy+1]-240;
  if(right-left<180||bottom-top<100)continue;
  if(left<4150&&top<2450)continue;
  const seed=++extSeed,biome=regionAt(left,top);
  const span=right-left;
  addBlock(left+noise(seed,51)*65,top+noise(seed,12)*45,++extSeed,biome);
  if(span>400&&biome!==5){
   addBlock(right-205-noise(seed,53)*38,top+noise(seed,13)*65,++extSeed,biome);
  }
 }
 for(let i=0;i<780;i++){
  const x=120+rnd(0,WORLD.w-240),y=2450+rnd(0,Math.min(6000,WORLD.h)-2580);
  if(nearBuilding(x,y,45)||waterBlocksLand(x,y)||x>=CITY_WIDTH)continue;
  const biome=regionAt(x,y),forest=biome===5,shrubs=forest?.46:biome===7?.24:.15;
  plants.push({x,y,r:Math.random()<shrubs?rnd(34,65):rnd(7,24),
   type:Math.random()<shrubs?2:Math.random()<.25?1:0,phase:rnd(0,TWO),hue:Math.random()});
 }
 for(let i=0;i<260;i++){
  const x=4200+rnd(0,WORLD.w-4320),y=90+rnd(0,2400);
  if(x<CITY_WIDTH&&!nearBuilding(x,y,48)&&!waterBlocksLand(x,y))plants.push({x,y,r:rnd(8,46),type:i%5===0?2:i%3===0?1:0,phase:rnd(0,TWO),hue:Math.random()});
 }
 for(let i=0;i<520;i++){
  const x=rnd(80,WORLD.w-80),y=rnd(2500,Math.min(6000,WORLD.h)-70);
  if(x<CITY_WIDTH&&!nearBuilding(x,y,12)&&!waterBlocksLand(x,y))debris.push({x,y,r:rnd(2,12),a:rnd(0,TWO),kind:i%4});
 }
 for(const site of EXPLORE_SITES){
  if(site.seaWreck)continue;
  for(let j=0;j<3;j++){
   const ang=j*TWO/3,xx=site.x+Math.cos(ang)*155,yy=site.y+Math.sin(ang)*145;
   if(!nearBuilding(xx,yy,32)&&!waterBlocksLand(xx,yy))plants.push({x:xx,y:yy,r:40,type:2,phase:j,hue:.3});
  }
 }
 const alley=[
  {x:1990,y:835,w:75,h:210,seed:91,kind:1,sign:false,broken:true,roofZ:0},
  {x:2185,y:835,w:75,h:210,seed:92,kind:2,sign:false,broken:true,roofZ:0},
  {x:2085,y:765,w:85,h:60,seed:93,kind:3,sign:false,broken:false,roofZ:52}
 ];
 buildings.push(...alley); // wall-kick training alley; also serves open-city roof exploration.
 for(let i=0;i<400;i++){let x=rnd(30,WORLD.w-30),y=rnd(30,Math.min(6000,WORLD.h)-30);
   if(nearBuilding(x,y,28)||waterBlocksLand(x,y)||x>=CITY_WIDTH)continue;
   plants.push({x,y,r:rnd(5,17),type:Math.random()<.23?1:0,phase:rnd(0,6),hue:Math.random()});}
 for(let i=0;i<75;i++){const x=rnd(65,WORLD.w-65),y=rnd(65,Math.min(6000,WORLD.h)-65);
  if(x<CITY_WIDTH&&!nearBuilding(x,y,70)&&!waterBlocksLand(x,y))plants.push({x,y,r:rnd(34,67),type:2,phase:rnd(0,6)});}
 for(let i=0;i<330;i++){let x=rnd(0,WORLD.w),y=rnd(0,Math.min(6000,WORLD.h));
   if(nearBuilding(x,y,8)||waterBlocksLand(x,y)||x>=CITY_WIDTH)continue;
   debris.push({x,y,r:rnd(2,10),a:rnd(0,7),kind:i%4});}
 for(const x of roadsX)for(const y of roadsY)for(const dx of [-100,100])for(const dy of [-87,87])lamps.push({x:x+dx,y:y+dy});
 
 for(let i=0;i<72;i++){
  const along=i%3!==0,road=along?roadsY[Math.floor(i/8)%roadsY.length]:roadsX[i%roadsX.length];
  const x=along?220+(i%8)*1030+(noise(i,7)-.5)*70:road+(noise(i,7)-.5)*40;
  const y=along?road+(noise(i,3)-.5)*35:180+(i%6)*920;
  const type=["car","bicycle","car","barrier","vending","bicycle","sign"][i%7],r=type==="car"?32:13;
  if(Math.hypot(x-SAFE_DEN.x,y-SAFE_DEN.y)>210&&!nearBuilding(x,y,44)&&!waterBlocksLand(x,y))
   streetProps.push({x,y,type,r,dir:along?0:Math.PI/2,seed:i});
 }
 for(let i=0;i<28;i++)birdFlocks.push({x:180+(i*941)%(WORLD.w-400),y:220+(i*677)%(Math.min(6000,WORLD.h)-410),z:55+(i%4)*23,
  dir:i%2?3.0:.13,speed:56+i%4*19,wing:i*1.7,fright:0,type:i%3===0?"crow":"pigeon"});
 for(let i=0;i<85;i++)rain.push({x:rnd(0,2000),y:rnd(0,1200),s:rnd(320,730),z:rnd(9,21)});
 endOriginalBuildings=buildings.slice();endOriginalProps=streetProps.slice();
 const protectedArea=(x,y)=>Math.hypot(x-SAFE_DEN.x,y-SAFE_DEN.y)<450||
  denSites.some(d=>Math.hypot(x-d.x,y-d.y)<430)||
  EXPLORE_SITES.some(d=>Math.hypot(x-d.x,y-d.y)<360);
 const api=window.WildWorldEnd;
 if(api){
  endFood=[
   ...streetProps.filter(o=>!protectedArea(o.x,o.y)).map(o=>({key:api.foodKey(o,false),x:o.x,y:o.y,kind:o.type})),
   ...buildings.filter(b=>!b.interior&&!b.roofZ&&!(b.seed>=91&&b.seed<=93)&&
     !protectedArea(b.x+b.w*.5,b.y+b.h*.5)).map(b=>({key:api.foodKey(b,true),x:b.x+b.w*.5,y:b.y+b.h*.5,kind:"building"}))
  ].filter(f=>f.key);syncWorldEndTerrain(true);
 }
 buildScenicProps();
 window.WildStormCover?.index(MOUNTAIN,scenicProps);
}
let coarseDisplay=false;
function resize(){coarseDisplay=!!window.matchMedia?.("(pointer: coarse)").matches;vw=window.innerWidth;vh=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,coarseDisplay?1.5:1.8);canvas.width=Math.floor(vw*dpr);canvas.height=Math.floor(vh*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(mode==="guide"||mode==="milestone")guideNeedsFrame=true;}
window.addEventListener("resize",resize,{passive:true});resize();
// World building is deferred until Play; its failure must never disable title controls.
let worldReady=false;
function ensureWorldReady(){
 if(worldReady)return true;
 try{generateWorld();initializeDenSites();ensureDenCover();worldReady=true;return true;}
 catch(error){
  console.error("World initialization error",error);
  const note=$("menu-landscape-note");
  if(note){note.textContent="ゲームを準備できません。ページを更新してください。";note.setAttribute("data-error","true")}
  return false;
 }
}
function show(id){
 for(const key of ["menu","pause","result","upgrade"])$(key).classList.toggle("hidden",key!==id);
 if(id==="menu"){refreshSaveMenu();window.WildBossRoster?.renderTitle?.();$("new-game-confirm")?.classList.add("hidden");}
}
function start(newWorld=false){
 if(!ensureWorldReady())return false;
 window.WildEastExpedition?.resetTracks?.();window.WildRuinSideDoor?.reset();
 deathSharePending=false;window.WildDeathShare?.reset?.();
 resetAnimalMoves();
 window.WildPackTactics?.reset?.();
 scoreRunId=createScoreRunId();
 // Only the first ever playthrough displays tutorial milestones; retry never repeats them.
 previouslyOnboardedAtRunStart=automaticTutorialShown;
 bossPresenceUntil=0;lastBossPresenceAt=-1e9;deathSequenceTime=0;window.WildAudio?.resetDeathFade?.();$("hud").style.opacity="";autosaveClock=0;audioTick=0;mode="play";show("");cameraYaw=0;cameraZoom=.8;guideWisp=null;guideGoal=null;updateCameraView();$("world-map").classList.add("hidden");elapsed=newWorld?NEW_WORLD_START_ELAPSED:loadWorldChronicle().elapsed;window.WildCoast?.setYear(elapsed/120);day=1+Math.floor(elapsed/85);kills=0;meals=0;hiddenHold=0;tutorialHuntBase=0;tutorialStashBase=0;expedition=1;freeStep=0;freeTarget=0;questReady=false;mission=debugTutorialSession?0:7;missionComplete=!debugTutorialSession;
 // New games start in free survival, never require 4 popup quests to unlock exploration.
 gameIntroPending=!!newWorld&&(!gameIntroSeen||!!window.WildOpening?.shouldShow?.())&&!debugTutorialSession;
 firstStepsPending=!!newWorld&&!debugTutorialSession&&!window.WildFirstSteps?.done?.();
 window.WildFirstSteps?.reset?.();window.WildForestEcho?.reset();window.WildRoofWind?.reset();window.WildTideLine?.restore(null,elapsed);scoreTimer=0;spawnTimer=0;lastPackSpawnAt=-WILDLIFE.packCooldown;lastPopulatedRegion=-1;ecology=initialEcology();ecologyClock=0;ecologyNews="生態系は変化し続けている";worldEventJournal=newWorld?[]:loadWorldChronicle().worldEventJournal;trophySurveyClock=0;discoveredSites=newWorld?[]:[...new Set([...loadWorldChronicle().discoveredSites,...loadWorldChronicle().earnedDiscoveries])].filter(id=>EXPLORE_SITES.some(site=>site.id===id));earnedDiscoveries=[];window.WildWreckSalvage?.restore(null);window.WildShoreRescue?.restore(null);window.WildCoastalTrials?.restore(null);window.WildTidePassage?.restore(null);window.WildSeaRefuge?.restore(null,elapsed);window.WildShoreWindbreak?.restore(null);window.WildPortCrossing?.restore(null);window.WildCoastalTyphoon?.restore(null);window.WildSunkenStation?.restore(null);window.WildReturnSurf?.restore(null);eastTrailMask=0;eastTrailSupplyYears=Array(8).fill(-99);eastWaterMask=0;eastWaterSupplyYears=Array(4).fill(-99);eastTrailClock=0;eastTrailHazardNoticeAt=-100;debugWeatherOverride=null;weather=tokyoWeatherAt(elapsed);weatherTimer=85-(elapsed%85);nextWeather=null;thunderFlash=0;thunderTimer=10;lightningStrike=null;window.WildStormCover?.restore([]);lightningHistory=newWorld?[]:loadWorldChronicle().lightningHistory;windDirection=rnd(0,TWO);shake=0;flash=0;particles=[];popups=[];mobs=[];carcasses=[];weaponScraps=[];weaponScrapSerial=0;weaponScrapClock=0;weaponGuardianClock=0;strongRolls={};strongTrophies={};strongRegionCurrent=-1;resetControls();guideCache=null;huntTarget=null;
 objectiveBannerTime=0;$("objective-banner").classList.remove("visible");tutorialSeen.clear();for(const stage of tutorialLessonsSeenEver)tutorialSeen.add(stage);guideNeedsFrame=false;milestoneUntil=0;$("mission-milestone").classList.add("hidden");$("mission-milestone").classList.remove("show");$("app").classList.remove("tutorial-paused");$("tutorial-dialog").classList.add("hidden");$("den-inventory").classList.add("hidden");ambushTarget=null;huntSlowUntil=0;pounceStreaks.length=0;$("hunt-cinematic").classList.remove("show");
 const origin=restoringSavedWorld?(choice==="carp"?START_LOCATIONS.river:(START_LOCATIONS[$("start-region")?.value]||START_LOCATIONS.home)):
  (newWorld&&!debugTutorialSession&&starterAvailable(choice)?START_LOCATIONS.home:randomizedStart(choice));
 ensureDenCover();
 denLevel=newWorld?1:loadDenLevel(choice);denStores=newWorld?normalizeDenStores(null,0):loadDenStores(choice);syncDenStash();if(!newWorld)restoreSharedDen();else denMeatLots=[];territoryClaims=newWorld?[false,false,false]:loadTerritoryClaims(choice);territoryLastSupply=[day,day,day];
  const a=animals[choice];P={x:origin.x,y:origin.y,dir:0,type:choice,base:a,r:a.r,hp:a.hp,maxHp:a.hp,hunger:100,sp:100,speed:a.speed,damage:a.damage,rate:a.rate,atk:0,dash:0,dashTime:0,dx:1,dy:0,inv:0,level:1,xp:0,nextXp:5,combo:0,comboTimer:0,steps:0,blood:0,eatCD:0,vx:0,vy:0,noise:0,noiseBurst:0,hidden:false,windup:0,pendingStrike:false,ambushStrike:false,revealTimer:0,abilityTime:0,instinctCD:0,pounceTime:0,pounceRemaining:0,pounceDir:0,jumpTime:0,jumpDuration:0,jumpHeight:0,jumpRemaining:0,jumpSpeed:0,jumpDir:0,jumpCD:0,jumpDive:false,jumpAmbush:false,groundZ:0,pounceDuration:0,fallTime:0,fallFromZ:0,carry:null,lastCombatAt:-100,rushStep:0,rushActiveStep:0,rushWindow:0,rushQueued:false,wallKicks:0,wallKickLast:-1,wallKickLock:0,wallKickTime:0,wallKickDir:0,jumpFromHeight:0,jumpPower:0,chargeStrike:false,strongWound:0,poisonTime:0,inheritedTraits:{}};
 if(choice==="cat")P.catSpeedV2=true; // Faster base speed is applied to new cats.
 if(choice==="giantTreeFrog"||choice==="pacmanFrog")P.frogBalanceV1=true; // New saves use revised frog baselines.
 P.stillTime=0;P.beakStrike=false;P.beakVisual=0;P.attackAction=0;P.specialPending=null;P.specialWindup=0;P.specialVisual=0;P.shoebillSwingTime=0;
 if(P.type==="carp"){
  const water=nearestAquaticWater(P.x,P.y,P.r,regionAt(P.x,P.y));
  if(!water)return false;
  P.x=water.x;P.y=water.y;
 }
 P.swimVisual=waterDepth(P.x,P.y)>.035?1:0;
 P.flying=false;P.flightAltitude=0;P.flightLanding=false;P.flightLandingWarned=false;
 initializeLife(P,elapsed);
 // Restore exploration abilities for roster-only Continue, without doubling saved stats.
 if(!restoringSavedWorld)for(const id of discoveredSites)awardDiscovery(id,true);
 // World geometry can change between releases. Never begin a run inside water or a wall.
 if(waterBlocksLand(P.x,P.y)&&!coastPaddleAllowed(P.x,P.y)&&!WATER_PLAYABLES.has(P.type)&&!(P.type==="shoebill"&&waterDepth(P.x,P.y)<=.24)){
  const bank=nearestDryBank(P.x,P.y,P.r);
  if(bank){P.x=bank.x;P.y=bank.y;}
 }
 recoverPlayerFromGap(P);
 let roomPrey=0;
 if(origin===START_LOCATIONS.home){
  for(const shelter of buildings.filter(b=>b.interior)){
   const room=shelterInteriorPoint(shelter);
   if(spawnMob(false,true,false,{x:room.x,y:room.y+18}))roomPrey++;
  }
 }
 spawnMob(false,true); // Reserve nearby mission prey before filling the local wildlife slots.
 // A safe starting area contains ordinary wildlife, not only mission prey.
 const startRegion=regionAt(P.x,P.y);
 const starterTypes=startRegion===5?["rabbit","crow","frog"]:
  startRegion===4||startRegion===7?["frog","crow","pigeon"]:
  ["rabbit","pigeon","crow"];
 let starterCount=ensureLocalPredators(startRegion===7?2:1);
 for(const type of starterTypes)if(spawnMob(true,false,true,null,type))starterCount++;
 // Seed several other districts within the same original 13-animal budget.
 // A visitor no longer finds the rest of the world completely empty.
 const districtOrder=[3,5,4,2,7,6,1,0].filter(region=>region!==startRegion);
 const residentBudget=Math.min(districtOrder.length,Math.max(0,WILDLIFE.initial-roomPrey-starterCount-1));
 for(let i=0;i<WILDLIFE.initial-roomPrey-starterCount-residentBudget;i++)spawnMob(true);
 for(const region of districtOrder.slice(0,residentBudget))spawnRegionalResident(region);
 for(let i=0;i<17;i++)spawnFood();
 // All undiscovered gear spawns strictly east of the old city boundary.
 if(!restoringSavedWorld){
   // One reachable unidentified find per eastern biome, plus a local find for east starts.
   const eastStops=window.WildEastExpedition?.stops||[];
   for(let i=0;i<eastStops.length;i++)spawnWeaponScrap(false,i);
   if(P.x>=8400&&!weaponScraps.some(q=>Math.hypot(q.x-P.x,q.y-P.y)<430))
     spawnWeaponScrap(true);
  }
 const starterFood=starterFoodSpot(P);
  carcasses.push({x:starterFood.x,y:starterFood.y,r:9,amount:22,type:"berries",ttl:240,phase:0});
 ensureTrainingCoverNear(P);
 cam.x=clamp(P.x-vw/2,0,Math.max(0,WORLD.w-vw));cam.y=clamp(P.y-vh/2,0,Math.max(0,WORLD.h-vh));
 enterStrongStage();syncHUD();drawMini();window.WildAudio?.update({weather,area:regionAt(P.x,P.y),danger:false,mode:"play",...waterSoundAt(P.x,P.y)});notify((restoringSavedWorld?"生存開始":"ランダム開始地点：")+origin.name+"。地図で巣と探索場所を確認",4);
 playEffect("collect");startAmbient();
 return true;
}

/* Local progress snapshots. No remote service is required and saving never advances the clock. */
function isValidSnapshot(s){
 return !!s&&s.version===SAVE_SCHEMA&&s.player&&Object.prototype.hasOwnProperty.call(animals,s.player.type)&&
  Number.isFinite(s.player.x)&&Number.isFinite(s.player.y)&&s.player.x>=0&&s.player.x<=WORLD.w&&s.player.y>=0&&s.player.y<=WORLD.h&&
  Number.isFinite(s.player.hp)&&s.player.hp>0&&Number.isFinite(s.player.level)&&s.player.level>=1&&
  Number.isFinite(s.elapsed)&&s.elapsed>=0&&s.elapsed<100000000&&
  Array.isArray(s.mobs)&&s.mobs.length<=120&&Array.isArray(s.carcasses)&&s.carcasses.length<=300&&
  Array.isArray(s.plants)&&s.plants.length<=2600&&Array.isArray(s.debris)&&s.debris.length<=1800;
}

// SAVE_SCHEMA=2 compatibility: repair damaged nested records without discarding
// a healthy checkpoint or mutating the original snapshot in localStorage.
function sanitizeSavedWorld(s){
 const point=o=>!!o&&typeof o==="object"&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&
  o.x>=0&&o.x<=WORLD.w&&o.y>=0&&o.y<=WORLD.h;
 const mobs=s.mobs.filter(m=>point(m)&&typeof m.type==="string"&&
  Number.isFinite(m.hp)&&m.hp>0).map(m=>{
   const type=Object.prototype.hasOwnProperty.call(species,m.type)?m.type:"dog";
   const sp=species[type];
   const maxHp=Number.isFinite(m.maxHp)&&m.maxHp>0?clamp(m.maxHp,1,100000):Math.max(sp.hp,m.hp);
   return {...m,type,r:Number.isFinite(m.r)&&m.r>=4&&m.r<=120?m.r:sp.r,
    maxHp,hp:clamp(m.hp,1,maxHp),vx:Number.isFinite(m.vx)?m.vx:0,
    vy:Number.isFinite(m.vy)?m.vy:0,dir:Number.isFinite(m.dir)?m.dir:0};
  });
 const carcasses=s.carcasses.filter(c=>point(c)&&
  ["corpse","meat","berries","bones"].includes(c.type)&&
  (c.type==="bones"||Number.isFinite(c.amount)&&c.amount>0&&c.amount<=5000)).map(c=>({
   ...c,amount:c.type==="bones"?0:c.amount,
   r:Number.isFinite(c.r)&&c.r>0&&c.r<=120?c.r:9,
   ttl:Number.isFinite(c.ttl)?clamp(c.ttl,0,1000):c.type==="bones"?45:150
  }));
 return {mobs,carcasses,plants:s.plants.filter(point),debris:s.debris.filter(point)};
}
function legacyCombatXpThreshold(level){
 let threshold=5;
 for(let i=1;i<level&&threshold<1000000000;i++)threshold=Math.min(1000000000,Math.round(threshold*1.5+2));
 return threshold;
}
function normalizeSavedPlayerStats(p,base){
 const level=clamp(Math.floor(p.level),1,1000);
 const oldThreshold=Number.isFinite(p.nextXp)&&p.nextXp>=1?p.nextXp:legacyCombatXpThreshold(level);
 const growth=COMBAT_LEVELS.migrateXp(level,p.xp,oldThreshold);
 const maxHp=Number.isFinite(p.maxHp)&&p.maxHp>=base.hp?
  clamp(p.maxHp,base.hp,1000000):Math.max(base.hp,p.hp);
 return {
  r:base.r,maxHp,hp:clamp(p.hp,1,maxHp),level,
  sp:Number.isFinite(p.sp)?clamp(p.sp,0,100):100,
  speed:Number.isFinite(p.speed)&&p.speed>0?clamp(p.speed,base.speed*.5,base.speed*20):base.speed,
  damage:Number.isFinite(p.damage)&&p.damage>0?clamp(p.damage,1,1000000):base.damage,
  dir:Number.isFinite(p.dir)?p.dir:0,
  xp:growth.xp,nextXp:growth.nextXp,combatXpVersion:2,
  inv:Number.isFinite(p.inv)?clamp(p.inv,0,10):0
 };
}

function squadSnapshotAlive(snapshot){
 if(!isValidSnapshot(snapshot))return false;
 const bossId=snapshot.player?.bossIndividualId;
 if(bossId){
  // Never revive an excluded boss from an old checkpoint. Only surviving
  // owners in either independent collection may continue the saved world.
  try{return !!safeBossRoster()?.members?.length||!!window.WildSquad?.load?.()?.members?.length}
  catch(_){return false}
 }
 const id=snapshot.player?.squadIndividualId;
 if(!id)return true; // Pre-gacha SAVE_SCHEMA2 remains readable.
 const roster=window.WildSquad?.load?.();
 return !!roster?.members?.some(m=>m.alive!==false)||
  !!safeBossRoster()?.members?.length; // An owned boss can replace a vanished ordinary actor.
}
function getAutoSnapshot(){
 try{const s=JSON.parse(localStorage.getItem(AUTOSAVE_KEY)||"null");return squadSnapshotAlive(s)?s:null}catch(_){return null}
}
function getCheckpoints(){
 try{const list=JSON.parse(localStorage.getItem(CHECKPOINTS_KEY)||"[]");return Array.isArray(list)?list.filter(squadSnapshotAlive).slice(0,3):[]}catch(_){return []}
}
function canPersistDeath(actor){
 if(debugTutorialSession)return false;
 try{
  const chronicle=localStorage.getItem(WORLD_CHRONICLE_KEY);
  if(chronicle!==null){
   const world=JSON.parse(chronicle);
   if(world?.version!==1||!Number.isFinite(world.elapsed)||world.elapsed<0)return false;
  }
  const raw=localStorage.getItem(AUTOSAVE_KEY);
  if(raw===null)return true;
  const snapshot=JSON.parse(raw);
  if(!isValidSnapshot(snapshot))return false;
  if(snapshot.saveSessionId&&snapshot.saveSessionId!==SAVE_TAB_ID&&snapshot.savedAt!==approvedForeignSaveAt)return false;
  return actor.squadIndividualId?snapshot.player.squadIndividualId===actor.squadIndividualId:
   actor.bossIndividualId?snapshot.player.bossIndividualId===actor.bossIndividualId:
   snapshot.player.type===actor.type&&!snapshot.player.squadIndividualId&&!snapshot.player.bossIndividualId;
 }catch(_){return false}
}
function clearDefeatedAutoSave(actor){
 if(!canPersistDeath(actor))return false;
 try{
  localStorage.removeItem(AUTOSAVE_KEY);
  return localStorage.getItem(AUTOSAVE_KEY)===null;
 }catch(_){return false}
}
function clearAutoSave(){
 if(debugTutorialSession)return;
 try{localStorage.removeItem(AUTOSAVE_KEY)}catch(_){}
}
function currentSnapshot(){
 if(!P||P.hp<=0||!(mode==="play"||mode==="pause"||mode==="upgrade"||mode==="inventory"||mode==="guide"||mode==="milestone"))return null;
 return {
  version:SAVE_SCHEMA,worldVersion:2,saveSessionId:SAVE_TAB_ID,savedAt:Date.now(),savedMode:mode==="upgrade"?"upgrade":"play",scoreRunId,
  player:{...P,base:undefined},camera:{x:cam.x,y:cam.y,yaw:cameraYaw,zoom:cameraZoom},
  elapsed,day,worldYearsElapsed:Math.floor(elapsed/120),worldChronicleElapsed:Math.max(elapsed,loadWorldChronicle().elapsed),kills,meals,hiddenHold,tutorialHuntBase,tutorialStashBase,expedition,freeStep,freeTarget,questVersion:questReady?1:0,mission,missionComplete,totalScore,eastTrailMask,eastTrailSupplyYears:[...eastTrailSupplyYears],eastWaterMask,eastWaterSupplyYears:[...eastWaterSupplyYears],
  weather,weatherTimer,nextWeather,thunderTimer,windDirection,treeFires:window.WildStormCover?.snapshot(),lightningStrike,lightningHistory,scoreTimer,spawnTimer,packLastSpawnAt:lastPackSpawnAt,denLevel,denStash,denStores:{...denStores},territoryClaims:[...territoryClaims],territoryLastSupply:[...territoryLastSupply],
  tideClaims:window.WildTideLine?.snapshot(),wreckSalvage:window.WildWreckSalvage?.snapshot(),shoreRescue:window.WildShoreRescue?.snapshot(),coastalTrials:window.WildCoastalTrials?.snapshot(),tidePassage:window.WildTidePassage?.snapshot(),seaRefuge:window.WildSeaRefuge?.snapshot(),shoreWindbreak:window.WildShoreWindbreak?.snapshot(),portCrossing:window.WildPortCrossing?.snapshot(),coastalTyphoon:window.WildCoastalTyphoon?.snapshot(),sunkenStation:window.WildSunkenStation?.snapshot(),returnSurf:window.WildReturnSurf?.snapshot(),tutorialSeen:[...tutorialSeen],mobs,carcasses,weaponScraps:weaponScraps.slice(0,18),weaponScrapSerial,plants,debris,birdFlocks,discoveredSites,earnedDiscoveries,ecology,ecologyClock,ecologyNews,worldEventJournal:worldEventJournal.slice(-40),strongRolls,strongTrophies
 };
}
// Retain only the last verified bytes and clock, never references to live actors.
let verifiedAutoRaw=null,verifiedAutoElapsed=0,verifiedAutoPantry=null;
let worldSaveConflict=false,lastSaveFailure="";
function failWorldSave(reason,message,error){
 lastSaveFailure=reason;
 if(message)console.warn("WILD RECLAIM: "+message,error||"");
 return false;
}
function pantryMirror(snapshot){
 if(!snapshot)return {};
 const {denLevel,denStash,denStores}=snapshot;
 return {denLevel,denStash,denStores:denStores&&typeof denStores==="object"?{...denStores}:denStores};
}
function worldSaveHint(){
 return lastSaveFailure==="other_tab"?"別タブでプレイ中です。ほかのタブを閉じ、この画面を再読み込みして「続きから」を選んでください":
  lastSaveFailure==="quota"?"ブラウザの保存容量が不足しています。セーブは削除せず、JSONバックアップを確認してください":
  lastSaveFailure==="blocked"?"ブラウザのデータ保存が許可されていません":
  lastSaveFailure==="data"?"前回のセーブを保護するため、上書きを停止しました。JSONバックアップを確認してください":"";
}
function saveAuto(){
 lastSaveFailure="";
 if(worldSaveConflict)return failWorldSave("data","autosave withheld after unverified rollback");
 // A menu reload or backup import must never persist a stale actor over restored roster data.
 const snapshot=currentSnapshot();
 if(!snapshot)return false;
 if(debugTutorialSession)return true;
 // Never replace a good save with a malformed/partial snapshot after a game update.
 if(!isValidSnapshot(snapshot)){
  console.warn("WILD RECLAIM: autosave rejected invalid state; previous save preserved");
  persistWorldChronicle();
  return false;
 }
 let validatedRaw,previousPantry=null;
 try{
  validatedRaw=localStorage.getItem(AUTOSAVE_KEY);
  if(validatedRaw){
   const explicitReset=localStorage.getItem("wild-reclaim-explicit-new-world-v1")==="1";
   let priorElapsed=null;
   if(validatedRaw===verifiedAutoRaw){
    priorElapsed=verifiedAutoElapsed;previousPantry=verifiedAutoPantry;
   }else{
    let previous;
    try{previous=JSON.parse(validatedRaw)}catch(_){
     return failWorldSave("data","existing autosave unreadable; refusing overwrite");
    }
    // Cross-tab / stale-version protection. Only a user-authorized NEW GAME resets the clock.
    // A new Continue may claim precisely the autosave it loaded, once.
    // An older tab is blocked even when its local world clock has advanced.
    if(previous?.saveSessionId&&previous.saveSessionId!==SAVE_TAB_ID&&!explicitReset&&
       (approvedForeignSaveAt===null||previous.savedAt!==approvedForeignSaveAt)){
     return failWorldSave("other_tab","another tab owns this autosave; stale write refused");
    }
    const valid=isValidSnapshot(previous);
    if(previous&&!valid&&!explicitReset){
     return failWorldSave("data","existing autosave invalid; preserve raw data for backup");
    }
    if(valid){priorElapsed=previous.elapsed;previousPantry=pantryMirror(previous);}
   }
   if(priorElapsed!==null&&snapshot.elapsed+1<priorElapsed&&!explicitReset&&!window.WildDebugSandbox?.active){
    return failWorldSave("other_tab","refusing older tab to overwrite newer world");
   }
  }
 }catch(error){return failWorldSave(error?.name==="SecurityError"?"blocked":"data","cannot verify current autosave",error);}
 // A pantry mismatch locks the pantry only. Carry forward the last
 // verified den mirror verbatim so a later Continue can still detect it.
 if(pantrySaveConflict){
  const protectedDen=previousPantry||{};
  for(const k of ["denLevel","denStash","denStores"]){
   if(Object.prototype.hasOwnProperty.call(protectedDen,k))snapshot[k]=protectedDen[k];
   else delete snapshot[k];
  }
 }
 // Persist roster vitals only after the world snapshot is durably verified.
 // A quota/readback failure must not advance roster HP/XP ahead of Continue.
 let snapshotSaved=false;
 let previousAutoRaw=null,previousAutoRead=false,encodedAuto=null;
 try{
  // Preserve exact previous bytes so a failed readback cannot destroy the last valid run.
  encodedAuto=JSON.stringify(snapshot);
  previousAutoRaw=localStorage.getItem(AUTOSAVE_KEY);
  if(previousAutoRaw!==validatedRaw)return failWorldSave("other_tab","autosave changed before commit");
  previousAutoRead=true;
  localStorage.setItem(AUTOSAVE_KEY,encodedAuto);
  if(localStorage.getItem(AUTOSAVE_KEY)!==encodedAuto)throw Error("autosave readback mismatch");
  verifiedAutoRaw=encodedAuto;verifiedAutoElapsed=snapshot.elapsed;verifiedAutoPantry=pantryMirror(snapshot);
  snapshotSaved=true;
  approvedForeignSaveAt=null;
 }catch(error){
  // Only undo our own unverified write. Never overwrite a newer save from another tab.
  if(previousAutoRead)try{
   const current=localStorage.getItem(AUTOSAVE_KEY);
   if(current===encodedAuto&&current!==previousAutoRaw){
    if(previousAutoRaw===null)localStorage.removeItem(AUTOSAVE_KEY);
    else localStorage.setItem(AUTOSAVE_KEY,previousAutoRaw);
    if(localStorage.getItem(AUTOSAVE_KEY)!==previousAutoRaw)throw Error("autosave rollback mismatch");
   }else if(current!==previousAutoRaw){
    worldSaveConflict=true;
    console.warn("WILD RECLAIM: concurrent autosave changed; further writes frozen");
   }
  }catch(rollbackError){
   worldSaveConflict=true;
   console.warn("WILD RECLAIM: autosave rollback failed; further writes frozen",rollbackError);
  }
  failWorldSave(error?.name==="QuotaExceededError"?"quota":error?.name==="SecurityError"?"blocked":"data","autosave storage quota, permissions, or readback",error);
 }
 // Keep roster vitals in step with a verified world save, never a rejected write.
 if(snapshotSaved)persistSquadVitals();
 // The smaller world journal may still fit when a full autosave cannot.
 persistWorldChronicle();
 return snapshotSaved;
}
function checkpointLabel(s){
 const animal=animals[s.player.type]?.name||"動物",lv=Math.max(1,Math.floor(s.player.level||1));
 const date=new Date(s.savedAt||0),when=Number.isFinite(date.getTime())?date.toLocaleString("ja-JP",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):"";
 return animal+" LV"+lv+"　YEAR "+String(Math.floor(Math.max(0,Number(s.elapsed)||0)/120)).padStart(3,"0")+(when?"　"+when:"");
}
function refreshSaveMenu(){
 const auto=getAutoSnapshot(),points=getCheckpoints();
 const aliveSquad=window.WildSquad?.load?.()?.members?.length||0;
 const aliveBosses=safeBossRoster()?.members?.length||0;
 if(!automaticTutorialShown){migrateSeenTutorial(auto);for(const point of points)migrateSeenTutorial(point)}
 const hasSave=!!auto||aliveSquad>0||aliveBosses>0; // Old checkpoints stay preserved but cannot bypass explicit reset from the title.
 $("menu").classList.toggle("has-saved-game",hasSave);
 $("menu").classList.toggle("has-auto-save",!!auto);
 const primary=auto||null;
 const debugMode=window.WildDebugSandbox?.active===true;
 $("continue-btn").classList.remove("hidden");
 $("resume-cta-label").textContent=debugMode?"デバッグモードで開始":"続きからプレイ";
 const resetButton=$("start-btn");
 if(resetButton)resetButton.textContent=debugMode?"デバッグモードで新規開始":"ゲームをリセットして新規で開始する";
 $("resume-cta-help").textContent=safeBossRoster()?.activeId?"ボス専用枠の選択個体で再開":aliveSquad?(window.WildSquad?.load?.()?.pendingStart?"動物をタップして操作個体を選び、開始":"動物をタップして操作個体を選び、再開"):hasSave?"保存した"+(animals[primary?.player?.type]?.name||"動物")+"で再開":"先に操作する動物を選んでください";
 $("continue-btn").disabled=!hasSave&&!debugMode;
 $("continue-detail").textContent=primary?checkpointLabel(primary):"";
 $("checkpoint-menu-btn").classList.toggle("hidden",!points.length);
 if(!points.length){$("checkpoint-list").classList.add("hidden");$("checkpoint-menu-btn").setAttribute("aria-expanded","false");}
 for(let i=0;i<3;i++){
  const button=$("checkpoint-slot-"+i),snapshot=points[i];
  button.classList.toggle("hidden",!snapshot);
  if(snapshot)button.textContent=(i+1)+". "+checkpointLabel(snapshot);
 }
}
// Reconcile already-completed goals in older saves without replaying lessons.
function reconcileRestoredGoals(){
 const previous=mission;
 if(mission===0&&meals>=1)mission=1;
 if(mission===1&&hiddenHold>=.75&&inVisibleShrubCover(P))mission=2;
 if(mission===2&&kills>tutorialHuntBase)mission=4;
 // Retired station objective: continue old saves at the practical den lesson.
 if(mission===3)mission=4;
 // A single successful deposit finishes the onboarding; territory/exploration are optional play.
 if(mission===4&&denStash>tutorialStashBase)mission=7;
 if(mission===5||mission===6)mission=7; // Old schema-2 optional-goal saves.
 if(mission===7){missionComplete=true;tutorialSeen.add(7)}
 for(let n=0;n<=Math.min(7,mission);n++)tutorialSeen.add(n);
 return mission!==previous;
}
function restoreSnapshot(snapshot){
 deathSharePending=false;window.WildDeathShare?.reset?.();
 approvedForeignSaveAt=null;
 if(!squadSnapshotAlive(snapshot))return false;
 // Checkpoints may not take ownership from a newer autosave in another tab.
 const activeSave=getAutoSnapshot();
 if(activeSave&&Number.isFinite(snapshot.savedAt)&&activeSave.savedAt===snapshot.savedAt&&
    activeSave.elapsed===snapshot.elapsed&&activeSave.scoreRunId===snapshot.scoreRunId&&
    activeSave.player?.squadIndividualId===snapshot.player?.squadIndividualId)
  approvedForeignSaveAt=activeSave.savedAt;
 migrateSeenTutorial(snapshot);
 choice=snapshot.player.type;
 selectNewGameAnimal(choice);
 let started=false;
 restoringSavedWorld=true;
 try{started=start()}finally{restoringSavedWorld=false}
 if(!started)return false;
 scoreRunId=scoreRunIdFromSnapshot(snapshot);
 const p=snapshot.player;
 P={...P,...p,base:animals[choice],type:choice};
 P.starterCargo=Object.hasOwn(FIRST_GEAR,choice)&&p.starterCargo===true&&!window.WildArsenal?.alreadyClaimed(starterId(choice));
 P.starterCrateBroken=choice==="boar"&&p.starterCrateBroken===true;
 P.stillTime=clamp(Number(P.stillTime)||0,0,2.5);P.beakStrike=false;P.beakVisual=0;P.attackAction=0;P.specialPending=null;P.specialWindup=0;P.specialVisual=0;P.shoebillSwingTime=0;
 Object.assign(P,normalizeSavedPlayerStats(p,animals[choice]));
 // Apply revised frog balance exactly once to legacy saves; preserve earned upgrades and HP ratio.
 if((choice==="giantTreeFrog"||choice==="pacmanFrog")&&!p.frogBalanceV1){
  const old=choice==="giantTreeFrog"?{hp:160,damage:25,rate:.42}:{hp:310,damage:38,rate:.64};
  const revised=animals[choice],ratio=P.maxHp>0?clamp(P.hp/P.maxHp,0,1):1;
  P.maxHp=Math.max(1,Math.round(P.maxHp*revised.hp/old.hp));
  P.hp=Math.max(0,Math.round(P.maxHp*ratio));
  P.damage=Math.max(1,Math.round(P.damage*revised.damage/old.damage));
  P.rate=Math.max(.12,P.rate*revised.rate/old.rate);
 }
 if(choice==="giantTreeFrog"||choice==="pacmanFrog")P.frogBalanceV1=true;
 // Preserve saved birth year; older SAVE_SCHEMA2 runs migrate without resetting the world clock.
 initializeLife(P,Math.max(Number(snapshot.elapsed)||0,Number(snapshot.worldChronicleElapsed)||0,loadWorldChronicle().elapsed),true);
 // SAVE_SCHEMA=2 predates some survival fields: never resume with NaN hunger.
 P.hunger=p.hunger==null||p.hunger===""?100:Number.isFinite(Number(p.hunger))?clamp(Number(p.hunger),0,100):100;
 if(choice==="cat"&&!p.catSpeedV2){
  // Older SAVE_SCHEMA=2 cat runs retain their upgrades. New 320+ saves are not amplified.
  // All legacy cats used base 239, including upgraded saves above 320.
  // Preserve the earned speed multiplier against the new base exactly once.
  const legacySpeed=Number(p.speed);
  const savedSpeed=Number.isFinite(legacySpeed)&&legacySpeed>0?legacySpeed:239;
  P.speed=Math.max(320,Math.round(savedSpeed*320/239));
  P.catSpeedV2=true;
 }
 P.inheritedTraits=Object.fromEntries(Object.keys(STRONG_TRAITS).map(type=>[type,P.inheritedTraits?.[type]===true]));
 P.carry=normalizeCarry(P.carry); // Legacy corpse/meat/berries compatibility.
 P.strongWound=clamp(Number(P.strongWound)||0,0,5.5);
 P.poisonTime=clamp(Number(P.poisonTime)||0,0,9);
 elapsed=Math.max(Number(snapshot.elapsed)||0,Number(snapshot.worldChronicleElapsed)||0,loadWorldChronicle().elapsed);window.WildCoast?.setYear(elapsed/120);window.WildTideLine?.restore(snapshot.tideClaims,elapsed);day=1+Math.floor(elapsed/85);
 P.x=clamp(p.x,P.r+12,WORLD.w-P.r-12);
 P.y=clamp(p.y,P.r+12,WORLD.h-P.r-12);
 if(P.type==="carp"&&!fishWaterAt(P.x,P.y)){
  const safe=nearestAquaticWater(P.x,P.y,P.r,regionAt(P.x,P.y))||
   nearestAquaticWater(START_LOCATIONS.river.x,START_LOCATIONS.river.y,P.r,4);
  if(!safe)return false;P.x=safe.x;P.y=safe.y;
 }else if(waterBlocksLand(P.x,P.y)&&!coastPaddleAllowed(P.x,P.y)&&!WATER_PLAYABLES.has(P.type)&&!(P.type==="shoebill"&&waterDepth(P.x,P.y)<=.24)){
  const safe=coastPaddleLanding(P)||nearestDryBank(P.x,P.y,P.r);if(safe){P.x=safe.x;P.y=safe.y;}
 }
 P.swimVisual=waterDepth(P.x,P.y)>.035?1:0;
 P.flying=FLYING_PLAYABLES.has(P.type)&&p.flying===true;
 P.flightAltitude=P.flying?clamp(Number(p.flightAltitude)||42,42,160):0;
 P.flightLanding=P.flying&&p.flightLanding===true;P.flightLandingWarned=false;
 const roof=roofAt(P.x,P.y);
 P.groundZ=roof;P.jumpHeight=roof+(P.flightAltitude||0);P.jumpTime=0;P.pounceTime=0;P.pounceRemaining=0;
 P.fallTime=0;P.dashTime=0;P.pendingStrike=false;P.chargeStrike=false;P.windup=0;
 P.vx=0;P.vy=0;syncCoastPaddle(P);P.jumpDive=false;P.jumpAmbush=false;P.wallKickTime=0;P.wallKicks=0;P.wallKickLast=-1;
 kills=snapshot.kills||0;meals=snapshot.meals||0;hiddenHold=snapshot.hiddenHold||0;
 tutorialHuntBase=Number.isFinite(snapshot.tutorialHuntBase)?clamp(snapshot.tutorialHuntBase,0,kills):kills;
 expedition=snapshot.expedition||1;freeStep=clamp(Math.floor(Number(snapshot.freeStep)||0),0,3);freeTarget=Number(snapshot.freeTarget)||0;questReady=snapshot.questVersion===1;
 mission=snapshot.mission||0;missionComplete=!!snapshot.missionComplete||mission>=7;
 eastTrailMask=window.WildEastExpedition?.cleanMask?.(snapshot.eastTrailMask)||0;
 eastTrailSupplyYears=Array.from({length:8},(_,i)=>{
  const value=Number(snapshot.eastTrailSupplyYears?.[i]);return Number.isFinite(value)&&value>=-99&&value<=1000000?Math.floor(value):-99;
 });
 eastWaterMask=window.WildEastExpedition?.cleanWaterMask?.(snapshot.eastWaterMask)||0;
 eastWaterSupplyYears=Array.from({length:4},(_,i)=>{
  const v=Number(snapshot.eastWaterSupplyYears?.[i]);
  return Number.isFinite(v)&&v>=-99&&v<=1000000?Math.floor(v):-99;
 });eastTrailClock=0;eastTrailHazardNoticeAt=-100;
 tutorialSeen.clear();
 // Old saves skipped the current lesson (especially stage 4); completed earlier stages are not replayed.
 for(const stage of TUTORIAL_STAGES)if(stage<mission||(!debugTutorialSession&&tutorialLessonsSeenEver.has(stage)))tutorialSeen.add(stage);
 if(mission>=7)tutorialSeen.add(7);
 totalScore=snapshot.totalScore||0;weather=["CLEAR","CLOUDY","RAIN","THUNDER","FOG","WIND","SNOW"].includes(snapshot.weather)?snapshot.weather:"CLEAR";
 window.WildStormCover?.restore(snapshot.treeFires);
 lightningStrike=snapshot.lightningStrike&&Number.isFinite(snapshot.lightningStrike.x)&&Number.isFinite(snapshot.lightningStrike.y)&&Number.isFinite(snapshot.lightningStrike.countdown)?
 {x:clamp(snapshot.lightningStrike.x,24,WORLD.w-24),y:clamp(snapshot.lightningStrike.y,24,WORLD.h-24),kind:String(snapshot.lightningStrike.kind||"ground"),countdown:clamp(snapshot.lightningStrike.countdown,0,2),afterglow:clamp(snapshot.lightningStrike.afterglow||0,0,1)}:null;
 lightningHistory=Array.isArray(snapshot.lightningHistory)?snapshot.lightningHistory.filter(e=>e&&Number.isFinite(e.year)&&Number.isFinite(e.x)&&Number.isFinite(e.y)).slice(-24):[];
  if(!lightningHistory.length)lightningHistory=loadWorldChronicle().lightningHistory;
 weatherTimer=Number.isFinite(snapshot.weatherTimer)&&snapshot.weatherTimer>0?snapshot.weatherTimer:rnd(24,45);
 nextWeather=null;weather=tokyoWeatherAt(elapsed);weatherTimer=85-(elapsed%85);
 thunderTimer=Number.isFinite(snapshot.thunderTimer)&&snapshot.thunderTimer>0?snapshot.thunderTimer:9;
 thunderFlash=0;windDirection=Number.isFinite(snapshot.windDirection)?snapshot.windDirection:0;
 scoreTimer=snapshot.scoreTimer||0;spawnTimer=clamp(Number(snapshot.spawnTimer)||0,0,WILDLIFE.spawnInterval);lastPackSpawnAt=Number.isFinite(snapshot.packLastSpawnAt)&&snapshot.packLastSpawnAt<=elapsed?snapshot.packLastSpawnAt:elapsed;lastPopulatedRegion=regionAt(P.x,P.y)+(mountainHabitat(P.x,P.y)?
  ":"+MOUNTAIN.zone(P.x):"");
 denLevel=clamp(Math.floor(snapshot.denLevel||1),1,DEN_MAX_LEVEL);
 denStores=normalizeDenStores(snapshot.denStores,snapshot.denStash||0);syncDenStash();restoreSharedDen();
 tutorialStashBase=Number.isFinite(snapshot.tutorialStashBase)?clamp(snapshot.tutorialStashBase,0,denStash):denStash;
 territoryClaims=Array.isArray(snapshot.territoryClaims)&&snapshot.territoryClaims.length===3?snapshot.territoryClaims.map(Boolean):[false,false,false];
 territoryLastSupply=Array.isArray(snapshot.territoryLastSupply)&&snapshot.territoryLastSupply.length===3?snapshot.territoryLastSupply:[day,day,day];
 const cleanWorld=sanitizeSavedWorld(snapshot);
 mobs=cleanWorld.mobs;carcasses=cleanWorld.carcasses;
 weaponScrapSerial=Math.max(0,Math.min(1000000,Math.floor(Number(snapshot.weaponScrapSerial)||0)));
 weaponScrapClock=0;weaponGuardianClock=0;salvageReturnUpgrade=null;
 const seenScraps=new Set();
 weaponScraps=(Array.isArray(snapshot.weaponScraps)?snapshot.weaponScraps:[]).slice(0,18).filter(d=>
  d&&typeof d.id==="string"&&/^scrap:[a-zA-Z0-9._:-]{1,132}$/.test(d.id)&&
  Number.isSafeInteger(d.seed)&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&
  d.x>=8400&&d.x<=WORLD.w&&d.y>=0&&d.y<=WORLD.h&&
  !seenScraps.has(d.id)&&!window.WildArsenal?.alreadyClaimed?.(d.id)&&!collides(d.x,d.y,20)
 ).map(d=>{seenScraps.add(d.id);return {id:d.id,x:d.x,y:d.y,seed:d.seed,foundAt:Number(d.foundAt)||0,pulse:Number(d.pulse)||0,guardianAwake:d.guardianAwake===true,
  // Legacy caches retain their original rules; newly generated contested caches
  // cannot be claimed until their named guardian is actually defeated.
  guardState:["pending","engaged","cleared"].includes(d.guardState)?
   (d.guardState==="cleared"&&!d.guardianAwake?"pending":d.guardState):
   d.guardianAwake===true?"legacy":"pending",
  siegeTotal:Math.max(0,Math.min(3,Math.floor(Number(d.siegeTotal)||0))),
  siegeDefeated:Math.max(0,Math.min(3,Math.floor(Number(d.siegeDefeated)||0)))}});
 // Old checkpoints may predate the optional serial field; never reuse a
 // claimed vault id from this or an older checkpoint lineage.
 // Durable endgame victory wins over older checkpoints, including older
 // SAVE_SCHEMA2 mobs that still contain the alive final monster.
 if(window.WildWorldEnd?.read?.()?.stage==="defeated")
  mobs=mobs.filter(m=>m.type!=="worldEnd"&&!m.worldEndBoss);
 // 旧セーブの同行AIは敵・野生動物としても復活させず、操作個体だけ復元する。
 mobs=mobs.filter(m=>!m.companion && !m.squadIndividualId);

  strongRolls=snapshot.strongRolls&&typeof snapshot.strongRolls==="object"&&!Array.isArray(snapshot.strongRolls)?JSON.parse(JSON.stringify(snapshot.strongRolls)):{};
  strongTrophies=snapshot.strongTrophies&&typeof snapshot.strongTrophies==="object"?{...snapshot.strongTrophies}:{};
  strongRegionCurrent=-1;normalizeStrongBossSave();
 for(const c of carcasses)normalizeRemains(c);
 for(const m of mobs){
  // In-flight special warnings never resolve on load without showing a fresh tell.
  m.signature=null;m.signatureCooldown=clamp(Number(m.signatureCooldown)||0,0,16);
  m.signatureUse=clamp(Math.floor(Number(m.signatureUse)||0),0,1000);
  m.bossPresenceShown=false;
  if(m.type==="mountainGoat"){m.headbuttTell=0;m.headbuttArmed=false;}
  m.cornerTell=0;m.cornerArmed=false;m.defenseTell=0;m.defenseArmed=false;
  if(m.type==="serow"||m.type==="zebra"){m.defenseTell=0;m.defenseArmed=false;}
  m.reactiveUntil=0;m.attackVariation=null;
   if(m.type==="dog"){m.foodTheftTell=0;m.foodTheftArmed=false;m.foodTheftCooldown=Math.max(1,Number(m.foodTheftCooldown)||0);}
  if(m.type==="giantGorilla")m.rock=null;
  if(m.type==="macaque"){m.macaqueStone=null;m.macaqueTell=0;m.treeHeight=0;m.groundZ=0;m.evadeHeight=0;}
  if(m.type==="chimpanzee"){m.chimpStone=null;m.chimpTell=0;m.chimpAttackKind=null;m.treeHeight=0;m.groundZ=0;m.evadeHeight=0;}
  if(m.type==="giantEagle"){m.airPhase="circle";m.airHeight=Math.max(90,Number(m.airHeight)||125);m.airTimer=1.4;m.airTarget=null;m.airHit=false;m.windup=0;}
  if(isAquaticStrong(m)){
   // Keep saved aquatic bosses in the river/canal; never migrate them onto land.
   const safe=nearestAquaticWater(m.x,m.y,m.r||18,m.strongRegion);
   if(safe){m.x=safe.x;m.y=safe.y;}
   // A load must not release a previously queued strike without its warning.
   m.aquaticStrike=false;m.windup=0;m.windupTotal=0;
   m.wildAttack=clamp(Number(m.wildAttack)||0,0,3);
  }else if(m.type!=="giantEagle"&&waterBlocksLand(m.x,m.y)){
   // Aerial species may resume above water; only ground species move to the bank.
   const safe=nearestDryBank(m.x,m.y,m.r||18);if(safe){m.x=safe.x;m.y=safe.y;}
  }
  m.evadeCooldown=clamp(Number(m.evadeCooldown)||0,0,8);
  m.evadeTime=0;m.evadeDuration=0;m.evadeRemaining=0;m.evadeSpeed=0;m.evadeHeight=0;
  m.evadeAngle=Number.isFinite(m.evadeAngle)?m.evadeAngle:0;
  m.restNeed=Number.isFinite(m.restNeed)?clamp(m.restNeed,0,1):null;
  m.restTime=Number.isFinite(m.restTime)?clamp(m.restTime,0,12):0;
  m.restCooldown=Number.isFinite(m.restCooldown)?clamp(m.restCooldown,0,30):0;
  m.resting=m.restTime>0;
  m.shelterDoorX=Number.isFinite(m.shelterDoorX)?m.shelterDoorX:null;
  m.shelterDoorY=Number.isFinite(m.shelterDoorY)?m.shelterDoorY:null;
  m.shelterPhase=m.shelterPhase===1?1:0;
  m.forageNeed=Number.isFinite(m.forageNeed)?clamp(m.forageNeed,0,1):null;
  m.forageCooldown=clamp(Number(m.forageCooldown)||0,0,8);
  m.foragePose=0;
  m.feedAfterKill=clamp(Number(m.feedAfterKill)||0,0,8);
  m.feedClaimToken=typeof m.feedClaimToken==="string"&&m.feedClaimToken.length<80?m.feedClaimToken:null;
  m.feedClaimUntil=Number.isFinite(m.feedClaimUntil)?Math.max(0,m.feedClaimUntil):0;
  m.feedBitesRemaining=Number.isFinite(m.feedBitesRemaining)?clamp(Math.floor(m.feedBitesRemaining),0,6):0;
  m.scavengeNeed=Number.isFinite(m.scavengeNeed)?clamp(m.scavengeNeed,0,1):null;
  m.scavengeCooldown=clamp(Number(m.scavengeCooldown)||0,0,8);
  m.thirstNeed=Number.isFinite(m.thirstNeed)?clamp(m.thirstNeed,0,1):null;
  m.drinkCooldown=clamp(Number(m.drinkCooldown)||0,0,10);
  m.drinkPose=0;
  m.feintTime=0;m.feintRemaining=0;m.feintSpeed=0;
  m.feintAngle=Number.isFinite(m.feintAngle)?m.feintAngle:0;
  m.feintCooldown=clamp(Number(m.feintCooldown)||0,0,8);
 }
 const expandedPlants=plants.filter(item=>item.x>4200||item.y>2400);
 const expandedDebris=debris.filter(item=>item.x>4200||item.y>2400);
 plants=snapshot.worldVersion===2?cleanWorld.plants:cleanWorld.plants.concat(expandedPlants);
 ensureDenCover();
 if(mission<=1)ensureTrainingCoverNear(P);
 debris=snapshot.worldVersion===2?cleanWorld.debris:cleanWorld.debris.concat(expandedDebris);
 const chronicleSites=loadWorldChronicle();
 const savedSites=Array.isArray(snapshot.discoveredSites)?snapshot.discoveredSites:[];
 discoveredSites=[...new Set([...savedSites,...chronicleSites.discoveredSites,...chronicleSites.earnedDiscoveries])]
  .filter(id=>EXPLORE_SITES.some(site=>site.id===id));
 ecology=Array.isArray(snapshot.ecology)&&snapshot.ecology.length===8?snapshot.ecology.map((e,i)=>({
  prey:clamp(Number(e?.prey)||initialEcology()[i].prey,4,86),
  predators:clamp(Number(e?.predators)||initialEcology()[i].predators,3,31),
  food:clamp(Number(e?.food)||55,10,94),
  pressure:clamp(Number(e?.pressure)||0,0,5),
  dominance:clamp(Math.floor(Number(e?.dominance)||0),0,2),
  events:clamp(Math.floor(Number(e?.events)||0),0,9999)
 })):initialEcology();
 ecologyClock=clamp(Number(snapshot.ecologyClock)||0,0,14.99);
 ecologyNews=typeof snapshot.ecologyNews==="string"?snapshot.ecologyNews.slice(0,100):"生態系は変化し続けている";
 const incidentMap=new Map();
 for(const e of [...cleanWorldEventJournal(loadWorldChronicle().worldEventJournal),
                 ...cleanWorldEventJournal(snapshot.worldEventJournal)]){
  incidentMap.set(e.kind+"|"+e.at+"|"+e.label,e);
 }
 worldEventJournal=[...incidentMap.values()].sort((a,b)=>a.at-b.at).slice(-40);
 // Only advance the current, valid autosave after a real absence. Old checkpoints,
 // stale tabs, debug sessions, future timestamps and the world clock are untouched.
 const freshest=getAutoSnapshot(),now=Date.now();
 const offlineEligible=!debugTutorialSession&&!window.WildDebugSandbox?.active&&
  Number.isFinite(snapshot.savedAt)&&snapshot.savedAt===freshest?.savedAt&&
  snapshot.elapsed+1>=loadWorldChronicle().elapsed;
 if(offlineEligible){
  const offline=window.WildEraEcology?.offlineAdvance?.(ecology,snapshot.savedAt,now,elapsed/120,loadCaveSeal().stage);
  if(offline?.steps>0){
   ecology=offline.regions;
   for(const e of offline.events||[])worldEventJournal.push({year:Math.floor(elapsed/120),at:now,
    kind:"offline-ecology",label:(e.source==="cave-seal"?"東部山岳":districts[e.region])+"："+e.label+"（不在中の生態変化）"});
   worldEventJournal=worldEventJournal.slice(-40);
   ecologyNews="不在中に"+offline.steps+"回の地域生態変化が起きた";
  }
 }
 earnedDiscoveries=Array.isArray(snapshot.earnedDiscoveries)?
 snapshot.earnedDiscoveries.filter(id=>typeof id==="string"&&DISCOVERY_PERKS[id]):[];
 window.WildWreckSalvage?.restore(snapshot.wreckSalvage);
 window.WildShoreRescue?.restore(snapshot.shoreRescue);
 window.WildCoastalTrials?.restore(snapshot.coastalTrials);
 window.WildTidePassage?.restore(snapshot.tidePassage);
 window.WildSeaRefuge?.restore(snapshot.seaRefuge,elapsed);
 window.WildShoreWindbreak?.restore(snapshot.shoreWindbreak);
 window.WildPortCrossing?.restore(snapshot.portCrossing);
 window.WildCoastalTyphoon?.restore(snapshot.coastalTyphoon);
 window.WildSunkenStation?.restore(snapshot.sunkenStation);
 window.WildReturnSurf?.restore(snapshot.returnSurf);window.WildRoofWind?.reset();
 for(const id of discoveredSites)awardDiscovery(id,true);
 if(Array.isArray(snapshot.birdFlocks)&&snapshot.birdFlocks.length<=30){
  birdFlocks=snapshot.birdFlocks.filter(normalizeBirdRoost);
 }
 cameraYaw=Number.isFinite(snapshot.camera?.yaw)?snapshot.camera.yaw:0;
 cameraZoom=clamp(Number.isFinite(snapshot.camera?.zoom)?snapshot.camera.zoom:.8,CAMERA_ZOOM_MIN,CAMERA_ZOOM_MAX);
 updateCameraView();
 cam.x=clamp(Number.isFinite(snapshot.camera?.x)?snapshot.camera.x:P.x-vw/2,0,Math.max(0,WORLD.w-vw));
 cam.y=clamp(Number.isFinite(snapshot.camera?.y)?snapshot.camera.y:P.y-vh/2,0,Math.max(0,WORLD.h-vh));
 huntTarget=null;ambushTarget=null;huntSlowUntil=0;pounceStreaks.length=0;$("hunt-cinematic").classList.remove("show");guideWisp=null;guideGoal=null;guideCache=null;particles=[];popups=[];autosaveClock=0;
 resetControls();
 try{saveDenLevel();saveDenStash();saveTerritoryClaims()}catch(_){}
 mode=snapshot.savedMode==="upgrade"?"upgrade":"play";show(mode==="upgrade"?"upgrade":"");
 reconcileRestoredGoals();
 // Recover the player and saved wildlife from new cave pillars and mountain rocks.
 // This also repairs old city gaps without changing SAVE_SCHEMA=2 or checkpoint counts.
 const playerRepositioned=recoverPlayerFromGap(P);
 const wildlifeRepositioned=repairRestoredMountainMobs();
 // Saved cameras can belong to an old viewport or be stranded away from the player.
 // Always make the restored animal visible on the first rendered frame.
 cam.x=clamp(P.x-vw/2,0,Math.max(0,WORLD.w-vw));
 cam.y=clamp(P.y-vh/2,0,Math.max(0,WORLD.h-vh));
 const nearbyPredatorsRestored=ensureLocalPredators(regionAt(P.x,P.y)===7?2:1);
 syncSquadFollowers();
 // One actor only: do not temporarily activate and save an ordinary leader
 // when the boss roster has an explicitly selected playable boss.
 if(safeBossRoster()?.activeId){
  if(!applyBossLeader(false))return false;
 }else if(window.WildSquad?.load?.()?.members?.length){
  if(!applySquadLeader(false))return false;
 }
 restoreReleasedWildlife();enterStrongStage();syncHUD(Math.floor((elapsed%85)/85*24));drawMini();
 if(playerRepositioned||wildlifeRepositioned)notify("地形変更に合わせて安全な位置へ復元");
 saveAuto();if(mission>6)announceObjective();notify("保存した場所から再開");
 return true;
}
function recordCheckpoint(){
 if(debugTutorialSession){$("checkpoint-save-status").textContent="通しテスト中はチェックポイントを変更しません";return false;}
 if(mode!=="pause")return false;
 const snapshot=currentSnapshot();
 if(!snapshot)return false;
 try{
  const points=[snapshot,...getCheckpoints()].slice(0,3);
  localStorage.setItem(CHECKPOINTS_KEY,JSON.stringify(points));
  $("checkpoint-save-status").textContent="保存完了："+checkpointLabel(snapshot);
  saveAuto();
  return true;
 }catch(_){
  $("checkpoint-save-status").textContent="保存できませんでした。端末の保存容量・設定を確認してください。";
  return false;
 }
}



/* STRONG-COMBAT-4-V2: separate timing, impact, binding and charge. */
const STRONG_ATTACK_PROFILES={
 cheetah:{windup:.30,reach:63,cooldown:1.35,damage:.94,tell:"チーターの高速接近！"},
 lion:{windup:.57,reach:79,cooldown:1.57,damage:1.06,tell:"ライオンが構えた！"},
 giraffe:{windup:.63,reach:102,cooldown:1.78,damage:1.06,tell:"キリンが首を振りかぶる！"},
 elephant:{windup:1.07,reach:125,cooldown:2.3,damage:1.08,tell:"ゾウが鼻を振り上げた！"},
 hippo:{windup:.80,reach:112,cooldown:2.0,damage:1.04,tell:"カバの縄張り突進！"},
 strayCat:{windup:.29,reach:58,cooldown:1.24,damage:.90,tell:"猫が飛びかかる！"},
 wildFox:{windup:.36,reach:68,cooldown:1.46,damage:1.03,tell:"狐が飛びかかる！"},
 weasel:{windup:.25,reach:43,cooldown:1.08,damage:.90,tell:"イタチの噛みつき！"},
 raccoonDog:{windup:.45,reach:49,cooldown:1.4,damage:1.03,tell:"タヌキが威嚇！"},
 venomSnake:{windup:.46,reach:46,cooldown:1.65,damage:.87,tell:"毒牙に注意！"},
 giantSnake:{windup:.86,reach:58,cooldown:1.75,damage:1.05,tell:"巻き付き予兆！"},
 oldBear:{windup:.92,reach:58,cooldown:1.62,damage:1.22,tell:"重い爪の予兆！"},
 giantBoar:{windup:.76,reach:125,cooldown:1.46,damage:1.12,tell:"猛突進予兆！"},
 blackPanther:{windup:.43,reach:108,cooldown:1.26,damage:1.06,tell:"飛びかかり予兆！"},
 oneEyedWolf:{windup:.65,reach:108,cooldown:1.48,damage:1.12,tell:"回り込み予兆！"},
 whiteTiger:{windup:.57,reach:132,cooldown:1.67,damage:1.23,tell:"跳躍予兆！"},
 giantHyena:{windup:.48,reach:57,cooldown:1.18,damage:1.03,tell:"執拗な噛み付き！"},
 giantLion:{windup:.72,reach:68,cooldown:2.12,damage:.73,tell:"咆哮！ 連撃に注意！"},
 giantMoose:{windup:.81,reach:130,cooldown:1.83,damage:1.04,tell:"巨大な角が迫る！"},
 giantBuffalo:{windup:.98,reach:145,cooldown:2.05,damage:1.13,tell:"群れを守る猛突進！"},
 giantCrocodile:{windup:.64,reach:142,cooldown:2.4,damage:1.10,tell:"水面から急襲！"},
 giantHippo:{windup:.93,reach:160,cooldown:2.7,damage:1.18,tell:"水辺から突進！"},
 giantAnaconda:{windup:.82,reach:125,cooldown:2.2,damage:.94,tell:"水面の巻き付き！"},
 giantLizard:{windup:.54,reach:69,cooldown:1.63,damage:.93,tell:"大トカゲの噛み付き！"},
 rhino:{windup:.98,reach:157,cooldown:2.35,damage:1.18,tell:"サイが角を下げた！"},
 giantGorilla:{windup:.86,reach:245,cooldown:2.55,damage:1.12,tell:"ゴリラが岩を持ち上げた！"},
 giantElephant:{windup:1.12,reach:162,cooldown:2.65,damage:1.24,tell:"ゾウが踏み鳴らす！"},
 albinoWolf:{windup:.52,reach:118,cooldown:1.43,damage:1.02,tell:"白い影が飛びかかる！"},
 giantEagle:{windup:.84,reach:95,cooldown:3.4,damage:1.08,tell:"大鷲が急降下！"}
};
// Food and safe den rest shorten a strong enemy's bleeding wound.
function sootheStrongWound(foodPoints,atHome=false){
 if(!P||!(P.strongWound>0))return 0;
 const relief=Math.min(P.strongWound,Math.max(0,Number(foodPoints)||0)*(atHome?.15:.08));
 P.strongWound=Math.max(0,P.strongWound-relief);
 return relief;
}
// Single shared contact calculation: telegraph range and strike reach must agree.
// A long-neck giraffe can strike from farther away, but the fixed strike
// direction, line of sight and recovery frames still permit an honest dodge.
// A fully overlapping animal must remain hittable regardless of where either
// sprite is facing. Use the physical radii, not the displayed head/neck position.
function hitboxesOverlap(a,b,distance){
 const d=Number.isFinite(distance)?distance:Math.hypot((a?.x||0)-(b?.x||0),(a?.y||0)-(b?.y||0));
 return d<=Math.max(3,(Number(a?.r)||12)+(Number(b?.r)||12));
}
function ordinaryMeleeReach(m){
 const advertised=STRONG_ATTACK_PROFILES[m.type]?.reach??(m.type==="boar"?115:m.type==="alpha"?112:37);
 const cap=m.type==="giraffe"?95:["elephant","giantElephant"].includes(m.type)?84:m.strongBoss?65:50;
 return P.r+m.r+Math.min(cap,Math.max(18,advertised)*Math.min(1.25,m.attackVariation?.reach||1));
}
function applyOrdinaryStrikeEffect(m,angle){
 const alt=!m.strongBoss&&m.attackVariation;
 if(!alt||!P)return;
 if(alt.stamina)P.sp=clamp(P.sp-alt.stamina,0,100);
 if(alt.slow)P.strongSlow=Math.max(P.strongSlow||0,alt.slow);
 if(alt.knock)move(P,Math.cos(angle)*alt.knock,Math.sin(angle)*alt.knock);
 label(P.x,P.y-57,alt.name,"#ffd9aa");
}
function applyStrongStrikeEffect(m,angle,charging=false){
 if(m.type==="giantLizard"){
  P.strongWound=Math.max(P.strongWound||0,5.5);label(P.x,P.y-48,"噛み傷で出血！","#f9b2a2");
 }else if(m.type==="giantGorilla"){
  P.strongSlow=Math.max(P.strongSlow||0,1.4);P.sp=clamp(P.sp-15,0,100);label(P.x,P.y-48,"つかまれた！","#ffd2a6");
 }else if(m.type==="giantElephant"){
  P.sp=clamp(P.sp-20,0,100);move(P,Math.cos(angle)*62,Math.sin(angle)*62);label(P.x,P.y-48,"踏みつけと鼻の一撃！","#ffd2a6");
 }else if(m.type==="giantEagle"){
  P.sp=clamp(P.sp-13,0,100);label(P.x,P.y-48,"大鷲の爪！","#ffd9a6");
 }else if(m.type==="albinoWolf"){
  P.sp=clamp(P.sp-12,0,100);label(P.x,P.y-48,"白狼の急襲！","#ffe3c0");
 }else if(m.type==="rhino"){
  P.sp=clamp(P.sp-16,0,100);move(P,Math.cos(angle)*68,Math.sin(angle)*68);label(P.x,P.y-48,"角突進！","#ffbf91");
 }else if(m.type==="giantCrocodile"){
  P.strongSlow=Math.max(P.strongSlow||0,1.2);
  move(P,Math.cos(angle+Math.PI)*17,Math.sin(angle+Math.PI)*17);
  label(P.x,P.y-48,"水際へ引き込まれる！","#ffca9e");
 }else if(m.type==="giantHippo"){
  move(P,Math.cos(angle)*49,Math.sin(angle)*49);
  P.sp=clamp(P.sp-13,0,100);
  label(P.x,P.y-48,"水辺の強烈な突進！","#ffc69e");
 }else if(m.type==="giantAnaconda"){
  P.strongSlow=Math.max(P.strongSlow||0,2.8);
  P.sp=clamp(P.sp-10,0,100);
  label(P.x,P.y-48,"締め付けで移動低下！","#ffd4a5");
 }else if(m.type==="giantSnake"){
  P.strongSlow=Math.max(P.strongSlow||0,1.9);
  label(P.x,P.y-48,"締め付け！ 動きが鈍る","#ffc7a6");
 }else if(m.type==="giantLion"){
  P.sp=clamp(P.sp-12,0,100);label(P.x,P.y-48,"咆哮で持久力 -12","#ffd2a1");
 }else if(m.type==="giantHyena"){
  P.sp=clamp(P.sp-16,0,100);
  label(P.x,P.y-48,"持久力 -16","#ffc4a2");
 }else if(m.type==="oneEyedWolf"||m.type==="oldBear"||m.type==="giantBoar"||m.type==="blackPanther"||m.type==="whiteTiger"||m.type==="giantMoose"||m.type==="giantBuffalo"){
  const knock=m.type==="oldBear"?39:m.type==="giantBoar"?48:m.type==="whiteTiger"?38:m.type==="giantMoose"?43:m.type==="giantBuffalo"?62:m.type==="oneEyedWolf"?18:23;
  if(m.type==="giantMoose")P.sp=clamp(P.sp-10,0,100);
  move(P,Math.cos(angle)*knock,Math.sin(angle)*knock);
  if(m.type==="oneEyedWolf")P.sp=clamp(P.sp-8,0,100);
  label(P.x,P.y-48,charging?"吹き飛ばされた！":"強烈な一撃！","#ffbf91");
 }
}

/* BOSS-SIGNATURES-V1: 20 species × two distinct, avoidable signature attacks.
 * The patterns are a pure module; all HP and save state remain in game.js. */
const BOSS_PATTERNS=window.WildBossPatterns;
let lastBossPresenceAt=-1e9,bossPresenceUntil=0;
// Strong encounters change the nearby ecology: ordinary wildlife visibly
// scatters without creating any new groups or raising the population cap.
function scatterWildlifeAroundBoss(m,dt){
 if(!m?.strongBoss||!P)return;
 m.auraClock=Math.max(0,(m.auraClock||0)-dt);
 if(m.auraClock>0)return;
 m.auraClock=.83;
 for(const q of mobs){
  if(q===m||q.hp<=0||q.strongBoss||Object.prototype.hasOwnProperty.call(STRONG_NAMES,q.type))continue;
  const radius=species[q.type]?.prey?290:170;
  if(dist(q,m)>radius||lineBlocked(m,q))continue;
  q.flee=Math.max(q.flee||0,1.45);
  q.fleeThreatX=m.x;q.fleeThreatY=m.y;
  q.dir=Math.atan2(q.y-m.y,q.x-m.x);q.escapeTimer=0;
  q.resting=false;q.restTime=0;
 }
}
function revealBossPresence(m,d){
 if(!m?.strongBoss||!P||d>535||m.bossPresenceShown||!visible(m.x,m.y,95)||mode!=="play")return false;
 // A screen-space hit is not a sighting: postpone the Old Bear's one-time
 // warning until no obstacle stands between the animal and the bear.
 const ordinaryBear=m.type==="oldBear"&&!m.apexHunter&&!m.companion&&!m.releasedIndividualId&&!m.salvageCacheId;
 if(ordinaryBear&&lineBlocked(P,m))return false;
 if(elapsed-lastBossPresenceAt<14)return false;
 m.bossPresenceShown=true;lastBossPresenceAt=elapsed;bossPresenceUntil=elapsed+2.55;
 const panel=$("boss-presence");
 if(panel){
  const style=ordinaryBear?bearStyle():null;
  $("boss-presence-name").textContent=ordinaryBear?starterText("老熊","Old Bear"):(STRONG_NAMES[m.type]||"正体不明の強敵");
  $("boss-presence-sub").textContent=style==="reach"?starterText(
   "地割れの円から出て、長柄で反撃。","Step outside the slam, then use your reach."):
   style==="quick"?starterText("十字爪を斜めに避け、速手で二連撃。","Dodge the cross diagonally, then strike twice."):
   ordinaryBear?starterText("踏み込む前に、攻撃の予兆を見極めよう。","Watch the wind-up before closing in."):
   "危険な気配。攻撃範囲を見極めろ";
  panel.classList.add("active");
 }
 shake=Math.max(shake,2.7);playEffect("howl",{volume:.13,rate:.69});
 return true;
}
function applyBossSignatureEffect(m,s){
 if(!P||!s)return;
 const outward=Math.atan2(P.y-m.y,P.x-m.x);
 const push=n=>move(P,Math.cos(outward)*n,Math.sin(outward)*n);
 const stamina=n=>{P.sp=clamp(P.sp-n,0,100);};
 const slow=n=>{P.strongSlow=Math.max(P.strongSlow||0,n);};
 const wound=n=>{P.strongWound=Math.max(P.strongWound||0,n);};
 // Each species keeps a distinct consequence beyond damage, with short,
 // reversible debuffs rather than unavoidable death/status stacking.
 switch(m.type){
  case "alpha":stamina(17);P.noiseBurst=Math.max(P.noiseBurst||0,1.3);break;
  case "giantSnake":slow(2.9);break;
  case "oldBear":stamina(25);wound(1.35);break;
  case "giantBoar":push(42);slow(1.15);break;
  case "blackPanther":wound(3.4);break;
  case "oneEyedWolf":stamina(14);push(21);break;
  case "whiteTiger":push(31);wound(1.7);break;
  case "giantHyena":stamina(15);slow(1.65);break;
  case "giantLion":stamina(26);slow(.95);break;
  case "giantMoose":push(61);stamina(12);break;
  case "giantBuffalo":push(51);stamina(18);break;
  case "giantCrocodile":slow(1.55);move(P,Math.cos(outward+Math.PI)*16,Math.sin(outward+Math.PI)*16);break;
  case "giantHippo":push(66);stamina(16);break;
  case "giantAnaconda":slow(3.35);stamina(17);break;
  case "giantLizard":wound(4.3);break;
  case "rhino":push(69);stamina(23);break;
  case "giantGorilla":stamina(21);push(28);break;
  case "giantElephant":stamina(26);push(79);break;
  case "albinoWolf":slow(1.05);P.noiseBurst=Math.max(P.noiseBurst||0,1.25);break;
  case "giantEagle":stamina(16);push(37);break;
 }
 // Each variant is not merely a renamed effect. The second move has a
 // different telegraph shape and exchanges impact for a brief stamina hit.
 if(m.signatureUse%2===0)stamina(4);
}
// The old bear already alternates a radial slam and a targeted diagonal
// dodge. Only a clean existing signature miss exposes either counter.
const oldBearWindows=new WeakMap();
const BEAR_COUNTER_SECONDS={reach:1.23,quick:1.12};
function bearReadout(m,style){
 if(m?.type!=="oldBear"||!m.strongBoss||m.hp<=0||m.apexHunter||m.companion||m.releasedIndividualId||m.salvageCacheId)return null;
 const seconds=BEAR_COUNTER_SECONDS[style];
 if(typeof seconds!=="number")return null;
 const w=bearCounter(m,style);
 if(w)return {kind:"counter",ratio:clamp((w.until-elapsed)/seconds,0,1),hits:w.hits,slots:style==="reach"?1:2};
 const attack=m.signature;
 if(attack&&attack.shape===(style==="reach"?"ground":"cross")&&attack.time>0&&attack.total>0)
  return {kind:"windup",ratio:clamp(attack.time/attack.total,0,1),hits:0,slots:0};
 return null;
}
function drawBearReadout(m,cue){
 const p=projectGroundLabel(m.x,m.y,4);
 const y=p.y+12;
 if(p.x<42||p.x>vw-42||y<22||y>vh-26)return;
 const width=64,x=p.x-width/2;
 ctx.save();
 ctx.fillStyle="#101819";ctx.fillRect(x-2,y-2,width+4,10);
 ctx.strokeStyle="#fcf7e4";ctx.lineWidth=1;ctx.strokeRect(x-2,y-2,width+4,10);
 ctx.fillStyle=cue.kind==="counter"?"#a8f4d0":"#ffb47f";ctx.fillRect(x,y,Math.ceil(width*cue.ratio),6);
 for(let i=0;i<cue.slots;i++){
  const cx=p.x+(i-(cue.slots-1)/2)*14,cy=y+17;
  ctx.beginPath();ctx.moveTo(cx,cy-6);ctx.lineTo(cx+5,cy);ctx.lineTo(cx,cy+6);ctx.lineTo(cx-5,cy);ctx.closePath();
  ctx.fillStyle=i<cue.hits?"#a8f4d0":"#243130";ctx.fill();ctx.stroke();
 }
 ctx.restore();
}
function bearStyle(){
 const w=equippedWeapon();
 return w?.id==="first-gear-v1:"+P?.type?w.bearCounter||null:null;
}
function bearCounter(m,style){
 const w=oldBearWindows.get(m);
 return w&&w.actor===P&&w.style===style&&w.until>elapsed&&w.hits>0&&m.hp>0?w:null;
}
function openBearCounter(m,active){
 if(m.type!=="oldBear"||m.apexHunter||m.companion||m.releasedIndividualId||m.salvageCacheId)return;
 const route=bearStyle();
 if((route==="reach"&&active.shape!=="ground")||(route==="quick"&&active.shape!=="cross")||!route)return;
 oldBearWindows.set(m,{actor:P,style:route,until:elapsed+BEAR_COUNTER_SECONDS[route],hits:route==="reach"?1:2});
 label(m.x,m.y-m.r-42,route==="reach"?
  starterText("遠間の反撃！ △／Jで一撃","Reach counter! Strike from outside.") :
  starterText("近間の反撃！ △／Jを2回","Quick counter! Two close strikes."),"#baf4d5");
}
function updateBossSignature(m,dt,d){
 if(!m?.strongBoss||!P||!BOSS_PATTERNS)return false;
 m.signatureCooldown=Math.max(0,(m.signatureCooldown||0)-dt);
 const active=m.signature;
 if(active&&m.stun>0){
  m.signature=null;m.signatureCooldown=Math.max(m.signatureCooldown,2.8);
  return false;
 }
 if(active){
  m.windup=0;m.chargeTime=0;m.vx=0;m.vy=0;
  if(m.type==="giantGorilla")m.rock=null;
  active.time=Math.max(0,active.time-dt);
  if(active.time>.0001)return true;  // Visible warning remains before impact.
  m.signature=null;m.swing=Math.max(m.swing||0,.28);
  const cover=insideShelter(P)||lineBlocked(m,P);
  const jumping=(P.jumpHeight||0)>Math.max(22,(P.groundZ||0)+17);
  const inStrike=BOSS_PATTERNS.hit(active,P.x,P.y,P.r*.55);
  const nearDodge=!cover&&window.WildDodgeCounter?.featured?.(m)&&
   (inStrike||BOSS_PATTERNS.hit(active,P.x-Math.cos(P.pounceDir||0)*32,P.y-Math.sin(P.pounceDir||0)*32,P.r*.55))&&
   window.WildDodgeCounter.nearMiss(P,m,elapsed,lineBlocked);
  if(!cover&&!jumping&&!nearDodge&&P.inv<=0&&inStrike){
   const raw=Math.round(species[m.type].damage*active.power*bossStrikePower(m)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1));
   const amount=strongDamageTaken(raw);
   P.hp=Math.max(0,P.hp-amount);hurtVoice(P,amount);P.lastCombatAt=elapsed;
   interruptRush();P.inv=.58;shake=Math.max(shake,10);flash=Math.max(flash,.22);
   blood(P.x,P.y,"#ec7966",13,115);playEffect("damage");
   applyBossSignatureEffect(m,active);
   label(P.x,P.y-45,active.name+" -"+amount,"#ffd2a8");
  }else if(d<active.range+90){
   m.stun=Math.max(m.stun,.33);
   label(m.x,m.y-m.r-28,"見切った！","#b6f7dc");
   if(!cover&&!jumping&&!inStrike&&d<=190)openBearCounter(m,active);
  }
  return true;
 }
 if(m.signatureCooldown>0||m.stun>0||m.attack>.08||m.windup>0||m.chargeTime>0||
    P.hidden||insideShelter(P)||d>370||d<1||lineBlocked(m,P))return false;
 const n=m.signatureUse||0,descriptor=BOSS_PATTERNS.pattern(m.type,n);
 if(!descriptor||d>Math.max(195,descriptor.range+100))return false;
 const attack=BOSS_PATTERNS.target(m,P,descriptor);
 if(!attack)return false;
 if(m.hp<m.maxHp*.45){attack.total*=.88;attack.time=attack.total;}
 oldBearWindows.delete(m);
 m.signature=attack;m.signatureUse=n+1;
 if(window.WildDodgeCounter?.featured?.(m))window.WildDodgeCounter.begin(P,m,elapsed,attack.range);
 m.signatureCooldown=descriptor.cooldown*(m.hp<m.maxHp*.45?.49:.66)+(m.hp<m.maxHp*.45?0:.45);
 m.attack=Math.max(m.attack,attack.total+.46);
 m.windup=0;m.chargeTime=0;m.aquaticStrike=false;m.vx=0;m.vy=0;
 m.dir=attack.dir;
 label(m.x,m.y-m.r-37,"強敵技："+descriptor.name,"#ffae90");
 if(m.type==="oldBear"&&!m.apexHunter&&!m.salvageCacheId){
  const plan=bearStyle();
  if(plan==="reach"&&attack.shape==="ground")
   notify(starterText("長柄：円の外で待ち、叩き終わりを遠くから一撃。","Reach build: Wait just outside the circle, then strike."),2.8);
  if(plan==="quick"&&attack.shape==="cross")
   notify(starterText("速手：斜めへかわし、近づいて二連撃。","Quick build: Dodge diagonally, then land two close strikes."),2.8);
 }
 playEffect("snarl",{volume:.10,rate:.74});
 return true;
}
function drawBossThreats(entities){
 if(!BOSS_PATTERNS)return;
 for(const m of entities){
  if(m===P||!m.strongBoss||m.hp<=0)continue;
  ctx.save();const rhythm=(1+Math.sin(elapsed*3.8+m.r)*.10);
  ctx.strokeStyle=m.hp<m.maxHp*.45?"rgba(255,156,75,.85)":"rgba(255,95,78,.70)";ctx.lineWidth=2.2;
  ctx.beginPath();ctx.arc(m.x,m.y,m.r*rhythm+15,0,TWO);ctx.stroke();
  ctx.textAlign="center";ctx.textBaseline="bottom";
  ctx.font="900 12px sans-serif";ctx.lineWidth=3.2;ctx.strokeStyle="#1b1316";
  const name=STRONG_NAMES[m.type]||"強敵",by=m.y-m.r-58;
  localizedCanvasText(ctx,"strokeText","強敵・"+name,m.x,by);ctx.fillStyle="#ffd0bd";localizedCanvasText(ctx,"fillText","強敵・"+name,m.x,by);
  const width=76;ctx.fillStyle="#301c22";ctx.fillRect(m.x-width/2,by+5,width,6);
  ctx.fillStyle=m.hp<m.maxHp*.45?"#ff876d":"#d6514c";
  ctx.fillRect(m.x-width/2,by+5,width*clamp(m.hp/Math.max(1,m.maxHp),0,1),6);
  ctx.restore();
  if(m.signature)BOSS_PATTERNS.draw(ctx,m.signature,elapsed,P?.r*.55||0);
 }
}

/* STRONG-WATER-3: water-only movement and bank attacks; dry bridges stay passable. */
const AQUATIC_STRONG_TYPES=new Set(["giantCrocodile","giantHippo","giantAnaconda"]);
function isAquaticStrong(m){return !!m&&AQUATIC_STRONG_TYPES.has(m.type);}
function aquaticStagePoints(region){
 if(!P||region!==4&&region!==7)return [];
 const points=[];
 for(let dx=-840;dx<=840;dx+=105)for(let dy=-840;dy<=840;dy+=105){
  const x=P.x+dx,y=P.y+dy,d=Math.hypot(dx,dy);
  if(d<270||d>980||x<70||y<70||x>WORLD.w-70||y>WORLD.h-70||regionAt(x,y)!==region)continue;
  const depth=waterDepth(x,y);
  if(depth>.09&&depth<.92&&!collides(x,y,55,null,true))points.push({x,y});
 }
 return points;
}
// Restore a water boss at its saved water position, or a nearby valid water tile.
function nearestAquaticWater(x,y,r,region){
 if(swimWaterDepth(x,y)>.035&&!collides(x,y,r,P?.type==="carp"?P:null,true))return {x,y};
 const zone=Number.isInteger(region)?region:regionAt(x,y);
 for(let distance=32;distance<=1800;distance+=32)for(let k=0;k<24;k++){
  const angle=k*Math.PI/12,px=clamp(x+distance*Math.cos(angle),r+13,WORLD.w-r-13);
  const py=clamp(y+distance*Math.sin(angle),r+13,WORLD.h-r-13);
  if(regionAt(px,py)===zone&&swimWaterDepth(px,py)>.09&&!collides(px,py,r,P?.type==="carp"?P:null,true))return {x:px,y:py};
 }
 return null;
}
function aquaticMove(m,dx,dy){
 const allowed=(x,y)=>swimWaterDepth(x,y)>.035&&!collides(x,y,m.r,m,true);
 if(allowed(m.x+dx,m.y+dy)){m.x+=dx;m.y+=dy;return;}
 if(allowed(m.x+dx,m.y))m.x+=dx;
 if(allowed(m.x,m.y+dy))m.y+=dy;
}
// Water predators can catch wildlife at the shoreline without walking on land.
function aquaticBankHunt(m,s,dt,playerDistance){
 m.wildAttack=Math.max(0,(m.wildAttack||0)-dt);
 if(m.wildAttack>0||m.stun>0||m.windup>0||m.aquaticStrike||playerDistance<175)return false;
 let prey=null,closest=Infinity;
 for(const q of mobs){
  if(q===m||q.hp<=0||!(species[q.type]?.prey||q.type==="boar")||waterBlocksLand(q.x,q.y)||lineBlocked(m,q))continue;
  const distance=dist(m,q);
  if(distance<m.r+q.r+24&&distance<closest){closest=distance;prey=q;}
 }
 if(!prey)return false;
 m.wildAttack=m.type==="giantHippo"?2.5:1.8;
 m.swing=Math.max(m.swing||0,.26);
 m.dir=Math.atan2(prey.y-m.y,prey.x-m.x);
 const bite=Math.max(4,Math.round(s.damage*(m.type==="giantHippo"?.26:m.type==="giantCrocodile"?.32:.27)));
 prey.hp=Math.max(0,prey.hp-bite);hurtVoice(prey,bite);prey.flash=Math.max(prey.flash||0,.2);
 if(prey.hp>0){
  if(!startlePrey(prey,m,"hit")){prey.flee=Math.max(prey.flee||0,1.8);prey.fleeThreatX=m.x;prey.fleeThreatY=m.y;}
 }else{
  claimPredatorKill(m,prey);
  if(species[prey.type]?.prey){const zone=regionAt(prey.x,prey.y);if(ecology[zone])ecology[zone].prey=Math.max(4,ecology[zone].prey-1);}
 }
 if(playerDistance<390)label(prey.x,prey.y-prey.r-20,prey.hp>0?"水辺の襲撃 -"+bite:"水辺の狩り","#f5c7a0");
 return true;
}
function updateAquaticStrong(m,s,dt){
 // Common NPC update already decreases attack/swing/stun once per frame.
 const d=dist(P,m),near=d<330&&!lineBlocked(m,P),angle=Math.atan2(P.y-m.y,P.x-m.x);
 m.windup=Math.max(0,(m.windup||0)-dt);
 const profile=STRONG_ATTACK_PROFILES[m.type];
 if(m.stun>0){m.vx=0;m.vy=0;return;}
 if(m.windup>0){m.vx=0;m.vy=0;return;}
 if(m.aquaticStrike){
  m.aquaticStrike=false;m.swing=.3;
  const facing=Math.atan2(Math.sin(angle-(m.strikeDir||0)),Math.cos(angle-(m.strikeDir||0)));
  if(d<profile.reach+P.r&&Math.abs(facing)<.92&&!lineBlocked(m,P)&&(P.jumpHeight||0)<22&&P.inv<=0){
   const damage=strongDamageTaken(Math.round(s.damage*rainStrength(m.type)*profile.damage*bossStrikePower(m)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
   P.lastCombatAt=elapsed;applyWildHit(m,damage);interruptRush();P.inv=.45;shake=10;flash=.25;
   label(P.x,P.y-35,"水辺 -"+damage,"#ff9890");blood(P.x,P.y,"#eb6356",12,110);
   playEffect("damage");applyStrongStrikeEffect(m,angle,false);
  }else if(d<profile.reach+80){m.stun=Math.max(m.stun,.22);label(m.x,m.y-m.r-15,"回避成功！","#a6f5d8");}
  return;
 }
 if(near&&d<profile.reach+P.r+26&&m.attack<=0){
  m.attack=profile.cooldown;m.windup=profile.windup;m.windupTotal=profile.windup;
  m.strikeDir=angle;m.aquaticStrike=true;m.dir=angle;
  label(m.x,m.y-m.r-28,profile.tell,"#ffbd83");return;
 }
 const previousX=m.x,previousY=m.y;
 if(near){
  // Crocodile ambushes, hippo makes a straight territorial charge, anaconda coils sideways.
  const lateral=m.type==="giantAnaconda"?Math.sin(elapsed*2.8)*.65:0;
  const approach=m.type==="giantCrocodile"&&d>230?.28:m.type==="giantHippo"?1.65:1;
  m.dir=angle+lateral;
  aquaticMove(m,Math.cos(m.dir)*s.speed*approach*rainStrength(m.type)*dt,Math.sin(m.dir)*s.speed*approach*rainStrength(m.type)*dt);
 }else{
  m.wander=(m.wander||0)-dt;
  if(m.wander<=0){m.dir+=rnd(-1.6,1.6);m.wander=rnd(.8,2.4);}
  aquaticMove(m,Math.cos(m.dir)*s.speed*.22*rainStrength(m.type)*dt,Math.sin(m.dir)*s.speed*.22*rainStrength(m.type)*dt);
 }
 m.vx=(m.x-previousX)/Math.max(.001,dt);m.vy=(m.y-previousY)/Math.max(.001,dt);
 m.step=(m.step||0)+Math.hypot(m.vx,m.vy)*dt*.05;
 aquaticBankHunt(m,s,dt,d);
 // Nearby terrestrial wildlife recognizes the water predator and leaves the bank.
 for(const q of mobs)if(q!==m&&q.hp>0&&(species[q.type]?.prey||q.type==="boar")&&dist(m,q)<195&&!lineBlocked(m,q)){
  q.flee=Math.max(q.flee||0,1.1);q.fleeThreatX=m.x;q.fleeThreatY=m.y;
 }
}

/* A gorilla's stone moves through the world and can miss or strike cover. */
function updateGorillaRock(m,dt){
 const r=m.rock;if(!r)return;const step=Math.min(Math.max(0,dt),r.ttl||0);
 if(step<=0){m.rock=null;return;}
 const ox=r.x,oy=r.y;r.x+=r.vx*step;r.y+=r.vy*step;r.ttl-=step;
 if(collides(r.x,r.y,10,null)||lineBlocked({x:ox,y:oy},r)){m.rock=null;return;}
 const dx=r.x-ox,dy=r.y-oy,len=dx*dx+dy*dy,t=len>0?clamp(((P.x-ox)*dx+(P.y-oy)*dy)/len,0,1):0;
 if(P.inv<=0&&(P.jumpHeight||0)<25&&Math.hypot(P.x-ox-dx*t,P.y-oy-dy*t)<P.r+13){
  const damage=strongDamageTaken(Math.round(species.giantGorilla.damage*.77*bossStrikePower(m)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
  P.hp-=damage;hurtVoice(P,damage);P.lastCombatAt=elapsed;P.inv=.42;interruptRush();shake=7;flash=.2;P.sp=clamp(P.sp-9,0,100);
  label(P.x,P.y-35,"投石 -"+damage,"#ffaaa0");blood(P.x,P.y,"#a79c8d",8,70);playEffect("damage");m.rock=null;return;
 }
 if(r.ttl<=0)m.rock=null;
}

/* STRONG-EAGLE-FLIGHT: airborne orbit, warning, dive, collision, climb and prey ecology. */

// Mountain macaques share alarms, climb existing trees and use dodgeable stones.
// Sweep each thrown stone across terrain rather than testing only its end point.
// Resolve player contact before any obstacle farther along the same frame.
function traceMacaqueStone(stone,dt,target){
 const ox=stone.x,oy=stone.y,remaining=Math.max(0,Number(stone.ttl)||0);
 const travel=Math.min(Math.max(0,dt),remaining);
 const dx=stone.vx*travel,dy=stone.vy*travel,length=Math.hypot(dx,dy);
 const steps=Math.max(1,Math.ceil(length/6));
 let stop=1,hitWall=false;
 for(let k=1;k<=steps;k++){
  const f=k/steps,x=ox+dx*f,y=oy+dy*f;
  if(x<20||y<20||x>WORLD.w-20||y>WORLD.h-20||collides(x,y,5,null,true,stone.sourceTree||null)){
   stop=f;hitWall=true;break;
  }
 }
 const t=length>0?clamp(((target.x-ox)*dx+(target.y-oy)*dy)/(length*length),0,1):0;
 const contactX=ox+dx*t,contactY=oy+dy*t;
 const hit=length>0&&t<=stop&&Math.hypot(target.x-contactX,target.y-contactY)<target.r+8;
 // Swept collision is authoritative; a source tree's trunk is ignored only
 // for a throw launched from its elevated branch, never other terrain.
 const wall=hitWall;
 stone.x=ox+dx*stop;stone.y=oy+dy*stop;stone.ttl=Math.max(0,remaining-Math.max(0,dt));
 return {hit,blocked:wall||stone.ttl<=0};
}
function updateMacaque(m,dt,d){
 m.macaqueTell=Math.max(0,Number(m.macaqueTell)||0);
 m.treeHeight=Math.max(0,Number(m.treeHeight)||0);
 const spec=species.macaque;
 m.macaqueCooldown=Math.max(0,(m.macaqueCooldown||0)-dt);
 const trees=[...(MOUNTAIN?.trees||[]),...(MOUNTAIN?.pines||[])];
 let tree=null,best=135;
 for(const t of trees){const v=Math.hypot(t.x-m.x,t.y-m.y);if(v<best){best=v;tree=t;}}
 const seen=d<315&&!P.hidden&&!lineBlocked(m,P);
 if(seen){
  m.alert=Math.max(m.alert||0,3);m.lastX=P.x;m.lastY=P.y;
  for(const q of mobs)if(q!==m&&q.type==="macaque"&&q.hp>0&&dist(q,m)<260){
   q.alert=Math.max(q.alert||0,2.3);q.lastX=P.x;q.lastY=P.y;
  }
 }
 if(m.macaqueStone){
  const stone=m.macaqueStone;
  const trace=traceMacaqueStone(stone,dt,P);
  if(trace.hit&&P.inv<=0&&P.hp>0&&!insideShelter(P)){
   const damage=Math.max(3,Math.round(spec.damage*(m.damageScale||enemyDamageFactor())*.8*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
   P.hp=Math.max(0,P.hp-damage);hurtVoice(P,damage);P.inv=.43;P.lastCombatAt=elapsed;
   interruptRush();shake=Math.max(shake,5);flash=Math.max(flash,.13);
   label(P.x,P.y-34,"投石 -"+damage,"#ffc1a4");playEffect("damage");
  }
  if(trace.blocked||trace.hit)m.macaqueStone=null;
 }
 if(m.stun>0||m.hp<m.maxHp*.35){
  m.macaqueTell=0;m.treeHeight=Math.max(0,(m.treeHeight||0)-dt*100);
 }else if(m.macaqueTell>0){
  m.macaqueTell=Math.max(0,m.macaqueTell-dt);
  if(m.macaqueTell===0){
   const aim=Number.isFinite(m.macaqueAim)?m.macaqueAim:Math.atan2(P.y-m.y,P.x-m.x);
   m.macaqueStone={x:m.x+Math.cos(aim)*(m.r+21),y:m.y+Math.sin(aim)*(m.r+21),
    vx:Math.cos(aim)*395,vy:Math.sin(aim)*395,ttl:.95,
    sourceTree:m.treeHeight>12&&tree&&best<tree.r+m.r+24?tree:null};
   m.macaqueCooldown=3.7;m.swing=.24;
  }
 }
 if((m.treeHeight||0)>0){
  m.macaqueTreeTime=Math.max(0,(m.macaqueTreeTime||0)-dt);
  if(m.macaqueTreeTime<=0||!tree||d<65)m.treeHeight=Math.max(0,m.treeHeight-dt*55);
  else m.treeHeight=Math.min(43,m.treeHeight+dt*64);
 }else if(tree&&d<275&&m.alert>0&&m.stun<=0){
  if(best<tree.r+m.r+12){
   m.treeHeight=Math.min(43,(m.treeHeight||0)+dt*64);m.macaqueTreeTime=4.2;
  }else{
   const aim=Math.atan2(tree.y-m.y,tree.x-m.x);
   m.dir=aim;move(m,Math.cos(aim)*spec.speed*.78*dt,Math.sin(aim)*spec.speed*.78*dt);
  }
 }
 m.groundZ=m.treeHeight||0;m.evadeHeight=m.treeHeight||0;
 if(m.treeHeight>0||m.macaqueTell>0){m.vx=0;m.vy=0;}
 else if(m.alert>0&&d<100){
  const away=Math.atan2(m.y-P.y,m.x-P.x);
  m.dir=away;move(m,Math.cos(away)*spec.speed*.65*dt,Math.sin(away)*spec.speed*.65*dt);
 }
 if(seen&&d>75&&d<300&&m.macaqueCooldown<=0&&m.macaqueTell<=0&&!m.macaqueStone&&m.stun<=0){
  m.macaqueTell=.65;m.macaqueAim=Math.atan2(P.y-m.y,P.x-m.x);m.dir=m.macaqueAim;
  label(m.x,m.y-m.r-36,"石を構えた！","#ffe0ac");
 }
 if(!seen&&m.alert>0&&m.treeHeight<=0&&m.macaqueTell<=0&&m.stun<=0){
  const tx=Number.isFinite(m.lastX)?m.lastX:m.x,ty=Number.isFinite(m.lastY)?m.lastY:m.y;
  if(Math.hypot(tx-m.x,ty-m.y)>95){
   m.dir=steerPursuit(m,tx,ty);
   const nx=m.x+Math.cos(m.dir)*spec.speed*.53*dt,ny=m.y+Math.sin(m.dir)*spec.speed*.53*dt;
   if(mountainHabitat(nx,ny))move(m,nx-m.x,ny-m.y);
  }
 }
 if(!seen&&m.alert<=0&&m.treeHeight<=0&&m.stun<=0){
  m.wildAttack=Math.max(0,(m.wildAttack||0)-dt);
  m.feedAfterKill=Math.max(0,(m.feedAfterKill||0)-dt);
  const action=forageWildBerries(m,spec,dt,false,d)||huntWildPrey(m,spec,false,d);
  if(action)move(m,action.vx*dt,action.vy*dt);
  else{
   const leader=m.packId&&m.packOrder>0?mobs.find(q=>q.hp>0&&q.packId===m.packId&&q.packOrder===0):null;
   if(leader&&dist(m,leader)>85)m.dir=Math.atan2(leader.y-m.y,leader.x-m.x);
   else if((m.wander||0)<=0){m.dir+=rnd(-1.4,1.4);m.wander=rnd(.8,2.2);}
   const pace=leader&&dist(m,leader)>85?.58:.22;
   const nx=m.x+Math.cos(m.dir)*spec.speed*pace*dt;
   const ny=m.y+Math.sin(m.dir)*spec.speed*pace*dt;
   if(mountainHabitat(nx,ny))move(m,nx-m.x,ny-m.y);
   else m.dir+=Math.PI*.7;
  }
 }
 m.step=(m.step||0)+dt*(m.treeHeight>0?1.1:2.7);
 m.alert=Math.max(0,(m.alert||0)-dt*.4);
}
// CHIMP-TOOL-FOREST-V1: tree retreat, shared alarm, a dodgeable thrown stone,
// and a short-range branch strike. All phases use existing mob save fields.
// FOOD-THEFT-HUNT-V2: dogs and four specialist hunters intercept meat on
// the return trip. A timed physical lunge can be evaded or blocked by terrain.
// Dropped meat is conserved and a rejected autosave rolls the theft back.
function updateFoodThief(m,dt,d){
 const specialist=SPECIALIST_HUNTERS.has(m.type);
 // Never turn released/owned individuals into unprovoked food thieves.
 if(m.companion||m.squadIndividualId||m.bossIndividualId||m.releasedIndividualId||m.strongBoss)return false;
 m.foodTheftCooldown=Math.max(0,(Number(m.foodTheftCooldown)||0)-dt);
 const carrying=!!P?.carry&&P.carry.type==="meat"&&P.carry.amount>0;
 const terrainOK=!specialist||
  (m.type==="shoebill"?waterDepth(m.x,m.y)<=.24&&waterDepth(P.x,P.y)<=.24:
   m.type==="penguin"?waterDepth(m.x,m.y)<=.65&&waterDepth(P.x,P.y)<=.65:
   mountainHabitat(P.x,P.y));
 const eligible=carrying&&terrainOK&&!atDen()&&!insideShelter(P)&&!P.hidden&&
  d<(specialist?245:325)&&!lineBlocked(m,P);
 if(!eligible||m.stun>0||m.hp<=0){
  m.foodTheftTell=0;m.foodTheftArmed=false;return false;
 }
 m.alert=Math.max(m.alert||0,3.2);m.lastX=P.x;m.lastY=P.y;
 if((m.foodTheftTell||0)>0){
  m.foodTheftTell=Math.max(0,m.foodTheftTell-dt);
  m.vx=0;m.vy=0;
  if(m.foodTheftTell===0&&m.foodTheftArmed){
   m.foodTheftArmed=false;m.foodTheftCooldown=9.5;m.swing=.27;
   if(P.carry&&P.carry.type!=="berries"&&d<m.r+P.r+34&&!lineBlocked(m,P)&&
    (P.jumpHeight||0)<(P.groundZ||0)+22){
    const food=P.carry,drop={x:m.x,y:m.y,r:11,amount:food.amount,
     type:"meat",animalType:food.animalType||null,ttl:150,phase:m.dir||0};
    // One atomic world snapshot: never duplicate meat after a reload or
    // destroy a carried item when the storage quota is exhausted.
    P.carry=null;carcasses.push(drop);
    if(saveAuto()!==true){
     P.carry=food;const idx=carcasses.indexOf(drop);if(idx>=0)carcasses.splice(idx,1);
     m.foodTheftCooldown=Math.max(m.foodTheftCooldown,2);
     notify("保存できなかったため肉の横取りを取り消した");
     syncHUD();return true;
    }
    m.scavengeNeed=Math.max(.95,Number(m.scavengeNeed)||0);
    m.feedAfterKill=Math.max(3,Number(m.feedAfterKill)||0);
    P.revealTimer=Math.max(P.revealTimer||0,.8);
    label(P.x,P.y-42,"肉を奪われた！","#ffc0a2");
    notify((specialist?"野生の"+(species[m.type]?.name||m.type):"野犬")+"に肉を奪われた！ 地面の肉は拾い直せる");
    syncHUD();playEffect("damage");
   }else label(m.x,m.y-m.r-30,"横取りを回避！","#b4e6c2");
  }
  return true;
 }
 if(m.foodTheftCooldown>0)return false;
 if(d<m.r+P.r+78){
  m.foodTheftTell=specialist?(m.type==="shoebill"?.95:m.type==="penguin"?.82:.72):.68;m.foodTheftArmed=true;
  if(specialist){
   m.attackAction=Math.max(Number(m.attackAction)||0,m.foodTheftTell);
   m.swing=Math.max(Number(m.swing)||0,.25);
   if(m.type==="penguin")m.flipperStrike=Math.max(Number(m.flipperStrike)||0,.48);
   if(m.type==="shoebill")m.beakVisual=Math.max(Number(m.beakVisual)||0,.45);
  }
  m.dir=Math.atan2(P.y-m.y,P.x-m.x);
  label(m.x,m.y-m.r-35,"肉を狙って飛びかかる！","#ffd0a0");
  return true;
 }
 const a=steerPursuit(m,P.x,P.y);m.dir=a;
 const s=species[m.type],nx=m.x+Math.cos(a)*s.speed*.92*dt,ny=m.y+Math.sin(a)*s.speed*.92*dt;
 // Existing collision/terrain path is authoritative for both 2D and WebGL.
 if(terrainOK&&clearStep(m,a,Math.min(35,s.speed*.92*dt))&&!lineBlocked(m,{x:nx,y:ny}))
  move(m,nx-m.x,ny-m.y);
 m.step=(m.step||0)+dt*3;
 return true;
}
function updateChimpanzee(m,dt,d){
 const spec=species.chimpanzee;
 m.chimpCooldown=Math.max(0,(Number(m.chimpCooldown)||0)-dt);
 m.chimpTell=Math.max(0,Number(m.chimpTell)||0);
 m.treeHeight=Math.max(0,Number(m.treeHeight)||0);
 const seen=d<350&&!P.hidden&&!lineBlocked(m,P);
 const forest=[...(MOUNTAIN?.trees||[]),...(MOUNTAIN?.pines||[])];
 let tree=null,best=125;
 for(const t of forest){const n=Math.hypot(t.x-m.x,t.y-m.y);if(n<best){tree=t;best=n;}}
 if(seen){
  m.alert=Math.max(m.alert||0,4.2);m.lastX=P.x;m.lastY=P.y;
  for(const q of mobs)if(q!==m&&q.type==="chimpanzee"&&q.hp>0&&dist(q,m)<330){
   q.alert=Math.max(q.alert||0,3.1);q.lastX=P.x;q.lastY=P.y;
  }
 }
 if(m.chimpStone){
  const trace=traceMacaqueStone(m.chimpStone,dt,P);
  if(trace.hit&&P.inv<=0&&P.hp>0&&!insideShelter(P)){
   const amount=Math.max(4,Math.round(spec.damage*(m.damageScale||enemyDamageFactor())*.78*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
   P.hp=Math.max(0,P.hp-amount);hurtVoice(P,amount);P.inv=.47;P.lastCombatAt=elapsed;
   interruptRush();shake=Math.max(shake,6);flash=Math.max(flash,.16);
   label(P.x,P.y-35,"道具の投石 -"+amount,"#ffd0aa");playEffect("damage");
  }
  if(trace.blocked||trace.hit)m.chimpStone=null;
 }
 if(m.stun>0||m.hp<m.maxHp*.28){
  m.chimpTell=0;m.treeHeight=Math.max(0,m.treeHeight-dt*80);
 }else if(m.chimpTell>0){
  m.chimpTell=Math.max(0,m.chimpTell-dt);
  if(m.chimpTell===0){
   const a=Number.isFinite(m.chimpAim)?m.chimpAim:Math.atan2(P.y-m.y,P.x-m.x);
   if(m.chimpAttackKind==="branch"){
    // A visible .52-second swing is avoidable by moving out of reach.
    if(d<m.r+P.r+48&&!lineBlocked(m,P)&&P.inv<=0&&P.hp>0&&m.treeHeight<8){
     const amount=Math.max(5,Math.round(spec.damage*(m.damageScale||enemyDamageFactor())*1.20*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
     P.hp=Math.max(0,P.hp-amount);hurtVoice(P,amount);P.inv=.52;P.lastCombatAt=elapsed;
     interruptRush();shake=Math.max(shake,7);flash=Math.max(flash,.17);
     label(P.x,P.y-36,"枝の一撃 -"+amount,"#ffc8a1");playEffect("damage");
    }
   }else{
    m.chimpStone={x:m.x+Math.cos(a)*(m.r+22),y:m.y+Math.sin(a)*(m.r+22),
     vx:Math.cos(a)*350,vy:Math.sin(a)*350,ttl:1.02,
     sourceTree:m.treeHeight>12&&tree&&best<tree.r+m.r+24?tree:null};
   }
   m.chimpCooldown=m.chimpAttackKind==="branch"?3.15:4.6;
   m.swing=.25;
  }
 }
 // Climb away from nearby predators; descend before the branch melee.
 if(m.treeHeight>0){
  m.chimpTreeTime=Math.max(0,(m.chimpTreeTime||0)-dt);
  if(m.chimpTreeTime<=0||!tree||d<90||m.hp<m.maxHp*.28)m.treeHeight=Math.max(0,m.treeHeight-dt*66);
  else m.treeHeight=Math.min(54,m.treeHeight+dt*62);
 }else if(tree&&d>150&&d<315&&m.alert>0&&m.stun<=0&&m.chimpTell<=0){
  if(best<tree.r+m.r+10){m.treeHeight=Math.min(54,m.treeHeight+dt*65);m.chimpTreeTime=5;}
  else{const a=Math.atan2(tree.y-m.y,tree.x-m.x);m.dir=a;move(m,Math.cos(a)*spec.speed*.74*dt,Math.sin(a)*spec.speed*.74*dt);}
 }
 m.groundZ=m.treeHeight||0;m.evadeHeight=m.treeHeight||0;
 if(m.treeHeight>0||m.chimpTell>0){m.vx=0;m.vy=0;}
 if(seen&&m.chimpCooldown<=0&&m.chimpTell<=0&&!m.chimpStone&&m.stun<=0){
  if(d<spec.r+P.r+62&&m.treeHeight<8){
   m.chimpAttackKind="branch";m.chimpTell=.52;
  }else if(d>105&&d<340){
   m.chimpAttackKind="stone";m.chimpTell=.76;
  }
  if(m.chimpTell>0){
   m.chimpAim=Math.atan2(P.y-m.y,P.x-m.x);m.dir=m.chimpAim;
   label(m.x,m.y-m.r-41,m.chimpAttackKind==="branch"?"枝を振り上げた！":"石を構えた！","#ffcc92");
  }
 }
 if(m.treeHeight<=0&&m.chimpTell<=0&&m.stun<=0){
  if(seen&&d<125){
   const a=Math.atan2(m.y-P.y,m.x-P.x);m.dir=a;
   move(m,Math.cos(a)*spec.speed*.50*dt,Math.sin(a)*spec.speed*.50*dt);
  }else if(!seen&&m.alert>0){
   // A warned packmate actually investigates the last sighting, rather
   // than standing motionless with an alert icon.
   const tx=Number.isFinite(m.lastX)?m.lastX:m.x,ty=Number.isFinite(m.lastY)?m.lastY:m.y;
   if(Math.hypot(tx-m.x,ty-m.y)>85){
    m.dir=steerPursuit(m,tx,ty);
    const nx=m.x+Math.cos(m.dir)*spec.speed*.58*dt,ny=m.y+Math.sin(m.dir)*spec.speed*.58*dt;
    if(mountainHabitat(nx,ny))move(m,nx-m.x,ny-m.y);
   }
  }else if(!seen&&m.alert<=0){
   m.wildAttack=Math.max(0,(m.wildAttack||0)-dt);
   m.feedAfterKill=Math.max(0,(m.feedAfterKill||0)-dt);
   const action=forageWildBerries(m,spec,dt,false,d)||huntWildPrey(m,spec,false,d)||
    scavengeWildFood(m,spec,dt,false,d)||drinkWildWater(m,spec,dt,false,d);
   if(action)move(m,action.vx*dt,action.vy*dt);
   else{
    const leader=m.packId&&m.packOrder>0?mobs.find(q=>q.hp>0&&q.packId===m.packId&&q.packOrder===0):null;
    if(leader&&dist(m,leader)>95)m.dir=Math.atan2(leader.y-m.y,leader.x-m.x);
    else if((m.wander||0)<=0){m.dir+=rnd(-1.2,1.2);m.wander=rnd(.8,2);}
    const pace=leader&&dist(m,leader)>95?.64:.23;
    const x=m.x+Math.cos(m.dir)*spec.speed*pace*dt,y=m.y+Math.sin(m.dir)*spec.speed*pace*dt;
    if(mountainHabitat(x,y))move(m,x-m.x,y-m.y);else m.dir+=Math.PI*.8;
   }
  }
 }
 m.step=(m.step||0)+dt*(m.treeHeight>0?1.2:2.6);
 m.alert=Math.max(0,(m.alert||0)-dt*.45);
}
function updateFlyingEagle(m,dt){
 if(!P||m.hp<=0)return;
 const s=species.giantEagle;
 m.airHeight=clamp(Number(m.airHeight)||125,10,175);
 m.airOrbit=(Number(m.airOrbit)||0)+dt*.72;
 m.airTimer=Math.max(0,(Number(m.airTimer)||0)-dt);
 // Main wildlife loop already reduces attack cooldown once per frame.
 m.step=(m.step||0)+dt*3.6;
 const phase=m.airPhase||"circle";
 if(phase==="circle"){
  const playerNear=dist(P,m)<510&&!insideShelter(P)&&!lineBlocked(m,P);
  if(playerNear){const pull=Math.min(1,dt*.25);m.airAnchorX+=(P.x-m.airAnchorX)*pull;m.airAnchorY+=(P.y-m.airAnchorY)*pull;}
  const tx=clamp(m.airAnchorX+Math.cos(m.airOrbit)*160,70,WORLD.w-70);
  const ty=clamp(m.airAnchorY+Math.sin(m.airOrbit)*160,70,WORLD.h-70);
  const oldX=m.x,oldY=m.y,dir=Math.atan2(ty-m.y,tx-m.x);
  const speed=Math.min(s.speed*dt,Math.hypot(tx-m.x,ty-m.y));
  m.x+=Math.cos(dir)*speed;m.y+=Math.sin(dir)*speed;
  m.vx=(m.x-oldX)/Math.max(dt,.001);m.vy=(m.y-oldY)/Math.max(dt,.001);m.dir=dir;
  m.airHeight=clamp(m.airHeight+(125-m.airHeight)*Math.min(1,dt*2.8),15,175);
  if(m.airTimer<=0&&m.attack<=0){
   let target=playerNear?P:null;
   if(!target){let best=365;for(const q of mobs){
    if(q===m||q.hp<=0||!species[q.type]?.prey||insideShelter(q))continue;
    const d=dist(m,q);if(d<best&&!lineBlocked(m,q)){best=d;target=q;}
   }}
   if(target){
    m.airTarget=target===P?"player":"prey";m.airTargetX=target.x;m.airTargetY=target.y;
    m.airPhase="warn";m.airTimer=.84;m.airHit=false;m.attack=3.5;
    m.strikeDir=Math.atan2(target.y-m.y,target.x-m.x);
    if(dist(P,m)<560)label(m.x,m.y-m.r-45,"大鷲が急降下！","#ffcc91");
   }
  }
 }else if(phase==="warn"){
  m.airHeight=125;m.dir=m.strikeDir;m.vx=0;m.vy=0;
  if(m.airTarget==="player"&&P.hp>0){m.airTargetX=P.x;m.airTargetY=P.y;}
  if(m.airTimer<=0){m.airPhase="dive";m.airTimer=1.15;}
 }else if(phase==="dive"){
  const oldX=m.x,oldY=m.y;
  const angle=Math.atan2(m.airTargetY-m.y,m.airTargetX-m.x);
  const step=Math.min(s.speed*2.7*dt,Math.hypot(m.airTargetX-m.x,m.airTargetY-m.y));
  m.x=clamp(m.x+Math.cos(angle)*step,60,WORLD.w-60);
  m.y=clamp(m.y+Math.sin(angle)*step,60,WORLD.h-60);
  m.vx=(m.x-oldX)/Math.max(dt,.001);m.vy=(m.y-oldY)/Math.max(dt,.001);m.dir=angle;
  m.airHeight=Math.max(11,m.airHeight-190*dt);
  if(m.airHeight<=29&&!m.airHit){
   if(m.airTarget==="player"&&P.inv<=0&&P.hp>0&&(P.jumpHeight||0)<24&&
      !insideShelter(P)&&!lineBlocked(m,P)&&dist(P,m)<P.r+m.r+28){
    const damage=strongDamageTaken(Math.round(s.damage*1.08*bossStrikePower(m)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
    P.hp-=damage;hurtVoice(P,damage);P.lastCombatAt=elapsed;P.inv=.46;interruptRush();shake=8;flash=.22;
    label(P.x,P.y-37,"大鷲の爪 -"+damage,"#ffada0");blood(P.x,P.y,"#eaa17b",9,80);
    applyStrongStrikeEffect(m,angle,false);playEffect("damage");m.airHit=true;
   }else if(m.airTarget==="prey"){
    const q=mobs.find(q=>q!==m&&q.hp>0&&species[q.type]?.prey&&dist(q,m)<q.r+m.r+22&&!insideShelter(q)&&!lineBlocked(m,q));
    if(q){
     q.hp=Math.max(0,q.hp-Math.round(s.damage*.75));q.flash=.2;m.airHit=true;
     if(q.hp<=0){claimPredatorKill(m,q);
      const zone=regionAt(q.x,q.y);ecology[zone].prey=Math.max(4,ecology[zone].prey-1);
     }else startlePrey(q,m,"hit");
     if(dist(P,m)<480)label(q.x,q.y-30,"大鷲の狩り","#ffd7a2");
    }
   }
  }
  if(m.airHeight<=11||m.airTimer<=0||m.airHit){m.airPhase="climb";m.airTimer=.95;m.airTarget=null;}
 }else{
  m.airHeight=Math.min(125,m.airHeight+165*dt);
  m.x=clamp(m.x+Math.cos(m.dir)*s.speed*.4*dt,60,WORLD.w-60);
  m.y=clamp(m.y+Math.sin(m.dir)*s.speed*.4*dt,60,WORLD.h-60);
  if(m.airTimer<=0&&m.airHeight>=120){m.airPhase="circle";m.airTimer=1.1;m.airAnchorX=m.x;m.airAnchorY=m.y;}
 }
}

/* STRONG-STAGE-20P-V1: one draw per district, a single active boss, save-compatible. */
function strongBossAlive(){return activeStrongBosses()[0]||null;}
function strongStageCandidate(region){
 const options=(mountainHabitat(P?.x||0,P?.y||0)?FOOTHILL_STRONG:(STRONG_REGIONS[region]||["alpha"])).filter(t=>!AQUATIC_STRONG_TYPES.has(t)||aquaticStagePoints(region).length>0);
 const hour=(6+Math.floor((elapsed%85)/85*24))%24,night=hour>=19||hour<6;
 const weights=options.map(t=>t==="blackPanther"?(night?3.2:.7):t==="oneEyedWolf"?(night?2.2:1.1):t==="whiteTiger"?(night?.65:1.7):t==="giantHyena"?(weather==="RAIN"||weather==="THUNDER"?.55:1.5):t==="giantLion"?(night?1.8:1.1):t==="giantMoose"?(weather==="THUNDER"?.55:1.4):t==="giantBuffalo"?(weather==="RAIN"?1.5:1.2):t==="giantGorilla"?(weather==="THUNDER"?.55:1.0):t==="giantElephant"?(weather==="RAIN"?1.35:.95):t==="giantEagle"?(weather==="THUNDER"?.25:weather==="RAIN"?.55:night?.65:1.5):t==="albinoWolf"?(night?.48:.18):t==="giantCrocodile"?(night?2.0:1.1):t==="giantHippo"?(weather==="RAIN"?1.8:1.1):t==="giantAnaconda"?(night?1.6:1.0):t==="giantSnake"?(weather==="RAIN"||weather==="THUNDER"?1.7:1.2):t==="oldBear"?(night?.7:1.5):t==="giantBoar"?(weather==="THUNDER"?.65:1.3):1.2);
 let roll=Math.random()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<options.length;i++){roll-=weights[i];if(roll<=0)return options[i];}
 return options[options.length-1];
}
function spawnStrongBoss(type,region,spawnOrigin=null,apex=false){
 if(!P||!species[type]||(!apex&&activeStrongBosses().filter(m=>!m.apexHunter).length>=strongBossLimit())||mobs.length>=WILDLIFE.cap)return false;
 const sp=species[type],aquatic=AQUATIC_STRONG_TYPES.has(type),waterSpots=aquatic?aquaticStagePoints(region):null;
 const bossRadius=apex?Math.round(sp.r*1.65):sp.r;
 if(aquatic&&!waterSpots.length)return false;
 // Only the seal guardian uses deterministic cave-floor candidates; ordinary
 // regional bosses retain the original randomized location policy.
 const caveSpawn=spawnOrigin?.kind==="seal-cave"&&MOUNTAIN?.spawnCandidate;
 for(let i=0;i<100;i++){
  const angle=rnd(0,TWO),radius=rnd(370,Math.min(930,WILDLIFE.farAI-90));
  const spot=aquatic?waterSpots[Math.floor(Math.random()*waterSpots.length)]:null;
  const cave=caveSpawn?MOUNTAIN.spawnCandidate(spawnOrigin,i,false,"cave"):null;
  if(caveSpawn&&!cave)continue;
  const x=spot?spot.x:cave?cave.x:clamp(P.x+Math.cos(angle)*radius,60,WORLD.w-60);
  const y=spot?spot.y:cave?cave.y:clamp(P.y+Math.sin(angle)*radius,60,WORLD.h-60);
  if(caveSpawn&&(Math.hypot(x-P.x,y-P.y)<Math.max(145,sp.r*3.5)||
     Math.hypot(x-spawnOrigin.x,y-spawnOrigin.y)>380))continue;
  if(regionAt(x,y)!==region||mountainHabitat(x,y)!==mountainHabitat(P.x,P.y)||collides(x,y,bossRadius+6,null,aquatic)||nearDenLocation(x,y,420)||mobs.some(q=>q.hp>0&&Math.hypot(q.x-x,q.y-y)<(q.strongBoss?360:135)))continue;
  // Boss health stays near 7-12 ordinary hits at high LV, not a day-based infinity.
  const hp=Math.round(bossHealthTarget(sp)*(apex?2.8:1));
  mobs.push({x,y,type,r:bossRadius,color:apex?"#392523":sp.color,belly:apex?"#917253":sp.belly,hp,maxHp:hp,attack:0,vx:0,vy:0,dir:angle+Math.PI,wander:0,
   alert:0,search:0,lastX:x,lastY:y,step:rnd(0,8),flee:0,flash:0,windup:0,windupTotal:0,swing:0,
   strikeDir:0,stun:0,evadeTime:0,evadeCooldown:0,escapeTimer:0,fleeEnergy:1,
   chargeTime:0,chargeDir:0,chargeHit:false,staggerGuard:0,feintCooldown:2,
   thirstNeed:.4,drinkCooldown:3,flankSide:Math.random()<.5?-1:1,
   strongBoss:true,apexHunter:apex,strongRegion:region,strongBirthDay:day,bossBalanceVersion:BOSS_BALANCE_VERSION,signature:null,signatureUse:0,signatureCooldown:0,bossPresenceShown:false,poise:0,poiseLastAt:0,guardBreakUntil:0,
   ...(type==="giantEagle"?{airHeight:125,airPhase:"circle",airTimer:1.7,airOrbit:angle,airAnchorX:x,airAnchorY:y,airTarget:null,airHit:false}: {})});
  notify(apex?"暴食の覇王が出現！ 野生動物も狙う危険な大ボス":"この地区に"+STRONG_NAMES[type]+"の気配がある");
  return true;
 }
 return false;
}
// An optional player-triggered world incident; uses the EXISTING cave, boss
// AI, collision, history and local SAVE_SCHEMA2 without adding UI or an online server.
// Persisted separately so this world consequence survives the player's death.
const CAVE_SEAL_KEY="wild-reclaim-cave-seal-v1",CAVE_SEAL_X=13265;
let caveSealTickClock=0,caveSealNoticeAt=-100;
function caveSealLocation(){return {x:CAVE_SEAL_X,y:MOUNTAIN.center(CAVE_SEAL_X)};}
function loadCaveSeal(){
 try{
  const raw=localStorage.getItem(CAVE_SEAL_KEY);
  if(!raw)return {version:1,stage:"sealed"};
  const value=JSON.parse(raw);
  if(value?.version===1&&["released","defeated"].includes(value.stage)&&
     Number.isFinite(value.openedYear)&&value.openedYear>=0)return value;
 }catch(_){}
 // Invalid persistent data must never be interpreted as an unopened seal.
 return {version:1,stage:"corrupt"};
}
function saveCaveSeal(state){
 if(debugTutorialSession)return false;
 try{
  const encoded=JSON.stringify(state);
  localStorage.setItem(CAVE_SEAL_KEY,encoded);
  return localStorage.getItem(CAVE_SEAL_KEY)===encoded;
 }catch(_){return false;}
}
// Nearby prey respond through the existing real movement/flight AI.
 // Enemies, released individuals and player-owned animals are not retargeted.
function startleCaveWildlife(threat,radius=480,budget=8){
 if(!threat||!Array.isArray(mobs))return 0;
 let count=0;
 for(const m of mobs){
  if(count>=budget)break;
  if(!m||m.hp<=0||m===threat||m.companion||m.releasedIndividualId||m.sealGuardian||
     !species[m.type]?.prey||Math.hypot(m.x-threat.x,m.y-threat.y)>radius)continue;
  m.flee=Math.max(Number(m.flee)||0,2.2);
  m.fleeThreatX=threat.x;m.fleeThreatY=threat.y;
  m.dir=chooseEscape(m,Math.atan2(m.y-threat.y,m.x-threat.x),threat);
  m.escapeTimer=.55;m.wander=0;m.navPath=null;
  m.restTime=0;m.resting=false;
  m.fleeEnergy=Math.max(.55,Number(m.fleeEnergy)||0);
  count++;
 }
 return count;
}
function caveSealIncident(stage,year){
 worldEventJournal.push({year,at:Date.now(),kind:"cave-seal",
  label:stage==="released"?"山岳洞窟：古代の封印が解かれ、巨獣が目覚めた":"山岳洞窟：封印の巨獣が討伐され、野生の勢力が変化した"});
 worldEventJournal=worldEventJournal.slice(-40);
 persistWorldChronicle();
}
function tryReleaseCaveSeal(){
 if(!P||mode!=="play"||!MOUNTAIN||P.carry||P.flying||P.jumpTime>0||P.pounceTime>0)return false;
 const site=caveSealLocation();
 if(Math.hypot(P.x-site.x,P.y-site.y)>92)return false;
 const record=loadCaveSeal(),year=Math.floor(elapsed/120);
 if(record.stage==="corrupt"){notify("封印記録に異常があります。セーブを保全してください");return true;}
 if(record.stage==="released"){notify("封印はすでに解かれている。巨獣の気配を探せ");return true;}
 if(record.stage==="defeated"){notify("封印の巨獣はすでに討伐された");return true;}
 if(year<34){notify("封印はまだ強固だ。世界が変化する時を待て");return true;}
 const next={version:1,stage:"released",openedYear:year};
 if(!saveCaveSeal(next)){notify("封印の状態を保存できず、解放を中止した");return true;}
 const region=regionAt(site.x,site.y),area=ecology?.[region];
 if(area){
  area.prey=Math.max(4,area.prey-5);
  area.predators=Math.min(31,area.predators+3);
  area.pressure=Math.min(5,area.pressure+2);
  area.events=(area.events||0)+1;
 }
 ecologyNews="洞窟の封印が解かれ、周囲の動物が逃げ始めた";
 startleCaveWildlife(site,640,18);
 caveSealIncident("released",year);
 shake=Math.max(shake,5);playEffect("impact",{volume:.4});
 notify("封印が解かれた！ 洞窟周辺に強大な獣が現れる",4);
 caveSealTickClock=.6;
 saveAuto();
 return true;
}
function tickCaveSeal(dt){
 caveSealTickClock+=Math.max(0,Number(dt)||0);
 if(caveSealTickClock<.5||!P||mode!=="play"||!MOUNTAIN)return;
 caveSealTickClock=0;
 const site=caveSealLocation(),distance=Math.hypot(P.x-site.x,P.y-site.y),year=Math.floor(elapsed/120);
 if(distance>1000)return;
 const state=loadCaveSeal();
 if(state.stage==="sealed"&&year>=34&&distance<145&&elapsed-caveSealNoticeAt>20){
  caveSealNoticeAt=elapsed;
  notify("洞窟に封印の気配。近づいて○を長押しすると解放",3);
 }
 if(state.stage!=="released")return;
 const existing=mobs.find(m=>m.hp>0&&m.sealGuardian);
 if(existing){startleCaveWildlife(existing,380,4);return;}
 if(distance>820||mobs.length>=WILDLIFE.cap)return;
 const before=mobs.length;
 if(!spawnStrongBoss("oldBear",regionAt(P.x,P.y),{...site,kind:"seal-cave"})||mobs.length!==before+1)return;
 const guardian=mobs[mobs.length-1];
 guardian.sealGuardian=true;
 guardian.maxHp=Math.max(guardian.maxHp,Math.round(guardian.maxHp*1.55));
 guardian.hp=guardian.maxHp;guardian.sealAwakenedYear=state.openedYear;
 ecologyNews="封印の巨獣が動き出し、この地域の捕食圧が上昇";
 startleCaveWildlife(guardian,540,18);
 notify("封印の巨獣が現れた。周囲の野生動物が逃走する",3);
 saveAuto();
}
function recordSealGuardianDefeat(m){
 if(!m?.sealGuardian)return;
 const state=loadCaveSeal();
 if(state.stage!=="released")return;
 const year=Math.floor(elapsed/120);
 if(!saveCaveSeal({...state,stage:"defeated",defeatedYear:year})){
  notify("封印の討伐記録を保存できませんでした。バックアップを作成してください");return;
 }
 const area=ecology?.[regionAt(m.x,m.y)];
 if(area){area.predators=Math.max(3,area.predators-2);area.pressure=Math.max(0,area.pressure-2);area.events=(area.events||0)+1;}
 ecologyNews="封印の巨獣が倒れ、地域の群れが再び動き始めた";
 caveSealIncident("defeated",year);
 // A real survival reward: recoverable cave provisions, not a cosmetic score.
 // The seal ledger is committed before any reward; failed persistence grants nothing.
 const caveLoot=[{dx:-58,dy:48,amount:42,type:"meat"},{dx:0,dy:66,amount:36,type:"meat"},{dx:58,dy:48,amount:28,type:"berries"}];
 let delivered=0;
 for(const loot of caveLoot){
  const x=clamp(m.x+loot.dx,35,WORLD.w-35),y=clamp(m.y+loot.dy,35,WORLD.h-35);
  if(carcasses.length>=280||collides(x,y,13)||waterBlocksLand(x,y))continue;
  carcasses.push({x,y,r:12,amount:loot.amount,type:loot.type,
   animalType:loot.type==="meat"?m.type:null,ttl:420,phase:0});
  delivered++;
 }
 totalScore+=600;
 P.hp=Math.min(P.maxHp,P.hp+Math.max(10,Math.round(P.maxHp*.18)));
 P.sp=Math.min(100,P.sp+30);
 awardGameplayGachaTicket("cave","seal-guardian-defeated");
 label(m.x,m.y-70,"洞窟制覇 +600","#e6d6a6");
 notify("封印の巨獣を討伐：食料"+delivered+"個・生命回復",4);
 saveAuto();
}
// Three actual cave traversal caches. Persistent ledger is committed before
// granting supplies, preventing repeated collection after reload or death.
const CAVE_ROUTE_KEY="wild-reclaim-cave-route-v1";
const CAVE_ROUTE_STOPS=[
 {id:"entrance",x:13098,name:"洞窟入口の物資",food:"berries",amount:32},
 {id:"narrows",x:13194,name:"落石の狭道",food:"meat",amount:42},
 {id:"depths",x:13375,name:"洞窟最奥の備蓄",food:"meat",amount:64}
];
let caveRouteClock=0;
function caveRouteProgress(){
 try{
  const parsed=JSON.parse(localStorage.getItem(CAVE_ROUTE_KEY)||"null");
  if(parsed===null)return [];
  if(parsed?.version!==1||!Array.isArray(parsed.found))return null;
  return parsed.found.filter(id=>CAVE_ROUTE_STOPS.some(stop=>stop.id===id));
 }catch(_){return null;}
}
function caveRouteTick(dt){
 caveRouteClock+=Math.max(0,Number(dt)||0);
 if(caveRouteClock<.35||!P||mode!=="play"||!MOUNTAIN||P.hp<=0||
    MOUNTAIN.zone(P.x)!=="cave")return;
 caveRouteClock=0;
 const found=caveRouteProgress();
 if(!found)return; // Preserve unreadable records; never reset them.
 for(const stop of CAVE_ROUTE_STOPS){
  if(found.includes(stop.id))continue;
  const y=MOUNTAIN.center(stop.x);
  if(Math.hypot(P.x-stop.x,P.y-y)>75)continue;
  if(found.length!==CAVE_ROUTE_STOPS.indexOf(stop))continue;
  if(collides(stop.x,y,12)||waterBlocksLand(stop.x,y))continue;
  const next={version:1,found:[...found,stop.id]};
  try{
   const encoded=JSON.stringify(next);
   localStorage.setItem(CAVE_ROUTE_KEY,encoded);
   if(localStorage.getItem(CAVE_ROUTE_KEY)!==encoded)throw Error("cave route readback");
  }catch(_){notify("洞窟の探索記録を保存できず、報酬を保留");return;}
  // When the timed cave hazard is not loaded, preserve the original fallback.
  if(stop.id==="narrows"&&!window.WildCaveRockfall){
   P.sp=Math.max(0,P.sp-22);
   shake=Math.max(shake,3);
   startleCaveWildlife(P,260,6);
   notify("落石の狭道を突破！ スタミナを消耗した",3);
  }
  if(carcasses.length<280){
   carcasses.push({x:stop.x,y,r:12,amount:stop.amount,type:stop.food,
    animalType:stop.food==="meat"?"oldBear":null,ttl:420,phase:0});
  }
  totalScore+=100+next.found.length*80;
  label(P.x,P.y-P.r-36,stop.name+" 発見","#d8f3bf");
  if(next.found.length===3){
   awardGameplayGachaTicket("cave","route-complete");
   notify("洞窟探検達成：食料・得点を獲得",4);
  }else notify(stop.name+"を発見。食料を回収し奥へ進め",3);
  saveAuto();
  return;
 }
}
let apexHunterNextAt=0;
function maintainBossHunter(){
 if(!P?.bossIndividualId||mode!=="play"||elapsed>=100*120||debugTutorialSession)return;
 if(mobs.some(m=>m.apexHunter&&m.hp>0))return;
 if(apexHunterNextAt===0)apexHunterNextAt=elapsed+65;
 if(elapsed<apexHunterNextAt)return;
 if(spawnStrongBoss("giantLion",regionAt(P.x,P.y),null,true)){
  apexHunterNextAt=elapsed+Math.max(240,rnd(270,330));
  label(P.x,P.y-P.r-55,"暴食の覇王が接近！","#ffb98c");
  saveAuto();
 }else apexHunterNextAt=elapsed+15;
}
function enterStrongStage(){
 if(!P)return;
 // Region's 20%-chance level-one boss must not spawn at game start.
 if(elapsed<360&&!window.WildDebugSandbox?.active)return;
 const region=regionAt(P.x,P.y),habitat=strongHabitatKey(P.x,P.y);strongRegionCurrent=habitat;
 // Keep 2-3 rare encounters in the travelled district rather than filling the
 // global cap with long-abandoned bosses. Retire only unseen, very distant ones.
 if(P.level>=6)for(let i=mobs.length-1;i>=0;i--){
  const m=mobs[i];
  if(m.strongBoss&&!m.apexHunter&&m.hp>0&&strongHabitatKey(m.x,m.y)!==habitat&&dist(P,m)>WILDLIFE.farAI)
   mobs.splice(i,1);
 }
 if(!Object.prototype.hasOwnProperty.call(strongRolls,habitat))
  strongRolls[habitat]=Math.random()<.20?{type:strongStageCandidate(region),spawned:false}:{type:null,spawned:true};
 const roll=strongRolls[habitat];
 if(P.level>=6){
  let changed=false,attempts=0;
  while(activeStrongBosses().length<strongBossLimit()&&attempts++<9){
   let type=strongStageCandidate(region);
   const present=new Set(activeStrongBosses().map(m=>m.type));
   if(present.has(type)){
    const alternatives=(mountainHabitat(P.x,P.y)?FOOTHILL_STRONG:(STRONG_REGIONS[region]||[])).filter(t=>!present.has(t)&&(!AQUATIC_STRONG_TYPES.has(t)||aquaticStagePoints(region).length));
    if(alternatives.length)type=alternatives[Math.floor(Math.random()*alternatives.length)];
   }
   if(spawnStrongBoss(type,region))changed=true;
  }
  if(changed)saveAuto();
  return;
 }
 if(roll&&roll.type&&!roll.spawned&&!strongBossAlive()&&spawnStrongBoss(roll.type,region)){
  roll.spawned=true;saveAuto();
 }
}
function normalizeStrongBossSave(){
 let first=null,kept=0;
 for(const m of mobs){
  if(!species[m.type]){m.type="dog";m.r=species.dog.r;}
  if(m.worldEndBoss||m.type==="worldEnd"){
   m.strongBoss=true;m.worldEndBoss=true;m.r=species.worldEnd.r;continue;
  }
  if(m.apexHunter&&m.type==="giantLion"){
   // This once-per-boss-run predator is separate from regional strong quotas.
   m.strongBoss=true;m.r=Math.max(species.giantLion.r,Math.round(Number(m.r)||species.giantLion.r*1.65));
   m.maxHp=Math.max(1,Number(m.maxHp)||bossHealthTarget(species.giantLion)*2.8);
   m.hp=clamp(Number(m.hp)||1,1,m.maxHp);continue;
  }
  if(m.strongBoss||Object.prototype.hasOwnProperty.call(STRONG_NAMES,m.type)){
   if(kept<strongBossLimit()){if(!first)first=m;kept++;m.strongBoss=true;m.color=species[m.type].color;m.belly=species[m.type].belly;m.strongRegion=Number.isInteger(m.strongRegion)?m.strongRegion:regionAt(m.x,m.y);}
   else{m.type="dog";m.strongBoss=false;m.r=species.dog.r;m.maxHp=Math.min(m.maxHp||species.dog.hp,species.dog.hp*2);m.hp=Math.min(m.hp||species.dog.hp,m.maxHp);}
  }
 }
 if(first)strongRolls[strongHabitatKey(first.x,first.y)]={type:first.type,spawned:true};
 // A legacy SAVE_SCHEMA2 monster may have had only 10-14 basic-hit HP.
 // Upgrade it once while retaining the same injury percentage and checkpoints.
 if(P)for(const m of activeStrongBosses()){
  if(m.apexHunter)continue;
  const safe=Math.round(bossHealthTarget(species[m.type])*(m.sealGuardian?1.55:1));
  const ratio=clamp(m.hp/Math.max(1,Number(m.maxHp)||species[m.type].hp),0,1);
  if(m.bossBalanceVersion!==BOSS_BALANCE_VERSION||m.maxHp>safe*1.04){
   m.maxHp=safe;m.hp=Math.max(1,Math.round(safe*ratio));
   m.bossBalanceVersion=BOSS_BALANCE_VERSION;
  }
  m.poise=clamp(Number(m.poise)||0,0,m.maxHp*.25);
  m.poiseLastAt=Number.isFinite(m.poiseLastAt)?Math.min(elapsed,m.poiseLastAt):elapsed;
  m.guardBreakUntil=clamp(Number(m.guardBreakUntil)||0,0,elapsed+5.3);
 }
}

// Under-populated districts need native residents, not an infinite global enemy wave.
const REGIONAL_WILDLIFE={
 0:["pigeon","rat"],1:["pigeon","strayCat"],2:["deer","zebra"],3:["zebra","giraffe","cheetah","lion","elephant"],
 4:["hippo","frog"],5:["deer","zebra","giraffe"],6:["raccoonDog","crow"],7:["hippo","frog"]
};
function spawnRegionalResident(region,kind=null){
 if(!P||mobs.length>=WILDLIFE.cap||!BIOME_AREAS[region])return false;
 const [zx,zy,zw,zh]=BIOME_AREAS[region];
 const choices=REGIONAL_WILDLIFE[region]||["rabbit","pigeon"];
 // Forced residents must obey the same era and habitat locks as random fauna.
 // Otherwise a new world can acquire giraffes, lions or hippos in year zero.
 const eligible=choices.filter(type=>(window.WildFauna?.weight?.(type,region,day,weather)||0)>0);
 const speciesName=kind||eligible[Math.floor(Math.random()*eligible.length)];
 if(!speciesName||(window.WildFauna?.weight?.(speciesName,region,day,weather)||0)<=0)return false;
 for(let attempt=0;attempt<100;attempt++){
  const x=zx+Math.max(70,zw*.07)+Math.random()*Math.max(1,zw-Math.max(140,zw*.14));
  const y=zy+Math.max(70,zh*.07)+Math.random()*Math.max(1,zh-Math.max(140,zh*.14));
  if(regionAt(x,y)!==region||waterBlocksLand(x,y)||nearDenLocation(x,y,275))continue;
  // Deliberately place one resident in an unoccupied safe cell; do not
  // telegraph the entire region by popping five animals into view.
  if(spawnMob(false,false,false,{x,y},speciesName))return true;
 }
 return false;
}
// Retain at least one animal per city district and continuous mountain zone
// when recycling calm wildlife. Neither world nor local caps are increased.
function wildlifeHabitatKey(m){
 return mountainHabitat(m.x,m.y)?"mountain:"+MOUNTAIN.zone(m.x):
  "district:"+regionAt(m.x,m.y);
}
function wildlifeHabitatCounts(){
 const counts=new Map();
 for(const m of mobs)if(m.hp>0&&!m.strongBoss){
  const key=wildlifeHabitatKey(m);
  counts.set(key,(counts.get(key)||0)+1);
 }
 return counts;
}
function retireFarCalmAnimal(){
 if(!P)return false;
 const counts=wildlifeHabitatCounts();
 let index=-1,farthest=-1;
 for(let i=0;i<mobs.length;i++){
  const m=mobs[i],distance=dist(P,m);
  if(m.hp<=0||m.companion||m.releasedIndividualId||m.strongBoss||Object.prototype.hasOwnProperty.call(STRONG_NAMES,m.type)||
     distance<=Math.max(800,WILDLIFE.localRadius)||visible(m.x,m.y,75)||
     (m.alert||0)>0||(m.windup||0)>0||(m.chargeTime||0)>0||
     (m.flee||0)>0||(m.wildAttack||0)>0||(m.feedAfterKill||0)>0||
     (counts.get(wildlifeHabitatKey(m))||0)<=1)continue;
  if(distance>farthest){farthest=distance;index=i;}
 }
 if(index<0)return false;
 mobs.splice(index,1);
 return true;
}
// Rebalance cave prey/hunters without increasing the shared wildlife cap.
// Never despawn visible, alerted, fleeing or strong wildlife.
function retireCalmCaveOverflow(needPrey,caveAnimals){
 if(!P||!MOUNTAIN||MOUNTAIN.zone(P.x)!=="cave")return false;
 const preyCount=caveAnimals.filter(m=>species[m.type]?.prey&&!isWildPredator(m)).length;
 const hunterCount=caveAnimals.filter(isWildPredator).length;
 const habitatCounts=wildlifeHabitatCounts();
 const candidates=mobs.filter(m=>{
  if(m.hp<=0||m.companion||m.releasedIndividualId||m.strongBoss||Object.prototype.hasOwnProperty.call(STRONG_NAMES,m.type)||
     (m.alert||0)>0||(m.windup||0)>0||(m.chargeTime||0)>0||
     (m.flee||0)>0||(m.wildAttack||0)>0||(m.feedAfterKill||0)>0||
     dist(P,m)>=WILDLIFE.localRadius||visible(m.x,m.y,75)||
     (habitatCounts.get(wildlifeHabitatKey(m))||0)<=1)return false;
  if(MOUNTAIN.zone(m.x)!=="cave")return true;
  if(caveAnimals.length<4)return false;
  return needPrey?(isWildPredator(m)&&hunterCount>1):
    (species[m.type]?.prey&&!isWildPredator(m)&&preyCount>1);
 });
 candidates.sort((a,b)=>(MOUNTAIN.zone(a.x)==="cave")-(MOUNTAIN.zone(b.x)==="cave")||
   dist(P,b)-dist(P,a));
 if(!candidates.length)return false;
 mobs.splice(mobs.indexOf(candidates[0]),1);
 return true;
}
let lastPopulatedRegion=-1;
function settleNewRegion(){
 if(!P)return false;
 const region=regionAt(P.x,P.y),zone=mountainHabitat(P.x,P.y)?MOUNTAIN.zone(P.x):null;
 const habitat=region+(zone?":"+zone:"");
 if(habitat===lastPopulatedRegion)return false;
 lastPopulatedRegion=habitat;
 const nearby=mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius).length;
 const zoneNearby=zone?mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius&&
  mountainHabitat(m.x,m.y)&&MOUNTAIN.zone(m.x)===zone).length:0;
 // A cave cannot be declared inhabited merely because a distant summit
 // animal happens to be within the shared 700m local-count circle.
 if(nearby>=2&&!(zone&&zoneNearby===0&&nearby<WILDLIFE.localCap))return false;
 if(mobs.length>=WILDLIFE.cap&&!retireFarCalmAnimal())return false;
 return spawnMob(false,zone==="cave",true,null,null,zone);
}
// Early-game sanctuary is anchored to the current squad's starting point, not the camera.
// Predators already present are left untouched; only newly spawned animals are filtered.
function earlySquadSanctuary(){
 if(!P||Number(P.level||1)>3)return null;
 // Sanctuary belongs to the sole directly controlled animal, never a removed
 // three-member squad. Use the actual saved start point when available.
 const start=window.WildSquad?.load?.()?.startPosition;
 return {x:Number.isFinite(P.spawnX)?P.spawnX:Number.isFinite(start?.x)?start.x:P.x,
         y:Number.isFinite(P.spawnY)?P.spawnY:Number.isFinite(start?.y)?start.y:P.y,
         radius:Math.max(300,560-(Math.max(1,Number(P.level)||1)-1)*110)};
}
function earlySquadSpawnType(type,x,y){
 const safe=earlySquadSanctuary();
 if(!safe||Math.hypot(x-safe.x,y-safe.y)>safe.radius)return type;
 if(["rat","rabbit","pigeon","frog","crow","hedgehog"].includes(type))return type;
 return (type==="deer"||type==="boar"||type==="armadillo")?"rabbit":"rat";
}
// Real-time ecological pressure: apex predators need food and hunting space.
// A candidate is rejected rather than silently replaced with an unrelated animal.
const ECO_APEX_TYPES=new Set(["lion","tiger","cheetah","elephant","hippo","gorilla","blackBear","hyena","wildDog","giantBoar","giantBuffalo","rhino"]);
const ECO_HUNTER_TYPES=new Set(["dog","wildFox","strayCat","snake","venomSnake","macaque","chimpanzee","wolf","hyena","wildDog","lion","tiger","cheetah","blackBear","gorilla"]);
function ecologicalSpawnAllowed(type,x,y,initial=false){
 if(!P||initial)return true;
 const radius=470,local=mobs.filter(m=>m.hp>0&&Math.hypot(m.x-x,m.y-y)<radius);
 const predators=local.filter(m=>ECO_HUNTER_TYPES.has(m.type));
 const prey=local.filter(m=>species[m.type]?.prey);
 const apex=local.filter(m=>ECO_APEX_TYPES.has(m.type));
 const lvl=Math.max(1,Number(P.level)||1),year=Math.max(0,elapsed/120);
 // The starter corridor must remain playable even after loading an old save.
 const safe=earlySquadSanctuary();
 const insideSafe=!!safe&&Math.hypot(x-safe.x,y-safe.y)<safe.radius;
 if(insideSafe&&lvl<=3&&(ECO_HUNTER_TYPES.has(type)||ECO_APEX_TYPES.has(type)))return false;
 if(ECO_APEX_TYPES.has(type)){
  if(apex.length>=1||predators.length>=3)return false;
  if(lvl<=2&&Math.hypot(x-P.x,y-P.y)<850)return false;
  if(year<7&&lvl<=3)return false;
  if(prey.length<2&&local.length>=3)return false;
 }
 if(ECO_HUNTER_TYPES.has(type)){
  const limit=lvl<=2?1:year<17?2:3;
  if(predators.length>=limit)return false;
  if(prey.length===0&&local.length>=3)return false;
 }
 // Crowding is rejected before it can create an unnatural dense pack.
 if(local.length>=8)return false;
 return true;
}
function spawnMob(initial=false,preyOnly=false,nearbyOnly=false,forcedSpot=null,forcedType=null,requestedMountainZone=null){
 if(!releasedSpawnBusy&&!restoringSavedWorld&&mode==="play"&&P)restoreReleasedWildlife();
 if(mobs.length>=WILDLIFE.cap)return false; // Never evict living wildlife to spawn another.
 let tries=0,x=0,y=0,valid=false;
 const localCount=P?mobs.filter(m=>m.hp>0&&dist(m,P)<WILDLIFE.localRadius).length:0;
 do{
  if(forcedSpot){x=forcedSpot.x;y=forcedSpot.y}
  else{
   const ridge=nearbyOnly&&P&&mountainHabitat(P.x,P.y)?
    MOUNTAIN.spawnCandidate(P,tries,preyOnly,requestedMountainZone):null;
   if(ridge){x=ridge.x;y=ridge.y;}
   else{
    // City districts keep the existing circular distribution.
    const a=rnd(0,TWO),rad=preyOnly?rnd(160,270):nearbyOnly?rnd(365,Math.min(615,WILDLIFE.localRadius-65)):
     initial?rnd(260,1250):rnd(395,Math.min(665,WILDLIFE.localRadius-20));
    x=clamp((P?P.x:1800)+Math.cos(a)*rad,40,WORLD.w-40);
    y=clamp((P?P.y:1170)+Math.sin(a)*rad,40,WORLD.h-40);
   }
  }
  const candidate={x,y},near=P&&dist(candidate,P)<WILDLIFE.localRadius;
  const caveBirth=requestedMountainZone==="cave"&&P&&MOUNTAIN.zone(P.x)==="cave";
  // Births in a fresh burn scar are suppressed; mature animals migrate out instead.
  const burnQuality=window.WildDisaster?.habitatQuality?.(x,y,elapsed/120)??1;
  const eraQuality=window.WildEraEcology?.state?.(regionAt(x,y),elapsed/120)?.animals??1;
  valid=burnQuality>.35&&(forcedSpot||initial||Math.random()<Math.min(1,eraQuality))&&!collides(x,y,40)&&(!requestedMountainZone||mountainHabitat(x,y)&&MOUNTAIN.zone(x)===requestedMountainZone)&&(!forcedType||forcedType!=="macaque"&&forcedType!=="chimpanzee"||mountainHabitat(x,y)&&(forcedType!=="chimpanzee"||x>MOUNTAIN.FOOTHILL_END))&&(!P||dist(candidate,P)>(caveBirth?(preyOnly?128:105):(preyOnly?145:230)))
   &&!mobs.some(m=>dist(candidate,m)<WILDLIFE.separation)
   &&(!near||localCount<WILDLIFE.localCap)
   &&(!nearbyOnly||!P||regionAt(x,y)===regionAt(P.x,P.y))
   // Prefer off-camera births; desktop-wide views may need a safe distant
   // in-view placement after exhaustive attempts rather than an empty district.
   &&(!nearbyOnly||tries>=30||!visible(x,y,75));
 }while(!valid&&!forcedSpot&&++tries<52);
 if(!valid)return false;
 const biome=regionAt(x,y);
 let type=forcedType&&(releasedSpawnBusy&&species[forcedType]||window.WildFauna?.types.includes(forcedType))?forcedType:mountainHabitat(x,y)?MOUNTAIN.choose(Math.random(),x,y,preyOnly,weather):window.WildFauna?.choose(biome,day,weather,preyOnly);
 if(!species[type])type="rat";
 // Forced/debug/regional births cannot bypass the fauna year and biome rules.
 // The wild pool's own weight is the single source of truth for 30-species unlocks.
 if(!releasedSpawnBusy&&(window.WildFauna?.weight?.(type,biome,day,weather)??1)<=0)return false;
 // Newly generated enemies cannot overwhelm a level-one party in its first minutes.
 if(!forcedType||initial||nearbyOnly)type=earlySquadSpawnType(type,x,y);
 // A denied predator is not turned into free prey or spawned elsewhere:
 // future natural draws will select wildlife matching the local food chain.
 if(!releasedSpawnBusy&&!ecologicalSpawnAllowed(type,x,y,initial))return false;
 // Amphibious and waterside wildlife must appear at actual suitable
 // terrain coordinates, not just anywhere inside a nominal wetland district.
 if(type==="otter"&&(waterDepth(x,y)<=.025||waterDepth(x,y)>.60))return false;
 if(type==="shoebill"&&(waterDepth(x,y)<0||waterDepth(x,y)>.24))return false;
 if(type==="hippo"&&(waterDepth(x,y)<=.035||waterDepth(x,y)>.95))return false;
 // Protect wetland food chains from monocultures. This cap is global and
 // does not count dead animals; all other wildlife remains unaffected.
 if(["otter","shoebill","hippo"].includes(type)){
  const max=type==="otter"?4:type==="shoebill"?3:2;
  if(mobs.filter(m=>m.hp>0&&m.type===type).length>=max)return false;
  // Prevent water-edge animals from stacking at a single shoreline.
  if(mobs.some(m=>m.hp>0&&m.type===type&&Math.hypot(m.x-x,m.y-y)<210))return false;
 }
 // Prevent rare deer from dominating the world, even in a long-lived save.
 if(!releasedSpawnBusy&&type==="deer"&&mobs.filter(m=>m.hp>0&&m.type==="deer").length>=2)type="rabbit";
 // Safe nesting pockets can attract small prey, but never spawn a hostile pack.
 if(!releasedSpawnBusy&&nearDenLocation(x,y,265)&&(!species[type].prey||WILD_PREDATOR_TYPES.has(type)))type=biome===4||biome===7?"pigeon":"rabbit";
 const s=species[type],scale=s.prey?1+Math.min(18,Math.max(0,day-1))*.055:enemyHealthFactor();
 mobs.push({x,y,type,r:s.r,color:s.color,belly:s.belly,hp:s.hp*scale,maxHp:s.hp*scale,attack:0,vx:0,vy:0,dir:rnd(-3,3),wander:rnd(.5,3),alert:0,search:0,lastX:x,lastY:y,step:rnd(0,8),flee:0,flash:0,windup:0,windupTotal:0,swing:0,strikeDir:0,stun:0,evadeTime:0,evadeDuration:0,evadeRemaining:0,evadeSpeed:0,evadeHeight:0,evadeAngle:0,evadeCooldown:0,escapeTimer:0,fleeEnergy:1,evasionSide:Math.random()<.5?-1:1,chargeTime:0,chargeDir:0,chargeHit:false,staggerGuard:0,feintTime:0,feintRemaining:0,feintSpeed:0,feintAngle:0,feintCooldown:rnd(.8,2),thirstNeed:rnd(.25,.68),drinkCooldown:rnd(0,2),drinkPose:0,flankSide:(mobs.filter(q=>q.type==='dog').length%2?1:-1),
  damageScale:s.prey?1:enemyDamageFactor(),speedScale:s.prey?1:1+Math.min(10,enemyChallengeTier())*.018});
 // Actual eastern NPCs have stronger HP, attacks and pursuit, not just red markers.
 window.WildArsenal?.enemyBuff?.(mobs[mobs.length-1],s);
 return true;
}
// Released owned animals rejoin the ecosystem under their original names.
// Retry pending entries on subsequent wildlife spawns if terrain is unsuitable.
let releasedSpawnBusy=false,restoringSavedWorld=false;
function restoreReleasedWildlife(){
 if(releasedSpawnBusy||restoringSavedWorld||mode!=="play"||!P||!Array.isArray(mobs))return;
 let pending=[];
 try{const raw=JSON.parse(localStorage.getItem("wild-reclaim-released-v1")||"[]");pending=Array.isArray(raw)?raw:[]}catch(_){pending=[]}
 let archive=[];try{const raw=JSON.parse(localStorage.getItem("wild-reclaim-released-archive-v1")||"[]");archive=Array.isArray(raw)?raw:[]}catch(_){}
 let fallen=[];try{fallen=JSON.parse(localStorage.getItem("wild-reclaim-released-fallen-v1")||"[]")}catch(_){}
 const fallenIds=new Set(Array.isArray(fallen)?fallen.map(String):[]);
 if(Array.isArray(archive)){
  const seen=new Set(pending.map(a=>String(a?.id)));
  for(const a of archive)if(a?.id&&!fallenIds.has(String(a.id))&&!seen.has(String(a.id))){pending.push(a);seen.add(String(a.id));}
 }
 if(!Array.isArray(pending)||!pending.length)return;
 releasedSpawnBusy=true;
 try{
  const remaining=[];
  for(const animal of pending){
   if(!animal?.id||fallenIds.has(String(animal.id))||!species[animal.species])continue;
   if(mobs.some(m=>m.hp>0&&m.releasedIndividualId===animal.id))continue;
   // Released veterans remain rare encounters: never crowd a solitary player
   // with several 2.5–4x powered former companions in the same local habitat.
   // Defer excess identities without deleting their persistent spawn queue.
   const nearbyVeterans=mobs.filter(m=>m.hp>0&&m.releasedIndividualId&&dist(m,P)<WILDLIFE.localRadius).length;
   if(nearbyVeterans>=2){remaining.push(animal);continue;}
   let created=false;
   for(let attempt=0;attempt<5&&!created;attempt++){
    const angle=Math.random()*Math.PI*2, radius=360+Math.random()*250;
    const pos={x:clamp(P.x+Math.cos(angle)*radius,40,WORLD.w-40),y:clamp(P.y+Math.sin(angle)*radius,40,WORLD.h-40)};
    const before=mobs.length;
    if(spawnMob(false,false,false,pos,animal.species)&&mobs.length>before){
     const wild=mobs[mobs.length-1];
     if(wild.type===animal.species){wild.name=animal.name||animal.speciesName;wild.releasedIndividualId=animal.id;const seed=[...String(animal.id)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,17);wild.releasedMood=["aggressive","timid","peaceful","generous"][seed%4];wild.releasedPower=2.5+((seed>>>4)%16)/10;wild.hp=Math.round(wild.hp*wild.releasedPower);wild.maxHp=wild.hp;wild.damageScale=Math.max(wild.damageScale||1,wild.releasedPower);wild.releasedGiftCooldown=elapsed+12+(seed%15);wild.speedScale=Math.max(wild.speedScale||1,1.12);created=true;}
     else mobs.pop();
    }
   }
   if(!created)remaining.push(animal);
  }
  // Keep released identities in the world registry after first appearance.
  // A reload must not erase an animal merely because its initial spawn succeeded.
  const archived=JSON.parse(localStorage.getItem("wild-reclaim-released-archive-v1")||"[]");
  const known=new Map((Array.isArray(archived)?archived:[]).filter(a=>a&&a.id).map(a=>[String(a.id),a]));
  for(const animal of pending)if(animal?.id&&!remaining.some(a=>a.id===animal.id))known.set(String(animal.id),animal);
  localStorage.setItem("wild-reclaim-released-archive-v1",JSON.stringify([...known.values()]));
  localStorage.setItem("wild-reclaim-released-v1",JSON.stringify(remaining));
 }finally{releasedSpawnBusy=false;}
}
window.addEventListener("wild-animal-released",()=>{restoreReleasedWildlife()});
function spawnFood(){
 for(let n=0;n<24;n++){
  const local=P&&Math.random()<.82;
  const angle=rnd(0,TWO),radius=rnd(185,760);
  // Keep edible ground food on the actual cave floor rather than beyond walls.
  const ridge=P&&mountainHabitat(P.x,P.y)&&n<16?
   MOUNTAIN.spawnCandidate(P,n+2,true,MOUNTAIN.zone(P.x)):null;
  const x=ridge?ridge.x:local?clamp(P.x+Math.cos(angle)*radius,70,WORLD.w-70):rnd(70,WORLD.w-70);
  const y=ridge?ridge.y:local?clamp(P.y+Math.sin(angle)*radius,70,WORLD.h-70):rnd(70,WORLD.h-70);
  if(collides(x,y,34)||carcasses.some(c=>dist(c,{x,y})<65))continue;
  // Burned vegetation cannot produce berries until the local ecosystem regrows.
  if(Math.random()>(window.WildDisaster?.habitatQuality?.(x,y,elapsed/120)??1))continue;
  const eraFood=window.WildEraEcology?.state?.(regionAt(x,y),elapsed/120)?.food??1;
  if(Math.random()>Math.min(1,eraFood))continue;
  carcasses.push({x,y,r:9,amount:19,type:"berries",ttl:220,phase:rnd(0,6)});
  return true;
 }
 return false;
}
function shelterWalls(b){
 const t=15,door=b.x+b.w*.5,half=55;
 return [
  {x:b.x,y:b.y,w:door-half-b.x,h:t},
  {x:door+half,y:b.y,w:b.x+b.w-door-half,h:t},
  {x:b.x,y:b.y,w:t,h:b.h},
  ...(window.WildRuinSideDoor?.isShop(b)?window.WildRuinSideDoor.eastWalls(b):[{x:b.x+b.w-t,y:b.y,w:t,h:b.h}]),
  {x:b.x,y:b.y+b.h-t,w:b.w,h:t}
 ];
}
function shelterFurniture(b){
 return [{x:b.x+34,y:b.y+b.h*.57,w:52,h:31},
         {x:b.x+b.w-92,y:b.y+b.h*.58,w:54,h:30}];
}
function shelterInteriorPoint(b){return {x:b.x+b.w*.5,y:b.y+Math.min(b.h*.55,125)}}
function shelterEntrance(b){return {x:b.x+b.w*.5,y:b.y-48}}
function nearestShelterEntrance(){
 if(!P||insideShelter(P))return null;
 let nearest=null,minDistance=255;
 for(const b of buildings){
  if(!b.interior)continue;
  const approach=shelterEntrance(b),distance=dist(P,approach);
  if(distance<minDistance){
   minDistance=distance;nearest={building:b,approach,distance};
  }
 }
 return nearest;
}
function insideShelter(o){
 return !!o&&buildings.some(b=>b.interior&&o.x>b.x+16&&o.x<b.x+b.w-16&&o.y>b.y+16&&o.y<b.y+b.h-16);
}
function circleRect(x,y,r,b){
 const cx=clamp(x,b.x,b.x+b.w),cy=clamp(y,b.y,b.y+b.h);
 return (x-cx)**2+(y-cy)**2<(r*.8)**2;
}
function segmentRect(a,b,rect,pad=0){
 let lo=0,hi=1;
 const dx=b.x-a.x,dy=b.y-a.y;
 for(const [origin,velocity,min,max] of [[a.x,dx,rect.x-pad,rect.x+rect.w+pad],[a.y,dy,rect.y-pad,rect.y+rect.h+pad]]){
  if(Math.abs(velocity)<1e-9){if(origin<min||origin>max)return false;continue}
  const t1=(min-origin)/velocity,t2=(max-origin)/velocity;
  lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));
  if(lo>hi)return false;
 }
 return lo<=1&&hi>=0;
}
function shelterRevealed(b){
 return !!P&&Math.hypot(P.x-b.x-b.w*.5,P.y-b.y-b.h*.5)<Math.max(b.w,b.h)*.92;
}
function roofAt(x,y){
 for(const b of buildings)if(b.roofZ&&x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.roofZ;
 return 0;
}
function landOnSurface(){
 const old=P.groundZ||0,next=roofAt(P.x,P.y);
 P.groundZ=next;
 if(next<old){P.fallFromZ=old;P.fallTime=.30;P.jumpHeight=old;}
 else{P.fallTime=0;P.jumpHeight=next;}
 return next>old;
}
function collides(x,y,r,actor=null,ignoreWater=false,mountainIgnore=null){
 if(x<r+12||y<r+12||x>WORLD.w-r-12||y>WORLD.h-r-12)return true;
 const aerial=!!actor&&actor===P&&actor.flying&&actor.flightAltitude>=42;
 if(!aerial&&window.WildCoast?.blocked(x,y,r))return true;
 if(MOUNTAIN?.blocked(x,y,r,mountainIgnore,
  !!actor&&WATER_PLAYABLES.has(actor.type)&&(actor.type==="carp"?swimWaterDepth(x,y)>.035:waterDepth(x,y)>.035||window.WildEastExpedition?.streamBank(x,y,r)))&&!aerial)return true;
 if(window.WildDisaster?.blocked(x,y,r,elapsed/120,actor===P?actor:null)&&!aerial)return true;
 if(!ignoreWater){
  const depth=waterDepth(x,y);
  if(actor&&actor===P&&actor.type==="carp"&&swimWaterDepth(x,y)<=.035)return true;
  if(depth>.0001&&!aerial&&!(actor&&actor===P&&(WATER_PLAYABLES.has(actor.type)||
     (actor.type==="shoebill"&&depth<=.24)||coastPaddleAllowed(x,y,depth))))return true;
 }
 for(const prop of streetProps){
  if(aerial)break;
  if(prop.type!=="car"&&prop.type!=="vending"&&prop.type!=="barrier")continue;
  if(Math.hypot(x-prop.x,y-prop.y)<prop.r+8+r*.40)return true;
 }
 for(const b of buildings){
  if(aerial&&actor.flightAltitude>Math.max(48,Number(b.roofZ)||0)+24)continue;
  if(b.interior){
   if(x<b.x-r||x>b.x+b.w+r||y<b.y-r||y>b.y+b.h+r)continue;
   if(shelterWalls(b).some(w=>circleRect(x,y,r,w))||shelterFurniture(b).some(w=>circleRect(x,y,r,w)))return true;
   continue;
  }
  if(x>b.x-r*.8&&x<b.x+b.w+r*.8&&y>b.y-r*.8&&y<b.y+b.h+r*.8){
   if(actor&&actor===P&&b.roofZ&&(actor.jumpHeight||0)>=b.roofZ-4&&(actor.jumpTime>0||actor.pounceTime>0||(actor.groundZ||0)===b.roofZ))continue;
   return true;
  }
 }
 if(actor&&actor===P&&!aerial&&(actor.jumpHeight||0)<18&&narrowBuildingPassage(x,y,r))return true;
 return false;
}

// Avoid admitting the player into gaps too tight to turn or walk back out.
// The ordinary open streets and genuine shelter doors remain unaffected.
function narrowBuildingPassage(x,y,r){
 const margin=r*2+16;
 const adjacent=buildings.filter(b=>!b.interior&&x>b.x-margin-12&&x<b.x+b.w+margin+12&&
  y>b.y-margin-12&&y<b.y+b.h+margin+12);
 for(let i=0;i<adjacent.length;i++)for(let j=i+1;j<adjacent.length;j++){
  const a=adjacent[i],b=adjacent[j];
  const left=a.x+a.w<=b.x?a:b.x+b.w<=a.x?b:null;
  const right=left===a?b:left===b?a:null;
  if(left&&right){
   const gap=right.x-(left.x+left.w);
   const lo=Math.max(a.y,b.y),hi=Math.min(a.y+a.h,b.y+b.h);
   if(hi>lo&&gap>=0&&gap<margin&&x>left.x+left.w-1&&x<right.x+1&&y>lo-r*.45&&y<hi+r*.45)return true;
  }
  const top=a.y+a.h<=b.y?a:b.y+b.h<=a.y?b:null;
  const bottom=top===a?b:top===b?a:null;
  if(top&&bottom){
   const gap=bottom.y-(top.y+top.h);
   const lo=Math.max(a.x,b.x),hi=Math.min(a.x+a.w,b.x+b.w);
   if(hi>lo&&gap>=0&&gap<margin&&y>top.y+top.h-1&&y<bottom.y+1&&x>lo-r*.45&&x<hi+r*.45)return true;
  }
 }
 return false;
}
// Recover old saves and rare impact positions already inside an unwalkable alley.
// Only used for a genuinely blocked location, never as a shortcut through an ordinary wall.
// New cave columns and alpine rocks must not trap animals in old SAVE_SCHEMA=2 runs.
// Relocate only living ground wildlife already inside new mountain collision geometry.
function repairRestoredMountainMobs(){
 if(!MOUNTAIN?.blocked)return 0;
 let repaired=0;
 for(const m of mobs){
  if(!m||m.hp<=0||!Number.isFinite(m.x)||!Number.isFinite(m.y)||
     isAquaticStrong(m)||m.type==="giantEagle")continue;
  const radius=Math.max(6,Number(m.r)||18);
  if(!mountainHabitat(m.x,m.y)||!MOUNTAIN.blocked(m.x,m.y,radius))continue;
  const ox=m.x,oy=m.y,zone=MOUNTAIN.zone(ox);
  let safe=null;
  for(let distance=16;distance<=240&&!safe;distance+=16){
   for(let k=0;k<24;k++){
    const angle=k*Math.PI/12;
    const x=clamp(ox+distance*Math.cos(angle),radius+13,WORLD.w-radius-13);
    const y=clamp(oy+distance*Math.sin(angle),radius+13,WORLD.h-radius-13);
    if(!mountainHabitat(x,y)||MOUNTAIN.zone(x)!==zone||collides(x,y,radius))continue;
    if(P&&Math.hypot(x-P.x,y-P.y)<radius+P.r+12)continue;
    if(mobs.some(other=>other!==m&&other.hp>0&&
       Math.hypot(x-other.x,y-other.y)<radius+(other.r||18)+8))continue;
    safe={x,y};break;
   }
  }
  if(!safe)continue; // Never move a saved creature into another wall or region.
  m.x=safe.x;m.y=safe.y;m.lastX=safe.x;m.lastY=safe.y;
  m.vx=0;m.vy=0;m.alert=0;m.search=0;m.windup=0;m.signature=null;
  repaired++;
 }
 return repaired;
}

function recoverPlayerFromGap(o){
 if(o!==P||!collides(o.x,o.y,o.r,o))return false;
 const originX=o.x,originY=o.y,roof=o.groundZ||0;
 for(let radius=14;radius<=450;radius+=14){
  let chosen=null,nearest=Infinity;
  for(let k=0;k<32;k++){
   const angle=k*Math.PI/16;
   const x=clamp(originX+radius*Math.cos(angle),o.r+13,WORLD.w-o.r-13);
   const y=clamp(originY+radius*Math.sin(angle),o.r+13,WORLD.h-o.r-13);
   if(roofAt(x,y)!==roof||collides(x,y,o.r,o))continue;
   const distance=Math.hypot(x-originX,y-originY);
   if(distance<nearest){chosen={x,y};nearest=distance;}
  }
  if(chosen){o.x=chosen.x;o.y=chosen.y;o.vx=0;o.vy=0;return true;}
 }
 return false;
}

function move(o,dx,dy){
 if(o===P&&o.deathReason==="fissure"&&o.hp<=0)return;
 if(Math.max(Math.abs(dx),Math.abs(dy))>10){
  const parts=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/10);
  for(let i=0;i<parts;i++)move(o,dx/parts,dy/parts);
  return;
 }
 // A saved or knockback-displaced player in a gap must have a legal escape.
 if(o===P){
  recoverPlayerFromGap(o);
  if(o.spirit?.anchor){const step=window.WildApparitions.stepHair(o,dx,dy);if(step){dx=step.dx;dy=step.dy}}
 }
 // A complete diagonal step is checked first to avoid axis-order corner jamming.
 // If blocked, slide on the unobstructed axis instead of cutting through walls or water.
 const previous=waterDepth(o.x,o.y),actor=o===P?o:null;
 const allowed=(x,y,d)=>{
   const water=waterDepth(x,y);
   // Shoebills are wading birds: walk into shallows, not across deep channels.
   if(o===P&&o.flying&&o.flightAltitude>=42)return true;
   if(o===P&&o.type==="carp")return swimWaterDepth(x,y)>.035;
   // This is the physical movement gate: water roster must affect real collision.
   if(o===P&&WATER_PLAYABLES.has(o.type))return true;
   // Wild wetland swimmers use the same collision engine; cap depth for small NPCs.
   if(o!==P&&["frog","giantTreeFrog","pacmanFrog","otter"].includes(o.type)&&water<=.65)return true;
   if(o===P&&(coastPaddleAllowed(x,y,water)||(o.type==="shoebill"&&water<=.24)))return true;
   return water<=.0001||(d>.0001&&water<d-.00001);
  };
 const canStep=(x,y,d)=>allowed(x,y,d)&&!collides(x,y,o.r,actor,true);
 if(dx&&dy&&canStep(o.x+dx,o.y+dy,previous)){
  o.x+=dx;o.y+=dy;
 }else{
  if(canStep(o.x+dx,o.y,previous))o.x+=dx;
  const afterX=waterDepth(o.x,o.y);
  if(canStep(o.x,o.y+dy,afterX))o.y+=dy;
 }
 if(o===P&&window.WildDisaster?.fallAt?.(o,elapsed/120))return;
 if(o===P&&!o.flying&&o.jumpTime<=0&&o.pounceTime<=0){
  const roof=roofAt(o.x,o.y),previous=o.groundZ||0;
  if(roof!==previous){
   if(roof<previous){
    o.fallFromZ=Math.max(previous,o.jumpHeight||0);
    o.fallTime=.30;
   }else{o.fallTime=0;o.jumpHeight=roof;}
   o.groundZ=roof;
  }
 }
}
function lineBlocked(a,b){
 if(MOUNTAIN?.sightBlocked(a,b))return true;
 const left=Math.min(a.x,b.x),right=Math.max(a.x,b.x),top=Math.min(a.y,b.y),bottom=Math.max(a.y,b.y);
 for(const box of buildings){
  if(box.x>right||box.y>bottom||box.x+box.w<left||box.y+box.h<top)continue;
  if(box.interior){
   if(shelterWalls(box).some(w=>segmentRect(a,b,w))||shelterFurniture(box).some(w=>segmentRect(a,b,w)))return true;
   continue;
  }
  let lo=0,hi=1,dx=b.x-a.x,dy=b.y-a.y;
  for(const [p,q] of [[-dx,a.x-box.x],[dx,box.x+box.w-a.x],[-dy,a.y-box.y],[dy,box.y+box.h-a.y]]){
   if(Math.abs(p)<1e-9){if(q<0){lo=2;break}}
   else{const t=q/p;if(p<0)lo=Math.max(lo,t);else hi=Math.min(hi,t)}
  }
  if(lo<=hi&&lo<1&&hi>0)return true;
 }
 return false;
}
// Winter shrubs are intentionally invisible in both renderers: they cannot conceal animals.
function visibleShrubCover(){
 const month=tokyoCalendarDay(1+Math.floor(Math.max(0,elapsed)/85)).month;
 return month>=2&&month<=10; // March-November (zero-based month).
}
function visibleWinterCover(o){
 if(!o||visibleShrubCover())return false;
 const r=Number(o.r)||18;
 for(const p of streetProps){
  if(p.type!=="car"&&p.type!=="barrier"&&p.type!=="vending")continue;
  const d=Math.hypot(p.x-o.x,p.y-o.y);
  if(d>p.r+8+r*.40-2&&d<p.r+58)return true;
 }
 for(const b of buildings){
  if(o.x<b.x-r-40||o.x>b.x+b.w+r+40||o.y<b.y-r-40||o.y>b.y+b.h+r+40)continue;
  // Enterable buildings also provide real exterior wall cover; an open doorway does not.
  if(b.interior){
   for(const wall of shelterWalls(b)){
    const d=Math.hypot(o.x-clamp(o.x,wall.x,wall.x+wall.w),o.y-clamp(o.y,wall.y,wall.y+wall.h));
    if(d>r*.65&&d<r+36)return true;
   }
   continue;
  }
  const d=Math.hypot(o.x-clamp(o.x,b.x,b.x+b.w),o.y-clamp(o.y,b.y,b.y+b.h));
  if(d>r*.65&&d<r+36)return true;
 }
 return false;
}
function visibleShrub(p){
 // Every visibly dense triangular green plant is usable cover, including old saves.
 // Winter's invisible ordinary type-2 shrubs remain non-concealing.
 return !!p&&((p.type===2&&(visibleShrubCover()||!!p.denSite||p.trainingCover===true))||
  ((p.type===0||p.type===1)&&p.r>=18));
}
function inVisibleShrubCover(o){
 return !!o&&(o.groundZ||0)<18&&plants.some(p=>visibleShrub(p)&&Math.hypot(p.x-o.x,p.y-o.y)<p.r*.75);
}
let lastCoverAt=-1,lastCoverActor=null,lastCoverX=0,lastCoverY=0,lastCoverZ=0,lastNaturalCover=false;
function naturalCover(o){
 const z=o.flying?Infinity:Math.max(o.jumpHeight||0,o.groundZ||0);
 if(o!==lastCoverActor||elapsed!==lastCoverAt||o.x!==lastCoverX||o.y!==lastCoverY||z!==lastCoverZ){
  lastCoverActor=o;lastCoverAt=elapsed;lastCoverX=o.x;lastCoverY=o.y;lastCoverZ=z;
  lastNaturalCover=window.WildStormCover?.cover(o,window.WildDisaster?.standingTrees?.()||[])||false;
 }
 return lastNaturalCover;
}
function inCover(o){
 if((o?.groundZ||0)>18)return o===P&&!!denAtActor(o);
 return (o===P&&naturalCover(o))||inVisibleShrubCover(o)||(!visibleShrubCover()&&visibleWinterCover(o));
}
function ensureTrainingCoverNear(actor=P){
 if(!actor)return null;
 const suitable=p=>p.type===2&&Math.hypot(p.x-actor.x,p.y-actor.y)<260&&
  !collides(p.x,p.y,Math.min(20,actor.r))&&!waterBlocksLand(p.x,p.y)&&routeClear(actor,p,actor.r);
 let patch=plants.find(p=>p.trainingCover&&suitable(p))||plants.find(suitable);
 if(patch){patch.trainingCover=true;return patch}
 const candidates=[[170,70],[-150,75],[115,-130],[-130,-105],[210,0],[0,190],[-200,0],[0,-210]];
 for(const radius of [115,165,225,270])for(let i=0;i<16;i++){
  const a=i*Math.PI/8;candidates.push([Math.round(Math.cos(a)*radius),Math.round(Math.sin(a)*radius)]);
 }
 for(const [dx,dy] of candidates){
  const x=actor.x+dx,y=actor.y+dy;
  if(x<40||y<40||x>WORLD.w-40||y>WORLD.h-40||collides(x,y,29)||
    waterBlocksLand(x,y)||!routeClear(actor,{x,y},actor.r))continue;
  patch={x,y,r:65,type:2,phase:1.3,hue:.23,trainingCover:true};
  plants.push(patch);return patch;
 }
 return null;
}
function sharesPlayerElevation(m){
 return !P||(P.groundZ||0)<18||m.type==="giantEagle"||(m.groundZ||0)>=P.groundZ-12;
}
function winterCoverSpotFor(actor,maxRange=1300,avoid=null,accept=null){
 if(!actor||visibleShrubCover())return null;
 let best=null,bestScore=Infinity;
 const consider=(x,y)=>{
  const spot={x,y,r:actor.r},d=dist(actor,spot);
  if(d>maxRange||collides(x,y,actor.r)||!visibleWinterCover(spot)||(avoid&&dist(avoid,spot)<140)||(accept&&!accept(spot))||!routeClear(actor,spot,actor.r))return;
  const score=d;
  if(score<bestScore){bestScore=score;best=spot;}
 };
 for(const p of streetProps){
  if(!["car","barrier","vending"].includes(p.type)||Math.abs(p.x-actor.x)>maxRange+85||Math.abs(p.y-actor.y)>maxRange+85)continue;
  const radius=p.r+actor.r*.4+21;
  for(let i=0;i<8;i++){const a=i*Math.PI/4;consider(p.x+Math.cos(a)*radius,p.y+Math.sin(a)*radius);}
 }
 for(const b of buildings){
  if(Math.abs(b.x+b.w*.5-actor.x)>maxRange+260||Math.abs(b.y+b.h*.5-actor.y)>maxRange+260)continue;
  const pad=actor.r+22;
  consider(b.x-pad,clamp(actor.y,b.y+10,b.y+b.h-10));
  consider(b.x+b.w+pad,clamp(actor.y,b.y+10,b.y+b.h-10));
  consider(clamp(actor.x,b.x+10,b.x+b.w-10),b.y-pad);
  consider(clamp(actor.x,b.x+10,b.x+b.w-10),b.y+b.h+pad);
  if(b.interior){
   // The front door is open: choose solid wall segments on either side.
   for(const side of [-1,1])consider(b.x+b.w*.5+side*(55+actor.r+12),b.y-pad);
  }
 }
 return best;
}
function winterCoverSpot(){return winterCoverSpotFor(P,1300);}
// WIND-STALK-HUNT-V1: use the saved world wind instead of a separate sine clock.
// The player leaves a scent trail in the downwind direction; rain weakens it.
function scentReachTo(observer,source=P){
 if(!observer||!source)return 0;
 const bearing=Math.atan2(observer.y-source.y,observer.x-source.x);
 const along=Math.cos(bearing-windDirection);
 const base=weather==="RAIN"||weather==="THUNDER"?38:weather==="WIND"?105:75;
 return Math.max(12,base*(along>.35?1.48:along<-.35?.18:.52));
}
function isDownwindStalk(target){
 if(!P||!target||dist(P,target)<25)return false;
 return Math.cos(Math.atan2(P.y-target.y,P.x-target.x)-windDirection)>.5;
}
function detectsPlayer(m,sp,d){
 if(!sharesPlayerElevation(m))return false;
 // Grazer AI: quiet, uninjured animals do not endlessly chase at normal predator sight range.
 if(["giraffe","elephant","hippo"].includes(m.type)){
  const warning=m.type==="hippo"?160:m.type==="elephant"?128:110;
  if(d>warning&&(m.alert||0)<=0&&m.hp>=m.maxHp*.97)return false;
 }
 // The visual clock is authoritative: the old cosine classified midnight as
 // daytime. Daylight, not a second independent clock, now governs visual range.
 const ambient=worldDaylight();
 const lightFactor=clamp(.49+ambient*.49,.55,1.06);
 const nocturnalBonus=sp.prey?0:(m.type==="alpha"?.17:m.type==="dog"?.13:.08);
 const vision=clamp(lightFactor+nocturnalBonus*(1-clamp(ambient,0,1)),.55,1.06);
 const sightRange=(sp.prey?185:m.strongBoss?430:265)*(weather==="FOG"?.62:weather==="RAIN"||weather==="THUNDER"?.78:weather==="CLOUDY"?.94:1)*vision*(P.hidden?.29:1)*(P.type==="manul"&&P.abilityTime>0?.72:1);
 const los=!lineBlocked(m,P);
 const facing=Math.atan2(P.y-m.y,P.x-m.x);
 const delta=Math.atan2(Math.sin(facing-m.dir),Math.cos(facing-m.dir));
 const inSight=Math.abs(delta)<(sp.prey?2.22:m.strongBoss?2.05:1.37)||d<(m.strongBoss?85:57);
 const hiddenByDust=!sp.prey&&isWildPredator(m)&&window.WildFoothillHerd?.dustCover(P,elapsed,m,d);
 const visibleNow=los&&inSight&&d<Math.max(42,sightRange*(hiddenByDust?.24:1));
 const heard=d<(los?38:24)+P.noise*(los?(m.strongBoss?195:116):58)*(hiddenByDust?.36:1);
 const smelled=d<scentReachTo(m)*(hiddenByDust?.42:1);
 return visibleNow||heard||smelled||(los&&d<P.r+m.r+17);
}
// Direct-control steering: both facing and velocity follow the input without a turning arc.
// Scripted jump, pounce and dash trajectories are handled by separate update branches.
function applyDirectionalInput(actor,axis,targetSpeed,dt,foxTurbo=false){
 const inputLength=Math.hypot(axis.x,axis.y);
 // Heavy carcasses slow normal steering, but never alter permanent animal stats.
 // Clamp legacy/corrupt amounts; non-meat cargo and companion movement stay unchanged.
 const haulWeight=actor===P&&P.carry?.type==="meat"?Math.min(8,Math.max(0,Number(P.carry.amount)||0)):0;
 const haulFactor=haulWeight>0?Math.max(.76,1-haulWeight*.03):1;
 targetSpeed*=haulFactor;
 const snow=actor===P&&!insideShelter(P)?currentSnowpack():0;
 if(inputLength>.08&&snow>.08){
  // The head faces input immediately; ice delays actual body velocity.
  actor.dir=Math.atan2(axis.y,axis.x);
  const response=Math.min(1,dt*(2.8+(1-snow)*8.2));
  actor.vx+=(axis.x*targetSpeed-actor.vx)*response;
  actor.vy+=(axis.y*targetSpeed-actor.vy)*response;
 }else if(inputLength>.08){
  actor.dir=Math.atan2(axis.y,axis.x);
  actor.vx=axis.x*targetSpeed;
  actor.vy=axis.y*targetSpeed;
 }else{
  // Original braking is retained on release.
  const speed=Math.hypot(actor.vx,actor.vy);
  const brake=(snow>.08?(55+(1-snow)*260):(actor.type==="wolf"?900:actor.type==="cat"?1720:foxTurbo?2750:1550))*dt;
  const ratio=speed>0?Math.max(0,speed-brake)/speed:0;
  actor.vx*=ratio;actor.vy*=ratio;
 }
}

function isGhostPossessed(){return !!(P&&P.ghostPossessedUntil>0)}
function isControlBlocked(){return isGhostPossessed()||!!P?._ufoAbducting||!!window.WildTornado?.captured(P)}
function getAxes(){
 const keyboardX=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
 const keyboardY=(keys.has("s")||keys.has("arrowdown")?1:0)-(keys.has("w")||keys.has("arrowup")?1:0);
 // Active pad axes override other controls on that axis instead of cancelling
 // them; facing and velocity then follow the selected direction this frame.
 let x=Math.abs(gamepadAxes.x)>.08?gamepadAxes.x:keyboardX+joy.x;
 let y=Math.abs(gamepadAxes.y)>.08?gamepadAxes.y:keyboardY+joy.y;
 const strength=Math.min(1,Math.hypot(x,y));
  const wx=(VIEW.d*x-VIEW.c*y)/VIEW_DET,wy=(-VIEW.b*x+VIEW.a*y)/VIEW_DET,n=Math.hypot(wx,wy);
  return n>1e-5?{x:wx/n*strength,y:wy/n*strength}:{x:0,y:0};
}
function blood(x,y,color,count=9,speed=125){
 count=Math.min(count,Math.max(0,112-particles.length));
 for(let i=0;i<count;i++){const a=rnd(0,TWO),v=rnd(speed*.2,speed);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.25,.8),max:.8,size:rnd(1.6,4.4),color});}}
function label(x,y,t,color="#ffffff"){popups.push({x,y,t,color,life:1.1})}
function notify(t,duration=2.1){toastMessage=t;toastTime=duration;$("toast").textContent=t;$("toast").classList.add("show")}
function startAmbient(){window.WildAudio?.unlock();}
function playEffect(kind,options){if(soundEnabled)window.WildAudio?.play(kind,options||{});}
function animalVoice(actor,kind,level=1){
 if(!soundEnabled||mode!=="play"||!actor?.type)return false;
 const player=actor===P;
 if(!player){if(!P||dist(P,actor)>320||lineBlocked(actor,P))return false;level*=clamp(1-dist(P,actor)/450,.2,1);}
 return window.WildAudio?.playAnimal?.(actor.type,{kind,player,level})||false;
}
function hurtVoice(actor,amount){if(Number.isFinite(amount)&&amount>0)animalVoice(actor,"hurt",actor===P?1:.76);}



/* ANATOMICAL_COMBAT_FX_V3
   Draw only the limb, beak, jaw, hoof or body part that performs the actual attack.
   No generic rays, triangles, arrowheads, rotating starbursts or omnidirectional flashes.
   Project world-space anatomical coordinates, so it matches 2D AND WebGL camera. */
const combatFX=[];
const ATTACK_MOTION=Object.freeze({
 cat:["claw","claw","jaw","hind","claw","claw"],
 dog:["paw","paw","jaw","hind","jaw","jaw"],
 fox:["paw","paw","jaw","hind","jaw","jaw"],
 wolf:["paw","paw","jaw","hind","jaw","voice"],
 deer:["hoof","hoof","horn","hind","hoof","hoof"],
 boar:["tusk","tusk","tusk","hoof","tusk","tusk"],
 crow:["wing","wing","beak","foot","beak","beak"],
 pigeon:["wing","wing","beak","foot","wing","wing"],
 otter:["paw","paw","jaw","tail","jaw","jaw"],
 carp:["tail","tail","splash","tail","splash","splash"],
 tanuki:["paw","paw","jaw","hind","body","body"],
 badger:["claw","claw","jaw","hind","claw","claw"],
 macaque:["fist","fist","jaw","foot","fist","stone"],
 crocodile:["jaw","jaw","tail","foot","jaw","jaw"],
 penguin:["beak","beak","beak","beak","beak","body"],
 rhino:["horn","horn","foot","body","horn","horn"],
 blackBear:["claw","claw","jaw","hind","fist","fist"],
 serow:["hoof","hoof","horn","hind","horn","horn"],
 manul:["claw","claw","jaw","hind","claw","claw"],
 tibetanFox:["paw","paw","jaw","hind","jaw","jaw"],
 shoebill:["beak","beak","beak","foot","beak","beak"],
 lion:["claw","claw","jaw","hind","claw","voice"],
 tiger:["claw","claw","jaw","hind","claw","claw"],
 cheetah:["paw","paw","jaw","hind","paw","paw"],
 elephant:["trunk","trunk","trunk","foot","foot","foot"],
 hippo:["jaw","jaw","jaw","foot","jaw","jaw"],
 gorilla:["fist","fist","jaw","foot","fist","fist"],
 giraffe:["neck","neck","neck","hind","neck","neck"],
 zebra:["hoof","hoof","jaw","hind","hoof","hind"],
 hyena:["paw","paw","jaw","hind","jaw","jaw"],
 wildDog:["paw","paw","jaw","hind","jaw","jaw"],
 armadillo:["body","body","jaw","foot","body","roll"],
 hedgehog:["quill","quill","jaw","foot","quill","quill"],
 giantTreeFrog:["tongue","tongue","tongue","foot","tongue","tongue"],
 pacmanFrog:["tongue","jaw","tongue","foot","jaw","foot"]
});
// Physical contact tint only; no neon attack color unrelated to anatomy.
const ATTACK_TRAIL_COLOR=Object.freeze({
 claw:"#f1d9b4",paw:"#ddc6ab",jaw:"#f4ddbb",hind:"#d9bf91",
 hoof:"#c5b99c",tusk:"#e7d6a8",horn:"#dedac6",beak:"#d6d9cb",
 wing:"#b2cbd1",foot:"#c5bea1",tail:"#afd5c8",splash:"#a7dbeb",
 fist:"#cbb9a9",body:"#bfb39d",stone:"#c7b59f",voice:"#c1d5ce",
 trunk:"#c1bdb8",neck:"#d3bea6",roll:"#b7af94",quill:"#d5cbb4",tongue:"#cb7e87"
});
function combatMotion(type,step=1,ultimate=false){
 const seq=ATTACK_MOTION[type]||ATTACK_MOTION.cat;
 return ultimate?seq[5]:seq[Math.max(0,Math.min(4,(step|0)-1))];
}
function emitCombatFX(stage,type,kind,x,y,dir,power=1,step=0,bodyRadius=18,groundZ=0){
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const motion=stage==="stomp"?"foot":stage==="hit"?"contact":kind==="aerial"?"paw":
   combatMotion(type,step||1,stage==="special"||stage==="charge");
 const side=step===1?-1:step===2?1:step===4?-1:step===5?0:
   type==="zebra"&&motion==="hind"?-1:0;
 const life=stage==="charge"?.22:stage==="normal"?.25:stage==="hit"?.23:stage==="stomp"?.36:.49;
 const surface=stage==="hit"?(groundZ>0?"stone":waterDepth(x,y)>0?"water":weather==="SNOW"||currentSnowpack()>.55?"snow":"dust"):null;
 combatFX.push({stage,type,kind,motion,x,y,groundZ,surface,dir:Number.isFinite(dir)?dir:0,
  power:Math.max(.45,Math.min(1.6,power)),bodyRadius:Math.max(8,bodyRadius),
  // Keep the physical trail attached to the animal as it lunges or turns.
  anchor:stage==="ready"||stage==="normal"||stage==="charge"||stage==="special"?P:null,
  side,step,time:0,last:life});
 if(combatFX.length>24)combatFX.splice(0,combatFX.length-24);
}
function tickCombatFX(dt){
 for(let i=combatFX.length-1;i>=0;i--){
  combatFX[i].time+=Math.max(0,dt);
  if(combatFX[i].time>=combatFX[i].last)combatFX.splice(i,1);
 }
}
// The silhouette is built at the projected impact point and batched into two paints.
function drawContactBurst(c,origin,angle,size,u,style,color){
 const expand=1-(1-u)*(1-u);
 c.save();c.translate(origin.x,origin.y);c.rotate(angle);
 c.scale(size,size);c.globalAlpha=(1-u)*.9;c.fillStyle=color;c.beginPath();
 if(style==="claw"||style==="paw"||style==="wing"){
  for(let k=-1;k<=1;k++){
   const y=k*.32,tip=.75+expand*1.8;
   c.moveTo(-.65+u*.7,y+.4);c.quadraticCurveTo(.3,y-.18,tip,y-.65);
   c.quadraticCurveTo(.35,y+.14,-.65+u*.7,y+.4);c.closePath();
  }
 }else if(style==="jaw"||style==="beak"||style==="tusk"||style==="horn"){
  for(const side of [-1,1]){
   const h=side*(.44+.65*expand);
   c.moveTo(-.85,h);c.lineTo(.5+expand,side*.12);c.lineTo(-.24,h+side*.22);c.closePath();
  }
 }else{
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4,l=(k%2?1.2:1.65)*(.5+expand);
   c.moveTo(.26*Math.cos(a-.45),.21*Math.sin(a-.45));c.lineTo(l*Math.cos(a),l*.72*Math.sin(a));
   c.lineTo(.26*Math.cos(a+.45),.21*Math.sin(a+.45));c.closePath();
  }
 }
 c.fill();c.fillStyle="#fff4d2";c.globalAlpha=Math.max(0,1-u*2.4);
 c.beginPath();c.moveTo(-.62,0);c.lineTo(0,-.24);c.lineTo(1+expand,0);c.lineTo(0,.24);c.closePath();c.fill();c.restore();
}
function drawCombatFX(){
 if(mode==="dying"||mode==="over")return;
 if(!combatFX.length){drawMacaqueStones();return;}
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";
 const zoom=clamp(cameraZoom,CAMERA_ZOOM_MIN,CAMERA_ZOOM_MAX);
 for(const fx of combatFX){
  if(fx.time<0)continue; // Second strike is delayed: left then right, never simultaneous.
  const u=Math.max(0,Math.min(1,fx.time/fx.last)),fade=Math.pow(1-u,1.2);
  if(fade<=.02)continue;
  const r=fx.bodyRadius*Math.min(1.85,fx.power*(fx.stage==="special"?1.35:1));
  const left=fx.side||1,front=fx.motion==="hind"?-.54:.65;
  const actor=fx.anchor&&fx.anchor.hp>0?fx.anchor:fx;
  const angle=Number.isFinite(actor.dir)?actor.dir:fx.dir;
  const cosine=Math.cos(angle),sine=Math.sin(angle);
  function pt(forward,lateral,height=0){
   const x=actor.x+forward*cosine-lateral*sine,y=actor.y+forward*sine+lateral*cosine;
   const p=project(x,y);
   if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return null;
   // Same terrain elevation + animation offset as the actual actor model.
   const elevation=(window.WildMountain?.height?.(x,y)||0)+Math.max(0,Number(actor.groundZ)||0,Number(actor.jumpHeight)||0)+height;
   return {x:p.x,y:p.y-elevation*.93*zoom};
  }
  function trace(points,width,color,opacity=1){
   if(points.length<2||points.some(p=>!p))return;
   ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
   for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
   ctx.globalAlpha=fade*opacity;ctx.strokeStyle=color;ctx.lineWidth=width*zoom;ctx.stroke();
  }
  function curve(a,b,c,width,color,opacity=1){
   if(!a||!b||!c)return;
   ctx.globalAlpha=fade*opacity;ctx.strokeStyle=color;ctx.lineWidth=width*zoom;
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(b.x,b.y,c.x,c.y);ctx.stroke();
  }
  function oval(center,rx,ry,color,opacity=1){
   if(!center)return;
   ctx.globalAlpha=fade*opacity;ctx.strokeStyle=color;ctx.lineWidth=2.2*zoom;
   ctx.beginPath();ctx.ellipse(center.x,center.y,Math.max(1,rx*zoom),Math.max(1,ry*zoom),0,0,Math.PI*2);ctx.stroke();
  }
  const heavy=fx.stage==="special",normal=fx.stage==="normal";
  const color=heavy?"#ffe4a0":ATTACK_TRAIL_COLOR[fx.motion]||"#ddd1b3";
  const width=heavy?6:normal?3.5:2.5;
  // Windup = brief limb recoil at the anatomical attachment point, NOT light rings.
  if(fx.stage==="ready"&&!actor.pendingStrike)continue;
  if(fx.stage==="charge"||fx.stage==="ready"){
   const facing=fx.motion==="hind"?-1:1;
   const root=pt(facing*r*.42,left*r*.34,r*.48),back=pt(facing*r*.19,left*r*.46,r*.42);
   trace([root,back],3,color,.45);
   continue;
  }
  if(fx.stage==="hit"){
   const water=fx.surface==="water",snow=fx.surface==="snow",guard=fx.kind==="guard";
   const tint=guard?"#eee6c6":water?"#adede5":snow?"#f4fafb":"#c7a27e";
   const spread=1-Math.pow(1-u,2);
   const origin=pt(0,0,r*.42),ahead=pt(r,0,r*.42);
   if(origin&&ahead&&!guard){
    const style=combatMotion(fx.type,fx.step||1,fx.kind!=="melee");
    if(fx.step===5||fx.kind==="special"){
     ctx.save();ctx.translate(origin.x,origin.y);ctx.rotate(Math.atan2(ahead.y-origin.y,ahead.x-origin.x));
     window.WildDodgeCounter?.finisher?.(ctx,u,Math.min(.85,Math.max(.48,r*zoom/38)));ctx.restore();
    }
    drawContactBurst(ctx,origin,Math.atan2(ahead.y-origin.y,ahead.x-origin.x),
     Math.min(42,Math.max(12,r*zoom)),u,style,water?"#91eaff":snow?"#dfedff":"#ffb362");
   }
   if(water)oval(pt(0,0),r*(.32+spread),r*(.13+spread*.38),tint,.82);
   if(origin&&ahead){
    ctx.save();ctx.translate(origin.x,origin.y);ctx.rotate(Math.atan2(ahead.y-origin.y,ahead.x-origin.x));
    ctx.strokeStyle=tint;ctx.lineWidth=(guard?2:1.6)*zoom;ctx.globalAlpha=fade;ctx.beginPath();
    for(let k=-2;k<=2;k++){
     const ray=k*.53,length=Math.min(52,r*zoom)*(.25+spread*(k%2?1.15:1.65));
     const dx=Math.cos(ray)*length,dy=Math.sin(ray)*length;
     ctx.moveTo(dx*.7,dy*.7);ctx.lineTo(dx,dy);
    }
    ctx.stroke();ctx.restore();
   }
   if(guard)curve(pt(0,-r*.44,r*.35),pt(-r*.35,0,r*.9),pt(0,r*.44,r*.35),3,tint,.9);
   continue;
  }
  if(fx.stage==="stomp"){
   const center=pt(0,0),b=pt(-r*.13,left*r*.18);
   oval(center,r*.55,r*.29,"#b9ae94",.72);
   oval(b,r*.23,r*.13,"#877f6e",.75);
   for(let k=0;k<4;k++)trace([pt(-r*.38,k*r*.17-r*.26),pt(-r*.58,k*r*.17-r*.29)],2,"#aea18a",.60);
   continue;
  }
  const baseF=front*r,side=left*r*.43;
  const reach=r*(heavy?1.9:1.15)*(u<.25?.67+u*1.1:1);
  const tipF=baseF+reach,tipSide=side+left*r*(heavy?.21:.11);
  const muzzleHeight=r*.82,footHeight=r*.08,pawHeight=r*.22;
  if((heavy||normal)&&u<.82){
   const backwards=fx.motion==="hind"||fx.motion==="tail";
   const root=pt(backwards?-r*.45:r*.45,0,r*.42),tip=pt((backwards?-1:1)*r*2,0,r*.42);
   if(root&&tip){
    ctx.save();ctx.translate(root.x,root.y);ctx.rotate(Math.atan2(tip.y-root.y,tip.x-root.x));
    const length=Math.min(88,Math.max(21,Math.hypot(tip.x-root.x,tip.y-root.y)))*(.75+u);
    const size=heavy||fx.step===5?length:fx.step>=3?length*.75:length*.52;
    ctx.scale(size,left*size);ctx.globalAlpha=.8*(1-u);ctx.fillStyle=heavy?"#ff8e28":"#52dce7";
    if(["body","hoof","hind","fist","foot","stomp"].includes(fx.motion)){
     const spread=.22+u;
     ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.085;ctx.beginPath();
     ctx.ellipse(.42,0,spread*.48,spread,0,-1.45,1.45);ctx.stroke();
     ctx.strokeStyle="#fff2a8";ctx.lineWidth=.035;ctx.beginPath();
     ctx.ellipse(.4,0,spread*.35,spread*.79,0,-1.48,1.48);ctx.stroke();
    }else if(["jaw","beak","horn","tusk","tongue"].includes(fx.motion)){
     ctx.beginPath();ctx.moveTo(-.18,-.12);ctx.lineTo(1.62,0);ctx.lineTo(-.18,.12);ctx.lineTo(.3,0);ctx.fill();
     ctx.fillStyle="#fff7cb";ctx.beginPath();ctx.moveTo(.02,-.045);ctx.lineTo(1.76,0);ctx.lineTo(.02,.045);ctx.fill();
    }else{
     ctx.beginPath();ctx.moveTo(-.24,.2);ctx.quadraticCurveTo(.55,-.56,1.5,-.24);
     ctx.quadraticCurveTo(.62,-.31,-.24,.2);ctx.closePath();ctx.fill();
     ctx.fillStyle="#fff3c8";ctx.beginPath();ctx.moveTo(.12,-.09);
     ctx.quadraticCurveTo(.8,-.55,1.55,-.23);ctx.quadraticCurveTo(.75,-.42,.12,-.09);
     ctx.closePath();ctx.fill();
    }
    ctx.restore();
   }
  }
  switch(fx.motion){
   case "claw":{
    // Three scratches move from the SAME left/right forepaw. No central arrows.
    for(let k=-1;k<=1;k++){
     const shift=k*r*.105;
     curve(pt(baseF,side+shift,pawHeight),
       pt(baseF+reach*.63,side+shift+left*r*.22,r*.32),
       pt(tipF,tipSide+shift,r*.16),width*(k===0?1:.74),color,.95);
    }
    break;
   }
   case "paw":case "fist":case "hoof":case "foot":case "hind":{
    const backwards=fx.motion==="hind";
    const start=backwards?-r*.54:baseF;
    const end=backwards?-r*.54-reach:tipF;
    const height=fx.motion==="fist"?r*.48:footHeight;
    curve(pt(start,side,height),pt((start+end)*.5,side+left*r*.08,r*.32),
      pt(end,tipSide,height*.42),width*(fx.motion==="fist"?1.35:1),color);
    const footprint=pt(end,tipSide,footHeight);
    oval(footprint,r*(fx.motion==="fist"?.38:.24),r*.14,color,.84);
    if(fx.motion==="hoof"||fx.motion==="hind"||fx.motion==="foot"){
     // Split hoof/toes at the landing contact, no fake airborne shock rings.
     for(let k=-1;k<=1;k++)trace([pt(end,tipSide+k*r*.12),pt(end+r*.13,tipSide+k*r*.13)],1.8,color,.67);
    }
    break;
   }
   case "tongue":{
    // Tongue is anchored to the mouth, without detached arrow/spark effects.
    const start=pt(r*.78,0,muzzleHeight*.70),middle=pt(r*1.25+reach*.36,left*r*.08,muzzleHeight*.78);
    const tip=pt(r*1.55+reach*.70,left*r*.025,muzzleHeight*.67);
    curve(start,middle,tip,width*.9,"#cb7e87",.94);oval(tip,r*.13,r*.075,"#d89195",.82);break;
   }
   case "jaw":{
    // Open then close the UPPER and LOWER mouth in front of the head.
    for(const jaw of [-1,1]){
     curve(pt(r*.85,jaw*r*.17,muzzleHeight),
       pt(r*1.23,jaw*r*(.29-u*.12),muzzleHeight+jaw*r*.06),
       pt(r*1.55+reach*.25,jaw*r*.07,muzzleHeight),width*.82,color,.95);
    }
    break;
   }
   case "beak":{
    // Long straight bill attached to the neck, lateral neck sweep alternates sides.
    const sweep=left*r*(normal?.25:.43)*Math.sin(u*Math.PI);
    for(const edge of [-1,1])
     curve(pt(r*.70,edge*r*.13,muzzleHeight),
       pt(r*1.23,edge*r*.14+sweep*.7,muzzleHeight+r*.08),
       pt(r*1.60+reach*.38,edge*r*.07+sweep,muzzleHeight),width*.73,color);
    break;
   }
   case "tusk":case "horn":{
    for(const tine of fx.type==="rhino"?[0]:[-1,1]){
     const off=tine*r*.27;
     curve(pt(r*.64,off,muzzleHeight*.75),pt(r*1.11,off*1.15,muzzleHeight),
       pt(r*1.46+reach*.4,off*.64,muzzleHeight*.66),width*.63,color,.95);
    }
    break;
   }
   case "wing":{
    // Separate sweeping primary feathers, originating on the actual left/right wing.
    for(let feather=0;feather<4;feather++)
     curve(pt(r*.02,left*r*(.50+feather*.10),r*.33),
       pt(r*.42+reach*.28,left*r*(.95+feather*.16),r*.64),
       pt(r*.56+reach*.62,left*r*(1.08+feather*.10),r*.24),width*.49,color,.85);
    break;
   }
   case "tail":{
    for(let i=0;i<3;i++)
     curve(pt(-r*.74,0,r*.36),pt(-r*1.1-reach*.25,left*r*(.45+i*.1),r*.42),
       pt(-r*.15,left*r*(1.03+i*.12),r*.12),width*.70,color,.85);
    break;
   }
   case "trunk":case "neck":{
    const long=fx.motion==="neck";
    curve(pt(r*.38,0,long?r*1.4:r*.95),
      pt(r*1.23,left*r*(long?.70:.25),long?r*1.33:r*.74),
      pt(r*1.65+reach*.35,left*r*(long?1.1:.38),long?r*.72:r*.14),
      width*(long?1.12:1.2),color);
    break;
   }
   case "body":case "roll":{
    // Ground-level scrapes produced by physical rolling/shoulder contact.
    for(let k=-1;k<=1;k++)
     curve(pt(-r*.60,k*r*.33,0),pt(-r*.16,k*r*.42,0),
       pt(r*.62+reach*.48,k*r*.34,0),width*.59,"#b3a08a",.83);
    if(fx.motion==="roll")oval(pt(0,0,r*.20),r*.72,r*.40,color,.65);
    break;
   }
   case "quill":{
    // Short individual quills leave the back, not starburst arrows in the sky.
    for(let k=-3;k<=3;k++){
     const sideK=k*r*.17;
     trace([pt(-r*.35,sideK,r*.40),pt(-r*.66-reach*.44,sideK*1.55,r*.56)],
       2.2,color,.84);
    }
    break;
   }
   case "stone":{
    // A clearly round thrown object and short hand-to-stone motion.
    const stone=pt(r*.75+reach*.8,side*.20,r*.85);
    curve(pt(r*.4,side,r*.54),pt(r*.9,side*.65,r*1.2),stone,2.6,"#c8bba4",.74);
    if(stone&&fx.type!=="macaque"){ctx.globalAlpha=fade*.92;ctx.fillStyle="#9c927e";
     ctx.beginPath();ctx.arc(stone.x,stone.y,Math.max(3,5*zoom),0,Math.PI*2);ctx.fill();}
    break;
   }
   case "voice":{
    // SOUND travels only forward from the mouth: curved acoustic wavefronts.
    for(let k=0;k<3;k++){
     const p=r*(1.4+k*.48)+reach*u*.65;
     curve(pt(p,-r*(.20+k*.15),muzzleHeight),pt(p+r*.13,0,muzzleHeight),
       pt(p,r*(.20+k*.15),muzzleHeight),2.5,color,.78-k*.12);
    }
    break;
   }
   case "splash":{
    // Water droplets rise from the tail fin then fall to the water surface.
    for(let k=-2;k<=2;k++){
     const x=r*.45+reach*(.25+u*.54),y=k*r*.25;
     const p=pt(x,y,r*(.14+Math.sin(Math.PI*u)*(.35+Math.abs(k)*.09)));
     if(p){ctx.globalAlpha=fade*.75;ctx.fillStyle="#9bcbdd";ctx.beginPath();
       ctx.ellipse(p.x,p.y,Math.max(1.5,3.4*zoom),Math.max(2.2,5*zoom),0,0,Math.PI*2);ctx.fill();}
    }
    break;
   }
  }
 }
 ctx.restore();
 drawMacaqueStones();
}

/* SPECIES_SPECIAL_ATTACKS_V1: one real attack path per gacha species.
   Combat remains under the normal level-gap / wall / terrain / death rules. */
const SPECIES_SPECIALS=Object.freeze(Object.fromEntries([
 ["cat","二連爪撃","double",100,1.02,1.03,10],
 ["dog","追跡の噛み止め","lunge",155,1.44,.87,11],
 ["fox","疾風の急襲","lunge",175,1.38,.82,10],
 ["wolf","威圧の咆哮","roar",230,.77,3.14,15],
 ["deer","前脚の蹄撃","fan",135,1.31,1.35,11],
 ["boar","猛進の牙突","lunge",160,1.76,.71,13],
 ["crow","急降下の嘴撃","lunge",200,1.23,.75,10],
 ["pigeon","羽ばたき衝撃","gust",155,.48,3.14,10],
 ["otter","水際のひねり噛み","lunge",135,1.58,.80,11],
 ["carp","尾びれの水撃","splash",145,.84,3.14,12],
 ["tanuki","陽動の体当たり","feint",130,1.03,1.20,12],
 ["badger","掘り起こしの突撃","lunge",142,1.58,.80,13],
 ["macaque","狙い澄ました投石","throw",345,1.20,.63,11],
 ["blackBear","熊掌の地響き","slam",180,1.76,3.14,16],
 ["serow","岩角の突き上げ","lunge",155,1.55,.83,12],
 ["manul","伏せ身の瞬間急襲","lunge",145,1.76,.80,12],
 ["tibetanFox","小動物の追い出し狩り","lunge",175,1.66,.81,11],
 ["shoebill","静寂の銛嘴","pierce",205,2.06,.32,13],
 ["lion","獅子の威圧咆哮","roar",250,1.02,3.14,17],
 ["tiger","虎の飛び掛かり","lunge",210,1.90,.93,16],
 ["cheetah","高速の一撃","lunge",255,1.53,.55,12],
 ["elephant","巨象の踏み潰し","slam",230,1.66,3.14,19],
 ["hippo","大顎の咬み砕き","bite",155,2.10,.66,17],
 ["gorilla","両腕の叩きつけ","slam",195,1.78,3.14,17],
 ["crocodile","水際の回転咬み","bite",170,2.05,.80,16],
 ["penguin","滑走頭突き・高速嘴連打","roll",180,1.35,.90,12],
 ["rhino","鋼角の突撃","lunge",225,2.18,.65,18],
 ["giraffe","長首の横薙ぎ","fan",208,1.42,1.72,14],
 ["zebra","後脚の二連蹴り","backkick",155,1.40,.92,13],
 ["hyena","骨砕きの噛みつき","bite",145,1.86,.73,13],
 ["wildDog","追い込みの連続噛み","double",145,1.23,.94,11],
 ["armadillo","丸まり回転突撃","roll",155,1.26,.89,12],
 ["hedgehog","針の迎撃","thorns",132,.77,3.14,11],
 ["giantTreeFrog","捕食旋風・舌の嵐","tongue",108,1.32,.94,14],
 ["pacmanFrog","巨口天墜・捕食震撃","slam",46,1.50,3.14,18]
].map(([id,name,kind,range,power,arc,cooldown])=>
 [id,Object.freeze({name,kind,range,power,arc,cooldown})])));

/* Seven playables: animation-backed actual hit testing; no temporary mob references in saved P. */
const macaqueStones=[],penguinBeakCombos=[];
let physicalRush=null,crocodileFollowup=null;
function resetAnimalMoves(){macaqueStones.length=0;penguinBeakCombos.length=0;physicalRush=null;crocodileFollowup=null;}
function queuePenguinBeak(target,power=.17,count=4){
 if(P?.type!=="penguin"||!target||target.hp<=0||!species[target.type])return false;
 if(penguinBeakCombos.length>=8)penguinBeakCombos.shift();
 penguinBeakCombos.push({target,power,count:0,max:count,timer:.034,owner:P.squadIndividualId});
 return true;
}
function launchStone(m,sp){
 const a=m?Math.atan2(m.y-P.y,m.x-P.x):P.dir,speed=610;
 macaqueStones.push({x:P.x+Math.cos(a)*P.r,y:P.y+Math.sin(a)*P.r,
  vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,travel:0,max:sp.range+16,
  power:sp.power,owner:P.squadIndividualId});
 P.macaqueThrowPose=.64;
}
function startPhysicalRush(type,sp,target){
 const a=target?Math.atan2(target.y-P.y,target.x-P.x):P.dir;P.dir=a;
 physicalRush={type,a,speed:type==="rhino"?390:410,left:type==="rhino"?.69:.65,
  max:type==="rhino"?242:206,distance:0,power:sp.power,hit:new Set(),beakHits:[],owner:P.squadIndividualId};
 if(type==="rhino")P.hornCharge=.8;else P.bellySlide=.8;
}
function tickAnimalMoves(dt){
 if(mode!=="play"||!P||P.hp<=0||isControlBlocked()){resetAnimalMoves();return;}
 const frame=Math.max(0,Math.min(dt,.05));
 // The rapid bill combo remains active after a belly slide stops.
 // Each strike requires real, unobstructed target contact on this frame.
 for(let i=penguinBeakCombos.length-1;i>=0;i--){
  const q=penguinBeakCombos[i];
  if(P.type!=="penguin"||P.squadIndividualId!==q.owner||!q.target||q.target.hp<=0){
   penguinBeakCombos.splice(i,1);continue;
  }
  q.timer-=frame;
  while(q.timer<=0&&q.count<q.max){
   q.timer+=.049;q.count++;
   const m=q.target;
   if(m.hp<=0||dist(P,m)>P.r+m.r+64||
      Math.abs((P.groundZ||0)-(m.groundZ||0))>26||lineBlocked(P,m))continue;
   P.beakVisual=Math.max(P.beakVisual||0,.18);
   P.flipperStrike=Math.max(P.flipperStrike||0,.18);
   P.attackAction=Math.max(P.attackAction||0,.19);
   P.attackActionStep=q.count;
   specialHit(m,q.power,.075,2,"くちばし高速連撃");
   emitCombatFX("hit","penguin","beak",m.x,m.y,P.dir,.48,q.count,m.r);
  }
  if(q.count>=q.max||q.target.hp<=0)penguinBeakCombos.splice(i,1);
 }
 for(let i=macaqueStones.length-1;i>=0;i--){
  const b=macaqueStones[i],d=Math.min(610*frame,b.max-b.travel);
  if(P.type!=="macaque"||P.squadIndividualId!==b.owner||d<=0){macaqueStones.splice(i,1);continue;}
  const x0=b.x,y0=b.y,x=x0+b.vx/610*d,y=y0+b.vy/610*d;
  if(lineBlocked({x:x0,y:y0},{x,y})||collides(x,y,5,null,true)){
   blood(x0,y0,"#a89c85",3,22);macaqueStones.splice(i,1);continue;
  }
  b.x=x;b.y=y;b.travel+=d;
  let hit=null,nearest=Infinity;
  for(const m of mobs){
   if(!m||m.hp<=0||m.companion||!species[m.type]||Math.abs((P.groundZ||0)-(m.groundZ||0))>26)continue;
   const vx=x-x0,vy=y-y0,t=clamp(((m.x-x0)*vx+(m.y-y0)*vy)/Math.max(.01,vx*vx+vy*vy),0,1);
   const cx=x0+vx*t,cy=y0+vy*t,distTo=Math.hypot(m.x-cx,m.y-cy);
   if(distTo<=m.r*.68+6&&distTo<nearest&&!lineBlocked({x:cx,y:cy},m)){hit=m;nearest=distTo;}
  }
  if(hit){
   specialHit(hit,b.power,.40,12,"投石命中");
   emitCombatFX("hit","macaque","stone",hit.x,hit.y,P.dir,.75,0,hit.r);
   macaqueStones.splice(i,1);
  }else if(b.travel>=b.max-.001)macaqueStones.splice(i,1);
 }
 if(physicalRush){
  const r=physicalRush;
  if(P.type!==r.type||P.squadIndividualId!==r.owner||P.jumpTime>0||P._ufoAbducting||r.left<=0)physicalRush=null;
  else{
   r.left=Math.max(0,r.left-frame);
   const step=Math.min(r.speed*frame,r.max-r.distance),x0=P.x,y0=P.y;
   const dx=Math.cos(r.a)*step,dy=Math.sin(r.a)*step;
   if(step>0&&routeClear({x:x0,y:y0},{x:x0+dx,y:y0+dy},P.r))move(P,dx,dy);
   const covered=Math.hypot(P.x-x0,P.y-y0);
   r.distance+=covered;P.steps+=covered*.046;P.dir=r.a;
   if(r.type==="rhino")P.hornCharge=Math.max(P.hornCharge||0,r.left+.06);
   else P.bellySlide=Math.max(P.bellySlide||0,r.left+.06);
   for(const m of mobs){
    if(!m||m.hp<=0||m.companion||!species[m.type]||r.hit.has(m)||Math.abs((P.groundZ||0)-(m.groundZ||0))>26)continue;
    const vx=P.x-x0,vy=P.y-y0,t=clamp(((m.x-x0)*vx+(m.y-y0)*vy)/Math.max(.01,vx*vx+vy*vy),0,1);
    const cx=x0+vx*t,cy=y0+vy*t;
    if(covered<.5||Math.hypot(m.x-cx,m.y-cy)>P.r+m.r+4||lineBlocked({x:cx,y:cy},m))continue;
    r.hit.add(m);
    const rhino=r.type==="rhino";
    specialHit(m,r.power*(rhino?1:.92),rhino?.62:.35,rhino?84:39,rhino?"角の突進":"滑走頭突き");
    if(!rhino)queuePenguinBeak(m,.16,6);
    emitCombatFX("hit",r.type,rhino?"horn":"body",m.x,m.y,P.dir,1,0,m.r);
   }
   if(covered<step*.34||r.distance>=r.max-1||r.left<=0)physicalRush=null;
  }
 }
 if(crocodileFollowup){
  const q=crocodileFollowup;q.timer-=frame;
  if(P.type!=="crocodile"||P.squadIndividualId!==q.owner)crocodileFollowup=null;
  else if(q.timer<=0){
   const m=q.target;
   if(m&&m.hp>0&&dist(P,m)<P.r+m.r+80&&Math.abs((P.groundZ||0)-(m.groundZ||0))<26&&!lineBlocked(P,m)){
    P.deathRollPose=.46;P.dir=Math.atan2(m.y-P.y,m.x-P.x);
    emitCombatFX("special","crocodile","bite",P.x,P.y,P.dir,.95,0,P.r);
    specialHit(m,q.power*.55,.30,19,"回転咬み追撃");
   }
   crocodileFollowup=null;
  }
 }
}
function drawMacaqueStones(){
 if(!macaqueStones.length)return;
 ctx.save();ctx.fillStyle="#ac9a82";ctx.strokeStyle="#53493d";ctx.lineWidth=1;
 for(const b of macaqueStones){
  const pt=project(b.x,b.y);if(!pt)continue;
  const arc=Math.sin(Math.PI*Math.min(1,b.travel/b.max))*32*cameraZoom;
  ctx.beginPath();ctx.ellipse(pt.x,pt.y-arc,5,4,.18,0,Math.PI*2);ctx.fill();ctx.stroke();
 }
 ctx.restore();
}

function specialTargets(spec,contactStart=null){
 const radial=["roar","gust","slam","splash","thorns"].includes(spec.kind);
 const physical=["lunge","roll","bite"].includes(spec.kind);
 const face=P.dir+(spec.kind==="backkick"?Math.PI:0);
 return mobs.filter(m=>{
  if(m.hp<=0||m.companion||!species[m.type])return false;
  const d=dist(P,m);
  if(d>P.r+m.r+spec.range||(P.type==="crocodile"&&d>P.r+m.r+68)||Math.abs((P.groundZ||0)-(m.groundZ||0))>26||lineBlocked(P,m))return false;
  // A lunge must cross the victim's physical body. Acquisition range is not damage range.
  // A stationary bite can only connect at the mouth, never across an empty field.
  if(contactStart&&physical){
   const dx=P.x-contactStart.x,dy=P.y-contactStart.y,travel2=dx*dx+dy*dy;
   const t=travel2>1e-6?clamp(((m.x-contactStart.x)*dx+(m.y-contactStart.y)*dy)/travel2,0,1):1;
   const cx=contactStart.x+dx*t,cy=contactStart.y+dy*t;
   const extra=spec.kind==="bite"?24:10;
   if((spec.kind==="bite"?d:Math.hypot(m.x-cx,m.y-cy))>P.r+m.r+extra||
      lineBlocked({x:cx,y:cy},m))return false;
  }
  const angle=Math.atan2(m.y-P.y,m.x-P.x);
  return radial||Math.abs(Math.atan2(Math.sin(angle-face),Math.cos(angle-face)))<=spec.arc;
 }).sort((a,b)=>{
  const aSmall=species[a.type]?.prey?0:1,bSmall=species[b.type]?.prey?0:1;
  return P.type==="shoebill"&&aSmall!==bSmall?aSmall-bSmall:dist(P,a)-dist(P,b);
 });
}
function specialHit(m,power,stun,knock,description){
 if(!m||m.hp<=0||!species[m.type])return 0;
 const gapScale=COMBAT_LEVELS?.outgoing?.(m.type,P.level)||1;
 const hit=weaponHitDamage(m,Math.max(1,Math.round(P.damage*power*gapScale*(m.strongBoss?.72:1))));
 m.hp=Math.max(0,m.hp-hit);hurtVoice(m,hit);
 m.flash=.26;m.alert=Math.max(m.alert||0,3.2);m.lastX=P.x;m.lastY=P.y;
 m.reactiveUntil=Math.max(m.reactiveUntil||0,elapsed+2.6);m.search=0;
 const broken=m.strongBoss?bossPoiseBreak(m,hit,true):false;
 if(!m.strongBoss||broken){
  m.stun=Math.max(m.stun||0,stun);m.windup=0;m.chargeTime=0;
 }
 if(knock>0){const a=Math.atan2(m.y-P.y,m.x-P.x);move(m,Math.cos(a)*knock*(m.strongBoss?(broken?.35:.05):1),Math.sin(a)*knock*(m.strongBoss?(broken?.35:.05):1))}
 blood(m.x,m.y,"#f1d5a0",8,86);
 label(m.x,m.y-m.r-30,description+" -"+hit,"#f9e1b1");
 if(m.hp<=0)kill(m);else if(species[m.type].prey)provokePreyAfterPlayerHit(m);
 return hit;
}
function resolveSpeciesSpecial(){
 const type=P?.specialPending;
 if(!type)return 0;
 P.specialPending=null;P.specialWindup=0;
 if(mode!=="play"||P.hp<=0||isControlBlocked())return 0;
 const spec=SPECIES_SPECIALS[type];if(!spec||P.type!==type)return 0;
 // Real movement remains collision-checked: lunge cannot cross barriers/water.
 const specialStart={x:P.x,y:P.y};
 const enemies=specialTargets(spec),primary=enemies[0];
 if(type==="macaque"){
  if(primary)P.dir=Math.atan2(primary.y-P.y,primary.x-P.x);
  P.specialVisual=.88;P.attackAction=.64;
  emitCombatFX("special",type,"throw",P.x,P.y,P.dir,1,0,P.r);
  launchStone(primary,spec);playEffect("attack",{volume:.20});return 0;
 }
 P.specialVisual=1.02;P.attackAction=.85;
 if(type==="giantTreeFrog")P.frogTonguePose=Math.max(P.frogTonguePose||0,.85);
 if(type==="pacmanFrog")P.frogSlamPose=Math.max(P.frogSlamPose||0,.66);
 if(type==="rhino"||type==="penguin"){
  startPhysicalRush(type,spec,primary);
  emitCombatFX("special",type,spec.kind,P.x,P.y,P.dir,1.15,0,P.r);
  playEffect("impact",{volume:.22});return 0;
 }
 if(spec.kind==="double"||spec.kind==="backkick"){
  emitCombatFX("special",type,spec.kind,P.x,P.y,P.dir,1.06,1,P.r);
  emitCombatFX("special",type,spec.kind,P.x,P.y,P.dir,1.06,2,P.r);
  combatFX[combatFX.length-1].time=-.14;
 }else if(type==="gorilla"){
  emitCombatFX("special",type,spec.kind,P.x,P.y,P.dir,1.18,1,P.r);
  emitCombatFX("special",type,spec.kind,P.x,P.y,P.dir,1.18,2,P.r);
  combatFX[combatFX.length-1].time=-.13;
 }else emitCombatFX("special",type,spec.kind,P.x,P.y,P.dir,1.18,0,P.r);
 shake=Math.max(shake,spec.kind==="slam"||spec.kind==="roar"?9:5);
 playEffect(spec.kind==="slam"?"quake":"impact",{volume:.30});
 if(primary&&["lunge","roll"].includes(spec.kind)){
  const d=dist(P,primary),a=Math.atan2(primary.y-P.y,primary.x-P.x);
  const travel=Math.max(0,Math.min(type==="cheetah"?115:type==="rhino"?153:type==="penguin"?122:type==="lion"?105:83,d-P.r-primary.r-14));
  if(travel>0&&routeClear(P,{x:P.x+Math.cos(a)*travel,y:P.y+Math.sin(a)*travel},P.r)){
   move(P,Math.cos(a)*travel,Math.sin(a)*travel);
   P.dir=a;P.steps+=travel*.035;
  }
 }
 if(type==="tanuki"){
  // A feint leaves a false scent behind the player. Hostile wildlife follows
  // the old position rather than instantly reacquiring the player.
  P.inv=Math.max(P.inv||0,.5);
  const baitX=specialStart.x,baitY=specialStart.y;
  for(const m of enemies){
   if(!m||m.hp<=0||m.strongBoss||species[m.type]?.prey||lineBlocked(m,{x:baitX,y:baitY}))continue;
   m.decoyUntil=elapsed+3.2;
   m.decoyX=baitX;m.decoyY=baitY;
   m.lastX=baitX;m.lastY=baitY;
   m.search=0;m.alert=Math.max(m.alert||0,3.2);
   m.flee=0;
  }
  label(baitX,baitY-30,"偽の足跡！","#e9d2a4");
  emitCombatFX("special","tanuki","feint",baitX,baitY,P.dir,1.2,0,P.r);
 }
 if(type==="armadillo")P.inv=Math.max(P.inv||0,.43);
 if(type==="hedgehog")P.inv=Math.max(P.inv||0,.65);
 let hitCount=0;
 const radial=["roar","gust","slam","splash","thorns"].includes(spec.kind);
 const limit=type==="giantTreeFrog"||type==="pacmanFrog"?2:radial?(type==="elephant"?6:4):spec.kind==="fan"?3:spec.kind==="double"?2:1;
 for(const m of specialTargets(spec,specialStart).slice(0,limit)){
  const small=!!species[m.type]?.prey&&["rat","rabbit","frog","pigeon","crow","snake","carp"].includes(m.type);
  let power=spec.power;
  if(type==="shoebill")power*=small?1.72:1;
  if(type==="manul"&&P.specialAmbush)power*=1.45;
  if(type==="tibetanFox"&&small)power*=1.36;
  if(type==="hyena"&&m.hp<(m.maxHp||m.hp)*.55)power*=1.3;
  if(type==="giantTreeFrog"&&species[m.type]?.prey)power*=1.2;
  if(type==="otter"&&waterDepth(P.x,P.y)>.04)power*=1.25;
  if(type==="gorilla"||type==="elephant")power*=.62+.38*(1-Math.min(1,dist(P,m)/(spec.range+P.r)));
  if(type==="lion")power*=.55;
  if(type==="crocodile"&&waterDepth(P.x,P.y)>.04)power*=1.20;
  const more=spec.kind==="double"?1.19:1;
  const stun=spec.kind==="pierce"?.85:spec.kind==="bite"?.66:spec.kind==="slam"?.48:spec.kind==="lunge"?.38:spec.kind==="thorns"?.32:.24;
  const knock=type==="giantTreeFrog"?0:type==="rhino"?80:type==="elephant"?68:spec.kind==="slam"?50:spec.kind==="gust"?72:spec.kind==="roar"?47:spec.kind==="fan"?38:spec.kind==="roll"?45:spec.kind==="pierce"?18:26;
  const sequence=spec.kind==="double"||spec.kind==="backkick";
  emitCombatFX("hit",type,spec.kind,m.x,m.y,P.dir,.65,0,m.r);
  const damage=specialHit(m,power*(sequence?.78:more),stun,knock,spec.name);
  if(damage>0){
   hitCount++;
   if(sequence&&m.hp>0){
    // The second claw/bite/hind-hoof connects the same real target, not a distant extra victim.
    specialHit(m,power*(type==="zebra"?.60:.54),.24,knock*.34,"追撃");
    P.swing=Math.max(P.swing||0,.35);
   }
   if(type==="giantTreeFrog"&&m.hp>0){
    const pull=Math.min(74,Math.max(0,dist(P,m)-P.r-m.r-12));
    if(pull>3){
     const a=Math.atan2(P.y-m.y,P.x-m.x),dest={x:m.x+Math.cos(a)*pull,y:m.y+Math.sin(a)*pull};
     if(routeClear(m,dest,m.r)&&!collides(dest.x,dest.y,m.r,m))move(m,Math.cos(a)*pull,Math.sin(a)*pull);
    }
   }
   if(type==="dog"||type==="wildDog"){m.flee=0;m.stun=Math.max(m.stun||0,.62)}
   if(type==="crocodile"&&!crocodileFollowup&&m.hp>0)crocodileFollowup={target:m,timer:.28,power:spec.power,owner:P.squadIndividualId};
   if(type==="gorilla"&&m.hp>0&&!m.strongBoss)m.stun=Math.max(m.stun||0,.62);
  }
 }
 if(type==="wolf"||type==="lion"||type==="pigeon")for(const m of mobs){
  if(m.hp<=0||m.companion||dist(P,m)>spec.range+P.r||lineBlocked(P,m))continue;
  if(type==="pigeon"){m.stun=Math.max(m.stun||0,.24);m.alert=Math.max(m.alert||0,1);}
  else if(!m.strongBoss){m.flee=Math.max(m.flee||0,type==="lion"?4.1:2.7);m.fleeThreatX=P.x;m.fleeThreatY=P.y;m.search=0;m.alert=0;}
 }
 if(type==="shoebill"){P.beakVisual=Math.max(P.beakVisual||0,.46);P.shoebillSwingTime=.43;}
  if(type==="crocodile")P.jawSnap=Math.max(P.jawSnap||0,.62);
  if(type==="penguin")P.bellySlide=Math.max(P.bellySlide||0,.82);
  if(type==="rhino")P.hornCharge=Math.max(P.hornCharge||0,.65);
  if(type==="gorilla")P.gorillaSlamPose=.72;
  if(type==="elephant")P.elephantStompPose=.76;
  if(type==="lion")P.lionRoarPose=.78;
  if(type==="crocodile")P.deathRollPose=.62;
 if(type==="blackBear"||type==="gorilla"||type==="elephant")shake=Math.max(shake,7);
 P.swing=Math.max(P.swing||0,.26);
 P.noiseBurst=Math.max(P.noiseBurst||0,1.0);P.lastCombatAt=elapsed;
 blood(P.x,P.y,type==="shoebill"?"#b9f2ff":"#e7dcc2",12,type==="elephant"?120:85);
 playEffect(hitCount?"impact":"attack",{volume:hitCount?.28:.17});
 P.specialAmbush=false;
 return hitCount;
}
function instinct(){
 if(mode!=="play"||!P||isControlBlocked()||(P.specialWindup||0)>0)return;
 if(P.type==="pacmanFrog"&&(P.jumpTime>0||P.pounceTime>0||P.fallTime>0))return;
 const spec=SPECIES_SPECIALS[P.type];if(!spec||P.instinctCD>0)return;
 const cost=spec.kind==="slam"||spec.kind==="roar"?25:spec.kind==="pierce"?23:18;
 if(P.sp<cost){notify("持久力不足 / 固有技を出せない");return}
 P.sp-=cost;P.instinctCD=spec.cooldown*(P.instinctBonus?.85:1);
 if(!debugTutorialSession)window.WildTrophies?.record?.("species-special",{type:P.type},notify);
 P.abilityTime=Math.max(P.abilityTime||0,3.4);
 P.specialAmbush=!!P.hidden&&P.revealTimer<=0;
 P.specialKind=spec.kind;P.attackAction=.9;
 emitCombatFX("charge",P.type,spec.kind,P.x,P.y,P.dir,1.12,0,P.r);
 animalVoice(P,"special",1);
 P.specialPending=P.type;P.specialWindup=spec.kind==="pierce"?.28:P.type==="elephant"?.43:P.type==="gorilla"?.41:P.type==="lion"?.28:P.type==="crocodile"?.28:P.type==="macaque"?.25:P.type==="rhino"?.24:spec.kind==="slam"?.34:.16;
 P.specialVisual=.50;
 if(P.type==="pacmanFrog"){
  const target=combatAim(.85,195);
  if(target)P.dir=Math.atan2(target.y-P.y,target.x-P.x);
  P.frogSlamPending=true;P.frogSlamPose=.84;
  P.jumpDuration=.82;P.jumpTime=.82;P.jumpHeight=P.groundZ||0;P.jumpFromHeight=0;P.jumpPower=174;
  P.jumpDir=P.dir;P.jumpRemaining=target?Math.min(119,Math.max(0,dist(P,target)-P.r-target.r-8)):0;
  P.jumpSpeed=P.jumpRemaining/.82;P.vx=0;P.vy=0;P.jumpDive=false;P.specialWindup=0;
 }else if(P.type==="shoebill"){
  P.stillTime=Math.max(P.stillTime||0,1.2);
  P.beakVisual=.50;P.shoebillSwingTime=.45;
 }else if(P.type==="manul"){P.revealTimer=0;}
 else if(P.type==="tibetanFox"){
  const prey=mobs.filter(m=>m.hp>0&&species[m.type]?.prey&&dist(P,m)<410&&!lineBlocked(P,m)).sort((a,b)=>dist(P,a)-dist(P,b))[0];
  if(prey){huntTarget=prey;prey.flee=Math.max(prey.flee||0,1.7);}
 }
 P.noiseBurst=Math.max(P.noiseBurst||0,spec.kind==="roar"?1.8:.75);
 // Keep all animations on the existing character model, without UI changes.
 notify((animals[P.type]?.name||species[P.type]?.name||P.type)+"：" +spec.name+"！");
 playEffect(spec.kind==="roar"?"howl":"attack",{volume:.2});
}

function combatAim(maxTurn=.56,maxRange=105,offset=0,preview=false){
 let best=null,bestScore=Infinity,aim=P.dir;
 for(const m of mobs){
  if(m.hp<=0||m.companion||dist(P,m)>P.r+m.r+maxRange||lineBlocked(P,m))continue;
  const angle=Math.atan2(m.y-P.y,m.x-P.x);
  const diff=Math.atan2(Math.sin(angle-P.dir-offset),Math.cos(angle-P.dir-offset));
  if(Math.abs(diff)>1.28)continue;
  const score=dist(P,m)+(huntTarget===m?-24:0)+Math.abs(diff)*28;
  if(score<bestScore){best=m;bestScore=score;aim=P.dir+clamp(diff,-maxTurn,maxTurn)}
 }
 if(best&&!preview)P.dir=aim;
 return best;
}

function combatEngaged(){
 if(!P)return false;
 if(P.pendingStrike||P.pounceTime>0||elapsed-P.lastCombatAt<3)return true;
 return mobs.some(m=>m.hp>0&&!m.companion&&!lineBlocked(P,m)&&
  (species[m.type].prey?dist(P,m)<P.r+m.r+70:
   dist(P,m)<240&&(m.alert>0||m.windup>0||m.chargeTime>0)));
}
function edibleFood(c){return c&&c.type!=="bones"&&Number(c.amount)>0}
// Old save food has no groundZ and remains on the ground, not the roof.
function foodAtActorLevel(c,actor=P){
 return !!actor&&edibleFood(c)&&Math.abs((Number(c.groundZ)||0)-(actor.groundZ||0))<12;
}
function scavengeWildFood(m,sp,dt,spotted,playerDistance){
 m.scavengePose=Math.max(0,(m.scavengePose||0)-dt);
 m.scavengeCooldown=Math.max(0,(m.scavengeCooldown||0)-dt);
 m.scavengeNeed=Number.isFinite(m.scavengeNeed)?
  clamp(m.scavengeNeed+dt*.009,0,1):.67+noise(Math.floor(m.x),Math.floor(m.y))*.31;
 const freshKill=(m.feedAfterKill||0)>0;
 if(sp.prey||(!freshKill&&m.scavengeNeed<.69)||spotted||m.alert>0||m.flee>0||
    m.stun>0||m.windup>0||m.chargeTime>0||(m.evadeTime||0)>0||playerDistance<110)return null;
 if(!freshKill&&mobs.some(q=>q!==m&&q.hp>0&&species[q.type].prey&&
    Math.abs(q.x-m.x)<175&&Math.abs(q.y-m.y)<175&&dist(m,q)<175))return null;
 let target=null,best=290*290;
 for(const c of carcasses){
  if(!edibleFood(c)||(c.type!=="corpse"&&c.type!=="meat")||
   (c.claimedBy&&c.claimUntil>elapsed&&c.claimedBy!==m.feedClaimToken))continue;
  const dx=c.x-m.x,dy=c.y-m.y,d2=dx*dx+dy*dy;
  if(d2<best&&(d2>Math.pow(m.r+(c.r||9)+18,2)||!lineBlocked(m,c))){best=d2;target=c}
 }
 if(!target)return null;
 const biteRange=m.r+(target.r||9)+18;
 if(best>biteRange*biteRange){
  m.dir=steerPursuit(m,target.x,target.y);
  return {vx:Math.cos(m.dir)*sp.speed*.60,vy:Math.sin(m.dir)*sp.speed*.60};
 }
 if(lineBlocked(m,target))return null; // Never feed through a room wall.
 if(m.scavengeCooldown<=0){
  const bite=Math.min(target.amount,Math.max(5,Math.round(sp.damage*.32)+4));
  target.amount=Math.max(0,target.amount-bite);
  if(target.amount<=0){
   if(target.type==="corpse")toBones(target);
   else carcasses.splice(carcasses.indexOf(target),1);
  }
  m.hp=Math.min(m.maxHp||m.hp,m.hp+Math.min(5,bite*.4));
  m.scavengeNeed=Math.max(0,m.scavengeNeed-.065);
  m.scavengeCooldown=1.8;m.scavengePose=.9;m.navPath=null;m.feedAfterKill=0;
  if(playerDistance<360)label(m.x,m.y-m.r-25,"死骸を食べる","#d9f0b9");
 }
 return {vx:0,vy:0};
}
function forageWildBerries(m,sp,dt,spotted,playerDistance){
 m.foragePose=Math.max(0,(m.foragePose||0)-dt);
 m.forageCooldown=Math.max(0,(m.forageCooldown||0)-dt);
 m.forageNeed=Number.isFinite(m.forageNeed)?
  clamp(m.forageNeed+dt*.013,0,1):clamp(.56+noise(Math.floor(m.x),Math.floor(m.y))*.30,0,1);
 const eraFood=window.WildEraEcology?.state?.(regionAt(m.x,m.y),elapsed/120)?.food??1;
 const foodRadius=clamp(245*eraFood,.72*245,1.3*245);
 if(!WILD_FORAGERS.has(m.type)||m.forageNeed<.70||spotted||m.alert>0||m.flee>0||
    m.stun>0||(m.evadeTime||0)>0||playerDistance<115||
    ((weather==="RAIN"||weather==="THUNDER")&&!insideShelter(m)))return null;
 // Feeding stops near predators; no food is consumed through walls.
 if(WILD_FORAGERS.has(m.type)&&nearbyAwareWildPredator(m,175))return null;
 let target=null,best=foodRadius*foodRadius;
 for(const c of carcasses){
  if(c.type!=="berries"||!edibleFood(c))continue;
  const dx=c.x-m.x,dy=c.y-m.y,d2=dx*dx+dy*dy;
  if(d2<best&&(d2>Math.pow(m.r+(c.r||9)+12,2)||!lineBlocked(m,c))){best=d2;target=c}
 }
 if(!target&&MOUNTAIN&&window.WildMeadowWatch?.near(m)&&window.WildMeadowWatch.near(P)){
  const o=meadowWatchOptions();
  const bloom=window.WildMeadowWatch.choose(m,P,o.beds,{clear:q=>!collides(q.x,q.y,m.r,m)&&!waterBlocksLand(q.x,q.y),route:routeClear});
  if(bloom){target=bloom;best=(bloom.x-m.x)**2+(bloom.y-m.y)**2;}
 }
 // Browsing is renewable: herbivores and boars also eat actual grass/shrubs.
 if(!target)for(const p of plants){
  if(p.type===1||(p.type===2&&!visibleShrubCover())||waterBlocksLand(p.x,p.y))continue;
  const dx=p.x-m.x,dy=p.y-m.y,d2=dx*dx+dy*dy;
  if(d2<best&&(d2>Math.pow(m.r+(p.r||9)+12,2)||!lineBlocked(m,p))){best=d2;target=p;}
 }
 // Mountain forage is actual visible ground vegetation, not a hidden urban
 // plant array. The animal must be able to reach it without crossing a cliff.
 if(!target&&mountainHabitat(m.x,m.y))for(const p of MOUNTAIN.forageSites||[]){
  const dx=p.x-m.x,dy=p.y-m.y,d2=dx*dx+dy*dy;
  if(d2<best&&!collides(p.x,p.y,m.r)&&routeClear(m,p,m.r)){
   best=d2;target=p;
  }
 }
 if(!target)return null;
 const grazing=!Object.prototype.hasOwnProperty.call(target,"amount");
 const biteRange=m.r+(target.r||9)+12;
 if(best>biteRange*biteRange){
  m.dir=steerPursuit(m,target.x,target.y);
  return {vx:Math.cos(m.dir)*sp.speed*.48,vy:Math.sin(m.dir)*sp.speed*.48};
 }
 if(lineBlocked(m,target))return null;
 if(m.forageCooldown<=0){
  if(!grazing){
   const bite=Math.min(target.amount,5);
   target.amount=Math.max(0,target.amount-bite);
   if(target.amount<=0)carcasses.splice(carcasses.indexOf(target),1);
  }
  m.forageNeed=Math.max(0,m.forageNeed-(grazing?.32:.21)*clamp(eraFood,.62,1.35));
  m.forageCooldown=1.9;m.foragePose=1.05;m.navPath=null;
  if(target.meadowBloom)window.WildMeadowWatch.feeding(P,elapsed,target,m,meadowWatchOptions());
  if(playerDistance<320)label(m.x,m.y-m.r-24,"食事","#d9f0b9");
 }
 return {vx:0,vy:0};
}
// NPCs approach the existing river/canal shoreline on foot and drink when safe.
function drinkWildWater(m,sp,dt,spotted,playerDistance){
 m.drinkPose=Math.max(0,(m.drinkPose||0)-dt);
 m.drinkCooldown=Math.max(0,(m.drinkCooldown||0)-dt);
 m.thirstNeed=Number.isFinite(m.thirstNeed)?clamp(m.thirstNeed+dt*.009,0,1):clamp(.30+noise(Math.floor(m.x),Math.floor(m.y))*.42,0,1);
 if(m.thirstNeed<.72||m.drinkCooldown>0||spotted||m.alert>0||m.flee>0||
    m.stun>0||m.windup>0||m.chargeTime>0||(m.evadeTime||0)>0||
    playerDistance<105||((weather==="RAIN"||weather==="THUNDER")&&!insideShelter(m)))return null;
 if((sp.prey||m.type==="boar")&&nearbyAwareWildPredator(m,170))return null;
 // Approach the real dry river/canal bank, not an exploration marker.
 let goal=null,best=310*310;
 const banks=[];
 if(m.y>=0&&m.y<2600&&m.x>=6300){
  for(const offset of [0,110,-110,220,-220]){
   const y=clamp(m.y+offset,32,2568),axis=riverAxis(y);
   const side=m.x<axis?-1:1,edge=axis+side*133;
   const x=edge+side*(m.r+10);
   if(!waterBlocksLand(edge-side*3,y))continue; // Bridges are not water.
   banks.push({x,y});
  }
 }
 if(m.x>=5600&&m.x<8400&&m.y>=2600){
  for(const offset of [0,110,-110,220,-220]){
   const x=clamp(m.x+offset,5632,8368),axis=canalAxis(x);
   const side=m.y<axis?-1:1,edge=axis+side*100;
   const y=edge+side*(m.r+10);
   if(!waterBlocksLand(x,edge-side*3))continue;
   banks.push({x,y});
  }
 }
 for(const bank of banks){
  const d2=(bank.x-m.x)**2+(bank.y-m.y)**2;
  if(d2>=best||collides(bank.x,bank.y,m.r+4))continue;
  goal=bank;best=d2;
 }
 if(!goal)return null;
 if(best>12*12){
  m.dir=steerPursuit(m,goal.x,goal.y);
  if(!clearStep(m,m.dir,Math.min(35,Math.sqrt(best))))return null;
  return {vx:Math.cos(m.dir)*sp.speed*.42,vy:Math.sin(m.dir)*sp.speed*.42};
 }
 if(lineBlocked(m,goal))return null;
 m.thirstNeed=Math.max(0,m.thirstNeed-.65);
 m.drinkCooldown=7;m.drinkPose=1.1;m.navPath=null;
 if(playerDistance<320)label(m.x,m.y-m.r-24,"水を飲む","#b5e8f1");
 return {vx:0,vy:0};
}
function animalRemains(m){const n=species[m.type].food;return {x:m.x,y:m.y,r:Math.max(9,m.r*.78),type:"corpse",animalType:m.type,boneTier:boneTierFor(m),amount:n,initialAmount:n,ttl:150,phase:rnd(0,6)};}

function claimPredatorKill(killer,prey){
 const corpse=animalRemains(prey);
 const token="kill-"+Math.floor(elapsed*1000).toString(36)+"-"+Math.random().toString(36).slice(2,12);
 corpse.claimedBy=token;corpse.claimUntil=elapsed+24;
 killer.feedClaimToken=token;killer.feedClaimUntil=corpse.claimUntil;
 killer.feedBitesRemaining=Math.min(6,Math.max(2,Math.ceil(corpse.amount/Math.max(8,(species[killer.type]?.damage||12)*.45+4))));
 killer.feedAfterKill=8;killer.scavengeCooldown=0;
 killer.scavengeNeed=Math.max(.95,Number(killer.scavengeNeed)||0);
 killer.wildTargetX=null;killer.wildTargetY=null;killer.wildTargetAt=-1;
 carcasses.push(corpse);return corpse;
}
function eatClaimedKill(m,sp,dt,playerDistance){
 if(!m.feedClaimToken)return false;
 const c=carcasses.find(f=>f.type==="corpse"&&f.amount>0&&f.ttl>0&&f.claimedBy===m.feedClaimToken&&f.claimUntil>elapsed);
 if(!c){
  m.feedClaimToken=null;m.feedClaimUntil=0;m.feedBitesRemaining=0;m.feedAfterKill=0;
  if(m.type==="giantEagle"&&m.airPhase==="feeding"){m.airPhase="climb";m.airTimer=.9;}
  return false;
 }
 if(m.stun>0||m.flee>0||m.windup>0||m.chargeTime>0||(playerDistance<135&&((m.alert||0)>0||(m.search||0)>0)))return false;
 const range=(m.r||20)+(c.r||9)+18,distance=Math.hypot(c.x-m.x,c.y-m.y);
 if(distance>450)return false;
 const ox=m.x,oy=m.y;
 if(m.type==="giantEagle"){m.airHeight=Math.max(10,(Number(m.airHeight)||125)-dt*150);m.airPhase="feeding";m.airTimer=1.1;}
 if(distance>range){
  m.dir=steerPursuit(m,c.x,c.y);
  const stride=Math.min(distance-range*.65,(sp.speed||135)*.72*dt);
  if(isAquaticStrong(m))aquaticMove(m,Math.cos(m.dir)*stride,Math.sin(m.dir)*stride);
  else if(clearStep(m,m.dir,Math.min(35,stride))&&!lineBlocked(m,c))
   move(m,Math.cos(m.dir)*stride,Math.sin(m.dir)*stride);
  m.vx=(m.x-ox)/Math.max(.001,dt);m.vy=(m.y-oy)/Math.max(.001,dt);
  m.step=(m.step||0)+Math.hypot(m.x-ox,m.y-oy)*.05;return true;
 }
 m.vx=0;m.vy=0;m.dir=Math.atan2(c.y-m.y,c.x-m.x);
 if(m.type==="giantEagle"&&m.airHeight>14)return true;
 if(lineBlocked(m,c))return false;
 m.scavengeCooldown=Math.max(0,(m.scavengeCooldown||0)-dt);
 m.scavengePose=Math.max(.6,(m.scavengePose||0)-dt);m.wander=Math.max(m.wander||0,.35);
 if(m.scavengeCooldown<=0){
  const bite=Math.min(c.amount,Math.max(7,Math.round((sp.damage||12)*.44)+4));
  c.amount-=bite;m.hp=Math.min(m.maxHp||m.hp,m.hp+Math.min(9,bite*.60));
  m.feedBitesRemaining=Math.max(0,(m.feedBitesRemaining||1)-1);
  m.scavengeCooldown=1.05;m.scavengePose=1.1;m.scavengeNeed=Math.max(0,(m.scavengeNeed||1)-.15);
  m.swing=Math.max(m.swing||0,.19);
  if(playerDistance<420)label(m.x,m.y-m.r-26,"獲物を食べる","#d9f0b9");
  if(c.amount<=0||m.feedBitesRemaining===0){
   c.claimUntil=elapsed;c.claimedBy=null;
   if(c.amount<=0)toBones(c);
   m.feedClaimToken=null;m.feedClaimUntil=0;m.feedAfterKill=0;
   if(m.type==="giantEagle"){m.airPhase="climb";m.airTimer=.9;}
  }
 }
 return true;
}
// Own-kill reservation prevents scavenger theft, but remaining meat is public
// once the feeding session ends or its 24-second lease expires.
const BONE_LIFETIME=45; // Seconds of actual unpaused game time.
const BONE_XP_RATE=Object.freeze({small:.05,normal:.05,large:.10,dinosaur:.15,boss:.25});
const BONE_SIZE=Object.freeze({small:.7,normal:1,large:1.5,dinosaur:2,boss:3});
function boneTierFor(m){
 const type=String(m.animalType||m.type||"");
 if(m.strongBoss||m.worldEndBoss||type==="worldEnd"||/^(giant(?!TreeFrog)|alpha$|oldBear$|blackPanther$|oneEyedWolf$|whiteTiger$)/i.test(type))return "boss";
 if(m.dinosaur||species[type]?.dinosaur||/dinosaur|tyrann|tricerat|raptor|brachio|stego|spino|ankyl|allosaur|恐竜/i.test(type))return "dinosaur";
 if(["elephant","hippo","rhino","giraffe","zebra","gorilla","lion","tiger","blackBear","bear","crocodile","moose","bison"].includes(type)||Number(m.r)>=35)return "large";
 return ["rat","rabbit","frog","pigeon","crow","hedgehog","snake"].includes(type)?"small":"normal";
}
function bonePileTier(c){return Object.prototype.hasOwnProperty.call(BONE_XP_RATE,c.boneTier)?c.boneTier:boneTierFor(c);}
function toBones(c){c.type="bones";c.amount=0;c.ttl=BONE_LIFETIME;c.boneTier=bonePileTier(c);c.boneSize=BONE_SIZE[c.boneTier];}
function boneGrowthAvailable(c){
 return !!c&&c.type==="bones"&&c.ttl>0&&(c.boneCount??3)>0&&!!c.animalType&&!!species[c.animalType]&&!c.boneXpClaimed;
}
function nearestGrowthBone(){
 if(!P||P.hp<=0||P.flying||P.jumpTime>0||P.pounceTime>0||P.groundZ>12)return null;
 let best=null,reach=P.r+34;
 for(const c of carcasses){
  if(!boneGrowthAvailable(c))continue;
  const gap=dist(P,c);
  if(gap<=reach&&!lineBlocked(P,c)){best=c;reach=gap;}
 }
 return best;
}
function claimBoneCollectionXp(c){
 if(!P||!boneGrowthAvailable(c))return 0;
 const amount=Math.max(1,Math.round(P.nextXp*BONE_XP_RATE[bonePileTier(c)]));
 c.boneXpClaimed=true;
 if(!awardCombatXp(amount)){c.boneXpClaimed=false;return 0;}
 c.boneCount=(c.boneCount??3)-1;
 if(c.boneCount<=0){const i=carcasses.indexOf(c);if(i>=0)carcasses.splice(i,1);}
 label(c.x,c.y-50,"BONE +"+amount+" DNA","#ffd28a");
 playEffect("collect",{volume:.18});
 checkCombatLevelUp();saveAuto();return amount;
}
function normalizeRemains(c){
 if(!c||typeof c!=="object")return;
 c.claimedBy=typeof c.claimedBy==="string"&&c.claimedBy.length<80?c.claimedBy:null;
 c.claimUntil=Number.isFinite(c.claimUntil)?Math.max(0,c.claimUntil):0;
 if(c.type==="bones"){c.ttl=clamp(Number.isFinite(c.ttl)?c.ttl:BONE_LIFETIME,0,BONE_LIFETIME);c.boneTier=bonePileTier(c);c.boneSize=BONE_SIZE[c.boneTier];c.boneXpClaimed=c.boneXpClaimed===true;}
 if(c.type==="corpse"&&(!Number.isFinite(c.initialAmount)||c.initialAmount<=0))
  c.initialAmount=Math.max(1,Number(c.amount)||1);
}
function normalizeCarry(c){
 if(!c||typeof c!=="object"||!Number.isFinite(Number(c.amount))||Number(c.amount)<=0)return null;
 return {type:c.type==="berries"?"berries":"meat",animalType:typeof c.animalType==="string"?c.animalType:null,amount:clamp(Number(c.amount),0,500)};
}
// P2 specialist food-web: a wild hunter visibly defends its own fresh kill.
// The player may still steal the meat, but the predator notices and pursues
// the thief through the existing alert/search AI. Owned/retired identities
// are never enlisted as hostile defenders.
const SPECIALIST_HUNTERS=new Set(["manul","tibetanFox","shoebill","penguin"]);
const SPECIALIST_POSE_FIELDS=["attackAction","flipperStrike","beakVisual","shoebillSwingTime","pounceTime"];
function tickSpecialistCombatPose(m,dt){
 if(!SPECIALIST_HUNTERS.has(m.type)||!(dt>0))return;
 for(const key of SPECIALIST_POSE_FIELDS)
  if(Number.isFinite(m[key])&&m[key]>0)m[key]=Math.max(0,m[key]-dt);
 if((m.attackAction||0)===0)m.attackActionStep=0;
}
const SPECIALIST_CONTEST_FIELDS=["alert","search","lastX","lastY","feedAfterKill","feedClaimToken","feedClaimUntil","feedBitesRemaining","scavengePose","scavengeCooldown","dir","attackAction","swing"];
// Commit predator reaction together with carried food, and roll back failed saves.
function finishSpecialistContests(staged,accepted){
 for(const entry of staged){
  if(accepted){notify(entry.message);continue;}
  for(const key of SPECIALIST_CONTEST_FIELDS)entry.owner[key]=entry.previous[key];
  entry.food.claimedBy=entry.claimedBy;entry.food.claimUntil=entry.claimUntil;
 }
}
function contestSpecialistKill(food,staged=null){
 if(!P||!food||!food.claimedBy||!(food.claimUntil>elapsed))return false;
 const owner=mobs.find(m=>m.hp>0&&!m.companion&&!m.squadIndividualId&&
   !m.bossIndividualId&&!m.releasedIndividualId&&SPECIALIST_HUNTERS.has(m.type)&&
   m.feedClaimToken===food.claimedBy&&dist(m,food)<300);
 if(!owner)return false;
 // A hunter can only defend meat it can physically see; hiding behind
 // buildings or escaping beyond the scent radius prevents retaliation.
 if(dist(owner,P)>235||lineBlocked(owner,P)||P.hidden||isPlayerConcealed())return false;
 if(Array.isArray(staged))staged.push({owner,food,
  previous:Object.fromEntries(SPECIALIST_CONTEST_FIELDS.map(key=>[key,owner[key]])),
  claimedBy:food.claimedBy,claimUntil:food.claimUntil,
  message:"野生の"+(species[owner.type]?.name||owner.type)+"が獲物を奪われて追いかけてきた！"});
 owner.alert=Math.max(Number(owner.alert)||0,5.5);
 owner.search=Math.max(Number(owner.search)||0,5.5);
 owner.lastX=P.x;owner.lastY=P.y;
 owner.feedAfterKill=0;owner.feedClaimToken=null;owner.feedClaimUntil=0;
 owner.feedBitesRemaining=0;
 owner.scavengePose=0;owner.scavengeCooldown=1.4;
 owner.dir=Math.atan2(P.y-owner.y,P.x-owner.x);
 owner.attackAction=Math.max(Number(owner.attackAction)||0,.35);
 owner.swing=Math.max(Number(owner.swing)||0,.18);
 // A contested carcass becomes public; never duplicate or destroy its meat.
 food.claimedBy=null;food.claimUntil=elapsed;
 if(!Array.isArray(staged))notify("野生の"+(species[owner.type]?.name||owner.type)+"が獲物を奪われて追いかけてきた！");
 return true;
}
function nearbyFood(){
 return carcasses.some(f=>foodAtActorLevel(f)&&dist(P,f)<65&&!lineBlocked(P,f));
}
function putDownFood(){
 if(!P?.carry||mode!=="play")return;
 if(P.jumpTime>0||P.pounceTime>0||P.fallTime>0||(P.jumpHeight||0)>20||(P.groundZ||0)>0){notify("着地してから置く");return false;}
 const c=P.carry;
 carcasses.push({x:P.x,y:P.y,r:11,amount:c.amount,type:c.type==="berries"?"berries":"meat",animalType:c.animalType||null,ttl:150,phase:P.dir||0});
 P.carry=null;notify("食料を置いた / ○短押しで食べる・長押しで拾う");syncHUD();return true;
}
// Right side only: dynamically scavenged, unidentified equipment. The vault
// commits the result BEFORE world scrap removal, so failed autosaves cannot
// duplicate a drop on reload or erase a weapon already collected.
function equippedWeapon(){return window.WildArsenal?.equippedFor?.(P)||null}
function weaponHitDamage(enemy,amount,normalContact=false){
 const equippedDamage=window.WildArsenal?.damage?.(P,enemy,amount)??amount;
 const counter=normalContact&&enemy?.type==="oldBear"&&!P.flying&&!P.jumpDive&&bearCounter(enemy,bearStyle());
 if(counter&&equippedDamage>0){
  counter.hits--;
  window.WildDodgeCounter?.strike(P,enemy,elapsed);
  label(enemy.x,enemy.y-enemy.r-33,counter.style==="reach"?starterText("長柄の反撃","Reach counter"):starterText("速手の反撃","Quick counter"),"#baf4d5");
  const boosted=Math.round(equippedDamage*(counter.style==="reach"?1.48:1.16));
  // This is the first-gear duel: one clean opening is worth roughly the
  // same at long or short range. Only the confirmed counters get this floor;
  // ordinary hits, higher-level fights and all other bosses keep their damage.
  const firstDuel=P.level<6&&enemy.strongBoss&&Number.isFinite(enemy.maxHp)&&enemy.maxHp>0;
  const opening=counter.style==="reach"?.14:.07;
  if(!firstDuel&&P.level>=6)recoverLightBossCounter(enemy,normalContact);
  return firstDuel?Math.max(boosted,Math.round(enemy.maxHp*opening)):boosted;
 }
 if(enemy?.salvageCacheId&&enemy.salvageOpeningUntil>elapsed&&equippedDamage>0){
  enemy.salvageOpeningUntil=0;
  window.WildDodgeCounter?.strike(P,enemy,elapsed);
  label(enemy.x,enemy.y-(enemy.r||18)-36,"見切り反撃 ＋30％","#a1f4db");
  return Math.round(equippedDamage*1.30);
 }
 if(equippedDamage>0&&window.WildDodgeCounter?.strike(P,enemy,elapsed)){
  if(normalContact&&P.level>=6)recoverLightBossCounter(enemy,true);
  playEffect("impact",{volume:.12,rate:1.22});return Math.round(equippedDamage*1.25);
 }
 return enemy?.worldEndBoss&&enemy.worldEndOpening>0?Math.round(equippedDamage*1.35):equippedDamage;
}
// An early weapon can still be worth keeping for a midgame duel: after
// a real dodge counter, lighter gear recovers sooner; heavier grades preserve
// their existing raw damage advantage. No extra effect on the first duel.
function midgameGearLight(item){
 const rank=item?.rarity;
 return rank==="worn"||rank==="improved";
}
function recoverLightBossCounter(enemy,normalContact){
 if(!P||!normalContact||P.level<6||P.flying||P.jumpTime>0||P.jumpDive||
  !enemy?.strongBoss||!["oldBear","giantBoar"].includes(enemy.type)||
  enemy.hp<=0||enemy.worldEndBoss||enemy.companion||enemy.releasedIndividualId||
  enemy.apexHunter||enemy.salvageCacheId||!(P.atk>.09)||!midgameGearLight(equippedWeapon()))return false;
 const before=P.atk;
 P.atk=Math.max(.055,before-Math.min(.19,before*.37));
 if(before-P.atk<.015){P.atk=before;return false;}
 label(P.x,P.y-P.r-38,starterText("軽装の反撃｜次の攻撃が早い","Light counter · Recover faster"),"#aee6db");
 return true;
}
// First expedition uses an ordinary junk model and the existing den vault.
const FIRST_GEAR={
 cat:{name:"廃屋の奥",en:"Inside the abandoned shelter"},
 dog:{x:2210,y:1180,name:"路地のにおい跡",en:"Scent trail in the alley"},
 boar:{x:1360,y:1160,name:"交差点の木箱",en:"Crate at the crossing"}
};
const starterId=type=>"first-gear-v1:"+type;
function starterAvailable(type){
 if(!Object.hasOwn(FIRST_GEAR,type)||!window.WildArsenal)return false;
 const state=window.WildArsenal.read();
 return !!state.ok&&!state.vault.items.some(q=>q.owner===type)&&!state.vault.lostIds?.includes(starterId(type));
}
function firstGearDrop(){
 if(!P||P.hp<=0||debugTutorialSession||P.x>3900||P.starterCargo===true||!starterAvailable(P.type))return null;
 const config=FIRST_GEAR[P.type];
 if(P.type==="cat"){
  const room=buildings.find(b=>b.interior&&b.x===1640&&b.y===1410);
  if(!room)return null;
  return {starter:true,...shelterInteriorPoint(room),entry:shelterEntrance(room),r:12,seed:11,guardState:"cleared",...config};
 }
 return {starter:true,closedCrate:P.type==="boar"&&P.starterCrateBroken!==true,...config,r:12,seed:11,guardState:"cleared"};
}
function starterGrounded(){return P&&!P.flying&&!(P.groundZ>0||P.jumpTime>0||P.pounceTime>0||P.fallTime>0);}
function starterText(ja,en){return window.WildI18n?.locale==="en"?en:ja;}
function starterDepositReady(){return starterGrounded()&&P.starterCargo===true&&atDen();}
function starterKeyboardReady(){
 if(!starterGrounded()||waterBlocksLand(P.x,P.y))return false;
 if(starterDepositReady())return true;
 const kit=firstGearDrop();
 return !!kit&&!kit.closedCrate&&dist(P,kit)<=62&&!lineBlocked(P,kit);
}
function starterFoodFirst(){return starterDepositReady()&&!!P.carry&&denStash<denCapacity();}
function inspectFirstGear(longPress){
 if(!starterGrounded())return false;
 if(starterDepositReady()&&!longPress){
  // Verify the existing snapshot before changing the independently persisted vault.
  if(saveAuto()!==true){notify(starterText("保存できないため、荷物は預けていません","Couldn't save; kit not stored."));return true;}
  const result=window.WildArsenal?.depositStarter?.(P.type);
  if(!result?.ok){notify(starterText("武器保管庫に預けられません。荷物は手元にあります","Could not store the kit. You are still carrying it."));return true;}
  P.starterCargo=false;saveAuto();
  if(result.item)notify(starterText(result.item.name+"を保管。巣の武器保管庫で装備できます。","Weapon stored. Equip it in the den's weapon vault."),5);
  openDenInventory();return true;
 }
 if(longPress)return false;
 const kit=firstGearDrop();
 if(!kit||dist(P,kit)>62||lineBlocked(P,kit))return false;
 if(P.type==="boar"&&P.starterCrateBroken!==true){
  notify(starterText("木箱の方を向いて△／Jで壊す","Face the crate and attack (△ / J)."));return true;
 }
 P.starterCargo=true;
 if(saveAuto()!==true){P.starterCargo=false;notify(starterText("保存できないため、荷物はそのままです","Couldn't save; kit left in place."));return true;}
 if(P.type==="dog"){
  // Searching by scent avoided a noisy break; this pickup never alerts wildlife.
  playEffect("collect",{volume:.14});
 }
 notify(starterText("装備の材料を回収。巣へ戻って○／Eで預けよう。","Kit recovered. Return to a den and store it with ○ / E."),4);
 syncHUD();return true;
}
function breakFirstGearCrate(){
 if(P.type!=="boar"||P.starterCrateBroken===true||!starterGrounded())return false;
 const kit=firstGearDrop();
 if(!kit||dist(P,kit)>P.r+58||lineBlocked(P,kit)||Math.cos(Math.atan2(kit.y-P.y,kit.x-P.x)-P.dir)<.55)return false;
 P.starterCrateBroken=true;P.noiseBurst=Math.max(P.noiseBurst||0,1);
 for(const m of mobs){
  if(m.hp<=0||m.companion||m.releasedIndividualId||m.strongBoss||species[m.type]?.prey||dist(m,kit)>260)continue;
  m.alert=Math.max(m.alert||0,3);m.search=Math.max(m.search||0,3);m.lastX=kit.x;m.lastY=kit.y;
 }
 label(kit.x,kit.y-28,starterText("木箱を破壊","Crate smashed"),"#efd39a");
 return true;
}
// Center the animal in the physical shelter door, not merely the line of
// sight. A den is usable before reaching its center, but not through a wall.
function starterShelterGoal(actor,room,target){
 const clearance=Math.max(24,actor.r*.8+8), door=shelterEntrance(room);
 const inside=actor.x>room.x+15&&actor.x<room.x+room.w-15&&actor.y>room.y+22&&actor.y<room.y+room.h;
 if(inside)return target;
 if(actor.y>=room.y-20&&actor.y<=room.y+22&&Math.abs(actor.x-door.x)<=18)
  return {x:door.x,y:room.y+32};
 const side=actor.x<door.x?room.x-clearance:room.x+room.w+clearance;
 if(actor.y>room.y+room.h&&actor.x>room.x-clearance&&actor.x<room.x+room.w+clearance)
  return {x:side,y:room.y+room.h+clearance};
 if(actor.y>door.y+20&&(actor.x<room.x||actor.x>room.x+room.w))
  return {x:side,y:door.y};
 if(Math.abs(actor.x-door.x)>18)return door;
 return {x:door.x,y:room.y+32};
}
function firstGearGoal(){
 if(!P||P.hp<=0||!Object.hasOwn(FIRST_GEAR,P.type))return null;
 if(P.starterCargo===true){
  const den=closestDen(P,true);
  const room=buildings.find(b=>b.interior&&den.x>b.x&&den.x<b.x+b.w&&den.y>b.y&&den.y<b.y+b.h);
  const point=room?starterShelterGoal(P,room,den):den;
  return {...point,starter:true,label:P.carry&&denStash<denCapacity()?starterText("巣に帰還｜食料、次に装備を預ける","Return · Store food, then kit"):starterText("巣に帰還｜○／Eで装備を預ける","Return to den · Store kit (○ / E)")};
 }
 // After returning, keep the next real action legible until the player
 // equips. Never prompt an heir to take a weapon already bound to another.
 if(starterGrounded()&&atDen()&&!equippedWeapon()){
  const vault=window.WildArsenal?.read?.();
  const id=starterId(P.type);
  if(vault?.ok&&vault.vault.items.some(q=>q.id===id&&q.owner===P.type)&&
     !Object.values(vault.vault.equipped).includes(id)){
   return {...denAtActor(),starter:true,label:starterText("初装備｜武器保管庫で装備","First weapon · Equip at vault")};
  }
 }
 if(P.x<850||P.x>2900||P.y<530||P.y>2050)return null;
 const kit=firstGearDrop();if(!kit)return null;
 const scent=P.type==="dog"&&P.x<2010&&P.y>980&&P.y<1350?{x:2050,y:1170}:null;
 const room=kit.entry&&buildings.find(b=>b.interior&&b.x===1640&&b.y===1410);
 const point=scent||(room?starterShelterGoal(P,room,kit):kit);
 const label=P.type==="cat"?starterText("猫の初装備｜廃屋の入口から奥へ","Cat's first weapon · Enter the shelter"):
  P.type==="dog"?starterText("犬の初装備｜においをたどって路地へ","Dog's first weapon · Follow the scent"):
  P.starterCrateBroken===true?starterText("猪の初装備｜○／Eで回収","Boar's first weapon · Pick up (○ / E)"):
  starterText("猪の初装備｜交差点の木箱を△／Jで壊す","Boar's first weapon · Smash crate (△ / J)");
 return {...point,label,starter:true};
}
function renderableWeaponScraps(){
 const kit=firstGearDrop();return kit?[kit,...weaponScraps]:weaponScraps;
}
function nearestWeaponScrap(range=95){
 if(!P||P.hp<=0||P.x<8340||!window.WildArsenal)return null;
 const candidates=weaponScraps.filter(q=>q.x>=8400&&Math.hypot(q.x-P.x,q.y-P.y)<=range&&
  !lineBlocked(P,q)&&Math.abs((MOUNTAIN?.height?.(q.x,q.y)||0)-(MOUNTAIN?.height?.(P.x,P.y)||0))<78)
  .sort((a,b)=>dist(P,a)-dist(P,b));
 // Nearby caches can overlap their action ranges. Don't spend a fleeting
 // opening on an unrelated locked cache that happens to be a little closer.
 return candidates.find(q=>scrapOpening(q,scrapLivingGuardian(q)))||candidates[0]||null;
}
function spawnWeaponScrap(nearPlayer=false,preferredStop=-1){
 const armory=window.WildArsenal,stops=window.WildEastExpedition?.stops;
 if(!armory||!Array.isArray(stops)||stops.length!==8||weaponScraps.length>=18)return false;
 const vault=armory.read();
 if(!vault.ok||vault.vault.items.length>=armory.MAX)return false;
 // The first eastern gate is at x=8360, just WEST of the x=8400
 // equipment boundary. Excluding that stop silently made 8/8 impossible.
 // The gate's cache must be placed on its eastern side, never in the city.
 const selected=Number.isInteger(preferredStop)&&preferredStop>=0?stops[preferredStop]:null;
 if(preferredStop>=0&&!selected)return false;
 const countNear=site=>weaponScraps.filter(q=>Math.hypot(q.x-site.x,q.y-site.y)<300).length;
 const sparse=[...stops].sort((a,b)=>countNear(a)-countNear(b)||a.index-b.index);
 const anchors=selected?[selected]:
  nearPlayer&&P?.x>=8400?[P,...sparse]:sparse;
 const candidates=[];
 // Randomized positions followed by an evenly distributed deterministic
 // fallback ring: no station is excluded by an unlucky random sequence.
 // The exact same collision, water and vault checks apply to both.
 for(let n=0;n<Math.max(112,anchors.length*16);n++){
  const base=anchors[Math.floor(n/16)%anchors.length];
  if(!base)continue;
  const ring=n%16,angle=rnd(0,TWO);
  const distance=55+ring%4*52+rnd(0,18);
  candidates.push([base,Math.round(base.x+Math.cos(angle)*distance),Math.round(base.y+Math.sin(angle)*distance)]);
 }
 for(const base of anchors){
  if(!base)continue;
  for(let n=0;n<64;n++){
   const ring=55+Math.floor(n/16)*49,angle=(n%16)*TWO/16+((base.index||0)*.19);
   candidates.push([base,Math.round(base.x+Math.cos(angle)*ring),Math.round(base.y+Math.sin(angle)*ring)]);
  }
 }
 for(const [base,x,y] of candidates){
  if(x<8400||x>WORLD.w-45||y<50||y>WORLD.h-50||
   (selected&&Math.hypot(x-selected.x,y-selected.y)>260)||
   collides(x,y,25)||waterDepth(x,y)>.005||
   weaponScraps.some(q=>Math.hypot(q.x-x,q.y-y)<155)||
   carcasses.some(q=>Math.hypot(q.x-x,q.y-y)<32))continue;
  const lineage=String(scoreRunId||"world").replace(/[^a-zA-Z0-9._:-]/g,"").slice(0,90);
  let id;
  do{id="scrap:"+lineage+":"+(++weaponScrapSerial)}
   while(weaponScraps.some(q=>q.id===id)||armory.alreadyClaimed(id));
  weaponScraps.push({id,x,y,seed:Math.floor(Math.random()*4294967296),
   foundAt:Math.floor(elapsed/120),pulse:Math.random()*TWO,
   guardianAwake:false,guardState:"pending"});
  return true;
 }
 return false;
}
// A contested cache generates actual hostile encounters on APPROACH, not
// only after claiming the prize. Existing ecological restrictions and caps apply.
// Eastern siege: a real pack of physical wildlife defends higher-risk caches.
// One guardian at the eastern gate, two near the ravine/headwater and up to
// three in the snow/cave, capped for newly started low-level survivors.
function salvageWaveSize(drop){
 const x=Number(drop?.x)||0,level=Math.max(1,Number(P?.level)||1);
 // Solo encounter for YEAR0/1, even at snow and cave.
 if(elapsed<240&&!window.WildDebugSandbox?.active)return 1;

 return x>=12800?(level>=8?3:2):x>=11500?2:1;
}
function salvageRemaining(drop){
 const total=Math.max(0,Math.min(3,Number(drop.siegeTotal)||0));
 const beaten=Math.max(0,Math.min(total,Number(drop.siegeDefeated)||0));
 return total?Math.max(1,total-beaten):salvageWaveSize(drop);
}
function markSalvageGuardian(drop,guard){
 guard.salvageCacheId=drop.id;
 guard.alert=Math.max(Number(guard.alert)||0,7);
 guard.search=Math.max(Number(guard.search)||0,7);
 guard.lastX=P.x;guard.lastY=P.y;guard.wander=0;
}
function wakeWeaponScrapGuardian(drop){
 const armory=window.WildArsenal;
 if(!drop||drop.guardianAwake||drop.guardState==="cleared"||!P||P.hp<=0||mode!=="play"||
  P.type==="carp"||P.x<8400||
  Math.hypot(P.x-drop.x,P.y-drop.y)>430||
  (Number(drop.guardRetryAt)||0)>elapsed)return false;
 if(elapsed<18&&!window.WildDebugSandbox?.active)return false;
 if(elapsed<240&&!window.WildDebugSandbox?.active&&mobs.some(m=>m.hp>0&&
  m.salvageCacheId&&Math.hypot(m.x-P.x,m.y-P.y)<880))return false;
 const wanted=salvageRemaining(drop);
 const predators=mobs.filter(m=>m&&m.hp>0&&!m.companion&&!m.strongBoss&&
  !species[m.type]?.prey&&!m.releasedIndividualId&&!m.salvageCacheId&&
  Math.hypot(m.x-drop.x,m.y-drop.y)<480);
 if(predators.length){
  const wave=predators.sort((a,b)=>dist(a,drop)-dist(b,drop))
   .slice(0,wanted);
  for(const m of wave)markSalvageGuardian(drop,m);
  if(!drop.siegeTotal){drop.siegeTotal=wave.length;drop.siegeDefeated=0;}
  drop.guardianAwake=true;drop.guardState="engaged";
  notify(drop.siegeTotal===1?"番人の攻撃をかわし、ガラクタのそばで○": "東部の番人"+wave.length+"体がこちらに気づいた。全員倒すまで回収不可",3);
  saveAuto();return true;
 }
 if(atDen()||mobs.filter(m=>m.hp>0&&Math.hypot(m.x-P.x,m.y-P.y)<650).length>=5){
  drop.guardRetryAt=elapsed+10;return false;
 }
 const zone=Number(drop.x)||0;
 const hostileTypes=zone<10100?["dog","fox","boar","wolf","wildDog"]:
  zone<11500?["wolf","boar","fox","tibetanFox","blackBear"]:
  zone<12800?["wolf","hyena","blackBear","wildDog","boar"]:
  ["wolf","hyena","lion","blackBear","tibetanFox"];
 const pack=[];
 for(let k=0;k<Math.max(12,wanted*13);k++){
  const angle=(k*.61803398875+(Number(drop.seed)||0)/4294967296)*TWO;
  const radius=270+k%3*42;
  const spot={x:Math.round(drop.x+Math.cos(angle)*radius),y:Math.round(drop.y+Math.sin(angle)*radius)};
  if(spot.x<8400||spot.x>WORLD.w-50||spot.y<50||spot.y>WORLD.h-50||
   collides(spot.x,spot.y,40)||waterDepth(spot.x,spot.y)>.04||
   Math.hypot(spot.x-P.x,spot.y-P.y)<230)continue;
  const biome=regionAt(spot.x,spot.y);
  const allowed=hostileTypes.filter(id=>species[id]&&!species[id].prey&&
   (!window.WildFauna?.weight||window.WildFauna.weight(id,biome,day,weather)>0));
  if(!allowed.length)continue;
  const type=allowed[(k+Math.abs(Number(drop.seed)||0))%allowed.length];
  const before=mobs.length;
  if(!spawnMob(false,false,false,spot,type)||mobs.length<=before)continue;
  const guard=mobs[mobs.length-1];
  // Starter sanctuary can turn a forced predator into prey; never count it
  // as a combat kill or hold the cache hostage to an unkillable target.
  if(species[guard.type]?.prey)continue;
  markSalvageGuardian(drop,guard);
  pack.push(guard);
  if(pack.length>=wanted)break;
 }
 if(pack.length){
  if(!drop.siegeTotal){drop.siegeTotal=pack.length;drop.siegeDefeated=0;}
  drop.guardianAwake=true;drop.guardState="engaged";
  notify(drop.siegeTotal===1?"番人の攻撃をかわし、ガラクタのそばで○":"東部掃討：番人"+pack.length+"体を全員討伐してガラクタを回収",3);
  saveAuto();return true;
 }
 drop.guardRetryAt=elapsed+14;return false;
}
function tickWeaponScraps(dt){
 if(!P||mode!=="play"||debugTutorialSession||!window.WildArsenal)return;
 if(P.type==="carp")return; // water-only player does not start land sieges

 // The east is an eight-site expedition, not a random seven-cache lottery.
 // Entering an unserved post creates one real, guarded cache near that post.
 // Respect the existing 18 ground / 240 durable vault caps and all spawn
 // collision, water and owner restrictions in spawnWeaponScrap.
 if(P.type!=="carp"&&P.x>=8400&&weaponScraps.length<18){
  const stops=window.WildEastExpedition?.stops||[];
  const near=stops.filter(site=>Math.hypot(P.x-site.x,P.y-site.y)<330)
   .sort((a,b)=>Math.hypot(P.x-a.x,P.y-a.y)-Math.hypot(P.x-b.x,P.y-b.y))[0];
  if(near){
   const retry=tickWeaponScraps.siteRetryAt||(tickWeaponScraps.siteRetryAt=Object.create(null));
   const served=weaponScraps.some(q=>Math.hypot(q.x-near.x,q.y-near.y)<300);
   if(!served&&(!retry[near.id]||elapsed>=retry[near.id])){
    // Avoid infinite replenishment at the same site after its weapon is won:
    // the durable vault contains the authoritative history of collected IDs.
    const lineage=String(scoreRunId||"world").replace(/[^a-zA-Z0-9._:-]/g,"").slice(0,55);
    const siteKey="scrap-site:"+lineage+":"+near.id;
    if(!window.WildArsenal.read()?.vault?.items?.some(i=>i.id.startsWith(siteKey+":"))){
     const before=weaponScraps.length;
     if(spawnWeaponScrap(false,near.index)&&weaponScraps.length>before){
      // Use the normal durable ID for ownership; the site claim is tracked
      // through the saved site's original spawn position and ID.
      const drop=weaponScraps[weaponScraps.length-1];
      drop.siteId=near.id;
      drop.id=siteKey+":"+drop.id.slice(6);
     }else retry[near.id]=elapsed+15;
    }
   }
  }
 }

 // World wildlife may migrate offscreen; losing a live guardian must NEVER
 // count as a defeat. Reset its encounter so the loot remains earnable.
 for(const drop of weaponScraps){
  if(drop.guardState!=="engaged")continue;
  if(mobs.some(m=>m.hp>0&&m.salvageCacheId===drop.id))continue;
  // Missing actor is not a confirmed kill; preserve prior wave victories.
  drop.guardState="pending";drop.guardianAwake=false;
  drop.guardRetryAt=elapsed+2;
 }
 weaponScrapClock+=dt;
 if(weaponScrapClock>=60){
  weaponScrapClock=0;
  if(elapsed>=240)spawnWeaponScrap(P.x>=8400);
 }
 if(P.x<8400||!weaponScraps.length)return;
 weaponGuardianClock+=dt;
 if(weaponGuardianClock<1.5)return;
 weaponGuardianClock=0;
 const near=weaponScraps.filter(q=>!q.guardianAwake&&q.guardState!=="cleared"&&
  Math.hypot(P.x-q.x,P.y-q.y)<430).sort((a,b)=>dist(P,a)-dist(P,b));
 if(near.length)wakeWeaponScrapGuardian(near[0]);
}
function scrapLivingGuardian(drop){
 return drop?mobs.find(m=>m&&m.hp>0&&m.salvageCacheId===drop.id&&!m.companion&&!m.releasedIndividualId)||null:null;
}
function scrapOpening(drop,guard){
 return !!guard&&drop.guardState==="engaged"&&drop.siegeTotal===1&&guard.salvageOpeningUntil>elapsed&&
  !mobs.some(m=>m!==guard&&m.hp>0&&m.salvageCacheId===drop.id);
}
function pickWeaponScrap(){
 const drop=nearestWeaponScrap(95),armory=window.WildArsenal;
 if(!drop||!armory)return false;
 // A live linked guardian always blocks collection, even if it wandered
 // outside the old 300-unit warning ring or a stale save says "cleared".
 const live=scrapLivingGuardian(drop);
 const snatch=scrapOpening(drop,live);
 if(live&&!snatch){
  if(drop.guardState!=="engaged"){
   drop.guardState="engaged";drop.guardianAwake=true;
   saveAuto(); // Conservative repair; a failed save never grants loot.
  }
  live.alert=Math.max(Number(live.alert)||0,6);
  live.search=Math.max(Number(live.search)||0,6);
  live.lastX=P.x;live.lastY=P.y;
  notify(drop.siegeTotal===1?"攻撃をかわして○で奪取。倒せば追加報酬":"番人「"+(species[live.type]?.name||live.type)+"」が生存中。倒すまでガラクタを回収できない",3);
  return true;
 }
 // Older gate/suburb saves marked unchallenged loot as "cleared".
 // Verified defeat has guardianAwake=true; unearned cleared is relocked.
 if(drop.guardState==="cleared"&&!drop.guardianAwake)drop.guardState="pending";
 if(!snatch&&drop.guardState!=="cleared"&&drop.guardState!=="legacy"){
  if(drop.guardState==="pending"&&drop.guardianAwake)drop.guardianAwake=false;
  if(drop.guardState!=="engaged")wakeWeaponScrapGuardian(drop);
  const spawned=scrapLivingGuardian(drop);
  if(spawned)notify(drop.siegeTotal===1?"番人の攻撃をかわし、ガラクタのそばで○":"番人「"+(species[spawned.type]?.name||spawned.type)+"」を討伐してから回収",3);
  else notify("番人が出現するまで待機。討伐しないとガラクタは回収できない",3);
  return true;
 }
 const outcome=armory.open(drop); // Verified localStorage write or no item granted.
 if(!outcome.ok){
  notify(outcome.error==="vault_full"?"武器保管庫が満杯です（240本）":
   "武器保管庫への保存に失敗しました。ガラクタはそのまま残します",3);
  return true;
 }
 weaponScraps=weaponScraps.filter(q=>q.id!==drop.id);
 if(outcome.lost){saveAuto();notify("前の世代が失った武器です");return true;}
 // A claimed cache must never spawn a new guardian after its loot is granted.
 // Nearby eastern predators investigate the pickup noise, using existing
 // AI line-of-sight, attacks and boss damage; never turn prey aggressive.
 let alerted=0;
 for(const enemy of mobs){
  if(!enemy||enemy.hp<=0||enemy.companion||enemy.strongBoss||
   species[enemy.type]?.prey||enemy.releasedIndividualId||
   Math.hypot(enemy.x-drop.x,enemy.y-drop.y)>Math.min(440,255+Math.max(0,drop.x-8400)*.035))continue;
  enemy.alert=Math.max(Number(enemy.alert)||0,5.5);
  enemy.search=Math.max(Number(enemy.search)||0,5.5);
  enemy.lastX=drop.x;enemy.lastY=drop.y;
  enemy.wander=0;alerted++;
 }
 if(alerted>0)notify("ガラクタの物音で野生の敵"+alerted+"体が接近！",3);
 const grade=armory.gradeOf(outcome.item),owned=outcome.item.owner===P.type;
 const currentlyEquipped=owned?armory.equippedFor(P):null;
 if(!outcome.duplicate&&currentlyEquipped&&salvageUpgradeStats(outcome.item,currentlyEquipped,armory)){
  salvageReturnUpgrade={id:outcome.item.id,actor:armory.actorKey(P),until:elapsed+75};
 }
 // A failed world autosave never rolls back the independently verified vault:
 // old snapshots filter claimed scrap IDs when reloaded.
 let bonus=null;
 if(!snatch&&!outcome.duplicate){
  const tier=Math.max(1,Number(armory.dangerTier(drop.x))||1);
  const foodType=tier>=2?"meat":"berries",amount=12+8*tier;
  const points=70+65*tier+Math.max(0,(Number(drop.siegeTotal)||1)-1)*90;
  bonus={hp:P.hp,sp:P.sp,score:totalScore,carcasses:carcasses.length,
   journal:worldEventJournal.slice(),points,amount,foodType};
  totalScore+=points;
  P.hp=Math.min(P.maxHp,P.hp+7+tier*3);
  P.sp=Math.min(P.maxSp||100,P.sp+10+tier*5);
  if(carcasses.length<270)carcasses.push({x:drop.x,y:drop.y,r:9,
   amount,type:foodType,animalType:foodType==="meat"?"boar":null,ttl:420,phase:0});
  const nearest=window.WildEastExpedition?.stops?.slice()
   .sort((a,b)=>Math.hypot(a.x-drop.x,a.y-drop.y)-Math.hypot(b.x-drop.x,b.y-drop.y))[0];
  worldEventJournal.push({year:Math.floor(elapsed/120),at:Date.now(),
   kind:"east-salvage-siege",label:"東部掃討・武器発掘："+(nearest?.name||"東部")+
    "｜番人"+Math.max(1,Number(drop.siegeTotal)||1)+"体｜得点"+points});
  worldEventJournal=worldEventJournal.slice(-40);
 }
 if(snatch){
  delete live.salvageCacheId;delete live.salvageOpeningUntil;
  live.alert=Math.max(live.alert||0,7);live.lastX=P.x;live.lastY=P.y;
  notify("ガラクタ奪取！ 番人から逃げろ",3);
 }
 const worldSaved=saveAuto();
 if(!worldSaved&&bonus){
  P.hp=bonus.hp;P.sp=bonus.sp;totalScore=bonus.score;
  carcasses.length=bonus.carcasses;worldEventJournal=bonus.journal;
 }
 if(!outcome.duplicate){
  label(drop.x,drop.y-37,grade.name+" "+outcome.item.name,"#ffe2a7");
  notify("ガラクタ鑑定："+outcome.item.name+"｜"+grade.name+"｜ボス攻撃 "+Math.round((grade.boss-1)*100)+
   "%強化。"+(owned?"巣の武器保管庫で装備可能":"別の動物専用。全巣共通の保管庫へ格納")+
   (worldSaved&&bonus?"｜掃討得点+"+bonus.points+"・現地食料"+bonus.amount:""),5);
 }else notify("このガラクタは鑑定済みです。武器保管庫に保存されています",3);
 if(!worldSaved){const hint=worldSaveHint();notify("武器は保管庫に保存済み。"+(hint||"ワールド保存に失敗したため、再開時は重複を除去します"),4);}
 syncHUD();return true;
}
function equipWeaponAtDen(id){
 if(mode!=="inventory"||!P||!atDen())return false;
 const result=window.WildArsenal?.equip?.(P,id);
 if(!result?.ok){notify("武器の装備状態を保存できませんでした");return false;}
 notify(result.item?"武器装備："+result.item.name:"武器を外して保管庫に戻しました",3);
 renderWeaponVault();syncHUD();return true;
}
function renderWeaponVault(){
 const slot=$("weapon-vault-list"),status=$("weapon-vault-status"),armory=window.WildArsenal;
 if(!slot||!status||!armory||!P)return;
 const stored=armory.read();slot.replaceChildren();
 if(!stored.ok){status.textContent="保管庫を読み込めません。既存データは上書きしません";return;}
 const all=stored.vault.items,active=armory.equippedFor(P),eligible=all.filter(i=>i.owner===P.type);
 const upgrade=salvageHomeUpgrade(armory,stored);
 status.textContent="全巣共通 "+all.length+"/"+armory.MAX+"本｜現在の動物："+P.base?.name+
  "｜使用可能 "+eligible.length+"本｜装備 "+(active?.name||"なし")+
  "。死亡時に失うのは装備中の武器だけです。";
 const rank=Object.fromEntries(armory.grades.map((g,i)=>[g.id,i]));
 const sorted=[...all].sort((a,b)=>Number(b.id===upgrade?.item.id)-Number(a.id===upgrade?.item.id)||
  Number(b.owner===P.type)-Number(a.owner===P.type)||
  (rank[b.rarity]||0)-(rank[a.rarity]||0));
 if(active?.id==="first-gear-v1:"+P.type&&armory.tuneStarter){
  const row=document.createElement("div");row.className="weapon-vault-row";
  const cue=document.createElement("span");cue.textContent=starterText(
   "初装備の調整（老熊戦）：長柄は地割れの円外から一撃。速手は十字爪を斜めに避けて近距離で2回。",
   "Tune starter weapon for the Old Bear: Reach counters after the slam; Quick follows a diagonal dodge with two close strikes.");
  row.append(cue);
  for(const [style,ja,en] of [["reach","長柄","Reach"],["quick","速手","Quick"]]){
   const b=document.createElement("button");b.type="button";b.dataset.bearCounter=style;
   b.textContent=starterText(ja,en);b.disabled=!atDen()||active.bearCounter===style;
   b.addEventListener("click",()=>{
    if(mode!=="inventory"||!atDen())return;
    if(!armory.tuneStarter(P,style)){notify(starterText("調整を保存できませんでした","Couldn't save weapon tuning."));return;}
    renderWeaponVault();syncHUD();
   });row.append(b);
  }
  slot.append(row);
 }
 if(!sorted.length){const note=document.createElement("p");note.textContent="右側のエリアでガラクタを探し、○で拾うと武器が鑑定されます。";slot.append(note);}
 for(const item of sorted){
  const grade=armory.gradeOf(item),row=document.createElement("div");
  row.className="weapon-vault-row";
  const text=document.createElement("span"),sameOwner=item.owner===P.type,current=active?.id===item.id;
  const binding=Object.entries(stored.vault.equipped).find(([,id])=>id===item.id)?.[0];
  const handoff=sameOwner&&!current&&binding&&binding!==armory.actorKey(P);
  const stat=(g,key)=>Math.round(((g?.[key]||1)-1)*100);
  const diff=(a,b)=>a===b?"±0":a>b?"+"+(a-b):"−"+(b-a);
  const attack=stat(grade,"attack"),boss=stat(grade,"boss"),held=armory.gradeOf(active);
  text.textContent=item.name+starterText("｜通常 +"+attack+"%・ボス +"+boss+"%"," · Normal +"+attack+"% / Boss +"+boss+"%");
  let comparison=null;
  if(sameOwner&&!current){
   comparison=document.createElement("small");comparison.dataset.gearCompare="";
   const da=diff(attack,stat(held,"attack")),db=diff(boss,stat(held,"boss"));
   comparison.textContent=starterText("今の装備との差：通常 "+da+"・ボス "+db+"ポイント","Vs current: Normal "+da+" / Boss "+db+" points");
   text.append(document.createElement("br"),comparison);
  }
  if(sameOwner){
   const role=document.createElement("small");role.dataset.bossGearRole=midgameGearLight(item)?"light":"power";
   role.textContent=midgameGearLight(item)?
    starterText("軽装：Lv6以上、老熊・大猪への地上反撃後の隙が短い","Light · Lv6+: faster recovery after grounded counters on Old Bear or Giant Boar"):
    starterText("強打：一撃の威力を優先。反撃後の隙は通常","Power · higher damage, standard counter recovery");
   text.append(document.createElement("br"),role);
  }
  if(item.id===upgrade?.item.id){
   const recent=document.createElement("small");
   recent.dataset.newSalvageUpgrade="";
   recent.textContent=starterText("東部で発見した新しい武器","New weapon from the eastern ruins");
   text.append(document.createElement("br"),recent);
  }
  if(handoff){
   const warning=document.createElement("small");
   warning.textContent=starterText("別の個体が装備中","Equipped by another animal");
   text.append(document.createElement("br"),warning);
  }
  const btn=document.createElement("button");
  btn.type="button";
  btn.textContent=current?starterText("装備中","Equipped"):!sameOwner?starterText("別キャラ専用","Other species"):
   handoff?starterText("受け取る","Transfer"):starterText("装備する","Equip");
  btn.disabled=!atDen()||!sameOwner||current;
  btn.addEventListener("click",()=>{
   const live=armory.read();
   if(!live.ok||mode!=="inventory"||!atDen())return;
   const owner=Object.entries(live.vault.equipped).find(([,id])=>id===item.id)?.[0];
   if(owner!==binding){renderWeaponVault();return;}
   if(handoff&&btn.dataset.confirmTransfer!=="1"){
    for(const other of slot.querySelectorAll("[data-confirm-transfer]")){
     delete other.dataset.confirmTransfer;other.textContent=starterText("受け取る","Transfer");
    }
    btn.dataset.confirmTransfer="1";
    btn.textContent=starterText("移して装備","Confirm transfer");
    return;
   }
   equipWeaponAtDen(item.id);
  });
  row.append(text,btn);slot.append(row);
 }
 const clear=$("weapon-unequip");if(clear){clear.disabled=!active||!atDen();}
}
// Close-range world-space label: reveals only "ガラクタ", NEVER rarity or species.
// A short path the dog can smell, not a world-wide navigation overlay.
const DOG_STARTER_SCENT=[[1930,1181],[1978,1179],[2023,1175],[2069,1174],[2115,1177],[2161,1178]];
function dogStarterScent(actor,kit,clear){
 if(actor?.type!=="dog"||!(actor.hp>0)||actor.starterCargo||!kit?.starter||actor.flying||
    actor.jumpTime>0||actor.pounceTime>0||actor.fallTime>0||actor.groundZ>0||
    dist(actor,kit)>350)return [];
 return DOG_STARTER_SCENT.flatMap(([x,y],i)=>{
  const p={x,y},d=dist(actor,p);
  return d<25||d>195||!clear(p)?[]:[{...p,i}];
 });
}
function drawDogStarterScent(drops){
 if(P?.type!=="dog"||P.x<1830||P.x>2245||P.y<1040||P.y>1305||isControlBlocked()||
    P._ufoAbducting||P._ufoAbducted||waterDepth(P.x,P.y)>.035)return;
 const steps=dogStarterScent(P,drops.find(q=>q.starter),p=>!waterBlocksLand(p.x,p.y)&&
  waterDepth(p.x,p.y)<=.035&&!collides(p.x,p.y,P.r,P)&&!lineBlocked(P,p));
 if(!steps.length)return;
 ctx.save();
 for(const p of steps){
  const pos=projectGroundLabel(p.x,p.y,2);
  if(pos.x<8||pos.x>vw-8||pos.y<56||pos.y>vh-25)continue;
  const wave=(Math.sin(elapsed*4.9-p.i*.96)+1)*.5;
  ctx.globalAlpha=.31+wave*.43;
  ctx.strokeStyle="#bfe9ae";ctx.fillStyle="#e1ffc9";ctx.lineWidth=1.45;
  ctx.beginPath();ctx.ellipse(pos.x,pos.y,6+wave*2.8,2.8+wave,0,0,TWO);ctx.stroke();
  ctx.beginPath();ctx.arc(pos.x+1,pos.y-5-wave*5,1.6,0,TWO);ctx.fill();
 }
 ctx.restore();
}
function drawWeaponScrapLabels(){
 if(!P||mode!=="play")return;
 const drops=renderableWeaponScraps();if(!drops.length)return;
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.textAlign="center";
 ctx.textBaseline="middle";ctx.font="bold 12px sans-serif";let count=0;
 drawDogStarterScent(drops);
 for(const drop of drops){
  if(Math.hypot(drop.x-P.x,drop.y-P.y)>230||lineBlocked(P,drop))continue;
  const pos=projectGroundLabel(drop.x,drop.y,28);
  if(pos.x<42||pos.x>vw-42||pos.y<60||pos.y>vh-35)continue;
  ctx.lineJoin="round";ctx.lineWidth=2.8;ctx.strokeStyle="#201f19";
  const guarded=drop.guardState==="engaged",locked=drop.guardState==="pending";
  ctx.fillStyle=guarded?"#ffaaa0":locked?"#ffcf9c":"#bde9be";
  let sentry=null,living=0;
  if(guarded)for(const m of mobs){
   if(m.hp>0&&m.salvageCacheId===drop.id){
    living++;
    if(!m.companion&&!m.releasedIndividualId)sentry=m;
   }
  }
  const open=living===1&&drop.siegeTotal===1&&sentry?.salvageOpeningUntil>elapsed;
  if(sentry){
   const anchor=projectGroundLabel(sentry.x,sentry.y,Math.max(30,sentry.r||18));
   if(Math.abs(anchor.x-pos.x)<85&&Math.abs(anchor.y-pos.y)<26)pos.y=anchor.y+28;
  }
  if(open){
   ctx.fillStyle="#8df1d2";
   ctx.fillRect(pos.x-44,pos.y,88*Math.min(1,(sentry.salvageOpeningUntil-elapsed)/1.6),2);
  }
  const caption=drop.starter?(drop.closedCrate?starterText("△ 木箱を壊す","△ Smash the crate"):starterText("○ 装備の材料","○ Recover kit")):open?"○ 今だ・奪取":guarded?"！番人 残り"+Math.max(living,salvageRemaining(drop))+"体":
   locked?"！番人 残り"+salvageRemaining(drop)+"体":"？ ガラクタ";
  localizedCanvasText(ctx,"strokeText",caption,pos.x,pos.y-11);localizedCanvasText(ctx,"fillText",caption,pos.x,pos.y-11);
  if(++count>=5)break;
 }
 // A living guardian, not an arbitrary nearby predator, carries the combat
 // marker; screen projection is shared by Canvas2D and WebGL overlay modes.
 for(const guard of mobs){
  if(guard.hp<=0||!guard.salvageCacheId||
   Math.hypot(guard.x-P.x,guard.y-P.y)>330||
   !weaponScraps.some(q=>q.id===guard.salvageCacheId&&q.guardState==="engaged")||lineBlocked(P,guard))continue;
  const pos=projectGroundLabel(guard.x,guard.y,Math.max(30,guard.r||18));
  if(pos.x<63||pos.x>vw-63||pos.y<54||pos.y>vh-36)continue;
  const opening=guard.salvageOpeningUntil>elapsed;
  const winding=guard.windup>0&&Number.isFinite(guard.strikeDir);
  if(winding){
   window.WildDodgeCounter?.drawPawDust?.(ctx,guard,projectGroundLabel);
  }
  const cue=opening?"反撃":"番人";
  ctx.font="700 11px sans-serif";ctx.strokeStyle="#1b201d";ctx.lineWidth=3;
  localizedCanvasText(ctx,"strokeText",cue,pos.x,pos.y-12);ctx.fillStyle=opening?"#a7efd1":winding?"#ffbf91":"#f2e2c2";
  localizedCanvasText(ctx,"fillText",cue,pos.x,pos.y-12);
  if(opening||winding){
   const fraction=opening?(guard.salvageOpeningUntil-elapsed)/1.6:1-guard.windup/(guard.windupTotal||guard.windup);
   ctx.fillStyle=opening?"#91eacb":"#ffcc8c";ctx.fillRect(pos.x-17,pos.y-4,34*Math.min(1,Math.max(0,fraction)),2);
  }
 }
 ctx.restore();
}
$("weapon-unequip")?.addEventListener("click",()=>equipWeaponAtDen(null));
function drawWeaponScrap2D(scrap){
 ctx.save();ctx.translate(scrap.x,scrap.y);
 const z=MOUNTAIN?.height(scrap.x,scrap.y)||0;
 if(z>0)ctx.translate(VIEW.c*z*.93*cameraZoom/VIEW_DET,-VIEW.a*z*.93*cameraZoom/VIEW_DET);
 const pulse=1+.10*Math.sin(elapsed*2.5+(scrap.pulse||0));
 // The pre-fight, fighting and cleared signals use the same world XY as WebGL.
 // Never reveal the random weapon owner or its rarity before pickup.
 const signal=scrap.guardState==="engaged"?"#ed786e":
   scrap.guardState==="pending"?"#e4bd73":"#9ad6a8";
 ctx.strokeStyle=signal;ctx.lineWidth=2;
 ctx.beginPath();ctx.ellipse(0,5,27,17,0,0,TWO);ctx.stroke();
 ctx.fillStyle="#14251fc9";ctx.beginPath();ctx.ellipse(0,7,21,11,0,0,TWO);ctx.fill();
 if(scrap.closedCrate){
  ctx.fillStyle="#866749";ctx.fillRect(-17,-12,34,23);
  ctx.strokeStyle="#b3a07c";ctx.lineWidth=2.4;ctx.strokeRect(-17,-12,34,23);
  for(let x=-9;x<15;x+=8){ctx.fillStyle="#573f2a";ctx.fillRect(x,-10,1.5,19);}
  ctx.restore();return;
 }
 ctx.rotate(.18);ctx.fillStyle="#67665c";ctx.fillRect(-14,-8,28*pulse,17);
 ctx.strokeStyle="#d0bd9a";ctx.lineWidth=3;ctx.strokeRect(-14,-8,28*pulse,17);
 ctx.strokeStyle="#9cbba6";ctx.beginPath();ctx.moveTo(-7,-8);ctx.lineTo(7,9);ctx.stroke();
 ctx.fillStyle="#e7d8aa";ctx.fillRect(-4,-5,8,8);
 if(scrap.guardState==="engaged"&&scrap.siegeTotal>1){
  const left=Math.max(0,Math.min(3,scrap.siegeTotal-(scrap.siegeDefeated||0)));
  for(let i=0;i<Math.min(3,scrap.siegeTotal);i++){
   ctx.fillStyle=i<left?"#ff776e":"#50685b";
   ctx.fillRect(-10+i*9,-34,6,12);
  }
 }
 ctx.restore();
}
function drawEquippedWeapon2D(actor){
 const item=equippedWeapon(),color=window.WildArsenal?.gradeOf?.(item)?.color;
 if(!item||!color||!actor)return;
 // Called inside the actor's own world transform; never offset in UI space.
 ctx.save();ctx.translate(actor.r*.39,-actor.r*.50);
 const swing=actor.swing>0||actor.attackAction>0?actor.r*.23:0;
 ctx.fillStyle="#263a35";ctx.strokeStyle=color;ctx.lineWidth=Math.max(2,actor.r*.13);
 ctx.beginPath();ctx.ellipse(swing,0,actor.r*.44,actor.r*.17,-.28,0,TWO);ctx.fill();ctx.stroke();
 ctx.fillStyle=color;ctx.fillRect(swing+actor.r*.33,-actor.r*.17,actor.r*.23,actor.r*.23);
 ctx.restore();
}

function contextAction(longPress=false){
 if(mode!=="play"||!P||isControlBlocked())return;
 // Return with both supplies: bank food before opening the weapon vault.
 // A failed pantry/world write keeps both loads and does not fall through.
 if(starterFoodFirst()){carryFood();return;}
 if(!longPress){const bone=nearestGrowthBone();if(bone&&claimBoneCollectionXp(bone)>0)return;}
 const lesson=window.WildFirstSteps?.status?.();
 if(!longPress&&lesson?.active&&["hunt","meal"].includes(lesson.kind)&&nearbyFood()&&P.eatCD<=0){
  P.eatCD=.34;eat();return;
 }
 if(inspectFirstGear(longPress))return;
 if(!longPress&&pickWeaponScrap())return;
 // The existing action button doubles as rescue without changing its UI position.
 if(!longPress&&window.WildFloodRescue?.tryBegin?.({
  P,mobs,elapsed,mode,notify,lineBlocked,
  floodDepth:(x,y)=>window.WildDisaster?.floodDepth?.(x,y,elapsed/120)||0,
  isPrey:m=>!!species[m.type]?.prey
 }))return;
 if(longPress&&P.spirit?.kind==="chef"&&spiritCook(true))return;
 if(longPress&&tryReleaseCaveSeal())return;
 if(longPress&&window.WildFactoryCart?.near(P)&&window.WildFactoryCart.activate(P,elapsed,factoryCartOptions()))return;
 if(longPress&&window.WildRuinSideDoor?.near(P)&&window.WildRuinSideDoor.activate(P,elapsed,ruinSideOptions()))return;
 if(longPress&&P&&P.x>2280&&P.x<3230&&P.y>330&&P.y<1110&&window.WildRuinSupply?.interact(P,elapsed,ruinSupplyOptions()))return;
 // Repeatable terrain-specific supplies: hold Action at a visited east trail post.
 if(longPress&&!P.carry&&tryEastTrailSupplies())return;
 if(atDen()){
  if(P.carry){carryFood();return}
  if(longPress&&denLevel<DEN_MAX_LEVEL){upgradeDen();return}
  openDenInventory();return;
 }
 if(longPress){
  if(P.carry){putDownFood();return}
  if(!nearbyFood()&&markTerritory())return;
  carryFood();return;
 }
 if(P.carry){if(P.eatCD<=0){P.eatCD=.34;eat()}return}
 if((nearbyFood()||nearTideFood())&&P.eatCD<=0){P.eatCD=.34;eat();return}
 notify("食草・肉の近くで○を押す");
}
const RUSH_COST=[0,4,4,6,8,11],RUSH_POWER=[0,.75,.85,1,.95,1.45];
function nextRushStep(step,window){return step>=1&&step<5&&window>0?step+1:1}
function resetRush(){P.rushStep=0;P.rushWindow=0;P.rushQueued=false}
function interruptRush(){resetRush();P.chargeStrike=false;P.pendingStrike=false;P.ambushStrike=false;P.windup=0;P.rushActiveStep=0;P.atk=Math.max(P.atk,.2)}
function unawareOfPlayer(m){
 return !!m&&m.hp>0&&(m.alert||0)<=0&&(m.search||0)<=0&&(m.flee||0)<=0
  &&!detectsPlayer(m,species[m.type],dist(P,m));
}
function showHuntCinematic(finisher){
 if(!P||mode!=="play")return;
 const splash=$("hunt-cinematic");
 $("hunt-cinematic-title").textContent=finisher?"PHANTOM HUNT":"SHADOW HUNT";
 $("hunt-cinematic-sub").textContent=finisher?"UNSEEN TAKEDOWN":"UNDETECTED STRIKE";
 splash.classList.remove("show");void splash.offsetWidth;splash.classList.add("show");
 huntSlowUntil=performance.now()+780;shake=Math.max(shake,7);
 playEffect("impact",{volume:.34});
}
// AERIAL_POUNCE_20261107: one jump+attack strike per leap; preserve save schema and UI.
const AERIAL_POUNCE_PROFILES=Object.freeze({
 cat:{reach:165,power:1.13,rise:83},manul:{reach:145,power:1.16,rise:78},
 fox:{reach:177,power:1.10,rise:76},tibetanFox:{reach:177,power:1.12,rise:76},
 wolf:{reach:203,power:1.19,rise:72},dog:{reach:175,power:1.10,rise:69},
 wildDog:{reach:186,power:1.12,rise:74},lion:{reach:225,power:1.22,rise:90},
 tiger:{reach:232,power:1.23,rise:94},cheetah:{reach:255,power:1.14,rise:85},
 hyena:{reach:176,power:1.13,rise:75}
});
const aerialPounceState=new WeakMap(); // Runtime only, never written to legacy saves.
// A crow's targeted swoop is session-only, never stored in SAVE_SCHEMA2/legacy data.
const crowSwoopState=new WeakMap();
function crowSwoopTarget(){
 if(!P||P.type!=="crow"||!P.flying)return null;
 let nearest=null,shortest=Infinity;
 for(const prey of mobs){
  if(prey.hp<=0||prey.companion||prey.strongBoss||!["rat","rabbit"].includes(prey.type)||
   Math.abs((P.groundZ||0)-(prey.groundZ||0))>=22)continue;
  const d=dist(P,prey);
  if(d>=P.r+prey.r+145||d>=shortest||lineBlocked(P,prey))continue;
  nearest=prey;shortest=d;
 }
 return nearest;
}
function crowSwoopContact(prey){
 return !!P&&!!prey&&prey.hp>0&&P.flying&&P.flightAltitude<=48&&
  ["rat","rabbit"].includes(prey.type)&&!prey.strongBoss&&
  Math.abs((P.groundZ||0)-(prey.groundZ||0))<22&&
  dist(P,prey)<P.r+prey.r+47&&!lineBlocked(P,prey);
}
function armAerialPounce(){
 if(!P||mode!=="play"||isControlBlocked()||P.jumpTime<=0||P.fallTime>0||!P.pendingStrike)return false;
 const profile=AERIAL_POUNCE_PROFILES[P.type],prev=aerialPounceState.get(P);
 if(!profile||prev?.active||prev?.spent)return false;
 const target=combatAim(.8,profile.reach);
 const angle=target?Math.atan2(target.y-P.y,target.x-P.x):P.jumpDir;
 const gap=target?Math.max(0,dist(P,target)-P.r-target.r+Math.min(15,P.r*.55)):null;
 const travel=target?Math.min(profile.reach,gap):Math.min(profile.reach*.55,Math.max(48,P.jumpRemaining));
 P.jumpDir=angle;P.pounceDir=angle;P.dir=angle;
 P.jumpRemaining=travel;P.jumpSpeed=travel/Math.max(.08,P.jumpTime);
 if(P.jumpTime>=P.jumpDuration*.85)P.jumpPower=Math.max(P.jumpPower,profile.rise);
 P.jumpDive=true;P.windup=Math.max(P.windup,P.jumpTime);
 aerialPounceState.set(P,{type:P.type,active:true,spent:false});
 return true;
}
function supplyEncounterBones(stock=6){
 const nearby=carcasses.find(c=>c.type==="bones"&&dist(P,c)<120&&!lineBlocked(P,c));
 if(nearby){nearby.boneCount=Math.max(stock,nearby.boneCount||3);nearby.ttl=BONE_LIFETIME;return;}
 for(let i=0;i<12;i++){
  const angle=(P.dir||0)+i*TWO/12,x=P.x+Math.cos(angle)*40,y=P.y+Math.sin(angle)*40;
  if(collides(x,y,7,P)||lineBlocked(P,{x,y}))continue;
  carcasses.push({type:"bones",x,y,r:10,amount:0,ttl:BONE_LIFETIME,boneCount:stock});return;
 }
}
let bonePressConsumed=false;
function handleBonePress(){
 bonePressConsumed=false;
 if(!P||P.hp<=0||P.stun>0||P._ufoAbducting||P.pendingStrike||P.specialWindup>0)return false;
 const counter=window.WildDodgeCounter?.counterTarget?.(P,elapsed);
 if(!P.heldBone&&counter&&dist(P,counter)<=P.r+counter.r+92&&!lineBlocked(P,counter)&&Math.abs((P.groundZ||0)-(counter.groundZ||0))<22){
  const angle=Math.atan2(counter.y-P.y,counter.x-P.x),travel=Math.min(55,Math.max(0,dist(P,counter)-P.r-counter.r-12));
  move(P,Math.cos(angle)*travel,Math.sin(angle)*travel);
  P.dir=angle;P.pounceTime=0;P.pounceRemaining=0;P.evadingPounce=false;P.jumpHeight=P.groundZ||0;
  P.rushActiveStep=1;P.jumpDive=false;P.pendingStrike=true;P.attackAction=.38;P.atk=Math.max(.26,P.atk||0);
  animalVoice(P,"attack",1);resolveAttack(counter);bonePressConsumed=true;return true;
 }
 if(P.heldBone){
  if(!window.WildUFO?.throwBone?.(P,lineBlocked,mobs.filter(m=>species[m.type])))return true;
  bonePressConsumed=true;P.heldBone=false;P.lastCombatAt=elapsed;P.hidden=false;P.revealTimer=1.15;
  animalVoice(P,"attack",1);playEffect("wing",{volume:.16});saveAuto();return true;
 }
 if(P.flying||P.jumpTime>0||P.pounceTime>0||P.groundZ>12)return false;
 let closest=null,reach=P.r+34;
 for(const pile of carcasses){
  if(pile.type!=="bones")continue;
  const gap=dist(P,pile);
  if(gap<=reach&&!lineBlocked(P,pile)){closest=pile;reach=gap;}
 }
 if(!closest)return false;
 closest.boneCount=(closest.boneCount??3)-1;
 if(closest.boneCount<=0)carcasses.splice(carcasses.indexOf(closest),1);
 bonePressConsumed=true;P.heldBone=true;playEffect("collect",{volume:.12});notify("骨を拾った。もう一度攻撃で投げる");saveAuto();return true;
}
// Bone damage is 1.5x the ordinary first rush hit, excluding random and combo bonuses.
function resolveBoneEnemyHit(m,shot){
 if(!P||P!==shot.owner||m.hp<=0||m.companion||!species[m.type])return 0;
 const theta=Math.atan2(m.y-shot.y,m.x-shot.x);
 const shellGuard=m.type==="armadillo"&&(m.shellUntil||0)>elapsed;
 const quillGuard=m.type==="hedgehog"&&(m.quillUntil||0)>elapsed;
 const armored=m.type==="rhino"&&Math.cos(theta-(m.dir||0))<-.2;
 const normalRaw=Math.max(1,Math.round(P.damage*rainStrength(P.type)*RUSH_POWER[1]));
 const normal=weaponHitDamage(m,Math.max(1,Math.round(normalRaw*(armored?.48:1)*(shellGuard?.36:1)*(quillGuard?.52:1)*(m.strongBoss?.84:1)*(COMBAT_LEVELS?.outgoing(m.type,P.level)||1))));
 const damage=Math.max(1,Math.round(normal*1.5));
 m.hp-=damage;hurtVoice(m,damage);m.flash=.24;
 m.alert=Math.max(3,m.alert||0);m.lastX=P.x;m.lastY=P.y;m.search=0;
 m.reactiveUntil=Math.max(m.reactiveUntil||0,elapsed+2.3);
 m.hitBearing=theta;m.hitRecoilUntil=elapsed+.21;
 if(m.strongBoss)bossPoiseBreak(m,damage,true);
 if(species[m.type].prey&&m.hp>0)provokePreyAfterPlayerHit(m);
 else if(!species[m.type].prey)m.flee=0;
 emitCombatFX("hit",P.type,"melee",m.x,m.y,theta,1.6,5,m.r,m.groundZ||0);
 blood(m.x,m.y,"#ffe0a0",12,145);label(m.x,m.y-m.r-20,"-"+damage,"#ffe5b4");
 if(m.hp<=0)kill(m);
 return damage;
}
function boneImpactFeedback(point,destroyed,isUfo){
 if(!P)return;
 if(dist(P,point)>700)return;
 shake=Math.max(shake,destroyed?10:isUfo?8:7);
 playEffect("impact",{volume:destroyed?.30:.24,rate:isUfo?.76:.9});
}
function attack(){
 if(mode!=="play"||!P||P.heldBone||isControlBlocked())return;
 if(bonePressConsumed&&(heldActions.touchAttack||heldActions.padAttack||keys.has("j")||keys.has(" ")))return;
 if((P.specialWindup||0)>0)return;
 // One press starts a crow's controlled swoop. The beak strike fires
 // at low altitude without demanding a second tap on a touch screen.
 if(P.type==="crow"&&P.flying&&P.flightAltitude>48){
  if(crowSwoopState.has(P))return;
  const prey=crowSwoopTarget();
  if(prey){
   crowSwoopState.set(P,{prey,expires:elapsed+3.3,struck:false});
   P.flightLanding=true;P.flightLandingWarned=false;
   animalVoice(P,"attack",1);notify("獲物へ急降下！ 進路を合わせて捕食");
   return;
  }
 }
 if(P.jumpTime>0&&P.pendingStrike&&AERIAL_POUNCE_PROFILES[P.type]){armAerialPounce();return;}
 if(P.jumpTime>0&&aerialPounceState.get(P)?.spent)return;
 if(P.atk>0||P.pendingStrike){
  // Buffer a deliberate next hit near the end of recovery, not an early accidental mash.
  // This also accepts the last windup frames so touch/gamepad taps are not lost.
  const recovery=Math.max(0,Number(P.atk)||0),windup=Math.max(0,Number(P.windup)||0);
  if(P.rushStep>0&&P.rushStep<5&&P.rushWindow>0&&recovery<=.18&&windup<=.18)P.rushQueued=true;
  return;
 }
 const step=nextRushStep(P.rushStep,P.rushWindow);
 const cost=RUSH_COST[step]+(P.type==="shoebill"?3:0);
 if(P.sp<cost){resetRush();P.atk=.18;if((P.tiredNotice||0)<=0){P.tiredNotice=1.5;notify("息切れ / 少し間合いを取れ")}return}
 P.lastCombatAt=elapsed;P.sp-=cost;P.rushStep=step;
 P.attackAction=.45;P.attackActionStep=step;
 if(P.type==="macaque")P.macaqueThrowPose=step===5?.40:.20;
 if(P.type==="gorilla")P.gorillaSlamPose=step===5?.44:.25;
 if(P.type==="crocodile")P.jawSnap=[3,5].includes(step)?.50:.25;
 if(P.type==="lion")P.lionRoarPose=step===5?.52:.13;
 if(P.type==="elephant")P.elephantStompPose=step>=4?.46:.20;
 if(P.type==="penguin")P.flipperStrike=.45;
 if(P.type==="giantTreeFrog"||P.type==="pacmanFrog")P.frogTonguePose=Math.max(P.frogTonguePose||0,step===5?.66:.48);
 if(P.type==="rhino")P.hornCharge=step===5?.47:.23;
 if(P.type==="badger"&&step===5)P.badgerDigPose=.65;
 emitCombatFX("ready",P.type,"melee",P.x,P.y,P.dir,1,step,P.r);
 animalVoice(P,"attack",1);P.rushActiveStep=step;P.rushQueued=false;
  P.atk=(P.type==="penguin"?.26:P.rate)*(step===5?1.15:step===4?1.08:1);P.rushWindow=P.atk+.45;
 P.windup=Math.min(step===5?.20:.15,P.rate*(step===5?.46:.38));P.pendingStrike=true;
 if(!P.flying&&!P.jumpTime&&bearStyle()==="quick"){
  const target=mobs.find(m=>m.type==="oldBear"&&bearCounter(m,"quick")&&
   dist(P,m)<=P.r+m.r+38&&!lineBlocked(P,m));
  if(target){P.atk=Math.min(P.atk,.17);P.windup=Math.min(P.windup,.048);P.rushWindow=P.atk+.45;}
 }
 // Shoebill's pre-aimed bill strike is fast only after waiting without moving.
 P.beakStrike=P.type==="shoebill"&&(P.stillTime||0)>=1.15;
 if(P.beakStrike){P.windup=.055;P.beakVisual=.32;}
 if(P.type==="shoebill"){P.shoebillSwingTime=.35;P.shoebillSwingDir=step===1?-1:step===2?1:step===4?-1:1;P.beakVisual=Math.max(P.beakVisual||0,.30);}
 P.stillTime=0;
  P.jumpDive=P.jumpTime>0;
  const concealed=(P.hidden&&P.revealTimer<=0)||(P.jumpDive&&P.jumpAmbush);
  if(P.jumpDive)P.windup=Math.max(P.windup,P.jumpTime);
 const target=combatAim(P.type==="cat"?.72:P.type==="wolf"?.32:P.type==="shoebill"?.30:P.type==="tibetanFox"?.72:.55,P.type==="shoebill"?145:105,!P.jumpDive&&combatMotion(P.type,step)==="hind"?Math.PI:0);
  ambushTarget=concealed&&target&&unawareOfPlayer(target)?target:null;
  downwindAmbushTarget=ambushTarget&&isDownwindStalk(ambushTarget)?ambushTarget:null;
  P.ambushStrike=!!ambushTarget;
 if((P.type==="fox"||P.type==="tibetanFox")&&P.abilityTime>0&&target&&!P.jumpDive){
  const distance=dist(P,target),angle=Math.atan2(target.y-P.y,target.x-P.x);
  const travel=Math.min(P.type==="tibetanFox"?88:53,Math.max(0,distance-(P.r+target.r+30)));
  if(travel>4&&routeClear(P,{x:P.x+Math.cos(angle)*travel,y:P.y+Math.sin(angle)*travel},P.r)){
   P.pounceTime=.18;P.pounceDuration=.18;P.pounceRemaining=travel;P.pounceDir=angle;
   P.windup=Math.max(P.windup,.24);
   blood(P.x,P.y,"#ffe6a6",5,38);
  }
 }
 P.hidden=false;P.revealTimer=1.15;P.steps+=.1;

 P.noiseBurst=Math.max(P.noiseBurst,P.type==="manul"?.46:P.type==="shoebill"?.75:1.05);playEffect("attack",{volume:.22});
 if(P.jumpTime>0)armAerialPounce();
}
// BOAR_DASH_RAM_V1: physical collision makes the boar's run a real attack.
// Both a short-tap dash and a held sprint use the same swept body hitbox.
function resolveBoarDashImpact(x0,y0,x1,y1,isCharging){
 if(!P||P.type!=="boar")return 0;
 const dx=x1-x0,dy=y1-y0,travel2=dx*dx+dy*dy;
 let count=0;
 for(const m of mobs){
  if(m.hp<=0||m.companion)continue;
  const radius=P.r+m.r+3;
  const distance=Math.hypot(P.x-m.x,P.y-m.y);
  if(distance>radius+12)m.boarRamTouching=false;
  if(!isCharging||travel2<Math.max(.75,P.speed*.006)**2||
    m.boarRamTouching||elapsed<(m.boarRamNextAt||0)||
    Math.abs((P.jumpHeight||0)-(m.groundZ||0))>=22)continue;
  const t=clamp(((m.x-x0)*dx+(m.y-y0)*dy)/Math.max(1e-8,travel2),0,1);
  const contactX=x0+t*dx,contactY=y0+t*dy;
  if(Math.hypot(m.x-contactX,m.y-contactY)>radius)continue;
  // The charge must actually approach/cross the body; standing still while
  // holding the sprint input is not an attack.
  const startDistance=Math.hypot(m.x-x0,m.y-y0);
  if(startDistance<=radius&&distance>startDistance+2)continue;
  if(!hitboxesOverlap(P,m,distance)&&lineBlocked({x:contactX,y:contactY},m))continue;
  m.boarRamTouching=true;
  m.boarRamNextAt=elapsed+1.1;
  const levelFactor=COMBAT_LEVELS?.outgoing(m.type,P.level)||1;
  const damage=weaponHitDamage(m,Math.max(1,Math.round(P.damage*1.25*levelFactor*(m.strongBoss?.72:1)*rnd(.9,1.1))));
  m.hp=Math.max(0,m.hp-damage);hurtVoice(m,damage);
  m.flash=.24;m.alert=Math.max(m.alert||0,3);
  m.lastX=P.x;m.lastY=P.y;m.search=0;
  m.reactiveUntil=Math.max(m.reactiveUntil||0,elapsed+2.5);
  const broken=m.strongBoss?bossPoiseBreak(m,damage,true):false;
  if(!m.strongBoss||broken){
   m.stun=Math.max(m.stun||0,m.strongBoss?.35:.44);
   m.windup=0;m.chargeTime=0;
  }
  m.attack=Math.max(m.attack||0,m.strongBoss?.25:.38);
  P.swing=Math.max(P.swing||0,.23);
  const angle=Math.atan2(dy,dx),push=m.strongBoss?(broken?18:6):25;
  move(m,Math.cos(angle)*push,Math.sin(angle)*push);
  blood(m.x,m.y,"#db9d71",9,125);
  label(m.x,m.y-m.r-27,"体当たり -"+damage,"#ffd49d");
  shake=Math.max(shake,4);flash=Math.max(flash,.075);
  P.noiseBurst=Math.max(P.noiseBurst,1.25);P.lastCombatAt=elapsed;
  playEffect("impact",{volume:.25});
  if(m.hp<=0)kill(m);
  else if(species[m.type]?.prey)provokePreyAfterPlayerHit(m);
  count++;
 }
 return count;
}
function meleeContacts(aerialContact,motion){
 const rear=motion==="hind"&&!P.jumpDive&&!(aerialContact&&window.WildDodgeCounter?.counterTarget?.(P,elapsed)===aerialContact);
 const precise=["beak","tongue","jaw"].includes(motion);
 const facing=P.dir+(rear?Math.PI:0);
 const contacts=[];
 const wolfCharge=P.type==="wolf"&&P.chargeStrike;
   const reach=(P.type==="wolf"?55:P.type==="cat"?39:P.type==="manul"?37:P.type==="tibetanFox"?57:P.type==="shoebill"?96:P.type==="giantTreeFrog"?89:P.type==="pacmanFrog"?50:P.type==="macaque"?68:P.type==="gorilla"?94:P.type==="crocodile"?100:P.type==="lion"?92:P.type==="elephant"?128:P.type==="penguin"?45:P.type==="rhino"?112:51)+(P.rushActiveStep===5?18:0)+(wolfCharge?34:0);
  const arc=P.type==="wolf"?1.18:P.type==="cat"?.95:P.type==="shoebill"?.68:P.type==="giantTreeFrog"?.68:P.type==="pacmanFrog"?.80:P.type==="manul"?.91:P.type==="elephant"?1.25:P.type==="gorilla"?1.28:P.type==="crocodile"?.70:P.type==="rhino"?.72:P.type==="penguin"?.87:1.03;
 for(const m of mobs){
  if(m.hp<=0||m.companion)continue;
  const d=dist(P,m);
  const extra=m.type==="oldBear"&&!P.flying&&!P.jumpDive&&bearStyle()==="reach"&&bearCounter(m,"reach")?57:0;
  if(d>=P.r+m.r+reach+extra)continue;
  const theta=d>.001?Math.atan2(m.y-P.y,m.x-P.x):facing;
  const angle=Math.atan2(Math.sin(theta-facing),Math.cos(theta-facing));
  const overlap=hitboxesOverlap(P,m,d);
  if((rear||!overlap)&&Math.abs(angle)>=arc)continue;
  const crowPreyDive=P.type==="crow"&&P.flying&&P.flightAltitude<=48&&["rat","rabbit"].includes(m.type)&&!m.strongBoss&&Math.abs((P.groundZ||0)-(m.groundZ||0))<22;
  const diveContact=aerialContact===m&&P.jumpTime>0&&P.jumpDive&&Math.abs((P.groundZ||0)-(m.groundZ||0))<22;
  if(!diveContact&&!crowPreyDive&&Math.abs((P.jumpHeight||0)-(m.groundZ||0))>=22)continue;
  // A city-sized target can reach around a building without its center being
  // visible. Test cover only up to the actual near edge of its melee hitbox.
  // A minimum local segment still rejects attacking through an adjacent wall
  // when standing within the boss radius, while ordinary animal rules stay put.
  let touch=null;
  if(m.worldEndBoss&&m.type==="worldEnd"){
   const strike=Math.min(d,Math.max(P.r+3,d-m.r+5));
   touch={x:P.x+Math.cos(theta)*strike,y:P.y+Math.sin(theta)*strike};
   if(lineBlocked(P,touch))continue;
  }else if(!(overlap&&P.groundZ>0&&P.groundZ===m.groundZ)&&lineBlocked(P,m))continue;
  contacts.push({m,theta,crowPreyDive,gap:Math.max(0,d-m.r),touch});
 }
 if(!precise||contacts.length<2)return contacts;
 return [contacts.find(c=>c.m===aerialContact)||contacts.reduce((a,b)=>a.gap<=b.gap?a:b)];
}
function resolveAttack(aerialContact=null){
 if(mode!=="play"||!P.pendingStrike)return;
 P.pendingStrike=false;P.swing=.18;let hit=0;const stealthHit=P.ambushStrike;P.ambushStrike=false;
 const step=P.rushActiveStep||1,motion=combatMotion(P.type,step);
 const wolfCharge=P.type==="wolf"&&P.chargeStrike;
 emitCombatFX("normal",P.type,P.jumpDive&&motion==="hind"?"aerial":"melee",P.x,P.y,P.dir,step===5?1.3:1,step,P.r);
 breakFirstGearCrate();
 for(const {m,theta,crowPreyDive,touch} of meleeContacts(aerialContact,motion)){
   const foxBurst=P.type==="fox"&&P.abilityTime>0;
   const dive=P.jumpDive;
    const silentHit=stealthHit&&ambushTarget===m;
     const downwindStrike=silentHit&&downwindAmbushTarget===m;
     const airProfile=dive&&aerialPounceState.get(P)?.active?AERIAL_POUNCE_PROFILES[P.type]:null;
     const bonus=(foxBurst?1.4:1)*(silentHit?(downwindStrike?1.75:1.55)*traitEffect("oneEyedWolf",1):1)*(dive?1.4:1)*(airProfile?.power||1)*(wolfCharge?1.6+Math.min(.45,(P.level-1)*.06):1)*(P.rushActiveStep===5?traitEffect("giantLion",1):1);
   // Species-specific attacks follow natural hunting behavior instead of cosmetic labels.
   const small=!!species[m.type]?.prey&&["rat","rabbit","frog","pigeon","crow","snake"].includes(m.type);
   const manulAmbush=P.type==="manul"&&silentHit;
   const foxPreySnap=P.type==="tibetanFox"&&small&&P.abilityTime>0;
   const billStrike=P.type==="shoebill"&&P.beakStrike;
   const speciesPower=(manulAmbush?(small?2.05:1.55):1)*(foxPreySnap?1.58:1)*(billStrike?(small?2.24:1.85):1)*(P.type==="crocodile"&&[3,5].includes(P.rushActiveStep)?1.21:1)*(P.type==="rhino"&&P.rushActiveStep===5?1.28:1)*(P.type==="gorilla"&&P.rushActiveStep===5?1.17:1)*(P.type==="badger"&&P.rushActiveStep===5&&!dive?1.58:1);
   const rawDamage=Math.max(1,Math.round(P.damage*rainStrength(P.type)*RUSH_POWER[P.rushActiveStep||1]*bonus*speciesPower*rnd(.86,1.16)));
   // Armadillos react to the first strike by curling into a timed defensive shell.
   // A committed aerial ambush can crack the shell; ordinary rush hits cannot.
   const shellGuard=m.type==="armadillo"&&(m.shellUntil||0)>elapsed&&!dive&&!silentHit;
   const quillGuard=m.type==="hedgehog"&&(m.quillUntil||0)>elapsed&&!dive&&!silentHit;
   const armored=m.type==="rhino"&&!silentHit&&!dive&&!wolfCharge&&Math.cos(theta-(m.dir||0))<-.2;
   const bossHide=(m.strongBoss&&!silentHit&&!dive&&!wolfCharge)?0.84:1;
   const damage=weaponHitDamage(m,Math.max(1,Math.round(rawDamage*(armored?.48:1)*(shellGuard?.36:1)*(quillGuard?.52:1)*bossHide*(COMBAT_LEVELS?.outgoing(m.type,P.level)||1))),true);
   m.hp-=damage;hurtVoice(m,damage);if(P.type==="penguin"&&m.hp>0)queuePenguinBeak(m,.17,4);
   if(armored)label(m.x,m.y-m.r-44,"正面の厚い皮で軽減","#dfd6c5");
   if(shellGuard)label(m.x,m.y-m.r-40,"丸まって防御！","#d9c7a5");
   if(quillGuard)label(m.x,m.y-m.r-40,"針で防御！","#f5e3ad");
   if(m.type==="hedgehog"&&m.hp>0){
    m.quillUntil=Math.max(m.quillUntil||0,elapsed+1.8);
    m.quillPose=1;
    if(!silentHit&&!dive&&dist(P,m)<P.r+m.r+25&&P.inv<=0&&(P.jumpHeight||0)<22&&!lineBlocked(P,m)){
     const thorns=Math.max(2,Math.round(4*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
     P.hp=Math.max(0,P.hp-thorns);hurtVoice(P,thorns);P.inv=.38;P.lastCombatAt=elapsed;
     m.swing=Math.max(m.swing||0,.27);
     label(P.x,P.y-30,"接触した針の反撃 -"+thorns,"#ffdbab");playEffect("damage");
    }
   }
   if(m.type==="armadillo"&&m.hp>0){
    m.shellUntil=Math.max(m.shellUntil||0,elapsed+2.1);
    m.shellPose=1;m.shellCounterReady=true;
   }
   if(foxBurst)P.abilityTime=0;
   // A creature that was physically hit remembers the attack even when it
   // could not see the player before the strike (behind, fog or night).
   m.flash=.16;m.alert=Math.max(3,m.alert||0);m.lastX=P.x;m.lastY=P.y;
   m.reactiveUntil=Math.max(m.reactiveUntil||0,elapsed+2.3);
   m.search=0;if(!species[m.type].prey)m.flee=0;
   const badgerRake=P.type==="badger"&&P.rushActiveStep===5&&!dive;
   if(badgerRake&&m.hp>0&&!m.strongBoss&&!lineBlocked(P,m)){
    m.stun=Math.max(m.stun||0,species[m.type]?.prey?.68:.43);
    m.staggerGuard=Math.max(m.staggerGuard||0,.65);
    label(m.x,m.y-m.r-35,"地面を掻く爪撃！","#f1d4a3");
    blood(m.x,m.y,"#bd9a6a",5,48);
   }
   const heavy=silentHit||dive||wolfCharge||P.beakStrike||P.rushActiveStep===5;
   const gap=COMBAT_LEVELS?.gap(m.type,P.level)||0;
   const bossBroken=m.strongBoss?bossPoiseBreak(m,damage,heavy):false;
   const disrupt=m.strongBoss?bossBroken:!armored&&!shellGuard&&(COMBAT_LEVELS?
    COMBAT_LEVELS.canInterrupt(m.type,P.level,heavy,m.staggerGuard<=0,species[m.type].prey):
    (species[m.type].prey||m.staggerGuard<=0||silentHit||dive));
    if(disrupt){
     if(m.strongBoss&&m.signature){
      m.signature=null;m.signatureCooldown=Math.max(m.signatureCooldown||0,3.0);
      label(m.x,m.y-m.r-41,"固有技を阻止！","#befbd6");
     }
     m.windup=0;m.chargeTime=0;m.swing=0;
     m.stun=traitEffect("giantGorilla",m.strongBoss?.54:P.beakStrike?.92:silentHit?.70:dive?.56:P.type==="wolf"?.40:P.type==="cat"?.16:.24);
     m.staggerGuard=species[m.type].prey?0:1.15;m.attack=Math.max(m.attack,m.strongBoss?.40:.22);
     if(m.strongBoss)label(m.x,m.y-m.r-42,"体勢を崩した！","#bee6cf");
    }else if(!m.strongBoss&&gap<3)m.stun=Math.max(m.stun,.035);
    // Repeated light attacks cannot freeze a stronger hunter behind its
    // cooldown. It still signals a full windup before the retaliatory hit.
    if(!m.strongBoss&&!species[m.type].prey&&gap>=1&&m.hp>0&&
       m.windup<=0&&m.chargeTime<=0&&m.stun<=0){
     const recovery=COMBAT_LEVELS?.retaliationWindow(m.type,P.level);
     if(recovery!==null&&recovery!==undefined)m.attack=Math.min(m.attack||0,recovery);
    }
    hit++;
    const guarded=armored||shellGuard||quillGuard;
    const contactX=touch?.x??(m.x-Math.cos(theta)*m.r*.58),contactY=touch?.y??(m.y-Math.sin(theta)*m.r*.58);
    emitCombatFX("hit",P.type,guarded?"guard":"melee",contactX,contactY,theta,heavy?1.25:.86,step,m.r,m.groundZ||0);
    m.hitBearing=theta;m.hitRecoilUntil=elapsed+.16;
   
    if(species[m.type].prey&&m.hp>0)provokePreyAfterPlayerHit(m);
     if(silentHit){showHuntCinematic(m.hp<=0);label(m.x,m.y-m.r-37,downwindStrike?"風下からの奇襲！":"奇襲成功！","#bdf9c7");blood(m.x,m.y,"#c7f3b7",8,90);if(downwindStrike&&m.hp<=0)m.windStalkReward=true;}
    if(dive){label(m.x,m.y-m.r-51,"飛びかかり！","#ffe1a3");blood(m.x,m.y,"#ffe1a3",9,84)}
   blood(m.x,m.y,m.hp>0?"#f7c77c":"#c65b4f",12,155);label(m.x,m.y-28,"-"+damage,"#ffe5b4");
   const knock=((P.type==="wolf"?17:P.type==="cat"?3:P.type==="elephant"?28:P.type==="rhino"?24:P.type==="gorilla"?17:P.type==="crocodile"?12:P.type==="lion"?12:8)+(P.rushActiveStep===5?16:P.rushActiveStep===4?4:0)+(wolfCharge?39:0))*traitEffect("giantBuffalo",1);
   const pushResistance=m.strongBoss?(bossBroken?.48:.07):(COMBAT_LEVELS?.knockback(m.type,P.level)||1);
   move(m,Math.cos(theta)*knock*pushResistance,Math.sin(theta)*knock*pushResistance);
   if(P.type==="wolf"&&m.hp>0)label(m.x,m.y-m.r-28,"よろめき","#ffe0a6");
   if(P.type==="manul"&&manulAmbush)label(m.x,m.y-m.r-54,"低姿勢の伏撃！","#e7e1c6");
   if(P.type==="tibetanFox"&&foxPreySnap)label(m.x,m.y-m.r-54,"小動物への急襲！","#f7daaf");
   if(P.type==="shoebill"&&billStrike)label(m.x,m.y-m.r-54,"嘴の高速突き！","#c8eced");
   if(m.hp<=0){
    kill(m);
    if(crowPreyDive){
     P.hunger=clamp(P.hunger+Math.min(22,m.type==="rabbit"?22:13),0,100);
     P.hp=clamp(P.hp+Math.min(9,m.type==="rabbit"?9:5),0,P.maxHp);
     label(P.x,P.y-44,"空中捕食！ 満腹・生命回復","#c6f4b1");
     syncHUD();saveAuto();
    }
   }
 }
 if(!hit){
  const facing=P.dir+(motion==="hind"&&!P.jumpDive?Math.PI:0);
  const reach=(P.type==="shoebill"||P.type==="crocodile"?92:P.type==="elephant"?112:P.type==="cat"?48:58)+(step===5?18:0);
  const amount=Math.max(1,Math.round(P.damage*rainStrength(P.type)*RUSH_POWER[step]*(P.type==="crocodile"?1.18:1)));
  const sea=window.WildMarine?.strikePlayerTarget(P,elapsed,{facing,reach,arc:["beak","tongue","jaw"].includes(motion)?.82:1.16,damage:amount,lineBlocked});
  if(sea){
   const en=window.WildI18n?.locale==="en";
   const names=en?{fish:"Fish",shark:"Shark",crab:"Giant crab",eel:"Electric moray",jelly:"Giant jellyfish",octopus:"Reef octopus",whale:"Whale",worm:"Sandworm"}:{fish:"小魚",shark:"サメ",crab:"巨大ガニ",eel:"電撃ウツボ",jelly:"巨大クラゲ",octopus:"岩礁ダコ",whale:"クジラ",worm:"サンドウォーム"};
   const catchFood=sea.killed&&(sea.kind==="fish"||sea.kind==="crab"||sea.kind==="octopus");
   if(catchFood){
    carcasses.push({x:sea.x,y:sea.y,r:sea.kind==="fish"?11:13,type:"meat",seaCatch:sea.kind,
     amount:sea.kind==="fish"?7:sea.kind==="octopus"?18:12,ttl:48,phase:sea.theta});
   }
   label(sea.x,sea.y-34,names[sea.kind]+(catchFood?(en?" caught · Action to eat":" を捕まえた・○で食べる"):
    sea.killed?(en?" defeated":" 撃破"):" -"+(sea.applied??amount)),catchFood?"#c2f5dc":"#ffda93");
   emitCombatFX("hit",P.type,"melee",sea.x,sea.y,sea.theta,sea.killed?1.25:.86,step,16);
   blood(sea.x,sea.y,sea.kind==="worm"?"#dcba86":"#b2e4ed",sea.killed?11:6,90);
   P.lastCombatAt=elapsed;hit=1;
  }
 }
 if(hit){
  shake=Math.max(shake,P.jumpDive||step===5?6:motion==="beak"||motion==="tongue"?2:4);
  const sound=motion==="jaw"?"bite":motion==="claw"?"rake":motion==="beak"||motion==="tongue"?"tapStrike":"impact";
  playEffect(sound,{volume:.14,rate:step===5?.87:1});
 }else{playEffect("attack",{volume:.15})}
 const aerial=aerialPounceState.get(P);
 if(aerial?.active){aerial.active=false;aerial.spent=true;}
 P.jumpDive=false;P.jumpAmbush=false;P.chargeStrike=false;P.beakStrike=false;ambushTarget=null;
 if(P.type==="crow"&&crowSwoopState.get(P)?.struck){
  // Climb back into glide rather than forcing a ground landing after one hit.
  crowSwoopState.delete(P);P.flightLanding=false;P.flightLandingWarned=false;
 }
 if(P.rushActiveStep===5){P.rushWindow=0;P.rushQueued=false;}
}
// A full combat kill is the ONLY authoritative unlock for a highland cache.
// The original dead/released roster and meat systems remain independent.
function recordWeaponScrapGuardianDefeat(m){
 if(!m?.salvageCacheId||m.hp>0)return false;
 const cache=weaponScraps.find(q=>q.id===m.salvageCacheId&&q.guardState==="engaged");
 if(!cache)return false;
 const before=Number(cache.siegeDefeated)||0,total=Math.max(1,Number(cache.siegeTotal)||1);
 const others=mobs.filter(q=>q&&q!==m&&q.hp>0&&q.salvageCacheId===cache.id);
 cache.siegeDefeated=Math.min(total,before+1);
 const outstanding=Math.max(0,total-cache.siegeDefeated);
 if(others.length||outstanding>0){
  // A resumed three-guardian siege can have only one spawned replacement.
  // The saved defeat quota, not the number of currently loaded NPCs,
  // decides when the real cache is unlocked.
  // Only an actual recorded kill counts. Other living guards still defend
  // the exact same physical drop, even after moving away or reloading.
  if(saveAuto()){
   if(!others.length){cache.guardState="pending";cache.guardianAwake=false;cache.guardRetryAt=elapsed+2;}
   notify("番人撃破！ 残り"+Math.max(others.length,outstanding)+"体を倒すとガラクタ解放",3);
   return true;
  }
  cache.siegeDefeated=before;
  cache.guardState="engaged";cache.guardianAwake=true;
  notify("番人撃破の保存に失敗。討伐記録は保留",3);
  return false;
 }
 cache.guardState="cleared";cache.guardianAwake=true;
 if(saveAuto()){
  notify("番人を全員撃破！ ガラクタを回収できる",3);
  return true;
 }
 cache.guardState="engaged";cache.siegeDefeated=before;
 notify("番人討伐の保存に失敗。ガラクタは保護し、再挑戦可能にします",3);
 return false;
}
function checkCombatLevelUp(){
 if(!P||P.hp<=0||mode!=="play"||P.level>=1000||P.xp<P.nextXp)return false;
 P.xp-=P.nextXp;P.level++;P.nextXp=COMBAT_LEVELS.xpThreshold(P.level);P.combatXpVersion=2;
 mode="upgrade";show("upgrade");playEffect("level");return true;
}
function awardCombatXp(amount){
 if(!P||P.hp<=0||!Number.isFinite(amount)||amount<=0)return false;
  P.xp+=amount;
  if(P.squadIndividualId&&window.WildSquad?.addXp){
   // One hunt awards XP to all living individuals. Apply each individual's earned
   // levels to real actors immediately, not just the saved roster or gacha screen.
   const roster=window.WildSquad.addXp(amount);
   for(const member of roster?.members||[]){
    const actor=member.id===P.squadIndividualId?P:mobs.find(q=>q.squadIndividualId===member.id&&q.hp>0);
    if(!actor)continue;
    const previous=Math.max(1,Math.floor(actor.squadGrowthLevel||1));
    const next=Math.max(previous,Math.floor(member.level||1));
    const gained=next-previous;
    if(gained>0){
     const ratio=actor.hp/Math.max(1,actor.maxHp);
     actor.maxHp=Math.round(actor.maxHp*(1+.045*gained));
     actor.hp=Math.max(1,Math.min(actor.maxHp,Math.round(actor.maxHp*ratio)));
     if(actor===P){
      actor.damage=Math.round(actor.damage*(1+.025*gained)*100)/100;
      actor.speed=Math.round(actor.speed*(1+.012*gained)*100)/100;
     }else{
      actor.squadAttackIV=(member.iv?.attack||1)*(1+.025*(next-1));
      actor.squadSpeedIV=(member.iv?.speed||1)*(1+.012*(next-1));
     }
    }
    actor.squadGrowthLevel=next;
    actor.squadLevel=next;
   }
  }
 return true;
}
function kill(m){
 // A defeated entity grants exactly one carcass, trophy, XP reward and bestiary entry.
 if(!m||m.hp>0||m._killRegistered)return;
 m._killRegistered=true;
 recordWeaponScrapGuardianDefeat(m);
 if(!debugTutorialSession)window.WildBestiary?.recordKill(m.type);
 if(species[m.type]?.prey)window.WildFirstSteps?.event?.("hunt");
 kills++;window.WildTrophies?.record?.("hunt",{kills},notify);
 // Hunting grants XP and materials, but never additional animal tickets.
 window.WildTrophies?.record?.("kill",{type:m.type,region:regionAt(m.x,m.y),boss:!!m.strongBoss},notify);
 P.combo=P.comboTimer>0?P.combo+1:1;P.comboTimer=4.5;
 const remains=animalRemains(m);
 if(isAquaticStrong(m)){
  const bank=nearestDryBank(m.x,m.y,Math.min(m.r,30));
  if(bank){remains.x=bank.x;remains.y=bank.y;}
 }
 carcasses.push(remains);
 recordSealGuardianDefeat(m);
 if(m.worldEndBoss&&m.type==="worldEnd"){
  if(window.WildWorldEnd?.defeat?.(m,Math.floor(elapsed/120))){
   finaleStateCache={stamp:-Infinity,data:null};
   worldEventJournal.push({year:Math.floor(elapsed/120),at:Date.now(),kind:"world-end-defeated",
    label:"この世の終わりを討伐。100年間の生存世界を守り抜いた"});
   worldEventJournal=worldEventJournal.slice(-40);persistWorldChronicle();
   window.WildTrophies?.record?.("world-end-defeated",{year:Math.floor(elapsed/120)},notify);
   notify("最終目標達成！ この世の終わりを討伐した",6);
  }else notify("最終ボスの討伐記録を保存できません。バックアップを確認してください");
 }
 if(m.strongBoss){
  strongTrophies[m.type]=(Number(strongTrophies[m.type])||0)+1;
  const material=STRONG_NAMES[m.type]||m.type;
  label(m.x,m.y-m.r-65,"希少素材 "+material+" +1","#ffd68c");
  notify("強敵を討伐："+material+"の希少素材を獲得");
 }
 const windDNA=m.windStalkReward?Math.max(1,Math.round(species[m.type].xp*.25)):0;
  const earnedDNA=COMBAT_LEVELS.huntXp(m.type,P.level,species[m.type].xp,!!(m.strongBoss||m.worldEndBoss))+windDNA;
  awardCombatXp(earnedDNA);
  label(m.x,m.y-50,"+"+earnedDNA+" DNA"+(windDNA?"（風下狩猟）":""),"#9aeac7");
 checkCombatLevelUp();
 if(kills===3||kills===9)notify("狩猟成功 / 食物連鎖が変化する");
 checkMission();
 if(m.strongBoss&&!debugTutorialSession&&window.WildBossRoster?.LABELS?.[m.type]){
  // Persist a real defeat and its pending choice, including while leveling up.
  const sourceId=[m.type,Math.round(m.x),Math.round(m.y),Math.round(elapsed*1000),
   Math.round((m.maxHp||0)*100)].join(":");
  pendingBossRecruit={type:m.type,sourceId};
  saveAuto();
  window.WildBossRoster?.queueOffer?.(pendingBossRecruit);
 }
}
let pendingBossRecruit=null;
function presentQueuedBossRecruit(){
 if(!pendingBossRecruit||mode!=="play")return;
 const info=pendingBossRecruit;pendingBossRecruit=null;
 saveAuto();mode="boss-offer";resetControls();
 if(!window.WildBossRoster?.showOffer?.(info))mode="play";
}
window.addEventListener("wild-boss-offer-closed",()=>{
 if(mode==="boss-offer"){mode="play";resetControls();saveAuto()}
});

function catWallContact(){
 if(!P||P.type!=="cat")return null;
 let best=null,distance=Infinity;
 for(let i=0;i<buildings.length;i++){
  const b=buildings[i];
  if(P.wallKicks>0&&P.wallKickLast===i)continue;
  if((P.groundZ||0)>0&&roofAt(P.x,P.y)>0)continue;
  const x=clamp(P.x,b.x,b.x+b.w),y=clamp(P.y,b.y,b.y+b.h);
  let dx=P.x-x,dy=P.y-y,d=Math.hypot(dx,dy);
  if(d>P.r+29||d>=distance)continue;
  if(d<.001){
   const edges=[[Math.abs(P.x-b.x),-1,0],[Math.abs(P.x-(b.x+b.w)),1,0],[Math.abs(P.y-b.y),0,-1],[Math.abs(P.y-(b.y+b.h)),0,1]];
   edges.sort((a,b)=>a[0]-b[0]);dx=edges[0][1];dy=edges[0][2];d=1;
  }
  best={nx:dx/d,ny:dy/d,id:i};distance=d;
 }
 return best;
}
function catWallKick(){
 if(!P||P.type!=="cat"||P.jumpTime<=0||P.wallKickLock>0||P.fallTime>0)return false;
 const limit=Math.min(5,2+Math.floor((P.level-1)/2))+(P.abilityTime>0?1:0);
 if(P.wallKicks>=limit)return false;
 const wall=catWallContact(),cost=P.abilityTime>0?8:11;
 if(!wall||P.sp<cost)return false;
 const axes=getAxes(),want=Math.hypot(axes.x,axes.y);
 const ux=want>.18?axes.x:Math.cos(P.dir),uy=want>.18?axes.y:Math.sin(P.dir);
 const dot=ux*wall.nx+uy*wall.ny;
 const tx=ux-dot*wall.nx,ty=uy-dot*wall.ny;
 let vx=wall.nx*.79+tx*.85,vy=wall.ny*.79+ty*.85;
 const mag=Math.hypot(vx,vy)||1;vx/=mag;vy/=mag;
 if(!collides(P.x+wall.nx*5,P.y+wall.ny*5,P.r,P)){P.x+=wall.nx*5;P.y+=wall.ny*5;}
 P.sp-=cost;P.wallKicks++;P.wallKickLast=wall.id;P.wallKickLock=.15;
 P.wallKickTime=.43;P.wallKickDir=Math.atan2(vy,vx);P.dir=P.wallKickDir;
 P.jumpFromHeight=Math.max(0,P.jumpHeight-(P.groundZ||0));
 P.jumpPower=92+Math.min(32,(P.level-1)*4)+(P.abilityTime>0?20:0);
 P.jumpDuration=.46;P.jumpTime=P.jumpDuration;
 P.jumpRemaining=145+Math.min(85,(P.level-1)*10)+(P.abilityTime>0?42:0);
 P.jumpSpeed=P.jumpRemaining/P.jumpDuration;P.jumpDir=P.wallKickDir;
 P.jumpCD=.12;P.vx=0;P.vy=0;P.hidden=false;P.revealTimer=.9;
 P.noiseBurst=Math.max(P.noiseBurst,.9);
 blood(P.x,P.y,"#e4edc1",9,70);playEffect("jump");
 if(P.wallKicks===1||P.wallKicks===limit)label(P.x,P.y-28,P.wallKicks===limit?"連続壁蹴り！":"三角飛び！","#dbf8c6");
 return true;
}

function resolveShoebillStomp(){
 if(!P||P.type!=="shoebill"||mode!=="play"||isControlBlocked()||P.hp<=0)return 0;
 let count=0;
 for(const m of mobs){
  if(m.hp<=0||m.companion||Math.abs((P.groundZ||0)-(m.groundZ||0))>23)continue;
  // A stomp is a physical landing, not a ranged or homing strike.
  if(dist(P,m)>P.r+m.r+12||lineBlocked(P,m))continue;
  const damage=specialHit(m,1.22,m.strongBoss?.12:.50,20,"踏みつけ");
  if(damage>0){count++;emitCombatFX("stomp","shoebill","slam",m.x,m.y,P.dir,.95,4,m.r);}
  if(count>=2)break;
 }
 if(count){P.swing=Math.max(P.swing||0,.25);P.shoebillSwingTime=.28;shake=Math.max(shake,4);playEffect("impact",{volume:.24});}
 return count;
}
function resolveFrogLanding(){
 if(!P||!["giantTreeFrog","pacmanFrog"].includes(P.type)||!P.pendingStrike||!P.jumpDive)return 0;
 let count=0;const range=P.type==="pacmanFrog"?24:18;
 // Landing is one committed strike, not a stomp plus a second invisible normal hit.
 P.pendingStrike=false;P.jumpDive=false;
 for(const m of mobs){
  if(m.hp<=0||m.companion||Math.abs((P.groundZ||0)-(m.groundZ||0))>24||dist(P,m)>P.r+m.r+range||lineBlocked(P,m))continue;
  if(specialHit(m,P.type==="pacmanFrog"?.65:.58,.24,16,"跳躍踏みつけ")>0){count++;emitCombatFX("stomp",P.type,"foot",m.x,m.y,P.dir,.9,4,m.r);}
  if(count>=3)break;
 }
 if(count){shake=Math.max(shake,5);playEffect("impact",{volume:.26});}
 return count;
}
function leapPounce(){
 if(!P||mode!=="play"||P.jumpTime<=0||!AERIAL_POUNCE_PROFILES[P.type]||
    aerialPounceState.get(P)?.spent||aerialPounceState.get(P)?.active)return false;
 if(P.pendingStrike)return armAerialPounce();
 attack();
 return !!aerialPounceState.get(P)?.active;
}
function jump(){
 if(mode!=="play"||!P||isControlBlocked())return false;
 if(FLYING_PLAYABLES.has(P.type)){
  if(P.flying){
   if(P.type==="crow")crowSwoopState.delete(P); // Explicit landing/climb overrides the hunt.
   // Pressing jump during descent permits a fresh climb when the landing
   // zone is blocked and the bird has regained enough stamina.
   if(P.flightLanding&&P.sp>=18){
    P.sp-=10;P.flightLanding=false;P.flightLandingWarned=false;return true;
   }
   P.flightLanding=true;return true;
  }
  if(P.sp<14){notify("飛び立つ持久力が足りない");return false;}
  P.sp-=14;P.flying=true;P.flightLanding=false;P.flightLandingWarned=false;
  P.flightAltitude=42;P.jumpTime=0;P.jumpHeight=(P.groundZ||0)+42;
  P.hidden=false;P.noiseBurst=Math.max(P.noiseBurst||0,.9);playEffect("wing");return true;
 }
 if(playerPaddling(P))return false; // Surface strokes replace land jumping.
 if(P.type==="cat"&&P.jumpTime>0)return catWallKick();
 if(P.jumpTime>0||P.jumpCD>0||P.dashTime>0||P.pounceTime>0||P.fallTime>0||
    (P.pendingStrike&&!AERIAL_POUNCE_PROFILES[P.type]))return false;
 const cat=P.type==="cat",wolf=P.type==="wolf",frog=P.type==="giantTreeFrog"||P.type==="pacmanFrog",cost=traitEffect("giantMoose",cat?14:wolf?22:frog?19:17);
 if(P.sp<cost){notify("持久力不足 / ジャンプできない");return false}
 const axis=getAxes(),moving=Math.hypot(axis.x,axis.y)>.18;
 if(moving)P.dir=Math.atan2(axis.y,axis.x);
 const distance=(cat?109+Math.min(46,(P.level-1)*5):wolf?70:P.type==="shoebill"?165:P.type==="carp"?54:P.type==="giantTreeFrog"?185:P.type==="pacmanFrog"?135:112)*traitEffect("whiteTiger",1);
 P.jumpDuration=cat?.44:wolf?.49:P.type==="carp"?.32:P.type==="shoebill"?.71:frog?.82:.45;
 aerialPounceState.delete(P); // New jump, not a save-data mutation.
 P.jumpTime=P.jumpDuration;P.jumpHeight=P.groundZ||0;
 P.jumpFromHeight=0;P.jumpPower=cat?83+Math.min(20,(P.level-1)*3):wolf?43:P.type==="carp"?37:P.type==="shoebill"?98:P.type==="giantTreeFrog"?171:P.type==="pacmanFrog"?146:58;
 P.logVault=moving?window.WildDisaster?.vault?.(P,P.dir,elapsed/120,distance):null;
 P.jumpRemaining=moving?(P.logVault?.distance||distance):0;P.jumpSpeed=P.jumpRemaining/P.jumpDuration;
 if(P.logVault)P.jumpPower=Math.max(P.jumpPower,P.logVault.height);
 P.jumpDir=P.dir;P.jumpDive=false;P.jumpAmbush=P.hidden&&P.revealTimer<=0;
 P.wallKicks=0;P.wallKickLast=-1;P.wallKickTime=0;
 P.jumpCD=cat?.56:wolf?1.16:frog?.94:.81;P.sp-=cost;
 P.vx=0;P.vy=0;
 P.hidden=false;P.revealTimer=.85;P.noiseBurst=Math.max(P.noiseBurst,.8);
 playEffect("jump");
 if(P.pendingStrike)armAerialPounce();
 else if(AERIAL_POUNCE_PROFILES[P.type]&&
   (heldActions.touchAttack||heldActions.padAttack||keys.has("j")||keys.has(" ")))attack();
 if(AERIAL_POUNCE_PROFILES[P.type]&&
    (keys.has("shift")||keys.has("k")||activeTouchPointers.get("dash-touch")?.size)){
  ++keyboardDashToken;
  if(activeTouchPointers.get("dash-touch")?.size)pounceTouchConsumed=true;
  leapPounce();
 }
 return true;
}
function pounceImpactOnSegment(x0,y0,x1,y1){
 const dx=x1-x0,dy=y1-y0,a=dx*dx+dy*dy;
 if(a<1e-7)return null;
 let nearest=null;
 for(const m of mobs){
  if(m.hp<=0||Math.abs((P.groundZ||0)-(m.groundZ||0))>=22)continue;
  if(Math.cos(Math.atan2(m.y-y0,m.x-x0)-P.pounceDir)<.35)continue;
  const ox=x0-m.x,oy=y0-m.y,r=P.r+m.r+10;
  const b=2*(ox*dx+oy*dy),c=ox*ox+oy*oy-r*r,disc=b*b-4*a*c;
  if(c>0&&disc<0)continue;
  const t=c<=0?0:(-b-Math.sqrt(Math.max(0,disc)))/(2*a);
  if(t<0||t>1||(nearest&&t>=nearest.t))continue;
  const x=x0+dx*t,y=y0+dy*t,point={x,y};
  if(collides(x,y,P.r,P)||!routeClear({x:x0,y:y0},point,P.r)||
     lineBlocked(point,m)||!routeClear(point,m,3))continue;
  nearest={mob:m,x,y,t};
 }
 return nearest;
}
let previewActor=null,previewPrey=null,previewAt=-Infinity;
let downwindAmbushTarget=null;
function pounceCost(){
 return P.type==="wolf"?27:P.type==="cat"?19:22;
}
function pounceTravel(target){
 const maximum=P.type==="manul"?190+Math.min(35,(P.level-1)*3):P.type==="shoebill"?160+Math.min(35,(P.level-1)*3):P.type==="cat"?235+Math.min(75,(P.level-1)*5)
  :P.type==="wolf"?300+Math.min(100,(P.level-1)*8)
  :235+Math.min(65,(P.level-1)*5);
 return (target?clamp(dist(P,target)-(P.r+target.r-2),20,maximum):maximum)*.70*traitEffect("giantBoar",1);
}
function concealedPrey(){
 if(!P.hidden||P.revealTimer>0||P.sp<pounceCost()||P.jumpTime>0||P.dash>0||
    P.pendingStrike||P.pounceTime>0||P.fallTime>0||P.type==="penguin"||P.type==="boar")return null;
 const target=combatAim(.78,345,0,true);
 if(!target||!species[target.type]?.prey||Math.abs((P.groundZ||0)-(target.groundZ||0))>=22)return null;
 const gap=dist(P,target)-P.r-target.r;
 if(gap>=pounceTravel(target)+37||!unawareOfPlayer(target)||!routeClear(P,target,P.r))return null;
 return target;
}
function tryPounceDodge(){
 if(mode!=="play"||!P||isControlBlocked()||P.hp<=0||P.stun>0||P.flying||P.jumpTime>0||P.pounceTime>0||P.fallTime>0||P.pendingStrike||P.dash>0||P.sp<12)return false;
 const angle=window.WildDodgeCounter?.sidestep?.(P,elapsed,getAxes());
 if(!Number.isFinite(angle))return false;
 P.sp-=12;P.dash=.36;P.pounceDir=angle;P.pounceDuration=.18;P.pounceTime=.18;
 P.pounceRemaining=64;P.evadingPounce=true;P.chargeStrike=false;P.hidden=false;
 playEffect("evade",{volume:.17});return true;
}
function dash(){
 if(mode!=="play"||!P||isControlBlocked())return false;
 if(playerPaddling(P))return false;
 if(tryPounceDodge())return true;
 if(P.jumpTime>0&&AERIAL_POUNCE_PROFILES[P.type])return leapPounce();
 if(P.jumpTime>0||P.pounceTime>0||P.fallTime>0||P.pendingStrike||P.dash>0)return false;
 if(P.type==="penguin"){
  const cost=22;
  if(P.sp<cost){notify("持久力不足 / 滑走できない");return false;}
  const target=combatAim(.82,225);
  P.sp-=cost;P.dash=.59;P.attackAction=.52;P.specialVisual=.63;
  P.pendingStrike=false;P.rushQueued=false;
  startPhysicalRush("penguin",{power:SPECIES_SPECIALS.penguin.power*.84},target);
  P.bellySlide=.79;P.flipperStrike=.33;P.beakVisual=.14;
  P.noiseBurst=Math.max(P.noiseBurst||0,.95);
  emitCombatFX("special","penguin","body",P.x,P.y,P.dir,.72,0,P.r);animalVoice(P,"attack",1);
  playEffect("impact",{volume:.21});
  notify("滑走頭突き → くちばし高速連撃！");
  return true;
 }
 const cost=pounceCost();
 if(P.sp<cost){notify("持久力が足りない");return false}
 const axis=getAxes();if(Math.hypot(axis.x,axis.y)>.15)P.dir=Math.atan2(axis.y,axis.x);
 const target=combatAim(.78,345);
 const angle=target?Math.atan2(target.y-P.y,target.x-P.x):P.dir;
 const travel=pounceTravel(target);
 P.evadingPounce=false;
 ambushTarget=target&&unawareOfPlayer(target)?target:null;
 downwindAmbushTarget=ambushTarget&&isDownwindStalk(ambushTarget)?ambushTarget:null;
 P.dir=angle;P.sp-=cost;P.dash=P.type==="cat"?.65:P.type==="wolf"?1.3:.88;P.chargeStrike=P.type==="wolf";
 P.pounceDir=angle;P.pounceDuration=P.type==="wolf"?.37:P.type==="cat"?.31:.30;
 P.pounceTime=P.pounceDuration;P.pounceRemaining=travel;
 P.vx=0;P.vy=0;P.atk=Math.max(P.atk,P.rate);
 // Boar dash deals damage at physical contact instead of a delayed bite.
 P.windup=P.type==="boar"?0:P.pounceDuration+.04;
 P.pendingStrike=P.type!=="boar";P.jumpDive=P.type!=="boar";
 P.ambushStrike=P.type!=="boar"&&!!ambushTarget; // No phantom follow-up hit after a boar ram.
 P.hidden=false;P.revealTimer=1.1;
 P.noiseBurst=Math.max(P.noiseBurst,1.2);animalVoice(P,"attack",1);playEffect(P.type==="wolf"?"impact":"attack");
 return true;
}
function upgradeDen(){
 if(mode!=="play")return false;
 if(P.jumpTime>0||P.pounceTime>0||P.fallTime>0){notify("巣に着地してから強化");return false}
 if(!atDen()){notify("巣の中心に近づいて○長押しで強化");return false}
 if(denLevel>=DEN_MAX_LEVEL){notify("巣は最大LV3まで成長済み");return false}
 const cost=DEN_COSTS[denLevel+1];
 if(denStash<cost){notify("巣の成長には備蓄 "+cost+"pt必要（あと"+(cost-denStash)+"pt）");return false}
 // The stockpile is an unlock requirement, not a consumable upgrade currency.
 // Commit the shared shelter level first: a failed write must not unlock a
 // temporary LV3 or leave the legacy level ahead of the authoritative pantry.
 const previousLevel=denLevel;
 denLevel++;
 if(!saveDenStash()){
  denLevel=previousLevel;
  notify("巣の強化を保存できません。備蓄と巣のレベルは維持しました");
  syncHUD();return false;
 }
 saveDenLevel();
 const heirReady=denLevel===2&&denHeirOffer(window.WildSquad?.lineageState?.(P.squadIndividualId),denLevel,true,debugTutorialSession);
 if(heirReady)notify(starterText("巣LV2！ 子を育てられます。○で巣を開く。食料はそのまま。","Den Lv. 2! Open the den (○) to raise young. Food is kept."),5);
 else notify("巣 LV"+denLevel+"！ 食料は消費せず残ります。上限 "+denCapacity()+"pt");
 checkMission();saveAuto();syncHUD();return true;
}
// Heavy meat slows travel and raises sprint fatigue until deposited or eaten.
function carriedFoodBurden(carry,actor){
 if(!carry||!Number.isFinite(Number(carry.amount))||Number(carry.amount)<=0)return 0;
 const mass=Math.max(0,Number(carry.amount));
 const capacity=Math.max(12,(Number(actor?.r)||14)*1.65+Math.min(16,Math.max(0,(Number(actor?.level)||1)-1)*1.5));
 return Math.min(1,Math.max(0,(mass-8)/Math.max(18,capacity)));
}
function spiritCook(offer){
 if(P.spirit?.kind!=="chef"||P.spirit.pot&&!offer||P.jumpTime>0||P.pounceTime>0||P.fallTime>0)return false;
 let food=P.carry;
 if(!food){let near=65;for(const f of carcasses){const d=dist(P,f);if(d<near&&foodAtActorLevel(f)&&!lineBlocked(P,f)){food=f;near=d}}}
 if(!food||!["meat","corpse"].includes(food.type)||!(food.amount>0))return false;
 const previous={...food},oldCarry=P.carry,oldSpirit={...P.spirit},index=carcasses.indexOf(food);
 const contests=[];if(index>=0)contestSpecialistKill(food,contests);
 food.amount=Math.max(0,food.amount-12);
 if(!food.amount){if(oldCarry)P.carry=null;else if(food.type==="corpse")toBones(food);else carcasses.splice(index,1)}
 window.WildApparitions.meal(P,offer);
 if(saveAuto()!==true){finishSpecialistContests(contests,false);Object.assign(food,previous);P.carry=oldCarry;P.spirit=oldSpirit;
  if(index>=0&&!carcasses.includes(food))carcasses.splice(index,0,food);notify("保存失敗。肉を戻した");return true}
 finishSpecialistContests(contests,true);notify(offer?"供えた肉を受け取り、料理人が去った":"料理人が肉を鍋へ！ 8秒間、獣から鍋を守れ");syncHUD();return true;
}
function carryFood(){
 if(mode!=="play")return false;
 if(P.jumpTime>0||P.pounceTime>0||P.fallTime>0||(P.jumpHeight||0)>(P.groundZ||0)+20){notify("着地してから運ぶ");return false}
 if((P.groundZ||0)>0&&!atDen()){notify("地上で食草・肉を運ぶ");return false}
 if(P.spirit?.kind==="chef"&&spiritCook(false))return true;
 if(atDen()){
  if(P.carry){
   const kind=foodName(P.carry),value=Math.max(1,Math.round(P.carry.amount*foodBalance(P.carry).stash));
   const added=Math.min(value,denCapacity()-denStash);
   if(added<=0){notify("巣の備蓄が満杯");return false}
   const beforeStores={...denStores},beforeLots=denMeatLots.map(p=>({...p})),beforeCarry={...P.carry};
   denStores[P.carry.type==="berries"?"berries":"meat"]+=added;
   if(P.carry.type!=="berries")denMeatLots.push({animalType:P.carry.animalType||null,points:added});
   syncDenStash();
   if(added>=value)P.carry=null;
   else P.carry.amount=Math.max(.01,Number((P.carry.amount*(1-added/value)).toFixed(2)));
   if(!saveDenStash()){
    denStores=beforeStores;denMeatLots=beforeLots;P.carry=beforeCarry;syncDenStash();
    notify("食料庫を保存できず、持っている食料は維持した");return false;
   }
   // A pantry write alone must not consume carried meat if the world
   // snapshot cannot persist. Restore both sides before another action.
   if(saveAuto()!==true){
    denStores=beforeStores;denMeatLots=beforeLots;P.carry=beforeCarry;syncDenStash();
    if(!saveDenStash())notify("世界セーブ失敗。肉の備蓄を取り消しましたが食料庫の復元保存にも失敗。JSONバックアップを確認してください");
    else notify("世界セーブに失敗したため、肉の備蓄を取り消しました");
    syncHUD();return false;
   }
   checkMission();syncHUD();
   notify(kind+"を備蓄 +"+added+"pt（合計 "+denStash+"pt）");
   if(mission===4)announceObjective();
   return true;
  }
  openDenInventory();return true;
 }
 if(P.carry)return putDownFood();
 let selected=null,nearest=65;
 for(const f of carcasses){const d=dist(P,f);if(foodAtActorLevel(f)&&d<nearest&&!lineBlocked(P,f)){selected=f;nearest=d}}
 if(!selected){notify("運べる食草・肉が近くにない");return false}
 // Defenders react to the actual pickup, not a nearby button press.
 const beforePickup={carry:P.carry,sp:P.sp,amount:selected.amount,index:carcasses.indexOf(selected)};
 if(selected.type==="corpse"){
  const preySize=Number(species[selected.animalType]?.food)||Number(selected.initialAmount)||24;
  // Small animals make more trips; larger bodies and higher levels haul more.
  const carryingLimit=Math.min(78,Math.max(12,Math.round((P.r||14)*1.65+Math.min(16,Math.max(0,(P.level||1)-1)*1.5))));
  const portion=Math.min(carryingLimit,Math.max(12,Math.round(preySize*.43)),Math.max(0,selected.amount-1));
  if(portion<1){notify("死骸に運べる肉が残っていない");return false}
  const effort=Math.max(2,Math.ceil(portion/12));
  if(P.sp<effort){notify("持久力が足りない。少し休んでから肉を運ぶ");return false}
  P.sp-=effort;
  selected.amount-=portion;P.carry={type:"meat",animalType:selected.animalType||null,amount:portion};
 }else{
  P.carry={type:selected.type==="berries"?"berries":"meat",animalType:selected.animalType||null,amount:selected.amount};
  carcasses.splice(carcasses.indexOf(selected),1);
 }
 // Predator claim release and meat pickup must be durable in the same snapshot.
 const contests=[];contestSpecialistKill(selected,contests);
 if(saveAuto()!==true){
  finishSpecialistContests(contests,false);
  P.carry=beforePickup.carry;P.sp=beforePickup.sp;selected.amount=beforePickup.amount;
  if(beforePickup.index>=0&&!carcasses.includes(selected))
   carcasses.splice(Math.min(beforePickup.index,carcasses.length),0,selected);
  notify("保存に失敗したため、肉・食草の持ち上げを取り消しました");
  syncHUD();return false;
 }
  finishSpecialistContests(contests,true);
  notify(foodName(P.carry)+"（"+meatSizeName(P.carry.amount)+"・"+Math.ceil(P.carry.amount)+"）をくわえた。"+(carriedFoodBurden(P.carry,P)>.55?"重い食料で移動が遅くなる。野犬を避けて巣へ":"どの巣でも備蓄可能"));
 if(mission===4)announceObjective();
 syncHUD();return true;
}
function tideFoodVisible(site){return !lineBlocked(P,site);}
function nearTideFood(){return window.WildTideLine?.nearest(P,elapsed,tideFoodVisible);}
function tryTideFood(){
 const r=window.WildTideLine?.forage(P,elapsed,tideFoodVisible,saveAuto);
 if(!r)return false;
 const en=window.WildI18n?.locale==="en";
 if(r.status==="full"){notify(en?"You're already full and rested":"満腹で持久力も十分");return true;}
 if(r.status==="save_error"){notify(en?"Couldn't save; food was not used":"保存できなかったため採取を取り消した");return true;}
 const h=Math.round(r.hunger),sp=Math.round(r.stamina);
 label(P.x,P.y-34,en?"Tide food +"+h+" food / +"+sp+" stamina":"磯の食料 満腹+"+h+" / 持久+"+sp,"#ffe4a3");
 playEffect("collect");syncHUD();return true;
}
function eat(){
 if(mode!=="play")return;
 if((P.jumpHeight||0)>(P.groundZ||0)+20||P.jumpTime>0||P.pounceTime>0||P.fallTime>0){notify("着地してから食べる");return}
 if(P.spirit?.kind==="chef"&&spiritCook(false))return true;
 let c=P.carry||null,near=65,carried=!!c;
 if(!c)for(const f of carcasses){const d=dist(P,f);if(foodAtActorLevel(f)&&d<near&&!lineBlocked(P,f)){near=d;c=f}}
 if(!c){if(tryTideFood())return true;notify("食草・肉が近くにない");return}
 const bite=Math.min(12,c.amount),balance=foodBalance(c);
 if(!(bite>0))return false;
 const before={hunger:P.hunger,hp:P.hp,strongWound:P.strongWound,meals,carry:P.carry,amount:c.amount};
 const beforeWorldFood=carried?null:{...c},beforeWorldFoodIndex=carried?-1:carcasses.indexOf(c);
 const gain=Math.round(bite*balance.satiety*(P.type==="tibetanFox"&&c.type!=="berries"?1.18:1)),heal=Math.round(bite*balance.healing);
 P.hunger=clamp(P.hunger+gain,0,100);P.hp=clamp(P.hp+heal,0,P.maxHp);const woundRelief=sootheStrongWound(bite);meals++;
 if(carried){c.amount=Math.max(0,c.amount-bite);if(c.amount===0)P.carry=null}
 else c.amount=Math.max(0,c.amount-bite);
 // Commit the final corpse/bones and defender AI with the bite, not after autosave.
 const contests=[];
 if(!carried)contestSpecialistKill(c,contests);
 if(!carried&&c.amount===0){
  if(c.type==="corpse")toBones(c);
  else{const index=carcasses.indexOf(c);if(index>=0)carcasses.splice(index,1)}
 }
 if(saveAuto()!==true){
  finishSpecialistContests(contests,false);
  if(beforeWorldFood){
   Object.assign(c,beforeWorldFood);
   if(beforeWorldFoodIndex>=0&&!carcasses.includes(c))carcasses.splice(Math.min(beforeWorldFoodIndex,carcasses.length),0,c);
  }
  P.hunger=before.hunger;P.hp=before.hp;P.strongWound=before.strongWound;meals=before.meals;
  c.amount=before.amount;P.carry=before.carry;
  const hint=worldSaveHint();
  notify(hint?"食事は取り消しました。"+hint:"世界セーブ失敗のため食事を取り消しました。食料と体力を維持しました");syncHUD();return false;
 }
 finishSpecialistContests(contests,true);
 label(P.x,P.y-30,foodName(c)+" 満腹+"+gain+" 生命+"+heal+(woundRelief>0?" 出血緩和":""),"#bfe89e");
 blood(P.x,P.y,"#d6c17f",7,45);playEffect("collect");checkMission();syncHUD();
 window.WildFirstSteps?.event?.("meal");return true;
}
function inheritStrongTrait(type){
 if(mode!=="inventory"||!P||!atDen()||!STRONG_TRAITS[type])return false;
 if(denLevel<2){notify("能力継承には巣LV2が必要");return false;}
 if(P.inheritedTraits?.[type]){notify("この能力は継承済み");return false;}
 const available=Math.max(0,Math.floor(Number(strongTrophies[type])||0));
 if(available<1){notify("必要な希少素材がありません");return false;}
 // Commit the cost and the benefit in the same autosave; the trait cannot be learned twice.
 strongTrophies[type]=available-1;
 P.inheritedTraits={...(P.inheritedTraits||{}),[type]:true};
 if(type==="alpha")P.speed=Math.round(P.speed*1.08);
 else if(type==="oldBear"){P.maxHp+=28;P.hp=Math.min(P.maxHp,P.hp+28);}
 else if(type==="blackPanther")P.damage=Math.round(P.damage*1.12);
 // Eagle and lizard traits are applied in nightVisionProfile/update, not as a one-time stat.
 renderDenInventory();syncHUD();saveAuto();
 notify("能力継承："+STRONG_TRAITS[type].name+"（"+STRONG_TRAITS[type].effect+"）");
 playEffect("level");
 return true;
}
// Explicit recruitment: den meat is spent only after pressing the pantry button.
function companionOfPlayer(){return P?mobs.find(m=>window.WildCompanions?.isAlly?.(m,P.type)):null;}
function recruitCompanion(){
 if(P?.squadIndividualId){notify('編成仲間は巣の空き枠から選べます');return false;}
 if(mode!=="inventory"||!P||!atDen())return false;
 const helper=window.WildCompanions;
 if(!helper||denLevel<2){notify("巣LV2で仲間を迎えられます");return false;}
 if(companionOfPlayer()){notify("仲間はすでに同行中");return false;}
 if(denStores.meat<helper.cost){notify("仲間には肉24ptが必要");return false;}
 if(mobs.length>=WILDLIFE.cap)retireFarCalmAnimal();
 if(mobs.length>=WILDLIFE.cap||mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius).length>=WILDLIFE.localCap){
  notify("周辺の動物が多い。少し時間を置こう");return false;
 }
 const sp=species[helper.speciesFor[P.type]];let spot=null;
 for(const radius of [75,105,140,185,230,280]){
  for(let k=0;k<16;k++){
   const a=(P.dir||0)+k*Math.PI/8,x=P.x+Math.cos(a)*radius,y=P.y+Math.sin(a)*radius;
   if(x<35||y<35||x>WORLD.w-35||y>WORLD.h-35||waterBlocksLand(x,y)||
      collides(x,y,(sp?.r||20)+5)||mobs.some(m=>m.hp>0&&Math.hypot(m.x-x,m.y-y)<(m.r||18)+(sp?.r||20)+12))continue;
   spot={x,y};break;
  }
  if(spot)break;
 }
 if(!spot){notify("巣の周囲に仲間が立てる場所がない");return false;}
 const ally=helper.create(P.type,spot.x,spot.y,species);
 if(!ally)return false;
 // Commit the meat payment before spawning the ally. A failed pantry write
 // must never produce a free companion or silently destroy stored food.
 const beforeStores={...denStores},beforeLots=denMeatLots.map(p=>({...p}));
 denStores.meat-=helper.cost;
 // Meat lot detail must track the paid points, not only the total.
 denMeatLots=normalizeMeatLots(denMeatLots,beforeStores.meat);
 let spent=helper.cost;
 for(let i=denMeatLots.length-1;i>=0&&spent>0;i--){
  const part=denMeatLots[i],used=Math.min(part.points,spent);
  part.points-=used;spent-=used;
  if(part.points<=0)denMeatLots.splice(i,1);
 }
 syncDenStash();
 if(!saveDenStash()){
  denStores=beforeStores;denMeatLots=beforeLots;syncDenStash();
  notify("食料庫を保存できず、仲間の募集を中止しました");
  renderDenInventory();syncHUD();return false;
 }
 mobs.push(ally);
 if(!saveAuto()){
  mobs.splice(mobs.indexOf(ally),1);
  denStores=beforeStores;denMeatLots=beforeLots;syncDenStash();
  if(!saveDenStash())notify("食料庫の復元に失敗しました。JSONバックアップを確認してください");
  else notify("世界セーブに失敗したため、仲間と肉の消費を取り消しました");
  renderDenInventory();syncHUD();return false;
 }
 renderDenInventory();syncHUD();drawMini();
 notify("仲間が加わった！ 一緒に移動し、戦闘を援護する");
 label(ally.x,ally.y-ally.r-26,"仲間になった！","#9eeadf");playEffect("collect");
 return true;
}
let finaleStateCache={stamp:-Infinity,data:null};
function worldFinaleRead(force=false){
 const t=performance.now(),year=Math.floor(elapsed/120);
 if(year<99||debugTutorialSession||window.WildDebugSandbox?.active===true)return null;
 const api=window.WildWorldEnd;
 if(force||t-finaleStateCache.stamp>=650||finaleStateCache.year!==year){
  finaleStateCache={year,stamp:t,data:api?.chapter?.(api.read(),year)||null};
 }
 return finaleStateCache.data;
}
function syncWorldFinaleHUD(){
 const node=$("world-finale-hud"),report=$("world-finale-open");
 if(!node)return;
 const s=mode==="play"?worldFinaleRead():null,en=window.WildI18n?.locale==="en";
 if(node.hidden===!!s)node.hidden=!s;
 const home=s?.kind==="victory"&&atDen();
 if(report){
  if(report.hidden===home)report.hidden=!home;
  const label=en?"Read survival record":"生存の記録を読む";
  if(home&&report.textContent!==label)report.textContent=label;
 }
 const text=s?.kind==="omen"?(en?"Year 99 · Something stirs beneath the city. Check your weapon and food at the den.":"99年｜街の下で何かがうごめく。巣で武器と食料を確かめよう。"):
  s?.kind==="hunt"?(en?"The city is being eaten. Strike while it feeds to stop it growing.":"街が喰われていく。捕食中に攻撃して成長を止めよう。"):
  s?.kind==="victory"?(home?(en?"The den survived. Read the record in the pantry.":"巣は残った。食料庫で生存の記録を読める。"):(en?"The city survived. Return to the den to read the record.":"街は持ちこたえた。巣に帰って、生存の記録を読もう。")):"";
 const phase=s?.kind||"";if(node.dataset.phase!==phase)node.dataset.phase=phase;
 if(node.textContent!==text)node.textContent=text;
}
function syncWorldFinaleRecord(){
 const record=$("world-finale-record");
 if(!record)return;
 const s=worldFinaleRead(true),en=window.WildI18n?.locale==="en";
 const open=s?.kind==="victory"&&atDen();
 record.hidden=!open;
 if(!open){record.textContent="";return;}
 const lineage=window.WildSquad?.lineageState?.(P.squadIndividualId);
 const next=lineage?.child?(en?"Your young is safe at the den.":"子も無事、巣にいる。"):"";
 const gen=lineage?.parent?(en?" · Generation "+lineage.generation:"・第"+lineage.generation+"世代"):"";
 record.textContent=en?"Year "+s.year+gen+" · The city survived. Buildings lost: "+s.buildings+"; street objects lost: "+s.props+". Your den and stores remain. "+next:
  s.year+"年"+gen+"｜街は持ちこたえた。失われた建物 "+s.buildings+"棟、街の物 "+s.props+"点。巣と備蓄は残った。"+next;
}
let denHeirMemo=null;
function denHeirHudOffer(){
 const id=P?.squadIndividualId;
 if(!id||debugTutorialSession||denLevel<2)return false;
 if(!denHeirMemo||denHeirMemo.id!==id||elapsed<denHeirMemo.time||elapsed-denHeirMemo.time>=1){
  denHeirMemo={id,time:elapsed,ready:denHeirOffer(window.WildSquad?.lineageState?.(id),denLevel,true,false)};
 }
 return denHeirMemo.ready;
}
function denHeirOffer(lineage,level,home,testing){
 return !testing&&home&&level>=2&&!!lineage?.parent&&!lineage.already&&!!lineage.space;
}
function renderDenInventory(){
 syncWorldFinaleRecord();
 if(!P)return;
 $("den-inventory-total").textContent="全巣共通 "+denStash+" / "+denCapacity()+"pt";
 // This row extends the requested pantry controls without rearranging HUD or title.
 const meatRow=$("den-row-meat");
 let details=$("den-meat-lots");
 if(!details){
  details=document.createElement("small");details.id="den-meat-lots";
  details.setAttribute("aria-live","off");meatRow.append(details);
 }
 details.textContent="運び込んだ肉：" + denMeatListText();
 let takeButton=$("den-take-meat");
 if(!takeButton){
  takeButton=document.createElement("button");takeButton.type="button";
  takeButton.id="den-take-meat";takeButton.textContent="肉を取り出す";
  takeButton.addEventListener("click",takeMeatFromDen);meatRow.append(takeButton);
 }
 takeButton.disabled=!atDen()||!!P.carry||denStores.meat<=0;
 const trophyText=Object.entries(strongTrophies).filter(([type,count])=>STRONG_NAMES[type]&&Number(count)>0).map(([type,count])=>STRONG_NAMES[type]+"×"+Math.floor(Number(count))).join(" / ");
 $("den-inventory-help").textContent=(atDen()?"食べたい種類を選んでください。選択しなければ減りません。":"巣の外では閲覧のみ。食べるには巣へ戻ってください。")+(trophyText?" 希少素材："+trophyText:"");
 const traitSummary=$("strong-inheritance-summary");
 if(traitSummary)traitSummary.textContent=denLevel<2?"巣LV2で解放。強敵の希少素材を1個消費して能力を継承。":"強敵の希少素材1個で1能力を継承（各能力1回）。";
 for(const btn of document.querySelectorAll("[data-strong-trait]")){
  const type=btn.dataset.strongTrait,trait=STRONG_TRAITS[type];
  if(!trait)continue;
  const learned=!!P.inheritedTraits?.[type],count=Math.max(0,Math.floor(Number(strongTrophies[type])||0));
  btn.textContent=learned?"継承済み":trait.name+"（"+trait.effect+"）｜素材 "+count+"個";
  btn.disabled=learned||denLevel<2||!atDen()||count<1;
  btn.setAttribute("aria-label",trait.name+" "+trait.effect+(learned?" 継承済み":" 必要素材1個、所持"+count+"個"));
 }
 const oldRecruit=$("den-companion-btn")?.closest(".den-food-row");if(oldRecruit)oldRecruit.classList.toggle("hidden",!!P?.squadIndividualId);
  const ally=companionOfPlayer(),allyButton=$("den-companion-btn"),allyStatus=$("den-companion-status");
 if(allyStatus)allyStatus.textContent=ally?"仲間が同行中｜生命 "+Math.ceil(ally.hp)+"/"+ally.maxHp:"巣LV2で肉24ptを使い、同行する仲間を1匹迎えられます。";
 if(allyButton){allyButton.disabled=!atDen()||denLevel<2||denStores.meat<(window.WildCompanions?.cost||24)||!!ally||mobs.length>=WILDLIFE.cap;
  allyButton.textContent=ally?"仲間が同行中":"仲間を迎える（肉24pt）";}
 const canEat=atDen()&&(P.hunger<100||P.hp<P.maxHp||(P.strongWound||0)>0);
 for(const key of ["meat","berries","legacy"]){
  $("den-row-"+key).classList.toggle("hidden",key==="legacy"&&denStores.legacy<=0);
  $("den-qty-"+key).textContent=denStores[key]+"pt";
  $("den-eat-"+key).disabled=!canEat||denStores[key]<=0;
 }
 const lineage=window.WildSquad?.lineageState?.(P.squadIndividualId),group=$("den-lineage"),status=$("den-lineage-status"),button=$("den-lineage-btn");
 if(group)group.classList.toggle("hidden",!lineage?.parent);
 if(status&&button){
  status.textContent=lineage?.child?starterText("子は巣で待っています。親が倒れても、年数・巣・備蓄・預けた武器を継ぎます。","Your young is safe here. On death, they inherit the world year, den, food and stored weapons."):
   lineage?.already?"この個体はすでに子を育てています。":
   denLevel<2?"巣LV2で、この個体の子を育てられます。":
   !atDen()?"巣に戻ると子を育てられます。":
   !lineage?.space?"ストックに空きが必要です。":
   starterText("控え1枠を使います。食料は減りません。親が倒れたら子で続けられます。","Uses one reserve slot, no food. Continue as your young if the parent dies.");
  button.textContent=starterText("子を育てる","Raise young");
  button.disabled=!denHeirOffer(lineage,denLevel,atDen(),debugTutorialSession);
 }
 renderWeaponVault();
}
function prepareLineageAtDen(){
 if(mode!=="inventory"||!P?.squadIndividualId||!atDen()||denLevel<2||debugTutorialSession)return false;
 if(!saveAuto()){notify("セーブを確認できないため、子はまだ育てられません");return false;}
 const result=window.WildSquad?.prepareChild?.(P.squadIndividualId);
 if(!result?.ok){notify(result?.reason||"子を育てられません");return false;}
 denHeirMemo=null;
 notify("子を巣に迎えました。死亡したら同じ世界を継げます");
 renderDenInventory();return true;
}
function openDenInventory(){
 if(mode!=="play"||!P)return false;
 window.__wildSquadAtDen=!!atDen();
 saveAuto();resetControls();mode="inventory";$("den-inventory").classList.remove("hidden");
 renderDenInventory();$("den-inventory-close").focus({preventScroll:true});return true;
}
function closeDenInventory(){
 window.__wildSquadAtDen=false;
 if(mode!=="inventory")return;
 $("den-inventory").classList.add("hidden");mode="play";resetControls();syncHUD();saveAuto();
 if(mission<=3&&!tutorialSeen.has(mission))announceObjective();
}
function eatFromDen(kind){
 if(mode!=="inventory"||!P||!atDen()||!["meat","berries","legacy"].includes(kind))return false;
 if(P.hunger>=100&&P.hp>=P.maxHp&&!(P.strongWound>0)){notify("満腹で体力も最大です");return false}
 const previousStores={...denStores},previousMeatLots=denMeatLots.map(part=>({...part}));
 let points=Math.min(kind==="meat"?18:kind==="berries"?7:12,denStores[kind]);
 let quality=1;
 if(kind==="meat"&&denStores.meat>0){
  denMeatLots=normalizeMeatLots(denMeatLots,denStores.meat);
  const idx=denMeatLots.reduce((best,p,i,a)=>p.points>(a[best]?.points||0)?i:best,0);
  const lot=denMeatLots[idx];
  if(lot){
   const preySize=Number(species[lot.animalType]?.food)||24;
   quality=preySize>=130?1.5:preySize>=75?1.3:preySize>=45?1.15:1;
   points=Math.min(36,Math.max(12,Math.round(lot.points*.64)),lot.points,denStores.meat);
   lot.points-=points;
   if(lot.points<=0)denMeatLots.splice(idx,1);
  }
 }
 if(points<=0){notify("その食料はありません");return false}
 denStores[kind]-=points;syncDenStash();
 if(!saveDenStash()){
  denStores=previousStores;denMeatLots=previousMeatLots;syncDenStash();
  notify("食料庫を保存できなかったため、食料も体力も変更していません");
  renderDenInventory();return false;
 }
 const recovery=Math.max(1,Math.round(points*(kind==="meat"?quality/3:kind==="berries"?1/7:1/4)));
 const satiety=Math.round(points*quality);
 // Eating is a two-store transaction: do not award HP, satiety or meal credit
 // unless the same world snapshot also commits the pantry deduction.
 const beforeVitals={hunger:P.hunger,hp:P.hp,strongWound:P.strongWound},beforeMeals=meals;
 P.hunger=clamp(P.hunger+satiety,0,100);P.hp=clamp(P.hp+recovery,0,P.maxHp);
 const woundRelief=sootheStrongWound(points,true);meals++;
 if(saveAuto()!==true){
  P.hunger=beforeVitals.hunger;P.hp=beforeVitals.hp;P.strongWound=beforeVitals.strongWound;
  meals=beforeMeals;denStores=previousStores;denMeatLots=previousMeatLots;syncDenStash();
  if(!saveDenStash())notify("食事を取り消しましたが食料庫の復元保存に失敗。JSONバックアップを確認してください");
  else notify("世界セーブに失敗したため食事を取り消しました。肉・満腹度・体力は維持しました");
  syncHUD();renderDenInventory();return false;
 }
 window.WildFirstSteps?.event?.("meal");
 checkMission();syncHUD();renderDenInventory();
 notify((kind==="meat"?"肉":kind==="berries"?"食草":"以前の備蓄")+"を食べた：満腹+"+satiety+"・生命+"+recovery+(woundRelief>0?"・出血緩和":""));
 return true;
}
function stockpileStep(){
 if(!P||mission!==4)return null;
 if(P.carry)return {step:2,text:atDen()?"② ここで○を押して備蓄":"② 巣の中心へ戻り○で備蓄（短押し・長押し可）",label:"巣"};
 return {step:1,text:"① 食草・肉のそばで○長押しして運ぶ",label:"食草・肉"};
}
// Optional post-tutorial survival expeditions, not a forced story or ending.
// Counters are saved in existing optional SAVE_SCHEMA2 fields; old saves start
// at their current baseline so a restored LV4 animal cannot auto-complete.
function fieldQuestCounter(step){
 if(step===0)return kills;
 if(step===1)return meals;
 if(step===2)return freeTarget>=EXPLORE_SITES.length?P.steps:discoveredSites.length;
 return elapsed;
}
function fieldQuestInfo(){
 const step=clamp(freeStep|0,0,3),base=questReady?freeTarget:fieldQuestCounter(step);
 const stepTravel=step===2&&freeTarget>=EXPLORE_SITES.length;
 const required=step===0?2:step===1?3:step===2?(stepTravel?32:1):90;
 const progress=Math.max(0,fieldQuestCounter(step)-base);
 const fraction=clamp(progress/required,0,1);
 const name=step===0?"食物連鎖の狩人":step===1?"冬を越す食料確保":step===2?(stepTravel?"街道踏破":"未知の場所を発見"):"世界の時を生きる";
 const detail=step===0?"野生動物を2匹狩る":step===1?"食草・肉を3回食べる":
  step===2?(stepTravel?"世界を歩いて32歩分の距離を踏破":"まだ見つけていない探索地点へ行く"):
  "現実時間90秒を生き抜く";
 return {stage:"探索依頼 "+Math.max(1,expedition)+"｜"+(step+1)+"/4",
  title:name,detail:detail+"　報酬：得点・体力・食料",next:"",
  progress:fraction,summary:name+" "+Math.min(required,Math.floor(progress))+"/"+required};
}
function updateFieldQuest(){
 if(mission<7||mode!=="play"||!P)return;
 if(!questReady){freeStep=0;freeTarget=fieldQuestCounter(0);questReady=true;return;}
 const goal=fieldQuestInfo();
 if(goal.progress<1)return;
 const reward=150+Math.min(350,expedition*22);
 totalScore+=reward;
 P.hp=Math.min(P.maxHp,P.hp+Math.max(5,Math.round(P.maxHp*.09)));
 P.hunger=Math.min(100,P.hunger+12);
 P.sp=Math.min(100,P.sp+24);
 const done=goal.title;
 expedition+=1;freeStep=(freeStep+1)%4;
 freeTarget=freeStep===2?(discoveredSites.length>=EXPLORE_SITES.length?P.steps:discoveredSites.length):fieldQuestCounter(freeStep);
 notify("探索達成："+done+"／"+reward+"点",3.0);
 label(P.x,P.y-P.r-32,"探索報酬 +"+reward,"#d4f1c4");
 saveAuto();
}
function missionInfo(){
 if(mission>=7)return fieldQuestInfo();
 switch(mission){
  case 0:return {stage:"チュートリアル 1 / 4",title:"食草か肉を食べよう",detail:"近くの食草・肉を食べる / ○・E",next:"身を隠せ",progress:Math.min(1,meals)};
  case 1:return {stage:"チュートリアル 2 / 4",title:"緑の茂みで身を隠す",detail:"緑の葉がある茂みに入って約1秒止まる",next:"獲物を仕留めろ",progress:Math.min(1,hiddenHold/.75)};
  case 2:return {stage:"チュートリアル 3 / 4",title:"獲物を仕留めろ",detail:"獲物に近づいて攻撃 / ×・J",next:"巣に食料を備蓄しよう",progress:Math.min(1,kills)};
  case 3:return {stage:"チュートリアル 4 / 4",title:"巣に食料を備蓄しよう",detail:"食草か肉を運んで巣に備蓄し、巣を強化する",next:"巣をLV2に強化",progress:denLevel>=2?1:Math.min(1,denStash/DEN_COSTS[2])};
  case 4:{
   const step=stockpileStep();
   return {stage:"チュートリアル 4 / 4・巣に備蓄",
    title:step.step===1?"食料をくわえて巣へ持ち帰ろう":"食料を巣に預けよう",
    detail:step.text+(step.step===1?"（約0.6秒）":"")+"。1回備蓄すれば終了",
    next:step.step===2?"巣で○短押し":"食料を運んで備蓄",
    progress:denStash>tutorialStashBase?1:0};
  }
  case 5:return {stage:"生存目標 2 / 3",title:"縄張りを1か所確保せよ",detail:"地図の縄張り標識で○長押し。周囲の敵に注意",next:"探索地点を2か所発見せよ",progress:Math.min(1,territoryOwned())};
  case 6:return {stage:"生存目標 3 / 3",title:"探索地点を2か所発見せよ",detail:"地図の未発見地点を訪れ、生存能力を得る",next:"探索を続ける",progress:Math.min(1,discoveredSites.length/2)};
  default:return {stage:"目標",title:"探索・狩猟・巣の発展",detail:"",next:"",progress:0};
 }
}
// Two help pages only: the current mission, then an optional one-screen control reminder.
const GUIDE_GOALS=[
 {title:"食事をする",what:"食べ物に近づき、○を押す。",how:"食べると空腹が回復する。"},
 {title:"茂みに隠れる",what:"緑の草むらに入り、少し止まる。",how:"隠れると体が薄くなる。"},
 {title:"獲物を狩る",what:"△で攻撃、□で飛びつく。",how:"獲物を仕留めて肉を得る。"},
 {title:"巣の作り方",what:"食草・肉で○長押しして運ぶ。",how:"巣の中心で○短押しして備蓄し、○長押しでLV2に強化。"},
 {title:"巣に備蓄する",what:"食料を○長押しで運ぶ。",how:"巣に戻り、○で預ける。"},
 {title:"縄張りを取る",what:"標識で○長押し。",how:"巣の安全性が上がる。"},
 {title:"探索地点を見つける",what:"未発見の地点を2か所訪れる。",how:"最後の目標へ進む。"},
 {title:"探索依頼に挑む",what:"狩りや食事、未発見の場所を巡り、報酬を獲得する。",how:"各依頼を達成して、巣と群れを守る。"}
];
let tutorialPage=0;const tutorialSeen=new Set();let guideNeedsFrame=false,milestoneUntil=0,previouslyOnboardedAtRunStart=false;
function renderTutorial(){
 if(!debugTutorialSession){
  // The existing compact popup is repurposed into an actual game overview.
  $("tutorial-stage").textContent="ゲームの目的";
  $("tutorial-title").textContent="100年後の終末に備えて生き残れ";
  $("tutorial-what").textContent="直接干渉できないパラレルワールドで動物アバターとして生き延び、100年後に現れる巨大ボス「セカイノオワリ」（この世の終わり）を倒し、世界の崩壊を防ごう。";
  $("tutorial-how").textContent="食事・狩猟・探索で成長。右側の危険地帯でガラクタを拾い、巣で武器を装備してボス戦に備えよう。";
  $("tutorial-permadeath").textContent="操作：○で食事・拾う、○長押しで運搬。死亡した動物は永久に失われます。";
  $("tutorial-permadeath")?.classList.remove("hidden");
  $("tutorial-close").textContent="冒険を始める";
  $("tutorial-progress-label").textContent="自由に探索できます";
  $("tutorial-counter").textContent="目的";
  $("tutorial-prev").disabled=true;
  // The initial purpose briefing leads straight into training. From a
  // later manual "Guide" open, allow a voluntary hands-on replay.
  const replay=$("tutorial-next");if(replay){
   replay.textContent="操作を練習";
   replay.disabled=!!firstStepsPending;
   replay.classList.toggle("hidden",!!firstStepsPending);
  }
  return;
 }
 const index=TUTORIAL_STAGES.indexOf(mission),info=GUIDE_GOALS[clamp(mission,0,GUIDE_GOALS.length-1)];
 $("tutorial-stage").textContent=index>=0?"チュートリアル "+(index+1)+" / 4":"生存ガイド";
 $("tutorial-title").textContent=info.title;$("tutorial-what").textContent=info.what;$("tutorial-how").textContent=info.how;
 // Warn once, on the first onboarding screen, before the player risks a rare gacha animal.
 $("tutorial-permadeath")?.classList.toggle("hidden",mission!==0);
 $("tutorial-progress-label").textContent="いまやること";$("tutorial-counter").textContent=index>=0?(index+1)+" / 4":"自由探索";
 $("tutorial-prev").disabled=true;$("tutorial-next").disabled=true;
}
function openTutorial(page=0,automatic=false){
 if(!P||!(mode==="play"||mode==="guide"))return false;
 if(automatic&&!debugTutorialSession)return false; // No more forced stage-by-stage popup interruptions.
 if(automatic&&(!TUTORIAL_STAGES.includes(mission)||tutorialSeen.has(mission)||tutorialLessonsSeenEver.has(mission)))return false;
 tutorialPage=0;
 if(automatic)rememberTutorialStage(mission);
 if(mode==="play"){saveAuto();resetControls();mode="guide"}
 guideNeedsFrame=true;$("app").classList.add("tutorial-paused");
 $("tutorial-dialog").classList.remove("hidden");$("objective-banner").classList.remove("visible");objectiveBannerTime=0;
 window.WildAudio?.update({weather,area:P?regionAt(P.x,P.y):0,danger:false,mode:"guide"});
 renderTutorial();$("tutorial-close").focus({preventScroll:true});return true;
}
function closeTutorial(){
 if(mode!=="guide")return;
 $("tutorial-dialog").classList.add("hidden");$("app").classList.remove("tutorial-paused");
 guideNeedsFrame=false;mode="play";objectiveBannerTime=0;resetControls();
 if(!debugTutorialSession&&!gameIntroSeen){
  gameIntroSeen=true;
  try{localStorage.setItem(GAME_INTRO_SEEN_KEY,"1")}catch(_){}
 }
 syncHUD();saveAuto();
 window.WildAudio?.update({weather,area:P?regionAt(P.x,P.y):0,danger:false,mode:"play"});
 // The purpose overview is paused; practical controls run in the live world.
 if(firstStepsPending&&P?.hp>0){firstStepsPending=false;window.WildFirstSteps?.begin?.(P);}
}
function tutorialMove(delta){if(mode==="guide"&&delta>0)closeTutorial()}
function announceObjective(){
 if(!P)return;
 if(mission>=7){objectiveBannerTime=0;$("objective-banner").classList.remove("visible");return}
 if(mission<=6){
  objectiveBannerTime=0;$("objective-banner").classList.remove("visible");
  if(TUTORIAL_STAGES.includes(mission)&&mode==="play")openTutorial(0,true);
  return;
 }
 if(mode!=="play"){objectiveBannerTime=0;return}
 const info=missionInfo();
 $("objective-banner-stage").textContent=info.stage;
 $("objective-banner-title").textContent=info.title;
 $("objective-banner-next").textContent="次の目的："+info.next;
 $("objective-banner").classList.remove("visible");void $("objective-banner").offsetWidth;
 $("objective-banner").classList.add("visible");objectiveBannerTime=performance.now()+2600;
}
// Award first, then open the next lesson; do not rely on closing a lesson to show success.
function showMissionMilestone(previous,next){
 if(!P||mode!=="play"||next!==7||![4,6].includes(previous)||(!debugTutorialSession&&tutorialLessonsSeenEver.has(7)))return false;
 const duration=1250;
 $("mission-milestone-kicker").textContent="";
 $("mission-milestone-title").textContent="チュートリアル終了";
 const el=$("mission-milestone");
 el.style.setProperty("--milestone-duration",duration+"ms");
 el.classList.remove("hidden");el.classList.remove("show");void el.offsetWidth;el.classList.add("show");
 milestoneUntil=performance.now()+duration;rememberTutorialStage(7);
 resetControls();mode="milestone";guideNeedsFrame=true;
 objectiveBannerTime=0;$("objective-banner").classList.remove("visible");
 window.WildAudio?.update({weather,area:P?regionAt(P.x,P.y):0,danger:false,mode:"milestone"});
 return true;
}
function finishMissionMilestone(){
 if(mode!=="milestone")return false;
 $("mission-milestone").classList.remove("show");$("mission-milestone").classList.add("hidden");
 milestoneUntil=0;mode="play";announceObjective();syncHUD();return true;
}
// One-time gameplay gacha rights. Independent ledger preserves SAVE_SCHEMA2.
const GACHA_REWARD_KEY="wild-reclaim-gacha-rewards-v1";
function awardGameplayGachaTicket(kind,milestone){
 // Older achievement hooks remain, but only initial three draws or releasing
 // an existing animal can provide another gacha ticket.
 return false;
}
function advanceMission(next){if(next===7&&!window.WildDebugSandbox?.active)window.HimanekoGameCount?.track('checkpoint',7);
 const previous=mission;
 if(next===1)hiddenHold=0;
 if(next===2)tutorialHuntBase=kills;
 if(next===4)tutorialStashBase=denStash;
 mission=next;
 if(next===7){missionComplete=true;tutorialSeen.add(7);awardGameplayGachaTicket("mission","tutorial-complete")}
 const milestone=next===7&&showMissionMilestone(previous,next);
 if(!milestone&&next!==7){
  announceObjective();
  if(next===4&&mode==="play")notify("巣へ食料を運び、○で備蓄",2.6);
 }
 syncHUD();saveAuto();
}
function checkMission(){
 if(mission===0&&meals>=1){advanceMission(1);return}
 if(mission===1&&hiddenHold>=.75&&inVisibleShrubCover(P)){advanceMission(2);return}
 if(mission===2&&kills>tutorialHuntBase){advanceMission(4);return}
 if(mission===3){advanceMission(4);return}
 if(mission===4&&denStash>tutorialStashBase){advanceMission(7);return}
 if(mission===5&&territoryOwned()>=1){advanceMission(6);return}
 if(mission===6&&discoveredSites.length>=2){advanceMission(7);return}
 // Post-tutorial exploration missions are updated by updateFieldQuest().
}
function nearestGoal(list){
 if(!P||!list.length)return null;
 let bestItem=null,bestDist=Infinity;
 for(const q of list){const d=dist(P,q);if(d<bestDist){bestDist=d;bestItem=q}}
 return bestItem;
}
function objectiveShortLabel(){
 if(mission>=7)return "探索目標";
 if(mission===0){const f=nearestGoal(carcasses.filter(c=>edibleFood(c)));return f?foodName(f):"食草・肉"}
 if(mission===1)return visibleShrubCover()?"潜伏する茂み":"建物・車の陰";
 if(mission===2)return "獲物";
 if(mission===3)return "巣";
 if(mission===4){const step=stockpileStep();if(step?.step===1){const f=nearestGoal(carcasses.filter(c=>c.ttl>0&&edibleFood(c)));return f?foodName(f):"食草・肉"}return "巣"}
 if(mission===5)return "縄張り標識";
 if(mission===6)return "探索地点";
 return "目標";
}
// P3 salvage sortie: one continuous player objective built from live actors,
// world-space caches, actual individual equipment and the shared den. No
// parallel mission ledger or new SAVE_SCHEMA2 field is introduced.
// P3: one continuous sortie, not an endless nearest-crate loop.
// Live combat takes precedence immediately; then existing loot already owned
// leads to real den equipment and a live boss, before looking for more junk.
function salvageUpgradeStats(found,equipped,armory){
 const n=armory.gradeOf(found),o=armory.gradeOf(equipped);
 if(!n)return null;
 const attack=Math.round((n.attack-(o?.attack||1))*100),boss=Math.round((n.boss-(o?.boss||1))*100);
 return attack>=0&&boss>=0&&(attack>0||boss>0)?{attack,boss}:null;
}
function salvageHomeUpgrade(armory,record){
 const q=salvageReturnUpgrade;
 if(!q||!P||record?.ok!==true||q.actor!==armory.actorKey(P)||elapsed>=q.until||
    !["play","inventory"].includes(mode)||P.hp<=0)return null;
 const item=record.vault.items.find(i=>i.id===q.id&&i.owner===P.type);
 if(!item||Object.values(record.vault.equipped).includes(item.id))return null;
 const stats=salvageUpgradeStats(item,armory.equippedFor(P),armory);
 return stats?{item,...stats}:null;
}
function salvageUpgradeHomeGoal(armory,record){
 if(!P||mode!=="play"||P.type==="carp"||P.flying||P.groundZ>18||P.hunger<25||!armory)return null;
 const q=salvageHomeUpgrade(armory,record);
 if(!q)return null;
 const here=atDen(),den=here?denAtActor():closestDen(P,true);
 if(!den||!Number.isFinite(den.x)||!Number.isFinite(den.y))return null;
 const guide=!here&&window.WildEastExpedition?.groundGuide?.(P,den,lineBlocked);
 const label=here?starterText("武器保管庫で新しい武器に替える","Equip the upgrade in the vault"):
  starterText("新しい武器を発見｜巣で交換（通常 +"+q.attack+"・ボス +"+q.boss+"）",
   "New weapon · Swap at den (normal +"+q.attack+" / boss +"+q.boss+")");
 return {x:guide?.x??den.x,y:guide?.y??den.y,targetX:den.x,targetY:den.y,label,
  eastTrail:true,salvagePhase:"upgrade",gearReturn:true};
}
function eastSalvageObjective(){
 if(!P||P.hp<=0||P.type==="carp"||P.x<7600)return null;
 const armory=window.WildArsenal;
 if(!armory)return null;
 // Track the nearest real unclaimed eastern cache across all eight zones.
 // A random eastern start must not show an empty objective simply because
 // the nearest cache is beyond the previous 1150-unit local scan.
 const nearby=weaponScraps.filter(q=>q.x>=8400)
  .sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));
 const live=nearby[0];
 const makeGoal=(target,label,phase,scrapId)=>{
  // Follow the existing collision-tested east trail across cliffs and
  // forests; actual NPC/drop coordinates and both 2D/WebGL models stay put.
  const guide=window.WildEastExpedition?.groundGuide?.(P,target,lineBlocked);
  return {x:guide?.x??target.x,y:guide?.y??target.y,
   targetX:target.x,targetY:target.y,routeVia:!!guide?.via,
   label:guide?.via?"東部の道沿いに進む｜"+label:label,
   eastTrail:true,salvagePhase:phase,...(scrapId?{scrapId}:{})};
 };
 // Use the same actionable target as the ○ button, including two overlapping caches.
 const inReach=nearestWeaponScrap(95);
 if(inReach&&scrapOpening(inReach,scrapLivingGuardian(inReach)))
  return makeGoal(inReach,starterText("今だ・○で奪取","Now · ○ to snatch"),"pickup",inReach.id);
 // Never abandon a nearby ongoing encounter to point at a distant den/boss.
 const fighting=nearby.filter(q=>q.guardState==="engaged"&&dist(q,P)<650)
  .map(q=>({drop:q,guard:mobs.find(m=>m.hp>0&&m.salvageCacheId===q.id)}))
  .find(q=>q.guard&&dist(q.guard,P)<950);
 if(fighting?.guard.salvageOpeningUntil&&scrapOpening(fighting.drop,fighting.guard))return makeGoal(fighting.drop,"今だ・奪取","pickup",fighting.drop.id);
 if(fighting)return makeGoal(fighting.guard,
  "ガラクタ番人 残り"+mobs.filter(m=>m.hp>0&&m.salvageCacheId===fighting.drop.id).length+
  "体："+(species[fighting.guard.type]?.name||fighting.guard.type),
  "fight",fighting.drop.id);
 const earned=nearby.find(q=>q.guardState==="cleared"&&q.guardianAwake&&dist(q,P)<=300&&!scrapLivingGuardian(q));
 if(earned)return makeGoal(earned,"番人撃破：○でガラクタを鑑定","pickup",earned.id);
 const record=armory.read?.();
 const upgrade=salvageUpgradeHomeGoal(armory,record);
 if(upgrade)return upgrade;
 if(record?.ok){
  const equipped=armory.equippedFor?.(P);
  const eligible=record.vault.items.some(item=>item.owner===P.type);
  if(eligible&&!equipped&&Array.isArray(denSites)&&denSites.length){
   const den=denSites.filter(d=>Number.isFinite(d.x)&&Number.isFinite(d.y))
    .sort((a,b)=>dist(a,P)-dist(b,P))[0];
   if(den)return makeGoal(den,"巣の武器保管庫で"+
    (species[P.type]?.name||P.type)+"用武器を装備","equip");
  }
  if(equipped){
   const boss=mobs.filter(m=>m.hp>0&&m.strongBoss&&dist(m,P)<1600)
    .sort((a,b)=>dist(a,P)-dist(b,P))[0];
   if(boss)return makeGoal(boss,"装備武器で強敵に挑む（ボス追加ダメージ）","boss");
  }
 }
 if(!live)return null;
 const guardian=mobs.find(m=>m.hp>0&&m.salvageCacheId===live.id);
 if(live.guardState==="engaged"&&guardian)return makeGoal(guardian,
  "ガラクタ番人 残り"+mobs.filter(m=>m.hp>0&&m.salvageCacheId===live.id).length+
   "体："+(species[guardian.type]?.name||guardian.type),"fight",live.id);
 if(live.guardState==="pending"||live.guardState==="engaged")
  return makeGoal(live,"未鑑定ガラクタ：残り"+salvageRemaining(live)+"体の番人を討伐","guard",live.id);
 return makeGoal(live,"番人撃破済み：ガラクタを回収（○）","pickup",live.id);
}
// A route home is an alternative to committing to the first bear duel.
let bearRetreatGuide=null;
function firstBearRetreatGoal(){
 if(!P||mode!=="play"||P.level>=6||!bearStyle()||P.hp<=0||P.hp>P.maxHp*.48||
    P.hunger<25||P.flying||P.type==="carp"||P.groundZ>18||atDen()){
  bearRetreatGuide=null;
  return null;
 }
 if(bearRetreatGuide?.actor!==P)bearRetreatGuide=null;
 const threat=mobs.find(m=>m.type==="oldBear"&&m.strongBoss&&m.hp>0&&!m.apexHunter&&
  !m.companion&&!m.releasedIndividualId&&!m.salvageCacheId&&
  dist(P,m)<325&&!lineBlocked(P,m)&&elapsed-P.lastCombatAt<3);
 if(threat){
  if(bearRetreatGuide?.threat!==threat){
   const den=closestDen(P,true);
   if(!den||dist(P,den)>1650)return null;
   bearRetreatGuide={actor:P,threat,den,until:0};
  }
  bearRetreatGuide.until=elapsed+18;
 }
 if(!bearRetreatGuide||bearRetreatGuide.threat.hp<=0||elapsed>bearRetreatGuide.until||!mobs.includes(bearRetreatGuide.threat)){
  bearRetreatGuide=null;
  return null;
 }
 const {den}=bearRetreatGuide;
 return {x:den.x,y:den.y,retreat:true,label:starterText("老熊から離れ、巣に帰る","Break from the bear · Return to den")};
}
// A cache can remain engaged well after its guards lose sight of the
// player. Only a nearby guard that can still reach/see the animal gets
// priority over a useful resupply route; pickups never yield.
function easternCacheStillPressing(sortie){
 return mobs.some(m=>m.hp>0&&!m.companion&&!m.releasedIndividualId&&
  m.salvageCacheId===sortie.scrapId&&
  (dist(P,m)<140||(dist(P,m)<360&&!lineBlocked(P,m))));
}
// A previously explored supply post is still useful on the way home. Offer
// only a real, refreshed post on this side of terrain, never during a fight.
let eastRecoveryMemo;
function eastRecoveryObjective(escapedCache=false){
 const route=window.WildEastExpedition;
 if(!route?.stops||!P||mode!=="play"||P.hp<=0||P.hp>=P.maxHp*.48||
    P.hunger<25||P.carry||P.flying||P.type==="carp"||P.groundZ>18||
    elapsed-P.lastCombatAt<3)return null;
 const year=Math.floor(elapsed/120);
 const here=route.replenishable(P,eastTrailMask,eastTrailSupplyYears,year);
 const hasThreat=site=>mobs.some(m=>m.hp>0&&!m.companion&&!m.releasedIndividualId&&!species[m.type]?.prey&&
   (m.strongBoss||m.windup>0||m.alert>1)&&Math.min(dist(m,P),dist(m,site))<150&&!lineBlocked(m,site));
 if(here&&!hasThreat(here))return {x:here.x,y:here.y,targetX:here.x,targetY:here.y,eastTrail:true,recovery:true,
  label:starterText("体力が少ない｜○長押しで食料と体力を補給","Low health · Hold ○ for supplies and healing")};
 let memo=eastRecoveryMemo;
 const key=year+":"+eastTrailMask+":"+eastTrailSupplyYears.join();
 if(!memo||memo.actor!==P||memo.key!==key||memo.until<elapsed||dist(P,memo)>32){
  const site=route.stops.filter(s=>route.visited(eastTrailMask,s.index)&&
    year-eastTrailSupplyYears[s.index]>=3&&dist(P,s)<880).sort((a,b)=>dist(a,P)-dist(b,P))
    .find(s=>!hasThreat(s)&&routeClear(P,s,P.r));
  memo=eastRecoveryMemo={actor:P,key,x:P.x,y:P.y,until:elapsed+.45,site};
 }
 const s=memo.site;
 if(!s||hasThreat(s)||dist(P,s)<=115)return null;
 const name=window.WildI18n?.translate?.(s.name)||s.name;
 return {x:s.x,y:s.y,targetX:s.x,targetY:s.y,eastTrail:true,recovery:true,
  label:escapedCache?
   starterText("番人から離れた｜補給へ："+s.name,"Left the guards · Resupply at "+name):
   starterText("体力が少ない｜補給に戻る："+s.name,"Low health · Resupply at "+name)};
}
function getObjective(){
 if(!P||mode==="menu"||mode==="over"||mode==="clear")return null;
 // During practice or critical hunger, point to food the animal can actually reach.
 const practice=window.WildFirstSteps?.status?.();
 const training=practice?.active&&["hunt","meal"].includes(practice.kind);
 if(training&&practice.kind==="hunt"){
  let prey=null,range=310;
  for(const m of mobs){
   if(m.hp<=0||!species[m.type]?.prey||m.companion||m.releasedIndividualId||m.strongBoss)continue;
   const gap=dist(P,m);
   if(gap<range&&!lineBlocked(P,m)&&routeClear(P,m,P.r)){range=gap;prey=m;}
  }
  if(prey)return {x:prey.x,y:prey.y,practice:true,label:"獲物に近づいて△で狩る"};
 }
 if(!P.carry&&((P.type!=="carp"&&P.hunger<25)||training)){
  let nearest=null,limit=360;
  for(const food of carcasses){
   if(training&&practice.forager&&food.type!=="berries")continue;
   const gap=dist(P,food);
   if(gap>=limit||!foodAtActorLevel(food)||lineBlocked(P,food)||!routeClear(P,food,P.r))continue;
   if(P.type==="carp"){
    let wet=true;
    const n=Math.max(1,Math.ceil(gap/12));
    for(let i=1;i<=n;i++)if(!fishWaterAt(P.x+(food.x-P.x)*i/n,P.y+(food.y-P.y)*i/n)){wet=false;break;}
    if(!wet)continue;
   }
   limit=gap;nearest=food;
  }
  if(nearest)return {x:nearest.x,y:nearest.y,food:true,practice:!!training,label:foodName(nearest)+(limit<65?"｜○で食べる":"｜近づいて食べる")};
 }
 const retreat=!practice?.active&&firstBearRetreatGoal();if(retreat)return retreat;
 const starter=!practice?.active&&firstGearGoal();if(starter)return starter;
 if(!practice?.active&&P.x<8360&&salvageReturnUpgrade){
  const a=window.WildArsenal,upgrade=salvageUpgradeHomeGoal(a,a?.read?.());
  if(upgrade)return upgrade;
 }
 // Eastern random starts need the real live P3 objective before tutorial
 // completion; keep the original western tutorial and title untouched.
 if(P.type==="carp"){
  const year=Math.floor(elapsed/120);
  const ready=eastWaterMask===15?eastWaterSupplyYears.reduce((mask,last,i)=>year-last>=3?mask|(1<<i):mask,0):0;
  if(eastWaterMask===15&&!ready)return null;
  const routeMask=eastWaterMask===15?15^ready:eastWaterMask;
  const nav=window.WildEastExpedition?.navigation?.(P,routeMask,true,
   (x,y)=>swimWaterDepth(x,y)>.09&&!collides(x,y,15,P,true));
  return nav?{x:nav.x,y:nav.y,label:nav.waterReachable?
   (ready?"水中補給 ":"水中探索 ")+nav.stop.name+(ready?"｜○長押しで補給":""):"水路の安全な経路を探索",eastTrail:true}:null;
 }
 if(P.x>=8360){
  const sortie=eastSalvageObjective();
  // A wounded animal can reach an unvisited recovery post before opening a new fight.
  // A distant unopened cache also yields to a closer unexplored habitat.
  const escapedCache=sortie?.salvagePhase==="fight"&&!easternCacheStillPressing(sortie);
  if(sortie&&(["pickup","upgrade"].includes(sortie.salvagePhase)||
     (sortie.salvagePhase==="fight"&&!escapedCache)))return sortie;
  const recovery=!practice?.active&&eastRecoveryObjective(escapedCache);if(recovery)return recovery;
  if(sortie&&sortie.salvagePhase!=="guard")return sortie;
  const nav=window.WildEastExpedition?.navigation?.(P,eastTrailMask,false);
  if(sortie){
   const cacheDistance=Math.hypot(P.x-sortie.targetX,P.y-sortie.targetY);
   if(!nav||eastTrailMask===255||!(P.hp<P.maxHp*.45||
      (cacheDistance>500&&nav.targetDistance<cacheDistance)))return sortie;
   return {x:nav.x,y:nav.y,label:"補給地点 "+nav.stop.name+"｜到着で体力回復",eastTrail:true};
  }
  if(nav&&eastTrailMask!==255)return {x:nav.x,y:nav.y,label:"東部探索 "+nav.stop.name+"｜"+nav.stop.danger,eastTrail:true};
 }
 if(mission>=7){
  if(freeStep===2&&freeTarget<EXPLORE_SITES.length&&discoveredSites.length<EXPLORE_SITES.length){
   const destination=nearestGoal(EXPLORE_SITES.filter(q=>!discoveredSites.includes(q.id)));
   return destination?{x:destination.x,y:destination.y,label:"未発見の探索地点"}:null;
  }
  if(P.x>7650&&P.x<8360){
   // A moving, living guardian is targeted ahead of its locked cache. The
   // same objective guides pickup, species-correct den equipment and bosses.
   // Carp never receive a dry-land scrap objective.
   const sortie=eastSalvageObjective();
   if(sortie)return sortie;
   const nav=window.WildEastExpedition?.navigation?.(P,eastTrailMask,P.type==="carp");
   if(nav)return {x:nav.x,y:nav.y,label:"東部探索 "+nav.stop.name,eastTrail:true};
  }
  return null;
 }
 if(mission===1){
  const p=nearestGoal(plants.filter(visibleShrub));
  return p?{x:p.x,y:p.y,label:"緑の茂みで約1秒止まる"}:null;
 }
 if(mission===3){const site=denAtActor()||closestDen(P,true);return {x:site.x,y:site.y,label:"巣へ食料を備蓄する"};}
 if(mission===4){
  if(P.carry){const site=denAtActor()||closestDen(P,true);return {x:site.x,y:site.y,label:"巣に備蓄する"};}
  const food=nearestGoal(carcasses.filter(c=>c.ttl>0&&edibleFood(c)));
  if(food)return {x:food.x,y:food.y,label:foodName(food)+"を○長押しで運ぶ"};
  const prey=nearestGoal(mobs.filter(m=>m.hp>0&&species[m.type].prey));
  return prey?{x:prey.x,y:prey.y,label:"獲物を倒して食料を運ぶ"}:null;
 }
 if(mission===5){const post=nearestGoal(TERRITORY_POSTS.filter((site,i)=>!territoryClaims[i]));return post?{x:post.x,y:post.y,label:"縄張り標識で○長押し"}:null;}
 if(mission===6){const site=nearestGoal(EXPLORE_SITES.filter(site=>!discoveredSites.includes(site.id)));return site?{x:site.x,y:site.y,label:"未発見の探索地点"}:null;}
 const findFood=mission===0;
 if(findFood){
  const f=nearestGoal(carcasses.filter(q=>q.ttl>0&&edibleFood(q)));
  return f?{x:f.x,y:f.y,label:foodName(f)+"を食べる / ○・E"}:null;
 }
 if(!huntTarget||huntTarget.hp<=0||!mobs.includes(huntTarget)||dist(P,huntTarget)>420)
  huntTarget=nearestGoal(mobs.filter(q=>q.hp>0&&species[q.type].prey));
 if(!huntTarget)return null;
 const lead=.22,px=clamp(huntTarget.x+(huntTarget.vx||0)*lead,35,WORLD.w-35);
 const py=clamp(huntTarget.y+(huntTarget.vy||0)*lead,35,WORLD.h-35);
 const safe=!collides(px,py,P.r+5);
 return {x:safe?px:huntTarget.x,y:safe?py:huntTarget.y,label:"獲物を追う / △・Jで攻撃"};
}

function applyWildHit(enemy,damage,charge=false){
 if(P.hp>0&&damage>=P.hp){
  const name=STRONG_NAMES[enemy.type]||ENEMY_LABEL_NAMES[enemy.type]||animals[enemy.type]?.name||"野生動物";
  P.deathReason=name+(charge?"の突進":"の攻撃");
 }
 P.hp-=damage;hurtVoice(P,damage);
}
function survivalReport(reason){
 if(reason==="starvation")return "餓死。空腹ゲージが減ったら、地図の食料目印へ。食べ物のそばで○／E。";
 if(reason==="poison")return "毒で力尽きた。毒が残っている間は、敵から離れて食事で生命を補おう。";
 if(reason==="fissure")return "地割れに落ちた。揺れたら亀裂から離れよう。";
 if(reason==="津波")return "津波に巻き込まれた。海岸から離れ高い場所へ避難しよう。";
 if(reason==="火山噴火")return "溶岩に巻き込まれた。流れから離れよう。";
 if(reason==="竜巻の落下")return "竜巻に巻き上げられ落下した。渦の進路から離れ、建物に避難しよう。";
 if(reason==="ufo")return "UFOに捕獲された。吸引光の外へ走ろう。";
 if(typeof reason==="string"&&reason.endsWith("の突進"))return reason+"。進行方向を横切るようにかわそう。";
 if(typeof reason==="string"&&reason.endsWith("の攻撃"))return reason+"。攻撃前の構えが見えたら、一歩引いて隙を待とう。";
 return "命を落としました。残る仲間がいれば引き継げます。";
}
function createDeathShareRecord(){
 if(!P)return;
 const member=P.squadIndividualId?window.WildSquad?.load?.()?.members?.find(m=>m.id===P.squadIndividualId):null;
 let cause=P.deathReason||"";
 if(!cause){
  if(P._ufoAbducting)cause="ufo";
  else if(P.hunger<=0)cause="starvation";
  else if((P.poisonTime||0)>0)cause="poison";
  else if((P.fireBurnTime||0)>0)cause="fire";
  else if((P.strongWound||0)>0)cause="bleeding";
  else if(lightningStrike&&Math.hypot((lightningStrike.x||0)-P.x,(lightningStrike.y||0)-P.y)<125)cause="lightning";
  else{
   const threat=mobs.filter(m=>m.hp>0&&!m.companion&&!species[m.type]?.prey).sort((a,b)=>dist(P,a)-dist(P,b))[0];
   cause=threat&&dist(P,threat)<Math.max(150,P.r+threat.r+65)?
    (STRONG_NAMES[threat.type]||window.WildSquad?.names?.[threat.type]||threat.type)+"の攻撃":"原因不明";
  }
 }
 try{deathSharePending=!!window.WildDeathShare?.prepare?.({
  name:member?.name||P.squadName||animals[P.type]?.name||P.type,
  speciesName:member?.speciesName||animals[P.type]?.name||P.type,grade:member?.grade||"",
  level:P.level,year:Math.floor(elapsed/120),kills,
  livedSeconds:Math.max(0,elapsed-(Number.isFinite(P.bornAtWorldSeconds)?P.bornAtWorldSeconds:elapsed)),
  area:districts[regionAt(P.x,P.y)]||"未確認",cause
 });}catch(err){deathSharePending=false;console.warn("Death share setup failed",err)}
}
let eligibleDeathHeirId=null,deathWeaponLoss=null,deathSavedWorld=true;
function beginDeath(){
 if(!P||mode!=="play"||P.hp>0)return false;
 createDeathShareRecord();
 eligibleDeathHeirId=null;deathWeaponLoss=null;deathSavedWorld=canPersistDeath(P);
 if(deathSavedWorld)try{persistSquadVitals();}catch(_){/* Death is still recorded if its journal fits. */}
 let permanentDeath=false;
 if(deathSavedWorld&&P.bossIndividualId){
  try{permanentDeath=window.WildBossRoster?.kill?.(P.bossIndividualId)===true;deathSavedWorld=permanentDeath;}
  catch(_){deathSavedWorld=false;}
  if(!deathSavedWorld)notify("ボス永久死亡IDの保存失敗。バックアップを確認してください");
 }
 if(deathSavedWorld&&P.squadIndividualId&&window.WildSquad){
  try{
   const next=window.WildSquad.kill(P.squadIndividualId);
   permanentDeath=true;
   const heir=window.WildSquad.findHeir?.(P.squadIndividualId,next);
   if(heir){
    eligibleDeathHeirId=heir.id;
    window.WildSquad.selectActive(heir.id);
   }
   window.__wildSquadPendingLeader=!!next?.members?.length;
  }catch(error){
   deathSavedWorld=false;notify(String(error?.message||"個体セーブを保護しています"));
  }
 }
 if(permanentDeath){
  deathWeaponLoss=window.WildArsenal?.loseEquipped?.(P)||null;
  if(deathWeaponLoss?.ok===false)notify("武器の喪失を保存できません。保管庫の元データを保護しました");
 }
 P.hp=0;deathSequenceTime=0;mode="dying";
 window.WildTrophies?.record?.("death",{reason:P.deathReason||"unknown"},notify);
 // Discard the dead run immediately, not after the shortened death fade; checkpoints stay intact.
 if(!debugTutorialSession&&deathSavedWorld){
  deathSavedWorld=persistWorldChronicle()&&clearDefeatedAutoSave(P);
  if(!deathSavedWorld)notify("世界の保存を確認できません。別のセーブは上書きしません");
 }
 resetControls();P.deathPose=0;P.hidden=false;P.vx=0;P.vy=0;
 // A lethal hit cancels every attack/dash pose; the body must not keep striking or sprinting while falling.
 P.dash=0;P.dashTime=0;P.swing=0;P.atk=0;P.windup=0;P.rushActiveStep=0;
 P.rushQueued=false;P.rushWindow=0;P.abilityTime=0;P.chargeStrike=false;P.jumpDive=false;P.ambushStrike=false;
 P.jumpTime=0;P.pounceTime=0;P.fallTime=0;P.jumpHeight=P.groundZ||0;
 P.pendingStrike=false;P.strongWound=0;huntSlowUntil=0;objectiveBannerTime=0;
 // Clear the last hit effects before the quiet death sequence.
 shake=0;flash=0;popups.length=0;pounceStreaks.length=0;
 $("hunt-cinematic").classList.remove("show");
 $("objective-banner").classList.remove("visible");
 playEffect("death");window.WildAudio?.fadeForDeath?.();
 syncHUD(Math.floor(dayLightProfile(elapsed).hour));
 return true;
}
function advanceDeath(dt){
 if(mode!=="dying"||!P)return false;
 // Keep invalid deltas from poisoning the timer; low-FPS frames are handled by loop().
 const step=Number.isFinite(dt)?Math.max(0,dt):0;
 deathSequenceTime=Math.min(DEATH_SEQUENCE_SECONDS,deathSequenceTime+step);
 // 0.2 * 11 may round just below 2.2, delaying the result by another frame.
 if(deathSequenceTime>=DEATH_SEQUENCE_SECONDS-1e-6)deathSequenceTime=DEATH_SEQUENCE_SECONDS;
 P.deathPose=clamp(deathSequenceTime/.65,0,1);
 if(P.deathReason==="fissure"&&P.fissureFall){
  const f=P.fissureFall,t=Math.sin(P.deathPose*Math.PI/2);
  P.x=f.fromX+(f.toX-f.fromX)*t;P.y=f.fromY+(f.toY-f.fromY)*t;
 }
 $("hud").style.opacity=String(1-.95*clamp((deathSequenceTime-.22)/1.30,0,1));
 if(deathSequenceTime>=DEATH_SEQUENCE_SECONDS)finish(false);
 return true;
}
function finish(won=false){if(won&&!window.WildDebugSandbox?.active)window.HimanekoGameCount?.track('clear',0);
 if(!P||mode==="over"||mode==="clear")return;
 const deathAlreadyPlayed=mode==="dying";
 // The autosave was cleared when death began, exactly once.
 resetControls();mode=won?"clear":"over";
 totalScore=Math.floor(elapsed*4+kills*88+(P.level-1)*110+totalScore);
 const scoreRecord=recordTopScore(totalScore);
 $("result-kicker").textContent=won?"生存の記録":"SURVIVAL REPORT";
 $("result-title").textContent=won?"生き延びた！":"死んでしまった";
 $("result-title").style.color=won?"#a1edbe":"#f5ede0";
 $("result-reason").textContent=won?"生存記録を残しました。":survivalReport(P.deathReason);
 const partySurvivors=P.squadIndividualId?window.WildSquad?.load?.():null;
 const heir=partySurvivors?.members?.find(m=>m.id===eligibleDeathHeirId&&m.alive!==false);
 const descent=$("death-lineage-status");
 if(descent){
  descent.classList.toggle("hidden",won||(!P.squadIndividualId&&!P.bossIndividualId));
  descent.textContent=!deathSavedWorld?"セーブを保護しました。再開する前にバックアップを確認してください。":
    [heir?"子が、同じ年・巣・預けた装備を継ぎます。":"世界の年数・巣・預けた装備は残ります。",
      deathWeaponLoss?.item?"装備中だった武器を失いました："+deathWeaponLoss.item.name:"",
      deathWeaponLoss?.ok===false?"武器の喪失は保存できませんでした。":""].filter(Boolean).join(" ");
 }
 $("retry-btn").textContent=(!won&&heir)?"子に継いで再開":partySurvivors?(partySurvivors.members.length?"仲間から新リーダーを選択":"別の動物を選んで再出発"):(getCheckpoints().some(s=>s.player.type===P.type)?"リトライ（同じ動物のチェックポイント）":"リトライ（同じ動物）");
 $("result-score").textContent=String(totalScore).padStart(6,"0");
 $("result-stats").innerHTML="<span>YEAR "+String(Math.floor(elapsed/120)).padStart(3,"0")+"</span><span>HUNT "+String(kills).padStart(2,"0")+"</span><span>LEVEL "+String(P.level).padStart(2,"0")+"</span>";
 renderTopScores(scoreRecord);
 if($("best-score"))$("best-score").textContent="BEST SCORE "+String(best).padStart(6,"0");
 $("squad-party-hud")?.classList.add("hidden");window.WildDeathShare?.finish?.(won);show("result");if(!won&&partySurvivors?.members?.length)showSquadDeathPicker(partySurvivors);
 else $("squad-death-choice")?.classList.add("hidden");
 if(!deathAlreadyPlayed)playEffect(won?"level":"death");
}
function clearStep(m,angle,step){
 const dx=Math.cos(angle),dy=Math.sin(angle);
 return !collides(m.x+dx*step*.45,m.y+dy*step*.45,m.r+4)&&!collides(m.x+dx*step,m.y+dy*step,m.r+4);
}
function chooseEscape(m,away,threat=P){
 if(m.type==="deer"||m.type==="serow"||m.type==="mountainGoat"){
  const crossing=window.WildEastExpedition?.bridgeEscape(m,threat,routeClear);
  if(Number.isFinite(crossing))return crossing;
 }
 const angles=[0,.44,-.44,.88,-.88,1.35,-1.35,1.9,-1.9,2.5,-2.5];
 let best=away,bestScore=-Infinity;
 // A blocked 78px sprint must not strand prey against a wall or canal bank.
 // Try shorter real routes, but favour the longest safe forward escape.
 for(const step of [78,44,24])for(const off of angles){
  const angle=away+off,x=m.x+Math.cos(angle)*step,y=m.y+Math.sin(angle)*step;
  if(!clearStep(m,angle,step))continue;
  const cover=visibleShrubCover()&&plants.some(p=>p.type===2&&Math.hypot(x-p.x,y-p.y)<p.r*.75)?1:0;
  const distance=threat?Math.hypot(x-threat.x,y-threat.y):0;
  const coverWeight=m.type==="rat"?3.3:m.type==="rabbit"?.5:.25;
  const forwardWeight=m.type==="rabbit"?3.3:m.type==="rat"?1.65:1.55;
  const sideStep=m.type==="pigeon"?Math.sin(off)*(m.evasionSide||1)*1.35:0;
  const score=Math.cos(off)*forwardWeight+distance*.003+cover*coverWeight+sideStep-Math.abs(off)*.1+step*.012;
  if(score>bestScore&&routeClear(m,{x,y},m.r)){bestScore=score;best=angle}
 }
 return best;
}
function startlePrey(m,threat,reason="alarm"){
 if(!m||m.hp<=0||!species[m.type]?.prey||!threat)return false;
 const away=Math.atan2(m.y-threat.y,m.x-threat.x);
 m.flee=Math.max(m.flee||0,reason==="hit"?2.6:2.15);
 m.fleeEnergy=Math.max(.42,m.fleeEnergy||0);
 m.evasionSide=-(m.evasionSide||1);
 m.dir=chooseEscape(m,away,threat);
 m.escapeTimer=.40;m.wander=0;m.navPath=null;
 m.restTime=0;m.resting=false;
 m.fleeThreatX=threat.x;m.fleeThreatY=threat.y;
 m.restCooldown=Math.max(m.restCooldown||0,11);
 m.restNeed=Math.min(Number.isFinite(m.restNeed)?m.restNeed:.6,.34);
 if(reason==="wake"&&P&&dist(P,m)<260)label(m.x,m.y-m.r-28,"目覚めた！","#ffe8ac");
 return true;
}
// A struck herd member warns nearby peaceful animals. Alarm spreads only one hop,
// with a per-animal cooldown and a hard budget; it never provokes the entire herd
// into attacking the player and never creates new wildlife.
const HERD_ALARM_FAMILIES=Object.freeze({
 deer:"grazer",serow:"grazer",zebra:"grazer",mountainGoat:"grazer",
 rabbit:"small",rat:"small",hedgehog:"small",armadillo:"small",
 pigeon:"bird",crow:"bird",frog:"wetland",carp:"wetland"
});
function alertNearbyPreyHerd(source,threat,reason="hit"){
 if(!source||!threat||!Array.isArray(mobs)||!Number.isFinite(elapsed))return 0;
 const family=HERD_ALARM_FAMILIES[source.type];
 if(!family||elapsed<(source.herdAlarmCooldown||0))return 0;
 source.herdAlarmCooldown=elapsed+3.5;
 const radius=family==="grazer"?230:family==="bird"?175:family==="wetland"?135:145;
 let warned=0;
 for(const other of mobs){
  if(warned>=5)break;
  if(other===source||other.hp<=0||other.companion||!species[other.type]?.prey||
     HERD_ALARM_FAMILIES[other.type]!==family||elapsed<(other.herdAlarmCooldown||0))continue;
  if(Math.hypot(other.x-source.x,other.y-source.y)>radius)continue;
  // Only alarm animals on the same side of walls; no impossible sound teleport.
  if(lineBlocked(source,other))continue;
  // Water animals must remain in their habitat; no land-based panic routing.
  if(other.type==="carp"&&waterDepth(other.x,other.y)<.035)continue;
  other.herdAlarmCooldown=elapsed+2.5;
  startlePrey(other,threat,"alarm");
  warned++;
 }
 return warned;
}
// Normally harmless wildlife becomes briefly defensive when the player hits it.
// The timer is only set by actual player damage; sight/noise never starts a chase.
const PREY_PROVOKE_SECONDS=Object.freeze({
 rat:4.5,rabbit:4.5,pigeon:4.2,crow:5.0,frog:3.5,snake:5.5,
 carp:3.8,armadillo:5.8,hedgehog:5.4,
 deer:7.2,serow:7.6,mountainGoat:7.8,zebra:7.5
});
function provokePreyAfterPlayerHit(m){
 const duration=PREY_PROVOKE_SECONDS[m.type]||6.0;
 const wasProvoked=elapsed<(m.provokedUntil||0);
 m.provokedUntil=Math.max(m.provokedUntil||0,elapsed+duration);
 m.counterFleeUntil=Math.max(m.counterFleeUntil||0,m.provokedUntil);
 m.provokedPauseUntil=Math.max(m.provokedPauseUntil||0,elapsed+.36);
 startlePrey(m,P,"hit"); // Initial flinch and evasive step before the charge.
 alertNearbyPreyHerd(m,P,"hit"); // Bystanders flee; only the struck animal retaliates.
 if(!wasProvoked)label(m.x,m.y-m.r-36,"反撃してくる！","#ffd39e");
}
function isProvokedPrey(m,sp,d){
 return !!sp?.prey&&m.hp>0&&elapsed<(m.provokedUntil||0)&&
  d<340&&(m.type!=="carp"||(waterDepth(P.x,P.y)>.035&&waterDepth(m.x,m.y)>.035));
}
// Wounded prey can strike backward while escaping. Most choose flight and only
// counter if the attacker stays close. No pursuit, teleport, or permanent aggro.
const PREY_WITH_OWN_DEFENSE=new Set(["mountainGoat","rat","rabbit","pigeon","crow","frog","snake","zebra","serow","deer"]);
function updateWoundedPreyDefense(m,sp,dt,d,spotted,angle){
 if(!sp?.prey||PREY_WITH_OWN_DEFENSE.has(m.type)||m.hp<=0)return;
 m.counterFleeCooldown=Math.max(0,(m.counterFleeCooldown||0)-dt);
 if(m.type==="hedgehog")m.quillPose=Math.max(0,Math.min(1,((m.quillUntil||0)-elapsed)/.36));
 if(m.type==="armadillo"){
  m.shellPose=Math.max(0,Math.min(1,((m.shellUntil||0)-elapsed)/.4));
  // The roll is a physical, close-range counter with one hit per shell.
  if(m.shellCounterReady&&(m.shellUntil||0)>elapsed&&d<P.r+m.r+18&&
     P.inv<=0&&(P.jumpHeight||0)<22&&!lineBlocked(m,P)){
   const damage=Math.max(2,Math.round(5*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
   P.hp=Math.max(0,P.hp-damage);hurtVoice(P,damage);P.inv=.45;P.lastCombatAt=elapsed;
   m.shellCounterReady=false;m.swing=Math.max(m.swing||0,.3);
   label(P.x,P.y-35,"甲羅の回転反撃 -"+damage,"#ffdbab");playEffect("damage");
  }
 }
 if(m.counterFleeArmed){
  // A stunned animal cannot execute a counterattack until it recovers.
  if(m.stun>0)return;
  m.counterFleeTell=Math.max(0,(m.counterFleeTell||0)-dt);
  if(m.counterFleeTell<=0){
   m.counterFleeArmed=false;
   m.swing=Math.max(m.swing||0,.24);
   const nearby=d<P.r+m.r+(m.type==="hedgehog"?24:38);
   const inWater=m.type!=="carp"||waterDepth(P.x,P.y)>.035;
   if(nearby&&inWater&&P.inv<=0&&(P.jumpHeight||0)<22&&!lineBlocked(m,P)){
    const base=m.type==="hedgehog"?4:m.type==="armadillo"?3:m.type==="carp"?2:Math.max(2,Math.round((sp.damage||2)*.46));
    const damage=Math.max(1,Math.round(base*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
    P.hp=Math.max(0,P.hp-damage);hurtVoice(P,damage);P.inv=.34;P.lastCombatAt=elapsed;
    shake=Math.max(shake,3);playEffect("damage");
    label(P.x,P.y-30,(m.type==="hedgehog"?"針の反撃":m.type==="armadillo"?"体当たり":m.type==="carp"?"尾びれの反撃":"逃走中の反撃")+" -"+damage,"#ffdbab");
   }else if(d<190)label(m.x,m.y-m.r-22,"反撃をかわした","#c4edcc");
   m.flee=Math.max(m.flee||0,1.6);
   m.dir=chooseEscape(m,angle+Math.PI,P);
  }
  return;
 }
 const recentlyStruck=elapsed<(m.counterFleeUntil||0)||elapsed<(m.provokedUntil||0);
 if(!recentlyStruck||!spotted||m.stun>0||m.counterFleeCooldown>0||(m.flee<=0&&!isProvokedPrey(m,sp,d))||
    d>P.r+m.r+(m.type==="hedgehog"?20:30)||P.inv>0||(m.type==="carp"&&waterDepth(P.x,P.y)<=.035))return;
 m.counterFleeArmed=true;
 m.counterFleeTell=m.type==="hedgehog"?.23:m.type==="carp"?.24:.30;
 m.counterFleeCooldown=m.type==="hedgehog"?3.0:3.8;
 m.swing=Math.max(m.swing||0,.12);
 label(m.x,m.y-m.r-23,m.type==="hedgehog"?"針を立てて反撃！":m.type==="armadillo"?"身を守りながら反撃！":"逃げながら反撃！","#ffdc9d");
}
// Prey lateral feints: real collision-checked movement, no teleport or invulnerability.
function advancePreyFeint(m,dt){
 const remaining=Math.max(0,m.feintRemaining||0),time=Math.max(0,m.feintTime||0);
 const travel=Math.min(remaining,Math.max(0,m.feintSpeed||0)*Math.min(dt,time));
 const steps=Math.max(1,Math.ceil(travel/7)),piece=travel/steps,angle=m.feintAngle||0;
 const ox=m.x,oy=m.y;
 for(let i=0;i<steps;i++){
  const x=m.x,y=m.y;
  move(m,Math.cos(angle)*piece,Math.sin(angle)*piece);
  if(Math.hypot(m.x-x,m.y-y)<piece*.45){m.feintTime=0;break}
 }
 const moved=Math.hypot(m.x-ox,m.y-oy);
 m.feintRemaining=Math.max(0,remaining-moved);
 m.feintTime=m.feintRemaining<.5?0:Math.max(0,m.feintTime-dt);
 m.vx=(m.x-ox)/Math.max(.001,dt);m.vy=(m.y-oy)/Math.max(.001,dt);
 m.step=(m.step||0)+moved*.05;m.flee=Math.max(m.flee,.45);
 return true;
}
function tryPreyFeint(m,sp,d,spotted,dt){
 if(!sp.prey)return false;
 m.feintCooldown=Math.max(0,(m.feintCooldown||0)-dt);
 if((m.feintTime||0)>0){
  if(m.stun>0||m.hp<=0){m.feintTime=0;return false}
  return advancePreyFeint(m,dt);
 }
 if(m.feintCooldown>0||m.stun>0||m.hp<=0||m.flee<=0||(m.fleeEnergy||0)<.28||m.defenseArmed||m.headbuttArmed||m.cornerArmed||m.counterFleeArmed)return false;
 const hunter=nearbyAwareWildPredator(m,150);
 const playerThreat=!!P&&spotted&&d<160&&!lineBlocked(m,P);
 if(!hunter&&!playerThreat)return false;
 const urgent=playerThreat&&(P.pendingStrike||P.pounceTime>0||P.jumpTime>0);
 const chance=Math.min(.11,dt*(urgent?(m.type==="rabbit"?1.55:m.type==="pigeon"?1.1:.82):(m.type==="rabbit"?.82:m.type==="pigeon"?.70:.64)));
 if(Math.random()>=chance)return false;
 m.feintCooldown=4.1+rnd(0,1.8);
 const threat=playerThreat?P:hunter,away=Math.atan2(m.y-threat.y,m.x-threat.x);
 const side=m.evasionSide||1,travel=m.type==="rabbit"?62:m.type==="rat"?40:48;
 for(const offset of [side*1.23,-side*1.23,side*.77,-side*.77]){
  const angle=away+offset,goal={x:m.x+Math.cos(angle)*travel,y:m.y+Math.sin(angle)*travel};
  if(collides(goal.x,goal.y,m.r+3)||!routeClear(m,goal,m.r+3))continue;
  m.feintAngle=angle;m.feintTime=.24;m.feintRemaining=travel;m.feintSpeed=travel/.24;
  m.fleeEnergy=Math.max(0,m.fleeEnergy-.25);m.evasionSide=-side;m.navPath=null;m.dir=angle;
  if(d<340)label(m.x,m.y-m.r-27,"フェイント！","#d7f3c6");
  return advancePreyFeint(m,dt);
 }
 return false;
}
// One dodge roll per cooldown, with species-specific agility. Huge herbivores
// do not side-hop like cats; elite agile predators still retain dangerous moves.
const WILD_EMERGENCY_EVASION=Object.freeze({
 strayCat:.24,wildFox:.14,weasel:.27,raccoonDog:.12,venomSnake:.15,dog:.33,
 cheetah:.31,lion:.20,tiger:.24,giraffe:.04,elephant:.02,hippo:.02,
 macaque:.25,chimpanzee:.22,blackBear:.07,gorilla:.09,
 hyena:.19,wildDog:.27,tanuki:.12,badger:.10,otter:.23,
 alpha:.49,oneEyedWolf:.39,albinoWolf:.65,blackPanther:.32,
 whiteTiger:.38,giantElephant:.02,giantGorilla:.06,rhino:.025,
 giantMoose:.05,giantBuffalo:.04,giantBoar:.07,oldBear:.09
});
function tryEnemyEmergencyEvade(m,sp,d,spotted){
 if(sp.prey||!spotted||!P||!P.pendingStrike||P.ambushStrike||m.hp<=0||
    m.stun>0||m.windup>0||m.chargeTime>0||(m.evadeTime||0)>0||(m.evadeCooldown||0)>0)return false;
 const range=P.pounceTime>0?210:Math.min(155,P.r+m.r+111);
 if(d>range||lineBlocked(m,P)||Math.cos(Math.atan2(m.y-P.y,m.x-P.x)-P.dir)<.38)return false;
 m.evadeCooldown=m.type==="wildFox"?2.2:1.4; // Failed evasions also incur recovery.
 if(Math.random()>=(WILD_EMERGENCY_EVASION[m.type]??(m.strongBoss?.35:.20)))return false;
 const away=Math.atan2(m.y-P.y,m.x-P.x),side=m.evasionSide||1;
 const travel=m.type==="boar"?58:m.type==="alpha"?74:m.type==="albinoWolf"?98:67;
 for(const offset of [side*1.26,-side*1.26,side*.75,-side*.75]){
  const angle=away+offset,goal={x:m.x+Math.cos(angle)*travel,y:m.y+Math.sin(angle)*travel};
  if(collides(goal.x,goal.y,m.r+3)||!routeClear(m,goal,m.r+3))continue;
  m.evadeAngle=angle;m.evadeTime=.29;m.evadeDuration=.29;
  m.evadeRemaining=travel;m.evadeSpeed=travel/.29;
  m.evadeCooldown=(m.type==="albinoWolf"?3.1:m.type==="wildFox"?5.2:4.0)+rnd(0,1.2);m.evasionSide=-side;
  m.windup=0;m.chargeTime=0;m.sheltered=false;m.shelterX=null;m.shelterY=null;m.shelterDoorX=null;m.shelterDoorY=null;m.shelterPhase=0;
  m.navPath=null;m.attack=Math.max(m.attack,.45);m.alert=Math.max(m.alert,2);
  m.dir=angle;label(m.x,m.y-m.r-29,"飛び逃げ！","#e4ffbc");
  playEffect("jump",{volume:.14});
  return true;
 }
 return false;
}
function advanceEnemyEvade(m,dt){
 const duration=Math.max(.01,m.evadeDuration||.29),time=Math.max(0,m.evadeTime||0);
 const travel=Math.min(Math.max(0,m.evadeRemaining||0),Math.max(0,m.evadeSpeed||0)*Math.min(dt,time));
 const ox=m.x,oy=m.y,steps=Math.max(1,Math.ceil(travel/7)),angle=m.evadeAngle||0;
 let blocked=false;
 for(let i=0;i<steps;i++){
  const x=m.x,y=m.y;
  move(m,Math.cos(angle)*travel/steps,Math.sin(angle)*travel/steps);
  if(Math.hypot(m.x-x,m.y-y)<travel/steps*.5){blocked=true;break;}
 }
 const moved=Math.hypot(m.x-ox,m.y-oy);
 m.evadeRemaining=Math.max(0,(m.evadeRemaining||0)-moved);
 m.evadeTime=blocked||m.evadeRemaining<.5?0:Math.max(0,time-dt);
 m.evadeHeight=m.evadeTime>0?Math.max(0,Math.sin(Math.PI*(1-m.evadeTime/duration))*19):0;
 m.vx=(m.x-ox)/Math.max(.001,dt);m.vy=(m.y-oy)/Math.max(.001,dt);
 m.step=(m.step||0)+moved*.05;
}
// Wild predators intercept moving prey from a flank, but never route through walls.
function wildPreyInterceptPoint(m,prey,sp,distance){
 const direct={x:prey.x,y:prey.y};
 const cave=MOUNTAIN?.zone(m.x)==="cave"&&MOUNTAIN.zone(prey.x)==="cave";
 const caveHunter=cave&&["weasel","wildFox","raccoonDog"].includes(m.type);
 // Calm prey can be approached from downwind. This is an actual walkable
 // waypoint, not teleportation; pursuit reverts to direct chase on alarm.
 if(!cave&&distance>125&&distance<255&&(prey.flee||0)<=0){
  const current=Math.cos(Math.atan2(m.y-prey.y,m.x-prey.x)-windDirection);
  if(current<.20){
   const lead=clamp(distance*.40,64,102);
   const x=clamp(prey.x+Math.cos(windDirection)*lead,35,WORLD.w-35);
   const y=clamp(prey.y+Math.sin(windDirection)*lead,35,WORLD.h-35);
   if(Math.hypot(x-m.x,y-m.y)>55&&!collides(x,y,m.r+5)&&routeClear(m,{x,y},m.r+5))
    return {x,y};
  }
 }
 const flanker=["dog","alpha","blackPanther","oneEyedWolf","whiteTiger","albinoWolf"].includes(m.type);
 if((!flanker&&!caveHunter)||distance<(caveHunter?48:115)||distance>(caveHunter?325:235)||(prey.flee||0)<=0)return direct;
 const speed=Math.hypot(prey.vx||0,prey.vy||0);
 const heading=speed>38?Math.atan2(prey.vy,prey.vx):prey.dir;
 if(!Number.isFinite(heading))return direct;
 const lead=clamp(distance/(sp.speed+100),.18,caveHunter?.34:.45);
 const forward=clamp(speed*lead,caveHunter?12:25,caveHunter?48:65);
 const sideOffset=caveHunter?clamp(distance*.13,12,32):clamp(distance*.27,35,58);
 const preferred=m.flankSide||1;
 for(const side of [preferred,-preferred]){
  const x=clamp(prey.x+Math.cos(heading)*forward-Math.sin(heading)*side*sideOffset,35,WORLD.w-35);
  const y=clamp(prey.y+Math.sin(heading)*forward+Math.cos(heading)*side*sideOffset,35,WORLD.h-35);
  if((!caveHunter||MOUNTAIN.zone(x)==="cave")&&!collides(x,y,m.r+5)&&
     routeClear(m,{x,y},m.r+5))return {x,y};
 }
 return direct;
}
/* WILD-PREDATOR-CHAIN-V1: Strong predators share real prey, escape, collision and corpse ecology.
 * Giant boars remain grazers. A wild kill never grants player DNA or trophies. */
const WILD_PREDATOR_TYPES=new Set(["strayCat","wildFox","weasel","raccoonDog","cheetah","lion","venomSnake","snake","giantLizard","dog","alpha","giantSnake","oldBear","blackPanther","oneEyedWolf","whiteTiger","giantHyena","giantLion","giantCrocodile","giantHippo","giantAnaconda","albinoWolf","giantEagle","macaque","chimpanzee","otter","manul","tibetanFox","shoebill","penguin"]);
const WILD_DIETS={
 // P2 specialist food webs: all four can kill, feed and leave harvestable corpses.
 // Their prey choice and habitat are distinct, not a generic damage modifier.
 manul:["rat","pigeon","rabbit","frog","weasel"],
 tibetanFox:["rat","rabbit","pigeon","frog","weasel"],
 shoebill:["frog","rat","carp","pigeon"],
 penguin:["carp","frog","rat"],
 otter:["frog","carp","rat"],
 lion:["deer","zebra","boar","serow","mountainGoat"],
 cheetah:["rabbit","deer","serow","mountainGoat"],
 dog:["rabbit","rat","deer","boar"],
 alpha:["deer","boar","rabbit","zebra","serow"],
 wildFox:["rat","rabbit","pigeon","crow","frog","weasel"],
 strayCat:["rat","pigeon","crow","rabbit","frog"],
 weasel:["rat","rabbit","frog"],
 snake:["rat","frog","rabbit"],
 venomSnake:["rat","frog","rabbit"],
 raccoonDog:["rat","rabbit","frog","pigeon"],
 blackPanther:["deer","boar","zebra","serow"],
 oneEyedWolf:["deer","boar","rabbit","zebra"],
 albinoWolf:["deer","boar","rabbit","serow"],
 whiteTiger:["deer","boar","zebra","serow"],
 oldBear:["deer","boar","rabbit","rat"],
 giantLion:["deer","zebra","boar","serow"],
 giantHyena:["deer","zebra","boar","rabbit"],
 giantLizard:["rabbit","rat","boar"],
 giantSnake:["rabbit","rat","deer"],
 macaque:["rat","frog","pigeon"],
 chimpanzee:["rat","rabbit","frog"]
};
const WILD_FORAGERS=new Set(["serow","mountainGoat","rat","rabbit","pigeon","crow","frog","deer","zebra","giraffe","elephant","hippo","boar","giantBoar","giantMoose","giantBuffalo","rhino","giantGorilla","giantElephant","macaque","chimpanzee"]);
function isWildPredator(m){return !!m&&m.hp>0&&!m.companion&&WILD_PREDATOR_TYPES.has(m.type);}
function nearbyVisibleWildPredator(m,range=165){
 let nearest=null,best=range;
 for(const q of mobs){if(q===m||!isWildPredator(q)||((m.type==="macaque"||m.type==="chimpanzee")&&q.type===m.type))continue;const d=dist(m,q);if(d<best&&!lineBlocked(m,q)){nearest=q;best=d;}}
 return nearest;
}
// NPC scent uses the same saved wind and weather as player stealth.
// Smell may pass a wall, but movement and every attack still use collision/LOS.
function nearbyAwareWildPredator(m,range=165){
 let nearest=null,best=range;
 for(const q of mobs){
  if(q===m||!isWildPredator(q)||((m.type==="macaque"||m.type==="chimpanzee")&&q.type===m.type))continue;
  const d=dist(m,q);
  if(d>=best)continue;
  const visible=!lineBlocked(m,q);
  const smelled=d<Math.min(range,scentReachTo(m,q)*1.5);
  if(visible||smelled){nearest=q;best=d;}
 }
 return nearest;
}
function defendBuffaloHerd(m){
 if(m.type!=="giantBuffalo"||(m.wildAttack||0)>0||m.hp<=0)return false;
 const q=mobs.find(q=>q!==m&&isWildPredator(q)&&dist(m,q)<m.r+q.r+35&&!lineBlocked(m,q));
 if(!q)return false;
 m.wildAttack=2.3;m.swing=.22;m.dir=Math.atan2(q.y-m.y,q.x-m.x);
 q.hp=Math.max(0,q.hp-22);q.stun=Math.max(q.stun||0,.65);q.flee=Math.max(q.flee||0,1.1);
 if(q.hp<=0)carcasses.push(animalRemains(q));
 for(const v of mobs)if(v!==m&&v.hp>0&&v.type==="boar"&&dist(m,v)<195){v.flee=Math.max(v.flee||0,1.6);v.fleeThreatX=q.x;v.fleeThreatY=q.y;}
 if(P&&dist(P,m)<390)label(m.x,m.y-m.r-28,"群れを守る角突き！","#ffcf96");
 return true;
}
function huntWildPrey(m,sp,spotted,playerDistance){
 if(!isWildPredator(m)||(m.feedClaimToken&&m.feedClaimUntil>elapsed)||(m.feedAfterKill||0)>0||(spotted&&!m.apexHunter)||((m.alert||0)>0&&!m.apexHunter)||(m.flee||0)>0||
    (m.windup||0)>0||(m.chargeTime||0)>0||(m.stun||0)>0||
    (m.evadeTime||0)>0){
  m.wildTargetX=null;m.wildTargetY=null;m.wildTargetAt=-1;
  return null;
 } // Inactive hunters must not reserve stale prey.
 const caveScent=MOUNTAIN?.zone(m.x)==="cave";
 const diet=m.apexHunter?null:(WILD_DIETS[m.type]||null);
 const maxRangeBase=["strayCat","weasel","snake","venomSnake","macaque","chimpanzee"].includes(m.type)?165:["manul","tibetanFox"].includes(m.type)?235:m.type==="shoebill"?210:m.type==="penguin"?225:m.type==="otter"?240:m.type==="cheetah"?360:m.type==="lion"?320:m.type==="wildFox"?215:m.type==="albinoWolf"?335:m.type==="giantLizard"?285:m.type==="giantLion"?345:m.type==="blackPanther"?320:m.type==="oneEyedWolf"?315:m.type==="whiteTiger"?335:m.type==="giantHyena"?355:m.type==="giantSnake"?215:m.type==="oldBear"?255:250;
 const maxRange=m.apexHunter?640:caveScent?Math.max(330,maxRangeBase):maxRangeBase;
 let prey=null,best=maxRange,bestScore=Infinity;
 for(const q of mobs){
  if(q===m||q.hp<=0||q.companion||q.squadIndividualId||q.bossIndividualId||
     q.releasedIndividualId||q.strongBoss||q.worldEndBoss)continue;
  if(m.apexHunter){
   // An apex can prey on predators and even elephants, but never on owned,
   // released or boss identities. Ground predators do not hunt in deep water.
   if(isAquaticStrong(q)||waterDepth(q.x,q.y)>.25)continue;
  }else if(!(species[q.type]?.prey||(q.type==="boar"&&m.type!=="giantSnake"))||(diet&&!diet.includes(q.type)))continue;
  if(!diet&&["strayCat","wildFox","weasel","snake","venomSnake","raccoonDog","macaque","chimpanzee"].includes(m.type)){
   const smallPrey=["rat","frog","pigeon","crow","weasel"];
   if(["wildFox","weasel","raccoonDog"].includes(m.type))smallPrey.push("rabbit"); // Cave mammal predators can hunt cave rabbits.
   if(!smallPrey.includes(q.type))continue;
  }
  const distance=dist(m,q);
  // Scent can cross a pillar; the existing bite check still needs clear LOS.
  const caveTrail=caveScent&&MOUNTAIN.zone(q.x)==="cave"&&distance<=325;
  const windTrail=distance<=Math.min(maxRange,scentReachTo(m,q)*1.65);
  if(distance>=maxRange||!(caveTrail||windTrail||!lineBlocked(m,q)))continue;
  if(m.type==="shoebill"||m.type==="penguin"){
   const hunterDepth=waterDepth(m.x,m.y),preyDepth=waterDepth(q.x,q.y);
   if(m.type==="shoebill"&&(hunterDepth>.24||preyDepth>.24))continue;
   // Penguin prey is limited to the shore and traversable shallows.
   if(m.type==="penguin"&&(hunterDepth>.65||preyDepth>.65))continue;
   if(q.type==="carp"&&(hunterDepth<=.025||preyDepth<=.025))continue;
  }
  if(m.type==="otter"){
   const wet=weather==="RAIN"||weather==="THUNDER";
   const waterHunter=waterDepth(m.x,m.y)>.04,waterPrey=waterDepth(q.x,q.y)>.04;
   if(q.type==="carp"&&(!waterHunter||!waterPrey))continue;
   if(!wet&&!waterHunter&&!waterPrey)continue;
  }
  // Nearby cave hunters split live prey instead of crowding one target.
  // Last target coordinates already serialize safely in SAVE_SCHEMA2.
  let claimed=0;
  if(caveScent)for(const h of mobs){
   if(h===m||h.hp<=0||!isWildPredator(h)||(h.alert||0)>0||
      (h.feedAfterKill||0)>0||!Number.isFinite(h.wildTargetAt)||
      elapsed-h.wildTargetAt>1.2||dist(h,q)>235||
      !Number.isFinite(h.wildTargetX)||!Number.isFinite(h.wildTargetY))continue;
   if(Math.hypot(h.wildTargetX-q.x,h.wildTargetY-q.y)<Math.max(28,q.r+15))claimed++;
   if(claimed>=2)break;
  }
  // Maintain a moving target without switching between nearby prey.
  // Existing target coordinates and timestamp are SAVE_SCHEMA2-compatible.
  const tracked=Number.isFinite(m.wildTargetAt)&&elapsed-m.wildTargetAt<.8&&
   Number.isFinite(m.wildTargetX)&&Number.isFinite(m.wildTargetY)&&
   Math.hypot(m.wildTargetX-q.x,m.wildTargetY-q.y)<Math.max(36,q.r+sp.speed*.30);
  const chosenDiet=diet?Math.max(0,diet.indexOf(q.type)):0;
  const score=distance+chosenDiet*17+claimed*68-(tracked?Math.min(65,38+distance*.07):0)-(m.type==="otter"&&waterDepth(q.x,q.y)>.07?Math.min(65,25+waterDepth(q.x,q.y)*48):0);
  if(score<bestScore){bestScore=score;best=distance;prey=q;}
 }
 if(!prey){m.wildTargetX=null;m.wildTargetY=null;m.wildTargetAt=-1;return null;}
 if(best<220&&(prey.flee||0)<=0&&species[prey.type]?.prey)startlePrey(prey,m,"alarm");
 // Lions and cheetahs have brief high-speed bursts, not permanent max-speed cruising.
 m.huntSprintLeft=Math.max(0,(m.huntSprintLeft||0));
 m.huntSprintCooldown=Math.max(0,(m.huntSprintCooldown||0));
 if(["lion","cheetah","wildFox"].includes(m.type)&&best<260&&best>m.r+prey.r+25&&m.huntSprintCooldown<=0){
  m.huntSprintLeft=m.type==="lion"?1.7:m.type==="cheetah"?1.25:1.15;
  m.huntSprintCooldown=m.type==="lion"?6:m.type==="cheetah"?6.5:5;
  if(P&&dist(P,m)<380)label(m.x,m.y-m.r-34,m.type==="lion"?"獅子の短距離加速！":m.type==="cheetah"?"チーターの疾走！":"狐の跳躍！","#fbd6a1");
 }
 const intercept=wildPreyInterceptPoint(m,prey,sp,best);
 m.dir=steerPursuit(m,intercept.x,intercept.y);
 m.wildTargetX=prey.x;m.wildTargetY=prey.y;m.wildTargetAt=elapsed;
 if(best<m.r+prey.r+20&&(m.wildAttack||0)<=0&&!lineBlocked(m,prey)){
  m.wildAttack=m.apexHunter?.85:["strayCat","weasel","snake","venomSnake"].includes(m.type)?2.1:m.type==="otter"?1.55:m.type==="manul"?1.35:m.type==="tibetanFox"?1.25:m.type==="shoebill"?1.85:m.type==="penguin"?1.55:m.type==="wildFox"?1.7:m.type==="albinoWolf"?1.38:m.type==="blackPanther"?1.35:m.type==="whiteTiger"?1.4:m.type==="giantLion"?1.55:m.type==="giantHyena"?1.2:m.type==="oneEyedWolf"?1.65:m.type==="giantSnake"?2.1:m.type==="oldBear"?2.0:m.type==="giantLizard"?1.45:m.type==="dog"?1.6:1.8;
  const bite=["strayCat","wildFox","weasel","snake","venomSnake","raccoonDog","otter","manul","tibetanFox","shoebill","penguin"].includes(m.type)?Math.max(2,Math.round(sp.damage*(m.type==="shoebill"?1.1:m.type==="manul"?.88:m.type==="tibetanFox"?.82:m.type==="penguin"?.78:m.type==="otter"?.88:.70))):m.type==="dog"?Math.max(2,Math.round(sp.damage*.22)):
   m.type==="alpha"?Math.max(5,Math.round(sp.damage*.45)):
   Math.max(6,Math.round(sp.damage*(m.type==="albinoWolf"?.42:m.type==="oldBear"?.32:m.type==="giantSnake"?.35:.38)));
  const swallow=m.apexHunter&&prey.r<=Math.min(35,m.r*.45);
  const strike=m.apexHunter?(swallow?prey.hp:Math.max(5,Math.ceil((prey.maxHp||prey.hp)/3))):bite;
  prey.hp=Math.max(0,prey.hp-strike);hurtVoice(prey,strike);
  // A cornered larger grazer can counter a predator. Damage is real and cooldown-limited.
  if(prey.hp>0&&(["boar","deer","zebra","serow","mountainGoat"].includes(prey.type)||
     (["frog","giantTreeFrog","pacmanFrog"].includes(prey.type)&&waterDepth(prey.x,prey.y)>.04))&&
     (prey.attack||0)<=0&&!lineBlocked(prey,m)){
   const aquaticFrog=["frog","giantTreeFrog","pacmanFrog"].includes(prey.type);
   const guard=aquaticFrog?Math.max(2,Math.round((species[prey.type]?.damage||5)*.42)):prey.type==="boar"?18:prey.type==="zebra"?15:prey.type==="mountainGoat"?13:prey.type==="serow"?11:8;
   m.hp=Math.max(0,m.hp-guard);hurtVoice(m,guard);prey.attack=aquaticFrog?3.6:2.8;prey.swing=aquaticFrog?.38:.26;
   m.stun=Math.max(m.stun||0,aquaticFrog?.48:.21);m.flee=Math.max(m.flee||0,aquaticFrog?.52:.24);
   if(aquaticFrog){
    const angle=Math.atan2(m.y-prey.y,m.x-prey.x);
    move(m,Math.cos(angle)*Math.min(24,prey.r+12),Math.sin(angle)*Math.min(24,prey.r+12));
    prey.wetLandingRipple=.5;prey.wetLandingWater=true;
   }
   if(P&&dist(P,prey)<380)label(prey.x,prey.y-prey.r-24,"反撃！ -"+guard,"#f6d8a7");
   if(m.hp<=0){carcasses.push(animalRemains(m));m.wildTargetX=null;m.wildTargetY=null;m.wildTargetAt=-1;}
  }
  // Animate the actual damaging body strike in both Canvas and WebGL,
  // including beak, forepaw and flipper. These are existing transient pose
  // fields and never introduce a new SAVE_SCHEMA2 format.
  if(["manul","tibetanFox","shoebill","penguin"].includes(m.type)){
   m.attackAction=Math.max(Number(m.attackAction)||0,.38);
   m.windup=0;
   if(m.type==="shoebill"){
    m.beakStrike=true;m.beakVisual=.46;m.shoebillSwingTime=.35;
   }else if(m.type==="penguin"){
    m.flipperStrike=.43;
   }else if(m.type==="manul"){
    m.pounceTime=Math.max(Number(m.pounceTime)||0,.24);
   }else{
    m.attackActionStep=3;
   }
  }
  prey.flash=Math.max(prey.flash||0,.18);m.swing=Math.max(m.swing||0,.18);
  if(prey.hp>0){
   if(!startlePrey(prey,m,"hit")){prey.flee=1.8;prey.dir=Math.atan2(prey.y-m.y,prey.x-m.x);}
  }else{
   if(swallow){
    // A small animal is swallowed immediately; there is no corpse to collect.
    prey._killRegistered=true;m.feedAfterKill=2.3;
    m.wildTargetX=null;m.wildTargetY=null;m.wildTargetAt=-1;
   }else claimPredatorKill(m,prey);
   if(species[prey.type].prey){
    const zone=regionAt(prey.x,prey.y);
    ecology[zone].prey=Math.max(4,ecology[zone].prey-1);
   }
  }
  if(P&&dist(P,m)<520)label(prey.x,prey.y-prey.r-20,swallow&&prey.hp<=0?"丸のみ！":prey.hp>0?"野生の狩り -"+strike:"大型獲物を捕食","#eac6a1");
 }
 if(m.hp<=0)return null;
 const sprint=(m.huntSprintLeft||0)>0?(m.type==="lion"?1.36:m.type==="cheetah"?1.42:1.14):1;
 const pace=m.apexHunter?1.1:m.type==="otter"?(waterDepth(m.x,m.y)>.04?(weather==="RAIN"||weather==="THUNDER"?1.45:1.22):.85):m.type==="manul"?.72:m.type==="tibetanFox"?.90:m.type==="shoebill"?.58:m.type==="penguin"?(waterDepth(m.x,m.y)>.03?1.04:.70):m.type==="lion"?.91:m.type==="cheetah"?.90:m.type==="albinoWolf"?.99:m.type==="blackPanther"?.92:m.type==="whiteTiger"?.95:m.type==="giantLion"?.90:m.type==="giantHyena"?.98:m.type==="oneEyedWolf"?.91:m.type==="giantSnake"?.76:.75;
 return {vx:Math.cos(m.dir)*sp.speed*pace*sprint,vy:Math.sin(m.dir)*sp.speed*pace*sprint};
}
// Choose a real road bridge before generic A* when wildlife crosses open water.
function wildlifeBridgeWaypoint(m,goal){
 let best=null;
 const consider=(near,far)=>{
  if(collides(near.x,near.y,m.r+4)||collides(far.x,far.y,m.r+4)||!routeClear(near,far,m.r))return;
  const farVisible=routeClear(m,far,m.r);
  if(!farVisible&&!routeClear(m,near,m.r))return;
  const cost=dist(m,near)+dist(near,far)+dist(far,goal);
  if(!best||cost<best.cost)best={point:farVisible?far:near,cost};
 };
 if(m.y>=0&&m.y<2600&&goal.y>=0&&goal.y<2600){
  const side=Math.sign(m.x-riverAxis(m.y)),other=Math.sign(goal.x-riverAxis(goal.y));
  if(side&&side===-other&&Math.abs(goal.x-riverAxis(goal.y))>133){
   for(const y of roadsY){if(y>=2600)continue;
    const axis=riverAxis(y),offset=133+m.r+24;
    consider({x:axis+side*offset,y},{x:axis-side*offset,y});
   }
  }
 }
 if(m.x>=5600&&m.x<8400&&goal.x>=5600&&goal.x<8400&&m.y>=2600&&goal.y>=2600){
  const side=Math.sign(m.y-canalAxis(m.x)),other=Math.sign(goal.y-canalAxis(goal.x));
  if(side&&side===-other&&Math.abs(goal.y-canalAxis(goal.x))>100){
   for(const x of roadsX){if(x<5600||x>=8400)continue;
    const axis=canalAxis(x),offset=100+m.r+24;
    consider({x,y:axis+side*offset},{x,y:axis-side*offset});
   }
  }
 }
 if(MOUNTAIN&&Math.min(m.y,goal.y)>=2450&&Math.max(m.y,goal.y)<=4650){
  for(const stream of [MOUNTAIN.creek,MOUNTAIN.gorge]){
   if(!stream||Math.abs(m.y-stream.bridgeY)>700)continue;
   const destinationSide=Math.sign(goal.x-stream.xAt(goal.y));
   const offset=Math.max(55,stream.halfWidth)+m.r+24;
   const along=(m.x-stream.xAt(m.y))*destinationSide;
   if(!destinationSide||along>=offset||
      (along>=0&&Math.abs(m.y-stream.bridgeY)>stream.bridgeHalf))continue;
   const side=-destinationSide;
   // Aim just inside the closest deck edge so a chase stays on the banks
   // until the animal can cut diagonally across a clear part of the bridge.
   const margin=stream.bridgeHalf-m.r-15;
   if(margin<=0)continue;
   const y=clamp(m.y,stream.bridgeY-margin,stream.bridgeY+margin);
   const x=stream.xAt(y);
   consider({x:x+side*offset,y},{x:x-side*offset,y});
  }
 }
 return best?.point||null;
}
// Small cave-only path graph follows real stone collision without rebuilding
// the full world grid for every NPC hunting or scavenging behind a pillar.
function caveWildlifePath(m,goal){
 if(!MOUNTAIN?.cave||m.r>34||MOUNTAIN.zone(m.x)!=="cave"||MOUNTAIN.zone(goal.x)!=="cave")return null;
 const {start,end}=MOUNTAIN.cave,anchors=[];
 for(let x=start+24;x<end;x+=38){const p={x,y:MOUNTAIN.center(x)};if(!collides(p.x,p.y,m.r+5))anchors.push(p);}
 const starts=[],ends=[];
 for(let i=0;i<anchors.length;i++){
  const p=anchors[i];if(routeClear(m,p,m.r))starts.push({i,cost:dist(m,p)});
  if(routeClear(p,goal,m.r))ends.push({i,cost:dist(p,goal)});
 }
 let best=null,bestCost=Infinity;
 for(const a of starts)for(const b of ends){
  const cost=a.cost+b.cost+Math.abs(a.i-b.i)*40;
  if(cost<bestCost){bestCost=cost;best={a:a.i,b:b.i};}
 }
 if(!best)return null;
 const path=[],step=best.a<=best.b?1:-1;
 for(let i=best.a;;i+=step){path.push(anchors[i]);if(i===best.b)break;}
 for(let i=1;i<path.length;i++)if(!routeClear(path[i-1],path[i],m.r))return null;
 return path.concat([{x:goal.x,y:goal.y}]);
}
function steerPursuit(m,tx,ty){
 const goal={x:tx,y:ty},desired=Math.atan2(ty-m.y,tx-m.x),distance=dist(m,goal);
 const look=clamp(distance*.45,42,94);
 const caveChase=MOUNTAIN?.zone(m.x)==="cave"&&MOUNTAIN.zone(tx)==="cave";
 if(caveChase&&distance>60){
  // Replan if a pillar blocks progress; never teleport an animal.
  if(!Number.isFinite(m.navProbeAt)||elapsed-m.navProbeAt>=.72){
   if(Number.isFinite(m.navProbeAt)&&
      Math.hypot(m.x-m.navProbeX,m.y-m.navProbeY)<9&&!routeClear(m,goal,m.r)){
    m.navPath=null;m.navIndex=0;m.navRetry=0;m.avoidSide=-(m.avoidSide||1);
   }
   m.navProbeAt=elapsed;m.navProbeX=m.x;m.navProbeY=m.y;
  }
 }else m.navProbeAt=-1;
 if(MOUNTAIN&&m.alert>0&&WILD_PREDATOR_TYPES.has(m.type)&&window.WildSnowGap?.near(m,MOUNTAIN.rockGap)){
  const rock=window.WildSnowGap.pursue(m,goal,elapsed,{gap:MOUNTAIN.rockGap,
   segment:(a,b,r,actor)=>{
    const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/8));
    for(let j=0;j<=steps;j++){
     const f=j/steps,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
     if(waterDepth(x,y)>=.025||collides(x,y,r,actor))return false;
    }
    return true;
   },detour:actor=>{
    if(dist(P,actor)>330)return;
    playEffect("step",{volume:.19,rate:.68,pan:clamp((actor.x-P.x)/260,-1,1)});
   }});
  if(rock){m.navPath=null;return Math.atan2(rock.y-m.y,rock.x-m.x);}
 }
 if(routeClear(m,goal,m.r)){m.navPath=null;return desired}
 const bridge=wildlifeBridgeWaypoint(m,goal);
 if(bridge){m.navPath=null;return Math.atan2(bridge.y-m.y,bridge.x-m.x)}
 const stale=!m.navGoal||dist(m.navGoal,goal)>70;
 if((stale||!m.navPath||m.navIndex>=m.navPath.length)&&elapsed>=(m.navRetry||0)&&navPlansThisFrame<2){
   navPlansThisFrame++;
  m.navPath=caveWildlifePath(m,goal)||routeTo(goal,m);m.navGoal={x:tx,y:ty};m.navIndex=0;
  m.navRetry=elapsed+(caveChase?.48:1.05);
 }
 if(m.navPath&&m.navPath.length){
  while(m.navIndex<m.navPath.length-1&&dist(m,m.navPath[m.navIndex])<30&&
   routeClear(m,m.navPath[m.navIndex+1],m.r))m.navIndex++;
  const next=m.navPath[m.navIndex];
  if(next&&routeClear(m,next,m.r))return Math.atan2(next.y-m.y,next.x-m.x);
 }
 if(!m.avoidSide)m.avoidSide=((Math.floor(m.x/90)+Math.floor(m.y/90))%2?1:-1);
 let best=null,bestScore=-Infinity;
 for(const offset of [.42,.82,1.22,1.65,2.12]){
  for(const side of [m.avoidSide,-m.avoidSide]){
   const angle=desired+offset*side;
   if(!clearStep(m,angle,look))continue;
   const score=Math.cos(offset)*2.4+(side===m.avoidSide?.38:0);
   if(score>bestScore){bestScore=score;best=angle}
  }
 }
 if(best!==null){m.avoidSide=Math.sign(Math.atan2(Math.sin(best-desired),Math.cos(best-desired)))||m.avoidSide;return best}
 return desired+Math.PI*.65*m.avoidSide;
}
const WEATHER_NAMES={CLEAR:"晴れ",CLOUDY:"曇り",RAIN:"雨",THUNDER:"雷雨",FOG:"霧",WIND:"強風",SNOW:"雪"};
const RAIN_ADAPTED_TYPES=new Set(["frog","giantTreeFrog","pacmanFrog","otter","hippo","crocodile","carp","penguin","shoebill","giantCrocodile","giantHippo","giantAnaconda"]);

// Wetland recovery is a live survival advantage, not a permanent stat upgrade.
// Rain or thunder and accessible water are both required; no resurrection and no save schema changes.
const WETLAND_RECOVERY_TYPES=new Set(["frog","giantTreeFrog","pacmanFrog","otter"]);
function wetlandRecovery(type,x,y,sky=weather){
 if(!WETLAND_RECOVERY_TYPES.has(type)||(sky!=="RAIN"&&sky!=="THUNDER"))return 0;
 const depth=waterDepth(x,y);
 if(depth<=.025||depth>.75)return 0;
 return sky==="THUNDER"?1.25:1;
}
function rainStrength(type,sky=weather){
 if((sky!=="RAIN"&&sky!=="THUNDER")||!RAIN_ADAPTED_TYPES.has(type))return 1;
 const frog=type==="frog"||type==="giantTreeFrog"||type==="pacmanFrog";
 return frog?(sky==="THUNDER"?1.34:1.29):(sky==="THUNDER"?1.28:1.22);
}


 // Water-seeking is an actual wildlife navigation choice, not just a rain stat.
 // Sample at most once per 1.8 seconds per NPC; reuse the cached refuge.
 const WETLAND_REFUGE_TYPES=new Set(["frog","giantTreeFrog","pacmanFrog","otter","hippo","crocodile","giantCrocodile","giantHippo","giantAnaconda"]);
 function wetlandRefuge(m,dt,threat=null){
  if(!m||!WETLAND_REFUGE_TYPES.has(m.type))return null;
  const raining=weather==="RAIN"||weather==="THUNDER";
  const floodNearby=window.WildDisaster?.floodDepth?.(m.x,m.y,elapsed/120)>.04;
  if(!raining&&!floodNearby)return null;
  const currentDepth=waterDepth(m.x,m.y);
  if(currentDepth>.14)return {vx:0,vy:0,inWater:true};
  m.wetlandSearch=(m.wetlandSearch||0)-dt;
  if(m.wetlandSearch<=0){
   m.wetlandSearch=1.8;
   let best=null,bestScore=-Infinity;
   const origin=Math.atan2((threat?m.y-threat.y:Math.sin(elapsed+m.x)),(threat?m.x-threat.x:Math.cos(elapsed+m.y)));
   for(let ring=1;ring<=3;ring++)for(let i=0;i<8;i++){
    const a=origin+i*Math.PI/4,range=ring*75;
    const x=m.x+Math.cos(a)*range,y=m.y+Math.sin(a)*range;
    if(x<45||y<45||x>WORLD.w-45||y>WORLD.h-45||collides(x,y,m.r,null,true))continue;
    const depth=waterDepth(x,y);
    if(depth<.06)continue;
    const score=depth*2.1-ring*.24+(threat?Math.min(1,Math.hypot(x-threat.x,y-threat.y)/280):0);
    if(score>bestScore){bestScore=score;best={x,y};}
   }
   m.wetlandGoal=best;
  }
  const goal=m.wetlandGoal;
  if(!goal||waterDepth(goal.x,goal.y)<.03||Math.hypot(goal.x-m.x,goal.y-m.y)<Math.max(18,m.r))return null;
  const direction=steerPursuit(m,goal.x,goal.y);
  m.dir=direction;
  const speed=(species[m.type]?.speed||75)*.68;
  return {vx:Math.cos(direction)*speed,vy:Math.sin(direction)*speed,inWater:false};
 }

function currentSnowpack(){return window.WildWorldClock?.snowpackAt?.(elapsed)||0;}
/* JMA Tokyo monthly normal days with >=1.0 mm precipitation (1991-2020).
 * A game DAY samples a stable Tokyo-style climate day; rainfall occupies a
 * short episode of the day rather than making every wet day rain constantly.
 * The 365-day climate calendar repeats independently of future YEAR mechanics.
 * Reference: JMA Tokyo station 47662 nml_sfc_ym 1991-2020.
 */
const TOKYO_MONTH_LENGTHS=[31,28,31,30,31,30,31,31,30,31,30,31];
const TOKYO_RAIN_DAYS=[4.5,5.2,9.2,9.5,10.1,11.6,10.5,7.9,11.0,10.5,7.4,5.2];
const tokyoRainCache=new Map();
function climateHash(year,month,day,salt=0){
 let n=Math.imul(year+1,374761393)^Math.imul(month+1,668265263)^
       Math.imul(day+1,1274126177)^Math.imul(salt+1,2246822519);
 n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;
 return (n>>>0)/4294967296;
}
function tokyoCalendarDay(gameDay){
 const year=Math.floor((gameDay-1)/365);
 let remaining=(gameDay-1)%365,month=0;
 while(month<11&&remaining>=TOKYO_MONTH_LENGTHS[month])remaining-=TOKYO_MONTH_LENGTHS[month++];
 return {year,month,day:remaining+1};
}
function tokyoRainCalendar(year,month){
 const key=year*12+month;
 if(tokyoRainCache.has(key))return tokyoRainCache.get(key);
 const days=TOKYO_MONTH_LENGTHS[month],normal=TOKYO_RAIN_DAYS[month];
 const count=Math.floor(normal)+(climateHash(year,month,40,1)<normal%1?1:0);
 const ranked=Array.from({length:days},(_,i)=>({i,rank:climateHash(year,month,i+1,2)}))
  .sort((a,b)=>a.rank-b.rank);
 const result=new Uint8Array(days);
 for(let j=0;j<count;j++)result[ranked[j].i]=1;
 if(tokyoRainCache.size>36)tokyoRainCache.clear();
 tokyoRainCache.set(key,result);
 return result;
}
function tokyoWeatherAt(seconds){
 const clockWeather=window.WildWorldClock?.weatherAt?.(seconds);
 if(clockWeather)return clockWeather;
 const absoluteDay=1+Math.floor(Math.max(0,seconds)/85);
 const {year,month,day:dayOfMonth}=tokyoCalendarDay(absoluteDay);
 const phase=((seconds%85)+85)%85/85;
 const wet=tokyoRainCalendar(year,month)[dayOfMonth-1]===1;
 const roll=climateHash(year,month,dayOfMonth,5);
 const fair=roll<.67?"CLEAR":roll<.89?"CLOUDY":roll<.965?"WIND":"FOG";
 if(!wet)return fair;
 const start=.16+climateHash(year,month,dayOfMonth,7)*.39;
 const end=Math.min(.94,start+.14+climateHash(year,month,dayOfMonth,8)*.20);
 if(phase>=start&&phase<end){
  const thunderRate=month>=5&&month<=9?.10:.022;
  return climateHash(year,month,dayOfMonth,9)<thunderRate?"THUNDER":"RAIN";
 }
 if(phase>=start-.10&&phase<end+.10)return "CLOUDY";
 return roll<.70?"CLOUDY":"CLEAR";
}
// Old SAVE_SCHEMA2 worlds can still contain many groups from the previous
// aggressive spawn settings. Disband surplus groups without deleting visible
// animals, and gradually retire only unseen, unengaged surplus wildlife.
function easeOldOvercrowding(){
 if(!P)return;
 const groups=new Map();
 for(const m of mobs){
  if(!m.packId||m.hp<=0)continue;
  const distance=dist(P,m);
  if(distance>950)continue;
  groups.set(m.packId,Math.min(groups.get(m.packId)??Infinity,distance));
 }
 if(groups.size>1){
  const keep=[...groups].sort((a,b)=>a[1]-b[1])[0][0];
  for(const m of mobs)if(m.packId&&groups.has(m.packId)&&m.packId!==keep){
   delete m.packId;delete m.packOrder; // Existing animal stays and behaves independently.
  }
 }
 let nearCount=mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius).length;
 let excessNearby=Math.max(0,nearCount-WILDLIFE.localCap);
 let excessWorld=Math.max(0,mobs.length-WILDLIFE.cap);
 if(!excessNearby&&!excessWorld)return;
 const candidates=mobs.filter(m=>{
  if(m.hp<=0||m.strongBoss||Object.prototype.hasOwnProperty.call(STRONG_NAMES,m.type))return false;
  const d=dist(P,m);
  if(d<365||visible(m.x,m.y,75)||m.alert>0||m.windup>0||m.chargeTime>0||m.flee>0)return false;
  if(mission===2&&species[m.type]?.prey&&d<WILDLIFE.preyNeedRadius)return false;
  return (excessNearby>0&&d<WILDLIFE.localRadius)||(excessWorld>0&&d>Math.max(800,WILDLIFE.localRadius));
 }).sort((a,b)=>dist(P,b)-dist(P,a));
 let retired=0;
 for(const m of candidates){
  if(retired>=2)break;
  const d=dist(P,m);
  if(d<WILDLIFE.localRadius&&excessNearby>0){excessNearby--;excessWorld=Math.max(0,excessWorld-1);}
  else if(d>Math.max(800,WILDLIFE.localRadius)&&excessWorld>0)excessWorld--;
  else continue;
  const i=mobs.indexOf(m);if(i<0)continue;
  mobs.splice(i,1);retired++;
 }
}
// Replenish reachable predators near the player, including waterfront and old-save starts.
// When an old save fills all nine nearby slots with prey, a calm off-camera animal
// may migrate away to make room for a predator. Visible/engaged animals are never removed.
function migrateUnseenLocalPreyForPredator(){
 if(!P)return false;
 const prey=mobs.filter(m=>m.hp>0&&!m.companion&&species[m.type]?.prey&&dist(P,m)<WILDLIFE.localRadius);
 if(prey.length<3)return false;
 const candidate=prey.filter(m=>dist(P,m)>340&&!visible(m.x,m.y,85)&&
  (m.alert||0)<=0&&(m.flee||0)<=0&&(m.windup||0)<=0&&(m.stun||0)<=0)
  .sort((a,b)=>dist(P,b)-dist(P,a))[0];
 if(!candidate)return false;
 mobs.splice(mobs.indexOf(candidate),1);
 return true;
}

// Respect local/global caps, den safety, real collision, water and regional habitat.
function ensureLocalPredators(target=1){
 if(!P||mountainHabitat(P.x,P.y))return 0;
 const region=regionAt(P.x,P.y);
 const pool=region===7?["strayCat","dog","venomSnake","raccoonDog"]:
  region===5?["wildFox","raccoonDog","strayCat"]:region===4?["dog","strayCat","venomSnake"]:
  region===6?["dog","strayCat","raccoonDog"]:["strayCat","dog","wildFox"];
 const localAnimals=()=>mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius);
 const predators=()=>localAnimals().filter(m=>!m.companion&&!m.strongBoss&&!species[m.type]?.prey).length;
 const sanctuary=earlySquadSanctuary();
 const want=sanctuary?0:clamp(Math.floor(target),0,2);
 let placed=0;
 for(let slot=0;slot<want;slot++){
  if(predators()>=want)break;
  if(localAnimals().length>=WILDLIFE.localCap&&!migrateUnseenLocalPreyForPredator())break;
  if(mobs.length>=WILDLIFE.cap&&!retireFarCalmAnimal())break;
  const type=pool[(slot+region)%pool.length];
  let settled=false;
  for(const radius of [288,360,440,540,610]){
   if(settled)break;
   for(let k=0;k<20;k++){
    const angle=((k*7+slot*3)%20)*TWO/20;
    const x=clamp(P.x+Math.cos(angle)*radius,45,WORLD.w-45);
    const y=clamp(P.y+Math.sin(angle)*radius,45,WORLD.h-45);
    if(regionAt(x,y)!==region||mountainHabitat(x,y)||dist(P,{x,y})<245||
      nearDenLocation(x,y,268)||collides(x,y,40)||
      mobs.some(m=>m.hp>0&&Math.hypot(m.x-x,m.y-y)<WILDLIFE.separation)||
      !routeClear(P,{x,y},Math.min(P.r,25)))continue;
    if(!spawnMob(false,false,false,{x,y},type))continue;
    // Forced species are verified, not just presumed; old den protection may replace a predator.
    const born=mobs[mobs.length-1];
    if(born.type!==type||species[born.type]?.prey){mobs.pop();continue;}
    placed++;settled=true;break;
   }
  }
  if(!settled)break;
 }
 return placed;
}
function maintainLocalWildlife(){
 if(!P)return;
 easeOldOvercrowding();
 const hunting=mission===2||mission>=7;
 const preyNearby=mobs.some(m=>m.hp>0&&["rat","rabbit","pigeon","frog"].includes(m.type)&&dist(P,m)<WILDLIFE.preyNeedRadius);
 const local=mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius).length;
 const zone=mountainHabitat(P.x,P.y)?MOUNTAIN.zone(P.x):null;
 const caveAnimals=zone==="cave"?mobs.filter(m=>m.hp>0&&MOUNTAIN.zone(m.x)==="cave"&&dist(P,m)<WILDLIFE.localRadius):[];
 // A snake can hunt; a cave of snakes alone has no actual prey population.
 const cavePrey=caveAnimals.filter(m=>species[m.type]?.prey&&!isWildPredator(m)).length;
 const caveHunter=caveAnimals.filter(isWildPredator).length;
 const caveNeedsPrey=zone==="cave"&&cavePrey===0;
 const caveNeedsHunter=zone==="cave"&&caveHunter===0;
 const caveNeedsBalance=caveNeedsPrey||caveNeedsHunter;
 const weatherTarget=(weather==="RAIN"||weather==="THUNDER")?WILDLIFE.localTargetRain:WILDLIFE.localTargetClear;
 const eraState=window.WildEraEcology?.state?.(regionAt(P.x,P.y),elapsed/120);
 const localEco=ecology[regionAt(P.x,P.y)];
 const carrying=localEco?clamp(.78+(localEco.prey-32)*.006-(localEco.predators-12)*.008,.65,1.16):1;
 const target=Math.max(2,Math.min(WILDLIFE.localCap,Math.round(weatherTarget*(eraState?.animals??1)*carrying)));
 // An old save with many distant creatures must not leave the current district empty.
 if(!zone)ensureLocalPredators(regionAt(P.x,P.y)===7?2:1);
 if(caveNeedsBalance&&local>=WILDLIFE.localCap)retireCalmCaveOverflow(caveNeedsPrey,caveAnimals);
 const localNow=mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius).length;
 if(mobs.length>=WILDLIFE.cap&&(localNow<Math.min(3,target)||
    (caveNeedsBalance&&localNow<WILDLIFE.localCap)))retireFarCalmAnimal();
 if(mobs.length<WILDLIFE.cap){
  if(caveNeedsBalance&&localNow<WILDLIFE.localCap){
   if(caveNeedsPrey)spawnMob(false,true,true,null,null,"cave");
   else{
    const hunters=["weasel","wildFox","raccoonDog"];
    spawnMob(false,false,true,null,hunters[Math.floor(Math.random()*hunters.length)],"cave");
   }
  }else if(zone==="cave"&&caveAnimals.length<3&&localNow<WILDLIFE.localCap){
   spawnMob(false,false,true,null,null,"cave");
  }else if(hunting&&!preyNearby)spawnMob(false,true,true,null,null,zone==="cave"?"cave":null);
  else if(localNow<target){
   if(P.level>=2&&localNow<=WILDLIFE.localCap-2&&Math.random()<(P.level>=5?WILDLIFE.packChanceLate:WILDLIFE.packChanceEarly))
    spawnLocalPack()||spawnMob(false,false,true);
   else spawnMob(false,false,true);
  }
 }
 for(const m of mobs)if(m.hp>0&&!m.companion&&!m.strongBoss&&!species[m.type]?.prey)syncEnemyLevel(m);
 if(carcasses.filter(c=>c.type==="berries").length<14)spawnFood();
}
function updateWeather(dt){
 const target=debugWeatherOverride||tokyoWeatherAt(elapsed);
 if(weather!==target){
  weather=target;windDirection=rnd(0,TWO);
  if(weather==="THUNDER"){thunderTimer=rnd(5,11);notify("遠雷と雨雲が近づいている");}else lightningStrike=null;
  // Routine weather changes are visible through scenery/HUD; no toast.
 }
 // Legacy save fields remain for compatibility, but no longer drive rain odds.
 weatherTimer=85-(elapsed%85);nextWeather=null;
 thunderFlash=Math.max(0,thunderFlash-dt*2.6);
 if(weather==="THUNDER"){
  thunderTimer-=dt;
  if(thunderTimer<=0){
   thunderTimer=rnd(8,16);
   if(!lightningStrike)scheduleLightning();
  }
 }
}
function rainShelterPoint(m){
 let bestRoom=null,bestRoomDistance=470;
 for(const b of buildings)if(b.interior){
  const entry=shelterEntrance(b),inside=shelterInteriorPoint(b);
  const distance=dist(m,entry);
  const inThisRoom=m.x>b.x+16&&m.x<b.x+b.w-16&&m.y>b.y+16&&m.y<b.y+b.h-16;
  if(distance<bestRoomDistance&&(inThisRoom||routeClear(m,entry,m.r))&&!collides(inside.x,inside.y,m.r+3)){
   bestRoom={x:inside.x,y:inside.y,doorX:entry.x,doorY:entry.y,room:true};bestRoomDistance=distance;
  }
 }
 if(bestRoom)return bestRoom;
 let best=null,bestDist=470;
 for(const b of buildings){
  if(Math.abs(m.x-(b.x+b.w*.5))>470+b.w*.5||Math.abs(m.y-(b.y+b.h*.5))>470+b.h*.5)continue;
  const gap=m.r*.8+10;
  const candidates=[
   {x:b.x-gap,y:b.y+b.h*.5},{x:b.x+b.w+gap,y:b.y+b.h*.5},
   {x:b.x+b.w*.5,y:b.y-gap},{x:b.x+b.w*.5,y:b.y+b.h+gap}
  ];
  for(const q of candidates){
   const distance=dist(m,q);
   if(distance>=bestDist||collides(q.x,q.y,m.r)||!routeClear(m,q,m.r))continue;
   bestDist=distance;best=q;
  }
 }
 return best;
}
// Rain sheltering: approach a real doorway before moving to the indoor rest point.
function followRainShelter(m,sp,dt){
 m.shelterRefresh=Math.max(0,(m.shelterRefresh||0)-dt);
 if(m.shelterRefresh===0){
  const spot=rainShelterPoint(m);
  const same=!!spot&&Number.isFinite(m.shelterX)&&Number.isFinite(m.shelterY)&&Math.hypot(spot.x-m.shelterX,spot.y-m.shelterY)<8;
  const oldPhase=m.shelterPhase===1;
  m.shelterX=spot?spot.x:null;m.shelterY=spot?spot.y:null;
  m.shelterDoorX=spot?.room?spot.doorX:null;m.shelterDoorY=spot?.room?spot.doorY:null;
  m.shelterPhase=spot?.room&&(insideShelter(m)||(same&&oldPhase))?1:0;
  m.shelterRefresh=2.8+rnd(0,1.5);
 }
 if(!Number.isFinite(m.shelterX)||!Number.isFinite(m.shelterY))return null;
 const hasDoor=Number.isFinite(m.shelterDoorX)&&Number.isFinite(m.shelterDoorY);
 if(hasDoor&&m.shelterPhase!==1){
  const tolerance=clamp(55-m.r-10,18,30);
  if(insideShelter(m)||Math.hypot(m.shelterDoorX-m.x,m.shelterDoorY-m.y)<tolerance)m.shelterPhase=1;
 }
 const tx=hasDoor&&m.shelterPhase!==1?m.shelterDoorX:m.shelterX;
 const ty=hasDoor&&m.shelterPhase!==1?m.shelterDoorY:m.shelterY;
 if(Math.hypot(tx-m.x,ty-m.y)<=m.r+8&&(!hasDoor||m.shelterPhase===1)){
  m.sheltered=true;return {vx:0,vy:0};
 }
 m.dir=steerPursuit(m,tx,ty);
 m.sheltered=insideShelter(m);
 return {vx:Math.cos(m.dir)*sp.speed*.62,vy:Math.sin(m.dir)*sp.speed*.62};
}
/* Diurnal wildlife seeks visible cover on dry nights; no new save schema. */
function nightRestSeason(){
 return worldDaylight()<.30; // Winter rests use visible solid objects.
}
// Night rest must not route prey into a visible dog/alpha's hunting radius.
// A concealed player can still approach for a stealth ambush.
function nightCoverThreatened(m,x,y,includePlayer=true){
 if(includePlayer&&P&&Math.hypot(P.x-x,P.y-y)<140)return true;
 return mobs.some(q=>q!==m&&q.hp>0&&isWildPredator(q)&&
  Math.hypot(q.x-x,q.y-y)<165&&!lineBlocked(q,{x,y}));
}
function followNightCover(m,sp,dt){
 if((m.type!=="rabbit"&&m.type!=="pigeon")||!nightRestSeason()||
    weather==="RAIN"||weather==="THUNDER"||(m.restNeed||0)<.68)return null;
 if(inCover(m)&&!nightCoverThreatened(m,m.x,m.y,false))return {vx:0,vy:0};
 if(Number.isFinite(m.nightCoverX)&&Number.isFinite(m.nightCoverY)&&
    (nightCoverThreatened(m,m.nightCoverX,m.nightCoverY)||
     (!visibleShrubCover()&&!visibleWinterCover({x:m.nightCoverX,y:m.nightCoverY,r:m.r}))))m.nightCoverRefresh=0;
 m.nightCoverRefresh=Math.max(0,(m.nightCoverRefresh||0)-dt);
 if(m.nightCoverRefresh<=0){
  m.nightCoverRefresh=4+rnd(0,1);
  let nearest=null;
  if(!visibleShrubCover())nearest=winterCoverSpotFor(m,300,P,spot=>!nightCoverThreatened(m,spot.x,spot.y));
  else{
   let best=300;
   for(const p of plants){
    if(p.type!==2)continue;
    const d=Math.hypot(p.x-m.x,p.y-m.y);
    if(d>=best||d<20||nightCoverThreatened(m,p.x,p.y))continue;
    if(collides(p.x,p.y,m.r+3)||!routeClear(m,p,m.r+3))continue;
    best=d;nearest=p;
   }
  }
  m.nightCoverX=nearest?nearest.x:null;
  m.nightCoverY=nearest?nearest.y:null;
 }
 if(!Number.isFinite(m.nightCoverX)||!Number.isFinite(m.nightCoverY)||nightCoverThreatened(m,m.nightCoverX,m.nightCoverY))return null;
 m.dir=steerPursuit(m,m.nightCoverX,m.nightCoverY);
 return {vx:Math.cos(m.dir)*sp.speed*.44,vy:Math.sin(m.dir)*sp.speed*.44};
}
function updateIndoorRest(m,sp,dt,spotted,d){
 if(!Number.isFinite(m.restNeed))m.restNeed=clamp(.32+noise(Math.floor(m.x),Math.floor(m.y))*.55,0,1);
 if(!Number.isFinite(m.restTime))m.restTime=0;
 if(!Number.isFinite(m.restCooldown))m.restCooldown=0;
 m.restNeed=clamp(m.restNeed+dt*.012,0,1);
 m.restCooldown=Math.max(0,m.restCooldown-dt);
 const indoors=insideShelter(m),rainy=weather==="RAIN"||weather==="THUNDER";
 const naturalNightCover=!rainy&&nightRestSeason()&&
  ["rabbit","pigeon","strayCat","wildFox","weasel","deer","raccoonDog"].includes(m.type)&&inCover(m);
 const safeRest=(indoors&&rainy)||naturalNightCover;
 const hunterAnimal=sp.prey?nearbyAwareWildPredator(m,155):null;
 const hunter=!!hunterAnimal;
 // Awake prey also reacts immediately to a nearby visible wild predator.
 if(sp.prey&&hunterAnimal&&m.restTime<=0&&m.flee<=0){
  startlePrey(m,hunterAnimal,"alarm");
  if(m.x>=8360&&HERD_ALARM_FAMILIES[m.type]==="grazer")
   alertNearbyPreyHerd(m,hunterAnimal,"alarm");
 }
 const danger=spotted||m.alert>0||m.flee>0||m.stun>0||m.windup>0||
  m.chargeTime>0||(m.evadeTime||0)>0||hunter||
  (d<115&&sharesPlayerElevation(m)&&!lineBlocked(m,P));
 if(m.restTime>0&&(!safeRest||danger)){
  m.restTime=0;m.restCooldown=danger?12:5;
  m.restNeed=Math.min(m.restNeed,danger?.38:.65);
  const wakeThreat=hunterAnimal&&(!spotted||dist(m,hunterAnimal)<d)?hunterAnimal:(spotted||d<115?P:null);
  if(danger&&sp.prey&&wakeThreat)startlePrey(m,wakeThreat,"wake");
 }
 if(m.restTime<=0&&safeRest&&!danger&&m.restCooldown<=0&&m.restNeed>=(naturalNightCover?.68:.80)){
  m.restTime=5+noise(Math.floor(m.x*.37),Math.floor(m.y*.29))*4;
  m.navPath=null; // Do not keep a stale walking route after waking.
 }
 m.resting=m.restTime>0;
 if(!m.resting)return false;
 m.restTime=Math.max(0,m.restTime-dt);
 m.restNeed=Math.max(0,m.restNeed-dt*.14);
 m.sheltered=indoors;m.vx=0;m.vy=0;m.wander=Math.max(m.wander,.4);
 if(m.restTime===0){m.resting=false;m.restCooldown=8;}
 return true;
}
function findBirdPerch(bird){
 let best=null,nearest=950;
 for(const b of buildings){
  if(b.interior)continue;
  const height=b.roofZ||135+(b.kind%4)*75;
  if(height>305)continue; // Keep all roosts within the save and 3D height budget.
  const x=b.x+b.w*.46,y=b.y+b.h*.47,d=Math.hypot(x-bird.x,y-bird.y);
  if(d<nearest){nearest=d;best={x,y,z:height+11,kind:"roof"};}
 }
 const forest=EXPLORE_SITES.find(site=>site.id==="forest");
 if(forest)for(let i=0;i<12;i++){
  const a=i*TWO/12,x=forest.x+Math.cos(a)*182,y=forest.y+Math.sin(a)*182;
  const d=Math.hypot(x-bird.x,y-bird.y);
  if(d<nearest){nearest=d;best={x,y,z:113,kind:"branch"};}
 }
 return best;
}
function normalizeBirdRoost(bird){
 if(!Number.isFinite(bird.x)||!Number.isFinite(bird.y))return false;
 bird.z=clamp(Number.isFinite(bird.z)?bird.z:60,35,360);
 bird.wing=Number.isFinite(bird.wing)?bird.wing:0;
 bird.fright=clamp(Number(bird.fright)||0,0,4);
 bird.flightClock=clamp(Number(bird.flightClock)||0,0,35);
 bird.restClock=clamp(Number(bird.restClock)||0,0,35);
 bird.departClock=clamp(Number(bird.departClock)||0,0,3);
 if(!["fly","approach","rest"].includes(bird.roostState))bird.roostState="fly";
 const q=bird.perch;
 if(bird.roostState!=="fly"&&(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y)||!Number.isFinite(q.z)||
  q.x<0||q.x>WORLD.w||q.y<0||q.y>WORLD.h||q.z<30||q.z>350)){
  bird.roostState="fly";bird.perch=null;
 }
 return true;
}
function updateBirdFlocks(dt){
 const storm=weather==="THUNDER",rainy=storm||weather==="RAIN";
 for(const bird of birdFlocks){
  if(!Number.isFinite(bird.z)||!bird.roostState)normalizeBirdRoost(bird);
  bird.flightClock=Math.max(0,(bird.flightClock||0)-dt);
  bird.fright=Math.max(0,(bird.fright||0)-dt);
  bird.departClock=Math.max(0,(bird.departClock||0)-dt);
  if(P&&bird.fright<=0&&Math.hypot(P.x-bird.x,P.y-bird.y)<110){
   bird.fright=2.2;bird.roostState="fly";bird.perch=null;
   bird.flightClock=3.4;bird.departClock=2.3;playEffect("wing");
  }
  if(bird.roostState==="rest"){
   bird.wing+=dt*.45;
   bird.restClock=Math.max(0,(bird.restClock||0)-dt);
   if(storm||(rainy&&bird.restClock>0))continue;
   bird.roostState="fly";bird.perch=null;
   bird.flightClock=rainy?8+rnd(0,7):3;
   bird.departClock=2.3;
  }
  if(bird.roostState==="approach"){
   if(!rainy||bird.fright>0||!bird.perch){
    bird.roostState="fly";bird.perch=null;bird.flightClock=rainy?3:2;
   }else{
    const q=bird.perch,dx=q.x-bird.x,dy=q.y-bird.y,d=Math.hypot(dx,dy);
    bird.dir=Math.atan2(dy,dx);
    const targetZ=d<=8?q.z:q.z+18;
    bird.z+=clamp(targetZ-bird.z,-65*dt,85*dt);
    if(bird.z>=q.z+11&&d>0){
     const step=Math.min(d,bird.speed*.86*dt);
     bird.x+=dx/d*step;bird.y+=dy/d*step;
    }
    bird.wing+=dt*15;
    if(d<=8&&Math.abs(bird.z-q.z)<4){
     bird.x=q.x;bird.y=q.y;bird.z=q.z;
     bird.roostState="rest";bird.restClock=storm?0:7+rnd(0,7);
    }
    continue;
   }
  }
  if(rainy&&bird.fright<=0&&bird.flightClock<=0&&bird.departClock<=0){
   if(storm||Math.random()<.62){
    const q=findBirdPerch(bird);
    if(q){bird.perch=q;bird.roostState="approach";continue;}
   }
   bird.flightClock=storm?4:6+rnd(0,5);
  }
  bird.wing+=dt*(bird.fright>0?25:rainy?11:14);
  const speed=bird.speed*(bird.fright>0?1.6:rainy?.73:1);
  bird.x+=Math.cos(bird.dir)*speed*dt;bird.y+=Math.sin(bird.dir)*speed*dt;
  if(bird.departClock>0)bird.z+=35*dt;
  else{
   const targetZ=bird.fright>0?105:rainy?72:58;
   bird.z+=clamp(targetZ-bird.z,-28*dt,28*dt);
  }
  bird.z=clamp(bird.z,35,360);
  if(bird.x<20||bird.x>WORLD.w-20||bird.y<20||bird.y>WORLD.h-20){
   bird.dir+=Math.PI*.8;bird.x=clamp(bird.x,20,WORLD.w-20);bird.y=clamp(bird.y,20,WORLD.h-20);
  }
 }
}
// Companion uses actual collision, saved NPC data and retaliatory damage.
function updateCompanion(m,dt){
 if(!P||m.hp<=0)return;
 const sp=species[m.type],helper=window.WildCompanions;
 m.swing=Math.max(0,(m.swing||0)-dt);m.flash=Math.max(0,(m.flash||0)-dt);
 m.companionAttackCD=Math.max(0,(m.companionAttackCD||0)-dt);
 m.companionHurtCD=Math.max(0,(m.companionHurtCD||0)-dt);
 const order=m.squadIndividualId?(m.squadOrder||squadOrder):"follow";
 let enemy=order==="wait"||order==="flee"?null:helper?.threat?.(m,P,mobs,species,(a,b)=>!lineBlocked(a,b),elapsed)||null;
 if(m.squadIndividualId&&order==="attack"&&!enemy)
  enemy=mobs.filter(q=>q!==m&&q.hp>0&&!q.companion&&!species[q.type]?.prey&&dist(q,m)<300&&!lineBlocked(m,q)).sort((a,b)=>dist(a,m)-dist(b,m))[0]||null;
 let goal=enemy||helper?.followGoal?.(m,P);
 if(m.squadIndividualId){
  const allies=mobs.filter(q=>q.squadIndividualId&&q.hp>0),index=allies.findIndex(q=>q.squadIndividualId===m.squadIndividualId);
  const face=P.dir||0,side=index%2===0?1:-1;
  if(!enemy&&order==="follow")goal={x:P.x-Math.cos(face)*90+Math.sin(face)*55*side,y:P.y-Math.sin(face)*90-Math.cos(face)*55*side};
  if(order==="wait")goal=m.squadWait||{x:m.x,y:m.y};
  if(order==="flee"){
   const threat=mobs.filter(q=>q.hp>0&&!q.companion&&!species[q.type]?.prey&&dist(q,m)<300).sort((a,b)=>dist(a,m)-dist(b,m))[0];
   goal=threat?{x:clamp(m.x+(m.x-threat.x)*1.2,35,WORLD.w-35),y:clamp(m.y+(m.y-threat.y)*1.2,35,WORLD.h-35)}:
    {x:P.x-Math.cos(face)*165,y:P.y-Math.sin(face)*165};
  }
 }
 const d=goal?dist(m,goal):0;
 if(m.squadIndividualId&&order==="follow"&&dist(P,m)>850&&!partyCombat()){
  const mates=mobs.filter(q=>q.squadIndividualId&&q.hp>0);
  const spot=partySpawnPosition(Math.max(0,mates.findIndex(q=>q.squadIndividualId===m.squadIndividualId)));
  m.x=spot.x;m.y=spot.y;
 }
 const ox=m.x,oy=m.y;
 if(goal&&d>(enemy?m.r+enemy.r+21:m.squadIndividualId?28:70)&&d<1500){
  const a=routeClear(m,goal,m.r)?Math.atan2(goal.y-m.y,goal.x-m.x):steerPursuit(m,goal.x,goal.y);
  m.dir=a;const speed=(m.squadIndividualId?(animals[m.type]?.speed||sp.speed)*(m.squadSpeedIV||1):sp.speed)*(enemy?1.07:d>270?1.9:1.13);
  move(m,Math.cos(a)*speed*dt,Math.sin(a)*speed*dt);
 }
 m.vx=(m.x-ox)/Math.max(.001,dt);m.vy=(m.y-oy)/Math.max(.001,dt);
 m.step=(m.step||0)+Math.hypot(m.x-ox,m.y-oy)*.05;
 if(enemy&&m.companionAttackCD<=0&&dist(m,enemy)<m.r+enemy.r+24&&!lineBlocked(m,enemy)){
  m.companionAttackCD=1.4;m.swing=.25;
  const raw=Math.max(3,Math.round((m.squadIndividualId?(animals[m.type]?.damage||sp.damage||12)*(m.squadAttackIV||1):(sp.damage||12))*.76));
  const bite=enemy.strongBoss?Math.min(2,raw):raw;
  enemy.hp=enemy.strongBoss?Math.max(1,enemy.hp-bite):Math.max(0,enemy.hp-bite);
  enemy.flash=.17;enemy.stun=Math.max(enemy.stun||0,.12);
  if(dist(P,enemy)<360)label(enemy.x,enemy.y-enemy.r-24,"仲間の援護 -"+bite,"#a5eadd");
  if(enemy.hp<=0&&!enemy._killRegistered){
   enemy._killRegistered=true;carcasses.push(animalRemains(enemy));
   if(dist(P,enemy)<350)label(enemy.x,enemy.y-35,"仲間が敵を撃退","#b4f3d5");
  }
 }
 if(m.companionHurtCD<=0){
  const attacker=mobs.find(q=>q!==m&&q.hp>0&&!q.companion&&!species[q.type]?.prey&&
   (q.alert||0)>0&&dist(q,m)<(q.r||20)+m.r+25&&!lineBlocked(q,m));
  if(attacker){
   const damage=Math.max(2,Math.min(18,Math.round((species[attacker.type]?.damage||10)*.24)));
   m.hp=Math.max(0,m.hp-damage);hurtVoice(m,damage);m.flash=.26;m.companionHurtCD=1.8;
   if(dist(P,m)<350)label(m.x,m.y-m.r-30,"仲間 -"+damage,"#f9c6a7");
  }
 }
 if(m.hp<=0){
  if(!m._killRegistered){
   m._killRegistered=true;carcasses.push(animalRemains(m));
   if(m.squadIndividualId){window.WildSquad?.kill?.(m.squadIndividualId);notify((m.squadName||"仲間")+"は永久に離脱");saveAuto();syncSquadHud();}
   else notify("仲間が倒れた");
  }
 }else if(atDen()&&dist(P,m)<120&&!denThreatNearby())m.hp=Math.min(m.maxHp,m.hp+dt*2.8);
}
// Persistent disaster encounter ledger, separate from legacy SAVE_SCHEMA2.
const DISASTER_TROPHY_KEY="wild-reclaim-disaster-trophy-events-v1";
let disasterTrophyLedger={};
try{const v=JSON.parse(localStorage.getItem(DISASTER_TROPHY_KEY)||"{}");if(v&&typeof v==="object"&&!Array.isArray(v))disasterTrophyLedger=v;}catch(_){}
function recordDisasterEncounters(){
 if(!P||P.hp<=0)return;
 const active=window.WildDisaster?.events?.()||[],year=elapsed/120;
 let changed=false;
 for(const e of active){
  if(!["fallen_tree","flood","wildfire","landslide"].includes(e.kind)||year<e.year||year>=e.year+e.duration)continue;
  const id=[e.kind,Math.round(e.year*100),Math.round(e.x),Math.round(e.y)].join(":");
  const radius=Math.max(34,Number(e.radius)||0,Number(e.rx)||0),distance=Math.hypot(P.x-e.x,P.y-e.y);
  const entry=disasterTrophyLedger[id]||{kind:e.kind,year:e.year,seen:false,exposed:false,escaped:false};
  if(!entry.seen&&distance<=radius+250){
   entry.seen=true;changed=true;
   window.WildTrophies?.record?.("disaster-witness",{kind:e.kind,distance,radius},notify);
  }
  if(!entry.exposed&&distance<=radius){entry.exposed=true;changed=true;}
  if(entry.exposed&&!entry.escaped&&distance>radius+35&&P.hp>0){
   entry.escaped=true;changed=true;
   window.WildTrophies?.record?.("disaster-escape",{kind:e.kind,exposed:true,alive:true},notify);
  }
  disasterTrophyLedger[id]=entry;
 }
 if(changed){
  const all=new Set(Object.values(disasterTrophyLedger).filter(v=>v.seen).map(v=>v.kind));
  if(["fallen_tree","flood","wildfire"].every(k=>all.has(k)))
   window.WildTrophies?.record?.("disaster-triple",{all:true},notify);
  try{localStorage.setItem(DISASTER_TROPHY_KEY,JSON.stringify(Object.fromEntries(Object.entries(disasterTrophyLedger).slice(-160))))}catch(_){}
 }
}
function updateWorldSound(){
 const area=regionAt(P.x,P.y),land=window.WildStormCover?.soundAt?.(P)||{trees:0,fire:0};
 const ufo=window.WildUFO?.active;
 let danger=false,nearest=null,range=320;
 for(const m of mobs){
  if(m.hp<=0||m.companion)continue;
  const distance=dist(P,m);
  if(!species[m.type]?.prey&&distance<(m.strongBoss?515:290))danger=true;
  if(distance<range&&!lineBlocked(m,P)){range=distance;nearest=m;}
 }
 let craftRange=ufo?dist(P,ufo):Infinity;
 for(const wing of ufo?.wingmen||[])if(Number.isFinite(wing.x)&&Number.isFinite(wing.y)&&!(wing.disabled>0))craftRange=Math.min(craftRange,dist(P,wing));
 window.WildAudio.update({weather,area,mode:"play",danger,indoors:insideShelter(P),
  trees:Math.max(land.trees,area===5?.65:0),fire:Math.max(land.fire,window.WildDisaster?.fireIntensity?.(P.x,P.y,elapsed/120)||0),
  wildlife:nearest?{type:nearest.type,level:.12+.28*(1-range/320)}:null,
  ufoNear:clamp(1-craftRange/950,0,1),ufoStage:ufo?.stage,ufoLock:!!ufo?.playerBeamCount,
  quake:(window.WildDisaster?.quakeShake?.(elapsed)?.strength||0)>0,...waterSoundAt(P.x,P.y)});
}
let voicePreloadedFor=null;
let specialistSightingClock=0;
function roofWindOptions(){
 return {storm:weather==="THUNDER",disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  captured:!!window.WildTornado?.captured(P)};
}
function boarDeadfallOptions(){
 return {dry:(x,y)=>waterDepth(x,y)<.045,block:lineBlocked,
  closed:debugTutorialSession||!!window.WildDebugSandbox?.active||!!window.WildTornado?.captured(P)||!!P?._ufoAbducting||!!P?._ufoAbducted||
   (window.WildDisaster?.floodDepth?.(P.x,P.y,elapsed/120)||0)>.12};
}
function deadfallDigOptions(){
 return {...boarDeadfallOptions(),clear:(x,y,p)=>!collides(x,y,p.r,p),
  save:()=>saveAuto()===true};
}
function meadowSeedOptions(speed=0){
 return {center:MOUNTAIN.center,speed,clear:(x,y)=>waterDepth(x,y)<.045&&!collides(x,y,P.r,P),
  closed:mode!=="play"||boarDeadfallOptions().closed||["THUNDER","SNOW","RAIN"].includes(weather),
  save:()=>saveAuto()===true,signal:(kind,a,reward)=>{
   const en=window.WildI18n?.locale==="en",msgs={
    take:["種をまとった。二つの土へ歩こう","Seeds caught. Walk to both patches"],
    rustle:["走ると種が落ちそう！","Slow down or the seeds will scatter!"],
    lost:["種が散った。花へ戻ろう","The seeds scattered. Return to the flowers"],
    plant:["種が落ちた。もう一か所へ","One patch planted. Find the second"],
    saveError:["保存できません。少し待って再試行","Unable to save. Wait and retry"],
    finish:["草原に花が咲いた：満腹 +"+Math.round(reward?.[0]||0)+"・持久 +"+Math.round(reward?.[1]||0),
     "Meadow bloomed: food +"+Math.round(reward?.[0]||0)+" / stamina +"+Math.round(reward?.[1]||0)]};
   if(msgs[kind])label(a[0],a[1]-42,msgs[kind][en?1:0],kind==="rustle"?"#ffbf8c":"#f1e7b6");
   if(kind==="take"||kind==="rustle"||kind==="plant"||kind==="finish")playEffect(kind==="finish"?"advance":kind==="rustle"?"step":"collect",{volume:kind==="finish"?.23:.13});
  }};
}
function meadowWatchOptions(speed=0){
 const o=meadowSeedOptions(speed);
 return {...o,beds:window.WildMeadowSeed?.bloomBeds(P,elapsed,o)||[],visible:(a,b)=>!lineBlocked(a,b),
  clear:q=>o.clear(q.x,q.y),signal:(kind,q,reward)=>{
   const en=window.WildI18n?.locale==="en",msgs={
    wait:["動かずに待つと、動物が花を食べに来る","Wait here and let the animals graze"],
    saveError:["保存できません。少し待って再試行","Unable to save. Wait and retry"],
    finish:["草原のひと休み：体力 +"+Math.round(reward?.[0]||0)+"・持久 +"+Math.round(reward?.[1]||0),
     "Meadow rest: health +"+Math.round(reward?.[0]||0)+" / stamina +"+Math.round(reward?.[1]||0)]};
   if(msgs[kind])label(q.x,q.y-42,msgs[kind][en?1:0],"#dbebad");
   if(kind==="finish")playEffect("advance",{volume:.23});
 }};
}
const eastGateObservers=new WeakMap();
function eastGateRouteOptions(){
 function observers(){
  const prior=eastGateObservers.get(P);
  if(prior&&elapsed-prior.checked>=0&&elapsed-prior.checked<.21)return prior.list;
  const list=[];
  for(const m of mobs){
   if(list.length>=2)break;
   if(!m||m.hp<=0||m.companion||m.strongBoss||m.releasedIndividualId||m.squadIndividualId||m.bossIndividualId||
      m._ufoAbducted||!species[m.type]||species[m.type].prey||dist(P,m)>275||lineBlocked(P,m))continue;
   list.push(m);
  }
  eastGateObservers.set(P,{checked:elapsed,list});return list;
 }
 return {clear:(x,y)=>waterDepth(x,y)<.045&&!collides(x,y,P.r,P),
  closed:mode!=="play"||boarDeadfallOptions().closed||weather==="THUNDER",save:()=>saveAuto()===true,
  watch:()=>!P.hidden&&observers().length>0,alert:()=>{
   for(const m of observers())if(m.hp>0){m.alert=Math.max(m.alert||0,2.6);m.search=Math.max(m.search||0,2.5);m.lastX=P.x;m.lastY=P.y;}
   P.noiseBurst=Math.max(.58,P.noiseBurst||0);
  },
  signal:(kind,a,reward)=>{
   const en=window.WildI18n?.locale==="en",msgs={
    entry:["東門から森へ、旧街道か草の縁へ","East gate to the woods: take the road or the hedge"],
    noticed:["野生の気配。見通しのいい道を抜けよう","Predator nearby. Clear the open road"],
    alarm:["野生に気づかれた！","A predator noticed you!"],
    saveError:["保存できません。少し待って再試行","Unable to save. Wait and retry"],
    finish:["森へ到着：満腹 +"+Math.round(reward?.[0]||0)+"・持久 +"+Math.round(reward?.[1]||0),
     "Forest reached: food +"+Math.round(reward?.[0]||0)+" / stamina +"+Math.round(reward?.[1]||0)]};
   if(msgs[kind])label(a[0],a[1]-48,msgs[kind][en?1:0],kind==="alarm"?"#ffab83":"#e8efbf");
   if(kind==="noticed"||kind==="alarm"||kind==="finish")playEffect(kind==="finish"?"advance":"warning",{volume:kind==="finish"?.23:.16});
  }};
}
function snowGapOptions(){
 return {gap:MOUNTAIN.rockGap,now:elapsed,clear:(x,y,r)=>waterDepth(x,y)<.025&&!collides(x,y,r,P),
  feedback:(q,p)=>{
   const en=window.WildI18n?.locale==="en";
   label(p.x,p.y-38,en?"Through the rock gap":"岩のすき間を抜けた","#c7edef");
   playEffect("step",{volume:.16,rate:1.25});
  }};
}
function foothillHerdOptions(){
 return {center:MOUNTAIN.center,
  wet:weather==="RAIN"||weather==="THUNDER"||weather==="SNOW"||(window.WildDisaster?.floodDepth?.(P.x,P.y,elapsed/120)||0)>.035,
  dust:q=>label(q.x,q.y-40,window.WildI18n?.locale==="en"?"Hidden in the herd’s dust":"シカの砂ぼこりに身を隠した","#e3c29a"),
  clear:(x,y,r)=>waterDepth(x,y)<.025&&!collides(x,y,r,P),
  closed:mode!=="play"||boarDeadfallOptions().closed||weather==="THUNDER"||
   !!P._ufoAbducting||!!P._ufoAbducted||!!window.WildTornado?.captured(P)||
   (window.WildDisaster?.floodDepth?.(P.x,P.y,elapsed/120)||0)>.12,
  visible:(a,b)=>!lineBlocked(a,b),
  beat:(q,warning)=>{
   const d=dist(P,q);if(d>295)return;
   playEffect("land",{volume:(warning?.13:.28)*Math.max(.15,1-d/350),rate:warning?.65:.88,pan:clamp((q.x-P.x)/280,-.8,.8)});
  },
  hit:(q,route)=>{
   P.sp=Math.max(0,P.sp-18);P.inv=Math.max(P.inv||0,.58);interruptRush();
   const side=P.x<route.q.x?-1:1;move(P,side*30,q.dir*12);
   shake=Math.max(shake,4);playEffect("impact",{volume:.24,rate:.82});
   label(P.x,P.y-40,window.WildI18n?.locale==="en"?"Knocked aside by the deer":"シカの群れにはじかれた","#ffd1a0");
  }};
}
function forestRoostOptions(){
 return {center:MOUNTAIN.center,closed:mode!=="play"||weather==="THUNDER"||weather==="SNOW"||!!P._ufoAbducting||!!P._ufoAbducted,
  clear:(x,y,r)=>waterDepth(x,y)<.025&&!collides(x,y,r,P),
  predators:()=>mobs.filter(m=>isWildPredator(m)&&!species[m.type]?.prey&&!m.strongBoss&&!m.releasedIndividualId&&!m.sealGuardian&&
    !m._ufoAbducted&&!m._ufoAbducting&&!m.flightHeight&&!m.ghost&&!m.ufo),
  wing:q=>playEffect("wing",{volume:.27,rate:1.32,pan:clamp((q.x-P.x)/240,-1,1)})};
}
function forestEchoOptions(speed=0,dash=false){
 return {center:MOUNTAIN.center,speed,dash,closed:mode!=="play"||boarDeadfallOptions().closed,
  clear:(x,y,r)=>waterDepth(x,y)<.045&&!collides(x,y,r,P),
  distract:q=>{
   let count=0;
   for(const m of mobs){
    if(count>=2)break;
    if(!m||m.hp<=0||m.companion||m.strongBoss||m.releasedIndividualId||m.sealGuardian||
     m._ufoAbducted||m._ufoAbducting||m.kind==="ghost"||m.kind==="ufo"||m.ghost||m.ufo||
     !WILD_PREDATOR_TYPES.has(m.type)||!species[m.type]||species[m.type].prey||m.windup>0||m.chargeTime>0)continue;
    const d=dist(m,q);
    if(d<80||d>360||dist(m,P)<P.r+m.r+86||lineBlocked(m,q))continue;
    m.decoyX=q.x;m.decoyY=q.y;m.forestEchoUntil=m.decoyUntil=elapsed+3.6;
    m.lastX=q.x;m.lastY=q.y;m.alert=Math.max(m.alert||0,3.6);m.search=0;m.wander=0;m.navPath=null;count++;
   }
   return count;
  },
  signal:(q,count)=>{
   const en=window.WildI18n?.locale==="en";
   playEffect("land",{volume:.31,rate:.70});playEffect("impact",{volume:.16,rate:1.44});
   label(q.x,q.y-39,count?(en?"Predators heard the boards":"捕食者が板の音に気づいた"):(en?"Clack!":"バキッ！"),"#f5c880");
  }};
}
function forestRabbitOptions(speed=0){
 return {trail:MOUNTAIN.northTrail,speed,
  clear:(x,y,r)=>waterDepth(x,y)<.045&&!collides(x,y,r,P),
  closed:mode!=="play"||boarDeadfallOptions().closed||weather==="THUNDER",
  save:()=>saveAuto()===true,signal:(kind,q,reward)=>{
   const en=window.WildI18n?.locale==="en",lines={
    start:["野ウサギが迷っている。少し離れてついていこう","A lost hare. Keep a little distance and follow"],
    scare:["野ウサギが物陰へ逃げた","The hare bolted into cover"],
    lost:["野ウサギを見失った","You lost sight of the hare"],
    saveError:["保存できません。少し待って再試行","Unable to save. Wait and retry"],
    finish:["巣穴まで見届けた：満腹 +"+Math.round(reward?.[0]||0)+"・持久 +"+Math.round(reward?.[1]||0),
     "Hare sheltered: food +"+Math.round(reward?.[0]||0)+" / stamina +"+Math.round(reward?.[1]||0)]};
   if(lines[kind])label(q.x,q.y-42,lines[kind][en?1:0],kind==="scare"?"#ffbd84":"#e8ecbb");
   if(kind==="hop"||kind==="scare"||kind==="finish")playEffect(kind==="finish"?"advance":kind==="scare"?"step":"land",{volume:kind==="finish"?.23:.12});
 }};
}
function passWindlineOptions(){
 return {clear:(x,y)=>waterDepth(x,y)<.11&&!collides(x,y,P?.r||18,P),
  closed:debugTutorialSession||!!window.WildDebugSandbox?.active||weather==="THUNDER"||
   !!window.WildTornado?.captured(P)||!!P?._ufoAbducting||!!P?._ufoAbducted||
   (window.WildDisaster?.floodDepth?.(P.x,P.y,elapsed/120)||0)>.12,
  snow:weather==="SNOW",move};
}
function ravineSurgeOptions(){
 const o=passWindlineOptions();
 return {...o,rain:weather==="RAIN"};
}
function ruinSideOptions(){
 const base=ruinSupplyOptions();
 return {...base,signal:(kind,q)=>{
  const en=window.WildI18n?.locale==="en";
  if(kind==="jam"){label(q.x,q.y-38,en?"Side exit blocked: use the front":"脇道は通れない。正面へ","#efc98e");return;}
  label(q.x,q.y-37,en?"Side door unbarred":"かんぬきが外れた","#b6ecc4");
  playEffect("land",{volume:.26,rate:.76});playEffect("collect",{volume:.15,rate:.68});
  P.noiseBurst=Math.max(.45,P.noiseBurst||0);
  let n=0;
  for(const m of mobs){
   if(n>=2)break;
   if(!m||m.hp<=0||m.companion||m.strongBoss||m.sealGuardian||m.releasedIndividualId||m.squadIndividualId||m.bossIndividualId||
    !WILD_PREDATOR_TYPES.has(m.type)||species[m.type]?.prey||m.windup>0||m.chargeTime>0||dist(m,q)>225||lineBlocked(m,q))continue;
   m.alert=Math.max(m.alert||0,1.8);m.lastX=q.x;m.lastY=q.y;m.search=Math.max(m.search||0,1.6);n++;
  }
 }};
}
function ruinSupplyOptions(speed=0){
 return {buildings,speed,sideExit:p=>{const door=window.WildRuinSideDoor;return door?door.crossedOutside(p,buildings.find(door.isShop)):false;},closed:mode!=="play"||debugTutorialSession||!!window.WildDebugSandbox?.active||!!P?._ufoAbducting||
  !!P?._ufoAbducted||!!window.WildTornado?.captured(P)||waterDepth(P.x,P.y)>.12,
  visible:(a,b)=>!lineBlocked(a,b),clear:(q,p)=>!collides(q.x,q.y,p.r,p)&&waterDepth(q.x,q.y)<.045,save:()=>saveAuto()===true,signal:(type,q,reward)=>{
   const en=window.WildI18n?.locale==="en";
   const line=type==="rattleSet"?(en?"Crate is about to fall. Move away!":"木箱が落ちる。今のうちに離れろ！"):type==="rattle"?(en?"Crash!":"ガタン！"):type==="stash"?(en?"Bag stashed. You can move freely again.":"荷物を預けた。身軽になった。"):type==="retrieve"?(en?"You picked up your bag again.":"預けた荷物を取り出した。"):type==="stashWaiting"?(en?"Your bag is in the recess.":"荷物は青い置き場にある。"):type==="corner"?(en?"Blue markings lead to first aid":"青い印の先に手当て台"):type==="take"?(en?"Supplies picked up. Back to the alley.":"物資を回収。路地に戻る。"):type==="creak"?(en?"The boards creak!":"床がきしんだ！"):
    type==="finish"?(reward.aid?(en?"Patched up · HP +"+Math.round(reward.hp)+" / food +"+Math.round(reward.food):"手当て完了：体力 +"+Math.round(reward.hp)+"・満腹 +"+Math.round(reward.food)):(en?"Supplies delivered · food +"+Math.round(reward.food)+" / stamina +"+Math.round(reward.sp):"備蓄を回収：満腹 +"+Math.round(reward.food)+"・持久 +"+Math.round(reward.sp))):
    type==="saveError"?(en?"Could not save. The sack is still with you":"保存に失敗。物資袋は手元に残した"):
    type==="lost"?(en?"Supply run interrupted":"物資運びを中断しました"):
    type==="busy"?(en?"Put other food down first":"先に運んでいる食料を置いてください"):
    type==="restock"?(en?"The shop is still empty":"まだ物資が補充されていない"):
    (en?"The sack is already with you":"すでに物資袋を運んでいる");
   label(q.x,q.y-37,line,type==="creak"?"#ffc183":"#a7e7bc");
   if(type==="creak"||type==="rattle"){
    const decoy=type==="rattle",source=decoy?q:P;
    playEffect("land",{volume:decoy?.36:.21,rate:decoy?.58:.72});
    let count=0;
    for(const m of mobs){
     if(count>=2)break;
     if(!m||m.hp<=0||m.companion||m.strongBoss||m.releasedIndividualId||m.squadIndividualId||m.bossIndividualId||m._ufoAbducted||!species[m.type]||species[m.type].prey||dist(m,source)>(decoy?225:310)||
      lineBlocked(m,source)||(decoy&&(m.sealGuardian||m.windup>0||m.chargeTime>0||
       (dist(m,P)<75&&!lineBlocked(m,P)))))continue;
     if(decoy){m.decoyX=q.x;m.decoyY=q.y;m.decoyUntil=elapsed+3.4;m.navPath=null;m.wander=0;}
     m.alert=Math.max(m.alert||0,decoy?3.4:2.3);m.search=decoy?0:Math.max(m.search||0,2.15);m.lastX=source.x;m.lastY=source.y;count++;
    }
   }
   if(type==="stash"||type==="retrieve")playEffect("collect",{volume:.13,rate:type==="stash"?.78:1.2});
   if(type==="finish"||type==="take"||type==="corner")playEffect(type==="finish"?"advance":"collect",{volume:type==="corner"?.16:.24,rate:type==="corner"?1.16:1});
   if(type==="finish")syncHUD();
  }};
}
function headwaterFordOptions(){
 const o=passWindlineOptions();
 return {...o,rain:weather==="RAIN"};
}
function caveRockfallOptions(){
 return {center:MOUNTAIN.center,clear:(q,r)=>!collides(q.x,q.y,r)&&!waterBlocksLand(q.x,q.y),closed:mode!=="play"||debugTutorialSession||!!window.WildDebugSandbox?.active||
   !!P?._ufoAbducting||!!P?._ufoAbducted||!!window.WildTornado?.captured(P),save:()=>saveAuto()===true,
   signal:(kind,q,reward)=>{
    const en=window.WildI18n?.locale==="en",msg={
     entry:["中央を急ぐか、緑の足場で横を回ろう","Cross the centre between falls or take the green footholds"],
     turn:["奥の岩棚に到着。入口へ引き返そう","Far shelf reached. Return to the entrance"],
     hit:["落石！ スタミナを消耗","Rockfall! Stamina lost"],
     springFill:["湧き水を確保。落石をよけて入口へ","Spring water collected. Avoid rockfall on the way out"],
     springSpill:["落石で湧き水がこぼれた","The rockfall spilled the spring water"],
     springFinish:[reward>0?"湧き水を持ち帰った：体力 +"+Math.round(reward):"湧き水を持ち帰った",
      reward>0?"Spring water brought back: HP +"+Math.round(reward):"Spring water brought back"],
     saveError:["保存できません。いったん待って再試行","Unable to save. Wait briefly to retry"],
     finish:[(reward?.[2]?"岩棚の備蓄：満腹 +":"洞窟を往復：満腹 +")+Math.round(reward?.[0]||0)+"・スタミナ +"+Math.round(reward?.[1]||0),
      (reward?.[2]?"Ledge provisions: food +":"Cave round trip: food +")+Math.round(reward?.[0]||0)+" / stamina +"+Math.round(reward?.[1]||0)]};
    if(msg[kind])label(P.x,P.y-P.r-(kind==="springFinish"||kind==="springSpill"?57:38),msg[kind][en?1:0],kind.startsWith("spring")?"#bbf4ff":kind==="hit"?"#ffd0a0":"#d9eeb9");
    if(kind==="springFill"||kind==="springFinish")playEffect(kind==="springFill"?"collect":"advance",{volume:.20,rate:kind==="springFill"?1.22:.91});
    if(kind==="ledge"){playEffect("collect",{volume:.14});label(q.x,q.y-19,en?"Provisions":"備蓄を発見","#a9e5bd");}
    if(kind==="rubbleStep")playEffect("step",{volume:.17,rate:.62,pan:clamp((q.x-P.x)/170,-.8,.8)});
    if(kind==="hit"){shake=Math.max(shake,3);startleCaveWildlife(q,235,5);}
    if(kind==="hit"||kind==="warning"||kind==="finish")playEffect(kind==="hit"?"hit":kind==="finish"?"advance":"warning",{volume:kind==="hit"?.20:.16});
   }};
}
function snowYetiOptions(){
 return {
  snow:weather==="SNOW"||weather==="FOG"||currentSnowpack()>.13,
  closed:mode!=="play"||debugTutorialSession||!!window.WildDebugSandbox?.active||!!P._ufoAbducting||!!P._ufoAbducted||!!window.WildTornado?.captured(P),
  clear:(q,r)=>!collides(q.x,q.y,r)&&waterDepth(q.x,q.y)<.025,visible:(a,b)=>!lineBlocked(a,b),
  move,hit:a=>{
   if(P.inv>0)return;
   const damage=15+Math.min(9,Math.floor(elapsed/120*.18));
   if(damage>=P.hp)P.deathReason="雪男の踏みつけ";
   P.hp-=damage;P.lastCombatAt=elapsed;P.sp=Math.max(0,P.sp-13);hurtVoice(P,damage);P.inv=.72;interruptRush();shake=Math.max(shake,6);flash=.16;
   const dx=P.x-a.x,dy=P.y-a.y,len=Math.max(1,Math.hypot(dx,dy));move(P,dx*24/len,dy*24/len);
  },
  signal:(kind,q)=>{
   const en=window.WildI18n?.locale==="en",msgs={
    tracks:["雪に大きな足跡がある","Huge tracks in the snow"],
    warning:["雪男がこちらに気づいた","The yeti spotted you"],
    windup:["踏みつけが来る！ 横に逃げよう","Stomp incoming. Move out to the side"],
    retreat:["雪男は尾根へ退いた","The yeti withdrew to the ridge"]};
   const d=Math.hypot(q.x-P.x,q.y-P.y);
   if(msgs[kind])label(q.x,q.y-(kind==="tracks"?50:205),msgs[kind][en?1:0],kind==="windup"?"#ffbd92":"#e5eef1");
   if(kind==="foot"||kind==="warning"||kind==="windup"||kind==="stomp"){
    const pan=clamp((VIEW.a*(q.x-P.x)+VIEW.c*(q.y-P.y))/215,-.89,.89);
    const volume=clamp(1-d/450,.05,1)*(kind==="foot"?.13:kind==="stomp"?.31:.21);
    playEffect(kind==="foot"?"land":kind==="warning"?"snarl":kind==="windup"?"warning":"quake",{volume,pan,rate:kind==="foot"?.56:kind==="warning"?.63:kind==="stomp"?.69:.85});
    if(kind==="stomp"&&d<210)shake=Math.max(shake,4);
   }
  }
 };
}
function factoryCartOptions(vx=0){
 return {vx,dash:P.dashTime>0,closed:mode!=="play"||!!P?.carry||boarDeadfallOptions().closed||weather==="THUNDER",
  clear:q=>!collides(q.x,q.y,23)&&waterDepth(q.x,q.y)<.045,save:()=>saveAuto()===true,
  signal:(kind,q,reward)=>{
   const en=window.WildI18n?.locale==="en",msgs={
    take:["台車の後ろから押して、荷物を運ぼう","Push from behind to move the supplies"],
    switch:["分岐。南側で○長押しすると坂道へ。前から押すと戻せる","Fork: hold action from the south to take the ramp. Push from the front to reverse"],
    short:["近道へ。食料が多い","Short road selected: more food"],
    ramp:["坂道へ。スタミナ回復が多い","Ramp selected: more stamina"],
    slope:["登り坂。手を離すと台車が戻る","Uphill: the cart rolls back if you stop pushing"],
    blocked:["今はその線路が通れない","That track is blocked right now"],
    warning:["ゆがんだ継ぎ目。ダッシュせずに押そう","Bent joint ahead. Walk, do not dash"],
    jam:["継ぎ目で車輪が止まった。ゆっくり押し直そう","Wheel jammed. Back off and push gently"],
    saveError:["保存できません。少し待って再試行","Unable to save. Wait and retry"],
    finish:["荷物運び成功：満腹 +"+Math.round(reward?.[0]||0)+"・持久 +"+Math.round(reward?.[1]||0),
     "Cart delivered: food +"+Math.round(reward?.[0]||0)+" / stamina +"+Math.round(reward?.[1]||0)]};
   if(msgs[kind])label(q.x,q.y-43,msgs[kind][en?1:0],kind==="jam"?"#ffc786":"#e7dcb8");
   if(["switch","ramp","short","slope","warning","jam","finish"].includes(kind))playEffect(kind==="finish"?"advance":kind==="jam"?"land":"warning",{volume:.18,rate:kind==="jam"?.73:1});
 }};
}
function snowLedgeOptions(speed=0){
 return {speed,move,walkable:q=>!collides(q.x,q.y,P.r,P)&&waterDepth(q.x,q.y)<.0001,
  closed:mode!=="play"||passWindlineOptions().closed,save:()=>saveAuto()===true,signal:(kind,q,reward)=>{
   const en=window.WildI18n?.locale==="en",msgs={
    start:["雪庇の手前から跳ぶか、岩の脇へ回る","Leap from the lip or walk around the rocks"],
    crack:["ピシッ… 雪が割れる","Crack… the snow is breaking"],
    collapse:["雪が崩れた！ スタミナを消耗","Snow gave way! Stamina lost"],
    slide:["雪といっしょに下の道へ！","Swept down to the lower trail!"],
    saveError:["保存できません。少し待って再試行","Unable to save. Wait and retry"],
    finish:["雪庇を通過：満腹 +"+Math.round(reward?.[0]||0)+"・持久 +"+Math.round(reward?.[1]||0),
     "Snow shelf crossed: food +"+Math.round(reward?.[0]||0)+" / stamina +"+Math.round(reward?.[1]||0)]};
   if(msgs[kind])label(q.x,q.y-40,msgs[kind][en?1:0],kind==="collapse"?"#d4eeff":"#edf3d5");
   if(kind==="collapse"||kind==="slide")shake=Math.max(shake,kind==="slide"?4:3);
   if(kind==="slide")playEffect("quake",{volume:.25,rate:1.18});
   if(kind==="collapse"||kind==="crack"||kind==="finish")playEffect(kind==="collapse"?"land":kind==="finish"?"advance":"step",{volume:.23,rate:kind==="crack"?.8:1});
 }};
}
function snowShelterOptions(speed=0){
 const o=passWindlineOptions();
 return {...o,speed,closed:o.closed||mode!=="play",save:()=>saveAuto()===true,signal:(kind,a,r,reward)=>{
  const en=window.WildI18n?.locale==="en", msgs={
   choose:["稜線か、岩陰の道か","Choose the ridge or the sheltered trail"],cold:["冷えでスタミナ消耗","The cold saps stamina"],
   shelter:["岩陰でひと息","Sheltered from the cold"],lost:["雪山の行程を中断","Snowfield route ended"],
   saveError:["保存できませんでした。もう一度近づいてください","Unable to save. Approach again"],
   finish:[`雪山の備蓄：満腹 +${Math.round(reward?.[0]||0)}・スタミナ +${Math.round(reward?.[1]||0)}`,
    `Snow cache: food +${Math.round(reward?.[0]||0)} / stamina +${Math.round(reward?.[1]||0)}`]};
  if(msgs[kind])label(a[0],a[1]-44,msgs[kind][en?1:0],kind==="cold"?"#bbebff":"#a8f1df");
  if(kind==="choose"||kind==="shelter"||kind==="finish"||kind==="cold")
   playEffect(kind==="finish"?"advance":kind==="cold"?"warning":"step",{volume:kind==="finish"?.26:.15});
 }};
}
function riverSlalomOptions(){
 return {axis:riverAxis,depth:waterDepth,
  closed:weather==="THUNDER"||debugTutorialSession||!!window.WildDebugSandbox?.active||!!window.WildTornado?.captured(P)||
   (window.WildDisaster?.floodDepth?.(P.x,P.y,elapsed/120)||0)>.12};
}
function update(dt){
 if(P&&window.WildAudio?.active&&voicePreloadedFor!==P.type){
  voicePreloadedFor=P.type;window.WildAudio?.preloadAnimal?.(P.type);
 }
 if(objectiveBannerTime<0)announceObjective();
 tickWeaponScraps(dt);
 navPlansThisFrame=0;
 // P2 field discovery: watch a live rare specialist at close range with clear
 // line-of-sight to unlock its bestiary model, without granting kills/ownership.
 specialistSightingClock+=dt;
 if(specialistSightingClock>=.9&&P?.hp>0){
  specialistSightingClock=0;
  for(const animal of mobs){
   if(animal.hp<=0||!SPECIALIST_HUNTERS.has(animal.type)||
      animal._ufoAbducted||animal.companion||animal.squadIndividualId||
      animal.bossIndividualId||animal.releasedIndividualId||
      Math.hypot(animal.x-P.x,animal.y-P.y)>245||lineBlocked(P,animal))continue;
   if(window.WildBestiary?.recordSighting?.(animal.type))
    label(animal.x,animal.y-animal.r-32,"動物図鑑：野生で発見","#c6e6d6");
  }
 }
 for(let i=pounceStreaks.length-1;i>=0;i--){pounceStreaks[i].life-=dt;if(pounceStreaks[i].life<=0)pounceStreaks.splice(i,1)}
 const previousWorldYear=Math.floor(elapsed/120);
 elapsed+=dt;window.WildCoast?.setYear(elapsed/120);day=1+Math.floor(elapsed/85);simulateEcology(dt);
 if(P){
  initializeLife(P,elapsed,true);
  // SOLO5: age is cosmetic only; no lifespan countdown or old-age warning.
 }
 worldChronicleSaveClock+=dt;
 if(worldChronicleSaveClock>=12){worldChronicleSaveClock=0;persistWorldChronicle();}
 const currentWorldYear=Math.floor(elapsed/120);
 // Regional event epochs advance 3x faster, but world clock and animal age do not.
 const ecologyPeriod=window.WildEraEcology?.periodYears||5;
 const epochBefore=Math.floor(((elapsed-dt)/120+1e-9)/ecologyPeriod);
 const epochAfter=Math.floor((elapsed/120+1e-9)/ecologyPeriod);
 if(epochAfter!==epochBefore){
  const region=regionAt(P.x,P.y),change=window.WildEraEcology?.state?.(region,elapsed/120);
  if(change&&change.kind!=="stable")notify("世界"+currentWorldYear+"年：この地域の生態が変化（"+change.name+"）");
 }
 window.WildTrophies?.record?.("year",{year:currentWorldYear},notify);
 window.WildTrophies?.record?.("weather",{weather},notify);
 window.WildTrophies?.record?.("progress",{level:P.level},notify);
 if(currentWorldYear!==previousWorldYear)notify(currentWorldYear+"年目",2.6);
 if((currentWorldYear>=100||(window.WildDebugSandbox?.active===true&&mobs.some(m=>m.worldEndBoss&&m.hp>0)))&&!debugTutorialSession){
  // An explicit QA summon uses the real 100-year boss combat, without
  // advancing the game clock or opening early summons in normal play.
  window.WildWorldEnd?.tick?.({P,mobs,year:Math.max(100,currentWorldYear),elapsed,dt,WORLD,collides,notify,
   food:window.WildDebugSandbox?.active===true?[]:endFood,
   onConsume:()=>{syncWorldEndTerrain(true);shake=Math.max(shake,4);playEffect("impact",{volume:.48});},
   onSpawn:()=>{
    worldEventJournal.push({year:currentWorldYear,at:Date.now(),kind:"world-end",
     label:"世界100年：この世の終わりが現れた"});
    worldEventJournal=worldEventJournal.slice(-40);persistWorldChronicle();saveAuto();
   },
   onImpact:(boss,impact)=>{
    if(P.hp<=0||P.inv>0||Math.hypot(P.x-impact.x,P.y-impact.y)>impact.radius+P.r)return;
    const damage=strongDamageTaken(impact.damage);
    P.hp=Math.max(0,P.hp-damage);hurtVoice(P,damage);P.inv=Math.max(P.inv,1.25);
    P.stun=Math.max(P.stun||0,.36);shake=Math.max(shake,3);
    label(P.x,P.y-P.r-24,"巨大触手 -"+damage,"#ffb0a0");playEffect("impact",{volume:.48});
   }
  });
  if(P.hp<=0){beginDeath();return;}
 }
 const phase=elapsed%85;const hr=(6+Math.floor(phase/85*24))%24;
 updateWeather(dt);
 updateLightning(dt);
 window.WildTornado?.tick(dt,{P,mobs,elapsed,weather,WORLD,windDirection,move,notify,insideShelter,
  cover:(o,e)=>naturalCover(o)||lineBlocked(o,e),
  onCapture:o=>{
   o.vx=0;o.vy=0;o.stun=Math.max(o.stun||0,3.5);o.windup=0;o.chargeTime=0;
   if(o===P){interruptRush();resetControls();P.jumpTime=0;P.pounceTime=0;P.fallTime=0;P.dashTime=0;P.flying=false;P.flightAltitude=0;P.jumpHeight=P.groundZ||0;P.hidden=false;notify("竜巻に巻き込まれた！");shake=Math.max(shake,3);try{navigator.vibrate?.(120)}catch{}}
  },
  onLand:(o,damage)=>{
   o.hp=Math.max(0,o.hp-damage);hurtVoice(o,damage);o.stun=Math.max(o.stun||0,.55);
   label(o.x,o.y-35,"落下 -"+damage,"#ffb394");playEffect("impact",{volume:o===P?.52:.22});
   if(o===P){shake=Math.max(shake,4);if(o.hp<=0)o.deathReason="竜巻の落下";}
   else if(o.hp<=0&&species[o.type]&&!o.squadIndividualId)carcasses.push(animalRemains(o));
  }});
 if(P.hp<=0){beginDeath();return;}
 window.WildCoastalTyphoon?.tick(P,elapsed,dt,{
  weather,windDirection,move,lineBlocked,insideShelter,en:window.WildI18n?.locale==="en",
  disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  cover:(o,g)=>naturalCover(o)||window.WildShoreWindbreak?.cover(o,g)||lineBlocked(o,{x:o.x-g.x*80,y:o.y-g.y*80}),
  blocked:q=>collides(q.x,q.y,13,P,true),
  recover:()=>{const xp=P.xp,sp=P.sp,hunger=P.hunger;P.xp+=37;P.sp=Math.min(P.maxSp||100,P.sp+28);P.hunger=Math.min(P.maxHunger||100,P.hunger+24);
   if(saveAuto()!==true){P.xp=xp;P.sp=sp;P.hunger=hunger;return false;}return true;},
  notice:(text,kind)=>{label(P.x,P.y-91,text,(kind==="finish"||kind==="delivered")?"#c5f1db":"#adecf5");playEffect(kind==="hit"?"impact":(kind==="finish"||kind==="wrack"||kind==="haul"||kind==="delivered")?"advance":"warning",{volume:.19});},
  reward:()=>{const xp=P.xp,sp=P.sp;P.xp+=33;P.sp=Math.min(P.maxSp||100,P.sp+25);
   if(saveAuto()!==true){P.xp=xp;P.sp=sp;return false;}return true;}
 });
 window.WildSevereWeather?.tick(dt,{P,mobs,elapsed,weather,windDirection,move,insideShelter,
  cover:(o,g)=>naturalCover(o)||(o===P&&!!window.WildCoastalTyphoon?.coversGust(o,elapsed))||!!window.WildShoreWindbreak?.cover(o,g)||(!o.flying&&lineBlocked(o,{x:o.x-g.x*95,y:o.y-g.y*95}))});
 window.WildDisaster?.tick?.(dt,{P,mobs,elapsed,mode,notify,collides,WORLD,roadsX,roadsY,buildings,riverAxis,canalAxis,weather,
  onTreeImpact:tree=>{if(dist(P,tree)<650){playEffect("impact",{volume:.18,rate:.72});try{navigator.vibrate?.(65)}catch{}}},
  onQuake:()=>{try{navigator.vibrate?.([65,55,90,85,45])}catch{}},
  isSheltered:insideShelter,
  onAnimalDeath:(m,cause)=>{if(species[m.type])carcasses.push(animalRemains(m));}});
 recordDisasterEncounters();
 window.WildUFO?.tick?.(dt,{P,mobs,elapsed,mode,notify,lineBlocked,beginDeath,WORLD,supplyEncounterBones,
  onBoneEnemyHit:resolveBoneEnemyHit,onBoneImpact:boneImpactFeedback,
  onAnimalDeath:(m,cause)=>{
   if(!m||!species[m.type]||m._ufoDeathProcessed)return;
   m._ufoDeathProcessed=true;m._killRegistered=true;
   if(carcasses.length<280)carcasses.push(animalRemains(m));
   const region=regionAt(m.x,m.y),zone=ecology[region];
   if(zone){zone.prey=Math.max(4,zone.prey-1);zone.pressure=Math.min(5,zone.pressure+1);}
   worldEventJournal.push({year:Math.floor(elapsed/120),at:Date.now(),kind:"alien-scout",
    label:districts[region]+"：異星偵察機の攻撃で"+(animals[m.type]?.name||m.type)+"が死亡"});
   worldEventJournal=worldEventJournal.slice(-40);
  },
   isPlayerConcealed:()=>!!(P.hidden||naturalCover(P)||insideShelter(P)||
     (inCover(P)&&Math.hypot(Number(P.vx)||0,Number(P.vy)||0)<(Number(P.speed)||150)*.50)),
  onPlayerAbductionStart:()=>{
   playEffect("beam",{volume:.30});
   // Cancel queued combat and airborne moves so the beam owns the full animation.
   resetControls();interruptRush();P.atk=0;P.windup=0;
   P.jumpTime=0;P.jumpRemaining=0;P.pounceTime=0;P.pounceRemaining=0;
   P.dashTime=0;P.fallTime=0;P.jumpHeight=P.groundZ||0;
   P.vx=0;P.vy=0;P.stun=.2;
  },
   onEvent:(event,data)=>{
    window.WildTrophies?.record?.(event,data,notify);
    if(event==="ufo-npc-abduction"){
     const kind=data?.species||data?.type||"unknown";
     const entry={year:Math.floor(elapsed/120),kind,at:Date.now()};
     try{
      const key="wild-reclaim-ufo-abduction-history-v1";
      const old=JSON.parse(localStorage.getItem(key)||"[]");
      const history=Array.isArray(old)?old.slice(-79):[];
      history.push(entry);localStorage.setItem(key,JSON.stringify(history));
     }catch(_){}
    }
   }});
 window.WildApparitions?.tick?.(dt,{P,mobs,elapsed,worldYear:elapsed/120,mode,notify,lineBlocked,
  onPossession:()=>playEffect("ghost"),sound:playEffect,kill,isPrey:m=>!!species[m.type]?.prey,
  covered:()=>naturalCover(P)||insideShelter(P),
  anchor:()=>window.WildStormCover?.anchor(P,window.WildDisaster?.standingTrees?.()||[]),
  slashCraft:front=>window.WildUFO?.slashCraft?.({P,mobs,elapsed,notify,lineBlocked},front),
  onEvent:(event,data)=>window.WildTrophies?.record?.(event,data,notify)});
 if(P.hp<=0){beginDeath();return;}
 // A nearby living animal counts as sighted only with clear line-of-sight.
 // Two-second throttle keeps dense worlds and low-end phones responsive.
 trophySurveyClock+=dt;
 if(trophySurveyClock>=2&&!debugTutorialSession){
  trophySurveyClock=0;
  const trophies=window.WildTrophies;
  if(trophies){
   const region=regionAt(P.x,P.y);
   if(!trophies.has?.("region-visit-"+region))trophies.record?.("region-visit",{region},notify);
   for(const m of mobs){
    if(!m||m.hp<=0||m.companion||m.releasedIndividualId||
       trophies.has?.("spot-"+m.type)||dist(P,m)>280||lineBlocked(P,m))continue;
    trophies.record?.("sighting",{type:m.type},notify);
   }
  }
 }
 updateBirdFlocks(dt);
 tickCaveSeal(dt);
 caveRouteTick(dt);
 if(MOUNTAIN&&window.WildCaveRockfall?.near(P))window.WildCaveRockfall.tick(P,elapsed,caveRockfallOptions());
 for(const site of EXPLORE_SITES)if(!discoveredSites.includes(site.id)&&dist(P,site)<(site.seaWreck?98:125)){
  if(site.seaWreck&&(P.hp<=0||P.flying||P._ufoAbducting||P._ufoAbducted||(P.groundZ||0)>4||
    (P.jumpHeight||0)>18||(window.WildCoast?.depth(P.x,P.y)||0)<.6||lineBlocked(P,site)))continue;
  discoveredSites.push(site.id);
  awardDiscovery(site.id);
  if(discoveredSites.length>0&&discoveredSites.length%2===0)awardGameplayGachaTicket("explore",Math.floor(discoveredSites.length/2));
  window.WildTrophies?.record?.("explore",{sites:discoveredSites.length},notify);
  if(!debugTutorialSession)window.WildTrophies?.record?.("explore-site",{site:site.id},notify);
  ecologyNews=site.name+"で新しい知識を獲得";
  if(site.seaWreck)label(site.x,site.y-44,window.WildI18n?.locale==="en"?site.nameEn:site.name,"#dff3da");
  label(P.x,P.y-38,"探索 "+discoveredSites.length+"/"+EXPLORE_SITES.length,"#d6e9b3");
  saveAuto();
 }
 window.WildWreckSalvage?.tick(P,elapsed,{
  lineBlocked,onNotice:(message,kind)=>{label(P.x,P.y-48,message,kind==="lost"?"#ffab82":"#ffe4a1");playEffect(kind==="lost"?"warning":"advance",{volume:.2});},
  onReward:site=>{P.xp+=site.xp;P.sp=Math.min(P.maxSp,P.sp+18);saveAuto();},
  english:window.WildI18n?.locale==="en"
 });
 window.WildShoreRescue?.tick(P,elapsed,dt,{
  lineBlocked,en:window.WildI18n?.locale==="en",
  onNotice:(message,kind)=>{label(P.x,P.y-64,message,kind==="panic"?"#ffab82":"#a5f3d6");playEffect(kind==="safe"?"advance":"warning",{volume:.16});},
  onReward:site=>{P.xp+=site.xp;P.sp=Math.min(P.maxSp,P.sp+22);saveAuto();}
 });
 window.WildCoastalTrials?.tick(P,elapsed,{
  lineBlocked,english:window.WildI18n?.locale==="en",disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  onNotice:(message,kind)=>{label(P.x,P.y-76,message,kind==="complete"?"#ffe38d":"#9bf4ff");playEffect(kind==="complete"||kind==="next"?"advance":"warning",{volume:.18});},
  onFinish:(site,first)=>{if(first){P.xp+=site.xp;P.sp=Math.min(P.maxSp,P.sp+24);}saveAuto();}
 });
 window.WildTidePassage?.tick(P,elapsed,dt,{
  move,lineBlocked,en:window.WildI18n?.locale==="en",disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  onNotice:(text,kind)=>{const alert=kind==="warning"||kind==="pulled";label(P.x,P.y-86,text,alert?"#ffb18c":"#b3f5de");playEffect(alert?"warning":"advance",{volume:.19});},
  onReward:()=>{P.xp+=31;P.sp=Math.min(P.maxSp,P.sp+27);saveAuto();}
 });
 window.WildSunkenStation?.tick(P,elapsed,dt,{
  move,lineBlocked,en:window.WildI18n?.locale==="en",disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  notice:(msg,k)=>{const bad=k==="pushed"||k==="warn"||k==="abort";label(P.x,P.y-89,msg,bad?"#ffca8e":"#b7f5eb");
   playEffect(bad?"warning":"advance",{volume:k==="bell"?.29:.17,rate:k==="bell"?.68:1});},
  reward:()=>{const xp=P.xp,sp=P.sp;P.xp+=43;P.sp=Math.min(P.maxSp||100,P.sp+32);
   if(saveAuto()!==true){P.xp=xp;P.sp=sp;return false;}return true;}
 });
 window.WildReturnSurf?.tick(P,elapsed,dt,{
  move,lineBlocked,en:window.WildI18n?.locale==="en",disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  notice:(msg,k)=>{const warn=k==="gather"||k==="wash";label(P.x,P.y-(k==="fork"?103:76),msg,warn?"#ffdf9d":"#c3fff0");
   if(k!=="fork")playEffect(warn?"warning":k==="ride"?"evade":"advance",{volume:k==="land"||k==="dune"||k==="reed-found"?.25:.14});},
  onLanding:()=>{P.sp=Math.min(P.maxSp||100,P.sp+18);},
  reedBlocked:(x,y,r)=>waterBlocksLand(x,y)||collides(x,y,r,P),
  reedFood:q=>{
   const berry={x:q.x,y:q.y,r:9,amount:28,type:"berries",ttl:180,phase:0};
   carcasses.push(berry);
   if(saveAuto()!==true){carcasses.splice(carcasses.indexOf(berry),1);return false;}
   return true;
  },
  reward:()=>{const xp=P.xp,sp=P.sp;P.xp+=32;P.sp=Math.min(P.maxSp||100,P.sp+26);
   if(saveAuto()!==true){P.xp=xp;P.sp=sp;return false;}return true;}
 });
 window.WildSeaRefuge?.tick(P,elapsed,dt,{
  lineBlocked,disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  threatened:p=>Number.isFinite(p.lastCombatAt)&&elapsed-p.lastCombatAt<1.4,
  onRest:(i,first)=>{
   const en=window.WildI18n?.locale==="en",site=window.WildSeaRefuge.SPRINGS[i];
   if(first)P.xp+=19;
   label(P.x,P.y-54,(en?site.en+" · Stamina restored":site.ja+"：スタミナ回復"),"#a4f4db");
   playEffect("advance",{volume:.25});saveAuto();
  }
 });
 window.WildShoreWindbreak?.tick(P,elapsed,weather,{
  lineBlocked,en:window.WildI18n?.locale==="en",disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,
  notice:(msg,step)=>{label(P.x,P.y-82,msg,"#ffcb83");playEffect(step==="start"?"warning":"advance",{volume:.18});},
  reward:()=>{P.xp+=24;P.sp=Math.min(P.maxSp||100,P.sp+17);saveAuto();}
 });
 window.WildPortCrossing?.tick(P,elapsed,{
  move,lineBlocked,disabled:debugTutorialSession||!!window.WildDebugSandbox?.active,en:window.WildI18n?.locale==="en",
  notice:(msg,k)=>{label(P.x,P.y-83,msg,k==="hit"?"#ffad89":"#fae2a7");if(k==="warning"||k==="hit")playEffect(k==="hit"?"impact":"warning",{volume:.20});},
  finish:(first,detour)=>{const en=window.WildI18n?.locale==="en";if(first){P.xp+=29;P.sp=Math.min(P.maxSp||100,P.sp+20);saveAuto();}label(P.x,P.y-72,en?(detour?"City reached via the quay":"City reached through the yard"):(detour?"迂回して市街地へ抜けた":"荷役場を越えて市街地へ"),"#caffdb");playEffect("advance",{volume:.22});}
 });
 tickEastTrail(dt);
 // Amphibious player recovers while sheltering in wetland rain; starvation and death block healing.
 if(P.hp>0&&P.hunger>0){
  const wet=wetlandRecovery(P.type,P.x,P.y);
  if(wet){
   P.hp=Math.min(P.maxHp,P.hp+dt*.48*wet);
   P.sp=Math.min(P.maxSp||100,P.sp+dt*3.6*wet);
  }
 }
 const oldDay=day; // accounted above
 if(Math.floor((elapsed-dt)/85)<Math.floor(elapsed/85)){
  // DAY is used only for the independent 85-second light cycle.
  // Day transition must not heal an empty stomach or revive a defeated player.
  if(P.hp>0&&P.hunger>0)P.hp=Math.min(P.maxHp,P.hp+18);
 }
 P.jumpCD=Math.max(0,P.jumpCD-dt);P.wallKickLock=Math.max(0,(P.wallKickLock||0)-dt);P.wallKickTime=Math.max(0,(P.wallKickTime||0)-dt);
 const wasFalling=P.fallTime>0;
 if(wasFalling&&P.jumpTime<=0&&P.pounceTime<=0){
  P.fallTime=Math.max(0,P.fallTime-dt);
  const part=P.fallTime/.30;
  P.jumpHeight=(P.groundZ||0)+(P.fallFromZ-(P.groundZ||0))*part*part;
  if(P.fallTime===0&&P.pendingStrike&&P.jumpDive)resolveAttack();
 }
 
  P.atk=Math.max(0,P.atk-dt);P.dash=Math.max(0,P.dash-dt);P.dashTime=Math.max(0,P.dashTime-dt);P.inv=Math.max(0,P.inv-dt);P.revealTimer=Math.max(0,P.revealTimer-dt);P.instinctCD=Math.max(0,P.instinctCD-dt);P.abilityTime=Math.max(0,P.abilityTime-dt);
 P.specialVisual=Math.max(0,(P.specialVisual||0)-dt);
  P.jawSnap=Math.max(0,(P.jawSnap||0)-dt);
  P.frogTonguePose=Math.max(0,(P.frogTonguePose||0)-dt);
  P.frogSlamPose=Math.max(0,(P.frogSlamPose||0)-dt);
  P.bellySlide=Math.max(0,(P.bellySlide||0)-dt);
  P.hornCharge=Math.max(0,(P.hornCharge||0)-dt);
  for(const k of ["macaqueThrowPose","gorillaSlamPose","elephantStompPose","lionRoarPose","deathRollPose","flipperStrike"])P[k]=Math.max(0,(P[k]||0)-dt);
 P.attackAction=Math.max(0,(P.attackAction||0)-dt);P.badgerDigPose=Math.max(0,(P.badgerDigPose||0)-dt);
 tickCombatFX(dt);
 P.shoebillSwingTime=Math.max(0,(P.shoebillSwingTime||0)-dt);
 if((P.specialWindup||0)>0){
  P.specialWindup=Math.max(0,P.specialWindup-dt);
  if(P.specialWindup===0)resolveSpeciesSpecial();
 }
 tickAnimalMoves(dt);
 P.swing=Math.max(0,(P.swing||0)-dt);P.comboTimer=Math.max(0,P.comboTimer-dt);P.rushWindow=Math.max(0,P.rushWindow-dt);if(P.pendingStrike){P.windup=Math.max(0,P.windup-dt);if(P.windup===0&&P.jumpTime<=0&&P.pounceTime<=0&&P.fallTime<=0)resolveAttack()}
 if(P.rushQueued&&P.atk<=0&&!P.pendingStrike){
  // Clear the buffer before invoking attack: an interrupted or exhausted strike
  // must never become an infinite automatic retry.
  const queued=P.rushWindow>0&&P.rushStep<5;
  P.rushQueued=false;
  if(queued)attack();
 }
 // Holding the upper face button automatically advances the five-hit chain.
 if((heldActions.touchAttack||heldActions.padAttack)&&P.atk<=0&&!P.pendingStrike&&P.sp>=5)attack();
 P.sp=clamp(P.sp+((weather==="THUNDER"&&!insideShelter(P)?10:weather==="WIND"?13:17)+(P.riverPerk?3:0)+(P.headwaterPerk?2:0)+traitEffect("giantCrocodile",0,strongNearWater()))*dt,0,100);P.tiredNotice=Math.max(0,(P.tiredNotice||0)-dt);if(!updateSurvivalNeeds(dt)){beginDeath();return;}
 P.stun=Math.max(0,(P.stun||0)-dt);
 let roofWindLift=false;
 if(FLYING_PLAYABLES.has(P.type)&&elapsed>=120&&window.WildRoofWind){
  const wind=window.WildRoofWind;wind.adapt(buildings);
  wind.tick(P,elapsed,{...roofWindOptions(),notice:(text,kind)=>{
   label(P.x,P.y-72,text,"#adf6f4");playEffect(kind==="done"?"advance":"wing",{volume:.21});
  }});
  roofWindLift=wind.lift(P,P.dir);
 }
 if(FLYING_PLAYABLES.has(P.type)&&P.flying){
  if(P.sp<=3)P.flightLanding=true;
   let swoop=crowSwoopState.get(P);
  if(swoop&&(swoop.prey.hp<=0||elapsed>swoop.expires||
   dist(P,swoop.prey)>P.r+swoop.prey.r+250)){
   crowSwoopState.delete(P);swoop=null;
   P.flightLanding=false;
  }
  const descending=P.flightLanding;
  const crowCruise=P.type==="crow"&&!descending&&(P.flightAltitude||0)>=112;
  // Keep the bird off the ground while its beak strike winds up.
  const height=swoop&&descending?
   Math.max(47,clamp((Number(P.flightAltitude)||42)-74*dt,0,160)):
   clamp((Number(P.flightAltitude)||42)+(descending?-74:crowCruise?0:78)*dt,0,160);
  if(!descending){
   // Crows can glide at cruising altitude: slower stamina drain, no forced climb.
   const crowGliding=P.type==="crow"&&P.flightAltitude>=112;
   P.sp=Math.max(0,P.sp-(roofWindLift?3:crowGliding?4:P.type==="crow"?15:30)*dt);
  }
  // Match a bird's landing collision to the actual building rooftop, not
  // the solid walls below it. Other terrain/water collision still applies.
  const roof=roofAt(P.x,P.y),ground=P.groundZ||0;
  // Above marked roofs, decide the landing before descent drops into
  // the wall collision band. The normal roof, water and obstacle checks still apply.
  const padFlight=descending&&window.WildRoofWind?.padAt(P,roof);
  const threshold=Math.max(42,roof-ground+8,padFlight?Math.max(48,roof)+25:0);
  if(descending&&height<=threshold){
   const priorJump=P.jumpHeight||0;
   P.flying=false;P.groundZ=roof;P.jumpHeight=roof;
   const safe=!collides(P.x,P.y,P.r,P);
   P.flying=true;
   if(safe){
    P.flying=false;P.flightLanding=false;P.flightAltitude=0;P.flightLandingWarned=false;
    P.groundZ=roof;P.jumpHeight=roof;
   }else{
    P.groundZ=ground;P.jumpHeight=priorJump;
    P.flightLanding=true;P.flightAltitude=threshold;
    if(!P.flightLandingWarned){notify("着地できる地面を探してください");P.flightLandingWarned=true;}
   }
  }else P.flightAltitude=height;
  if(P.flying)P.jumpHeight=(P.groundZ||0)+P.flightAltitude;
  if(swoop&&P.flying&&!swoop.struck&&crowSwoopContact(swoop.prey)){
   P.dir=Math.atan2(swoop.prey.y-P.y,swoop.prey.x-P.x);
   attack();
   // A stamina-blocked strike can retry while the swoop lasts.
   if(P.pendingStrike)swoop.struck=true;
  }
 }
 // Tick the possession timer independently of the current locomotion state.
 const ghostSteering=isGhostPossessed();
 if(ghostSteering){
  P.ghostPossessedUntil=Math.max(0,P.ghostPossessedUntil-dt);
  if(P.ghostPossessedUntil===0){resetControls();notify("霊が離れた。操作を取り戻した");}
 }
 const a=P.stun>0||P._ufoAbducting||window.WildTornado?.captured(P)?{x:0,y:0}:getAxes(),sneaking=keys.has("c")||keys.has("control");
  const paddling=playerPaddling(P);
  if(paddling&&P.dashTime>0){P.dashTime=0;P.vx=0;P.vy=0;}
  const boarStartX=P.x,boarStartY=P.y,wasAirborne=wasFalling||P.jumpTime>0||P.pounceTime>0;
  let boarDashActive=false;
  if(P.jumpTime>0){
    const jumpLeft=Math.max(0,P.jumpTime-dt);
    const jumpProgress=clamp(1-jumpLeft/Math.max(.01,P.jumpDuration),0,1);
    P.jumpHeight=(P.groundZ||0)+Math.max(0,(P.jumpFromHeight||0)*(1-jumpProgress)+Math.sin(Math.PI*jumpProgress)*(P.jumpPower||(P.type==="cat"?83:P.type==="wolf"?43:58)));
    const ox=P.x,oy=P.y;
    const step=Math.min(P.jumpRemaining,P.jumpSpeed*dt);
    if(step>0)move(P,Math.cos(P.jumpDir)*step,Math.sin(P.jumpDir)*step);
    const covered=Math.hypot(P.x-ox,P.y-oy);
    const landingRoof=roofAt(P.x,P.y);
    const touchesRoof=landingRoof>(P.groundZ||0)&&jumpLeft<=P.jumpDuration*.5&&P.jumpHeight<=landingRoof+4;
    P.jumpTime=touchesRoof?0:jumpLeft;
    P.jumpRemaining=touchesRoof?0:Math.max(0,P.jumpRemaining-covered);
    P.steps+=covered*.052;
    // Swept ground-plane contact is valid only late in descent and on the same
    // level; existing wall, level-gap, death and poise logic resolve the hit.
    const aerial=aerialPounceState.get(P);
    if(aerial?.active&&aerial.type===P.type&&P.pendingStrike&&P.jumpTime>0&&
       P.jumpTime<=P.jumpDuration*.53){
     const impact=pounceImpactOnSegment(ox,oy,P.x,P.y);
     if(impact&&Math.abs((P.jumpHeight||0)-(impact.mob.groundZ||0))<=Math.max(48,P.r*2)){
      P.x=impact.x;P.y=impact.y;P.jumpRemaining=0;P.windup=0;
      resolveAttack(impact.mob);
     }
    }
    if(P.jumpTime===0){
     const reachedRoof=landOnSurface();P.logVault=null;window.WildDisaster?.fallAt?.(P,elapsed/120);P.vx=0;P.vy=0;P.wallKicks=0;P.wallKickLast=-1;P.wallKickTime=0;
     if(P.type==="shoebill")resolveShoebillStomp();
     if(P.frogSlamPending){P.frogSlamPending=false;resolveSpeciesSpecial();}
     else resolveFrogLanding();
     if(reachedRoof)notify("屋上に到着");

     if(P.pendingStrike&&P.jumpDive&&P.fallTime===0)resolveAttack();
     else P.jumpAmbush=false;
     aerialPounceState.delete(P);
    }
   }else if(P.pounceTime>0){
   boarDashActive=P.type==="boar"&&!P.evadingPounce;
   const step=Math.min(P.pounceRemaining,P.pounceRemaining/Math.max(P.pounceTime,dt)*dt);
   const ox=P.x,oy=P.y;
   move(P,Math.cos(P.pounceDir)*step,Math.sin(P.pounceDir)*step);
   let moved=Math.hypot(P.x-ox,P.y-oy);
   P.pounceRemaining=Math.max(0,P.pounceRemaining-moved);
   P.pounceTime=Math.max(0,P.pounceTime-dt);
   if(moved<step*.5||P.pounceRemaining<.5){
    P.pounceTime=0;P.pounceRemaining=0;P.vx=0;P.vy=0;
   }else{
    P.vx=(P.x-ox)/Math.max(dt,.001);P.vy=(P.y-oy)/Math.max(dt,.001);
   }
   const impact=P.pendingStrike?pounceImpactOnSegment(ox,oy,P.x,P.y):null;
   if(impact){
    P.x=impact.x;P.y=impact.y;moved=Math.hypot(P.x-ox,P.y-oy);
    P.pounceTime=0;P.pounceRemaining=0;P.jumpHeight=P.groundZ||0;P.vx=0;P.vy=0;
   }
   P.steps+=moved*.052;
    const progress=1-P.pounceTime/Math.max(.001,P.pounceDuration||.18);
   P.jumpHeight=(P.groundZ||0)+Math.sin(Math.PI*clamp(progress,0,1))*(P.type==="cat"?11:P.type==="wolf"?8:10);
   pounceStreaks.push({x:P.x,y:P.y,z:P.jumpHeight,life:.17});
   if(pounceStreaks.length>11)pounceStreaks.shift();
   if(P.pounceTime===0){if(P.evadingPounce)P.dodgeLandedAt=elapsed;P.evadingPounce=false;landOnSurface();if(P.pendingStrike&&P.fallTime===0)resolveAttack();}
  }else if(P.dashTime>0){
   boarDashActive=P.type==="boar";
   P.vx=0;P.vy=0;move(P,P.dx*P.speed*(P.type==="cat"?4.35:P.type==="wolf"?3.05:3.8)*dt,P.dy*P.speed*(P.type==="cat"?4.35:P.type==="wolf"?3.05:3.8)*dt);
   if(Math.random()<.7)blood(P.x,P.y,"#d5e4bb",1,25);
  }else{
   const foxTurbo=!paddling&&P.type==="fox"&&P.abilityTime>0&&!sneaking;
   const boost=paddling?1:foxTurbo?2.32+Math.min(.72,(P.level-1)*.09):P.type==="cat"&&P.abilityTime>0?1.52:1;
   const traction=(weather==="RAIN"||weather==="THUNDER")&&!insideShelter(P)?(P.rainGrip?.98:.89):weather==="WIND"?.96:1;
   P.hauntedTime=Math.max(0,(P.hauntedTime||0)-dt);
   const wantsSprint=!paddling&&!ghostSteering&&!P._ufoAbducting&&(heldActions.touchSprint||heldActions.padSprint);
   if(!wantsSprint)P.sprintExhausted=false;
   const sprinting=wantsSprint&&!P.sprintExhausted&&!sneaking&&Math.hypot(a.x,a.y)>.2&&P.sp>10;
   boarDashActive=P.type==="boar"&&sprinting;
   const carryBurden=carriedFoodBurden(P.carry,P);
   if(sprinting){
    P.sp=Math.max(0,P.sp-(43+16*carryBurden)*dt);
    if(P.sp<=10)P.sprintExhausted=true;
   }
   const snowPace=weather==="SNOW"&&window.WildSnowShelter?.nearZone(P)?window.WildSnowShelter.pace(P,elapsed,snowShelterOptions()):1;
   const cavePace=MOUNTAIN&&window.WildCaveRockfall?.near(P)?window.WildCaveRockfall.pace(P,elapsed,caveRockfallOptions()):1;
   const target=P.speed*snowPace*cavePace*(window.WildCoastalTyphoon?.multiplier(P,elapsed)??1)*(window.WildCoastalTyphoon?.recoverySpeed(P,elapsed)??1)*(window.WildWreckSalvage?.burden(P)??1)*(1-.24*carryBurden)*((P&&P.x>2280&&P.x<3230&&P.y>330&&P.y<1110)?(window.WildRuinSupply?.burden(P)??1):1)*(P.flying?(roofWindLift?1.68:1.35):1)*(sneaking?.34:1)*(P.pendingStrike?.7:1)*boost*(sprinting?1.62:1)*(P.type==="shoebill"&&waterDepth(P.x,P.y)>.0001?.79:1)*(P.type==="otter"&&fishWaterAt(P.x,P.y)?1.20:P.type==="hippo"&&fishWaterAt(P.x,P.y)?.77:1)*(paddling?window.WildCoast.paddleSpeed(P.type)*(earnedDiscoveries.includes("westWreck")?1.08:1):coastWading(P.x,P.y)&&!WATER_PLAYABLES.has(P.type)&&!P.flying?.74:1)*rainStrength(P.type)*traction*(P.strongSlow>0?traitEffect("giantAnaconda",.54):1)*(P.hauntedTime>0?.72:1);
   if(ghostSteering){
    // Steering belongs entirely to the ghost; physical collisions still apply.
    P.ghostWanderClock=(P.ghostWanderClock||0)-dt;
    if(P.ghostWanderClock<=0){
     P.ghostWanderClock=.65+Math.random()*1.15;
     P.ghostWanderAngle=(P.ghostWanderAngle||0)+(Math.random()-.5)*3.2;
    }
    const forced={x:Math.cos(P.ghostWanderAngle),y:Math.sin(P.ghostWanderAngle)};
    applyDirectionalInput(P,forced,Math.min(152,Math.max(64,P.speed*.52)),dt,false);
   }else applyDirectionalInput(P,a,target,dt,foxTurbo);
   if(window.WildRoofWind?.landingBrake(P)&&Math.hypot(a.x,a.y)<.12){
    const drag=Math.exp(-13*dt);P.vx*=drag;P.vy*=drag;
   }
   const oldX=P.x,oldY=P.y;
   const current=WATER_PLAYABLES.has(P.type)&&!ghostSteering?
    window.WildEastExpedition?.streamCurrent(P.x,P.y,weather):null;
   const river=!ghostSteering&&elapsed>=120&&(P.type==="otter"||P.type==="carp")?window.WildRiverSlalom:null;
   const riverOpts=river&&riverSlalomOptions();
   const drift=river?.flow(P,elapsed,riverOpts)||0;
   move(P,(P.vx+(current?.x||0))*dt,(P.vy+(current?.y||0)+drift)*dt);
   river?.tick(P,elapsed,{...riverOpts,signal:(kind,count,left)=>{
    const en=window.WildI18n?.locale==="en";
    const msg=kind==="start"?(en?"Follow the yellow rings":"黄色い輪を順にくぐれ"):
     kind==="gate"?`${count}/4  ${Math.ceil(left)}s`:
     kind==="finish"?(en?"Shoal caught! Food +12":"小魚の群れを捕まえた！ 満腹 +12"):
     (en?"The shoal escaped":"小魚の群れが逃げた");
    label(P.x,P.y-55,msg,kind==="finish"?"#ffe78c":"#a7f7f2");
    if(kind!=="expired")playEffect(kind==="finish"?"advance":"stepWater",{volume:kind==="finish"?.26:.14});
   }});
   if(WATER_PLAYABLES.has(P.type))P.swimVisual=(P.type==="carp"?fishWaterAt(P.x,P.y):waterDepth(P.x,P.y)>.035)?1:0;
   if(ghostSteering&&Math.hypot(P.x-oldX,P.y-oldY)<.3){
    P.ghostWanderAngle=(P.ghostWanderAngle||0)+Math.PI*(.65+Math.random()*.7);
    P.ghostWanderClock=0;
   }
   if(P.x===oldX)P.vx=0;if(P.y===oldY)P.vy=0;
   const speed=Math.hypot(P.vx,P.vy);
   if(speed>8){
    P.steps+=speed*dt*.052;
    if((P.type==="fox"||P.type==="tibetanFox")&&P.abilityTime>0&&speed>360&&Math.random()<dt*24)blood(P.x,P.y,"#d9c99d",2,18);
   }
  }
  syncCoastPaddle(P);
  if(P.type==="boar")resolveBoarDashImpact(boarStartX,boarStartY,P.x,P.y,boarDashActive);
  if(elapsed>=120&&P.x>9070&&P.x<9960&&P.y>1820&&P.y<2320)window.WildBoarDeadfall?.tick(P,elapsed,{
   ...deadfallDigOptions(),x0:boarStartX,y0:boarStartY,ram:boarDashActive,dt,
   speed:Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001),throttle:Math.hypot(a.x,a.y),
   signal:(kind,x,y,slot,reward)=>{
    const en=window.WildI18n?.locale==="en";
    if(kind==="dig"){playEffect("land",{volume:.18,rate:1.26});return;}
    if(kind==="dug"){
     const [food,sp,hp]=reward.map(Math.round);
     label(x,y-42,slot===0?(en?"Roots! Food +":"木の根！ 満腹 +")+food:
      (en?"Herbs! Stamina +":"薬草！ 持久 +")+sp+(en?" / HP +":" / 体力 +")+hp,"#dbedb0");
     playEffect("advance",{volume:.29,rate:1.17});return;
    }
    if(kind==="saveError"){label(x,y-42,en?"Could not save. Try again":"保存失敗。もう一度","#ffbdac");return;}
    label(x,y-43,kind==="open"?(en?"Roots! Food +18":"木の根を発見！ 満腹 +18"):(en?"Crack!":"メキッ！"),"#ffe2a7");
    playEffect(kind==="open"?"advance":"land",{volume:kind==="open"?.31:.29,rate:kind==="open"?1:.8});
   }
  });
  if(MOUNTAIN&&window.WildMeadowSeed?.near(P))window.WildMeadowSeed.tick(P,elapsed,dt,meadowSeedOptions(Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001)));
  if(MOUNTAIN&&window.WildMeadowWatch?.near(P))window.WildMeadowWatch.update(P,elapsed,dt,meadowWatchOptions(Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001)));
  if(window.WildEastGateRoute?.near(P))window.WildEastGateRoute.tick(P,elapsed,dt,eastGateRouteOptions());
  if(MOUNTAIN&&window.WildSnowGap?.near(P,MOUNTAIN.rockGap))window.WildSnowGap.tick(P,elapsed,snowGapOptions());
  if(MOUNTAIN&&window.WildFoothillHerd?.near(P))window.WildFoothillHerd.tick(P,elapsed,foothillHerdOptions());
  if(MOUNTAIN&&window.WildForestRoost?.near(P))window.WildForestRoost.tick(P,elapsed,forestRoostOptions());
  if(MOUNTAIN&&window.WildForestEcho?.near(P))window.WildForestEcho.tick(P,elapsed,forestEchoOptions(Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001),P.dashTime>0),dt);
  if(MOUNTAIN&&window.WildForestRabbit?.near(P))window.WildForestRabbit.tick(P,elapsed,dt,forestRabbitOptions(Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001)));
  if(elapsed>=120&&P.x>8720&&P.x<10500&&P.y>1130&&P.y<2550)window.WildForestListening?.tick(P,elapsed,dt,{
   ...boarDeadfallOptions(),speed:Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001),signal:(kind,a,r)=>{
    const en=window.WildI18n?.locale==="en";
    const msg=kind==="listen"?(en?"Two tracks appeared":"2つの足跡が現れた"):
     kind==="enter"?(en?"Walk softly":"足音を立てず進む"):
     kind==="finish"?(en?`Food +${r.food} / Stamina +${r.sp}`:`満腹 +${r.food} / スタミナ +${r.sp}`):
     kind==="lost"?(en?"The sound scattered the forage":"足跡が途切れた"):"";
    if(msg)label(a[0],a[1]-43,msg,r?.color||"#c9f4bc");
    if(kind!=="lost")playEffect(kind==="finish"?"advance":"step",{volume:kind==="finish"?.29:.09});
   }
  });
  if(elapsed>=120&&P.x>10165&&P.x<11150&&P.y>2105&&P.y<3445)window.WildPassWindline?.tick(P,elapsed,dt,{
   ...passWindlineOptions(),speed:Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001),signal:(kind,q)=>{
    const en=window.WildI18n?.locale==="en";
    const msg=kind==="start"?(en?"Cross shelter to shelter":"風よけを順に渡る"):
     kind==="warn"?(en?"Gust coming!":"突風の前触れ！"):
     kind==="gust"?(en?"Get behind a marker":"風よけの印へ！"):
     kind==="finish"?(en?"Pass cache: food +16 / stamina +34":"峠の備蓄：満腹 +16・スタミナ +34"):
     kind==="lost"?(en?"Windline ended":"風よけ行程を終了"):"";
    if(msg)label(q[0],q[1]-43,msg,"#ffe08e");
    if(kind==="gust")playEffect("warning",{volume:.21});
    if(kind==="finish"||kind==="shelter")playEffect(kind==="finish"?"advance":"step",{volume:kind==="finish"?.29:.13});
   }
  });
  if(elapsed>=120&&P.x>10540&&P.x<11370&&P.y>2700&&P.y<4250)window.WildRavineSurge?.tick(P,elapsed,dt,{
   ...ravineSurgeOptions(),signal:(kind,q)=>{
    const en=window.WildI18n?.locale==="en";
    if(kind==="warn")playEffect("warning",{volume:.14});
    if(kind==="surge")playEffect("stepWater",{volume:.24});
    if(kind==="finish"){
     label(q[0],q[1]-36,en?"Dry crossing: food +18 / stamina +26":"渓谷の備蓄：満腹 +18・スタミナ +26","#91efd4");
     playEffect("advance",{volume:.25});
    }
   }
  });
  if(elapsed>=120&&P.x>11155&&P.x<11645&&Math.abs(P.y-MOUNTAIN?.headwater?.yAt(11400))<225)window.WildHeadwaterFord?.tick(P,elapsed,dt,{
   ...headwaterFordOptions(),signal:(kind,q)=>{
    const en=window.WildI18n?.locale==="en";
    if(kind==="warn")playEffect("warning",{volume:.17});
    if(kind==="hit"){
     label(q[0],q[1]-45,en?"Driftwood: stamina −12":"流木：スタミナ −12","#ffac84");
     playEffect("stepWater",{volume:.29});
    }
    if(kind==="finish"){
     label(q[0],q[1]-44,en?"Ford cache: food +12 / stamina +27":"浅瀬の備蓄：満腹 +12・スタミナ +27","#a4e8ba");
     playEffect("advance",{volume:.27});
    }
   }
  });
  if(MOUNTAIN&&(window.WildSnowYeti?.near(P)||window.WildSnowYeti?.get(P)))window.WildSnowYeti.tick(P,elapsed,dt,snowYetiOptions());
  if(window.WildFactoryCart?.near(P))window.WildFactoryCart.tick(P,elapsed,dt,factoryCartOptions((P.x-boarStartX)/Math.max(dt,.001)));
  if(window.WildSnowLedge?.near(P))window.WildSnowLedge.tick(P,elapsed,dt,snowLedgeOptions(Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001)));
  if(window.WildSnowShelter?.nearZone(P))window.WildSnowShelter.tick(P,elapsed,dt,snowShelterOptions(Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001)));
  if(P&&P.x>2280&&P.x<3230&&P.y>330&&P.y<1110)window.WildRuinSupply?.tick(P,elapsed,ruinSupplyOptions(Math.hypot(P.x-boarStartX,P.y-boarStartY)/Math.max(dt,.001)));
  const speed=Math.hypot(P.vx,P.vy);
  if(P.type==="giantTreeFrog"||P.type==="pacmanFrog"){
   const grounded=P.jumpTime<=0&&P.pounceTime<=0&&P.fallTime<=0;
   P.frogHopPhase=grounded&&speed>12?(P.frogHopPhase||0)+dt*(3.1+speed/145):0;
   P.frogHopLift=grounded&&speed>12?Math.pow(Math.max(0,Math.sin(P.frogHopPhase*Math.PI)),1.35)*Math.min(26,P.r*.70):0;
  }else P.frogHopLift=0;
  if(P.type==="shoebill"){P.stillTime=speed<12&&!P.pendingStrike&&!P.pounceTime?Math.min(2.5,(P.stillTime||0)+dt):0;}
  P.beakVisual=Math.max(0,(P.beakVisual||0)-dt);
  footstepTimer=Math.max(0,footstepTimer-dt);
  const travelX=P.x-boarStartX,travelY=P.y-boarStartY;
  const contactSpeed=dt>0?Math.hypot(travelX,travelY)/dt:0;
  const landed=wasAirborne&&!P.jumpTime&&!P.pounceTime&&!P.fallTime;
  if(!P.flying&&!P.jumpTime&&!P.pounceTime&&!P.fallTime&&!(P.frogHopLift>2)&&(landed||contactSpeed>40&&footstepTimer<=0)){
   const roof=P.groundZ>2;
   const wet=!roof&&(P.type==="carp"?fishWaterAt(P.x,P.y):waterDepth(P.x,P.y)>.015);
   const road=roof||P.x<CITY_WIDTH&&(roadsX.some(x=>Math.abs(P.x-x)<78)||roadsY.some(y=>Math.abs(P.y-y)<78));
   const surface=wet?"water":road?"hard":"earth";
   footstepTimer=clamp((P.r*.85+34)/Math.max(1,contactSpeed),.18,.46);
   window.WildMovementTrail?.record(P,surface,contactSpeed,elapsed,Math.atan2(travelY,travelX),(x,y)=>MOUNTAIN?.height(x,y)||0,landed);
   playEffect(wet?"stepWater":landed?"land":weather==="SNOW"&&!roof?"stepSnow":road?"stepHard":"step",{volume:landed?.063:sneaking?.022:.046,rate:clamp(1.25-P.r*.009,.72,1.2)});
   if(wet&&P.type!=="carp"&&P.type!=="otter"&&contactSpeed>P.speed*1.1&&!sneaking)P.noiseBurst=Math.max(P.noiseBurst||0,.30);
  }
  P.noiseBurst=Math.max(0,P.noiseBurst-dt*1.6);
  P.noise=clamp(speed/P.speed*(sneaking?traitEffect("albinoWolf",.28):.94)*(P.type==="manul"?.48:1)+P.noiseBurst,0,1.8);
  P.hidden=!P.coastPaddling&&(P.jumpHeight||0)<(P.groundZ||0)+20&&P.revealTimer<=0&&(inCover(P)||(P.type==="manul"&&P.abilityTime>0&&speed<P.speed*.32))&&(sneaking||speed<P.speed*.45)&&P.dashTime<=0&&P.jumpTime<=0&&P.pounceTime<=0&&P.fallTime<=0;hiddenHold=(mission===1?P.hidden&&inVisibleShrubCover(P):P.hidden)?hiddenHold+dt:Math.max(0,hiddenHold-dt*.6);
  if((keys.has("j")||keys.has(" "))&&P.atk<=0)attack();
 
 if((P.strongWound||0)>0){
  const bleed=Math.min(dt,P.strongWound);
  P.hp-=bleed*2.6*(P.inheritedTraits?.giantLizard?.65:1);
  const safeDen=atDen()&&!denThreatNearby();
  P.strongWound=Math.max(0,P.strongWound-dt*(safeDen?2.2:1));
 }
 updateVenom(dt);
 P.eatCD=Math.max(0,(P.eatCD||0)-dt);P.strongSlow=Math.max(0,(P.strongSlow||0)-dt*traitEffect("giantSnake",1));
  // A fatal bleed ends the frame before another region can roll/spawn a boss.
 if(P.hp<=0){P.hp=0;beginDeath();return}
 settleNewRegion();
 updateFieldQuest();
 if(strongRegionCurrent!==strongHabitatKey(P.x,P.y))enterStrongStage();
 maintainBossHunter();
 window.WildDodgeCounter?.track(P,elapsed);
 const chaseRange=weather==="FOG"?195:260;
 for(const m of mobs){
  if(P.hp<=0)break; // A fatal hit ends this frame; no extra attackers or stacked damage.
  if(m.hp<=0){
   if(m.releasedIndividualId&&!m._releasedDeathRecorded){
    m._releasedDeathRecorded=true;
    try{
     const key="wild-reclaim-released-fallen-v1";
     const ids=new Set(JSON.parse(localStorage.getItem(key)||"[]").map(String));
     ids.add(String(m.releasedIndividualId));localStorage.setItem(key,JSON.stringify([...ids]));
    }catch(_){m._releasedDeathRecorded=false;}
   }
   if(m.squadIndividualId&&!m._killRegistered){
    m._killRegistered=true;window.WildSquad?.kill?.(m.squadIndividualId);
    carcasses.push(animalRemains(m));notify((m.squadName||"仲間")+"は死亡し永久離脱");saveAuto();syncSquadHud();
   }
   continue;
  }
  if(window.WildTornado?.captured(m))continue;
  // Advance visual strikes before feeding, interception or far-AI early returns.
  tickSpecialistCombatPose(m,dt);
  if(m.companion){updateCompanion(m,dt);continue;}
  if(m.worldEndBoss||m.type==="worldEnd")continue; // Single custom apex AI, no pack behavior.
  const s=species[m.type];m.huntSprintLeft=Math.max(0,(m.huntSprintLeft||0)-dt);m.huntSprintCooldown=Math.max(0,(m.huntSprintCooldown||0)-dt);if(m.type==="cheetah")m.sprintTime=Math.max(0,(m.sprintTime||0)-dt);m.staggerGuard=Math.max(0,(m.staggerGuard||0)-dt);m.wander-=dt;m.attack=Math.max(0,m.attack-dt);m.swing=Math.max(0,(m.swing||0)-dt);m.flash=Math.max(0,m.flash-dt);m.stun=Math.max(0,m.stun-dt);m.escapeTimer=Math.max(0,m.escapeTimer-dt);m.evadeCooldown=Math.max(0,(m.evadeCooldown||0)-dt);if(s.prey)m.fleeEnergy=clamp(m.fleeEnergy+(m.flee>0?-dt*.32:dt*.2),0,1);
  const d=dist(P,m);
  if(m.releasedIndividualId){
   const mood=m.releasedMood;
   if(mood==="aggressive"&&d<410){m.alert=Math.max(m.alert||0,2.4);m.search=Math.max(m.search||0,2.4);m.reactiveUntil=elapsed+2.4;}
   else if(mood==="timid"&&d<420){m.flee=Math.max(m.flee||0,2.2);m.alert=0;const a=Math.atan2(m.y-P.y,m.x-P.x);const ox=m.x,oy=m.y;move(m,Math.cos(a)*s.speed*1.3*dt,Math.sin(a)*s.speed*1.3*dt);m.vx=(m.x-ox)/Math.max(dt,.001);m.vy=(m.y-oy)/Math.max(dt,.001);m.step+=Math.hypot(m.x-ox,m.y-oy)*.05;continue;}
   else if(mood==="peaceful"&&!(m.provokedUntil>elapsed)){m.alert=0;m.search=0;m.windup=0;m.chargeTime=0;if(d<300){m.vx=0;m.vy=0;continue;}}
   else if(mood==="generous"&&!(m.provokedUntil>elapsed)&&d<440){
    // A generous released animal approaches without entering the ordinary predator attack loop.
    m.alert=0;m.search=0;m.windup=0;m.chargeTime=0;
    if(d>110){const a=Math.atan2(P.y-m.y,P.x-m.x),ox=m.x,oy=m.y;move(m,Math.cos(a)*Math.min(s.speed*.55,125)*dt,Math.sin(a)*Math.min(s.speed*.55,125)*dt);m.vx=(m.x-ox)/Math.max(dt,.001);m.vy=(m.y-oy)/Math.max(dt,.001);m.step+=Math.hypot(m.x-ox,m.y-oy)*.05;}
    else {m.vx=0;m.vy=0;
     if(elapsed>=(m.releasedGiftCooldown||0)){
      const a=Math.atan2(P.y-m.y,P.x-m.x),giftType=["deer","boar","giraffe","zebra"].includes(m.type)?"berries":(Math.random()<.5?"berries":"meat");
      // A gift must be physically reachable, not inside a wall or across a river.
      let delivered=false;
      for(const radius of [36,52,70,92]){for(const offset of [0,.35,-.35,.7,-.7,1.1,-1.1]){
       const x=clamp(m.x+Math.cos(a+offset)*radius,40,WORLD.w-40),y=clamp(m.y+Math.sin(a+offset)*radius,40,WORLD.h-40);
       if(!collides(x,y,16)&&!lineBlocked(m,{x,y})&&!lineBlocked({x,y},P)&&Math.hypot(x-P.x,y-P.y)<155&&waterDepth(x,y)<.1){carcasses.push({x,y,r:9,amount:20,type:giftType,ttl:160,phase:0});notify((m.name||"野生の動物")+"が食べ物を持ってきた",2.5);delivered=true;break;}
      }if(delivered)break;}
      // A blocked gift is retried soon rather than silently consuming a full cooldown.
      m.releasedGiftCooldown=elapsed+(delivered?45+Math.random()*25:3);
     }
    }continue;
   }
  }
  if(m.type==="giantGorilla")updateGorillaRock(m,dt);
  if(eatClaimedKill(m,s,dt,d))continue;
  if((m.type==="dog"||SPECIALIST_HUNTERS.has(m.type))&&updateFoodThief(m,dt,d))continue;
  if(m.type==="macaque"){if(d<WILDLIFE.farAI)updateMacaque(m,dt,d);else{m.macaqueStone=null;m.macaqueTell=0;m.treeHeight=0;m.groundZ=0;m.evadeHeight=0;}continue;}
  if(m.type==="chimpanzee"){if(d<WILDLIFE.farAI)updateChimpanzee(m,dt,d);else{m.chimpStone=null;m.chimpTell=0;m.treeHeight=0;m.groundZ=0;m.evadeHeight=0;}continue;}
  if(d>WILDLIFE.farAI){m.signature=null;m.signatureCooldown=Math.max(m.signatureCooldown||0,1.2);m.vx=0;m.vy=0;m.evadeHeight=0;continue;}
  if(rareEngagementBlocked(m)){
   m.signature=null;m.signatureCooldown=Math.max(m.signatureCooldown||0,.9);
   m.alert=0;m.search=0;m.windup=0;m.chargeTime=0;
   m.attack=Math.max(m.attack,.35);m.vx=0;m.vy=0;
   continue;
  }
  if(m.strongBoss){
   scatterWildlifeAroundBoss(m,dt);
   revealBossPresence(m,d);
   if(m.hp<m.maxHp*.45&&!m.enragedAnnounced&&d<490&&visible(m.x,m.y,95)){
    m.enragedAnnounced=true;
    label(m.x,m.y-m.r-62,"激怒！ 攻撃速度が上がる","#ffa280");
    playEffect("snarl",{volume:.12,rate:.66});
    shake=Math.max(shake,4);
   }
   if(updateBossSignature(m,dt,d))continue;
  }
  if(m.type==="giantEagle"){updateFlyingEagle(m,dt);continue;}
  if(isAquaticStrong(m)){updateAquaticStrong(m,s,dt);continue;}
  const angle=Math.atan2(P.y-m.y,P.x-m.x);
  if(s.prey&&m.provokedUntil>0&&elapsed>=m.provokedUntil){
   m.provokedUntil=0;m.counterFleeUntil=0;
   startlePrey(m,P,"alarm"); // At the end of aggression it returns to normal flight.
  }
  const provoked=(m.releasedIndividualId&&m.releasedMood==="aggressive"&&d<410&&!lineBlocked(m,P))||isProvokedPrey(m,s,d);
  const decoyActive=!s.prey&&!m.strongBoss&&elapsed<(m.decoyUntil||0)&&
   Math.hypot(m.x-(m.decoyX||0),m.y-(m.decoyY||0))>36&&
   d>P.r+m.r+(m.forestEchoUntil===m.decoyUntil?36:70)&&!lineBlocked(m,{x:m.decoyX,y:m.decoyY});
  const spotted=!decoyActive&&((m.releasedIndividualId&&m.releasedMood==="aggressive"&&d<410&&!lineBlocked(m,P))||detectsPlayer(m,s,d)||
   (elapsed<(m.reactiveUntil||0)&&d<Math.max(190,P.r+m.r+125)&&!lineBlocked(m,P))||
   (provoked&&d<330&&!lineBlocked(m,P)));
  if(m.type==="cheetah"){
   m.sprintCooldown=Math.max(0,(m.sprintCooldown||0)-dt);
   if(spotted&&d>95&&d<420&&m.sprintCooldown<=0&&m.alert>0){
    m.sprintTime=1.05;m.sprintCooldown=5.8;
    label(m.x,m.y-m.r-33,"瞬間加速！","#f4d29a");
   }
  }
  signalPack(m,spotted);
  // A pack member can now be alerted by another member on the same frame.
    if(territoryDetersDog(m)){m.flee=Math.max(m.flee,1.25);m.dir=Math.atan2(m.y-P.y,m.x-P.x);m.alert=0;m.search=0;}
   if(decoyActive){m.lastX=m.decoyX;m.lastY=m.decoyY;m.alert=Math.max(m.alert||0,1.2);m.search=0}
   if(spotted){m.decoyUntil=0;m.lastX=P.x;m.lastY=P.y;m.alert=s.prey?1.8:5.5;m.search=0}
   if(updateIndoorRest(m,s,dt,spotted,d))continue;
   let vx=0,vy=0;
   if(!s.prey)tryEnemyEmergencyEvade(m,s,d,spotted);
   if((m.evadeTime||0)>0){advanceEnemyEvade(m,dt);continue;}
   // Defensive goat: visible warning, stationary windup, real range/LOS hit,
   // then escape. It remains edible prey, not a permanently hostile monster.
   if(m.type==="mountainGoat"){
    m.headbuttTell=Math.max(0,(m.headbuttTell||0)-dt);
    if(m.headbuttTell>0&&d<P.r+m.r+120)m.dir=angle;
    if(m.headbuttTell===0&&m.headbuttArmed){
     m.headbuttArmed=false;m.swing=.28;
     if(d<P.r+m.r+36*(m.attackVariation?.reach||1)&&P.inv<=0&&(P.jumpHeight||0)<22&&!lineBlocked(m,P)){
      const damage=Math.max(3,Math.round(s.damage*enemyDamageFactor()*.78*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)*(m.attackVariation?.power||1)));
      P.hp=Math.max(0,P.hp-damage);hurtVoice(P,damage);P.inv=.48;P.lastCombatAt=elapsed;
      interruptRush();shake=Math.max(shake,6);applyOrdinaryStrikeEffect(m,angle);
      label(P.x,P.y-35,"角突き -"+damage,"#ffd0a1");playEffect("damage");
     }else if(d<230)label(m.x,m.y-m.r-24,"角突きを回避！","#b4e6c2");
     m.flee=Math.max(m.flee,2.4);m.dir=angle+Math.PI;
    }
    if(!m.headbuttArmed&&m.headbuttTell===0&&spotted&&d<P.r+m.r+38&&m.attack<=0&&P.inv<=0&&
       (elapsed<(m.counterFleeUntil||0)||(m.flee>0&&d<P.r+m.r+35))){
     m.attackVariation=COMBAT_LEVELS?.nextAttack(m);
     m.headbuttTell=.54*(m.attackVariation?.windup||1);m.headbuttArmed=true;
     m.attack=3.4*(m.attackVariation?.cooldown||1);m.dir=angle;
     label(m.x,m.y-m.r-32,m.attackVariation?.name||"角突きの予兆！","#ffc68c");
    }
   }
   // Small wildlife fights only when trapped or injured: bite, kick, peck or wing slap.
   // Prey normally flees; this move has a visible windup and can miss.
   if(["rat","rabbit","pigeon","crow","frog","snake"].includes(m.type)){
    m.cornerTell=Math.max(0,(Number(m.cornerTell)||0)-dt);
    if(m.cornerArmed&&m.cornerTell===0){
     m.cornerArmed=false;m.swing=.22;
     const biteRange=P.r+m.r+27*(m.attackVariation?.reach||1);
     const aimDelta=Math.atan2(Math.sin(angle-(m.cornerDir||0)),Math.cos(angle-(m.cornerDir||0)));
     if(d<biteRange&&P.inv<=0&&(P.jumpHeight||0)<22&&!lineBlocked(m,P)&&Math.abs(aimDelta)<1.2){
      const base=m.type==="rat"?2:m.type==="rabbit"?4:m.type==="pigeon"?2:m.type==="crow"?4:m.type==="frog"?1:4;
      const damage=Math.max(1,Math.round(base*rainStrength(m.type)*(m.attackVariation?.power||1)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)));
      P.hp=Math.max(0,P.hp-damage);hurtVoice(P,damage);P.inv=.28;P.lastCombatAt=elapsed;
      if(m.type==="crow")P.strongWound=Math.max(P.strongWound||0,.45);
      if(m.type==="rabbit")move(P,Math.cos(angle)*9,Math.sin(angle)*9);
      if(m.type==="pigeon")P.sp=Math.max(0,P.sp-4);
      label(P.x,P.y-29,(m.attackVariation?.name||({rat:"噛みつき",rabbit:"後脚蹴り",pigeon:"翼の威嚇",crow:"くちばし",frog:"跳ね飛び",snake:"噛みつき"}[m.type]))+" -"+damage,"#ffd2a2");
     }
     m.flee=Math.max(m.flee||0,2.2);m.dir=angle+Math.PI;
    }
    if(!m.cornerArmed&&m.cornerTell===0&&spotted&&
       d<P.r+m.r+24&&m.attack<=0&&P.inv<=0&&
       ((m.flee||0)>0||m.hp<m.maxHp*.85)){
     m.attackVariation=COMBAT_LEVELS?.nextAttack(m)||null;
     m.cornerTell=(m.type==="snake"?.43:.51)*(m.attackVariation?.windup||1);
     m.cornerArmed=true;m.attack=(m.type==="snake"?2.1:2.8)*(m.attackVariation?.cooldown||1);
     m.cornerDir=angle;m.dir=angle;
     label(m.x,m.y-m.r-30,m.attackVariation?.name||"追い詰められた動物が反撃！","#ffe1a1");
    }
   }
   // Zebra and serow alternate distinct, telegraphed defensive moves.
   if(m.type==="zebra"||m.type==="serow"||m.type==="deer"){
    m.defenseTell=Math.max(0,(m.defenseTell||0)-dt);
    if(m.defenseArmed&&m.defenseTell===0){
     m.defenseArmed=false;m.swing=.28;
     const reach=(m.type==="zebra"?62:m.type==="deer"?57:54)*Math.min(1.32,m.attackVariation?.reach||1);
     if(d<P.r+m.r+reach&&P.inv<=0&&(P.jumpHeight||0)<22&&!lineBlocked(m,P)){
      const damage=Math.max(4,Math.round(s.damage*enemyDamageFactor()*(m.type==="zebra"?.92:m.type==="deer"?.96:.96)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1)*(m.attackVariation?.power||1)));
      P.hp=Math.max(0,P.hp-damage);hurtVoice(P,damage);P.inv=.46;P.lastCombatAt=elapsed;
      interruptRush();shake=Math.max(shake,5);applyOrdinaryStrikeEffect(m,angle);
      label(P.x,P.y-38,(m.type==="zebra"?"後ろ蹴り":m.type==="deer"?(m.attackVariation?"角の突き上げ":"後脚の蹴り"):"角突き")+" -"+damage,"#ffd2a5");playEffect("damage");
     }else if(d<230)label(m.x,m.y-m.r-25,"反撃を回避！","#b4e6c2");
     m.flee=Math.max(m.flee,1.8);m.dir=angle+Math.PI;
    }
    if(!m.defenseArmed&&m.defenseTell===0&&spotted&&d<P.r+m.r+65&&m.attack<=0&&P.inv<=0&&
       (elapsed<(m.counterFleeUntil||0)||(m.flee>0&&d<P.r+m.r+40))){
     m.attackVariation=COMBAT_LEVELS?.nextAttack(m);
     m.defenseTell=(m.type==="zebra"?.58:m.type==="deer"?.68:.62)*(m.attackVariation?.windup||1);
     m.defenseArmed=true;m.attack=(m.type==="zebra"?2.55:m.type==="deer"?3:3.20)*(m.attackVariation?.cooldown||1);
     m.dir=angle;label(m.x,m.y-m.r-32,m.attackVariation?.name||(m.type==="zebra"?"後ろ蹴りの予兆！":m.type==="deer"?"鹿の後ろ蹴り！":"カモシカの角突き！"),"#ffc68c");
    }
   }
   updateWoundedPreyDefense(m,s,dt,d,spotted,angle);
   if(s.prey&&!provoked&&spotted&&(d<135||P.noise>.65&&d<185||m.hp<m.maxHp)){
     m.flee=Math.max(m.flee,1.7);
     if(m.escapeTimer<=0||!clearStep(m,m.dir,65)){
       m.evasionSide=-(m.evasionSide||1);
       m.dir=chooseEscape(m,angle+Math.PI);m.escapeTimer=m.type==="rat"?.23:m.type==="pigeon"?.32:.64;
     }
    }
   if(provoked){
    // Counterattack for a few seconds, not endless pursuit. Stay on navigable
    // terrain; close enough for each species' existing bite/kick/headbutt AI.
    const preparing=m.cornerArmed||m.defenseArmed||m.headbuttArmed||m.counterFleeArmed;
    const recovering=m.stun>0||(m.swing||0)>0;
    const pause=elapsed<(m.provokedPauseUntil||0);
    if(preparing||recovering){vx=0;vy=0;}
    else if(pause){
     m.dir=chooseEscape(m,angle+Math.PI,P);
     vx=Math.cos(m.dir)*s.speed*.72;vy=Math.sin(m.dir)*s.speed*.72;
    }else if(d>P.r+m.r+12){
     m.dir=steerPursuit(m,P.x,P.y);
     const pace=m.type==="deer"||m.type==="zebra"||m.type==="serow"?.83:
       m.type==="mountainGoat"?.80:m.type==="carp"?.76:.88;
     vx=Math.cos(m.dir)*s.speed*pace;vy=Math.sin(m.dir)*s.speed*pace;
    }else{
     m.dir=angle;vx=0;vy=0;
    }
    m.flee=Math.max(0,(m.flee||0)-dt);
   }else if(m.flee>0){
    if((s.prey||m.type==="boar")&&!spotted&&(m.escapeTimer<=0||!clearStep(m,m.dir,56))){
      m.evasionSide=-(m.evasionSide||1);
      const hunter=nearbyAwareWildPredator(m,175);
      const threat=hunter||(Number.isFinite(m.fleeThreatX)&&Number.isFinite(m.fleeThreatY)?{x:m.fleeThreatX,y:m.fleeThreatY}:P);
      if(hunter){m.fleeThreatX=hunter.x;m.fleeThreatY=hunter.y;}
      m.dir=chooseEscape(m,Math.atan2(m.y-threat.y,m.x-threat.x),threat);
      m.escapeTimer=m.type==="rat"?.23:m.type==="pigeon"?.32:.64;
    }
    m.flee=Math.max(0,m.flee-dt);const burst=s.prey?(m.type==="serow"?1.08+1.07*m.fleeEnergy:m.type==="mountainGoat"?.82+.82*m.fleeEnergy:m.type==="rabbit"?.83+1.02*m.fleeEnergy:m.type==="pigeon"?.85+.87*m.fleeEnergy:.84+.57*m.fleeEnergy):1.3;vx=Math.cos(m.dir)*s.speed*burst;vy=Math.sin(m.dir)*s.speed*burst;
   }else if(s.prey&&spotted){
    m.dir=angle;m.wander=Math.max(m.wander,.3);vx=0;vy=0;
   }else if(!s.prey&&m.alert>0){
    m.alert=Math.max(0,m.alert-dt);
    const aim=Math.atan2(m.lastY-m.y,m.lastX-m.x);
    if(!spotted&&Math.hypot(m.lastX-m.x,m.lastY-m.y)<30){m.search=Math.max(m.search,1.15);m.alert=Math.min(m.alert,1.15)}
    if(m.search>0&&!spotted){
     m.search=Math.max(0,m.search-dt);
     if(m.wander<0){m.dir=aim+rnd(-1.6,1.6);m.wander=rnd(.3,.8)}
     vx=Math.cos(m.dir)*s.speed*.32;vy=Math.sin(m.dir)*s.speed*.32;
     }else{
      let targetX=m.lastX,targetY=m.lastY;
      // Hostile pack members take opposite reachable flanks; leader presses head-on.
      const packGoal=spotted?window.WildPackTactics?.flankGoal?.(m,P,mobs,(x,y,r)=>!collides(x,y,r+5)&&routeClear(m,{x,y},r)):null;
      if(packGoal){targetX=packGoal.x;targetY=packGoal.y;}
      else if((m.type==="dog"||m.type==="oneEyedWolf"||m.type==="albinoWolf")&&spotted&&d>120&&d<375){
       const heading=Math.hypot(P.vx,P.vy)>50?Math.atan2(P.vy,P.vx):P.dir,side=m.flankSide||1;
       const flankBack=m.type==="oneEyedWolf"?76:m.type==="albinoWolf"?95:48,flankSide=m.type==="oneEyedWolf"?125:m.type==="albinoWolf"?150:82;
       const fx=P.x-Math.cos(heading)*flankBack-Math.sin(heading)*side*flankSide;
       const fy=P.y-Math.sin(heading)*flankBack+Math.cos(heading)*side*flankSide;
       if(!collides(fx,fy,m.r+5)){targetX=fx;targetY=fy}
      }
      m.dir=steerPursuit(m,targetX,targetY);const chaseBoost=m.strongBoss?(m.hp<m.maxHp*.45?1.40:1.24):m.type==="giantHyena"?1.13:m.type==="giantLizard"&&d<215?1.17:m.type==="albinoWolf"?1.09:1;const cheetahBoost=m.type==="cheetah"&&m.sprintTime>0?1.58:1;
      vx=Math.cos(m.dir)*s.speed*chaseBoost*(m.speedScale||1)*cheetahBoost;
      vy=Math.sin(m.dir)*s.speed*chaseBoost*(m.speedScale||1)*cheetahBoost;
      if((m.type==="dog"||m.type==="alpha"||m.type==="oneEyedWolf"||m.type==="albinoWolf")&&spotted&&d>75&&d<235&&m.attack>.22){
       const around=m.dir+(m.flankSide||1)*1.08;
       if(clearStep(m,around,40)){m.dir=around;vx=Math.cos(around)*s.speed*.88;vy=Math.sin(around)*s.speed*.88;}
      }
     }
   }else{
    m.alert=Math.max(0,m.alert-dt);
    if(m.wander<0){m.dir+=rnd(-2.5,2.5);m.wander=rnd(.5,2.5)}
    vx=Math.cos(m.dir)*s.speed*.23;vy=Math.sin(m.dir)*s.speed*.23;
    if(m.packId&&m.packOrder>0&&!s.prey){
     const leader=mobs.find(q=>q.hp>0&&q.packId===m.packId&&q.packOrder===0);
     if(leader&&dist(m,leader)>85&&dist(m,leader)<440){
      const offset=(m.packOrder===1?1:-1)*58;
      const heading=leader.dir||0;
      const targetX=leader.x-Math.sin(heading)*offset,targetY=leader.y+Math.cos(heading)*offset;
      m.dir=steerPursuit(m,targetX,targetY);
      vx=Math.cos(m.dir)*s.speed*.68;vy=Math.sin(m.dir)*s.speed*.68;
     }
    }
   }
   m.wildAttack=Math.max(0,(m.wildAttack||0)-dt);
   m.feedAfterKill=Math.max(0,(m.feedAfterKill||0)-dt);
   if((s.prey||m.type==="boar")&&!provoked&&!spotted){
    const hunter=nearbyAwareWildPredator(m,140);
    if(hunter){
     m.fleeThreatX=hunter.x;m.fleeThreatY=hunter.y;
     m.dir=chooseEscape(m,Math.atan2(m.y-hunter.y,m.x-hunter.x),hunter);
     m.flee=Math.max(m.flee,1);
     vx=Math.cos(m.dir)*s.speed*1.15;vy=Math.sin(m.dir)*s.speed*1.15;
    }
   }
   if(m.type==="frog")m.wetLandingRipple=Math.max(0,(m.wetLandingRipple||0)-dt);
   if(m.type==="frog"&&!provoked&&(weather==="RAIN"||weather==="THUNDER")&&m.flee>0){
    const hunter=nearbyAwareWildPredator(m,150);
    m.wetLeapCooldown=Math.max(0,(m.wetLeapCooldown||0)-dt);
    const airborneBefore=(m.wetLeapTime||0)>0;
    m.wetLeapTime=Math.max(0,(m.wetLeapTime||0)-dt);
    if(airborneBefore&&m.wetLeapTime===0){
     // A wet landing creates a short, real escape window. Predators must
     // reacquire the frog rather than hitting its pre-leap coordinates.
     const depth=waterDepth(m.x,m.y);
     m.wetLandingRipple=depth>.035?.65:.28;
     m.wetLandingWater=depth>.035;
     if(depth>.035){
      for(const q of mobs)if(q!==m&&q.hp>0&&isWildPredator(q)&&dist(q,m)<180&&!lineBlocked(q,m)){
       if(!["otter","crocodile","giantCrocodile","giantHippo","giantAnaconda"].includes(q.type)){
        q.wildTarget=null;q.wildTargetId=null;q.search=Math.max(0,(q.search||0)-1.2);
        q.alert=Math.min(q.alert||0,.45);
        q.wander=Math.max(q.wander||0,.65);
       }
      }
      if(dist(P,m)<450)label(m.x,m.y-m.r-30,"水面に着地・追跡を振り切る","#a6ebef");
     }
    }
    if(hunter&&m.wetLeapCooldown<=0){
     m.wetLeapCooldown=4.1;m.wetLeapTime=.38;m.wetLeapDuration=.38;
     m.dir=chooseEscape(m,Math.atan2(m.y-hunter.y,m.x-hunter.x),hunter);
     m.swing=Math.max(m.swing||0,.35);
     if(dist(P,m)<480)label(m.x,m.y-m.r-26,"雨の跳躍！","#b7f2d3");
    }
    if(m.wetLeapTime>0){vx=Math.cos(m.dir)*s.speed*2.15;vy=Math.sin(m.dir)*s.speed*2.15;m.flee=Math.max(m.flee,.42);}
    // Real escape impulse drives the rendered jump in both engines.
    const phase=1-m.wetLeapTime/Math.max(.001,m.wetLeapDuration||.38);
    m.wetLeapLift=m.wetLeapTime>0?Math.sin(Math.PI*Math.max(0,Math.min(1,phase)))*Math.min(27,m.r*.95):0;
   }
   if(s.prey&&!provoked&&tryPreyFeint(m,s,d,spotted,dt))continue;
   defendBuffaloHerd(m);
   const wildHunt=huntWildPrey(m,s,spotted,d);
   if(wildHunt){vx=wildHunt.vx;vy=wildHunt.vy;}
   const scavenging=!wildHunt&&!s.prey&&m.type!=="boar"&&m.type!=="giantBoar"&&m.type!=="giantMoose"&&m.type!=="giantBuffalo"&&m.type!=="rhino"&&m.type!=="giantGorilla"&&m.type!=="giantElephant"?scavengeWildFood(m,s,dt,spotted,d):null;
   const foraging=!provoked&&WILD_FORAGERS.has(m.type)?forageWildBerries(m,s,dt,spotted,d):null;
   const drinking=!provoked&&!wildHunt&&!scavenging&&!foraging?drinkWildWater(m,s,dt,spotted,d):null;
   if(scavenging||foraging||drinking){
    const feeding=scavenging||foraging||drinking;
    vx=feeding.vx;vy=feeding.vy;
    m.wander=Math.max(m.wander,.25);
   }
   // Day-active prey travels to nearby real cover before sleeping at night.
   if(!provoked&&!scavenging&&!foraging&&!drinking&&!spotted&&m.alert<=0&&m.flee<=0&&
      m.stun<=0&&m.windup<=0&&m.chargeTime<=0){
    const nightCover=followNightCover(m,s,dt);
    if(nightCover){vx=nightCover.vx;vy=nightCover.vy;m.wander=Math.max(m.wander,.25);}
   }
   if(weather==="RAIN"||weather==="THUNDER"){
    const calm=!spotted&&m.alert<=0&&m.flee<=0&&m.windup<=0&&m.stun<=0&&m.chargeTime<=0;
    const hunting=!!wildHunt||!!scavenging||!!foraging||(!s.prey&&mobs.some(q=>q!==m&&q.hp>0&&species[q.type].prey&&dist(m,q)<170));
    m.sheltered=insideShelter(m);
    if(calm&&!hunting&&!WETLAND_REFUGE_TYPES.has(m.type)){
     const retreat=followRainShelter(m,s,dt);
     if(retreat){vx=retreat.vx;vy=retreat.vy;}
    }
   }else{
    m.sheltered=false;m.shelterX=null;m.shelterY=null;m.shelterRefresh=0;
    m.shelterDoorX=null;m.shelterDoorY=null;m.shelterPhase=0;
   }
   // Aquatic prey escapes towards real water; aquatic predators patrol the
   // shoreline in wet weather instead of hiding indoors. Active hunting and
   // combat windups always take precedence over seeking refuge.
   if(!wildHunt&&!provoked&&!spotted&&m.alert<=0&&m.windup<=0&&m.stun<=0&&m.chargeTime<=0&&(m.wetLeapTime||0)<=0&&
      (weather==="RAIN"||weather==="THUNDER")){
    const refuge=wetlandRefuge(m,dt);
    if(refuge){vx=refuge.vx;vy=refuge.vy;m.sheltered=false;
     if(refuge.inWater)m.wander=Math.max(m.wander,.6);
    }
   }else if(s.prey&&m.flee>0&&(m.wetLeapTime||0)<=0&&WETLAND_REFUGE_TYPES.has(m.type)){
    const threat=Number.isFinite(m.fleeThreatX)&&Number.isFinite(m.fleeThreatY)?
     {x:m.fleeThreatX,y:m.fleeThreatY}:P;
    const refuge=wetlandRefuge(m,dt,threat);
    if(refuge&&!refuge.inWater){vx=refuge.vx*1.4;vy=refuge.vy*1.4;}
   }
   // P2 specialist terrain decisions: real NPC movement, not a decorative pose.
   // Existing combat, hunting, refuge and saved ownership take precedence.
   if(["manul","tibetanFox","shoebill","penguin"].includes(m.type)&&
      !wildHunt&&!scavenging&&!foraging&&!drinking&&!provoked&&
      !spotted&&m.alert<=0&&m.flee<=0&&m.stun<=0&&m.windup<=0&&
      m.chargeTime<=0&&(m.wetLeapTime||0)<=0){
    const targetDepth=m.type==="shoebill"?.12:m.type==="penguin"?.30:0;
    const here=waterDepth(m.x,m.y);
    const targetTerrain=m.type==="manul"?(mountainHabitat(m.x,m.y)?1:0):
      m.type==="tibetanFox"?(mountainHabitat(m.x,m.y)?1:0):0;
    m.specialistTerrainClock=(m.specialistTerrainClock||0)-dt;
    if(m.specialistTerrainClock<=0){
     m.specialistTerrainClock=1.3+Math.random()*.8;
     let best=null,bestScore=-Infinity;
     for(let k=0;k<12;k++){
      const a=k*Math.PI/6,step=Math.max(35,m.r*2.8);
      const x=m.x+Math.cos(a)*step,y=m.y+Math.sin(a)*step;
      if(x<40||y<40||x>WORLD.w-40||y>WORLD.h-40||
         collides(x,y,m.r,null,true)||!routeClear(m,{x,y},m.r))continue;
      const depth=waterDepth(x,y);
      if((m.type==="shoebill"&&depth>.24)||
         (m.type==="penguin"&&depth>.65)||
         (m.type==="manul"||m.type==="tibetanFox")&&depth>.0001)continue;
      let score=-Math.abs(depth-targetDepth)*5;
      if(m.type==="manul")score+=mountainHabitat(x,y)?1.4:targetTerrain*.3;
      if(m.type==="tibetanFox")score+=mountainHabitat(x,y)?.8:.2;
      if(m.type==="penguin")score+=depth>.035?1.3:0;
      if(m.type==="shoebill")score+=depth>.025&&depth<.24?1.6:0;
      score+=Math.random()*.35;
      if(score>bestScore){bestScore=score;best={x,y};}
     }
     m.specialistTerrainGoal=best;
    }
    const goal=m.specialistTerrainGoal;
    if(goal&&Math.hypot(goal.x-m.x,goal.y-m.y)>m.r*.65){
     m.dir=steerPursuit(m,goal.x,goal.y);
     vx=Math.cos(m.dir)*s.speed*.42;
     vy=Math.sin(m.dir)*s.speed*.42;
     m.wander=Math.max(m.wander,.25);
    }
   }
   // P2 four-species tactical movement: use the same collision/LOS and strike loop as other wildlife.
   // This does not modify ownership or saved squad records.
   if(["manul","tibetanFox","shoebill","penguin"].includes(m.type)&&m.hp>0&&
      !scavenging&&!foraging&&!drinking&&!wildHunt&&!provoked&&m.stun<=0&&
      m.windup<=0&&m.chargeTime<=0&&m.flee<=0){
    const prey=mobs.filter(q=>q!==m&&q.hp>0&&species[q.type]?.prey&&
      Math.hypot(q.x-m.x,q.y-m.y)<(m.type==="shoebill"?260:340)&&
      !lineBlocked(m,q)&&
      (m.type==="shoebill"?waterDepth(q.x,q.y)<=.24:
       m.type==="penguin"?waterDepth(q.x,q.y)<=.65:true))
      .sort((a,b)=>Math.hypot(a.x-m.x,a.y-m.y)-Math.hypot(b.x-m.x,b.y-m.y))[0];
    if(prey&&!spotted&&m.alert<=0){
     // Species-specific ambush/flank routes; keep all displacement in move() below.
     const dx=prey.x-m.x,dy=prey.y-m.y,distPrey=Math.hypot(dx,dy)||1;
     const nx=dx/distPrey,ny=dy/distPrey;
     const side=m.type==="tibetanFox"?1:m.type==="manul"?-.65:0;
     const flank=m.type==="shoebill"?0:m.type==="penguin"?.25:side;
     const approach={x:prey.x-nx*(m.r+prey.r+17)-ny*flank*35,
                     y:prey.y-ny*(m.r+prey.r+17)+nx*flank*35};
     const depth=waterDepth(approach.x,approach.y);
     const waterOK=m.type==="shoebill"?depth<=.24:
       m.type==="penguin"?depth<=.65:depth<=.0001;
     if(waterOK&&routeClear(m,approach,m.r)&&
        !collides(approach.x,approach.y,m.r,null,true)){
      m.dir=steerPursuit(m,approach.x,approach.y);
      const pace=m.type==="shoebill"?.30:m.type==="manul"?.43:.62;
      vx=Math.cos(m.dir)*s.speed*pace;
      vy=Math.sin(m.dir)*s.speed*pace;
      m.wander=Math.max(m.wander,.35);
     }
    }
   }
   // P2 specialist predator loop: wildlife must actually catch, hit and
   // finish wild prey, not merely follow a decorative pursuit waypoint.
   // Reuse the host's move/collision, LOS and water rules; never attack
   // companions, owned animals, released individuals or strong bosses.
   if(["manul","tibetanFox","shoebill","penguin"].includes(m.type)&&m.hp>0&&
      !s.prey&&!provoked&&!spotted&&!wildHunt&&!scavenging&&!foraging&&!drinking&&
      m.stun<=0&&m.flee<=0&&m.windup<=0&&m.chargeTime<=0){
    m.specialistHuntCooldown=Math.max(0,(Number(m.specialistHuntCooldown)||0)-dt);
    let prey=null,nearest=Infinity;
    for(const candidate of mobs){
     if(candidate===m||candidate.hp<=0||!species[candidate.type]?.prey||
        candidate.companion||candidate.ownedId||candidate.squadIndividualId||
        candidate.releasedIndividualId||candidate.strongBoss||candidate._ufoAbducted)continue;
     const d=Math.hypot(candidate.x-m.x,candidate.y-m.y);
     if(d>310||d>=nearest||lineBlocked(m,candidate))continue;
     const depth=waterDepth(candidate.x,candidate.y);
     if(m.type==="shoebill"&&depth>.24||m.type==="penguin"&&depth>.65||
        (m.type==="manul"||m.type==="tibetanFox")&&depth>.0001)continue;
     prey=candidate;nearest=d;
    }
    if(prey){
     const reach=m.r+prey.r+(m.type==="shoebill"?19:9);
     if(nearest<=reach&&m.specialistHuntCooldown<=0){
      const strikeAngle=Math.atan2(prey.y-m.y,prey.x-m.x);
      m.dir=strikeAngle;m.strikeDir=strikeAngle;
      m.swing=.30;m.attackAction=.38;
      if(m.type==="penguin")m.flipperStrike=.42;
      if(m.type==="shoebill"){m.beakVisual=.34;m.shoebillSwingTime=.36;}
      const hit=Math.max(1,Math.round(s.damage*(m.type==="shoebill"?1.15:1)));
      prey.hp=Math.max(0,prey.hp-hit);hurtVoice(prey,hit);
      prey.flee=Math.max(Number(prey.flee)||0,2.8);
      prey.alert=Math.max(Number(prey.alert)||0,2.8);
      prey.lastX=m.x;prey.lastY=m.y;
      prey.fleeThreatX=m.x;prey.fleeThreatY=m.y;
      m.specialistHuntCooldown=m.type==="shoebill"?1.15:m.type==="penguin"?.78:.92;
      if(prey.hp===0){
       // The alternate ambush branch must create the same edible corpse
       // as huntWildPrey; dead mobs are removed at the end of this frame.
       if(!prey._killRegistered){
        prey._killRegistered=true;prey.killedByWildlife=true;
        claimPredatorKill(m,prey);
        const zone=regionAt(prey.x,prey.y);
        if(species[prey.type]?.prey&&ecology[zone])
         ecology[zone].prey=Math.max(4,ecology[zone].prey-1);
        if(P&&dist(P,m)<520)
         label(prey.x,prey.y-prey.r-20,"野生の狩り：肉を回収できる","#eac6a1");
       }
       m.specialistHuntCooldown+=.7;
      }
     }
    }
   }
   if(!s.prey&&m.windup>0){
    vx=0;vy=0;m.windup=Math.max(0,m.windup-dt);
    if(m.windup===0){
     m.swing=.22; // Physical strike pose even if the attack misses.
     if((m.type==="boar"||m.type==="alpha"||m.type==="strayCat"||m.type==="wildFox"||m.type==="giantBoar"||m.type==="blackPanther"||m.type==="oneEyedWolf"||m.type==="whiteTiger"||m.type==="giantMoose"||m.type==="giantBuffalo"||m.type==="rhino"||m.type==="albinoWolf")&&m.stun<=0){
      m.chargeTime=m.type==="alpha"?.24:m.type==="strayCat"?.20:m.type==="wildFox"?.24:m.type==="blackPanther"?.31:m.type==="oneEyedWolf"?.28:m.type==="whiteTiger"?.39:m.type==="giantBoar"?.45:m.type==="giantMoose"?.46:m.type==="giantBuffalo"?.53:m.type==="rhino"?.57:m.type==="albinoWolf"?.33:.36;m.chargeDir=m.strikeDir;m.chargeHit=false;
      label(m.x,m.y-m.r-24,(m.type==="alpha"||m.type==="strayCat"||m.type==="wildFox"||m.type==="blackPanther"||m.type==="whiteTiger"||m.type==="oneEyedWolf")?"飛びかかり！":"突進！","#ffbf81");
     }else{
      const reach=ordinaryMeleeReach(m),dStrike=dist(P,m),overlap=hitboxesOverlap(P,m,dStrike),aim=dStrike>.001?Math.atan2(P.y-m.y,P.x-m.x):(m.strikeDir||m.dir||0);
      const delta=Math.atan2(Math.sin(aim-m.strikeDir),Math.cos(aim-m.strikeDir));
      if(m.type==="giantGorilla"&&m.stun<=0&&dist(P,m)>P.r+m.r+37){
       const dir=m.strikeDir,rx=m.x+Math.cos(dir)*m.r*.9,ry=m.y+Math.sin(dir)*m.r*.9;
       m.rock={x:rx,y:ry,vx:Math.cos(dir)*540,vy:Math.sin(dir)*540,ttl:.52};label(m.x,m.y-m.r-35,"投石！","#f1d5b6");
      }else if(m.type==="oldBear"&&m.stun<=0&&dStrike<reach+20&&Math.abs(delta)<1.1&&window.WildDodgeCounter?.nearMiss?.(P,m,elapsed,lineBlocked)){
       m.stun=Math.max(m.stun,.38);
      }else if(m.stun<=0&&P.inv<=0&&(P.jumpHeight||0)<22&&dStrike<reach&&(overlap||Math.abs(delta)<(m.attackVariation?.arc||.92))&&(overlap||!lineBlocked(m,P))){
       const damage=(P.lastCombatAt=elapsed,strongDamageTaken(Math.round(s.damage*rainStrength(m.type)*(m.strongBoss?bossStrikePower(m):(m.damageScale||enemyDamageFactor()))*(STRONG_ATTACK_PROFILES[m.type]?.damage||1)*(m.attackVariation?.power||1)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1))));
       {applyWildHit(m,damage);interruptRush();P.inv=.42;shake=9;flash=.23;
       label(P.x,P.y-35,"-"+damage,"#ff9890");
       blood(P.x,P.y,"#eb6356",12,125);playEffect("damage");applyStrongStrikeEffect(m,aim,false);applyOrdinaryStrikeEffect(m,aim);
       if(m.type==="venomSnake")inflictVenom(m);
       if(m.type==="giraffe"&&m.attackVariation?.neckStrike){
        // The ossicone/neck hit has longer reach and a different knockback from hoof kicks.
        move(P,Math.cos(aim)*32,Math.sin(aim)*32);
        P.sp=clamp(P.sp-18,0,100);
        label(P.x,P.y-47,"首と頭の一撃！","#ffd9a5");
       }else if(m.type==="elephant"||m.type==="hippo"){
        const shove=m.type==="elephant"?48:33;
        move(P,Math.cos(aim)*shove,Math.sin(aim)*shove);
        P.sp=clamp(P.sp-(m.type==="elephant"?12:8),0,100);
        label(P.x,P.y-45,m.type==="elephant"?"鼻で吹き飛ばされた！":"カバの体当たり！","#ffd9ad");
       }else if(m.type==="giraffe"){
        P.sp=clamp(P.sp-8,0,100);
       }
       if(m.type==="giantLion"){if(m.lionCombo){m.lionCombo=0;}else{m.lionCombo=1;m.windup=.48;m.windupTotal=.48;m.strikeDir=aim;label(m.x,m.y-m.r-24,"連撃！","#ffc589");}}}
      }else if(dStrike<reach+50){
       if(m.salvageCacheId)m.salvageOpeningUntil=elapsed+1.6;
       const evaded=m.stun<=0&&window.WildDodgeCounter?.miss(P,m,elapsed,lineBlocked);
       m.stun=Math.max(m.stun,.24);
       if(evaded)playEffect("evade",{volume:.09,rate:1.3});else label(m.x,m.y-m.r-16,"空振りの隙！","#a6f5d8");}
     }
    }
   }
   // A missed, blocked or interrupted lion follow-up ends the combo; no stale save state.
   if(m.type==="giantLion"&&m.lionCombo&&m.windup<=0)m.lionCombo=0;
   const charging=!s.prey&&m.chargeTime>0&&m.stun<=0;
   const chargeSpeed=m.type==="alpha"?2.3:m.type==="strayCat"?2.15:m.type==="wildFox"?2.27:m.type==="blackPanther"?2.85:m.type==="oneEyedWolf"?2.65:m.type==="whiteTiger"?3.05:m.type==="giantBoar"?3.25:m.type==="giantMoose"?2.85:m.type==="giantBuffalo"?3.15:m.type==="albinoWolf"?2.85:3.65;
   if(charging){
    m.chargeTime=Math.max(0,m.chargeTime-dt);
    m.dir=m.chargeDir;vx=Math.cos(m.chargeDir)*s.speed*chargeSpeed;vy=Math.sin(m.chargeDir)*s.speed*chargeSpeed;
   }
   if(m.stun>0){vx=0;vy=0;m.chargeTime=0}
   if((m.type==="mountainGoat"&&m.headbuttTell>0)||((m.type==="zebra"||m.type==="serow"||m.type==="deer")&&m.defenseTell>0)||m.cornerTell>0){vx=0;vy=0;}
   // Wild frogs and otters gain the same wetland advantage, without reviving dead NPCs.
   if(m.hp>0){
    const wet=wetlandRecovery(m.type,m.x,m.y);
    if(wet)m.hp=Math.min(m.maxHp||m.hp,m.hp+dt*.42*wet);
   }
   const wetSpeed=rainStrength(m.type);vx*=wetSpeed;vy*=wetSpeed;
   const ox=m.x,oy=m.y;move(m,vx*dt,vy*dt);m.vx=(m.x-ox)/Math.max(.001,dt);m.vy=(m.y-oy)/Math.max(.001,dt);m.step+=Math.hypot(m.x-ox,m.y-oy)*.05;
   if(charging){
    const ddx=m.x-ox,ddy=m.y-oy,denom=ddx*ddx+ddy*ddy;
    const t=denom>0?clamp(((P.x-ox)*ddx+(P.y-oy)*ddy)/denom,0,1):0;
    if(!m.chargeHit&&(m.type==="boar"||m.type==="giantBoar")&&
     Math.hypot(P.x-ox-t*ddx,P.y-oy-t*ddy)<P.r+m.r+14&&window.WildDodgeCounter?.nearMiss?.(P,m,elapsed,lineBlocked)){
     m.chargeTime=0;m.stun=Math.max(m.stun,.45);
    }else if(!m.chargeHit&&(P.jumpHeight||0)<22&&denom>1&&Math.hypot(P.x-ox-t*ddx,P.y-oy-t*ddy)<Math.max(12,P.r*.72+m.r*.68)&&((P.x-ox)*Math.cos(m.chargeDir)+(P.y-oy)*Math.sin(m.chargeDir))>=-Math.min(P.r,m.r)*.35&&!lineBlocked(m,P)){
     m.chargeHit=true;m.chargeTime=0;
     if(P.inv<=0){
      const damage=(P.lastCombatAt=elapsed,strongDamageTaken(Math.round(s.damage*rainStrength(m.type)*(m.strongBoss?bossStrikePower(m):(m.damageScale||enemyDamageFactor()))*(STRONG_ATTACK_PROFILES[m.type]?.damage||1)*(m.attackVariation?.power||1)*(COMBAT_LEVELS?.incoming(m.type,P.level)||1))));
      if(damage===0){P.inv=.12;shake=3;flash=0;}
       else{applyWildHit(m,damage,true);interruptRush();P.inv=.52;shake=11;flash=.27;
      label(P.x,P.y-35,"突進 -"+damage,"#ff9890");
      blood(P.x,P.y,"#eb6356",15,150);playEffect("damage");applyStrongStrikeEffect(m,m.chargeDir,true);applyOrdinaryStrikeEffect(m,m.chargeDir);}
     }else label(P.x,P.y-35,"無傷","#a6f5d8");
    }
    const forward=ddx*Math.cos(m.chargeDir)+ddy*Math.sin(m.chargeDir);
    if(forward<s.speed*chargeSpeed*dt*.4){
     m.chargeTime=0;m.stun=Math.max(m.stun,.7);
     label(m.x,m.y-m.r-20,"激突！","#bdf6cc");
    }else if(m.chargeTime<=0){
     m.stun=Math.max(m.stun,.55);
     if(!m.chargeHit&&window.WildDodgeCounter?.miss(P,m,elapsed,lineBlocked))playEffect("evade",{volume:.09,rate:1.3});
     else label(m.x,m.y-m.r-20,"隙！","#bdf6cc");
    }
   }
   if(charging&&!m.chargeHit&&m.chargeTime<=0&&m.salvageCacheId)m.salvageOpeningUntil=elapsed+1.6;
   if(ox===m.x&&oy===m.y&&!charging){m.dir+=1.7;m.wander=0;if(!s.prey)m.avoidSide=-(m.avoidSide||1)}
   if(!s.prey&&m.windup<=0&&m.chargeTime<=0&&m.stun<=0&&d<P.r+m.r+(STRONG_ATTACK_PROFILES[m.type]?.reach??(m.type==="boar"?115:m.type==="alpha"?112:29))&&(spotted||m.alert>0)&&m.attack<=0&&!lineBlocked(m,P)){
    const variant=!m.strongBoss?COMBAT_LEVELS?.nextAttack(m):null;
    m.attackVariation=variant;
    m.windupTotal=(STRONG_ATTACK_PROFILES[m.type]?.windup??(m.type==="boar"?.68:m.type==="alpha"?.60:.45))*(variant?.windup||1);
    m.windup=m.windupTotal;P.lastCombatAt=elapsed;m.strikeDir=angle;
    m.attack=(STRONG_ATTACK_PROFILES[m.type]?.cooldown??(m.type==="boar"?1.32:m.type==="alpha"?1.42:.98))*(variant?.cooldown||1);
    m.dir=angle;
    if(!window.WildDodgeCounter?.begin(P,m,elapsed,ordinaryMeleeReach(m)))label(m.x,m.y-m.r-24,variant?.name||(STRONG_ATTACK_PROFILES[m.type]?.tell??(m.type==="boar"?"突進予兆！":m.type==="alpha"?"跳躍予兆！":"危険！")),"#ffb76d");
    playEffect("warning",{volume:.16});
    animalVoice(m,"attack",.82);
   }
 }
 window.WildMarine?.tick(dt,{P,elapsed,
  onScavenge:piece=>{
   if(carcasses.some(c=>c.sharkScrap===piece.source&&c.amount>0))return false;
   carcasses.push({x:piece.x,y:piece.y,r:12,type:"meat",seaCatch:"fish",sharkScrap:piece.source,
    amount:7,ttl:piece.ttl,phase:piece.angle});
   const en=window.WildI18n?.locale==="en";
   label(piece.x,piece.y-36,en?"Fish scrap · Catch it here or follow the gold wake shoreward":"サメが食べ残した小魚。すぐ拾うか、金色の潮筋を追って岸へ","#e1ffc4");
   playEffect("stepWater",{volume:.22});return true;
  },
  onOpen:a=>{
   const en=window.WildI18n?.locale==="en";
   const worm=a.kind==="worm";
   label(a.tx??a.x,(a.ty??a.y)-(worm?100:46),worm?(en?"Sandworm exposed! Counter now.":"サンドウォームの殻が割れた！ 今だ！"):(en?"Octopus exposed!":"岩礁ダコがむき出しに！"),worm?"#ffda9a":"#bdeee1");playEffect(worm?"impact":"evade",{volume:worm?.24:.19});
  },
  onKelp:(hidden)=>{
   if(!hidden)return;
   const en=window.WildI18n?.locale==="en";label(P.x,P.y-48,en?"Kelp hides your wake. Sharks close by can still see you.":"海藻に隠れた。近くのサメには注意。","#a7e7c4");playEffect("evade",{volume:.13});
  },
  onWarn:a=>{
   if(Math.hypot(P.x-(a.tx??a.x),P.y-(a.ty??a.y))<145)window.WildSeaRefuge?.hit(P,elapsed);
   const en=window.WildI18n?.locale==="en";
   const names=en?{shark:"Shark charging!",worm:"Sand is moving!",crab:"Claw strike!",eel:"Electric surge!",jelly:"Jellyfish pulse!",octopus:"Octopus arm incoming!"}:{shark:"サメ突進！",worm:"砂が盛り上がる！",crab:"巨大ガニのハサミ！",eel:"ウツボが放電！",jelly:"巨大クラゲが光った！",octopus:"岩礁ダコの腕が伸びる！"};
   label(a.tx??a.x,(a.ty??a.y)-45,names[a.kind]||"", "#ffb68d");playEffect("warning",{volume:.20});
  },
  onHit:(a,damage,kind)=>{
   if(P.hp<=0||P.inv>0)return;
   window.WildSeaRefuge?.hit(P,elapsed);
   window.WildCoastalTrials?.hit(P,elapsed,{english:window.WildI18n?.locale==="en",onNotice:message=>label(P.x,P.y-100,message,"#ffb394")});
   window.WildShoreRescue?.scare(P,elapsed,{en:window.WildI18n?.locale==="en",onNotice:message=>label(P.x,P.y-81,message,"#ffb394")});
   window.WildWreckSalvage?.drop(P,elapsed,(message)=>label(P.x,P.y-60,message,"#ffab82"),window.WildI18n?.locale==="en");
   P.hp=Math.max(0,P.hp-damage);P.inv=Math.max(P.inv||0,1.1);hurtVoice(P,damage);
   P.stun=Math.max(P.stun||0,.35);shake=Math.max(shake,3);
   const angle=Math.atan2(P.y-a.y,P.x-a.x);
   const push=kind==="octopus"?-Math.min(39,Math.max(0,Math.hypot(P.x-a.x,P.y-a.y)-28)):35;
   move(P,Math.cos(angle)*push,Math.sin(angle)*push);
   const en=window.WildI18n?.locale==="en";
   const names=en?{shark:"Shark bite",whale:"Whale surge",worm:"Sandworm eruption",crab:"Crab claw",eel:"Moray shock",jelly:"Jellyfish sting",octopus:"Octopus grab"}:{shark:"サメの噛みつき",whale:"クジラの大波",worm:"サンドウォームの飛び出し",crab:"巨大ガニのハサミ",eel:"電撃ウツボの放電",jelly:"巨大クラゲの刺胞",octopus:"岩礁ダコの引き寄せ"};
   label(P.x,P.y-36,names[kind]+" -"+damage,"#ffb394");playEffect("impact",{volume:.4});
   if(P.hp<=0)P.deathReason=names[kind];
  }});
 window.WildCatastrophe?.tick(dt,{P,mobs,elapsed,move,notify,insideShelter,
  onHit:(o,damage,kind)=>{
   if(o.hp<=0)return;
   o.hp=Math.max(0,o.hp-damage);hurtVoice(o,damage);o.stun=Math.max(o.stun||0,.42);
   if(o===P){o.inv=Math.max(o.inv||0,.9);shake=Math.max(shake,3);label(o.x,o.y-40,(kind==="tsunami"?"津波":"溶岩")+" -"+damage,"#ffbb8b");if(o.hp<=0)o.deathReason=kind==="tsunami"?"津波":"火山噴火";}
   else if(o.hp<=0&&species[o.type]&&!o.squadIndividualId)carcasses.push(animalRemains(o));
  }});
 // Flood rescue is resolved AFTER wildlife AI, so the escorted animal really follows
 // its rescuer instead of being overridden by the next NPC movement decision.
 window.WildFloodRescue?.tick?.(dt,{P,mobs,elapsed,mode,weather,move,waterDepth,notify,lineBlocked,
  floodDepth:(x,y)=>window.WildDisaster?.floodDepth?.(x,y,elapsed/120)||0,
  isPrey:m=>!!species[m.type]?.prey,
  onRescue:m=>{
   const beforeXp=P.xp,beforeSp=P.sp,beforeJournal=worldEventJournal.slice();
   P.xp+=8;P.sp=Math.min(P.maxSp,P.sp+12);
   worldEventJournal.push({year:Math.floor(elapsed/120),at:Date.now(),
    kind:"flood-rescue",label:"洪水から"+(animals[m.type]?.name||m.type)+"を救助"});
   worldEventJournal=worldEventJournal.slice(-40);
   if(saveAuto()!==true){
    P.xp=beforeXp;P.sp=beforeSp;
    worldEventJournal=beforeJournal;
    return false;
   }
   persistWorldChronicle();
   label(m.x,m.y-m.r-32,"救助成功 DNA +8 / 持久力 +12","#b9f4dc");
   playEffect("collect");return true;
  }
 });
 // Pack pressure is an avoidable combat event: leave the ring, hide, or break LOS.
 window.WildPackTactics?.update?.(dt,P,mobs,(a,b)=>!lineBlocked(a,b),{
  warn:()=>{label(P.x,P.y-57,"群れが包囲してくる！","#ffcd9c");playEffect("snarl",{volume:.12});},
  hit:()=>{P.sp=Math.max(0,P.sp-14);P.revealTimer=Math.max(P.revealTimer||0,.9);P.noiseBurst=Math.max(P.noiseBurst||0,.8);label(P.x,P.y-54,"包囲の威圧！ 持久力 -14","#ffb68e");notify("群れに囲まれた！ 距離と遮蔽物で回避");},
  escape:()=>{label(P.x,P.y-50,"包囲を回避！","#b8f1ce");}
 });
 if(P.hp<=0){P.hp=0;beginDeath();return;}
 for(let i=mobs.length-1;i>=0;i--)if(mobs[i].hp<=0)mobs.splice(i,1); // Only dead animals are removed.
 for(let i=carcasses.length-1;i>=0;i--){
  const food=carcasses[i];
  if((food.ttl-=dt)<=0){if(food.type==="corpse")toBones(food);else carcasses.splice(i,1);}
  else if(food.sharkScrap!=null)window.WildMarine?.tickScrap(food,dt,P,landed=>{
   const en=window.WildI18n?.locale==="en";
   label(landed.x,landed.y-32,en?"The fish reached ankle-deep water":"小魚が足元の浅瀬に流れ着いた","#fff0b1");
   playEffect("stepWater",{volume:.18});
  });
 }
 for(let i=particles.length-1;i>=0;i--){const q=particles[i];q.life-=dt;q.x+=(q.vx||0)*dt;q.y+=(q.vy||0)*dt;if(q.life<=0)particles.splice(i,1)}
 for(let i=popups.length-1;i>=0;i--){popups[i].life-=dt;popups[i].y-=28*dt;if(popups[i].life<=0)popups.splice(i,1)}
 spawnTimer+=dt;
 if(spawnTimer>WILDLIFE.spawnInterval){spawnTimer=0;maintainLocalWildlife();syncStrongBossChallenge();enterStrongStage();}
 territorySupply();checkMission();shake*=Math.max(0,1-dt*9);flash=Math.max(0,flash-dt);
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$("toast").classList.remove("show")}

 const visualTarget=playerVisualCameraTarget(),cameraFollow=Math.min(1,dt*(P.type==="fox"&&P.abilityTime>0?11:6));
 cam.x+=(visualTarget.x-cam.x)*cameraFollow;
 cam.y+=(visualTarget.y-cam.y)*cameraFollow;
 audioTick+=dt;
 if(audioTick>.35){
  audioTick=0;
  if(soundEnabled&&window.WildAudio?.active)updateWorldSound();
 }
 window.WildFirstSteps?.tick?.(P,dt);
 uiTimer+=dt;if(uiTimer>(coarseDisplay ? .24 : .14)){uiTimer=0;syncHUD(hr);drawMini()}
 if(checkCombatLevelUp()){saveAuto();return;}
 autosaveClock+=dt;if(autosaveClock>=1){autosaveClock=0;saveAuto();}
 // First rendered game frame, after squad/boss leader placement, with all
 // original saves untouched. No popups on Continue/checkpoint restore.
 if(gameIntroPending&&mode==="play"&&P?.hp>0){
  gameIntroPending=false;
  if(openTutorial(0,false)&&window.WildOpening?.shouldShow?.()){
   window.WildOpening.open({automatic:true,onFinish:closeTutorial});
  }
 }else if(firstStepsPending&&mode==="play"&&P?.hp>0){
  // A player who saw the introductory briefing but has not practiced can
  // try controls on a later NEW GAME without seeing the modal again.
  firstStepsPending=false;window.WildFirstSteps?.begin?.(P);
 }
}
function nearbyWaterLabel(actor){
 if(actor.flying||actor.groundZ>18)return "";
 const disaster=window.WildDisaster,year=elapsed/120;
 const depth=disaster?.floodDepth?.(actor.x,actor.y,year)||0;
 if(depth>.0001)return depth>.24?"冠水・深水":"冠水・浅水";
 const coast=window.WildCoast?.area(actor.x,actor.y);
 if(coast){const en=window.WildI18n?.locale==="en";return (en?{beach:"Beach",port:"Harbor",shallows:"Shallows",ocean:"Deep sea"}:{beach:"砂浜",port:"港",shallows:"浅瀬",ocean:"沖合"})[coast];}
 const ahead=(actor.r||16)+28,angle=actor.dir||0;
 if(disaster?.floodDepth?.(actor.x+Math.cos(angle)*ahead,actor.y+Math.sin(angle)*ahead,year)>.0001)return "前方に冠水";
 for(const deck of cityBridges){
  const dx=Math.abs(actor.x-deck.x),dy=Math.abs(actor.y-deck.y);
  if((deck.kind==="river"?dx:dy)<deck.half&&(deck.kind==="river"?dy:dx)<80)
   return actor.type==="carp"?"橋の下":"橋の上";
 }
 return "";
}
function syncHUD(hour){
 const boneLabel=$("attack-action-label");
 if(boneLabel&&boneLabel.dataset.holding!==String(!!P?.heldBone)){
  boneLabel.dataset.holding=String(!!P?.heldBone);boneLabel.textContent=P?.heldBone?"骨を投げる":"連続攻撃";
 }
 if(!P)return;
 syncWorldFinaleHUD();
 syncSquadHud();
 const setBar=(name,v)=>$(name).style.width=clamp(v,0,100)+"%";
 setBar("hp-bar",P.hp/P.maxHp*100);setBar("food-bar",P.hunger);setBar("sp-bar",P.sp);
 $("hp-text").textContent=Math.ceil(P.hp)+" / "+P.maxHp+(P.strongWound>0?"｜出血 "+Math.ceil(P.strongWound)+"秒":"");
 $("hud-age").textContent=Number.isFinite(P.ageYears)?"｜年齢 "+P.ageYears.toFixed(1)+"歳":"";
 $("poison-status").classList.toggle("hidden",!(P.poisonTime>0));
 if(P.poisonTime>0)$("poison-status").textContent="☠ 毒 "+Math.ceil(P.poisonTime)+"秒｜生命が減少";
 $("food-text").textContent=Math.ceil(P.hunger)+"%"+(P.hunger<=0?"｜飢餓：生命 -2.4/秒":P.hunger<=16?"｜空腹に注意":"");$("sp-text").textContent=Math.ceil(P.sp)+"%";
  $("den-status").textContent="巣 LV"+denLevel+"｜運搬 "+(P.carry?foodName(P.carry)+" "+Math.ceil(P.carry.amount):"なし")+"｜縄張り "+territoryOwned()+"/3"+(insideShelter(P)?"｜屋内":"");
 const target=denLevel<3?DEN_COSTS[denLevel+1]:denCapacity();
 $("den-stash-count").textContent="備蓄 "+Math.round(denStash)+" / "+target+"pt"+(denLevel<DEN_MAX_LEVEL?"（LV"+(denLevel+1)+"まで・消費なし）":"（容量）");
 setBar("den-stash-bar",denStash/target*100);
 $("den-stash-bar").parentElement.setAttribute("aria-valuenow",String(Math.round(denStash)));
 $("den-stash-bar").parentElement.setAttribute("aria-valuemax",String(target));
 const equipped=equippedWeapon();
 const gearDisplay=$("weapon-equipped-hud");
 if(gearDisplay)gearDisplay.textContent=equipped?"装備："+equipped.name+" / ボス攻撃+"+
  Math.round(((window.WildArsenal?.gradeOf?.(equipped)?.boss||1)-1)*100)+"%":"装備武器なし";
 const entrance=nearestShelterEntrance();
 const nearDoor=!!entrance&&entrance.distance<112;
 $("shelter-hint").classList.toggle("hidden",!nearDoor);
 if(nearDoor)$("shelter-hint").textContent=(weather==="RAIN"||weather==="THUNDER"?
  "青い「建物入口」へ進むと雨宿りできます（ボタン不要）":
  "青い「建物入口」から歩いて入れます（ボタン不要）");

 $("level").textContent="LV "+String(P.level).padStart(2,"0");setBar("xp-bar",P.xp/P.nextXp*100);
 const xpHelp=$("level-help");if(xpHelp)xpHelp.textContent="DNA "+Math.floor(P.xp)+" / "+P.nextXp;
 const zone=regionAt(P.x,P.y);$("district-tag").textContent="AREA "+String(zone+1).padStart(2,"0")+" / 08";const waterLabel=nearbyWaterLabel(P);
 const track=window.WildEastExpedition?.readTrack?.(P,elapsed);
 const trackLabel=track?(species[track.type]?.prey?"獲物の足跡":"危険な動物の足跡"):
  window.WildEastExpedition?.nearbyTrack?.(P,elapsed)?"足跡あり・止まって調べる":"";
 $("district").textContent=[districts[zone],waterLabel,trackLabel].filter(Boolean).join("｜");
  const windArrow=["→","↘","↓","↙","←","↖","↑","↗"][Math.round(((windDirection%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI/4))%8];
  $("day-label").textContent="YEAR "+String(Math.floor(elapsed/120)).padStart(3,"0");
 const moon=moonlightProfile(elapsed,weather);
 $("moon-label").textContent=moon.symbol+" 月齢 "+moon.age.toFixed(1)+" · "+moon.name+(currentSnowpack()>.08?" · 積雪 "+Math.round(currentSnowpack()*100)+"%":"");
 const info=missionInfo();
 const stock=stockpileStep();
 const carryGuide=P.carry?(atDen()?"巣の中：○で"+foodName(P.carry)+"を備蓄":"運搬中 "+foodName(P.carry)+"：○短押し 食べる／長押し 置く／巣で備蓄"):null;
 const lessonHint=mission===1?"緑の茂みの中で約1秒止まろう":mission===2?"獲物を△で狩ろう。□で飛びつき":null;
 $("stockpile-guide").classList.toggle("hidden",(!stock&&!carryGuide&&!lessonHint)||mode!=="play");
 if(carryGuide||stock||lessonHint)$("stockpile-guide").textContent=carryGuide||(stock?stock.text+"（巣に1回預けたら完了）":lessonHint);
 $("mission-progress").textContent=info.stage;
 $("mission-title").textContent=info.title;
 const objective=getObjective();
 const eastLive=mode==="play"&&(P.type==="carp"||P.x>=8360);
 const visibleGoal=$("survival-goal"),starterLive=!!(objective?.starter||objective?.gearReturn),retreatLive=!!objective?.retreat;
 visibleGoal.classList.toggle("hidden",(!starterLive&&!retreatLive&&mission<7&&!eastLive)||mode!=="play");
 // On the first expedition the actual nearest objective outranks an eastern
 // progression counter. It still yields to urgent food/practice in getObjective.
 if(retreatLive||starterLive)visibleGoal.textContent=objective.label;
 else if(mission>=7||eastLive){
  const east=window.WildEastExpedition,aquatic=P.type==="carp";
  const visited=aquatic?eastWaterMask:eastTrailMask;
  const cleared=aquatic?(east?.waterStations||[]).filter(site=>east.waterVisited(visited,site.index)).length:
   east?.count?.(eastTrailMask)||0;
  const status=east?.fieldStatus?.(P,visited,weather,Math.floor(elapsed/120));
  const prefix=mission>=7?fieldQuestInfo().summary:aquatic?"水中探索":"東部遠征";
  const progress=aquatic?"水中補給 "+cleared+"/4":"東部踏破 "+cleared+"/8";
  visibleGoal.textContent=prefix+"｜"+progress+
   ((objective?.eastTrail||objective?.food)?"｜"+objective.label:aquatic&&cleared===4?"｜全水域踏破・次の補給は"+(Math.min(...eastWaterSupplyYears)+3)+"年目":"")+
   (status?.dangerous?"｜"+status.message:"");
 }

 $("mission-sub").textContent=info.detail;
 $("mission-next").textContent=info.next?"次の目的："+info.next:"";
 $("mission-next").classList.toggle("hidden",mission>=7);
 $("mission-nav").classList.toggle("hidden",mission>=7);
 $("mission-bar").parentElement.classList.toggle("hidden",false);
 setBar("mission-bar",info.progress*100);
 window.WildFirstSteps?.pointToFood?.(!!(objective?.practice&&objective.food));
 const waypoint=objective&&guidancePoint(objective);
 guideWisp=waypoint&&!waypoint.blocked?{x:waypoint.x,y:waypoint.y}:null;
 guideGoal=objective&&Number.isFinite(objective.x)&&Number.isFinite(objective.y)?{x:objective.x,y:objective.y,label:objective.label||objectiveShortLabel(),eastTrail:!!objective.eastTrail,practice:!!objective.practice,starter:!!objective.starter,retreat:!!objective.retreat}:null;
 $("nav-distance").textContent=waypoint&&!waypoint.blocked?"目的地まで約"+Math.round(dist(P,objective))+"m":"目的地を探索中";
 const speciesSkill=$("species-skill-status");
 if(speciesSkill){
  const text=P.type==="manul"?"伏撃：しゃがみ・岩陰からの初撃が強力":
   P.type==="tibetanFox"?"小動物を探して急襲｜肉・腐肉の回復効率＋18%":
   P.type==="shoebill"?"静止照準 "+Math.round(Math.min(1,(P.stillTime||0)/1.15)*100)+"%｜構えて嘴の高速突き":"";
  speciesSkill.textContent=text;
  speciesSkill.classList.toggle("hidden",!text);
 }
 const contextLabel=$("context-action-label");
 if(contextLabel){const home=atDen(),rescuePossible=!!window.WildFloodRescue?.canBegin?.({
   P,mobs,elapsed,mode,lineBlocked,
   floodDepth:(x,y)=>window.WildDisaster?.floodDepth?.(x,y,elapsed/120)||0,
   isPrey:m=>!!species[m.type]?.prey});
  const eastSupply=P?.type==="carp"?
   window.WildEastExpedition?.waterReplenishable?.(P,eastWaterMask,eastWaterSupplyYears,Math.floor(elapsed/120)):
   window.WildEastExpedition?.replenishable?.(P,eastTrailMask,eastTrailSupplyYears,Math.floor(elapsed/120));
  const kit=firstGearDrop();const starterAction=starterFoodFirst()?starterText("食料を預ける","Store food"):starterDepositReady()?starterText("装備を預ける","Store kit"):
   kit&&dist(P,kit)<62&&!lineBlocked(P,kit)&&(P.type!=="boar"||P.starterCrateBroken===true)?starterText("装備を拾う","Take kit"):null;
  const cache=nearestWeaponScrap(95);
  const cacheAction=cache?.guardState==="engaged"?(scrapOpening(cache,scrapLivingGuardian(cache))?"今だ・奪取":cache.siegeTotal===1?"空振りを誘う":"番人を倒す"):
   cache?.guardState==="pending"?"番人を誘い出す":cache?"ガラクタを拾う":null;
  const growthBone=nearestGrowthBone();
  const heirReady=home&&!P.carry&&denHeirHudOffer();
  const guidedSupply=objective?.recovery&&eastSupply&&objective.targetX===eastSupply.x&&objective.targetY===eastSupply.y;
  contextLabel.textContent=starterAction|| (guidedSupply?starterText("長押し補給","Hold to resupply"):growthBone?"DNA +"+Math.max(1,Math.round(P.nextXp*BONE_XP_RATE[bonePileTier(growthBone)])):cacheAction?cacheAction:home&&P.carry?"備蓄":home&&denLevel<DEN_MAX_LEVEL&&denStash>=DEN_COSTS[denLevel+1]?"長押し強化":heirReady?starterText("巣・子育て","Den · Raise young"):eastSupply?"長押し補給":home?"食料庫":rescuePossible?"救助":P.carry?"食べる/置く":nearbyFood()?(mission===4?"長押し運ぶ":"食べる"):nearTideFood()?(window.WildI18n?.locale==="en"?"Forage":"磯の食料"):nearestTerritoryPost()?"縄張り":"行動");}
  $("kill-line").textContent="HUNT "+String(kills).padStart(2,"0");
 $("score-line").textContent="SCORE "+String(Math.floor(elapsed*4+kills*88+(P.level-1)*110+totalScore)).padStart(6,"0");
 $("combo-line").textContent=P.comboTimer>0&&P.combo>1?"COMBO ×"+P.combo:"";
 $("jump-touch").style.opacity=P.jumpCD>0||P.sp<(P.type==="cat"?14:P.type==="wolf"?22:17)?".45":"1";
 $("dash-touch").style.opacity=P.dash>0||P.sp<(P.type==="wolf"?27:P.type==="cat"?19:22)?".5":"1";
}
function drawWorldMap(){
 if(!P)return;
 const nearby=mobs.filter(m=>m.hp>0&&dist(P,m)<WILDLIFE.localRadius);
 const prey=nearby.filter(m=>species[m.type].prey).length;
 $("map-place").textContent="周辺の動物 "+nearby.length+"匹（獲物 "+prey+"・敵 "+(nearby.length-prey)+"）／全域で生存 "+mobs.filter(m=>m.hp>0).length+"匹。遠方の個体も保持。"+
  ((weather==="RAIN"||weather==="THUNDER")?"　野鳥の羽休め "+birdFlocks.filter(b=>b.roostState==="rest").length+"/"+birdFlocks.length+"羽。":"");
 const width=bigMap.width,height=bigMap.height,X=x=>x/WORLD.w*width,Y=y=>y/WORLD.h*height;
 bm.clearRect(0,0,width,height);bm.fillStyle="#142b28";bm.fillRect(0,0,width,height);
 const regions=BIOME_AREAS.map((a,i)=>[a[0],a[1],a[2],a[3],districts[i],a[4]]);
 for(const [x,y,w,h,name,color] of regions){
  bm.fillStyle=color;bm.fillRect(X(x),Y(y),X(w),Y(h));
  bm.fillStyle="#d2dfd5";bm.font="10px sans-serif";bm.textAlign="center";
  localizedCanvasText(bm,"fillText",name,X(x+w/2),Y(y)+17);
 }
 if(MOUNTAIN){
  bm.fillStyle="#334d3b";bm.fillRect(X(MOUNTAIN.WEST),0,X(MOUNTAIN.EAST-MOUNTAIN.WEST),height);
  bm.strokeStyle="#b5aa82";bm.lineWidth=4;bm.beginPath();
  for(let x=MOUNTAIN.WEST;x<=MOUNTAIN.EAST;x+=60){
   const y=MOUNTAIN.trail(x);
   if(x===MOUNTAIN.WEST)bm.moveTo(X(x),Y(y));else bm.lineTo(X(x),Y(y));
  }bm.stroke();
  bm.fillStyle="#e0eac9";bm.font="bold 12px sans-serif";bm.textAlign="center";
  localizedCanvasText(bm,"fillText","山麓の森",X(9200),Y(3000));
  if(MOUNTAIN.gorge){bm.fillStyle="#c4d2c5";localizedCanvasText(bm,"fillText","山腹・渓谷",X(10950),Y(2900));}
  if(MOUNTAIN.SUMMIT_START){localizedCanvasText(bm,"fillText","山頂の岩場",X(12420),Y(2900));localizedCanvasText(bm,"fillText","山頂洞窟",X(13200),Y(3150));}
 }
  bm.fillStyle="#586666";
 for(const x of roadsX)bm.fillRect(X(x-75),0,Math.max(2,X(150)),height);
 for(const y of roadsY)bm.fillRect(0,Y(y-75),X(CITY_WIDTH),Math.max(2,Y(150)));
 for(const seg of WATER_RIBBONS){bm.fillStyle=seg.kind==="river"?"#4d9ca9":"#3c87a3";bm.beginPath();seg.pts.forEach((p,i)=>i?bm.lineTo(X(p[0]),Y(p[1])):bm.moveTo(X(p[0]),Y(p[1])));bm.closePath();bm.fill();}
 for(const b of buildings){
  bm.fillStyle=window.WildCatastrophe?.ruin(b,window.WildCoast?.stage()||0)?"#a49a83":b.roofZ?"#8277a4":"#394b4e";
  bm.fillRect(X(b.x),Y(b.y),Math.max(2,X(b.w)),Math.max(2,Y(b.h)));
 }
 window.WildCoast?.drawRoad(bm,X,Y);
 window.WildCoast?.drawMap(bm,X,Y);
 window.WildMarine?.drawMap(bm,X,Y,P);
 window.WildTideLine?.drawMap(bm,X,Y,P,elapsed);
 window.WildTidePassage?.drawMap(bm,X,Y,P);
 window.WildSeaRefuge?.map(bm,X,Y,P);
 window.WildSunkenStation?.map(bm,X,Y,P);
 if(elapsed>=120&&P&&P.x>8400&&P.x<10400)window.WildBoarDeadfall?.map(bm,X,Y,P,elapsed,deadfallDigOptions());
 if(MOUNTAIN&&window.WildMeadowSeed?.near(P))window.WildMeadowSeed.map(bm,X,Y,P,elapsed,meadowSeedOptions());
 if(MOUNTAIN&&window.WildMeadowWatch?.near(P))window.WildMeadowWatch.map(bm,X,Y,P,elapsed,meadowWatchOptions());
 if(window.WildEastGateRoute?.near(P))window.WildEastGateRoute.map(bm,X,Y,P,elapsed,eastGateRouteOptions());
 if(MOUNTAIN&&window.WildForestRabbit?.near(P))window.WildForestRabbit.map(bm,X,Y,P,elapsed,forestRabbitOptions());
 if(MOUNTAIN&&window.WildSnowGap?.near(P,MOUNTAIN.rockGap))window.WildSnowGap.map(bm,X,Y,P,snowGapOptions());
 if(MOUNTAIN&&window.WildFoothillHerd?.near(P))window.WildFoothillHerd.map(bm,X,Y,P,elapsed,foothillHerdOptions());
 if(MOUNTAIN&&window.WildForestRoost?.near(P))window.WildForestRoost.map(bm,X,Y,P,elapsed,forestRoostOptions());
 if(MOUNTAIN&&window.WildForestEcho?.near(P))window.WildForestEcho.map(bm,X,Y,P,elapsed,forestEchoOptions());
 if(elapsed>=120)window.WildForestListening?.map(bm,X,Y,P,elapsed,boarDeadfallOptions());
 if(elapsed>=120&&P)window.WildPassWindline?.map(bm,X,Y,P,elapsed,passWindlineOptions());
 if(elapsed>=120&&P&&P.x>10540&&P.x<11370&&P.y>2700&&P.y<4250)window.WildRavineSurge?.map(bm,X,Y,P,elapsed,ravineSurgeOptions());
 if(elapsed>=120&&P&&P.x>11155&&P.x<11645&&Math.abs(P.y-MOUNTAIN?.headwater?.yAt(11400))<225)window.WildHeadwaterFord?.map(bm,X,Y,P,elapsed,headwaterFordOptions());
 if(MOUNTAIN&&window.WildCaveRockfall?.near(P))window.WildCaveRockfall.map(bm,X,Y,P,elapsed,caveRockfallOptions());
 if(window.WildFactoryCart?.near(P))window.WildFactoryCart.map(bm,X,Y,P,elapsed,factoryCartOptions());
 if(window.WildSnowLedge?.near(P))window.WildSnowLedge.map(bm,X,Y,P,elapsed,snowLedgeOptions());
 if(window.WildSnowShelter?.nearZone(P))window.WildSnowShelter.map(bm,X,Y,P,elapsed,snowShelterOptions());
 if(window.WildRuinSideDoor?.near(P))window.WildRuinSideDoor.map(bm,X,Y,P,elapsed,ruinSideOptions());
 if(P&&P.x>2280&&P.x<3230&&P.y>330&&P.y<1110)window.WildRuinSupply?.map(bm,X,Y,P,elapsed,ruinSupplyOptions());
 if(elapsed>=120&&(P?.type==="otter"||P?.type==="carp")&&window.WildRiverSlalom)window.WildRiverSlalom.map(bm,X,Y,P,elapsed,riverSlalomOptions());
 if(elapsed>=120){window.WildReturnSurf?.map(bm,X,Y,P);if(FLYING_PLAYABLES.has(P?.type))window.WildRoofWind?.map(bm,X,Y,P,elapsed,roofWindOptions());}
 window.WildKelpCover?.map(bm,X,Y,P);
 window.WildShoreWindbreak?.map(bm,X,Y,P,weather);
 window.WildPortCrossing?.map(bm,X,Y,P);
 window.WildCoastalTyphoon?.map(bm,X,Y,P,elapsed);
 window.WildCatastrophe?.map(bm,X,Y,P);
 // Connected east route (8 physically passable checkpoints), unlike unrelated discovery points.
 window.WildEastExpedition?.drawMap?.(bm,X,Y,eastTrailMask,true,eastWaterMask);
 const mark=(x,y,color,r=6)=>{
  bm.fillStyle=color;bm.strokeStyle="#0c1515";bm.lineWidth=2;
  bm.beginPath();bm.arc(X(x),Y(y),r,0,TWO);bm.fill();bm.stroke();
 };
 for(const drop of weaponScraps)if(Math.hypot(drop.x-P.x,drop.y-P.y)<1200)
  mark(drop.x,drop.y,drop.guardState==="engaged"?"#f07870":
   drop.guardState==="pending"?"#ebc16c":"#a6dfa5",4);
 for(const site of EXPLORE_SITES){
  const found=discoveredSites.includes(site.id);
  // The departure location can coincide exactly with a discovery point.
  if(dist(P,site)>65)mark(site.x,site.y,found?"#99e9c7":"#c0b9a2",found?5:4);
  bm.fillStyle=found?"#d5f8db":"#f6e1c6";bm.font="bold 10px sans-serif";bm.textAlign="left";
  if(site.seaWreck&&dist(P,site)<=555&&weather!=="WIND"&&weather!=="THUNDER"){
   const copy=localWreckDiscovery(site),title=copy.name+"｜"+copy.status;
   const cap=Math.min(185,width-20),labelW=Math.min(cap,Math.ceil(Math.max(bm.measureText(title).width,bm.measureText(copy.benefit).width))+7);
   const tx=clamp(X(site.x)+8,8,width-labelW-6),ty=clamp(Y(site.y)-13,25,height-18);
   bm.fillText(title,tx,ty,labelW);bm.fillText(copy.benefit,tx,ty+12,labelW);
  }else localizedCanvasText(bm,"fillText",found?site.name:"未踏の探索地点",clamp(X(site.x)+7,8,width-94),clamp(Y(site.y)-7,24,height-4));
 }
 bm.fillStyle="rgba(139,226,168,.12)";bm.strokeStyle="#a0e7bc";bm.lineWidth=1.5;
 for(const site of denSites){
  bm.beginPath();bm.arc(X(site.x),Y(site.y),X(denRadius()),0,TWO);bm.fill();bm.stroke();
  mark(site.x,site.y,site.z>0?"#90d7fc":"#9ee5ac",site.z>0?7:8);
 }
 mark(STATION.x,STATION.y,"#83cde3",7);
 for(let i=0;i<3;i++){
  const p=TERRITORY_POSTS[i],owned=territoryClaims[i];
  mark(p.x,p.y,owned?"#8cf3ae":"#c7a476",5);
  bm.fillStyle=owned?"#b7f6c4":"#f4d5a4";bm.font="bold 10px sans-serif";
  localizedCanvasText(bm,"fillText",(owned?"確保 ":"未確保 ")+p.name,X(p.x)+7,Y(p.y)-8);
 }
 bm.font="bold 12px sans-serif";bm.textAlign="left";bm.fillStyle="#e9f7e3";
 for(const site of denSites)localizedCanvasText(bm,"fillText",site.name+" LV"+denLevel,X(site.x)+12,Y(site.y)-10);
 localizedCanvasText(bm,"fillText","桜坂駅跡",X(STATION.x)+10,Y(STATION.y)+22);
 for(const q of carcasses)if(q.ttl>0&&edibleFood(q)&&dist(P,q)<650)mark(q.x,q.y,"#f9da7c",3);
 for(const m of mobs)if(m.hp>0&&dist(P,m)<650){
   if(species[m.type].prey){if(dist(P,m)<260)mark(m.x,m.y,"#e7dcb1",3)}
   else mark(m.x,m.y,"#eb847b",4);
  }
 for(const e of window.WildDisaster?.events?.()||[]){
  if(!["flood","wildfire"].includes(e.kind)||elapsed/120<e.year||elapsed/120-e.year>=e.duration)continue;
  const isFire=e.kind==="wildfire";
  bm.save();bm.fillStyle=isFire?"rgba(229,91,24,.38)":"rgba(35,143,190,.38)";bm.strokeStyle=isFire?"#ffc07b":"#90e7ff";bm.lineWidth=2;
  bm.beginPath();bm.ellipse(X(e.x),Y(e.y),X(e.radius),Y(e.radius),0,0,TWO);bm.fill();bm.stroke();bm.restore();
 }
 const obj=getObjective();if(obj&&(mission!==3||obj.eastTrail)&&dist(P,obj)>85)mark(obj.x,obj.y,"#f1d885",4);
 // Player position: one yellow directional triangle, no circle or label.
 bm.save();bm.translate(X(P.x),Y(P.y));
 const facing=Number.isFinite(P.dir)?P.dir:0;
 const mapHeading=Math.atan2(Math.sin(facing)*height/WORLD.h,Math.cos(facing)*width/WORLD.w);
 bm.rotate(mapHeading+Math.PI/2);
 bm.beginPath();bm.moveTo(0,-11);bm.lineTo(8,8);bm.lineTo(-8,8);bm.closePath();
 bm.fillStyle="#ffe032";bm.fill();bm.restore();
 bm.lineWidth=1;bm.strokeStyle="#839d8f";bm.strokeRect(.5,.5,width-1,height-1);
 const zone=regionAt(P.x,P.y),area=eastLocationName(P.x,P.y),eco=ecology[zone];
 $("map-place").textContent="現在地："+area+"｜東部踏破 "+(window.WildEastExpedition?.count?.(eastTrailMask)||0)+"/8｜探索 "+discoveredSites.length+"/"+EXPLORE_SITES.length+
 "｜獲物 "+eco.prey+"・捕食者 "+eco.predators+"｜勢力 "+CLAN_NAMES[zone]+(eco.dominance?"（交代"+eco.dominance+"）":"")+
 "｜"+ecologyNews+(obj?.eastTrail?"｜"+obj.label:"");
 $("map-perks").textContent="探索能力 "+earnedDiscoveries.length+"/"+Object.keys(DISCOVERY_PERKS).length+"：" +
 (earnedDiscoveries.length?earnedDiscoveries.map(id=>DISCOVERY_PERKS[id]?.name||id).join("・"):"未解放。未踏地点を訪れると成長します")+
 "｜東部地図の1〜8を踏破：得点・食料。各地点は3年後に○長押しで再補給";
}
function toggleWorldMap(){
 if(mode==="play"){
  resetControls();mode="map";$("world-map").classList.remove("hidden");drawWorldMap();
  window.WildFirstSteps?.event?.("map");
 }else if(mode==="map"){mode="play";$("world-map").classList.add("hidden")}
}
const MINI_SPANS=[1270,1905,2800],MINI_SCALE_NAMES=["標準","遠目","広域"];
let miniScaleIndex=0;
let miniBase=null;
function drawMiniBase(w,h,span){
 const pad=32,scale=w/span;
 const dx=miniBase?(P.x-miniBase.x)*scale:0,dy=miniBase?(P.y-miniBase.y)*scale:0;
 if(miniBase&&miniBase.coastEra===(window.WildCoast?.stage()||0)&&miniBase.w===w&&miniBase.h===h&&miniBase.span===span&&miniBase.buildings===buildings&&miniBase.count===buildings.length&&Math.abs(dx)<pad-1&&Math.abs(dy)<pad-1){
  mc.drawImage(miniBase.canvas,pad+dx,pad+dy,w,h,0,0,w,h);return;
 }
 const canvas=miniBase?.canvas||document.createElement("canvas");
 canvas.width=w+2*pad;canvas.height=h+2*pad;
 const base=canvas.getContext("2d"),centerX=P.x,centerY=P.y;
 const X=x=>w/2+(x-centerX)*scale,Y=y=>h/2+(y-centerY)*scale;
 const reach=Math.hypot(w/2+pad,h/2+pad)/scale+span;
 base.translate(pad,pad);
 base.fillStyle="#19332e";base.fillRect(-pad,-pad,w+pad*2,h+pad*2);
 if(MOUNTAIN&&centerX+reach>=MOUNTAIN.WEST){
  base.fillStyle="#35523b";base.fillRect(X(MOUNTAIN.WEST),-pad,w*(MOUNTAIN.EAST-MOUNTAIN.WEST)/span,h+pad*2);
  base.fillStyle="#759364";
  for(let x=10620;x<=11530;x+=65){const cy=MOUNTAIN.center(x),reach=MOUNTAIN.southReach(x);
   base.fillRect(X(x),Y(cy+620),Math.max(1,65/span*w),Math.max(0,(reach-650)/span*w));
  }
  base.strokeStyle="#c5ad83";base.lineWidth=2;base.beginPath();
  for(let x=10380;x<=11360;x+=60){if(x===10380)base.moveTo(X(x),Y(MOUNTAIN.meadowTrail(x)));else base.lineTo(X(x),Y(MOUNTAIN.meadowTrail(x)));}base.stroke();
  base.strokeStyle="#b1a27a";base.lineWidth=3;base.beginPath();
  for(let x=MOUNTAIN.WEST;x<=MOUNTAIN.EAST;x+=70){
   const px=X(x),py=Y(MOUNTAIN.trail(x));
   if(x===MOUNTAIN.WEST)base.moveTo(px,py);else base.lineTo(px,py);
  }base.stroke();
 }
  base.fillStyle="#465553";
 for(const x of roadsX)if(Math.abs(x-centerX)<reach)base.fillRect(X(x-75),-pad,w*150/span,h+pad*2);
 for(const y of roadsY)if(Math.abs(y-centerY)<reach)base.fillRect(X(0),Y(y-75),CITY_WIDTH*w/span,w*150/span);
 for(const seg of WATER_RIBBONS){if(Math.abs(seg.cx-centerX)>reach||Math.abs(seg.cy-centerY)>reach)continue;base.fillStyle=seg.kind==="river"?"#4897a7":"#387f9a";base.beginPath();seg.pts.forEach((p,i)=>i?base.lineTo(X(p[0]),Y(p[1])):base.moveTo(X(p[0]),Y(p[1])));base.closePath();base.fill();}
 base.fillStyle="#344d45";
 for(const b of buildings)if(Math.hypot(b.x+b.w/2-centerX,b.y+b.h/2-centerY)<reach){
  base.fillStyle=window.WildCatastrophe?.ruin(b,window.WildCoast?.stage()||0)?"#a49a83":b.interior?"#b7d9a5":"#344d45";
  base.fillRect(X(b.x),Y(b.y),Math.max(2,b.w/span*w),Math.max(2,b.h/span*w));
  if(b.interior){base.fillStyle="#152d29";base.fillRect(X(b.x+16),Y(b.y+16),Math.max(2,(b.w-32)/span*w),Math.max(2,(b.h-32)/span*w))}
 }
 window.WildCoast?.drawRoad(base,X,Y);
 window.WildCoast?.drawMap(base,X,Y,(x,y,r=0)=>Math.abs(x-centerX)<reach+r&&Math.abs(y-centerY)<reach+r);
 miniBase={canvas,x:centerX,y:centerY,w,h,span,buildings,count:buildings.length,coastEra:window.WildCoast?.stage()||0};
 mc.drawImage(canvas,pad,pad,w,h,0,0,w,h);
}
function drawMini(){
 if(!P)return;
 const w=mini.width,h=mini.height,span=MINI_SPANS[miniScaleIndex];
 const X=x=>(x-P.x+span/2)/span*w,Y=y=>(y-P.y+span*h/w/2)/span*w;
 drawMiniBase(w,h,span);
 window.WildMarine?.drawMap(mc,X,Y,P);
 window.WildTideLine?.drawMap(mc,X,Y,P,elapsed,span/2);
 window.WildTidePassage?.drawMap(mc,X,Y,P,span/2);
 window.WildSeaRefuge?.map(mc,X,Y,P,span/2);
 window.WildSunkenStation?.map(mc,X,Y,P,span/2);
 if(elapsed>=120)window.WildReturnSurf?.map(mc,X,Y,P,span/2);
 window.WildKelpCover?.map(mc,X,Y,P,span/2);
 window.WildShoreWindbreak?.map(mc,X,Y,P,weather,span/2);
 window.WildPortCrossing?.map(mc,X,Y,P,span/2);
 window.WildCoastalTyphoon?.map(mc,X,Y,P,elapsed,span/2);
 window.WildCatastrophe?.map(mc,X,Y,P);
 // Live flood boundaries are shown on the minimap, including their dry bypasses.
 for(const e of window.WildDisaster?.events?.()||[]){
  if(!["flood","wildfire"].includes(e.kind)||elapsed/120<e.year||elapsed/120-e.year>=e.duration)continue;
  const isFire=e.kind==="wildfire";
  mc.save();mc.strokeStyle=isFire?"#ffad62":"#7bdcf6";mc.fillStyle=isFire?"rgba(229,91,24,.30)":"rgba(35,143,190,.30)";mc.lineWidth=1.6;
  mc.beginPath();mc.arc(X(e.x),Y(e.y),e.radius*w/span,0,TWO);mc.fill();mc.stroke();mc.restore();
 }
 if(P.x>7600||P.type==="carp")window.WildEastExpedition?.drawMap?.(mc,X,Y,eastTrailMask,false,eastWaterMask);
 // Loot blips only appear within actual surveying distance, not across the city.
 for(const drop of weaponScraps)if(Math.abs(drop.x-P.x)<span/2&&Math.abs(drop.y-P.y)<span/2){
  mc.fillStyle=drop.guardState==="engaged"?"#f07870":
   drop.guardState==="pending"?"#ebc16c":"#b9dcac";
  mc.strokeStyle="#243b34";mc.lineWidth=1.2;
  mc.beginPath();mc.arc(X(drop.x),Y(drop.y),3.8,0,TWO);mc.fill();mc.stroke();
  if(drop.guardState!=="cleared"&&drop.guardState!=="legacy"){
   mc.strokeStyle="#f6a16c";mc.lineWidth=1.4;mc.beginPath();
   mc.arc(X(drop.x),Y(drop.y),6.2,0,TWO);mc.stroke();
  }
 }
 // Classify live wildlife by actual species, alert state and strength relative to the player.
 const visibleMobs=mobs.filter(m=>m.hp>0&&Math.abs(m.x-P.x)<span/2&&Math.abs(m.y-P.y)<span/2)
  .sort((a,b)=>dist(P,a)-dist(P,b)).slice(0,30);
 for(const m of visibleMobs){
  const sp=species[m.type],powerful=!!m.strongBoss||m.type==="alpha"||
   (!sp.prey&&m.type!=="boar"&&m.maxHp>P.maxHp*1.65&&sp.damage>P.damage*1.35)||
   (m.type==="boar"&&m.maxHp>P.maxHp*1.65&&sp.damage>P.damage*1.35);
  const calmBoar=m.type==="boar"&&!powerful&&(m.alert||0)<=0&&(m.windup||0)<=0&&(m.search||0)<=0;
  const kind=m.companion?"ally":sp.prey?"prey":powerful?"strong":calmBoar?"caution":"hostile";
  const x=X(m.x),y=Y(m.y);
  mc.save();mc.translate(x,y);mc.lineWidth=1.3;mc.strokeStyle="#0b1c1b";
  mc.fillStyle=kind==="ally"?"#5ce8e3":kind==="prey"?"#78e59c":kind==="strong"?"#f15b62":kind==="caution"?"#f3d56c":"#f7a05c";
  mc.beginPath();
  if(kind==="strong"){mc.moveTo(0,-5.5);mc.lineTo(5.5,0);mc.lineTo(0,5.5);mc.lineTo(-5.5,0);mc.closePath();}
  else if(kind==="hostile"){mc.moveTo(0,-4.5);mc.lineTo(4.5,4);mc.lineTo(-4.5,4);mc.closePath();}
  else if(kind==="caution"){mc.rect(-3.2,-3.2,6.4,6.4);}
  else{mc.arc(0,0,3.2,0,TWO);}
  mc.fill();mc.stroke();mc.restore();
 }
 for(const site of EXPLORE_SITES)if(Math.hypot(site.x-P.x,site.y-P.y)<span*.7&&Math.hypot(site.x-P.x,site.y-P.y)>65){
  mc.fillStyle=discoveredSites.includes(site.id)?"#83e7c4":"#d5bea1";
  mc.fillRect(X(site.x)-2,Y(site.y)-2,4,4);
 }
 // Den and mission target use world coordinates and are never cached between goals.
 for(const site of denSites)if(Math.abs(site.x-P.x)<span/2&&Math.abs(site.y-P.y)<span/2){
  mc.fillStyle=site.z>0?"#e9c6ff":"#76baff";mc.beginPath();mc.arc(X(site.x),Y(site.y),3.5,0,TWO);mc.fill();
 }
 const goal=getObjective();
 if(goal&&dist(P,goal)>85){
  const dx=(goal.x-P.x)*w/span,dy=(goal.y-P.y)*w/span;
  const radius=Math.min(w,h)/2-10,range=Math.hypot(dx,dy);
  const factor=Math.min(1,radius/Math.max(1,range));
  const gx=w/2+dx*factor,gy=h/2+dy*factor;
  mc.fillStyle="#65e3ff";mc.strokeStyle="#10282e";mc.lineWidth=1.5;
  mc.save();mc.translate(gx,gy);
  if(factor<1){mc.rotate(Math.atan2(dy,dx)+Math.PI/2);
   mc.beginPath();mc.moveTo(0,-6);mc.lineTo(4,4);mc.lineTo(-4,4);mc.closePath();
  }else{mc.beginPath();mc.arc(0,0,4,0,TWO);}
  mc.fill();mc.stroke();mc.restore();
 }
 const track=window.WildEastExpedition?.readTrack?.(P,elapsed);
 if(track){
  const x=X(track.x),y=Y(track.y);
  mc.save();mc.translate(x,y);mc.rotate(track.angle);
  mc.lineWidth=4;mc.strokeStyle="#182324";mc.beginPath();
  mc.moveTo(8,0);mc.lineTo(22,0);mc.lineTo(17,-4);mc.moveTo(22,0);mc.lineTo(17,4);
  mc.stroke();mc.lineWidth=2;mc.strokeStyle=species[track.type]?.prey?"#a6efa6":"#ffb47e";mc.stroke();
  mc.restore();
 }
 // Player position is only a yellow directional triangle.
 mc.save();mc.translate(w/2,h/2);mc.rotate((Number.isFinite(P.dir)?P.dir:0)+Math.PI/2);
 mc.fillStyle="#ffe032";mc.beginPath();mc.moveTo(0,-8);mc.lineTo(6,6);mc.lineTo(-6,6);mc.closePath();
 mc.fill();mc.restore();
 mc.strokeStyle="#b6e1c5";mc.lineWidth=1;mc.strokeRect(.5,.5,w-1,h-1);
}
function visible(x,y,r=50){const q=project(x,y),m=Math.max(100,r*1.9);return q.x>-m&&q.x<vw+m&&q.y>-m&&q.y<vh+m}
function roadDraw(){
 ctx.fillStyle="#273639";
 for(const y of roadsY){ctx.fillRect(0,y-75,CITY_WIDTH,150);ctx.fillStyle="#576460";ctx.fillRect(0,y-77,CITY_WIDTH,5);ctx.fillRect(0,y+73,CITY_WIDTH,5);ctx.fillStyle="#273639"}
 for(const x of roadsX){ctx.fillRect(x-76,0,152,Math.min(6000,WORLD.h));ctx.fillStyle="#576460";ctx.fillRect(x-78,0,5,Math.min(6000,WORLD.h));ctx.fillRect(x+74,0,5,Math.min(6000,WORLD.h));ctx.fillStyle="#273639"}
 ctx.save();ctx.setLineDash([24,22]);ctx.strokeStyle="#b1a98357";ctx.lineWidth=3;
 for(const y of roadsY){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(CITY_WIDTH,y);ctx.stroke()}
 for(const x of roadsX){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,Math.min(6000,WORLD.h));ctx.stroke()}ctx.restore();
 for(const x of roadsX)for(const y of roadsY){if(!visible(x,y,240))continue;ctx.strokeStyle="#b9bdab";ctx.lineWidth=9;
  for(const side of [-1,1])for(let i=-3;i<=3;i++){
   const off=i*18,edge=side*101,len=24+noise(i+7,x+y)*7;
   ctx.beginPath();ctx.moveTo(x+off,y+edge);ctx.lineTo(x+off,y+edge+len);
   ctx.moveTo(x+edge,y+off);ctx.lineTo(x+edge+len,y+off);ctx.stroke();
  }
 }
 ctx.save();ctx.lineWidth=1.4;
 for(const y of roadsY)for(let i=0;i<35;i++){
  const x=58+i*118+noise(i,y)*37;if(!visible(x,y,90))continue;
  const bend=(noise(i+5,y)-.5)*19,side=noise(i+8,y)>.5?1:-1;
  ctx.strokeStyle="#b0b3a12c";ctx.beginPath();ctx.moveTo(x,y+side*14);
  ctx.lineTo(x+bend,y+side*30);ctx.lineTo(x+bend+15,y+side*42);ctx.stroke();
  if(i%5===0){ctx.fillStyle="#55764c75";ctx.beginPath();ctx.ellipse(x,y+side*69,10,3,.2,0,TWO);ctx.fill()}
 }
 for(const x of roadsX)for(let i=0;i<23;i++){
  const y=52+i*102+noise(i,x)*26;if(!visible(x,y,90))continue;
  const bend=(noise(i+2,x)-.5)*17,side=noise(i+6,x)>.5?1:-1;
  ctx.strokeStyle="#abb5aa30";ctx.beginPath();ctx.moveTo(x+side*11,y);
  ctx.lineTo(x+side*27,y+bend);ctx.lineTo(x+side*40,y+bend+13);ctx.stroke();
  if(i%4===0){ctx.fillStyle="#55764c6b";ctx.beginPath();ctx.ellipse(x+side*69,y,3,11,.2,0,TWO);ctx.fill()}
 }
 ctx.restore();
}
function drawStreetProp(o){
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.dir);
 ctx.fillStyle="#0d1916bb";ctx.beginPath();ctx.ellipse(4,7,o.type==="car"?47:22,o.type==="car"?27:15,0,0,TWO);ctx.fill();
 if(o.type==="car"){
  ctx.fillStyle=o.seed%2?"#8b7365":"#637570";ctx.fillRect(-34,-20,68,40);
  ctx.fillStyle="#263e43";ctx.fillRect(-6,-17,28,34);ctx.strokeStyle="#a9a89a";ctx.lineWidth=2;ctx.strokeRect(-34,-20,68,40);
  ctx.fillStyle="#1b2928";for(const s of [-1,1])for(const side of [-1,1])ctx.fillRect(s*23-6,side*20-7,12,14);
 }else if(o.type==="bicycle"){
  ctx.strokeStyle="#a7b0a3";ctx.lineWidth=2.5;
  for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(side*13,0,8,10,0,0,TWO);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(0,-10);ctx.lineTo(13,0);ctx.lineTo(-13,0);ctx.lineTo(0,0);ctx.lineTo(0,-10);ctx.stroke();
 }else{
  ctx.fillStyle=o.type==="vending"?"#9a5e4c":o.type==="sign"?"#a18e67":"#807a6d";ctx.fillRect(-13,-8,26,16);
  if(o.type==="vending"){ctx.fillStyle="#c6d2c1";ctx.fillRect(-5,-7,14,11);}
  if(o.type==="barrier"){ctx.strokeStyle="#e9c08a";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-13,-6);ctx.lineTo(13,6);ctx.stroke();}
 }
 ctx.restore();
}
function drawFlyingBird(o){
 ctx.save();ctx.translate(o.x,o.y);ctx.translate(VIEW.c*o.z*.93*cameraZoom/VIEW_DET,-VIEW.a*o.z*.93*cameraZoom/VIEW_DET);
 ctx.rotate(o.dir);ctx.fillStyle=o.type==="crow"?"#1c292b":"#859c9b";ctx.beginPath();ctx.ellipse(0,0,9,3,0,0,TWO);ctx.fill();
 const resting=o.roostState==="rest",wing=resting?0:Math.sin(o.wing)*12;
 ctx.strokeStyle=o.type==="crow"?"#293333":"#a9b7b3";ctx.lineWidth=resting?5:4;
 ctx.beginPath();ctx.moveTo(-3,0);ctx.quadraticCurveTo(resting?-8:-13,resting?-3:-8-wing,resting?-11:-18,resting?-3:-8-wing);
 ctx.moveTo(3,0);ctx.quadraticCurveTo(resting?8:13,resting?3:8+wing,resting?11:19,resting?3:8+wing);ctx.stroke();ctx.restore();
}
function bayDecayed(b,decay){return b.broken||decay>.26;}
function drawBuilding(b){
 if(window.WildCatastrophe?.ruin(b,window.WildCoast?.stage()||0)){
  ctx.save();ctx.fillStyle="#777168";ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeStyle="#514d47";ctx.lineWidth=4;ctx.strokeRect(b.x,b.y,b.w,b.h);
  for(let i=0;i<12;i++){const x=b.x+12+noise(b.seed,i)*(b.w-35),y=b.y+12+noise(i,b.seed)*(b.h-35);ctx.fillStyle=i%3?"#a29b8b":"#5c605a";ctx.fillRect(x,y,18+i%4*7,13+i%3*5);}
  ctx.restore();return;
 }
 if(b.interior&&shelterRevealed(b)){
  ctx.fillStyle="#182f2e";ctx.fillRect(b.x,b.y,b.w,b.h);
  ctx.strokeStyle="#486d64";ctx.lineWidth=3;ctx.strokeRect(b.x+19,b.y+19,b.w-38,b.h-38);
  ctx.fillStyle="#4c6862";for(const w of shelterWalls(b))ctx.fillRect(w.x,w.y,w.w,w.h);
  ctx.fillStyle="#596b60";for(const f of shelterFurniture(b))ctx.fillRect(f.x,f.y,f.w,f.h);
  const door=b.x+b.w*.5;
  ctx.fillStyle="#e3d08c";ctx.fillRect(door-55,b.y-3,110,5);
  ctx.textAlign="center";ctx.font="800 16px sans-serif";ctx.fillStyle="#fff0ae";localizedCanvasText(ctx,"fillText","入口",door,b.y-20);
  ctx.font="800 13px sans-serif";ctx.fillStyle="#c1d9c5";localizedCanvasText(ctx,"fillText","屋内避難所",door,b.y+b.h*.35);
  return;
 }
 const gx=b.x,gy=b.y,w=b.w,h=b.h,rise=b.roofZ||85+(b.kind%4)*17;
 const roofLift=rise*.93*cameraZoom;
  const x=gx+VIEW.c*roofLift/VIEW_DET,y=gy-VIEW.a*roofLift/VIEW_DET;
 const polygon=(v,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(v[0],v[1]);for(let j=2;j<v.length;j+=2)ctx.lineTo(v[j],v[j+1]);ctx.closePath();ctx.fill()};
 ctx.fillStyle="#050f13ab";ctx.fillRect(gx+20,gy+25,w,h);
 const face=ctx.createLinearGradient(x,y+h,gx,gy+h);
 face.addColorStop(0,b.kind%2?"#56666a":"#65716b");
 face.addColorStop(.48,b.kind%2?"#344850":"#425455");
 face.addColorStop(1,"#192c32");
 polygon([x,y+h,x+w,y+h,gx+w,gy+h,gx,gy+h],face);
 const side=ctx.createLinearGradient(x+w,y,gx+w,gy);
 side.addColorStop(0,"#40565c");side.addColorStop(1,"#101f29");
 polygon([x+w,y,x+w,y+h,gx+w,gy+h,gx+w,gy],side);
 for(let row=1;row<5;row++){
  const t=row/5,lx=x+(gx-x)*t,ly=y+h+(gy-y)*t;
  for(let col=0;col<5;col++){
   ctx.fillStyle=noise(col+row,b.seed)>.79?"#c9aa745f":"#96a69e67";
   ctx.fillRect(lx+(col+.5)*w/5-9,ly-5,17,9);
  }
 }
 ctx.strokeStyle="#a7b3a559";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(gx,gy+h);
 ctx.moveTo(x+w,y+h);ctx.lineTo(gx+w,gy+h);ctx.stroke();
 ctx.fillStyle=b.kind%2?"#465459":"#34494b";ctx.fillRect(x,y,w,h);
 ctx.fillStyle="#23373c";ctx.fillRect(x+9,y+9,w-18,h-18);
 ctx.fillStyle="#57655e";ctx.fillRect(x+9,y+9,w-18,12);
 ctx.strokeStyle="#99ada352";ctx.lineWidth=2;ctx.strokeRect(x+13,y+13,w-26,h-26);
 ctx.fillStyle="#192c31";ctx.fillRect(x+w*.13,y+h*.16,w*.29,h*.35);ctx.fillRect(x+w*.58,y+h*.22,w*.25,h*.27);
 ctx.fillStyle="#688078";ctx.fillRect(x+w*.14,y+h*.17,w*.27,4);ctx.fillRect(x+w*.59,y+h*.23,w*.23,4);
 for(let row=0;row<3;row++)for(let col=0;col<4;col++){const wx=x+22+col*(w-44)/4,wy=y+h*.59+row*29;ctx.fillStyle=noise(row+col,b.seed)>.78?"#ac997050":"#77958a28";ctx.fillRect(wx,wy,19,10)}
 ctx.fillStyle="#7d8672";ctx.fillRect(x+w*.52,y+h*.6,43,15);ctx.fillStyle="#19282c";ctx.fillRect(x+w*.52+5,y+h*.6+3,33,8);
 ctx.strokeStyle="#9a9e7950";ctx.beginPath();ctx.moveTo(x+w*.52,y+h*.55);ctx.lineTo(x+w*.72,y+h*.38);ctx.stroke();
 if(b.broken){ctx.fillStyle="#0c171b";ctx.beginPath();ctx.moveTo(x+w*.73,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+h*.24);ctx.lineTo(x+w*.87,y+h*.15);ctx.fill()}
 // Cracks, dangling ivy and missing masonry show decades of abandonment.
 const decay=noise(b.seed,271);
 if(bayDecayed(b,decay)){
  for(let k=0;k<5;k++){
   const xx=x+14+w*(.10+k*.17),length=19+noise(k,b.seed)*h*.24;
   ctx.strokeStyle=k%2?"#385f45":"#5d824e";ctx.lineWidth=4;
   ctx.beginPath();ctx.moveTo(xx,y+5);ctx.bezierCurveTo(xx+8,y+length*.35,xx-9,y+length*.66,xx+5,y+length);ctx.stroke();
   for(let j=0;j<3;j++){const yy=y+length*(j+1)/4;
    ctx.fillStyle=j%2?"#46754a":"#75975f";ctx.beginPath();ctx.ellipse(xx+(j%2?8:-6),yy,7,4,j%2?.3:-.4,0,TWO);ctx.fill();}
  }
  ctx.strokeStyle="#131f22a5";ctx.lineWidth=2.2;
  for(let k=0;k<3;k++){const cx=x+w*(.20+noise(k,b.seed)*.55),cy=y+h*(.4+k*.17);
   ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+13,cy+15);ctx.lineTo(cx-4,cy+29);ctx.stroke();}
  ctx.fillStyle="#526e49";for(let k=0;k<8;k++){const tx=x+8+(k+.5)*w/9;
   ctx.beginPath();ctx.ellipse(tx,y+10,5+(k%3)*3,3+(k%2)*3,0,0,TWO);ctx.fill();}
 }
 if(b.sign){ctx.save();ctx.translate(x+w-19,y+32);ctx.rotate(Math.PI/2);ctx.fillStyle="#c18c5760";ctx.fillRect(0,0,95,19);ctx.fillStyle="#1e2626";ctx.font="700 11px monospace";localizedCanvasText(ctx,"fillText","EXIT •  TOKYO",6,13);ctx.restore()}
 for(let i=0;i<3;i++){ctx.strokeStyle="#5a6657";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+18+i*31,y+h-1);ctx.lineTo(x+15+i*29,y+h+17);ctx.stroke()}
}
function drawLandmark2D(site){
 if(site.waterRoute){window.WildEastExpedition?.drawPost2D?.(ctx,site,VIEW,cameraZoom,VIEW_DET,eastWaterMask);return;}
 if(site.eastRoute){window.WildEastExpedition?.drawPost2D?.(ctx,site,VIEW,cameraZoom,VIEW_DET,eastTrailMask);return;}
 const x=site.x,y=site.y;
 ctx.save();ctx.translate(x,y);
 if(site.seaWreck){
  const wide=site.seaWreck===2,w=wide?108:78;
  ctx.rotate(wide?.24:-.31);ctx.fillStyle="#314e59";ctx.strokeStyle="#94aeb0";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-w,-17);ctx.lineTo(w*.62,-27);ctx.lineTo(w,0);ctx.lineTo(w*.64,25);
  ctx.lineTo(-w*.82,13);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#687c79";ctx.fillRect(-w*.50,-13,wide?54:34,22);
  ctx.fillStyle="#ae8c6f";for(let i=-1;i<=2;i++)ctx.fillRect(w*i*.19,-18,4,31);
  ctx.rotate(wide?-.24:.31);
  ctx.fillStyle="#dcf7e5";ctx.font="900 16px sans-serif";ctx.textAlign="center";
  localizedCanvasText(ctx,"fillText",window.WildI18n?.locale==="en"?site.nameEn:site.name,0,-56);
  ctx.restore();return;
 }
 if(site.id==="zoo"){
  ctx.strokeStyle="#b0b7a6";ctx.lineWidth=5;ctx.strokeRect(-128,-104,256,208);
  for(let i=-105;i<128;i+=36){ctx.beginPath();ctx.moveTo(i,-103);ctx.lineTo(i,104);ctx.stroke();}
 }else if(site.id==="forest"){
  for(let i=0;i<12;i++){
   const t=i*TWO/12,tx=Math.cos(t)*180,ty=Math.sin(t)*180;
   ctx.fillStyle="#305f3f";ctx.beginPath();ctx.arc(tx,ty,34,0,TWO);ctx.fill();
   ctx.strokeStyle="#88a580";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(tx-9,ty-5);ctx.lineTo(tx+14,ty+12);ctx.stroke();
  }
 }else if(site.id==="factory"){
  ctx.fillStyle="#6d726e";for(let i=0;i<3;i++)ctx.fillRect(-137+i*113,-105,40,140);
  ctx.fillStyle="#876554";for(let i=0;i<3;i++)ctx.fillRect(-139+i*110,86,95,44);
 }else if(site.id==="canal"||site.id==="river"){
  ctx.fillStyle="#356975";ctx.fillRect(-224,-116,448,232);
  ctx.fillStyle="#aab0a0";ctx.fillRect(-188,-14,376,28);
  if(site.id==="canal"){ctx.strokeStyle="#d5d2c0";ctx.lineWidth=4;
   for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(-214,side*111);ctx.lineTo(214,side*111);ctx.stroke();}
  }
 }else if(site.id==="ark"){
  ctx.fillStyle="#596763";ctx.fillRect(-96,-70,192,140);
  ctx.fillStyle="#1e363c";ctx.fillRect(-61,-40,122,80);
  ctx.strokeStyle="#9aa69c";ctx.lineWidth=5;for(let i=-52;i<62;i+=17){ctx.beginPath();ctx.moveTo(i,-40);ctx.lineTo(i,40);ctx.stroke();}
 }
 ctx.fillStyle="#f1e9c4";ctx.font="900 14px sans-serif";ctx.textAlign="center";
 localizedCanvasText(ctx,"fillText",site.name,0,-145);ctx.restore();
}
function drawPlant(p){
 if(p.type===2&&window.WildSeasonClouds?.season?.index===0&&!p.denSite&&!p.trainingCover)return;
 ctx.save();ctx.translate(p.x,p.y);
 const dense=visibleShrub(p),r=p.r*(p.type===2?.74:dense?.94:.70);
 const brush=window.WildEastExpedition?.brushMotion(p,elapsed);
 const count=p.type===2?36:dense?26:9;
 // Small decorative grass stays short; large formerly triangular plants are
 // now readable, dense grass clumps with the same concealment footprint.
 ctx.fillStyle="#172820a6";ctx.beginPath();ctx.ellipse(0,Math.max(2,r*.14),r*1.03,r*.49,0,0,TWO);ctx.fill();
 for(let n=0;n<count;n++){
  const spread=((n*.61803398875)%1)*2-1,layer=n%3;
  const baseX=spread*r*.84+Math.sin(n*3.7+p.phase)*r*.07;
  const baseY=(layer-1)*r*.14+Math.cos(n*1.8)*r*.06;
  const tall=r*(dense?.80:.48)*(.80+(n%5)*.13);
  const bend=spread*r*.24+Math.sin(elapsed*1.6+p.phase+n)*r*.045;
  const tipX=baseX+bend+(brush?.x||0)*r*.55,tipY=baseY-tall+(brush?.y||0)*r*.38,half=Math.max(.65,r*(.052+(n%3)*.012));
  const winter=window.WildSeasonClouds?.season?.index===0;
  ctx.fillStyle=winter?(n%3===0?"#71946c":n%2?"#315a49":"#4c7858"):(n%4===0?"#83a86a":n%3===0?"#436e47":n%2?"#527f4f":"#6c9655");
  ctx.beginPath();ctx.moveTo(baseX-half,baseY);
  ctx.quadraticCurveTo(baseX-half*1.3,baseY-tall*.62,tipX,tipY);
  ctx.quadraticCurveTo(baseX+half*1.6,baseY-tall*.52,baseX+half,baseY);
  ctx.closePath();ctx.fill();
  if(dense){ctx.strokeStyle="#bad29b87";ctx.lineWidth=.85;ctx.beginPath();
   ctx.moveTo(baseX,baseY-2);ctx.quadraticCurveTo(baseX+bend*.36,baseY-tall*.62,tipX,tipY);ctx.stroke();}
 }
 ctx.restore();
}
function drawCoverForeground(p){
 if(!visibleShrub(p))return;
 const r=p.r*.68,brush=window.WildEastExpedition?.brushMotion(p,elapsed);
 const sway=Math.sin(elapsed*1.8+p.phase)*r*.028+(brush?.x||0)*r*.55;
 ctx.save();ctx.translate(p.x,p.y);
 if(P&&Math.hypot(P.x-p.x,P.y-p.y)<110)ctx.globalAlpha*=.38;
 for(let i=0;i<11;i++){
  const u=(i-5)/5,xx=u*r*.93,yy=r*(.29+.16*Math.cos(u*1.2)),tall=r*(.42+(i%3)*.065);
  ctx.fillStyle=i%3===0?"#78986d":i%2?"#385f42":"#547b4d";
  ctx.beginPath();ctx.moveTo(xx-r*.21,yy);
  ctx.quadraticCurveTo(xx-r*.13+sway,yy-tall*.82,xx+sway,yy-tall);
  ctx.quadraticCurveTo(xx+r*.24+sway,yy-tall*.47,xx+r*.22,yy);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle="#d3e0a15e";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+sway*.7,yy-tall*.55);ctx.stroke();
 }ctx.restore();
}
function drawDenBedding2D(roofOnly=false){
 if(!P)return;
 for(const site of denSites){
 if((site.z>0)!==roofOnly||!visible(site.x,site.y,135))continue;
 const x=site.x,y=site.y,cat=P.type==="cat",fox=P.type==="fox";
 ctx.save();ctx.translate(x,y);
 ctx.fillStyle="#25332a";ctx.beginPath();ctx.ellipse(0,3,55+denLevel*7,40+denLevel*4,0,0,TWO);ctx.fill();
 ctx.fillStyle=cat?"#938e75":fox?"#937448":"#615e47";
 ctx.beginPath();ctx.ellipse(0,0,43+denLevel*5,29+denLevel*3,0,0,TWO);ctx.fill();
 for(let i=0;i<12+denLevel*5;i++){
  const a=i*2.4,rad=19+(i%5)*8;
  ctx.save();ctx.translate(Math.cos(a)*rad,Math.sin(a)*rad*.7);ctx.rotate(a);
  ctx.fillStyle=cat?"#c1b09b":fox?(i%2?"#b9894d":"#cfac70"):"#9e9266";
  ctx.beginPath();ctx.ellipse(0,0,7,2,0,0,TWO);ctx.fill();ctx.restore();
 }
 if(cat){ctx.strokeStyle="#b8a17f";ctx.lineWidth=3;ctx.strokeRect(-42,-25,84,50)}
 if(!cat&&!fox){ctx.strokeStyle="#695b40";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-40,-25);ctx.lineTo(43,-25);ctx.moveTo(-40,26);ctx.lineTo(43,26);ctx.stroke()}
 if(denStash>0){ctx.fillStyle="#bba27d";ctx.fillRect(16,12,Math.min(31,8+denStash*.1),7)}
 // Shared pantry meat is physically visible in every den. Larger species
 // leave visibly larger portions; fixed positions avoid animation overhead.
 for(const [j,part] of denMeatLots.slice(0,6).entries()){
  const a=j*2.39996,r=7+Math.sqrt(Math.max(1,part.points))*1.35;
  const xx=-10+Math.cos(a)*23,yy=5+Math.sin(a)*13;
  ctx.fillStyle="#5e292d";ctx.beginPath();ctx.ellipse(xx,yy,r,r*.56,a,0,TWO);ctx.fill();
  ctx.fillStyle="#bc6258";ctx.beginPath();ctx.ellipse(xx-2,yy-2,r*.7,r*.31,a,0,TWO);ctx.fill();
 }
 // Site-specific nesting materials are visible in 2D without changing collisions.
 if(site.kind==="roof"){
  ctx.strokeStyle="#d6e4df";ctx.lineWidth=2;ctx.strokeRect(-40,-26,80,52);
  ctx.fillStyle="#71888f";for(let j=0;j<4;j++)ctx.fillRect(-39+j*22,24,14,3);
 }else if(site.kind==="ruin"||site.kind==="yard"){
  ctx.fillStyle=site.kind==="ruin"?"#837d6a":"#677d77";
  for(let j=0;j<5;j++)ctx.fillRect(-53+j*24,-37+(j%2)*6,11,7);
 }else if(site.kind==="reeds"){
  ctx.strokeStyle="#bbbf81";ctx.lineWidth=2;
  for(let j=0;j<6;j++){ctx.beginPath();ctx.moveTo(-56+j*22,26);ctx.lineTo(-48+j*22,-40-(j%3)*8);ctx.stroke();}
 }
 ctx.restore();
 }
}
function drawCarriedFood2D(){
 if(!P?.carry||P.carry.amount<=0)return;
 const dir=P.dir||0,dx=Math.cos(dir),dy=Math.sin(dir);
 ctx.save();ctx.translate(P.x+dx*P.r*1.45,P.y+dy*P.r*1.45);
 const carryZ=MOUNTAIN?.height(P.x,P.y)||0;
 if(carryZ>0)ctx.translate(VIEW.c*carryZ*.93*cameraZoom/VIEW_DET,-VIEW.a*carryZ*.93*cameraZoom/VIEW_DET);
 ctx.rotate(dir);
 const r=Math.min(13,7+Math.sqrt(P.carry.amount));
 ctx.fillStyle=P.carry.type==="berries"?"#58734c":"#592327";
 ctx.beginPath();ctx.ellipse(0,1,r+2,7,-.15,0,TWO);ctx.fill();
 ctx.fillStyle=P.carry.type==="berries"?"#b98c5e":"#bb5049";
 ctx.beginPath();ctx.ellipse(-1,-1,r,5.8,-.18,0,TWO);ctx.fill();
 ctx.fillStyle=P.carry.type==="berries"?"#d5b37b":"#e78f79";
 ctx.beginPath();ctx.ellipse(-r*.35,-3,r*.45,1.8,-.2,0,TWO);ctx.fill();
 ctx.fillStyle="#f0cdb6";ctx.beginPath();ctx.arc(r*.7,-1,2.7,0,TWO);ctx.fill();
 ctx.restore();
}
function drawItem(c){
 const pulse=Math.sin(elapsed*3+(c.phase||0))*2;
 ctx.save();ctx.translate(c.x,c.y);
 const terrainZ=MOUNTAIN?.height(c.x,c.y)||0;
 if(terrainZ>0)ctx.translate(VIEW.c*terrainZ*.93*cameraZoom/VIEW_DET,-VIEW.a*terrainZ*.93*cameraZoom/VIEW_DET);
 ctx.fillStyle="#081a1694";ctx.beginPath();ctx.ellipse(1,5,Math.max(16,(c.r||9)*1.6),8,0,0,TWO);ctx.fill();
 if(c.type==="corpse"||c.type==="bones"){
  const r=c.type==="bones"?18*(c.boneSize||1):Math.max(15,Math.min(36,(c.r||9)*1.28)),fur=species[c.animalType]?.color||"#988b78";
  const fraction=clamp(Number(c.amount)/Math.max(1,Number(c.initialAmount)||Number(c.amount)||1),0,1);
  ctx.save();ctx.rotate(c.phase||0);ctx.lineCap="round";
  if(c.type==="bones"){
   ctx.strokeStyle="#f1ebdc";ctx.lineWidth=Math.max(3,r*.13);ctx.beginPath();ctx.moveTo(-r*.9,0);ctx.lineTo(r*.8,0);
   for(let i=0;i<4;i++){const x=(-.55+i*.35)*r;for(const side of [-1,1]){ctx.moveTo(x,0);ctx.quadraticCurveTo(x+r*.13,side*r*.54,x+r*.28,side*r*.40);}}ctx.stroke();
   ctx.fillStyle="#f1ebdc";ctx.beginPath();ctx.ellipse(r*.99,0,r*.38,r*.32,0,0,TWO);ctx.fill();
   ctx.fillStyle="#3b443e";for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(r*1.07,side*r*.15,r*.08,r*.08,0,0,TWO);ctx.fill();}
  }else{
   ctx.strokeStyle=fur;ctx.lineWidth=Math.max(3,r*.20);ctx.beginPath();ctx.moveTo(-r*.9,0);ctx.quadraticCurveTo(-r*1.5,-r*.2,-r*1.65,-r*.5);ctx.stroke();
   ctx.fillStyle=fur;
   for(const side of [-1,1])for(const front of [-1,1]){ctx.beginPath();ctx.ellipse(front*r*.55,side*r*.67,r*.24,r*.46,front*.20,0,TWO);ctx.fill();}
   ctx.beginPath();ctx.ellipse(-r*.08,0,r*(.9+.17*fraction),r*.60,0,0,TWO);ctx.fill();
   ctx.fillStyle=species[c.animalType]?.belly||"#bcae99";ctx.globalAlpha=.65;ctx.beginPath();ctx.ellipse(r*.05,r*.18,r*.63,r*.23,0,0,TWO);ctx.fill();ctx.globalAlpha=1;
   ctx.fillStyle=fur;ctx.beginPath();ctx.ellipse(r*.84,-r*.07,r*.45,r*.38,0,0,TWO);ctx.fill();
   for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(r*.75,side*r*.40,r*.19,c.animalType==="rabbit"?r*.47:r*.24,side*.25,0,TWO);ctx.fill();}
   ctx.strokeStyle="#2b302b";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(r*1.02,-r*.21);ctx.lineTo(r*1.16,-r*.19);ctx.stroke();
  }
  ctx.restore();
 }else if(c.type==="meat"&&c.seaCatch==="octopus"){
  ctx.save();ctx.rotate(c.phase||0);ctx.strokeStyle="#b96266";ctx.lineWidth=6;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-10,2);ctx.bezierCurveTo(-2,-8,9,-10,12,-2);ctx.quadraticCurveTo(14,7,6,7);ctx.stroke();
  ctx.fillStyle="#ffd0b9";for(const [x,y] of [[-7,0],[-2,-3],[4,-5],[9,-4],[11,1],[10,5]]){
   ctx.beginPath();ctx.arc(x,y,1.4,0,TWO);ctx.fill();
  }
  ctx.restore();
 }else if(c.type==="meat"&&(c.seaCatch==="fish"||c.seaCatch==="crab")){
  ctx.save();ctx.rotate(c.phase||0);
  const fish=c.seaCatch==="fish";
  ctx.fillStyle=fish?"#8bd4cc":"#dd936c";
  ctx.strokeStyle="#fff5d0";ctx.lineWidth=1.45;
  ctx.beginPath();ctx.ellipse(0,-1,fish?12:10,fish?4.5:7,0,0,TWO);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-9,-1);ctx.lineTo(-17,-6);ctx.lineTo(-17,4);ctx.closePath();ctx.fill();
  if(!fish)for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(9,7*side,5,3,side*.4,0,TWO);ctx.fill();}
  ctx.fillStyle="#263846";ctx.beginPath();ctx.arc(7,-2,1.5,0,TWO);ctx.fill();ctx.restore();
 }else if(c.type==="meat"){
  ctx.fillStyle="#a75247";ctx.beginPath();ctx.ellipse(0,-2,9+pulse*.2,6,-.25,0,TWO);ctx.fill();
  ctx.fillStyle="#e8bdb0";ctx.fillRect(7,-6,9,3);
 }else{
  ctx.fillStyle="#648f66";ctx.beginPath();ctx.arc(0,0,12,0,TWO);ctx.fill();
  for(let i=0;i<4;i++){ctx.fillStyle=i%2?"#d6b17b":"#d77d5b";ctx.beginPath();ctx.arc(Math.sin(i*3)*6,Math.cos(i*2)*5,3,0,TWO);ctx.fill()}
 }
 if(P&&edibleFood(c)&&dist(P,c)<64){
  ctx.strokeStyle="#e7e1a7a6";ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,19+pulse,0,TWO);ctx.stroke();
 }
 ctx.restore();
}


function drawExtendedPlayable2D(o,r,fur,light,pace,oval,triangle,attackReach){
 const t=o.type;
 if(t==="rhino"||t==="crocodile")
  return drawStrongCreature2D({...o,type:t==="crocodile"?"giantCrocodile":"rhino"},r,fur,light,pace,oval,triangle,attackReach);
 if(t!=="penguin")return false;
 const step=Math.sin((o.steps||o.step||0)*2.5),slide=Math.max(0,Number(o.bellySlide)||0);
 const jab=Math.min(1,(Number(o.beakVisual)||0)/.18)*(.20+.80*Math.sin(elapsed*87)*Math.sin(elapsed*87));
 ctx.save();if(slide>0)ctx.scale(1+.16*Math.min(1,slide/.19),1-.28*Math.min(1,slide/.19));
 for(const side of [-1,1]){
  oval(-r*.42,side*r*.39+step*side*r*.16,r*.40,r*.26,"#e5a45f",side*.24);
  triangle([-r*.20,side*r*.42,-r*.78,side*r*.82,r*.12,side*r*.70],"#d79051");
 }
 oval(-r*.20,0,r*.88,r*.77,"#243742");
 oval(r*.10,0,r*.75,r*.65,"#31454b");
 oval(r*.48,0,r*.55,r*.48,"#f6f2e6");
 for(const side of [-1,1]){
  const flap=Math.sin((o.steps||o.step||0)*2.7+side*Math.PI)*r*.10+Math.sin(Math.PI*Math.min(1,o.flipperStrike||0))*r*.26;
  oval(-r*.17,side*r*.77+flap,r*.55,r*.22,"#1e303a",side*.30);
  oval(r*(.78+.14*jab),side*r*.23,r*.09,r*.08,"#fafcf7");
  oval(r*(.81+.14*jab),side*r*.24,r*.045,r*.05,"#111b20");
 }
 oval(r*(.65+.14*jab),0,r*.45,r*.43,"#293c45");
 oval(r*(.77+.14*jab),0,r*.24,r*.27,"#faf1d7");
 triangle([r*(.98+.14*jab),-r*.16,r*(1.42+.31*jab),0,r*(.98+.14*jab),r*.16],"#e2a156");
 ctx.restore();return true;
}
/* Separate readable top-down anatomy for the first four strong enemies. */
function drawStrongCreature2D(o,r,fur,light,pace,oval,triangle,attackReach){
 const t=o.type;
 if(t!=="alpha"&&t!=="giantSnake"&&t!=="oldBear"&&t!=="giantBoar"&&t!=="blackPanther"&&t!=="oneEyedWolf"&&t!=="whiteTiger"&&t!=="giantHyena"&&t!=="giantLion"&&t!=="giantMoose"&&t!=="giantBuffalo"&&t!=="giantCrocodile"&&t!=="giantHippo"&&t!=="giantAnaconda"&&t!=="giantLizard"&&t!=="rhino"&&t!=="giantGorilla"&&t!=="giantElephant"&&t!=="albinoWolf"&&t!=="giantEagle")return false;
 if(t==="alpha"){
  // Alpha wolf: oversized dark wolf, raised hackles, heavy paws and amber eyes.
  for(const side of [-1,1]){
   oval(-r*.62,side*r*.67+pace*side,r*.33,r*.30,"#222a32");
   oval(r*.57,side*r*.69-pace*side,r*.35,r*.31,"#28313a");
  }
  triangle([-r*.72,-r*.15,-r*1.80,-r*.43,-r*1.42,r*.22],"#20262e");
  oval(-r*.13,0,r*1.19,r*.72,"#303943");
  for(let i=0;i<7;i++)triangle([-r*.83+i*r*.25,-r*.57,-r*.72+i*r*.25,-r*(.92+(i%2)*.13),-r*.54+i*r*.25,-r*.56],"#1b222b");
  oval(r*.68,0,r*.68,r*.53,"#404a54");
  for(const side of [-1,1]){
   triangle([r*.41,side*r*.33,r*.31,side*r*.91,r*.92,side*r*.51],"#222a33");
   oval(r*.86,side*r*.24,r*.12,r*.10,"#e5aa42");
   oval(r*.89,side*r*.24,r*.045,r*.065,"#10151b");
  }
  oval(r*1.10,0,r*.34,r*.26,"#6d7476");
  oval(r*1.38,0,r*.14,r*.13,"#171b20");
 }else if(t==="giantEagle"){
  const flap=Math.sin((o.step||0)*2.4),spread=.9+.16*flap;
  oval(-r*.20,0,r*.88,r*.38,fur);oval(r*.65,0,r*.45,r*.36,light);
  for(const side of [-1,1]){
   triangle([-r*.4,side*r*.22,-r*.96,side*r*2.15*spread,r*.48,side*r*1.35*spread],side<0?"#59452f":"#8e6e48");
   for(let k=0;k<5;k++)triangle([(-.78+k*.26)*r,side*r*1.30*spread,(-1.05+k*.25)*r,side*r*(2.0+(.22*(k%2)))*spread,(-.59+k*.24)*r,side*r*1.40*spread],"#493a2d");
   oval(r*.96,side*r*.18,r*.08,r*.09,"#f0d795");
  }
  for(let k=-2;k<=2;k++)triangle([-r*.84,k*r*.14,-r*1.75,k*r*.25,-r*.95,(k+.5)*r*.16],"#a39070");
  triangle([r*1.03,-r*.12,r*1.50,0,r*1.03,r*.12],"#e8bd65");
  for(const side of [-1,1])for(let k=0;k<3;k++)triangle([r*.32,side*r*.18,r*.53+k*r*.10,side*r*.30,r*.50,side*r*.08],"#dfbd71");
 }else if(t==="giantGorilla"){
  for(const side of [-1,1]){oval(-r*.2,side*r*.83+pace*side,r*.4,r*.61,"#30332f");oval(r*.72,side*r*.81,r*.48,r*.38,fur);}
  oval(-r*.26,0,r*1.25,r*.91,fur);oval(r*.55,0,r*.89,r*.78,light);
  for(const side of [-1,1]){oval(r*.1,side*r*.99,r*.55,r*.29,fur);oval(r*1.06,side*r*.28,r*.12,r*.10,"#252827");}
  oval(r*1.19,0,r*.44,r*.40,"#8d8076");oval(r*1.41,0,r*.24,r*.19,"#35332f");
  if(o.rock){const c=Math.cos(o.dir||0),s=Math.sin(o.dir||0),dx=o.rock.x-o.x,dy=o.rock.y-o.y;oval(dx*c+dy*s,-dx*s+dy*c,12,12,"#b5aa9b");}
 }else if(t==="giantElephant"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.68,side*r*.7+pace*side,r*.42,r*.42,"#6b716d");
  oval(-r*.21,0,r*1.47,r*1.04,fur);oval(r*.78,0,r*.96,r*.87,light);
  for(const side of [-1,1]){oval(r*.88,side*r*.89,r*.56,r*.62,"#777d79");oval(r*1.14,side*r*.45,r*.12,r*.12,"#323936");triangle([r*1.31,side*r*.3,r*2.18,side*r*.47,r*1.45,side*r*.08],"#e9e0cc");}
  for(let k=0;k<6;k++)oval(r*(1.35+k*.18),Math.sin(k*.5)*r*.10,r*(.32-k*.035),r*(.28-k*.03),fur);
 }else if(t==="albinoWolf"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.63,side*r*.45+pace*side,r*.25,r*.27,"#cdd0c7");
  oval(-r*.19,0,r*1.22,r*.59,fur);oval(r*.74,0,r*.67,r*.48,light);
  for(const side of [-1,1]){triangle([r*.49,side*r*.33,r*.32,side*r*.88,r*.89,side*r*.46],fur);oval(r*1.06,side*r*.29,r*.12,r*.10,"#cf9e9e");oval(r*1.09,side*r*.3,r*.055,r*.055,"#9e4c55");}
  oval(r*1.24,0,r*.42,r*.24,light);oval(-r*1.4,0,r*.7,r*.2,fur);
 }else if(t==="giantLizard"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.57,side*r*.73+pace*side,r*.40,r*.24,"#52644e");
  for(let i=0;i<8;i++)triangle([(-1.35+i*.28)*r,-r*.50,(-1.20+i*.28)*r,-r*.87,(-1.02+i*.28)*r,-r*.48],"#364d3a");
  oval(-r*.26,0,r*1.25,r*.65,fur);oval(r*.70,0,r*.75,r*.48,fur);oval(r*1.32,0,r*.65,r*.34,light);
  for(let i=0;i<7;i++)oval(-r*(1.08+i*.25),Math.sin(i*.7+(o.step||0)*.15)*r*.18,r*(.34-i*.025),r*(.26-i*.022),i%2?"#536c50":"#8c966c");
  for(const side of [-1,1]){oval(r*1.43,side*r*.27,r*.13,r*.09,"#d8bc75");oval(r*1.46,side*r*.28,r*.06,r*.06,"#1c2b23");}
  if(attackReach>.1)triangle([r*1.72,0,r*2.02,-r*.09,r*1.91,0,r*2.02,r*.09],"#c67576");
 }else if(t==="rhino"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.66,side*r*.62+pace*side,r*.36,r*.34,"#66615b");
  oval(-r*.21,0,r*1.36,r*.89,fur);oval(r*.66,0,r*.98,r*.79,"#68645f");oval(r*1.35,0,r*.66,r*.57,light);
  for(const side of [-1,1]){oval(r*.72,side*r*.64,r*.24,r*.21,fur);oval(r*1.23,side*r*.47,r*.10,r*.09,"#282723");}
  triangle([r*1.35,-r*.21,r*(2.13+Math.min(1,o.hornCharge||0)*.22),-r*.10,r*1.50,r*.09],"#e7dbbf");
  triangle([r*.95,-r*.23,r*1.36,-r*.10,r*1.06,r*.10],"#c9bda7");
  oval(-r*1.50,0,r*.37,r*.15,"#66615b");
 }else if(t==="giantCrocodile"){
  for(let k=0;k<7;k++)triangle([-r*(1.1+k*.26),-r*.24,-r*(1.28+k*.28),0,-r*(1.1+k*.26),r*.24],k%2?"#395a45":"#60795a");
  for(const side of [-1,1])for(const x of [-.57,.48])oval(r*x,side*r*.75+pace*side,r*.31,r*.25,"#405849");
  oval(-r*.17,0,r*1.35,r*.73,fur);for(let k=-3;k<=3;k++)oval(r*k*.25,-r*.25,r*.11,r*.10,"#314d3b");
  oval(r*1.02,0,r*.88,r*.43,fur);oval(r*1.65,0,r*.46,r*.36,light);
   if((o.jawSnap||0)>0||(o.deathRollPose||0)>0)oval(r*1.60,0,r*.42,r*.18,"#452d2a");
  for(const side of [-1,1]){oval(r*1.10,side*r*.31,r*.12,r*.10,"#f0cf87");oval(r*1.12,side*r*.31,r*.045,r*.07,"#14251d");}
  for(let k=-3;k<=3;k++)triangle([r*1.62,k*r*.09,r*1.90,k*r*.09+r*.04,r*1.68,k*r*.09+r*.08],"#e9dfc0");
 }else if(t==="giantHippo"){
  for(const side of [-1,1])for(const x of [-.64,.53])oval(r*x,side*r*.73+pace*side,r*.36,r*.34,"#60535a");
  oval(-r*.22,0,r*1.32,r*.94,fur);oval(r*.68,0,r*.82,r*.79,"#88747c");
  oval(r*1.35,0,r*.78,r*.61,light);oval(r*1.78,0,r*.45,r*.37,"#8e7d81");
  for(const side of [-1,1]){oval(r*.85,side*r*.65,r*.19,r*.22,fur);oval(r*1.19,side*r*.53,r*.12,r*.12,"#302b30");oval(r*1.72,side*r*.22,r*.12,r*.12,"#4d3d40");}
  if(attackReach>.1)oval(r*1.64,r*.11,r*.55,r*.15,"#422d32");
 }else if(t==="giantAnaconda"){
  for(let i=0;i<13;i++){const q=i/12;oval(-r*2.5+q*r*3.4,Math.sin(q*9+(o.step||0)*.28)*r*.49,r*(.25+.14*Math.sin(q*Math.PI)),r*(.24+.12*Math.sin(q*Math.PI)),i%3?"#3d705c":"#9cae7e");}
  oval(r*1.08,0,r*.65,r*.45,fur);oval(r*1.51,0,r*.50,r*.34,light);
  for(const side of [-1,1]){oval(r*1.26,side*r*.28,r*.12,r*.10,"#e3d390");oval(r*1.28,side*r*.28,r*.05,r*.06,"#172b22");}
  triangle([r*1.86,0,r*2.18,-r*.10,r*2.06,0,r*2.18,r*.10],"#d37d81");
 }else if(t==="giantSnake"){
  for(let i=0;i<8;i++)oval(-r*1.76+i*r*.34,Math.sin(i*.76+(o.step||0)*.21)*r*.29,r*(.14+.07*i),r*(.16+.055*i),i%2?fur:"#365e47",Math.sin(i*.8)*.25);
  oval(r*.74,0,r*.63,r*.45,fur);oval(r*1.21,0,r*.47,r*.36,light);
  for(const side of [-1,1]){oval(r*1.04,side*r*.28,r*.11,r*.09,"#ffdf88");oval(r*1.08,side*r*.28,r*.04,r*.07,"#172620");}
  triangle([r*1.54,0,r*1.96,-r*.13,r*1.8,0,r*1.96,r*.13],"#c97078");
  if(attackReach>.1)oval(r*1.48,r*.12,r*.35,r*.10,"#21362b");
 }else if(t==="oldBear"){
  const lift=window.WildDodgeCounter?.pawLift(o)||0;
  for(const side of [-1,1])for(const x of [-.67,.60])if(side!==-1||x<0||!lift)oval(r*x,side*r*.68+pace*side,r*.34,r*.38,"#473b32");
  oval(-r*.08,0,r*1.15,r*.89,fur);oval(r*.32,0,r*.77,r*.77,"#503d32");oval(r*.88,0,r*.65,r*.61,fur);
  for(const side of [-1,1]){oval(r*.61,side*r*.57,r*.24,r*.22,fur);oval(r*1.02,side*r*.33,r*.075,r*.09,"#f4c58d");}
  oval(r*1.38,0,r*.38,r*.33,light);oval(r*1.68,0,r*.13,r*.11,"#251c1a");
  for(const side of [-1,1])for(let k=0;k<3;k++)triangle([r*.82,side*r*(.62+k*.13),r*1.05,side*r*(.71+k*.13),r*.98,side*r*(.54+k*.13)],"#e7d9b7");
  if(lift){ctx.save();ctx.translate(r*.46,-r*.45);ctx.rotate(-lift*.96);oval(r*.48,0,r*.65,r*.29,fur);oval(r*.98,0,r*.39,r*.32,"#765747");
   for(let i=-1;i<=1;i++)triangle([r*1.19,i*r*.14-r*.04,r*1.55,i*r*.14-r*.10,r*1.19,i*r*.14+r*.07],"#f1dfb7");ctx.restore()}
 }else if(t==="giantBoar"){
  for(const side of [-1,1])for(const x of [-.62,.57])oval(r*(x+(x>0?(window.WildDodgeCounter?.scrape(o,side)||0)*.43:0)),side*r*.61+pace*side,r*.32,r*.37,"#3f332c");
  for(let k=0;k<8;k++)triangle([r*(-.85+k*.24),-r*.62,r*(-.74+k*.24),-r*.98,r*(-.58+k*.24),-r*.65],"#44382d");
  oval(-r*.10,0,r*1.17,r*.80,fur);oval(r*.77,0,r*.68,r*.59,"#655146");
  oval(r*1.31,0,r*.36,r*.41,light);oval(r*1.52,-r*.12,r*.08,r*.08,"#42342e");oval(r*1.52,r*.12,r*.08,r*.08,"#42342e");
  for(const side of [-1,1])triangle([r*.94,side*r*.36,r*1.38,side*r*.82,r*1.32,side*r*.18],"#f5e5bc");
 }else if(t==="oneEyedWolf"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.62,side*r*.45+pace*side,r*.23,r*.25,"#555a5e");
  oval(-r*.15,0,r*1.10,r*.55,fur);oval(r*.70,0,r*.58,r*.49,"#858581");
  for(const side of [-1,1])triangle([r*.43,side*r*.30,r*.37,side*r*.83,r*.81,side*r*.39],"#656a6b");
  oval(r*1.10,0,r*.37,r*.24,light);
  oval(r*.93,-r*.28,r*.12,r*.09,"#e4d3ab");oval(r*.93,r*.28,r*.12,r*.09,"#e4d3ab");
  oval(r*.96,-r*.28,r*.05,r*.05,"#25292c");
  triangle([r*.66,r*.14,r*1.18,r*.40,r*1.12,r*.47,r*.60,r*.21],"#b89b91");
  oval(-r*1.15,0,r*.55,r*.19,"#4b5055");
 }else if(t==="whiteTiger"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.60,side*r*.49+pace*side,r*.27,r*.29,"#ddd8cb");
  oval(-r*.12,0,r*1.20,r*.75,fur);oval(r*.62,0,r*.72,r*.62,light);
  for(let k=-3;k<=3;k++)for(const side of [-1,1])
   triangle([k*r*.26,side*r*.70,(k+.24)*r*.26,side*r*.30,(k+.54)*r*.26,side*r*.68],"#3c4649");
  for(const side of [-1,1]){oval(r*.78,side*r*.46,r*.24,r*.23,fur);oval(r*1.12,side*r*.31,r*.13,r*.11,"#d5b56e");}
  oval(r*1.25,0,r*.40,r*.32,light);oval(r*1.57,0,r*.15,r*.11,"#554e49");
  ctx.strokeStyle="#ece7d9";ctx.lineWidth=r*.18;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(-r*1.05,0);ctx.bezierCurveTo(-r*1.48,-r*.67,-r*1.93,r*.59,-r*2.20,r*.02);ctx.stroke();
  for(let i=0;i<3;i++)oval(-r*(1.31+i*.32),Math.sin(i)*r*.18,r*.11,r*.16,"#353e40");
 }else if(t==="giantLion"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.62,side*r*.52+pace*side,r*.28,r*.31,"#b48a50");
  oval(-r*.2,0,r*1.14,r*.68,fur);oval(r*.60,0,r*.88,r*.91,"#8b6037");
  for(let i=0;i<12;i++){const a=i*TWO/12;triangle([r*.60+Math.cos(a)*r*.75,Math.sin(a)*r*.78,r*.60+Math.cos(a+.2)*r*1.15,Math.sin(a+.2)*r*1.11,r*.60+Math.cos(a+.4)*r*.75,Math.sin(a+.4)*r*.78],"#9c6a37");}
  oval(r*1.03,0,r*.56,r*.45,fur);oval(r*1.40,0,r*.36,r*.26,light);
  for(const side of [-1,1]){oval(r*1.04,side*r*.30,r*.10,r*.10,"#f5d29a");triangle([r*.78,side*r*.40,r*.84,side*r*.70,r*1.05,side*r*.44],fur);}
  ctx.strokeStyle="#b88b4b";ctx.lineWidth=r*.18;ctx.beginPath();ctx.moveTo(-r*1.05,0);ctx.bezierCurveTo(-r*1.8,-r*.5,-r*1.75,r*.7,-r*2.12,r*.18);ctx.stroke();
 }else if(t==="giantMoose"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.70,side*r*.50+pace*side,r*.23,r*.27,"#46372f");
  oval(-r*.20,0,r*1.32,r*.72,fur);oval(r*.70,0,r*.59,r*.49,light);oval(r*1.25,0,r*.63,r*.32,fur);
  for(const side of [-1,1]){triangle([r*.70,side*r*.31,r*.50,side*r*1.30,r*.93,side*r*1.14,r*1.08,side*r*.40],"#d4b989");
   for(let k=0;k<3;k++)triangle([r*(.60+k*.18),side*r*(.83+k*.10),r*(.49+k*.18),side*r*1.42,r*(.72+k*.18),side*r*(.94+k*.10)],"#d4b989");
   oval(r*1.12,side*r*.22,r*.08,r*.08,"#221d1b");}
 }else if(t==="giantBuffalo"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.66,side*r*.57+pace*side,r*.32,r*.34,"#3b302b");
  oval(-r*.25,0,r*1.25,r*.82,fur);oval(r*.42,0,r*1.02,r*1.02,"#49372d");oval(r*1.18,0,r*.70,r*.63,fur);
  for(let i=0;i<8;i++)triangle([(-.75+i*.24)*r,-r*.72,(-.65+i*.24)*r,-r*1.04,(-.49+i*.24)*r,-r*.69],"#3d3028");
  for(const side of [-1,1]){triangle([r*.92,side*r*.36,r*1.10,side*r*1.10,r*1.47,side*r*.94,r*1.24,side*r*.40],"#e3d4ad");oval(r*1.31,side*r*.29,r*.10,r*.09,"#e5c98d");}
  oval(r*1.53,0,r*.40,r*.34,light);
 }else if(t==="giantHyena"){
  for(const side of [-1,1])for(const front of [-1,1])oval(front*r*.61,side*r*.47+pace*side,r*.25,r*.29,"#74684f");
  oval(-r*.30,0,r*.83,r*.50,fur);oval(r*.31,0,r*.93,r*.75,"#98805d");
  for(let k=0;k<8;k++)triangle([(-.77+k*.23)*r,-r*.44,(-.67+k*.23)*r,-r*.87,(-.54+k*.23)*r,-r*.43],"#4d483b");
  for(const side of [-1,1])triangle([r*.67,side*r*.35,r*.69,side*r*.86,r*.96,side*r*.36],"#554c3c");
  oval(r*1.00,0,r*.49,r*.39,fur);oval(r*1.40,0,r*.41,r*.31,light);
  for(const side of [-1,1])oval(r*1.10,side*r*.25,r*.10,r*.09,"#f0d392");
  oval(-r*1.26,0,r*.49,r*.18,"#4a463c");
 }else{
  for(const side of [-1,1])for(const x of [-.62,.48])oval(r*x,side*r*.43+pace*side,r*.22,r*.29,fur);
  ctx.strokeStyle=fur;ctx.lineWidth=r*.20;ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(-r*.94,0);ctx.bezierCurveTo(-r*1.55,-r*.76,-r*1.86,r*.66,-r*2.28,r*.03);ctx.stroke();
  oval(-r*.18,0,r*1.17,r*.43,fur);oval(r*.68,0,r*.51,r*.44,fur);
  for(const side of [-1,1]){triangle([r*.42,side*r*.31,r*.50,side*r*.90,r*.79,side*r*.38],fur);oval(r*.91,side*r*.23,r*.12,r*.10,"#f6d58e");}
  oval(r*1.17,0,r*.32,r*.20,light);oval(r*1.43,0,r*.12,r*.09,"#171d1d");
 }
 return true;
}

// Distinct silhouettes for the new small fauna. All geometry uses the existing Canvas2D camera.
function drawOrdinaryCreature2D(o,r,fur,belly,pace,oval,triangle){
 const t=o.type;
 if(t==="snake"){
  ctx.strokeStyle=fur;ctx.lineCap="round";ctx.lineWidth=r*.77;
  ctx.beginPath();ctx.moveTo(-r*1.9,r*.55);
  ctx.bezierCurveTo(-r*.8,-r*.85,-r*.3,r*1.07,r*.46,r*.12);
  ctx.bezierCurveTo(r*.79,-r*.35,r*1.15,-r*.18,r*1.21,-r*.1);ctx.stroke();
  oval(r*.95,-r*.09,r*.44,r*.33,fur);
  oval(r*1.12,-r*.25,r*.09,r*.10,"#f3d698");oval(r*1.14,-r*.25,r*.035,r*.08,"#1e261f");
  ctx.strokeStyle="#c87b6b";ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(r*1.33,0);ctx.lineTo(r*1.63,0);ctx.moveTo(r*1.51,0);ctx.lineTo(r*1.67,-r*.12);ctx.stroke();
 }else if(t==="frog"){
  for(const sign of [-1,1]){
   oval(-r*.55,sign*r*.65,r*.41,r*.30,fur,sign*.24);
   oval(-r*.88,sign*r*.87+pace*sign,r*.38,r*.18,belly,sign*.20);
   oval(r*.54,sign*r*.44,r*.23,r*.22,fur);
  }
  oval(-r*.05,0,r*.93,r*.65,fur);oval(r*.53,0,r*.57,r*.55,fur);
  for(const sign of [-1,1]){
   oval(r*.74,sign*r*.41,r*.18,r*.21,"#d6eabd");
   oval(r*.79,sign*r*.43,r*.075,r*.12,"#1f3425");
  }
  ctx.strokeStyle="#355f35";ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(r*.79,0,r*.26,.15,Math.PI-.15);ctx.stroke();
 }else if(t==="crow"){
  oval(-r*.22,0,r*.87,r*.50,fur);
  for(const sign of [-1,1])oval(-r*.36,sign*r*.29+pace*.14,r*.68,r*.21,"#4e5865",sign*.31);
  triangle([-r*.8,0,-r*1.55,-r*.37,-r*1.41,r*.34],fur);
  oval(r*.58,0,r*.42,r*.39,fur);
  triangle([r*.86,-r*.13,r*1.35,-r*.08,r*.86,r*.17],"#353a40");
  oval(r*.65,-r*.19,r*.10,r*.10,"#c8d1c7");oval(r*.66,-r*.19,r*.045,r*.06,"#1a2121");
 }else if(t==="weasel"){
  ctx.strokeStyle=fur;ctx.lineWidth=r*.20;ctx.beginPath();
  ctx.moveTo(-r*1.03,.0);ctx.bezierCurveTo(-r*1.55,-r*.55,-r*1.8,r*.28,-r*2.17,r*.04);ctx.stroke();
  for(const sign of [-1,1])for(const px of [-.69,.55])oval(px*r,sign*r*.42+pace*sign,r*.15,r*.20,"#6b543b");
  oval(-r*.1,0,r*1.25,r*.40,fur);oval(r*.75,0,r*.41,r*.32,fur);
  oval(r*.68,-r*.19,r*.12,r*.09,"#171f1c");triangle([r*.97,-r*.13,r*1.29,0,r*.97,r*.13],belly);
 }else if(t==="raccoonDog"){
  oval(-r*1.18,0,r*.56,r*.48,"#685d4c");
  for(const sign of [-1,1])for(const px of [-.59,.53])oval(px*r,sign*r*.58+pace*sign,r*.23,r*.31,"#413d38");
  oval(-r*.13,0,r*1.10,r*.73,fur);oval(r*.79,0,r*.56,r*.51,fur);
  for(const sign of [-1,1]){
   oval(r*.95,sign*r*.27,r*.33,r*.23,"#403d38",sign*.22);
   triangle([r*.58,sign*r*.32,r*.65,sign*r*.73,r*.97,sign*r*.42],"#4a4540");
   oval(r*.98,sign*r*.25,r*.08,r*.07,"#e8e1d6");
  }
  oval(r*1.24,0,r*.25,r*.20,"#39342f");
 }else if(t==="deer"){
  for(const sign of [-1,1])for(const px of [-.55,.48]){
   const x=r*px,y=sign*r*.40+pace*sign;
   oval(x,y,r*.15,r*.56,fur);oval(x-r*.06,y+sign*r*.39,r*.21,r*.13,"#3e3833");
  }
  oval(-r*.1,0,r*1.06,r*.49,fur);oval(r*.82,0,r*.54,r*.34,fur);
  triangle([r*.92,-r*.25,r*1.52,-r*.13,r*1.02,r*.21],belly);
  for(const sign of [-1,1]){
   triangle([r*.58,sign*r*.21,r*.48,sign*r*.70,r*.87,sign*r*.39],fur);
   ctx.strokeStyle="#c2aa83";ctx.lineWidth=r*.085;ctx.lineCap="round";ctx.beginPath();
   ctx.moveTo(r*.66,sign*r*.36);ctx.lineTo(r*.39,sign*r*1.09);
   ctx.lineTo(r*.06,sign*r*1.34);ctx.moveTo(r*.37,sign*r*1.10);
   ctx.lineTo(r*.60,sign*r*1.41);ctx.stroke();
   oval(r*1.06,sign*r*.10,r*.09,r*.08,"#222323");
  }
  oval(r*1.42,0,r*.12,r*.10,"#3c3330");
 }else return false;
 return true;
}


/* Accurate-to-silhouette procedural 2D forms for the three new playable species.
 * All features are actual geometric details: no sprites or external images. */
function drawRarePlayer2D(o,r,fur,light,pace,oval,triangle){
 const t=o.type;if(!["manul","tibetanFox","shoebill"].includes(t))return false;
 const line=(points,color,width=1.5)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.lineJoin="round";
  ctx.beginPath();ctx.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.stroke();
 };
 if(t==="manul"){
  // Pallas's cat: very short legs, thick frosted fur, round eyes and low-set ears.
  for(let k=4;k>=0;k--){
   const x=-r*(1.01+k*.34),band=k%2?"#6c6f6b":"#c8c5b8";
   oval(x,Math.sin(k*.7)*r*.10,r*(.37-k*.034),r*(.25-k*.02),band,-.12);
  }
  for(const side of [-1,1])for(const front of [-1,1])
   oval(front*r*.55,side*r*.53+pace*side*.20,r*.21,r*.18,"#77776f");
  oval(-r*.21,0,r*1.30,r*.73,fur);
  for(let k=0;k<14;k++){
   const x=-r*.95+k*r*.145;
   triangle([x,-r*.60,x+r*.07,-r*(.78+(k%3)*.055),x+r*.23,-r*.57],k%3?"#c8c5b7":"#8d9088");
   triangle([x,r*.60,x+r*.12,r*(.82+(k%3)*.03),x+r*.23,r*.58],k%2?"#d0cbbd":"#96998f");
  }
  oval(r*.46,0,r*.82,r*.73,"#a4a49d"); // broad face
  oval(r*.56,0,r*.66,r*.63,"#d4d0c3");
  for(const side of [-1,1]){
   oval(r*.22,side*r*.68,r*.20,r*.22,"#8c857b");
   oval(r*.22,side*r*.72,r*.11,r*.12,"#a8948d");
   oval(r*.74,side*r*.25,r*.15,r*.17,"#dcbf71");
   oval(r*.78,side*r*.25,r*.082,r*.090,"#1c221e"); // round pupils
   line([r*.50,side*r*.18,r*.30,side*r*.36],"#545c59",2);
   line([r*.40,side*r*.42,r*.18,side*r*.53],"#626863",1.4);
   for(let j=0;j<3;j++)line([r*.98,side*r*.09,r*(1.30+j*.14),side*r*(.12+j*.12)],"#e9e7dc",.85);
  }
  triangle([r*1.05,-r*.08,r*1.18,0,r*1.05,r*.08],"#8e6d70");
  line([r*.98,0,r*.80,r*.12],"#5b5651",1.2);
 }else if(t==="tibetanFox"){
  // Tibetan sand fox: wide, nearly rectangular cheeks, narrow eyes, thick sand coat.
  for(let k=5;k>=0;k--){
   const x=-r*(1.04+k*.29);
   oval(x,Math.sin(k*.4)*r*.10,r*(.30-k*.027),r*(.22-k*.016),k%2?"#c1a68a":"#e0c8a6");
  }
  for(const side of [-1,1])for(const front of [-1,1])
   oval(front*r*.59,side*r*.53+pace*side*.22,r*.19,r*.25,"#8b7565");
  oval(-r*.22,0,r*1.18,r*.56,"#b9a18b");
  oval(r*.22,0,r*.90,r*.42,"#e4d1b9");
  for(let j=0;j<10;j++)triangle([-r*.96+j*r*.21,-r*.5,-r*.87+j*r*.21,-r*.68,-r*.74+j*r*.21,-r*.52],j%2?"#ccb59c":"#a78d7c");
  for(const side of [-1,1]){
   triangle([r*.30,side*r*.38,r*.23,side*r*.88,r*.68,side*r*.45],"#82756d");
   triangle([r*.39,side*r*.48,r*.31,side*r*.73,r*.54,side*r*.49],"#dfbaa7");
   oval(r*.78,side*r*.34,r*.51,r*.27,"#9c958b");
   oval(r*.97,side*r*.37,r*.45,r*.26,"#eee4d4");
   oval(r*.90,side*r*.10,r*.20,r*.12,"#ded2c1");
   oval(r*1.01,side*r*.15,r*.11,r*.055,"#282c2b",side*.13); // narrow gaze
   line([r*.81,side*r*.20,r*1.17,side*r*.21],"#6d6761",1.6);
  }
  // The squared broad cheek line is defining (not a standard pointed fox head).
  triangle([r*.95,-r*.53,r*1.51,-r*.39,r*1.51,r*.39,r*.95,r*.53],"#e5d5be");
  oval(r*1.48,0,r*.18,r*.16,"#4d443e");
  line([r*1.17,r*.20,r*1.4,r*.12],"#867a70",1.1);
 }else{
  // Shoebill: rigid upright stance, elongated legs, giant hooked shoe-shaped bill.
  const strikeSwing=Math.sin(Math.PI*Math.min(1,Math.max(0,(o.shoebillSwingTime||0)/.35)));
  const neckSweep=(o.shoebillSwingDir||1)*strikeSwing*r*.35;
  // Bill stays rigid, head and beak move as one unit instead of stretching apart.
  const thrust=o.beakVisual>0?.06+strikeSwing*.10:0,flap=o.jumpTime>0||o.pounceTime>0;
  for(const side of [-1,1]){
   line([-r*.25,side*r*.12,-r*.56,side*r*(.94+Math.sin((o.steps||0)*.7)*.1)],"#8b8e83",r*.14);
   for(let toe=-1;toe<=1;toe++)
    line([-r*.56,side*r*.92,-r*(.78+toe*.08),side*r*(.97+toe*.14)],"#6b7978",r*.085);
  }
  triangle([-r*1.18,-r*.28,-r*1.63,0,-r*1.16,r*.31],"#58686c");
  oval(-r*.17,0,r*.84,r*.57,fur);
  for(const side of [-1,1]){
   oval(-r*.36,side*r*(flap?.75:.36),r*(flap?.98:.72),r*(flap?.37:.21),"#687982",side*.14);
   for(let k=0;k<5;k++)line([-r*.80+k*r*.15,side*r*.40,-r*1.12+k*r*.13,side*r*(flap?1.01:.64)],"#9ba8aa",1.2);
  }
  ctx.save();ctx.translate(r*(o.beakVisual>0?.06+strikeSwing*.10:0),0);
  oval(r*.55,neckSweep*.35,r*.41,r*.44,"#87969b"); // head-neck joint, one facial transform
  oval(r*.88+strikeSwing*r*.14,neckSweep,r*.35,r*.32,"#a0adb0");
  for(const side of [-1,1]){oval(r*.85+strikeSwing*r*.14,side*r*.26+neckSweep,r*.09,r*.085,"#efd396");oval(r*.88+strikeSwing*r*.14,side*r*.26+neckSweep,r*.043,r*.045,"#161c1d");}
  // Oversized shoe bill with thick upper ridge and a sharply hooked tip.
  triangle([r*1.03,-r*.38+neckSweep,r*(1.92+thrust),-r*.35+neckSweep,r*(2.10+thrust),neckSweep,r*(1.90+thrust),r*.35+neckSweep,r*1.03,r*.38+neckSweep],"#c3bb98");
  oval(r*(1.47+thrust),neckSweep,r*.49,r*.35,"#b7b299");
  line([r*1.16,-r*.18+neckSweep,r*(1.96+thrust),-r*.15+neckSweep],"#827f6b",r*.042);
  triangle([r*(2.02+thrust),-r*.11+neckSweep,r*(2.21+thrust),neckSweep,r*(2.02+thrust),r*.12+neckSweep],"#625e54");
  oval(r*(1.44+thrust),-r*.24+neckSweep,r*.045,r*.035,"#4a514b");
  for(let k=0;k<3;k++)triangle([r*.31,-r*.24+k*r*.12,r*.42,-r*.48+k*r*.12,r*.58,-r*.28+k*r*.12],"#bdc7bf");
  ctx.restore();
 }
 return true;
}

function drawPlayableFrog2D(o,r,fur,light,pace,oval,triangle){
 if(o.type!=="giantTreeFrog"&&o.type!=="pacmanFrog")return false;
 const tree=o.type==="giantTreeFrog",motion=Math.min(1,Math.hypot(o.vx||0,o.vy||0)/145);
 const hind=motion*Math.sin((o.frogHopPhase||0)*Math.PI*2),lunge=(o.frogSlamPose||0)*r*.14;
 for(const side of [-1,1]){
  oval(-r*.66,side*r*.59,r*.56,r*.38,tree?"#36985b":"#646b35",side*.24);
  oval(-r*.88+hind*r*.16,side*r*.79,r*.46,r*.22,fur);
  for(let toe=-1;toe<=1;toe++)oval(-r*1.20+toe*r*.13,side*r*(.79+.10*Math.abs(toe)),r*(tree?.17:.14),r*.10,tree?"#b6dc85":"#b4a16d");
  oval(r*.62,side*r*.61,r*.33,r*.24,fur);
 }
 oval(-r*.06-lunge,0,r*(tree?1.15:1.18),r*(tree?.86:1.07),fur);
 oval(r*.21,0,r*(tree?.80:1.02),r*(tree?.61:.74),light);
 for(let i=0;i<(tree?15:22);i++){
  const a=i*2.399,dx=Math.cos(a)*r*.78,dy=Math.sin(a)*r*(tree?.56:.74);
  oval(dx-r*.10,dy,r*(tree?.075:.10),r*(tree?.052:.075),tree?"#338e64":i%3?"#5b6431":"#b78a47");
 }
 for(const side of [-1,1]){
  oval(r*.55,side*r*(tree?.56:.69),r*(tree?.32:.33),r*.34,tree?"#53a75b":"#6e743e");
  oval(r*.69,side*r*(tree?.56:.69),r*.19,r*.23,"#e5dba7");
  oval(r*.80,side*r*(tree?.56:.69),r*.082,r*.13,"#18201c");
  if(!tree)triangle([r*.37,side*r*.81,r*.58,side*r*1.16,r*.75,side*r*.79],"#62583b");
 }
 ctx.strokeStyle=tree?"#337b4f":"#544333";ctx.lineWidth=r*.065;ctx.beginPath();
 ctx.moveTo(r*.40,-r*.38);ctx.quadraticCurveTo(r*1.30,0,r*.42,r*.38);ctx.stroke();
 const tongue=Math.max(0,Math.min(1,Number(o.frogTonguePose)||0));
 if(tongue>0){
  const reach=r*tongue*(tree?5.8:4.2);
  ctx.strokeStyle="#ca7780";ctx.lineWidth=Math.max(3,r*.13);ctx.lineCap="round";ctx.beginPath();
  ctx.moveTo(r*.94,0);ctx.quadraticCurveTo(r*1.1+reach*.45,-r*.12,r*.95+reach,0);ctx.stroke();
  oval(r*.95+reach,0,r*.18,r*.14,"#df9296");
 }
 return true;
}
// Canvas2D fallback for the same colossal one-eyed 3D original; no UI changes.
function drawWorldEnd2D(o){
 const r=Math.max(80,Math.min(345,Number(o.r)||345)),dir=Number(o.dir)||0,x=o.x,y=o.y;
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const t=elapsed,cz=MOUNTAIN?.height(x,y)||0;
 const form=clamp(Number(o.worldEndForm)||0,0,5),feed=o.worldEndFeeding;
 ctx.save();ctx.translate(x,y);ctx.scale(1+form*.055,1+form*.055);
 if(cz>0)ctx.translate(VIEW.c*cz*.93*cameraZoom/VIEW_DET,-VIEW.a*cz*.93*cameraZoom/VIEW_DET);
 ctx.fillStyle="#071011aa";ctx.beginPath();ctx.ellipse(0,r*.35,r*1.21,r*.73,0,0,TWO);ctx.fill();
 for(let i=0,n=10+form;i<n;i++){
  const a=dir+i*TWO/n,ca=Math.cos(a),sa=Math.sin(a);
  const wave=Math.sin(t*(1.45+i%3*.22)+i*1.31),length=r*(1.36+wave*.25+form*.035);
  const points=[];
  for(let j=0;j<=8;j++){const f=j/8,reach=r*.57+length*f,side=r*Math.sin(t*(1.5+i%3*.23)+i-f*5.0)*.30*Math.sin(f*Math.PI);
   points.push([ca*reach-sa*side,sa*reach+ca*side,r*(.009+(.10+(i%3)*.014)*Math.pow(1-f,1.09))]);}
  const edge=(j,k)=>{const p=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(8,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
   ctx.lineTo(p[0]-dy/d*p[2]*k,p[1]+dx/d*p[2]*k);};
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let j=0;j<=8;j++)edge(j,1);for(let j=8;j>=0;j--)edge(j,-1);
  ctx.closePath();ctx.fillStyle=i%2?"#291b30":"#1c1726";ctx.fill();
  ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let j=1;j<=7;j++)edge(j,.47);
  ctx.lineWidth=r*.012;ctx.strokeStyle=i%2?"#654765":"#513d59";ctx.stroke();
 }
 for(let i=0,n=28+form*2;i<n;i++){const a=i*TWO/n+dir+Math.sin(i*12.7)*.05,len=1.02+(i%5)*.116;
  ctx.beginPath();ctx.moveTo(Math.cos(a-.10)*r*.7,Math.sin(a-.10)*r*.7);
  ctx.lineTo(Math.cos(a)*r*len,Math.sin(a)*r*len);
  ctx.lineTo(Math.cos(a+.10)*r*.7,Math.sin(a+.10)*r*.7);ctx.closePath();
  ctx.fillStyle=i%2?"#47344c":"#271d31";ctx.fill();ctx.strokeStyle=i%3?"#59435b":"#77617a";ctx.lineWidth=r*.008;ctx.stroke();
 }
 ctx.fillStyle="#030307";ctx.beginPath();ctx.ellipse(0,0,r*.99,r*.85,dir,0,TWO);ctx.fill();
 if(form>=4)for(const side of [-1,1]){
  ctx.save();ctx.rotate(dir+side*.45);
  ctx.strokeStyle="#2f2236";ctx.lineWidth=r*.24;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(r*.25,side*r*.65);ctx.lineTo(r*.84,side*r*1.15);ctx.lineTo(r*1.4,side*r*1.16);ctx.stroke();
  ctx.lineWidth=r*.19;ctx.beginPath();ctx.moveTo(-r*.4,side*r*.42);ctx.lineTo(-r*1.24,side*r*.92);ctx.stroke();
  ctx.restore();
 }
 for(let i=0;i<form*2;i++){const a=dir+(i%2?1:-1)*(.54+Math.floor(i/2)*.25);
  const ex=Math.cos(a)*r*.71,ey=Math.sin(a)*r*.66;
  ctx.fillStyle="#9e7b87";ctx.beginPath();ctx.ellipse(ex,ey,r*.065,r*.044,a,0,TWO);ctx.fill();
  ctx.fillStyle="#1a0e1c";ctx.beginPath();ctx.arc(ex,ey,r*.026,0,TWO);ctx.fill();
 }
 if(form>=2){ctx.save();ctx.rotate(dir);const q=r*(.11+form*.043);
  ctx.fillStyle="#1d0819";ctx.beginPath();ctx.ellipse(r*.7,0,q*.88,q*1.37,0,0,TWO);ctx.fill();
  for(let i=-3;i<=3;i++){const y=i*q*.29;ctx.fillStyle="#c5b39b";ctx.beginPath();ctx.moveTo(r*.7+q*.5,y-q*.11);ctx.lineTo(r*.7+q*.62,y+q*.1);ctx.lineTo(r*.7+q*.05,y);ctx.fill();}
  ctx.restore();
 }
 const hide=ctx.createRadialGradient(-r*.2,-r*.32,r*.10,0,0,r*.91);
 hide.addColorStop(0,"#442e46");hide.addColorStop(.53,"#271b2d");hide.addColorStop(1,"#0f0c18");
 ctx.fillStyle=hide;ctx.beginPath();ctx.ellipse(-r*.10,r*.02,r*.79,r*.69,dir,0,TWO);ctx.fill();
 for(let i=0;i<9;i++){
  const a=dir+i*TWO/9,ux=Math.cos(a),uy=Math.sin(a);
  ctx.beginPath();ctx.moveTo(ux*r*.22,uy*r*.20);
  ctx.quadraticCurveTo(ux*r*.60-uy*r*.14,uy*r*.54+ux*r*.15,ux*r*.78,uy*r*.67);
  ctx.strokeStyle=i%2?"#544057":"#201522";ctx.lineWidth=r*.025;ctx.stroke();
 }
 const eyeX=Math.cos(dir)*r*.66,eyeY=Math.sin(dir)*r*.66;
 ctx.fillStyle=feed||o.worldEndOpening>0?"#ffcb87":"#f1e7dc";ctx.beginPath();ctx.ellipse(eyeX,eyeY,r*.23,r*.20,dir,0,TWO);ctx.fill();
 ctx.fillStyle="#453342";ctx.beginPath();ctx.arc(eyeX+Math.cos(dir)*r*.05,eyeY+Math.sin(dir)*r*.05,r*.103,0,TWO);ctx.fill();
 ctx.fillStyle="#080710";ctx.beginPath();ctx.ellipse(eyeX+Math.cos(dir)*r*.075,eyeY+Math.sin(dir)*r*.075,r*.045,r*.071,dir,0,TWO);ctx.fill();
 ctx.fillStyle="#fff8eb";ctx.beginPath();ctx.arc(eyeX-r*.022,eyeY-r*.035,r*.024,0,TWO);ctx.fill();
 ctx.restore();
}
function drawCreature(o,isPlayer){
 const tornadoLift=window.WildTornado?.lift(o)||0;
 if(!isPlayer&&o.hitRecoilUntil>elapsed&&Number.isFinite(o.hitBearing)){
  const kick=Math.sin(Math.PI*clamp((o.hitRecoilUntil-elapsed)/.16,0,1))*Math.min(5,o.r*.22);
  o={...o,x:o.x+Math.cos(o.hitBearing)*kick,y:o.y+Math.sin(o.hitBearing)*kick};
 }
 if(o.type==="worldEnd"){drawWorldEnd2D(o);return;}
 const s=isPlayer?P.base:species[o.type],r=o.r;
 const t=!isPlayer&&o.type==="strayCat"?"cat":!isPlayer&&o.type==="wildFox"?"fox":o.type;
 const hit=!isPlayer&&o.flash>0,fur=hit?"#ffe4bc":s.color,light=s.belly;
 const gait=(isPlayer?o.steps:o.step)||0;
 const motion=isPlayer&&o.coastPaddling?0:isPlayer&&P.dashTime>0?1.5:clamp(Math.hypot(o.vx||0,o.vy||0)/Math.max(1,s.speed),0,1.5);
 const attackPrep=isPlayer&&o.pendingStrike?clamp(1-o.windup/Math.max(.001,Math.min(.15,o.rate*.38)),0,1):(!isPlayer&&o.windup>0?clamp(1-o.windup/Math.max(.01,o.windupTotal||.53),0,1):0);
 const swingDuration=isPlayer?.18:.22,swingLeft=clamp(o.swing||0,0,swingDuration);
 const attackSnap=swingLeft>0?clamp((swingDuration-swingLeft)/.033,0,1)*clamp(swingLeft/.12,0,1):0;
 const attackLeap=isPlayer&&o.jumpDive&&o.jumpTime>0?.35:0;
 const attackCharge=!isPlayer&&(t==="boar"||t==="alpha"||t==="oneEyedWolf"||t==="whiteTiger"||t==="giantMoose"||t==="giantBuffalo"||t==="rhino")?clamp((o.chargeTime||0)/(t==="alpha"?.24:t==="oneEyedWolf"?.28:t==="whiteTiger"?.39:t==="giantMoose"?.46:t==="giantBuffalo"?.53:t==="rhino"?.57:.36),0,1)*.55:0;
 // A real wild strike moves the body in Canvas as well as WebGL.
 const attackAction=(isPlayer||SPECIALIST_HUNTERS.has(t))?Math.max(0,o.attackAction||0):0;
 const attackMotion=attackAction>0?Math.sin(Math.PI*Math.min(1,attackAction/.45))*.72:0;
 const specialistBodyDrive=!isPlayer&&SPECIALIST_HUNTERS.has(t)?attackMotion*
  (t==="shoebill"?.60:t==="penguin"?.48:t==="tibetanFox"?.84:.72):0;
 const attackReach=Math.max(attackSnap*1.35,attackCharge)+attackLeap+attackMotion;
 const rushPose=isPlayer&&(o.pendingStrike||o.swing>0)?(o.rushActiveStep||0):0;
 const foreDrive=(side,base)=>rushPose===1||rushPose===2?attackReach*(side===(rushPose===1?-1:1)?1:.08):rushPose===3?attackReach*.15:rushPose===4?attackReach*.06:rushPose===5?attackReach*.62:base;
 const hindDrive=side=>rushPose===4?-attackReach*(side<0?.78:.22):0;
 const stride=t==="cat"?1.46:t==="fox"?1.08:t==="wolf"?.62:.9;
 const pace=Math.sin(gait*stride)*r*(t==="cat"?.37:t==="fox"?.32:t==="wolf"?.25:.23)*motion;
 const tailSway=Math.sin(gait*(t==="cat"?.88:t==="fox"?.55:.62))*r*(t==="cat"?.29:t==="fox"?.19:.15)*motion;
 const oval=(x,y,w,h,color,rot=0)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,Math.max(.5,w),Math.max(.5,h),rot,0,TWO);ctx.fill();
 };
 const triangle=(pts,color)=>{
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
  ctx.closePath();ctx.fill();
 };
 if(isPlayer&&o.deathReason==="fissure"&&o.deathPose>=1)return;
 ctx.save();ctx.translate(o.x,o.y);
 if(isPlayer&&o.deathReason==="fissure"&&o.deathPose>0){const k=1-o.deathPose;ctx.scale(k,k)}
 if(isPlayer&&o.hidden)ctx.globalAlpha*=.46; // Match WebGL stealth translucency.
 const lift2D=z=>ctx.translate(VIEW.c*z*.93*cameraZoom/VIEW_DET,-VIEW.a*z*.93*cameraZoom/VIEW_DET);
 const baseZ=isPlayer?(P.groundZ||0):0;
 const floorZ=baseZ+(MOUNTAIN?.height(o.x,o.y)||0);
 if(floorZ>0)lift2D(floorZ);
 if(isPlayer&&o.deathReason==="fissure")lift2D(-r*(o.deathPose||0));
 if(!isPlayer||!o.coastPaddling){
  oval(r*.37,r*.66,r*1.32,r*.53,"#030c10a0");
  oval(r*.19,r*.32,r*.96,r*.4,"#0b1d2083");
 }
 if(isPlayer&&P.jumpHeight>baseZ)lift2D(P.jumpHeight-baseZ);
 if(isPlayer&&P.frogHopLift>0)lift2D(P.frogHopLift);
 if(!isPlayer&&(o.evadeHeight||0)>0)lift2D(o.evadeHeight);
 if(tornadoLift>0)lift2D(tornadoLift);
 if(!isPlayer&&o.type==="frog"&&(o.wetLeapLift||0)>0)lift2D(o.wetLeapLift);
 // A grounded ring shows where the frog actually landed; fade independent of
 // body pose so the water escape has readable feedback in Canvas2D.
 if(!isPlayer&&o.type==="frog"&&(o.wetLandingRipple||0)>0){
  const phase=1-Math.min(1,o.wetLandingRipple/.65),size=r*(1.05+phase*1.3);
  ctx.save();ctx.globalAlpha=Math.min(.7,o.wetLandingRipple*1.1);
  ctx.strokeStyle=o.wetLandingWater?"#9ceaf4":"#b6d5a4";ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,r*.38,size,size*.36,0,0,Math.PI*2);ctx.stroke();ctx.restore();
 }
 if(!isPlayer&&o.type==="hedgehog"&&(o.quillPose||0)>0){
  const spike=Math.min(1,o.quillPose),count=12;
  ctx.save();ctx.translate(0,-r*.22);ctx.rotate(o.dir||0);
  ctx.strokeStyle="#f6e6bb";ctx.lineWidth=Math.max(1,r*.12);
  for(let i=0;i<count;i++){const a=(i/count)*Math.PI*2;
   const start=r*.54,end=r*(.78+spike*.55);
   ctx.beginPath();ctx.moveTo(Math.cos(a)*start,Math.sin(a)*start);
   ctx.lineTo(Math.cos(a)*end,Math.sin(a)*end);ctx.stroke();
  }ctx.restore();
 }
 if(!isPlayer&&o.type==="giantEagle")lift2D(Math.max(10,Number(o.airHeight)||125)); // Real sideways leap also clears the ground in Canvas2D.
 // Stealth alpha was already applied before shadow/body drawing.
 const actionPose=window.WildDodgeCounter?.bodyPose?.(o,isPlayer,elapsed);
 if(actionPose){
  ctx.rotate(actionPose.angle);ctx.transform(1,0,actionPose.lean*.40,actionPose.height,0,0);ctx.rotate(-actionPose.angle);
 }
 ctx.rotate(o.dir||0);
 if(isPlayer&&o.coastPaddling){
  ctx.save();ctx.globalAlpha*=.83;
  window.WildCoast?.stroke(o,elapsed,(x,y,z,rx,ry)=>oval(x,y,rx,ry,light,Math.sin(elapsed*8.3+x/r)*.34));
  ctx.restore();ctx.scale(1,.76);ctx.translate(r*.08,Math.sin(elapsed*6.2)*r*.055);
 }
 if(!isPlayer&&o.resting){ctx.scale(1.07,.68);ctx.translate(0,r*.15);}
 const bound=t==="fox"?Math.abs(Math.sin(gait*1.08))*.19:t==="cat"?Math.abs(Math.sin(gait*1.46))*.13:t==="wolf"?Math.abs(Math.sin(gait*.62))*.105:Math.abs(Math.sin(gait*.9))*.09;
 ctx.translate(r*(attackReach*(t==="wolf"?.25:t==="cat"?.19:.29)-attackPrep*.12)+r*specialistBodyDrive*.16,bound*motion*r+attackPrep*r*.09);
 if(!isPlayer&&SPECIALIST_HUNTERS.has(t)&&specialistBodyDrive>0)
  ctx.rotate(Math.sin(Math.PI*Math.min(1,(o.attackAction||0)/.45))*
   (t==="shoebill"?-.10:t==="penguin"?.08:t==="tibetanFox"?.06:-.05));
 if(isPlayer){
  ctx.scale(1.14,1.14);
  if(P.deathPose>0){const fall=clamp(P.deathPose,0,1),ease=fall*fall*(3-2*fall);ctx.rotate(ease*1.08);ctx.scale(1+ease*.10,1-ease*.43);ctx.translate(-r*.14*ease,r*.42*ease);}
  else if(P.wallKickTime>0&&t==="cat"){
    const kick=Math.min(1,P.wallKickTime/.43);
    ctx.rotate(Math.sin((1-kick)*Math.PI)*.32);
    ctx.scale(1+.30*kick,.76+.15*(1-kick));
   }else if(P.jumpTime>0)ctx.scale(1+(P.jumpDive?.30:.15),P.jumpDive?.70:.82);
   else if(P.pounceTime>0)ctx.scale(t==="wolf"?1.34:1.16,t==="wolf"?0.73:0.86);
   else if(t==="fox"&&P.abilityTime>0&&Math.hypot(P.vx,P.vy)>325)ctx.scale(1.24,.79);
  else if(P.pendingStrike){
   // Keep skull shape fixed. Windup is expressed by translation, not stretching the face.
   ctx.translate(-r*.10,0);
   ctx.scale(.99,.99);
  }else if(P.swing>0){
   // Natural rigid-body follow-through; animation of paws/beak is handled separately.
   ctx.translate(r*.12,0);
   ctx.scale(1.02,1.02);
  }
 }
 if(drawPlayableFrog2D(o,r,fur,light,pace,oval,triangle)||drawExtendedPlayable2D(o,r,fur,light,pace,oval,triangle,attackReach)||drawRarePlayer2D(o,r,fur,light,pace,oval,triangle)){
  // Each playable species has its own body/face/special attack silhouette.
 }else if((!isPlayer||["deer","macaque","gorilla","lion","elephant","crow"].includes(t))&&window.WildFauna?.draw2D?.(ctx,o,r,fur,light,pace)){
  // Common wildlife has species-specific silhouettes.
 }else if(drawStrongCreature2D(o,r,fur,light,pace,oval,triangle,attackReach)){
  // Unique strong enemy silhouette.
 }else if(!isPlayer&&drawOrdinaryCreature2D(o,r,fur,light,pace,oval,triangle)){
  // Distinct regular wildlife silhouette.
 }else if(t==="pigeon"){
  oval(-r*.3,0,r*.8,r*.58,fur);
  oval(-r*.48,-r*.38+pace,r*.63,r*.3,"#526d77",-.35);
  oval(-r*.48,r*.38-pace,r*.63,r*.3,"#9cb5ae",.35);
  oval(r*.6,0,r*.32,r*.28,"#839ca4");
  triangle([r*.77,-3,r*1.23,0,r*.77,3],"#ebc27a");
  triangle([-r,0,-r*1.55,-r*.29,-r*1.45,r*.32],"#adc6c3");
  oval(r*.69,-r*.16,1.4,1.5,"#eaf6ef");
 }else if(t==="rat"){
  ctx.strokeStyle="#c08b87";ctx.lineWidth=3;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-r*.8,0);ctx.bezierCurveTo(-r*1.55,-r*.65,-r*2.0,r*.55,-r*2.5,r*.08);ctx.stroke();
  oval(-r*.25,0,r*.82,r*.49,fur);
  oval(r*.39,0,r*.53,r*.43,fur);
  oval(r*.35,-r*.46,r*.23,r*.25,"#cba6a4");oval(r*.35,r*.46,r*.23,r*.25,"#cba6a4");
  triangle([r*.67,-r*.2,r*1.13,0,r*.67,r*.2],"#c1a39e");oval(r*1.13,0,1.8,1.8,"#db9ca0");
  oval(r*.72,-r*.19,1.8,1.7,"#181a1e");
 }else if(t==="rabbit"){
  oval(-r*.98,0,r*.25,r*.28,"#fff1dc");
  oval(-r*.15,0,r*.94,r*.56,fur);
  oval(r*.57,0,r*.44,r*.43,fur);
  for(const sign of [-1,1]){
   oval(r*.48,sign*r*.99,r*.26,r*.69,fur,sign*.18);
   oval(r*.48,sign*r*.99,r*.11,r*.48,"#e9ada7",sign*.18);
   oval(-r*.42,sign*r*.49+pace*sign,r*.41,r*.31,fur);
   oval(-r*.76,sign*r*.54+pace*sign,r*.39,r*.18,"#a99b87");
  }
  oval(r*.79,-r*.15,2,2,"#322d2a");oval(r*.96,0,1.8,1.7,"#d894a0");
 }else if(t==="boar"){
  triangle([-r*.8,-r*.55,-r*1.2,-r*.22,-r*.98,0], "#4f4640");
  for(let i=0;i<7;i++)triangle([-r*.7+i*r*.21,-r*.63,-r*.6+i*r*.21,-r*.94,-r*.45+i*r*.21,-r*.66],"#4f4339");
  for(const sign of [-1,1]){
   oval(-r*.4,sign*r*.64+pace*sign,r*.34,r*.31,"#4d4137");
   oval(r*(.54+(window.WildDodgeCounter?.scrape(o,sign)||0)*.43),sign*r*.61-pace*sign,r*.32,r*.34,"#55433b");
  }
  oval(-r*.05,0,r*1.01,r*.83,fur);
  oval(r*.67,0,r*.63,r*.57,"#766058");
  oval(r*1.25,0,r*.31,r*.37,"#c7a78e");
  oval(r*1.39,-r*.12,r*.07,r*.09,"#56453f");oval(r*1.39,r*.12,r*.07,r*.09,"#56453f");
  for(const sign of [-1,1])triangle([r*.95,sign*r*.34,r*1.32,sign*r*.63,r*1.17,sign*r*.16],"#f1dfb6");
  oval(r*.86,-r*.35,2.8,2.4,"#1c1f1d");
 }else if(t==="cat"){
  ctx.strokeStyle=fur;ctx.lineWidth=r*.18;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-r*.7,-r*.06);ctx.bezierCurveTo(-r*1.6,-r*.7,-r*1.8,r*.68+tailSway,-r*2.25,-r*.26+tailSway);ctx.stroke();
  for(const sign of [-1,1]){
   oval(r*(-.44+hindDrive(sign)),sign*r*.48+pace*sign,r*.2,r*.28,fur);
   oval(r*(.36+foreDrive(sign,attackReach*(sign<0?1:.52))),sign*r*(.44-attackReach*.10)-pace*sign,r*.19,r*.27,fur);
  }
  oval(-r*.14,0,r*.96,r*.42,fur);
  for(const q of [-.42,-.06,.3]){
   ctx.strokeStyle="#6c776e";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q*r,-r*.49);ctx.lineTo((q-.1)*r,-r*.19);ctx.stroke();
  }
  oval(r*.55,0,r*.49,r*.46,fur);
  for(const sign of [-1,1]){
   triangle([r*.27,sign*r*.29,r*.28,sign*r*.85,r*.7,sign*r*.41],fur);
   triangle([r*.37,sign*r*.42,r*.34,sign*r*.69,r*.58,sign*r*.44],"#c49e9b");
  }
  oval(r*.78,-r*.18,r*.13,r*.1,"#d0ed82");oval(r*.78,r*.18,r*.13,r*.1,"#d0ed82");
  oval(r*.83,-r*.18,1.5,2.4,"#1a241f");oval(r*.83,r*.18,1.5,2.4,"#1a241f");
  triangle([r*.95,-r*.07,r*1.13,0,r*.95,r*.07],"#d78f88");
  ctx.strokeStyle="#eae7d8";ctx.lineWidth=1;
  for(const side of [-1,1])for(let k=-1;k<=1;k++){ctx.beginPath();ctx.moveTo(r*.95,side*r*.14);ctx.lineTo(r*1.42,side*r*(.14+k*.1));ctx.stroke()}
 }else if(t==="fox"){
  ctx.fillStyle=fur;ctx.beginPath();ctx.moveTo(-r*.55,-r*.4);ctx.bezierCurveTo(-r*1.15,-r*.79,-r*1.8,-r*.85+tailSway,-r*2.5,-r*.26+tailSway);
  ctx.bezierCurveTo(-r*2.9,r*.15+tailSway,-r*1.65,r*.71,-r*.63,r*.38);ctx.closePath();ctx.fill();
  triangle([-r*2.18,-r*.47+tailSway,-r*2.62,-r*.21+tailSway,-r*2.29,r*.15+tailSway],"#fff2d7");
  for(const side of [-1,1])for(const px of [-.47,.3]){
   oval((px+(px>0?foreDrive(side,attackReach*.62):hindDrive(side)))*r,side*r*(.52-(px>0?attackReach*.10:0))+pace*side,r*.16,r*.31,"#292a26");
  }
  oval(-r*.1,0,r*1.08,r*.40,fur);
  oval(r*.23,0,r*.50,r*.30,light);
  oval(r*.62,0,r*.42,r*.35,fur);
  for(const side of [-1,1])triangle([r*.36,side*r*.34,r*.45,side*r*1.0,r*.85,side*r*.42],fur);
  triangle([r*.76,-r*.23,r*1.82,0,r*.76,r*.23],light);
  triangle([r*1.53,-r*.075,r*1.78,0,r*1.53,r*.075],"#252526");
  oval(r*.83,-r*.23,2.2,2.4,"#1a201c");oval(r*.83,r*.23,2.2,2.4,"#1a201c");
 }else{
  const wolf=t==="wolf"||t==="alpha",alpha=t==="alpha";
  ctx.fillStyle=fur;ctx.beginPath();ctx.moveTo(-r*.62,-r*.31);ctx.lineTo(-r*1.54,-r*.64);ctx.lineTo(-r*1.7,-r*.33+tailSway);ctx.lineTo(-r*1.4,r*.39);ctx.lineTo(-r*.62,r*.33);ctx.fill();
  for(const side of [-1,1])for(const px of [-.44,.43])oval((px+(px>0?foreDrive(side,attackReach*.45):hindDrive(side)))*r,side*r*(.62-(px>0?attackReach*.10:0))+pace*side,r*.3,r*.35,wolf?"#4a5658":"#765d4c");
  oval(-r*.14,0,r*.99,r*.74,fur);
  oval(r*.1,-r*.04,r*.66,r*.57,wolf?"#576c73":"#8d6c51");
  if(wolf)for(const side of [-1,1])for(let k=0;k<3;k++)
   triangle([r*.01-k*r*.24,side*r*.52,-r*.08-k*r*.25,side*r*.92,r*.24-k*r*.25,side*r*.57],fur);
  if(alpha)for(const side of [-1,1])for(let k=0;k<4;k++)
   triangle([r*(.26-k*.24),side*r*.64,r*(.1-k*.26),side*r*1.25,r*(.48-k*.24),side*r*.66],k%2?"#344a4a":"#546c68");
  oval(r*.7,0,r*.58,r*.58,fur);
  for(const side of [-1,1]){
   if(wolf)triangle([r*.38,side*r*.39,r*.49,side*r*1.03,r*.92,side*r*.44],fur);
   else oval(r*.41,side*r*.59,r*.23,r*.48,"#684d41",side*.44);
  }
  oval(r*1.03,0,r*.39,r*.23,light);oval(r*1.36,0,r*.12,r*.11,"#171d1d");
  oval(r*.9,-r*.26,2.7,2.4,alpha?"#eeaa8f":"#e1dab1");
  oval(r*.9,r*.26,2.7,2.4,alpha?"#eeaa8f":"#e1dab1");
  if(alpha){for(const side of [-1,1])triangle([r*1.06,side*r*.16,r*1.26,side*r*.38,r*1.22,side*r*.08],"#f4dfc3");ctx.strokeStyle="#e6d5c5";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(r*.56,-r*.36);ctx.lineTo(r*.91,-r*.06);ctx.moveTo(r*.72,-r*.48);ctx.lineTo(r*1.05,-r*.19);ctx.stroke();}
 }
 if(attackPrep>0||attackReach>0){
  if(t==="cat"){
   const side=rushPose===2?1:rushPose===1?-1:attackSnap>.44?-1:1;
   if(attackReach>.15&&(rushPose===0||rushPose<=2))triangle([r*(.50+attackReach),side*r*.34,r*(.70+attackReach),side*r*.24,r*(.51+attackReach),side*r*.13],"#eee7d5");
  }else if(t==="fox"&&(rushPose===0||rushPose===3||rushPose===5)){
   oval(r*(1.1+attackReach*.36),0,r*.39,r*(.11+attackReach*.08),"#f4ead7");
  }else if((t==="wolf"||t==="alpha"||t==="dog")&&(rushPose===0||rushPose===3||rushPose===5)){
   oval(r*(1.11+attackReach*.44),r*(.08+attackReach*.15),r*.35,r*(.09+attackReach*.14),"#222a2a");
   oval(r*(1.16+attackReach*.43),-r*.04,r*.39,r*.14,light);
  }
 }
 ctx.save();ctx.globalAlpha=hit?.1:isPlayer?.4:.24;
 const sheen=ctx.createLinearGradient(-r*.8,-r*.8,r*.6,r*.2);
 sheen.addColorStop(0,"#eef7df");sheen.addColorStop(1,"#eef7df00");
 ctx.fillStyle=sheen;ctx.beginPath();ctx.ellipse(-r*.1,-r*.25,r*.73,r*.19,-.15,0,TWO);ctx.fill();ctx.restore();
 if(isPlayer&&mode!=="dying")drawEquippedWeapon2D(o);
 if(isPlayer&&mode!=="dying"){
  if(P.abilityTime>0){ctx.strokeStyle="#ffe0a0";ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(0,0,r+10,0,TWO);ctx.stroke();ctx.setLineDash([])}
 }
 ctx.restore();
 if(!isPlayer&&!s.prey&&o.hp<o.maxHp){ctx.fillStyle="#101719c9";ctx.fillRect(o.x-21,o.y-r-17,42,4);ctx.fillStyle="#e9a077";ctx.fillRect(o.x-21,o.y-r-17,42*o.hp/o.maxHp,4)}
 
}
let guideCache=null,navGrid=new Map();
function routeClear(a,b,radius=P.r){
 const radiusForRoute=radius,pad=(radius+5)*.8,border=radius+17;
 if(a.x<border||a.y<border||b.x<border||b.y<border||
    a.x>WORLD.w-border||b.x>WORLD.w-border||a.y>WORLD.h-border||b.y>WORLD.h-border)return false;
 const dx=b.x-a.x,dy=b.y-a.y;
 if(Math.max(a.x,b.x)>5500&&!(a===P&&WATER_PLAYABLES.has(P.type))){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/32));
  for(let k=0;k<=n;k++){const t=k/n;if(waterBlocksLand(a.x+dx*t,a.y+dy*t))return false;}
 }
 // A straight NPC route must respect the same mountain cliffs, trees and
 // bridge openings as player collision. Sample only near mountain terrain.
 if(MOUNTAIN&&Math.max(a.x,b.x)>=MOUNTAIN.CITY_EDGE&&
    Math.min(a.x,b.x)<=MOUNTAIN.EAST&&Math.max(a.y,b.y)>=2450&&Math.min(a.y,b.y)<=5250){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/22));
  for(let k=1;k<n;k++){
   const t=k/n;
   if(MOUNTAIN.blocked(a.x+dx*t,a.y+dy*t,radiusForRoute))return false;
  }
 }
 for(const box of buildings){
  if(box.interior){
   if(shelterWalls(box).some(w=>segmentRect(a,b,w,pad))||shelterFurniture(box).some(w=>segmentRect(a,b,w,pad)))return false;
   continue;
  }
  let enter=0,exit=1;
  const axes=[[a.x,dx,box.x-pad,box.x+box.w+pad],[a.y,dy,box.y-pad,box.y+box.h+pad]];
  for(const [origin,velocity,min,max] of axes){
   if(Math.abs(velocity)<1e-9){if(origin<min||origin>max){enter=2;break}continue}
   const t1=(min-origin)/velocity,t2=(max-origin)/velocity;
   enter=Math.max(enter,Math.min(t1,t2));exit=Math.min(exit,Math.max(t1,t2));
   if(enter>exit)break;
  }
  if(enter<=exit&&enter<=1&&exit>=0)return false;
 }
 for(const prop of streetProps){
  if(prop.type!=="car"&&prop.type!=="vending"&&prop.type!=="barrier")continue;
  const clearance=prop.r+8+radiusForRoute*.40;
  const vx=b.x-a.x,vy=b.y-a.y,length2=vx*vx+vy*vy;
  const t=length2>1e-9?clamp(((prop.x-a.x)*vx+(prop.y-a.y)*vy)/length2,0,1):0;
  const nx=a.x+vx*t-prop.x,ny=a.y+vy*t-prop.y;
  if(nx*nx+ny*ny<clearance*clearance)return false;
 }
 return true;
}
function navSetup(radius=P.r){
 const cell=72,cols=Math.ceil(WORLD.w/cell),rows=Math.ceil(WORLD.h/cell);
 if(navGrid.has(radius))return navGrid.get(radius);
 const pass=new Uint8Array(cols*rows);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)pass[y*cols+x]=collides((x+.5)*cell,(y+.5)*cell,radius+8)?0:1;
 const grid={cell,cols,rows,pass,radius};navGrid.set(radius,grid);return grid;
}
function routeTo(goal,actor=P){
 const {cell,cols,rows,pass}=navSetup(actor.r),size=cols*rows;
 const center=i=>({x:(i%cols+.5)*cell,y:(Math.floor(i/cols)+.5)*cell});
 const nearest=p=>{
  const cx=clamp(Math.floor(p.x/cell),0,cols-1),cy=clamp(Math.floor(p.y/cell),0,rows-1);
  let best=-1,bestDist=Infinity;
  for(let r=0;r<=5;r++){
   for(let yy=Math.max(0,cy-r);yy<=Math.min(rows-1,cy+r);yy++)for(let xx=Math.max(0,cx-r);xx<=Math.min(cols-1,cx+r);xx++){
    if(r>0&&Math.max(Math.abs(xx-cx),Math.abs(yy-cy))!==r)continue;
    const id=yy*cols+xx;if(!pass[id])continue;
    const q=center(id),d=dist(p,q);
    if(d<bestDist&&routeClear(p,q,actor.r)){best=id;bestDist=d}
   }
   if(best>=0)return best;
  }
  return best;
 };
 const start=nearest(actor),end=nearest(goal);if(start<0||end<0)return null;
 const score=new Float64Array(size);score.fill(Infinity);score[start]=0;
 const from=new Int32Array(size);from.fill(-1);
 const closed=new Uint8Array(size),heap=[];
 const heuristic=i=>{const dx=Math.abs(i%cols-end%cols),dy=Math.abs(Math.floor(i/cols)-Math.floor(end/cols));return Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy)};
 function push(id,f){
  const n={id,f};let i=heap.length;heap.push(n);
  while(i>0){const parent=(i-1)>>1;if(heap[parent].f<=n.f)break;heap[i]=heap[parent];i=parent}
  heap[i]=n;
 }
 function pop(){
  const top=heap[0],last=heap.pop();
  if(heap.length){let i=0;while(true){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1].f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[i]=heap[c];i=c}heap[i]=last}
  return top.id;
 }
 push(start,heuristic(start));
 const dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
 let expanded=0;
 while(heap.length&&expanded++<size){
  const cur=pop();if(closed[cur])continue;closed[cur]=1;
  if(cur===end){
   const nodes=[];let id=end;
   while(id!==start&&id>=0&&nodes.length<size){nodes.push(center(id));id=from[id]}
   if(id!==start)return null;
   nodes.push(center(start));nodes.reverse();nodes.push({x:goal.x,y:goal.y});
   return nodes;
  }
  const x=cur%cols,y=Math.floor(cur/cols);
  for(const [dx,dy] of dirs){
   const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=cols||ny>=rows)continue;
   const next=ny*cols+nx;if(!pass[next]||closed[next])continue;
   if(dx&&dy&&(!pass[y*cols+nx]||!pass[ny*cols+x]))continue;
   if(!routeClear(center(cur),center(next),actor.r))continue;
   const waypoint=center(next);
   const value=score[cur]+(dx&&dy?Math.SQRT2:1);
   if(value>=score[next])continue;
   score[next]=value;from[next]=cur;push(next,value+heuristic(next));
  }
 }
 return null;
}
function reachableObjective(goal){
 if(!goal||!P||!collides(goal.x,goal.y,P.r+5))return goal;
 let best=null,cost=Infinity;
 for(const radius of [42,54,63])for(let k=0;k<16;k++){
  const a=k*Math.PI/8,c={x:goal.x+Math.cos(a)*radius,y:goal.y+Math.sin(a)*radius};
  if(collides(c.x,c.y,P.r+5)||lineBlocked(c,goal))continue;
  const score=dist(P,c)+dist(c,goal)*.1;
  if(score<cost){cost=score;best=c}
 }
 return best?{x:best.x,y:best.y,label:goal.label,approach:true}:goal;
}
function guidancePoint(goal){
 if(!goal||!P)return null;
 const destination=reachableObjective(goal);
 if(routeClear(P,destination)){guideCache=null;return destination}
 if(guideCache&&elapsed-guideCache.time<.48&&Math.hypot(guideCache.px-P.x,guideCache.py-P.y)<72&&Math.hypot(guideCache.gx-goal.x,guideCache.gy-goal.y)<58)return guideCache.point;
 const route=routeTo(destination);
 let point=null;
 if(route){for(let i=route.length-1;i>=0;i--)if(routeClear(P,route[i])){point={x:route[i].x,y:route[i].y,label:goal.label,detour:true};break}}
 if(!point)point={x:P.x,y:P.y,label:goal.label,detour:true,blocked:true};
 guideCache={time:elapsed,px:P.x,py:P.y,gx:goal.x,gy:goal.y,point};
 return point;
}
function drawOccludedSilhouettes(entities){
 for(const b of buildings){
  if(b.interior)continue; // Room is not a solid block; do not ghost actors behind its absent roof.
  if(!visible(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)+180))continue;
  const rise=b.roofZ||85+(b.kind%4)*17,offset=rise*.93*cameraZoom;
  const ox=VIEW.c*offset/VIEW_DET,oy=-VIEW.a*offset/VIEW_DET;
  const x=b.x,y=b.y,w=b.w,h=b.h,points=[];
  for(const [dx,dy] of [[0,0],[w,0],[w,h],[0,h]])points.push([x+dx,y+dy],[x+dx+ox,y+dy+oy]);
  points.sort((a,c)=>a[0]-c[0]||a[1]-c[1]);
  const cross=(a,c,d)=>(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]);
  const lower=[],upper=[];
  for(const p of points){while(lower.length>1&&cross(lower.at(-2),lower.at(-1),p)<=0)lower.pop();lower.push(p);}
  for(let k=points.length-1;k>=0;k--){const p=points[k];while(upper.length>1&&cross(upper.at(-2),upper.at(-1),p)<=0)upper.pop();upper.push(p);}
  const hull=lower.slice(0,-1).concat(upper.slice(0,-1));if(hull.length<3)continue;
  const behind=o=>screenDepth(o.x,o.y)<screenDepth(x+w/2,y+h)-2&&
   Math.abs(o.x-(x+w/2))<w/2+350&&Math.abs(o.y-(y+h/2))<h/2+350&&
   !(o===P&&(P.groundZ||0)>=rise-3&&P.x>=x&&P.x<=x+w&&P.y>=y&&P.y<=y+h);
  const hiddenAnimals=entities.filter(behind),hiddenFood=carcasses.filter(o=>visible(o.x,o.y,45)&&behind(o));
  if(!hiddenAnimals.length&&!hiddenFood.length)continue;
  ctx.save();ctx.beginPath();ctx.moveTo(hull[0][0],hull[0][1]);
  for(let k=1;k<hull.length;k++)ctx.lineTo(hull[k][0],hull[k][1]);
  ctx.closePath();ctx.clip();ctx.globalAlpha*=.36;
  for(const e of hiddenAnimals)drawCreature(e,e===P);
  for(const food of hiddenFood)drawItem(food);
  ctx.restore();
 }
}
// Route-aware mission navigation: two discreet direction chevrons, never a large floating HUD.
function drawMissionChevrons(){
 if(!P||mode!=="play"||(mission>=7&&!guideGoal?.eastTrail&&!guideGoal?.practice&&!guideGoal?.starter&&!guideGoal?.retreat)||!guideWisp||!guideGoal)return;
 const dx=guideWisp.x-P.x,dy=guideWisp.y-P.y,waypointDistance=Math.hypot(dx,dy);
 const goalDistance=Math.hypot(guideGoal.x-P.x,guideGoal.y-P.y);
 if(!Number.isFinite(waypointDistance)||!Number.isFinite(goalDistance)||waypointDistance<12||goalDistance<42)return;
 const ux=dx/waypointDistance,uy=dy/waypointDistance;
 const start=projectGroundLabel(P.x,P.y),forward=projectGroundLabel(P.x+ux*100,P.y+uy*100);
 const bearing=Math.atan2(forward.y-start.y,forward.x-start.x);
 if(Math.hypot(forward.x-start.x,forward.y-start.y)<8)return;
 const count=waypointDistance>=155&&goalDistance>=190?2:1;
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.lineJoin="round";
 for(let i=0;i<count;i++){
  const step=Math.min(waypointDistance*.82,62+i*64);
  const pos=projectGroundLabel(P.x+ux*step,P.y+uy*step);
  if(!Number.isFinite(pos.x)||!Number.isFinite(pos.y)||pos.x<30||pos.x>vw-30||
     pos.y<Math.min(72,vh*.16)||pos.y>vh-42)continue;
  ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(bearing);
  ctx.globalAlpha=.68+.15*(.5+.5*Math.sin(elapsed*4-i*.8));
  ctx.beginPath();ctx.moveTo(-4,-4);ctx.lineTo(2,0);ctx.lineTo(-4,4);
  ctx.strokeStyle="#17332d";ctx.lineWidth=4;ctx.stroke();
  ctx.strokeStyle="#9ef4de";ctx.lineWidth=2;ctx.stroke();ctx.restore();
 }
 ctx.restore();
}

function drawShelterEntranceMarker(){
 if(mode!=="play")return;
 const entry=nearestShelterEntrance();
 if(!entry)return;
 if(window.WildRuinSupply?.handlesDoor(entry.building,P,elapsed,ruinSupplyOptions()))return;
 const b=entry.building,door={x:entry.approach.x,y:b.y-10},raw=projectGroundLabel(door.x,door.y);
 const top=vh<=520?104:Math.min(190,vh*.23),bottom=vh<=520?90:Math.min(175,vh*.21);
 const px=clamp(raw.x,52,Math.max(53,vw-52));
 const py=clamp(raw.y,top,Math.max(top+1,vh-bottom));
 const offscreen=Math.hypot(px-raw.x,py-raw.y)>6,pulse=.5+.5*Math.sin(elapsed*3.9);
 ctx.save();ctx.globalCompositeOperation="source-over";
 const halo=ctx.createRadialGradient(px,py,2,px,py,offscreen?24:37);
 halo.addColorStop(0,"rgba(124,246,255,"+(.17+.07*pulse)+")");
 halo.addColorStop(.48,"rgba(63,187,255,.07)");
 halo.addColorStop(1,"rgba(63,187,255,0)");
 ctx.fillStyle=halo;ctx.beginPath();ctx.arc(px,py,offscreen?24:37,0,TWO);ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle="rgba(124,246,255,.65)";ctx.shadowColor="#57dfff";ctx.shadowBlur=4;
 ctx.beginPath();ctx.ellipse(px,py+3,offscreen?15:22,offscreen?12:10,0,0,TWO);ctx.stroke();
 if(!offscreen){
  ctx.beginPath();ctx.moveTo(px-18,py-3);ctx.lineTo(px-18,py-20);
  ctx.lineTo(px+18,py-20);ctx.lineTo(px+18,py-3);ctx.stroke();
 }
 ctx.restore();
 const label=offscreen?"入口方向":"建物入口";
 ctx.save();ctx.font="900 13px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.lineWidth=4;ctx.strokeStyle="#05202d";ctx.lineJoin="round";
 localizedCanvasText(ctx,"strokeText",label,px,py-34);ctx.fillStyle="#affaff";localizedCanvasText(ctx,"fillText",label,px,py-34);
 ctx.restore();
}
// World-space labels need the SAME elevation as the visible WebGL/Canvas
// objects. Flat project(x,y) puts mountain remains hundreds of pixels below
// the model, and also makes labels appear through cliffs.
function projectGroundLabel(x,y,above=0){
 const p=project(x,y),z=window.WildMountain?.height?.(x,y)||0;
 return {x:p.x,y:p.y-(z+Math.max(0,above))*.93*cameraZoom};
}
function drawRemainsLabels(){
 if(!P||mode!=="play")return;
 ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="900 13px sans-serif";let shown=0;
 for(const c of carcasses){
  if((c.type!=="corpse"&&c.type!=="bones")||dist(P,c)>205||!visible(c.x,c.y,65))continue;
  // An object behind solid geometry should not have a floating, always-on
  // screen label. The visual model and the UI must agree on visibility.
  if(lineBlocked(P,c))continue;
  const r=Math.max(15,Math.min(36,(c.r||9)*1.28));
  const p=projectGroundLabel(c.x,c.y,r*.55),y=p.y-13;
  if(p.x<27||p.x>vw-27||y<22||y>vh-24)continue;
  ctx.fillStyle=c.type==="bones"?"#263330e8":"#382c29e8";ctx.fillRect(p.x-24,y-11,48,22);
  ctx.strokeStyle=c.type==="bones"?"#f1ebd8":"#e8c2a1";ctx.lineWidth=1.5;ctx.strokeRect(p.x-24,y-11,48,22);
  ctx.fillStyle=c.type==="bones"?"#fff8e8":"#ffe1c3";localizedCanvasText(ctx,"fillText",c.type==="bones"?"骨 ×"+(c.boneCount??3):"死骸",p.x,y+1);
  if(++shown>=5)break;
 }ctx.restore();
}
const ENEMY_LABEL_NAMES={strayCat:"野良猫",wildFox:"野生キツネ",weasel:"イタチ",raccoonDog:"タヌキ",venomSnake:"☠ 毒ヘビ",cheetah:"チーター",lion:"ライオン",giraffe:"キリン",zebra:"シマウマ",elephant:"ゾウ",hippo:"カバ",giantEagle:"強敵・大鷲",dog:"野犬",boar:"イノシシ",alpha:"強敵・アルファ",giantSnake:"強敵・大蛇",oldBear:"強敵・老熊",giantBoar:"強敵・巨大イノシシ",blackPanther:"強敵・黒豹",oneEyedWolf:"強敵・隻眼の狼",whiteTiger:"強敵・白虎",giantHyena:"強敵・巨大ハイエナ",giantCrocodile:"強敵・巨大ワニ",giantHippo:"強敵・巨大カバ",giantAnaconda:"強敵・巨大アナコンダ"};
function drawThreatNames(use3D=false){
 if(!P||mode!=="play")return;
 ctx.save();ctx.textAlign="center";ctx.font="700 10px sans-serif";
 for(const m of mobs){
  if(m.hp<=0||m.salvageCacheId||(use3D&&m.strongBoss)||(species[m.type].prey&&m.type!=="zebra"&&!m.releasedIndividualId)||dist(P,m)>280||!visible(m.x,m.y,55)||lineBlocked(P,m))continue;
  const rise=m.type==="giantEagle"?(m.airHeight||125):Math.max(0,m.evadeHeight||0);
  const pos=projectGroundLabel(m.x,m.y,rise),names=ENEMY_LABEL_NAMES,y=pos.y-m.r*cameraZoom-20;
  const targetLevel=COMBAT_LEVELS?.level(m.type)||1,levelGap=Math.max(0,targetLevel-P.level);
  const threatName=(m.releasedIndividualId&&m.name?m.name+"（野生に帰還）":names[m.type]||STRONG_NAMES[m.type]||"危険")+(m.packId?"・群れ":"")+(m.damageScale>1.23&&!m.strongBoss?" 強化":"");
  ctx.globalAlpha=m.windup>0||m.alert>0?.95:.78;ctx.lineWidth=3;ctx.strokeStyle="#16201a";
  ctx.fillStyle=m.type==="venomSnake"?"#e2e98a":m.windup>0?"#ffad9a":"#ecdfca";const caption=threatName+" Lv."+targetLevel;localizedCanvasText(ctx,"strokeText",caption,pos.x,y);
  ctx.fillStyle=levelGap>=5?"#ffad91":levelGap>0?"#ffe19b":"#b6e8c7";
  localizedCanvasText(ctx,"fillText",caption,pos.x,y);
 }
 ctx.restore();
}
// Screen-space vignette works identically over WebGL and Canvas2D.

const ACTOR_TOP_SCALE={giraffe:4.4,elephant:2.8,giantElephant:2.8,shoebill:3.05,hippo:2.15,giantHippo:2.15,giantEagle:2.1,deer:2.35,serow:2.35,mountainGoat:2.35,giantGorilla:2.4};
function drawAligned3DActorStatus(){
 // All 3D text and rings use the same model projected foot position, native zoom and terrain Z.
 // Allocate status/name/HP independently but without overlapping within or between animals.
 const upper=vh<=540?75:104,claimed=[];
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
 const reserve=(x,y,w,h)=>{
  if(!Number.isFinite(x)||!Number.isFinite(y)||x-w/2<8||x+w/2>vw-8||y-h/2<upper||y+h/2>vh-14)return false;
  const r={l:x-w/2-3,t:y-h/2-3,r:x+w/2+3,b:y+h/2+3};
  if(claimed.some(a=>a.l<r.r&&a.r>r.l&&a.t<r.b&&a.b>r.t))return false;
  claimed.push(r);return true;
 };
 // Preserve nearby enemy labels during melee. The player ownership label has
 // its own fixed anchor and must not suppress enemy names or health bars.
 const ordered=P?mobs.filter(m=>m.hp>0&&!m.salvageCacheId&&dist(P,m)<=(m.strongBoss||m.releasedIndividualId?900:550)&&visible(m.x,m.y,130)&&!lineBlocked(P,m))
  .sort((a,b)=>Number(!!b.strongBoss)-Number(!!a.strongBoss)||dist(P,a)-dist(P,b)):[];
 for(const m of ordered){
  const distance=dist(P,m);
  if(distance>900)continue;
  const rise=m.type==="giantEagle"?Math.max(0,m.airHeight||125):Math.max(0,m.evadeHeight||0);
  const ground=projectGroundLabel(m.x,m.y),feet=rise?{x:ground.x,y:ground.y-rise*.93*cameraZoom}:ground;
  const radius=Math.max(7,Math.max(1,m.r)*cameraZoom);
  if(feet.x<10||feet.x>vw-10||feet.y<15||feet.y>vh+100)continue;
  const scale=ACTOR_TOP_SCALE[m.type]||1.85;
  let cursor=feet.y-radius*scale-6;
  const prey=!!species[m.type]?.prey;
  const boss=!!m.strongBoss;
  if(boss){
   const pulse=1+Math.sin(elapsed*3.8+m.r)*.10;
   ctx.lineWidth=2.2;ctx.strokeStyle=m.hp<m.maxHp*.45?"#ff9c4bd9":"#ff5f4eb3";
   ctx.beginPath();ctx.ellipse(ground.x,ground.y+4,(radius+15)*pulse,(radius*.53+6)*pulse,0,0,TWO);ctx.stroke();
  }
  if(m.type==="dog"&&(m.foodTheftTell||0)>0){
   ctx.strokeStyle="#ffc38e";ctx.lineWidth=3;ctx.setLineDash([8,5]);
   ctx.beginPath();ctx.ellipse(ground.x,ground.y+3,(m.r+P.r+34)*cameraZoom,(m.r+P.r+34)*cameraZoom*.48,0,0,TWO);ctx.stroke();ctx.setLineDash([]);
  }
  const named=boss||!!m.releasedIndividualId||(!prey||m.type==="zebra")&&distance<=280;
  const damaged=!prey&&(boss||m.hp<m.maxHp)&&distance<=550;
  if(damaged){
   const w=boss?76:48,y=cursor-8;
   if(reserve(feet.x,y,w,8)){
    ctx.fillStyle="#091517d9";ctx.fillRect(feet.x-w/2,y-3,w,6);
    ctx.fillStyle=boss?"#ee7e71":"#ee9d79";
    ctx.fillRect(feet.x-w/2,y-3,w*clamp(m.hp/Math.max(1,m.maxHp),0,1),6);
   }
   cursor-=18;
  }
  if(named){
   const y=cursor-17,w=boss?142:138;
   if(reserve(feet.x,y,w,32)){
    const lv=COMBAT_LEVELS?.level(m.type)||1,gap=Math.max(0,lv-(P.level||1));
    const name=m.releasedIndividualId&&m.name?m.name+"（野生に帰還）":boss?"強敵・"+(STRONG_NAMES[m.type]||"危険"):
     (ENEMY_LABEL_NAMES[m.type]||STRONG_NAMES[m.type]||animals[m.type]?.name||"野生動物")+
     (m.packId?"・群れ":"")+(m.damageScale>1.23&&!m.strongBoss?" 強化":"");
    ctx.globalAlpha=m.windup>0||m.alert>0?.95:.87;
    ctx.lineWidth=3;ctx.strokeStyle="#16201a";
    ctx.font="700 10px sans-serif";ctx.fillStyle=m.windup>0?"#ffad9a":"#ecdfca";
    const caption=name+" Lv."+lv;localizedCanvasText(ctx,"strokeText",caption,feet.x,y);
    ctx.fillStyle=gap>=5?"#ffad91":gap>0?"#ffe19b":"#b6e8c7";
    localizedCanvasText(ctx,"fillText",caption,feet.x,y);
    ctx.globalAlpha=1;
   }
   cursor-=40;
  }
  const symbol=m.windup>0&&!prey?"!":m.resting?"Zz":(m.drinkPose||0)>0?"水":
   (m.scavengePose||0)>0||(m.foragePose||0)>0?"食":
   prey?(m.flee>0?"!":m.alert>0?"?":null):(m.search>0?"?":m.alert>0?"!":null);
  if(symbol&&distance<=550){
   const y=cursor-13;
   if(reserve(feet.x,y,30,22)){
    ctx.font="900 15px sans-serif";ctx.lineWidth=3;ctx.strokeStyle="#13201a";
    ctx.fillStyle=m.windup>0?"#ffbc9c":m.resting?"#c8e7ff":
     (m.drinkPose||0)>0?"#b5e8f1":symbol==="食"?"#d9f0b9":
     prey?"#ffe4a3":symbol==="?"?"#d6e8af":"#ffad8c";
    localizedCanvasText(ctx,"strokeText",symbol,feet.x,y);localizedCanvasText(ctx,"fillText",symbol,feet.x,y);
   }
  }
 }
 if(P&&mode==="play"&&P.dashTime>0){
  const f=projectGroundLabel(P.x,P.y,Math.max(0,P.groundZ||0));
  ctx.strokeStyle="#b4f7d88b";ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(f.x,f.y+3,(P.r+14)*cameraZoom,(P.r+14)*cameraZoom*.55,0,0,TWO);ctx.stroke();
 }
 for(const q of particles){
  const p=projectGroundLabel(q.x,q.y),alpha=clamp(q.life/Math.max(.001,q.max),0,1);
  if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>vw||p.y<0||p.y>vh)continue;
  ctx.globalAlpha=alpha;ctx.beginPath();
  if(q.ring){ctx.strokeStyle=q.color;ctx.lineWidth=3;ctx.arc(p.x,p.y,(1-alpha)*390*cameraZoom,0,TWO);ctx.stroke();}
  else{ctx.fillStyle=q.color;ctx.arc(p.x,p.y,q.size*cameraZoom,0,TWO);ctx.fill();}
 }
 ctx.globalAlpha=1;
 for(const f of popups){
  const p=projectGroundLabel(f.x,f.y);
  if(p.x<15||p.x>vw-15||p.y<upper||p.y>vh-15)continue;
  ctx.globalAlpha=clamp(f.life,0,1);ctx.font="900 14px Barlow Condensed,sans-serif";
  ctx.shadowColor="#00100c";ctx.shadowBlur=7;ctx.fillStyle=f.color;
  localizedCanvasText(ctx,"fillText",f.t,p.x,p.y);ctx.shadowBlur=0;
 }
 ctx.restore();
}
function drawDeathVignette(){
 if(mode!=="dying"&&mode!=="over")return;
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
 if(mode==="over"){
  ctx.fillStyle="rgba(5,9,12,.96)";ctx.fillRect(0,0,vw,vh);
 }else{
  // Let the body finish falling before the surrounding world fades to black.
  const quiet=clamp((deathSequenceTime-.58)/1.28,0,1);
  if(quiet>0){
   const pos=P?project(P.x,P.y):{x:vw*.5,y:vh*.5};
   const cx=clamp(pos.x,0,vw),cy=clamp(pos.y,0,vh),radius=Math.max(vw,vh)*.86;
   // Match the result screen's darkness during the final 340ms,
   // rather than abruptly obscuring the fallen animal at the transition.
   const finalQuiet=clamp((deathSequenceTime-1.86)/.34,0,1);
   const fade=ctx.createRadialGradient(cx,cy,radius*.05,cx,cy,radius);
   fade.addColorStop(0,"rgba(5,9,12,"+((.79+.17*finalQuiet)*quiet).toFixed(3)+")");
   fade.addColorStop(.55,"rgba(5,9,12,"+((.89+.07*finalQuiet)*quiet).toFixed(3)+")");
   fade.addColorStop(1,"rgba(5,9,12,"+(.96*quiet).toFixed(3)+")");
   ctx.fillStyle=fade;ctx.fillRect(0,0,vw,vh);
  }
 }
 ctx.restore();
}
// Continuous world-coordinate snow in Canvas2D fallback; never square tiles.
const snowTiles2D=new Map();
let tileSnowAmount=-1;
function drawWorldSnow2D(snow,viewX,viewY){
 const mountain=MOUNTAIN,step=64,margin=Math.max(vw,vh)*.92*Math.max(1,.8/cameraZoom)+125;
 const alpineInView=!!mountain?.snowCover&&viewX+vw+margin>=10100&&viewX-margin<=mountain.EAST&&viewY+vh+margin>=2600&&viewY-margin<=5100;
 if(snow<=.06&&!alpineInView)return;
 const sx=Math.max(0,Math.floor((viewX-margin)/step)*step),sy=Math.max(0,Math.floor((viewY-margin)/step)*step);
 const ex=Math.min(WORLD.w,viewX+vw+margin),ey=Math.min(WORLD.h,viewY+vh+margin);
 if(tileSnowAmount!==snow){snowTiles2D.clear();tileSnowAmount=snow;}
 const year=elapsed/120;
 const floods=(window.WildDisaster?.events?.()||[]).filter(e=>e.kind==="flood"&&year>=e.year&&year<e.year+e.duration);
 const cache=new Map(),smooth=v=>v*v*(3-2*v);
 const blended=(px,py,scale)=>{
  const u=px/scale,v=py/scale,ix=Math.floor(u),iy=Math.floor(v),a=smooth(u-ix),b=smooth(v-iy);
  return ((1-a)*noise(ix,iy)+a*noise(ix+1,iy))*(1-b)+((1-a)*noise(ix,iy+1)+a*noise(ix+1,iy+1))*b;
 };
 const mask=(px,py)=>{
  const key=px+","+py;if(cache.has(key))return cache.get(key);
  const depth=Math.max(0,Number(waterDepth(px,py))||0);
  if(depth>.015){cache.set(key,-1);return -1;}
  const broad=blended(px,py,170),detail=blended(px+1453,py-1091,48);
  const weatherField=snow*.97-(broad*.78+detail*.22);
  const alpine=px>=8300&&px<=13600&&py>=850&&py<=5100&&mountain?.snowCover?mountain.snowCover(px,py):0;
  const alpineField=alpine>0?alpine*(.28+.45*snow)-.13:-1;
  const result=Math.min(Math.max(weatherField,alpineField),Math.min(1,(.015-depth)/.015)-.5);
  cache.set(key,result);return result;
 };
 const clip=verts=>{
  const out=[];
  for(let i=0;i<verts.length;i++){
   const a=verts[i],b=verts[(i+1)%verts.length];
   if(a[2]>=0)out.push(a);
   if((a[2]>=0)!==(b[2]>=0)){
    let lo=0,hi=1;
    for(let k=0;k<5;k++){
     const t=(lo+hi)*.5,v=mask(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
     if((v>=0)===(a[2]>=0))lo=t;else hi=t;
    }
    const t=(lo+hi)*.5;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0]);
   }
  }
  return out;
 };
 ctx.save();ctx.fillStyle="#f4f6f3";ctx.globalAlpha=.88;
 // One composited snowfield path instead of hundreds of canvas fill calls.
 ctx.beginPath();
 for(let x=sx;x<ex;x+=step)for(let y=sy;y<ey;y+=step){
  const x2=Math.min(x+step,WORLD.w),y2=Math.min(y+step,WORLD.h);
  if(!visible((x+x2)*.5,(y+y2)*.5,96))continue;
  const key=x*WORLD.h+y;
  const volatile=floods.some(e=>x2>=e.x-e.radius&&x<=e.x+e.radius&&y2>=e.y-e.radius&&y<=e.y+e.radius);
  let polygons=volatile?null:snowTiles2D.get(key);
  if(!polygons){
   const points=[[x,y],[x2,y],[x2,y2],[x,y2]].map(([px,py])=>[px,py,mask(px,py)]);
   if(points.every(point=>point[2]>=0))polygons=[points];
   else if(points.every(point=>point[2]<0))polygons=[];
   else polygons=[[0,1,2],[0,2,3]].map(indices=>clip(indices.map(i=>points[i]))).filter(poly=>poly.length>=3);
   if(!volatile){
    if(snowTiles2D.size>=4096)snowTiles2D.delete(snowTiles2D.keys().next().value);
    snowTiles2D.set(key,polygons);
   }
  }
  for(const poly of polygons){
   ctx.moveTo(poly[0][0],poly[0][1]);
   for(let i=1;i<poly.length;i++)ctx.lineTo(poly[i][0],poly[i][1]);
   ctx.closePath();
  }
 }
 ctx.fill();ctx.restore();
}
function localizedCanvasText(context,method,value,...args){
 const api=window.WildI18n;
 return context[method](api?.locale==="en"?api.translate(String(value)):value,...args);
}
function plantDrawLayers(plants,entities){
 const layers=[],covers=new Map();
 for(const e of entities)covers.set(e,[]);
 for(const p of plants){
  if(!visible(p.x,p.y,p.r))continue;
  let depth=screenDepth(p.x,p.y+p.r*.12);
  if(visibleShrub(p)){
   const reach=p.r*.82;
   for(const e of entities){
    const dx=e.x-p.x,dy=e.y-p.y;
    // An animal outside the shrub's bounding square cannot be covered.
    // Nearby animals still use the original circular test and draw order.
    if(Math.abs(dx)>reach||Math.abs(dy)>reach||!(Math.hypot(dx,dy)<reach))continue;
    covers.get(e).push(p);
    depth=Math.min(depth,screenDepth(e.x,e.y)-.1);
   }
  }
  layers.push({depth,kind:0,o:p});
 }
 return {layers,covers};
}
function drawScene(){
 // Earthquakes affect the world view only; never transform the app or HUD.
 // Visible but restrained movement: at most about three CSS pixels, world only.
 const quake=mode==="play"?window.WildDisaster?.quakeShake?.(elapsed):null;
 const quakeOffset=quake?{x:Math.max(-4.5,Math.min(4.5,quake.x*.45)),y:Math.max(-3.5,Math.min(3.5,quake.y*.42))}:{x:0,y:0};
 const appSurface=$("app");
 if(appSurface&&appSurface.style.transform)appSurface.style.transform="";
 const presence=$("boss-presence");
 if(presence)presence.classList.toggle("active",mode==="play"&&elapsed<bossPresenceUntil);
 $("vignette").classList.toggle("boss-close",mode==="play"&&P&&activeStrongBosses().some(m=>dist(P,m)<370));
 const x=cam.x+quakeOffset.x+(mode==="dying"?0:shake?rnd(-shake,shake):0),y=cam.y+quakeOffset.y+(mode==="dying"?0:shake?rnd(-shake,shake):0);
 let use3D=false;
 if(window.Wild3D?.available&&debugRendererPreference!=="2d")use3D=window.Wild3D.render({vw,vh,dpr:coarseDisplay?Math.min(dpr,1.25):dpr,cam,quakeOffset,VIEW,cameraZoom,buildings,plants,mobs,P,yeti:window.WildSnowYeti?.get(P),elapsed,weather,snowpack:currentSnowpack(),WORLD,species,carcasses,weaponScraps:renderableWeaponScraps(),equippedWeapon:equippedWeapon(),streetProps,birdFlocks,scenicProps,disasterEvents:window.WildDisaster?.events?.()||[],standingFallTrees:window.WildDisaster?.standingTrees?.()||[],roadsX,roadsY,landmarks:[...EXPLORE_SITES,...(window.WildEastExpedition?.stops||[]),...(window.WildEastExpedition?.waterStations||[])],cityWater,cityBridges,waterAt:waterDepth,lightProfile:dayLightProfile(elapsed),nightVision:P?nightVisionProfile():null,dens:denSites.map(site=>({x:site.x,y:site.y,z:site.z,kind:site.kind,level:denLevel,stash:denStash,meatLots:denMeatLots,type:choice}))});
 // All screen overlays and effects now use the very same world-camera offset as the renderer.
 renderedSceneCamera=use3D?{x:cam.x+quakeOffset.x,y:cam.y+quakeOffset.y}:{x,y};
 // Keep Canvas2D shadows fixed to world coordinates and actual paused game time.
 if(!use3D)window.WildSeasonClouds?.capture2D?.({vw,vh,cam:{x,y},VIEW:{a:VIEW.a,b:VIEW.b,c:VIEW.c,d:VIEW.d},cameraZoom,plants,elapsed,weather,lightProfile:dayLightProfile(elapsed)});
 if(!use3D&&mode==="play"&&!warned3DFallback){warned3DFallback=true;notify("3D描画を開始できないため2D表示中です");}
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(use3D)ctx.clearRect(0,0,vw,vh);else{ctx.fillStyle="#152423";ctx.fillRect(0,0,vw,vh)}
 const entities=mobs.filter(m=>visible(m.x,m.y,70));if(P&&!P._ufoAbducted)entities.push(P);
 ctx.save();ctx.translate(vw/2,vh/2);ctx.transform(VIEW.a,VIEW.b,VIEW.c,VIEW.d,0,0);ctx.translate(-x-vw/2,-y-vh/2);
 if(!use3D){
  const spread=Math.max(1,.8/cameraZoom),farLeft=Math.max(0,Math.floor((x-vw*.7*spread)/180)*180-180),farTop=Math.max(0,Math.floor((y-vh*1.3*spread)/180)*180-180);
 for(const [x,y,w,h,col] of BIOME_AREAS){ctx.fillStyle=col;ctx.fillRect(x,y,w,h);}
 MOUNTAIN?.draw2D(ctx,visible);
 window.WildCoast?.drawRoad(ctx,x=>x,y=>y);
 for(let xx=farLeft;xx<Math.min(WORLD.w,x+vw*1.8*spread+180);xx+=180)for(let yy=farTop;yy<Math.min(WORLD.h,y+vh*2.3*spread+180);yy+=180){
  const n=noise(xx/180,yy/180);ctx.fillStyle=n>.5?"#536a4214":"#b6a8850a";ctx.beginPath();ctx.ellipse(xx+78,yy+65,75+n*30,45+n*19,n,0,TWO);ctx.fill();
 }
 roadDraw();
 window.WildCatastrophe?.sandTiles(window.WildCoast?.stage()||0,(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);},visible);
 drawWater2D();
 window.WildCoast?.draw2D(ctx,visible);
 window.WildMarine?.draw2D(ctx,visible);
  ctx.beginPath();
  window.WildEastExpedition?.eachRapid(P,elapsed,weather,(x,y,xx,yy)=>{
   if(visible(x,y,55)){ctx.moveTo(x,y);ctx.lineTo(xx,yy);}
  });
  ctx.strokeStyle="#abdcd6";ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle="#a9a995";
  for(const stone of window.WildEastExpedition?.fordStones||[]){
   if(!visible(stone.x,stone.y,24))continue;
   ctx.beginPath();ctx.ellipse(stone.x,stone.y,stone.r*1.4,stone.r*.7,0,0,TWO);ctx.fill();
  }
  drawWorldSnow2D(currentSnowpack(),x,y);
  window.WildDisaster?.drawFissures?.(ctx,visible,elapsed/120);
  ctx.fillStyle="#504b40";
  window.WildEastExpedition?.eachTrack?.(elapsed,(tx,ty,rx,ry,angle)=>{
   if(!visible(tx,ty,28))return;
   ctx.beginPath();ctx.ellipse(tx,ty,rx,ry,angle,0,TWO);ctx.fill();
  });
  drawScenery2D();
 drawDenBedding2D(false);
 window.WildMovementTrail?.each(P,elapsed,(x,y,z,rx,ry,c,s,tint)=>{
  const lift=z*.93*cameraZoom/VIEW_DET;
  ctx.fillStyle=tint;ctx.beginPath();ctx.ellipse(x+VIEW.c*lift,y-VIEW.a*lift,rx,ry,Math.atan2(s,c),0,TWO);ctx.fill();
 });
 // Foot-level water wake, visible only while an animal is actually moving.
 for(const e of entities)if(e!==P&&!e.flying&&!(e.jumpTime>0)&&!(e.groundZ>2)&&Math.hypot(e.vx||0,e.vy||0)>25&&waterDepth(e.x,e.y)>.10){
  ctx.save();ctx.strokeStyle="#b4dedaaf";ctx.lineWidth=2;ctx.beginPath();
  ctx.ellipse(e.x,e.y,Math.max(11,e.r*1.35),Math.max(5,e.r*.64),0,0,TWO);ctx.stroke();ctx.restore();
 }
 for(const site of [...EXPLORE_SITES,...(window.WildEastExpedition?.stops||[]),...(window.WildEastExpedition?.waterStations||[])])if(visible(site.x,site.y,500))drawLandmark2D(site);
 for(const scrap of renderableWeaponScraps())if(visible(scrap.x,scrap.y,90))drawWeaponScrap2D(scrap);
 for(const d of debris){if(!visible(d.x,d.y,16))continue;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.fillStyle=d.kind===0?"#b5a47a45":d.kind===1?"#314945":"#66756b75";ctx.fillRect(-d.r*.5,-d.r*.2,d.r*1.8,d.r*.7);ctx.restore()}
 const {layers,covers}=plantDrawLayers(plants,entities);
 for(const b of buildings)if(visible(b.x+b.w/2,b.y+b.h/2,Math.max(b.w,b.h)+140))
  layers.push({depth:screenDepth(b.x+b.w/2,b.y+b.h),kind:1,o:b});
 for(const c of carcasses)if(visible(c.x,c.y,40))layers.push({depth:screenDepth(c.x,c.y),kind:2,o:c});
 for(const lamp of lamps)if(visible(lamp.x,lamp.y,35))layers.push({depth:screenDepth(lamp.x,lamp.y),kind:3,o:lamp});
 for(const o of streetProps)if(visible(o.x,o.y,75))layers.push({depth:screenDepth(o.x,o.y+o.r*.2),kind:5,o});
 for(const e of entities)layers.push({depth:screenDepth(e.x,e.y),kind:4,o:e});
 layers.sort((a,b)=>a.depth-b.depth||a.kind-b.kind);
 for(const layer of layers){
  const o=layer.o;
  if(layer.kind===0)drawPlant(o);
  else if(layer.kind===1)drawBuilding(o);
  else if(layer.kind===2)drawItem(o);
  else if(layer.kind===5)drawStreetProp(o);
  else if(layer.kind===3){
   ctx.strokeStyle="#849587";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(o.x,o.y+7);ctx.lineTo(o.x,o.y-15);ctx.stroke();
   ctx.fillStyle="#c8aa6f";ctx.fillRect(o.x-7,o.y-18,14,5);
  }else{
   if(o!==P||!(P._ufoAbducting||P._ufoAbducted))drawCreature(o,o===P);
   if(o===P&&!P._ufoAbducting&&!P._ufoAbducted&&mode!=="dying"&&mode!=="over")drawCarriedFood2D();
   for(const p of covers.get(o))drawCoverForeground(p);
  }
 }
 drawDenBedding2D(true); // Rooftop beds must be drawn above building roofs in 2D.
 for(const bird of birdFlocks)if(visible(bird.x,bird.y,90))drawFlyingBird(bird);
 drawOccludedSilhouettes(entities);
 }
 window.WildWorldEnd?.drawWarnings?.(ctx,mobs,elapsed);
 if(!use3D)drawBossThreats(entities);
 else if(BOSS_PATTERNS)for(const m of entities)if(m!==P&&m.strongBoss&&m.hp>0&&m.signature)BOSS_PATTERNS.draw(ctx,m.signature,elapsed,P?.r*.55||0);
 if(!use3D)for(const m of entities)if(m.companion&&m.hp>0){
  ctx.save();ctx.textAlign="center";ctx.font="900 13px sans-serif";
  ctx.lineWidth=3;ctx.strokeStyle="#123b37";localizedCanvasText(ctx,"strokeText","仲間",m.x,m.y-m.r-29);
  ctx.fillStyle="#9af5e9";localizedCanvasText(ctx,"fillText",m.squadIndividualId?(m.squadName||"仲間"):"仲間",m.x,m.y-m.r-29);ctx.restore();
 }
 if(!use3D)for(const m of entities)if(m.type==="dog"&&m.hp>0&&(m.foodTheftTell||0)>0){
  ctx.save();ctx.strokeStyle="#ffc38e";ctx.lineWidth=4;ctx.setLineDash([12,8]);
  ctx.beginPath();ctx.arc(m.x,m.y,m.r+P.r+34,0,TWO);ctx.stroke();ctx.restore();
 }
 if(!use3D)for(const m of entities)if(["macaque","chimpanzee"].includes(m.type)&&m.hp>0&&((m.macaqueTell||0)>0||(m.chimpTell||0)>0)){
  const a=Number.isFinite(m.chimpAim)&&m.type==="chimpanzee"?m.chimpAim:m.macaqueAim||0,reach=(m.type==="chimpanzee"?(m.chimpAttackKind==="branch"?m.r+P.r+48:350*1.02):395*.95);
  ctx.save();ctx.strokeStyle="#f0c486";ctx.lineWidth=4;ctx.setLineDash([15,11]);
  ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(m.x+Math.cos(a)*reach,m.y+Math.sin(a)*reach);ctx.stroke();
  ctx.setLineDash([]);ctx.restore();
 }
 if(!use3D)for(const m of entities)if(["macaque","chimpanzee"].includes(m.type)&&(m.macaqueStone||m.chimpStone)){
  const stone=m.macaqueStone||m.chimpStone;
  ctx.save();ctx.fillStyle="#c1b7a0";ctx.strokeStyle="#574e44";ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(stone.x,stone.y,7,0,TWO);ctx.fill();ctx.stroke();ctx.restore();
 }
 if(!use3D)for(const m of entities){
  if(m===P||m.hp<=0||m.windup>0)continue;
  const symbol=m.resting?"Zz":(m.drinkPose||0)>0?"水":(m.scavengePose||0)>0||(m.foragePose||0)>0?"食":species[m.type].prey?(m.flee>0?"!":m.alert>0?"?":null):(m.search>0?"?":m.alert>0?"!":null);
  if(!symbol)continue;
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle=m.resting?"#c8e7ff":(m.drinkPose||0)>0?"#b5e8f1":(m.scavengePose||0)>0||(m.foragePose||0)>0?"#d9f0b9":m.sheltered?"#a5ddec":species[m.type].prey?"#ffe4a3":symbol==="?"?"#d6e8af":"#ffad8c";
  ctx.strokeStyle="#13201a";ctx.lineWidth=3;ctx.font="900 15px sans-serif";
  const py=m.y-m.r-29;localizedCanvasText(ctx,"strokeText",symbol,m.x,py);localizedCanvasText(ctx,"fillText",symbol,m.x,py);ctx.restore();
 }
  if(!use3D)for(const m of entities){
   if(m===P||species[m.type].prey||m.windup<=0)continue;
   ctx.save();ctx.textAlign="center";ctx.font="900 15px sans-serif";
   ctx.fillStyle=m.windup<.22?"#fff0b4":"#ffbc9c";
   localizedCanvasText(ctx,"fillText","!",m.x,m.y-m.r-24);ctx.restore();
  }
  if(!use3D&&P&&mode==="play"&&P.dashTime>0){ctx.strokeStyle="#b4f7d88b";ctx.lineWidth=4;ctx.beginPath();ctx.arc(P.x,P.y,P.r+14,0,TWO);ctx.stroke()}
 if(!use3D)for(const q of particles){if(!q.ring&&!visible(q.x,q.y,10))continue;const alpha=clamp(q.life/q.max,0,1);ctx.globalAlpha=alpha;
  if(q.ring){ctx.strokeStyle=q.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(q.x,q.y,(1-alpha)*390,0,TWO);ctx.stroke()}
  else{ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(q.x,q.y,q.size,0,TWO);ctx.fill()}}ctx.globalAlpha=1;
 if(!use3D)for(const f of popups){if(!visible(f.x,f.y,50))continue;ctx.globalAlpha=clamp(f.life,0,1);ctx.font="900 14px Barlow Condensed,sans-serif";ctx.textAlign="center";ctx.shadowColor="#00100c";ctx.shadowBlur=7;ctx.fillStyle=f.color;localizedCanvasText(ctx,"fillText",f.t,f.x,f.y);ctx.shadowBlur=0}ctx.globalAlpha=1;
 const light=dayLightProfile(elapsed),nightAlpha=clamp((1-light.brightness)*.80,0,.76);
 if(!use3D){
  // Darkness is composed in screen space after world drawing, then feathered by night vision.
  if(light.warmth>.02){ctx.fillStyle="rgba(253,123,61,"+(light.warmth*.19)+")";ctx.fillRect(0,0,WORLD.w,WORLD.h);}
  if(light.brightness>1){ctx.save();ctx.globalCompositeOperation="screen";ctx.fillStyle="rgba(255,252,222,"+((light.brightness-1)*.52)+")";ctx.fillRect(0,0,WORLD.w,WORLD.h);ctx.restore();}
 }
 // Abandoned streetlights do not cast glowing ground halos.
 if(weather==="FOG"){
  ctx.fillStyle="rgba(164,176,162,.20)";
  if(use3D){ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillRect(0,0,vw,vh);ctx.restore();}
  else ctx.fillRect(0,0,WORLD.w,WORLD.h);
 }
 ctx.restore();
 if(window.WildDodgeCounter?.drawPawDust)for(const m of entities){
  if(m.hp>0&&window.WildDodgeCounter.featured(m)&&(m.windup>0||m.signature||m.swing>0||m.chargeTime>0))window.WildDodgeCounter.drawStrike(ctx,m,projectGroundLabel);
  if((m.strongBoss||m.type==="boar")&&m.type!=="oldBear"&&!m.salvageCacheId&&m.hp>0&&(m.windup>0||m.signature))window.WildDodgeCounter.drawPawDust(ctx,m,projectGroundLabel);
 }
 drawCombatFX(); // Canvas compositing after world view; equally visible on 2D and WebGL.
 // Use the actual signature and counter state, not a separate display timer.
 // A boss behind a wall or out of engagement never broadcasts a readout.
 if(mode==="play"&&P){
  const candidates=entities.filter(m=>m.strongBoss&&m.type==="oldBear"&&dist(P,m)<300);
  const style=candidates.length?bearStyle():null;
  if(style)for(const m of candidates){
   const cue=bearReadout(m,style);
   if(cue&&!lineBlocked(P,m)&&!insideShelter(P))drawBearReadout(m,cue);
  }
 }
 if(use3D)drawAligned3DActorStatus();
 if(!use3D)drawNightVision2D(nightAlpha);
 
 if(P&&pounceStreaks.length>=2){
  ctx.save();ctx.lineCap="round";
  for(let i=1;i<pounceStreaks.length;i++){
   const a=pounceStreaks[i-1],b=pounceStreaks[i],pa=project(a.x,a.y),pb=project(b.x,b.y),alpha=Math.min(a.life,b.life)/.17;
   ctx.strokeStyle="rgba(237,243,207,"+(alpha*.38)+")";ctx.lineWidth=2.8*alpha;
   ctx.beginPath();ctx.moveTo(pa.x,pa.y-a.z*.93*cameraZoom);ctx.lineTo(pb.x,pb.y-b.z*.93*cameraZoom);ctx.stroke();
  }
  ctx.restore();
 }
 if(P&&mode!=="dying")drawSquadFieldMarkers(use3D);
 if(weather==="CLOUDY"||weather==="RAIN"||weather==="THUNDER"||weather==="WIND"){
  ctx.fillStyle=weather==="THUNDER"?"rgba(15,25,35,.22)":weather==="RAIN"?"rgba(26,38,47,.15)":weather==="CLOUDY"?"rgba(32,42,50,.12)":"rgba(44,48,43,.07)";
  ctx.fillRect(0,0,vw,vh);
 }
 if((weather==="RAIN"||weather==="THUNDER")&&mode!=="dying"){
  ctx.save();ctx.globalAlpha=insideShelter(P)?.14:1;
  ctx.strokeStyle=weather==="THUNDER"?"#c9e1e7ab":"#9dc9cb79";
  ctx.lineWidth=weather==="THUNDER"?1.8:1.2;ctx.beginPath();
  const horizontal=weather==="THUNDER"?21:10;
  for(const r of rain){
   const rx=(r.x+elapsed*r.s*.37)%vw,ry=(r.y+elapsed*r.s*(weather==="THUNDER"?1.55:1))%vh;
   ctx.moveTo(rx,ry);ctx.lineTo(rx-horizontal,ry+r.z*(weather==="THUNDER"?1.4:1));
  }
  ctx.stroke();ctx.restore();
 }
 if(weather==="SNOW"&&mode!=="dying"){
  ctx.save();ctx.globalAlpha=.90;ctx.fillStyle="#e5f4fa";
  // Keep 145 visible falling flakes, but only one Canvas paint operation.
  ctx.beginPath();
  for(let i=0;i<145;i++){
   const speed=32+(i*17%58),drift=(i%7-3)*.12;
   const py=((i*73.73+elapsed*speed)%(vh+30)+vh+30)%(vh+30)-15;
   const px=((i*131.7+Math.sin(elapsed*.43+i)*22+elapsed*drift*10)%(vw+30)+vw+30)%(vw+30)-15;
   const radius=i%9===0?2.2:i%4===0?1.5:.95;
   ctx.moveTo(px+radius,py);ctx.arc(px,py,radius,0,TWO);
  }ctx.fill();ctx.restore();
 }
 if(weather==="WIND"&&mode!=="dying"){
  ctx.strokeStyle="#d2c8a73b";ctx.lineWidth=1.4;ctx.beginPath();
  for(let i=0;i<22;i++){
   const y=(i*93+elapsed*49)%Math.max(1,vh),x=(i*131+elapsed*210)%Math.max(1,vw);
   ctx.moveTo(x,y);ctx.lineTo(x+24,y-6);
  }ctx.stroke();
 }
 if(thunderFlash>0&&weather==="THUNDER"&&mode!=="dying"){
  ctx.fillStyle="rgba(230,240,255,"+(thunderFlash*.44)+")";
  ctx.fillRect(0,0,vw,vh);
 }
 if(flash>0&&mode!=="dying"){ctx.fillStyle="rgba(255,97,71,"+(flash*.35)+")";ctx.fillRect(0,0,vw,vh)}
 if(P&&P.hunger<22&&mode==="play"){ctx.fillStyle="rgba(138,30,20,"+(.06+Math.sin(elapsed*5)*.03)+")";ctx.fillRect(0,0,vw,vh)}
 
 if(P&&P.hidden&&mode==="play"){
  if(previewActor!==P||elapsed<previewAt||elapsed-previewAt>=.16){
   previewActor=P;previewAt=elapsed;previewPrey=concealedPrey();
  }
  const pos=projectGroundLabel(P.x,P.y,Math.max(0,P.groundZ||0,P.jumpHeight||0));
  ctx.save();ctx.textAlign="center";ctx.font="600 11px sans-serif";ctx.lineJoin="round";
  ctx.lineWidth=2.5;ctx.strokeStyle="#152019";localizedCanvasText(ctx,"strokeText","潜伏中",pos.x,pos.y-62);
  ctx.fillStyle="#e9f9d9";localizedCanvasText(ctx,"fillText","潜伏中",pos.x,pos.y-62);
  if(previewPrey&&previewPrey.hp>0&&!previewPrey.flee&&!previewPrey.alert){
   const foot=projectGroundLabel(previewPrey.x,previewPrey.y,previewPrey.groundZ||0);
   ctx.beginPath();ctx.ellipse(foot.x,foot.y,13,5,0,.12*Math.PI,.88*Math.PI);
   ctx.strokeStyle="#11291f";ctx.lineWidth=4;ctx.stroke();
   ctx.strokeStyle="#c9f2ad";ctx.lineWidth=2;ctx.stroke();
  }
  ctx.restore();
 }else{previewActor=null;previewPrey=null;}

 if(mode!=="dying"){
  window.WildUFO?.draw?.(ctx,project,{mode,P,projectGroundLabel,
   drawAbductee:(c,actor,sx,sy,scale,isPlayer)=>{
    const drawable=isPlayer?P:actor;
    if(!drawable||!Number.isFinite(sx)||!Number.isFinite(sy))return;
    c.save();c.translate(sx,sy);c.scale(scale,scale);
    c.transform(VIEW.a,VIEW.b,VIEW.c,VIEW.d,0,0);
    c.translate(-(drawable.x||0),-(drawable.y||0));
    drawCreature(drawable,isPlayer);
    c.restore();
   }});
  window.WildApparitions?.draw?.(ctx,projectGroundLabel,{mode,P});
  window.WildDisaster?.draw?.(ctx,project,elapsed/120,use3D,projectGroundLabel,vw,vh);
  window.WildFloodRescue?.draw?.(ctx,project,{P,mobs,elapsed,mode,lineBlocked,
   floodDepth:(x,y)=>window.WildDisaster?.floodDepth?.(x,y,elapsed/120)||0,
   isPrey:m=>!!species[m.type]?.prey});
  if(mode==="play"&&P)window.WildDodgeCounter?.draw(ctx,P,elapsed,projectGroundLabel,pos=>{
   ctx.translate(pos.x,pos.y);ctx.transform(VIEW.a,VIEW.b,VIEW.c,VIEW.d,0,0);ctx.translate(-P.x,-P.y);drawCreature(P,true);
  });
  window.WildCoast?.drawWaves(ctx,{P,elapsed,project:projectGroundLabel,vw,vh});
  window.WildCoast?.drawWake(ctx,{P,elapsed,project:projectGroundLabel});
  window.WildTideLine?.effects(ctx,{P,elapsed,project:projectGroundLabel,vw,vh});
  window.WildMarine?.effects(ctx,{project:projectGroundLabel,vw,vh,scraps:carcasses});
  window.WildSevereWeather?.drawGust(ctx,{P,elapsed,weather,windDirection,project:projectGroundLabel,vw,vh});
  window.WildTornado?.draw(ctx,{project:projectGroundLabel,vw,vh,elapsed});
  window.WildCatastrophe?.draw(ctx,{project:projectGroundLabel,vw,vh,elapsed,use3D});
  window.WildShoreWindbreak?.draw(ctx,P,{project:projectGroundLabel,width:vw,height:vh,weather,elapsed,en:window.WildI18n?.locale==="en"});
  window.WildPortCrossing?.draw(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});
  window.WildSunkenStation?.draw(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});
  window.WildCoastalTyphoon?.draw(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});
  if(elapsed>=120&&P&&P.x>10540&&P.x<11370&&P.y>2700&&P.y<4250)window.WildRavineSurge?.draw(ctx,P,elapsed,{...ravineSurgeOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(elapsed>=120&&P&&P.x>11155&&P.x<11645&&Math.abs(P.y-MOUNTAIN?.headwater?.yAt(11400))<225)window.WildHeadwaterFord?.draw(ctx,P,elapsed,{...headwaterFordOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(MOUNTAIN&&window.WildCaveRockfall?.near(P))window.WildCaveRockfall.draw(ctx,P,elapsed,{...caveRockfallOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(window.WildSnowYeti?.near(P)){
   const o={project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"};
   window.WildSnowYeti.overlays(ctx,P,elapsed,o);
   const yeti=window.WildSnowYeti.get(P);if(yeti&&!use3D)window.WildYetiShape?.canvas(ctx,yeti,o);
  }
  if(window.WildFactoryCart?.near(P))window.WildFactoryCart.draw(ctx,P,elapsed,{...factoryCartOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(window.WildSnowLedge?.near(P))window.WildSnowLedge.draw(ctx,P,elapsed,{...snowLedgeOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(window.WildSnowShelter?.nearZone(P))window.WildSnowShelter.draw(ctx,P,elapsed,{...snowShelterOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(window.WildRuinSideDoor?.near(P))window.WildRuinSideDoor.draw(ctx,P,elapsed,{...ruinSideOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(P&&P.x>2280&&P.x<3230&&P.y>330&&P.y<1110)window.WildRuinSupply?.draw(ctx,P,elapsed,{...ruinSupplyOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(elapsed>=120&&P&&P.x>10165&&P.x<11150&&P.y>2105&&P.y<3445)window.WildPassWindline?.draw(ctx,P,elapsed,{...passWindlineOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(MOUNTAIN&&window.WildMeadowSeed?.near(P))window.WildMeadowSeed.draw(ctx,P,elapsed,{...meadowSeedOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(MOUNTAIN&&window.WildMeadowWatch?.near(P))window.WildMeadowWatch.draw(ctx,P,elapsed,{...meadowWatchOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(window.WildEastGateRoute?.near(P))window.WildEastGateRoute.draw(ctx,P,elapsed,{...eastGateRouteOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(MOUNTAIN&&window.WildForestRabbit?.near(P))window.WildForestRabbit.draw(ctx,P,elapsed,{...forestRabbitOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(MOUNTAIN&&window.WildSnowGap?.near(P,MOUNTAIN.rockGap))window.WildSnowGap.draw(ctx,P,{...snowGapOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(MOUNTAIN&&window.WildFoothillHerd?.near(P))window.WildFoothillHerd.draw(ctx,P,elapsed,{...foothillHerdOptions(),project:projectGroundLabel,width:vw,height:vh});
  if(MOUNTAIN&&window.WildForestRoost?.near(P))window.WildForestRoost.draw(ctx,P,elapsed,{...forestRoostOptions(),project:projectGroundLabel,width:vw,height:vh});
  if(MOUNTAIN&&window.WildForestEcho?.near(P))window.WildForestEcho.draw(ctx,P,elapsed,{...forestEchoOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(elapsed>=120&&P&&P.x>8520&&P.x<10750&&P.y>900&&P.y<2790)window.WildForestListening?.draw(ctx,P,elapsed,{...boarDeadfallOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(elapsed>=120&&P&&P.x>8720&&P.x<10260&&P.y>1520&&P.y<2625)window.WildBoarDeadfall?.draw(ctx,P,elapsed,{...deadfallDigOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  if(elapsed>=120&&(P?.type==="otter"||P?.type==="carp")&&window.WildRiverSlalom)window.WildRiverSlalom.draw(ctx,P,elapsed,{...riverSlalomOptions(),project:projectGroundLabel,width:vw,height:vh,en:window.WildI18n?.locale==="en"});
  drawLightning();drawMissionChevrons();drawShelterEntranceMarker();drawEastTrailScreenMarkers();drawWreckDiscovery();if(FLYING_PLAYABLES.has(P?.type)&&window.WildRoofWind&&elapsed>=120){window.WildRoofWind.adapt(buildings);window.WildRoofWind.markers(ctx,P,elapsed,{...roofWindOptions(),project:projectGroundLabel,width:vw,height:vh});}window.WildReturnSurf?.draw(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});window.WildKelpCover?.draw(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});window.WildSeaRefuge?.draw(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});window.WildTidePassage?.render(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});window.WildCoastalTrials?.render(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,english:window.WildI18n?.locale==="en"});window.WildShoreRescue?.render(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,en:window.WildI18n?.locale==="en"});window.WildWreckSalvage?.render(ctx,P,{project:projectGroundLabel,width:vw,height:vh,elapsed,english:window.WildI18n?.locale==="en"});drawWeaponScrapLabels();if(!use3D)drawThreatNames(false);drawRemainsLabels();
  if(mode==="play"&&P)window.WildPackTactics?.draw?.(ctx,project(P.x,P.y),dpr,elapsed);
 }else if(deathSharePending){
  // Freeze the fatal scene with the real cause still visible, not a clean background frame.
  // UFO saucers are drawn on the shared 2D overlay even when WebGL renders the terrain.
  window.WildUFO?.draw?.(ctx,project,{mode:"play",drawAbductee:(c,actor,sx,sy,scale,isPlayer)=>{
   const drawable=isPlayer?P:actor;if(!drawable)return;
   c.save();c.translate(sx,sy);c.scale(scale,scale);
   c.transform(VIEW.a,VIEW.b,VIEW.c,VIEW.d,0,0);
   c.translate(-(drawable.x||0),-(drawable.y||0));drawCreature(drawable,isPlayer);c.restore();
  }});
  window.WildApparitions?.draw?.(ctx,projectGroundLabel,{mode:"play",P});
  window.WildDisaster?.draw?.(ctx,project,elapsed/120,use3D,projectGroundLabel,vw,vh);
  window.WildFloodRescue?.draw?.(ctx,project,{P,mobs,elapsed,mode:"play",lineBlocked,
   floodDepth:(x,y)=>window.WildDisaster?.floodDepth?.(x,y,elapsed/120)||0,
   isPrey:m=>!!species[m.type]?.prey});
  drawLightning();
 } // Keep mission and enemy labels off the dying animal.
 if(mode==="dying"&&deathSharePending){
  deathSharePending=false;
  try{window.WildDeathShare?.capture?.({scene:canvas,gpu:use3D?window.Wild3D?.captureDeathFrame?.():null});}
  catch(err){console.warn("Death screenshot failed",err)}
 }
 // Let the dying animal remain visible briefly before the world closes in.
 drawDeathVignette();
}
let lastAudioMode=null;
function loop(t){
 try {
 if(mode!==lastAudioMode){
  lastAudioMode=mode;
  if(mode!=="play")window.WildAudio?.update({mode,weather,area:0,danger:false});
 }
 // Keep simulation capped, but let the 2.2s death animation track real time on slow phones.
 const frameSeconds=Math.max(0,(t-last)/1000||.016);
 let dt=Math.min(.035,frameSeconds);last=t;
 if(objectiveBannerTime>0&&t>=objectiveBannerTime){
  objectiveBannerTime=0;$("objective-banner").classList.remove("visible");
 }
 if(huntSlowUntil>0&&(t>=huntSlowUntil+520||mode!=="play")){
  huntSlowUntil=0;$("hunt-cinematic").classList.remove("show");
 }
 if(mode==="milestone"&&t>=milestoneUntil)finishMissionMilestone();
 // The QA panel is a pause surface: no time, hunger, enemy AI, or Pad actions
 // advance while selecting a scenario. Closing it resumes the actual event.
 if(!window.WildDebugMode?.open)window.WildGamepad?.poll?.(dt);
 if(mode==="play"&&!window.WildDebugMode?.open)presentQueuedBossRecruit();
 const dodgeScale=window.WildDodgeCounter?.timeScale(mode==="play"&&!window.WildDebugMode?.open?P:null,frameSeconds)??1;
 if(mode==="play"&&!window.WildDebugMode?.open)update(dt*Math.min(dodgeScale,t<huntSlowUntil?.28:1));
 else if(mode==="dying"&&!window.WildDebugMode?.open)advanceDeath(Math.min(.20,frameSeconds));
 else huntSlowUntil=0;
 // Freeze 2D/WebGL gameplay behind achievement and tutorial.
 if((mode!=="guide"&&mode!=="milestone")||guideNeedsFrame){drawScene();guideNeedsFrame=false}
 } catch(error) {
  // An NPC or GPU exception must never permanently stop input and the animation loop.
  console.error("WILD RECLAIM: frame failed",error);
  if(mode==="play"||mode==="dying"){
   resetControls();mode="pause";show("pause");
  }
  // After a renderer failure, retry on Canvas2D instead of keeping a blank WebGL surface.
  if(window.Wild3D?.available){window.Wild3D.available=false;const gpu=document.getElementById("scene3d");if(gpu)gpu.style.display="none";}
 } finally {requestAnimationFrame(loop);}
}
requestAnimationFrame(loop);
const act=code=>{if(mode!=="play"||isControlBlocked())return;if(code==="jump"&&jump())window.WildFirstSteps?.event?.("jump");if(code==="dash")dash();if(code==="instinct")instinct();if(code==="carry"){if(P.carry)putDownFood();else carryFood();}if(code==="den")upgradeDen();if(code==="eat"&&P.eatCD<=0){P.eatCD=.34;eat()}if(code==="attack"&&!handleBonePress())attack()};
function keyDown(e){
 const k=e.key.toLowerCase();
 // Menus and pause remain accessible; possession blocks gameplay inputs.
 if(mode==="play"&&isControlBlocked()&&!["p","escape","f","m","-","_","=","+"].includes(k)){
  if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();
  return;
 }
 if(["arrowup","arrowdown","arrowleft","arrowright"," ","shift"].includes(k))e.preventDefault();
 if(e.repeat&&["shift","q","p","escape","f","l","m","g","h"].includes(k))return;
 const alreadyHeld=keys.has(k);
 if(mode==="play")keys.add(k);
 if(mode==="play"&&!alreadyHeld&&!e.repeat&&(k==="j"||k===" ")&&handleBonePress())return;
 
 if(mode==="inventory"){if(k==="escape")closeDenInventory();return}
 if(mode==="guide"){if(k==="enter"||k===" "||k==="escape")closeTutorial();return}
 if(k==="shift"||k==="k"){
  if(!alreadyHeld&&tryPounceDodge())return;
  // Either key order works: SHIFT+L leaps instead of a ground dash.
  if(P&&AERIAL_POUNCE_PROFILES[P.type]&&mode==="play"&&P.jumpTime<=0){
   const token=++keyboardDashToken;
   setTimeout(()=>{if(token===keyboardDashToken&&mode==="play")act("dash");},105);
  }else act("dash");
 }
 if(k==="l")act("jump");
 if(k==="r")act("instinct");
 if(k==="e"){if(mode==="play"&&P&&(nearestGrowthBone()||nearestWeaponScrap(95)||starterKeyboardReady()))contextAction(false);else act("eat");}if(k==="g")act("carry");if(k==="h")act("den");
 if(k==="escape"&&mode==="map")toggleWorldMap();else if(k==="p"||k==="escape")togglePause();
 if(k==="f")fullScreen();if(k==="m")toggleWorldMap();if(k==="-"||k==="_")adjustZoom(-.13);if(k==="="||k==="+")adjustZoom(.13);
}
document.addEventListener("keydown",keyDown);document.addEventListener("keyup",e=>{keys.delete(e.key.toLowerCase())});
window.addEventListener("blur",()=>{
 // Mobile browser chrome, orientation controls and native dialogs may blur while visible.
 // Only a genuinely hidden page should auto-pause; visibilitychange handles app switching.
 if(!document.hidden)return;
 if(mode==="play"){resetControls();mode="pause";show("pause");saveAuto();}
 else if(mode==="upgrade"||mode==="guide"||mode==="inventory"||mode==="milestone")saveAuto();
});
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){
  if(mode==="play"){resetControls();mode="pause";show("pause");saveAuto();}
  else if(mode==="pause"||mode==="upgrade"||mode==="guide"||mode==="inventory"||mode==="milestone"){saveAuto();if(mode==="guide"||mode==="milestone")guideNeedsFrame=true;}
 }
});
window.addEventListener("pagehide",saveAuto);
window.addEventListener("beforeunload",saveAuto);
function resetControls(){
 bonePressConsumed=false;
 ++keyboardDashToken;pounceTouchConsumed=false;
 keys.clear();if(P){resetRush();P.sprintExhausted=false;}joy.id=null;joy.x=0;joy.y=0;gamepadAxes.x=0;gamepadAxes.y=0;
 heldActions.touchAttack=false;heldActions.padAttack=false;heldActions.touchSprint=false;heldActions.padSprint=false;
 for(const timer of touchHoldTimers.values())clearTimeout(timer);touchHoldTimers.clear();
 for(const [id,pointers] of activeTouchPointers){
  for(const pointerId of [...pointers]){try{$(id).releasePointerCapture?.(pointerId)}catch(_){}}
  pointers.clear();
 }
  for(const id of orbitPointers.keys()){try{gameSurface.releasePointerCapture?.(id)}catch(_){}}
  orbitPointers.clear();lastPinchDistance=0;
 if(knob)knob.style.transform="translate(0,0)";
 for(const id of ["attack-touch","dash-touch","jump-touch","action-touch","species-skill-touch"])$(id).classList.remove("down");
}
function togglePause(){
 if(mode==="play"){
  resetControls();mode="pause";show("pause");objectiveBannerTime=0;huntSlowUntil=0;$("hunt-cinematic").classList.remove("show");$("objective-banner").classList.remove("visible");window.WildAudio?.update({mode:"pause",weather,area:P?regionAt(P.x,P.y):0,danger:false});
  $("checkpoint-save-status").textContent=saveAuto()?"現在の状態を自動保存しました":"自動保存に失敗しました";
 }else if(mode==="pause"){mode="play";show("");autosaveClock=0;}
}
function fullScreen(){
 if(!document.fullscreenElement){document.documentElement.requestFullscreen?.().catch(()=>{});return}
 try{screen.orientation?.unlock?.()}catch(e){}
 document.exitFullscreen?.().catch(()=>{});
}
function updateRotationButton(){
 const b=$("rotate-btn");
 if(b)b.textContent=window.innerWidth>window.innerHeight?"縦画面に戻す":"横画面にする";

}
async function setFullscreenOrientation(target,note){
 if(note)note.textContent="";
 let fullscreenReady=!!document.fullscreenElement;
 if(!fullscreenReady){
  try{
   if(!document.documentElement.requestFullscreen)throw Error("fullscreen unavailable");
   await document.documentElement.requestFullscreen({navigationUI:"hide"});
   fullscreenReady=!!document.fullscreenElement;
  }catch(e){
   if(note)note.textContent="全画面にできません。端末を横向きにすると横画面で遊べます。";
  }
 }
 // Keep fullscreen even when the device/browser blocks orientation lock.
 // iOS Safari and some Android WebViews require physical rotation instead.
 try{
  if(!screen.orientation?.lock)throw Error("orientation lock unavailable");
  await screen.orientation.lock(target);
  if(note)note.textContent=(target==="landscape"?"横画面":"縦画面")+"に切り替えました。開始・続きからを選んでください。";
  resize();updateRotationButton();
  return true;
 }catch(e){
  if(note&&fullscreenReady)note.textContent="全画面にしました。自動回転をONにして端末を横向きにしてください。";
  else if(note&&!note.textContent)note.textContent="端末の自動回転をONにして横向きにしてください。";
  updateRotationButton();
  return false;
 }
}
async function rotateScreen(){
 const target=window.innerWidth>window.innerHeight?"portrait":"landscape";
 await setFullscreenOrientation(target,$("rotate-help"));
}
document.addEventListener("fullscreenchange",()=>{
 if(!document.fullscreenElement){try{screen.orientation?.unlock?.()}catch(e){}}
 updateRotationButton();
});
window.addEventListener("resize",updateRotationButton);
window.addEventListener("orientationchange",updateRotationButton);
function selectNewGameAnimal(type){
 if(!Object.prototype.hasOwnProperty.call(animals,type))return false;
 choice=type;
 document.querySelectorAll(".animal-card").forEach(c=>{
  const selected=c.dataset.animal===choice;
  c.classList.toggle("selected",selected);
  c.setAttribute("aria-pressed",String(selected));
 });
 const selected=$("new-game-animal-label");
 if(selected)selected.textContent="新規ゲームの操作動物："+animals[choice].name;
 return true;
}
document.querySelectorAll(".animal-card").forEach(b=>b.addEventListener("click",()=>{selectNewGameAnimal(b.dataset.animal);playEffect("menu")}));
function resetWorldHistoryForNewGame(){
 // Distinct from Continue, checkpoint restore, and same-world retry.
 // Reset the persisted clock BEFORE the next saveAuto() reads its max elapsed.
 const fresh={version:1,elapsed,worldYearsElapsed:0,lightningHistory:[],discoveredSites:[],earnedDiscoveries:[],savedAt:Date.now()};
 localStorage.setItem(WORLD_CHRONICLE_KEY,JSON.stringify(fresh));
 localStorage.removeItem("wild-reclaim-ufo-abduction-history-v1");
 localStorage.removeItem(CAVE_SEAL_KEY);
 localStorage.removeItem(CAVE_ROUTE_KEY);caveRouteClock=0;
 // An explicitly new world cannot retain an unresolved kill from the previous world.
 localStorage.removeItem(window.WildBossRoster?.PENDING||"wild-reclaim-boss-pending-v1");
 caveSealTickClock=0;caveSealNoticeAt=-100;
 window.WildDisaster?.resetWorld?.();
 window.WildWorldEnd?.reset?.();finaleStateCache={stamp:-Infinity,data:null};syncWorldEndTerrain(true);
 window.WildApparitions?.resetWorld?.();
 window.WildUFO?.resetWorld?.();
 lightningHistory=[];worldChronicleSaveClock=0;
 // A new world also begins with an empty den; old snapshots keep their own stores.
 denLevel=1;denStores=normalizeDenStores(null,0);syncDenStash();denMeatLots=[];
 territoryClaims=[false,false,false];territoryLastSupply=[day,day,day];
 saveDenLevel();saveDenStash();saveTerritoryClaims();
}
function reportLaunchFailure(error){
 console.error("WILD RECLAIM launch failed",error);
 resetControls();mode="menu";show("menu");
 const note=$("menu-landscape-note");
 note.textContent="ゲームを開始できません。ページを更新して再度お試しください。";
 note.setAttribute("data-error","true");
}
function launchGame(snapshot=null,newWorld=false){
 const debugLaunchCompleted=()=>{if(window.WildDebugSandbox?.active)window.WildDebugMode?.onGameLaunch?.();};
 const note=$("menu-landscape-note");
 note.removeAttribute("data-error");
 try{
  if(snapshot){
   if(restoreSnapshot(snapshot)){
    pendingBossRecruit=window.WildBossRoster?.pendingOffer?.()||null;
    debugLaunchCompleted();if(!window.WildDebugSandbox?.active)window.HimanekoGameCount?.track('start',0);return true;
   }
   reportLaunchFailure(new Error("snapshot restore returned false"));
   note.textContent="保存データを再開できません。最初からプレイを選んでください。";
   note.setAttribute("data-error","true");return false;
  }
  // Build the boss as the first actor instead of briefly spawning a normal animal.
  const titleBossRoster=safeBossRoster();
  const startingBoss=titleBossRoster?.members?.find(m=>m.id===titleBossRoster.activeId);
  if(startingBoss&&animals[startingBoss.type])choice=startingBoss.type;
  if(start(newWorld)){if(newWorld)resetWorldHistoryForNewGame();
   if(startingBoss&&!applyBossLeader(false)){
    reportLaunchFailure(new Error("selected boss placement failed"));return false;
   }
   pendingBossRecruit=newWorld?null:window.WildBossRoster?.pendingOffer?.()||null;
   announceObjective();debugLaunchCompleted();if(!window.WildDebugSandbox?.active)window.HimanekoGameCount?.track('start',0);return true}
  reportLaunchFailure(new Error("world initialization returned false"));return false;
 }catch(error){reportLaunchFailure(error);return false}
}
// An in-page confirmation works in Android in-app browsers where window.confirm is blocked.
function hideNewGameConfirmation(){
 const panel=$("new-game-confirm");
 if(panel)panel.classList.add("hidden");
}


let squadOrder="follow";
const PARTY_COMMANDS={follow:"追従",attack:"攻撃",wait:"待機",flee:"逃走"};
function persistSquadVitals(){
 if(!P?.squadIndividualId)return;
 const core=window.WildSquad,r=core?.load?.();if(!r)return;
 for(const m of r.members){
  const actor=m.id===P.squadIndividualId?P:mobs.find(q=>q.squadIndividualId===m.id&&q.hp>0);
  if(actor){
   m.hpRatio=Math.max(0,Math.min(1,actor.hp/Math.max(1,actor.maxHp)));
   if(actor===P){m.level=Math.max(1,actor.level||m.level||1);m.xp=Math.max(0,Number(actor.xp)||0);m.combatNextXp=actor.nextXp;}
  }
 }
 core.save(r);
}
// Restore outgoing HP/level/XP after a rejected switch without replacing
// the ownership ledger (including permanently dead/released IDs).
function rollbackOutgoingSquadVitals(actor,baseline){
 if(!actor?.squadIndividualId||!baseline)return true;
 const core=window.WildSquad,roster=core?.load?.();
 if(!roster?.members)return false;
 const old=baseline.members?.find(m=>m.id===actor.squadIndividualId);
 const live=roster.members.find(m=>m.id===actor.squadIndividualId);
 if(!old||!live||live.alive===false)return false;
 live.hpRatio=old.hpRatio;live.level=old.level;live.xp=old.xp;live.combatNextXp=old.combatNextXp;
 try{return core.save(roster)!==false;}catch(error){
  console.error("Outgoing squad vitals rollback failed",error);return false;
 }
}
function rollbackOutgoingBossVitals(actor,baseline){
 if(!actor?.bossIndividualId||!baseline)return true;
 const core=window.WildBossRoster;
 let roster;
 try{roster=core?.load?.();}catch(_){return false;}
 const old=baseline.members?.find(m=>m.id===actor.bossIndividualId);
 const live=roster?.members?.find(m=>m.id===actor.bossIndividualId);
 if(!old||!live||live.type!==old.type)return false;
 if(!core?.updateVitals?.(actor.bossIndividualId,old.hpRatio,old.level))return false;
 try{
  const check=core.load().members.find(m=>m.id===actor.bossIndividualId);
  return !!check&&Math.abs(check.hpRatio-old.hpRatio)<.000001&&check.level===old.level;
 }catch(_){return false;}
}
function partySpawnPosition(i){
 for(const distance of [80,110,155,210,270])for(let k=0;k<12;k++){
  const a=(P.dir||0)+Math.PI+(i?.65:-.65)+k*Math.PI/6;
  const x=P.x+Math.cos(a)*distance,y=P.y+Math.sin(a)*distance;
  if(x<40||y<40||x>WORLD.w-40||y>WORLD.h-40||collides(x,y,33)||waterBlocksLand(x,y))continue;
  if(mobs.some(m=>m.hp>0&&Math.hypot(m.x-x,m.y-y)<(m.r||20)+35))continue;
  return {x,y};
 }
 return {x:P.x,y:P.y};
}
function makePartyMate(member,i,pos=null,hp=null){
 const a=animals[member.species];if(!a)return null;
 const spot=pos||partySpawnPosition(i);
 const template=window.WildCompanions?.create?.(P.type,spot.x,spot.y,species)||{};
 const maxHp=Math.max(1,Math.round(a.hp*(member.iv?.hp||1)*Math.pow(1.045,Math.max(0,(member.level||1)-1))));
 return {...template,x:spot.x,y:spot.y,type:member.species,r:a.r,color:a.color,belly:a.belly,
  hp:hp==null?Math.max(1,Math.round(maxHp*(member.hpRatio??1))):Math.max(1,Math.min(maxHp,hp)),maxHp,
  companion:true,companionOwner:P.type,squadIndividualId:member.id,squadName:member.name,
  squadOrder,squadSpeedIV:(member.iv?.speed||1)*(1+.012*Math.max(0,(member.level||1)-1)),squadAttackIV:(member.iv?.attack||1)*(1+.025*Math.max(0,(member.level||1)-1)),
  level:member.level||1,xp:member.xp||0,squadGrowthLevel:member.level||1,squadLevel:member.level||1,dir:P.dir||0,vx:0,vy:0,step:0,flash:0,swing:0,
  companionAttackCD:0,companionHurtCD:1};
}
function syncSquadFollowers(){
 // SOLO5: stored animals never spawn as AI actors. Remove legacy companion mobs
 // restored from SAVE_SCHEMA2 before gameplay can update or render them.
 mobs=mobs.filter(m=>!m.companion&&!m.squadIndividualId);
 syncSquadHud();
}

function partyCombat(){
 return !!P&&(elapsed-(P.lastCombatAt??-100)<4||mobs.some(m=>m.hp>0&&!m.companion&&!species[m.type]?.prey&&(m.alert>0||m.windup>0)&&dist(P,m)<230));
}
function squadCommand(cmd){
 if(!PARTY_COMMANDS[cmd]||!P?.squadIndividualId)return;
 squadOrder=cmd;
 for(const m of mobs)if(m.squadIndividualId&&m.hp>0){m.squadOrder=cmd;m.squadWait=cmd==="wait"?{x:m.x,y:m.y}:null;}
 syncSquadHud();saveAuto();notify("仲間："+PARTY_COMMANDS[cmd]);
}
function syncSquadHud(){
 // The old party/AI command HUD is retired. Ownership is shown in the title UI.
 const root=$("squad-party-hud");if(root){root.classList.add("hidden");root.style.display="none";}
}

// SOLO5: reserve animals have no companion mob. Always switch by the durable
// selected roster ID; do not revive the retired three-AI-party behavior.
function switchSquadLeader(id,death=false){
 const roster=window.WildSquad?.load?.();
 const member=roster?.members?.find(m=>m.id===id&&m.alive!==false);
 if(!member||!animals[member.species]||!P)return false;
 if(!death&&(mode!=="play"||partyCombat())){notify("戦闘中は交代できません");return false;}
 if(death&&(mode!=="over"||!deathSavedWorld))return false;
 // Keep the previous durable selection so a failed habitat switch cannot
 // leave a saved leader different from the animal still being controlled.
 const priorLeaderId=roster?.leaderId||P.squadIndividualId||null;
 // Selection must be stored before the controlled actor is changed.
 const choiceResult=window.WildSquad?.selectActive?.(id);
 if(!choiceResult?.ok){notify(choiceResult?.reason||"操作個体を保存できません");return false;}
 if(!death){
  persistSquadVitals();
  if(!applySquadLeader()){
   if(priorLeaderId&&priorLeaderId!==id){
    const rollback=window.WildSquad?.selectActive?.(priorLeaderId);
    if(!rollback?.ok)notify("操作個体の選択を復元できません。セーブを保護し、再読み込みしてください");
   }
   notify("選択した動物で再開できません");return false;
  }
  syncHUD();notify((member.name||member.speciesName)+"を操作中");
  return true;
 }
 // The dead animal is already tombstoned. Begin the living successor at
 // a real safe den (or water habitat for fish) in the SAME world and year.
 const oldMode=mode,oldActor={...P},oldChoice=choice;mode="play";
 const abort=message=>{
  P=oldActor;choice=oldChoice;mode=oldMode;show("result");
  // Save failure must not silently make a different animal the next Continue.
  // Restore only our selection; a newer roster from another tab is protected.
  if(priorLeaderId&&priorLeaderId!==id){
   const current=window.WildSquad?.load?.();
   const ours=current?.leaderId===id&&current.updatedAt===choiceResult.roster?.updatedAt;
   if(current?.leaderId!==priorLeaderId&&(!ours||!window.WildSquad.selectActive(priorLeaderId)?.ok)){
    deathSavedWorld=false;
    showSquadDeathPicker(current||{members:[]});
    notify("後継の保存を確認できません。再読み込みして「続きから」を確認してください");
    return false;
   }
  }
  notify(message);return false;
 };
 // Determine the successor's real habitat BEFORE applying the selected
 // species: the dead player may have fallen in a remote cliff/wall or water.
 const spawn=member.species==="carp"?START_LOCATIONS.river:(closestDen(P,true)||START_LOCATIONS.home);
 P.x=spawn.x;P.y=spawn.y;
 P.groundZ=0;P.jumpHeight=0;P.flying=false;P.flightAltitude=0;
 if(!applySquadLeader(false,false)){
  return abort("後継個体を復旧できません");
 }
 P.groundZ=0;P.jumpHeight=0;P.flying=false;P.flightAltitude=0;
 P.flightLanding=false;P.flightLandingWarned=false;
 P.jumpTime=0;P.pounceTime=0;P.dashTime=0;P.fallTime=0;
 P.pendingStrike=false;P.windup=0;P.stun=0;P.poisonTime=0;
 P.strongWound=0;P.deathPose=0;P.deathReason=null;P.fissureFall=null;P.logVault=null;
 P.vx=0;P.vy=0;P.hidden=false;P.carry=null;
 P.inheritedTraits={};P.bornAtWorldSeconds=elapsed;
 P.hunger=Math.max(70,Number.isFinite(P.hunger)?P.hunger:0);
 P.sp=Math.min(P.maxSp||100,Math.max(50,P.sp||0));
 P.lastCombatAt=elapsed-100;
 if(!ensureOwnedAnimalHabitat()){
  return abort("後継個体の安全な開始地点がありません");
 }
 resetControls();syncSquadFollowers();
 // Do not advance the year, wipe wildlife, reset trophies or change the
 // three-slot ownership ledger when selecting a successor.
 if(!saveAuto()){
  return abort("後継個体のセーブに失敗しました。データを保護してください");
 }
 deathSequenceTime=0;$("hud").style.opacity="";show("");
 window.WildAudio?.resetDeathFade?.();
 cam.x=clamp(P.x-vw/2,0,Math.max(0,WORLD.w-vw));
 cam.y=clamp(P.y-vh/2,0,Math.max(0,WORLD.h-vh));
 $("squad-death-choice")?.classList.add("hidden");
 if(!debugTutorialSession)window.WildTrophies?.record?.("species-lead",{type:choice},notify);
 syncHUD();notify((member.name||member.speciesName)+"で同じ世界を継続");return true;
}
function showSquadDeathPicker(roster){
 const panel=$("squad-death-choice");if(!panel)return;
 panel.classList.remove("hidden");panel.replaceChildren();
 if(!deathSavedWorld){panel.classList.add("hidden");return;}
 const label=document.createElement("strong");label.textContent="残った仲間からリーダーを選択";panel.append(label);
 const heir=roster.members.find(m=>m.id===eligibleDeathHeirId);
 const ordered=heir?[heir,...roster.members.filter(m=>m.id!==heir.id)]:roster.members;
 for(const m of ordered){const b=document.createElement("button");b.type="button";
  b.dataset.successorId=m.id;
  b.textContent=(m.name||m.speciesName)+(m===heir?"（子・第"+m.generation+"世代）":"　"+(m.grade||"")+"評価");
  b.addEventListener("click",()=>switchSquadLeader(m.id,true));panel.append(b);
 }
}
// Terrain-aware yellow triangle above the directly controlled animal.
// Identical for WebGL and Canvas, including legacy saves; no ring or text.
function drawSquadFieldMarkers(use3D=false){
 if(!P||P.hp<=0)return;
 const head=projectGroundLabel(P.x,P.y,Math.max(0,P.groundZ||0,P.jumpHeight||0));
 if(!head||!Number.isFinite(head.x)||!Number.isFinite(head.y))return;
 const height=Math.max(26,P.r*cameraZoom*1.4+12);
 const y=head.y-height;
 if(y<-15||y>vh+15)return;
 const size=clamp(Math.round(11*cameraZoom),9,15);
 ctx.save();ctx.fillStyle="#ffe032";
 ctx.beginPath();ctx.moveTo(head.x-size*.8,y-size*.85);
 ctx.lineTo(head.x+size*.8,y-size*.85);ctx.lineTo(head.x,y+size*.65);
 ctx.closePath();ctx.fill();ctx.restore();
}

$("squad-party-hud")?.addEventListener("click",e=>{
 const b=e.target.closest?.("button");if(!b)return;
 if(b.dataset.squadOrder)squadCommand(b.dataset.squadOrder);
 if(b.dataset.squadId)switchSquadLeader(b.dataset.squadId);
});

// Dedicated bosses never take a normal gacha slot or spawn reserve AI companions.
function applyBossLeader(writeSnapshot=true){
 const r=safeBossRoster(),boss=r?.members?.find(m=>m.id===r.activeId);
 if(!P||!boss||!animals[boss.type])return false;
 if(P.bossIndividualId===boss.id&&P.type===boss.type)return true;
 // A boss-to-boss swap must not discard unsaved HP or level.
 // A tombstoned boss in a legacy autosave cannot be persisted again.
 // Do not block switching to another genuinely owned surviving boss.
 if(P.bossIndividualId&&r.members.some(m=>m.id===P.bossIndividualId)&&
  window.WildBossRoster?.updateVitals?.(P.bossIndividualId,P.hp/Math.max(1,P.maxHp),P.level)!==true){
  notify("元のボスのHP・レベルを保存できません。切替を中止しました");
  return false;
 }
 if(P.squadIndividualId)persistSquadVitals();
 const old={...P},oldChoice=choice,base=animals[boss.type];
 choice=boss.type;P.type=boss.type;P.base=base;P.r=base.r;
 P.squadIndividualId=null;P.bossIndividualId=boss.id;P.squadName=boss.name;
 P.maxHp=Math.round(base.hp*Math.pow(1.045,Math.max(0,boss.level-1)));
 P.hp=Math.max(1,Math.round(P.maxHp*boss.hpRatio));
 P.damage=base.damage*(1+.025*Math.max(0,boss.level-1));
 P.speed=base.speed*(1+.012*Math.max(0,boss.level-1));
 P.rate=base.rate;P.level=boss.level;
 P.sp=Math.min(100,Math.max(35,Number(P.sp)||100));
 P.flying=false;P.flightAltitude=0;P.flightLanding=false;
 P.jumpTime=0;P.pounceTime=0;P.dashTime=0;P.fallTime=0;
 P.pendingStrike=false;P.strongWound=0;P.poisonTime=0;
 P.xp=0;P.nextXp=COMBAT_LEVELS.xpThreshold(P.level);P.combatXpVersion=2;
 initializeLife(P,elapsed,false);
 if(!ensureOwnedAnimalHabitat()){
  P=old;choice=oldChoice;notify("このボスの操作可能地点が見つかりません");return false;
 }
 syncSquadFollowers();syncSquadHud();syncHUD();
 if(writeSnapshot)saveAuto();
 return true;
}
// The selected owner must be able to move at its actual habitat.
// A fish selected from an inland save cannot be left stranded on pavement.
function ensureOwnedAnimalHabitat(){
 if(!P)return false;
 const ox=P.x,oy=P.y;
 if(P.type==="carp"){
  if(!fishWaterAt(P.x,P.y)||collides(P.x,P.y,P.r,P)){
   const nearby=nearestAquaticWater(P.x,P.y,P.r,regionAt(P.x,P.y));
   const river=START_LOCATIONS.river;
   const fallback=nearby||nearestAquaticWater(river.x,river.y,P.r,regionAt(river.x,river.y));
   if(!fallback)return false;
   P.x=fallback.x;P.y=fallback.y;
  }
 }else if(!WATER_PLAYABLES.has(P.type)&&!(P.type==="shoebill"&&waterDepth(P.x,P.y)<=.24)&&waterBlocksLand(P.x,P.y)&&!coastPaddleAllowed(P.x,P.y)){
  const bank=coastPaddleLanding(P)||nearestDryBank(P.x,P.y,P.r);
  if(!bank)return false;
  P.x=bank.x;P.y=bank.y;
 }
 // New radii must not put a larger animal inside a wall or cliff.
 recoverPlayerFromGap(P);
 if(collides(P.x,P.y,P.r,P))return false;
 if(P.x!==ox||P.y!==oy){
  P.groundZ=roofAt(P.x,P.y);P.jumpHeight=P.groundZ||0;
  P.jumpTime=0;P.pounceTime=0;P.dashTime=0;P.fallTime=0;
  P.vx=0;P.vy=0;
 }
 P.swimVisual=fishWaterAt(P.x,P.y)?1:0;
 return true;
}
// ガチャの所有個体を実際の移動・戦闘・セーブへ接続する。
function applySquadLeader(writeSnapshot=true,recordLead=true){
 const roster=window.WildSquad?.load?.();if(!P||!roster?.members?.length)return false;
 const member=roster.members.find(m=>m.id===roster.leaderId)||roster.members[0];
 if(!animals[member.species]){notify(member.speciesName+"の操作は準備中");return false;}
 // A failed habitat placement must not overwrite the live actor.
 const previousActor={...P},previousChoice=choice,outgoingBoss=P.bossIndividualId;
 // Persist the departing boss BEFORE replacing the actor. A failed write
 // must not switch to an ordinary animal with stale boss HP/level on disk.
 if(outgoingBoss&&safeBossRoster()?.members?.some(m=>m.id===outgoingBoss)&&
  window.WildBossRoster?.updateVitals?.(outgoingBoss,P.hp/Math.max(1,P.maxHp),P.level)!==true){
  notify("元のボスのHP・レベルを保存できません。切替を中止しました");
  return false;
 }
 P.bossIndividualId=null;
 const previousOwnerId=P.squadIndividualId;
 choice=member.species;const a=animals[choice];
 P.type=choice;P.base=a;P.r=a.r;P.squadIndividualId=member.id;
 P.squadName=member.name;P.squadGrowthRate=member.growthRate;
 P.maxHp=Math.max(1,Math.round(a.hp*(member.iv?.hp||1)*Math.pow(1.045,Math.max(0,(member.level||1)-1))));P.hp=Math.max(1,Math.round(P.maxHp*(member.hpRatio??1)));
 P.damage=a.damage*(member.iv?.attack||1)*(1+.025*Math.max(0,(member.level||1)-1));P.speed=a.speed*(member.iv?.speed||1)*(1+.012*Math.max(0,(member.level||1)-1));
 P.maxSp=100*(member.iv?.stamina||1);P.sp=Math.min(P.maxSp,100);
 P.level=member.level||1;
 const memberThreshold=Number(member.combatNextXp)||P.level*100;
 const memberGrowth=COMBAT_LEVELS.migrateXp(P.level,member.xp||0,memberThreshold);
 P.xp=memberGrowth.xp;P.nextXp=memberGrowth.nextXp;P.combatXpVersion=2;
 P.squadGrowthLevel=P.level;P.squadLevel=P.level;
 // Exploration perks belong to the continuing world; rebuild after leader base stats.
 const perks=new Set(earnedDiscoveries);
 if(perks.has("zoo")){P.maxHp+=12;P.hp=Math.min(P.maxHp,P.hp+12);}
 if(perks.has("factory"))P.speed=Math.round(P.speed*1.05);
 if(perks.has("summit"))P.speed=Math.round(P.speed*1.04);
 if(perks.has("deepcave")){P.maxHp+=14;P.hp=Math.min(P.maxHp,P.hp+14)}
 P.northwoodPerk=perks.has("northwood");P.headwaterPerk=perks.has("headwater");
 P.riverPerk=perks.has("river");P.foragePerk=perks.has("forest");
 P.rainGrip=perks.has("canal");P.instinctBonus=perks.has("ark");
 initializeLife(P,elapsed,false);
 if(!FLYING_PLAYABLES.has(choice)||previousOwnerId!==member.id){
  P.flying=false;P.flightAltitude=0;P.flightLanding=false;P.flightLandingWarned=false;
  P.jumpHeight=P.groundZ||0;
 }
 if(!ensureOwnedAnimalHabitat()){
  P=previousActor;choice=previousChoice;
  notify("操作個体の移動可能地点が見つかりません。元の動物で続行");
  return false;
 }
 // Outgoing boss vitals were committed before mutating the player actor.
 syncSquadFollowers();syncSquadHud();if(writeSnapshot)saveAuto();
 if(recordLead&&!debugTutorialSession)window.WildTrophies?.record?.("species-lead",{type:choice},notify);
 return true;
}
window.addEventListener("wild-squad-updated",()=>{if(mode==="menu")refreshSaveMenu();});
let bossSelectionRollback=false;
window.addEventListener("wild-boss-selected",event=>{
 if(mode==="menu"){refreshSaveMenu();window.WildBossRoster?.renderTitle?.();return;}
 if(bossSelectionRollback||!P||!["play","pause","inventory"].includes(mode))return;
 const selectedId=event.detail?.id??null,previousId=P.bossIndividualId||null;
 if(selectedId===previousId)return;
 // The roster selection was persisted before this event. Keep a copy of
 // the live actor until BOTH habitat placement and world autosave succeed.
 const previousActor={...P},previousChoice=choice;
 const outgoingBossBaseline=window.WildBossRoster?.load?.();
 const outgoingSquadBaseline=window.WildSquad?.load?.();
 let switched=false,saved=false;
 try{
  if(selectedId)switched=applyBossLeader(false);
  else{
   persistSquadVitals();
   switched=applySquadLeader(false);
  }
  if(switched)saved=saveAuto()===true;
 }catch(error){
  console.error("Boss/ordinary leader switch could not be committed",error);
 }
 if(switched&&saved){
  notify(selectedId?"選択したボスで操作を再開":"通常動物で操作を再開");
  return;
 }
 // Do not leave an unsaved character active while the previous world save
 // still points to its former owner. No death/release ledger is modified.
 P=previousActor;choice=previousChoice;
 const bossVitalsRestored=rollbackOutgoingBossVitals(previousActor,outgoingBossBaseline);
 const squadVitalsRestored=rollbackOutgoingSquadVitals(previousActor,outgoingSquadBaseline);
 if(!bossVitalsRestored||!squadVitalsRestored)
  notify("切替前のHP・レベル復元に失敗。再読み込み前にバックアップしてください");
 syncSquadFollowers();syncSquadHud();syncHUD();
 bossSelectionRollback=true;
 try{
  const rollback=window.WildBossRoster?.select?.(previousId);
  if(!rollback?.ok)notify("ボス選択の復元に失敗。再読み込み前にデータをバックアップしてください");
 }finally{bossSelectionRollback=false;}
 notify(switched?"世界セーブに失敗。元の動物に戻しました":"移動可能地点がなく元の動物に戻しました");
});

window.addEventListener("wild-squad-selected",event=>{
 if(!P||!["play","pause","inventory"].includes(mode))return;
 if(event.detail?.memberId===P.squadIndividualId)return;
 // A leader selection has already been saved. The live actor only changes
 // permanently when the world snapshot can also be committed.
 const previousActor={...P},previousChoice=choice;
 const outgoingVitalsBaseline=window.WildSquad?.load?.();
 const previousId=P.squadIndividualId||null,previousBossId=P.bossIndividualId||null;
 let switched=false,saved=false;
 try{
  persistSquadVitals();
  switched=applySquadLeader(false);
  if(switched)saved=saveAuto()===true;
 }catch(error){console.error("Squad leader switch could not be committed",error);}
 if(switched&&saved){syncHUD();notify("選択した動物で操作を再開");return;}
 P=previousActor;choice=previousChoice;
 const vitalsRestored=rollbackOutgoingSquadVitals(previousActor,outgoingVitalsBaseline);
 if(!vitalsRestored)notify("個体HP・レベルの復元に失敗。再読み込み前にバックアップしてください");
 syncSquadFollowers();syncSquadHud();syncHUD();
 let restored=false;
 if(previousId){
  try{restored=window.WildSquad?.selectActive?.(previousId)?.ok===true;}catch(_){}
 }else if(previousBossId){
  try{restored=window.WildBossRoster?.select?.(previousBossId)?.ok===true;}catch(_){}
 }
 if(!restored)notify("操作個体の選択復元に失敗。再読み込み前にデータをバックアップしてください");
 notify(switched?"世界セーブに失敗。元の動物に戻しました":"移動可能地点がなく元の動物に戻しました");
});
window.addEventListener("wild-squad-released",event=>{
 if(!P||event.detail?.memberId!==P.squadIndividualId)return;
 if(["play","pause","inventory"].includes(mode)){
  const r=window.WildSquad?.load?.();
  if(r?.members?.length){applySquadLeader();syncHUD();}
  else{
   const boss=safeBossRoster()?.members?.[0];
   // Losing the last ordinary animal never forces a new gacha if a boss survives.
   if(boss){
    const selected=safeBossRoster()?.activeId===boss.id||window.WildBossRoster?.select?.(boss.id)?.ok===true;
    if(selected&&applyBossLeader()){syncHUD();return;}
   }
   persistWorldChronicle();clearAutoSave();resetControls();mode="menu";show("menu");refreshSaveMenu();
  }
 }
});
window.addEventListener("wild-squad-reset",()=>{clearAutoSave();if(mode==="menu")refreshSaveMenu();});
window.addEventListener("wild-squad-refilled",()=>{
 if(mode!=="inventory"||!P||!atDen())return;
 syncSquadFollowers();syncSquadHud();saveAuto();
});
window.addEventListener("wild-squad-start",()=>{
 const r=window.WildSquad?.load?.();const m=r?.members?.find(x=>x.id===r.leaderId);
 if(!m||!animals[m.species]){notify("この種の操作は未実装です");return;}
 choice=m.species;window.__wildSquadStartAuthorized=true;
 try{startSelectedNewGame()}finally{window.__wildSquadStartAuthorized=false}
});

function startSelectedNewGame(){
 if(window.WildSquad && !window.__wildSquadStartAuthorized&&!safeBossRoster()?.activeId){window.WildSquadGachaUI?.open?.();return false;}
 if(mode!=="menu")return false;
 hideNewGameConfirmation();
 // Use the CURRENT selection, never the species from the continue/checkpoint slot.
 if(!safeBossRoster()?.activeId&&!selectNewGameAnimal(choice))return false;
 if(!launchGame(null,true))return false; // Only explicit NEW GAME resets the world; old checkpoints remain.
 if(!safeBossRoster()?.activeId)applySquadLeader();
 saveAuto();
 return true;
}
// The title gacha UI owns reset confirmation and the button event independently of the game engine.
$("confirm-new-game-btn").addEventListener("click",startSelectedNewGame);
$("cancel-new-game-btn").addEventListener("click",hideNewGameConfirmation);
selectNewGameAnimal(choice);
$("continue-btn").addEventListener("click",()=>{
 if(mode!=="menu")return;
 const roster=window.WildSquad?.load?.();
 const bossRoster=safeBossRoster();
 let selectedBoss=bossRoster?.members?.find(m=>m.id===bossRoster.activeId);
 // A survivor in the separate boss collection is enough to keep playing;
 // no fresh ordinary gacha is required when the old squad has died.
 if(!selectedBoss&&!roster?.members?.length&&bossRoster?.members?.length){
  const firstBoss=bossRoster.members[0];
  if(window.WildBossRoster?.select?.(firstBoss.id)?.ok)selectedBoss=firstBoss;
 }
 if(roster?.pendingStart&&roster.members?.length&&!selectedBoss){
  const leader=roster.members.find(m=>m.id===roster.leaderId)||roster.members[0];
  if(!leader||!animals[leader.species]){notify("操作できる動物を選んでください");return;}
  choice=leader.species;
  if(launchGame(null,roster.newWorldOnStart!==false)){
   if(!safeBossRoster()?.activeId)applySquadLeader();
   window.WildSquad?.markStarted?.();saveAuto();
  }
  return;
 }
 const snapshot=getAutoSnapshot(); // Checkpoints are retained for compatibility but not offered as a title resume path.
 if(roster?.members?.length&&!snapshot&&!selectedBoss){
  // Do not silently start a new world over an unreadable autosave.
  // Keep the raw bytes available for exporting and forensic recovery.
  let unreadable=false;
  try{unreadable=localStorage.getItem(AUTOSAVE_KEY)!==null}catch(_){unreadable=true}
  if(unreadable){
   const note=$("menu-landscape-note");
   note.textContent="セーブデータを読み込めないため、新しいデータでの上書きを停止しました。画面下から現在のデータをバックアップして保護してください。";
   note.setAttribute("data-error","true");
   return;
  }
  const leader=roster.members.find(m=>m.id===roster.leaderId)||roster.members[0];
  if(!leader||!animals[leader.species]){notify("編成リーダーを復旧できません");return;}
  choice=leader.species;
  // Resume the persistent world clock; only explicit NEW GAME resets to YEAR 0.
  if(launchGame(null,false)){
   if(!safeBossRoster()?.activeId)applySquadLeader();
   saveAuto();
  }
  return;
 }
 if(!snapshot&&bossRoster?.members?.length){
  // The absence of ordinary animals is not a gacha requirement. A corrupt
  // autosave is still protected from any boss-only restart overwriting it.
  let rawSave=null;
  try{rawSave=localStorage.getItem(AUTOSAVE_KEY)}catch(_){rawSave="unreadable"}
  if(rawSave!==null){
   const note=$("menu-landscape-note");
   note.textContent="セーブデータを読めません。JSONバックアップで保護してから復旧してください。";
   note.setAttribute("data-error","true");return;
  }
  const boss=selectedBoss||bossRoster.members[0];
  if(!selectedBoss&&!window.WildBossRoster?.select?.(boss.id)?.ok)return;
  choice=boss.type;
  if(launchGame(null,false))saveAuto();
  return;
 }
 if(window.WildSquad&&!snapshot){window.WildSquadGachaUI?.open?.();return;}
 if(launchGame(snapshot||null,!snapshot)&&!snapshot)saveAuto();
});
$("checkpoint-menu-btn").addEventListener("click",()=>{
 const target=$("checkpoint-list"),open=target.classList.contains("hidden");
 target.classList.toggle("hidden",!open);
 $("checkpoint-menu-btn").setAttribute("aria-expanded",String(open));
});
for(let i=0;i<3;i++)$("checkpoint-slot-"+i).addEventListener("click",()=>{
 if(mode!=="menu")return;
 const snapshot=getCheckpoints()[i];if(snapshot)launchGame(snapshot);else refreshSaveMenu();
});
$("checkpoint-save-btn").addEventListener("click",recordCheckpoint);
$("den-inventory-btn").addEventListener("click",openDenInventory);
$("world-finale-open")?.addEventListener("click",()=>{if(atDen()&&worldFinaleRead(true)?.kind==="victory")openDenInventory();});
$("den-inventory-close").addEventListener("click",closeDenInventory);
$("den-lineage-btn")?.addEventListener("click",prepareLineageAtDen);
document.querySelectorAll("[data-strong-trait]").forEach(b=>b.addEventListener("click",()=>inheritStrongTrait(b.dataset.strongTrait)));
$("den-companion-btn").addEventListener("click",recruitCompanion);
for(const key of ["meat","berries","legacy"])$("den-eat-"+key).addEventListener("click",()=>eatFromDen(key));
$("objective-toggle").addEventListener("click",()=>openTutorial());
$("tutorial-close").addEventListener("click",closeTutorial);
window.WildFirstStepsOnDone=()=>{if(P&&(mode==="play"||mode==="map"))notify("操作練習完了。世界を探索しよう",2.8);};
$("hud-details")?.addEventListener("click",()=>{
 const button=$("hud-details"),open=button.getAttribute("aria-expanded")!=="true";
 button.setAttribute("aria-expanded",String(open));$("hud").classList.toggle("hud-expanded",open);
});
$("first-steps-skip")?.addEventListener("click",()=>window.WildFirstSteps?.skip?.());
$("tutorial-next")?.addEventListener("click",()=>{
 if(mode!=="guide"||debugTutorialSession)return;
 closeTutorial();
 window.WildFirstSteps?.begin?.(P,true);
});
$("mission-close").addEventListener("click",()=>{
 $("mission").classList.add("hidden");
 $("objective-toggle").setAttribute("aria-expanded","false");
 $("objective-toggle").textContent="目標を見る";
});
// Pause BGM picker: works with touch, keyboard and gamepad-focused DOM controls.
const bgmPicker=$("pause-bgm-select"),bgmStatus=$("pause-bgm-status");
if(bgmPicker&&window.WildAudio){
 const options=window.WildAudio.tracks||[];
 if(options.length){
  bgmPicker.replaceChildren(...options.map(track=>{
   const option=document.createElement("option");
   option.value=track.id;option.textContent=track.name;return option;
  }));
 }
 bgmPicker.value=window.WildAudio.getMusicChoice?.()||"default";
 for(const slider of document.querySelectorAll("[data-audio-channel]")){
  const id=slider.dataset.audioChannel,label=slider.parentElement.querySelector("output");
  slider.value=String(window.WildAudio.getVolume(id));label.value=slider.value+"%";
  slider.addEventListener("input",()=>{label.value=window.WildAudio.setVolume(id,slider.value)+"%";});
 }
 bgmPicker.addEventListener("change",()=>{
  const selected=window.WildAudio.setMusicChoice?.(bgmPicker.value);
  if(!selected){bgmPicker.value=window.WildAudio.getMusicChoice?.()||"default";return;}
  if(bgmStatus)bgmStatus.textContent=bgmPicker.value==="silent"?"BGMをオフにしました。":soundEnabled?"選択した曲を再生中・次回も保持します":"選択を保存しました。右上の♪で音楽をONにできます。";
 });
}
$("resume-btn").addEventListener("click",togglePause);
$("pause-btn").addEventListener("click",togglePause);
$("quit-btn").addEventListener("click",()=>{if(P?.bossIndividualId)
  window.WildBossRoster?.updateVitals?.(P.bossIndividualId,P.hp/Math.max(1,P.maxHp),P.level);
 saveAuto();resetControls();mode="menu";$("world-map").classList.add("hidden");show("menu")});
$("retry-btn").addEventListener("click",()=>{
 if(mode!=="over"&&mode!=="clear")return; // Ignore queued double taps after resuming.
 if(P?.bossIndividualId){returnToTitleFromDeath();return}
 if(P?.squadIndividualId){
  if(!deathSavedWorld){notify("セーブを保護しました。再読み込みして続きから確認してください");return;}
  const r=window.WildSquad?.load?.();
  const heir=r?.members?.find(m=>m.id===eligibleDeathHeirId&&m.alive!==false);
  if(mode==="over"&&heir){switchSquadLeader(heir.id,true);return;}
  if(r?.members?.length){showSquadDeathPicker(r);return;}
  returnToTitleFromDeath();window.WildSquadGachaUI?.open?.();return;
 }
 const save=getCheckpoints().find(s=>s.player.type===P?.type);
 if(save){if(launchGame(save))notify("チェックポイントからリトライ");return;}
 if(launchGame())saveAuto();
});
function returnToTitleFromDeath(){
 if(mode!=="over"&&mode!=="clear")return false;
 deathSequenceTime=0;
 window.WildAudio?.resetDeathFade?.();
 $("hud").style.opacity="";
 resetControls();mode="menu";$("squad-party-hud")?.classList.add("hidden");show("menu");
 return true;
}
$("menu-btn").addEventListener("click",()=>{
 if(returnToTitleFromDeath())$("new-game-options")?.scrollIntoView?.({block:"nearest",behavior:"smooth"});
});
$("death-title-btn").addEventListener("click",returnToTitleFromDeath);
$("full-btn").addEventListener("click",fullScreen);
$("rotate-btn").addEventListener("click",rotateScreen);
function selectMenuOrientation(target){
 const portrait=target==="portrait";
 for(const [id,selected] of [["menu-portrait-btn",portrait],["menu-landscape-btn",!portrait]]){
  const button=$(id);button.classList.toggle("selected",selected);button.setAttribute("aria-pressed",String(selected));
 }
 $("menu-orientation-status").textContent="✓ 選択中："+(portrait?"縦画面":"横画面");
 const note=$("menu-landscape-note");
 if(portrait){
  try{screen.orientation?.unlock?.()}catch(e){}
  if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
  note.textContent="縦画面を選択しました。端末を縦にしてください。";
 }else setFullscreenOrientation("landscape",note);
}
$("menu-portrait-btn").addEventListener("click",()=>selectMenuOrientation("portrait"));
$("menu-landscape-btn").addEventListener("click",()=>selectMenuOrientation("landscape"));
updateRotationButton();
$("sound-btn").addEventListener("click",()=>{
 soundEnabled=!soundEnabled;$("sound-btn").textContent=soundEnabled?"♪":"×";
 window.WildAudio?.setEnabled(soundEnabled);
 $("sound-btn").title=soundEnabled?"BGM・環境音・効果音 ON":"BGM・環境音・効果音 OFF";
});
const miniControl=$("mini-map-control"),miniScaleLabel=$("mini-map-scale");
function setMiniScale(step){
 if(mode!=="play")return;
 miniScaleIndex=(miniScaleIndex+step+MINI_SPANS.length)%MINI_SPANS.length;
 miniScaleLabel.textContent=MINI_SCALE_NAMES[miniScaleIndex];
 miniControl.setAttribute("aria-label","周辺地図："+MINI_SCALE_NAMES[miniScaleIndex]+"。タップで表示範囲切替、長押しで詳細地図");
 drawMini();
}
let miniPressTimer=null,miniPressAt=null,miniLongPressed=false;
function clearMiniPress(){if(miniPressTimer!==null)clearTimeout(miniPressTimer);miniPressTimer=null;}
miniControl.addEventListener("pointerdown",e=>{
 if(mode!=="play"||e.button>0)return;
 e.preventDefault();e.stopPropagation();clearMiniPress();miniLongPressed=false;
 miniPressAt={id:e.pointerId,x:e.clientX,y:e.clientY};
 miniControl.setPointerCapture?.(e.pointerId);
 miniPressTimer=setTimeout(()=>{
  miniPressTimer=null;miniLongPressed=true;miniPressAt=null;
  if(mode==="play")toggleWorldMap();
 },550);
});
miniControl.addEventListener("pointermove",e=>{
 if(miniPressAt?.id===e.pointerId&&Math.hypot(e.clientX-miniPressAt.x,e.clientY-miniPressAt.y)>14){
  clearMiniPress();miniPressAt=null;
 }
});
miniControl.addEventListener("pointerup",e=>{
 if(!miniPressAt||miniPressAt.id!==e.pointerId){clearMiniPress();return;}
 e.preventDefault();e.stopPropagation();const wasLong=miniLongPressed;
 clearMiniPress();miniPressAt=null;if(!wasLong)setMiniScale(1);
});
miniControl.addEventListener("pointercancel",()=>{clearMiniPress();miniPressAt=null;});
miniControl.addEventListener("contextmenu",e=>e.preventDefault());
miniControl.addEventListener("keydown",e=>{
 if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();setMiniScale(1);}
});

$("map-close").addEventListener("click",toggleWorldMap);
function adjustZoom(delta){if(mode!=="play"||!Number.isFinite(delta))return;cameraZoom=clamp(Math.round((cameraZoom+delta)*100)/100,CAMERA_ZOOM_MIN,CAMERA_ZOOM_MAX);updateCameraView();}
document.querySelectorAll("[data-upgrade]").forEach(b=>b.addEventListener("click",()=>{if(mode!=="upgrade")return;const up=b.dataset.upgrade;
 if(up==="fang")P.damage=Math.min(1000000,Math.round(P.damage*1.25));else if(up==="fleet")P.speed=Math.min(P.base.speed*20,Math.round(P.speed*1.15));else{P.maxHp=Math.min(1000000,P.maxHp+30);P.hp=Math.min(P.maxHp,P.hp+65)}
 // Keep upgrades responsive, but never exceed the existing save-validation bounds.
 P.sp=Math.min(P.maxSp||100,P.sp+20);
 mode="play";show("");notify("適応完了 / "+b.querySelector("b").textContent);playEffect("level");
 // Preserve overflow XP and allow another upgrade when a large reward crosses two thresholds.
 checkCombatLevelUp();saveAuto();
}));
const stick=$("joystick"),knob=$("joy-knob");
function updateStick(e){
 // Use the rendered disc dimensions: landscape CSS resizes the stick without scaling its hitbox.
 const disc=stick.querySelector(".joy-disc").getBoundingClientRect();
 const cx=disc.left+disc.width/2,cy=disc.top+disc.height/2;
 const lim=Math.max(18,(disc.width-knob.offsetWidth)/2-3);
 const dx=e.clientX-cx,dy=e.clientY-cy,mag=Math.hypot(dx,dy);
 joy.x=clamp(dx/lim,-1,1);joy.y=clamp(dy/lim,-1,1);const l=Math.hypot(joy.x,joy.y);if(l>1){joy.x/=l;joy.y/=l}
 knob.style.transform="translate("+(joy.x*lim)+"px,"+(joy.y*lim)+"px)";
}
stick.addEventListener("pointerdown",e=>{if(mode!=="play"||joy.id!==null)return;e.preventDefault();joy.id=e.pointerId;stick.setPointerCapture(e.pointerId);updateStick(e)});
stick.addEventListener("pointermove",e=>{if(mode==="play"&&e.pointerId===joy.id)updateStick(e)});
function clearStick(e){if(e.pointerId!==joy.id)return;joy.id=null;joy.x=0;joy.y=0;knob.style.transform="translate(0,0)"}
stick.addEventListener("pointerup",clearStick);stick.addEventListener("pointercancel",clearStick);stick.addEventListener("lostpointercapture",e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=0;joy.y=0;knob.style.transform="translate(0,0)"}});
for(const [id,action] of [["action-touch","context"],["dash-touch","dash"],["jump-touch","jump"],["attack-touch","attack"],["species-skill-touch","instinct"]]){
 const b=$(id),pointers=new Set();activeTouchPointers.set(id,pointers);
 let longFired=false,pressStarted=0;
 b.addEventListener("pointerdown",e=>{
  if(mode!=="play"||pointers.has(e.pointerId))return;
  e.preventDefault();const first=pointers.size===0;pointers.add(e.pointerId);
  b.classList.add("down");b.setPointerCapture(e.pointerId);
  if(!first)return;
  pressStarted=performance.now();longFired=false;
  
  if(action==="jump"){act("jump");return}
  if(action==="instinct"){act("instinct");return}
  if(action==="attack"){heldActions.touchAttack=true;act("attack");return}
  if(action==="dash"&&tryPounceDodge()){longFired=true;pounceTouchConsumed=true;return;}
  if(action==="dash"&&P&&P.jumpTime>0&&AERIAL_POUNCE_PROFILES[P.type]){
   if(leapPounce()){longFired=true;pounceTouchConsumed=true;return;}
  }
  if(action==="dash"||action==="context"){
   const timer=setTimeout(()=>{
    touchHoldTimers.delete(id);
    if(mode!=="play"||pointers.size===0)return;
    longFired=true;
    if(action==="dash"){if(!pounceTouchConsumed)heldActions.touchSprint=true;}
    else contextAction(true);
   },action==="dash"?450:550);
   touchHoldTimers.set(id,timer);
  }
 });
 const end=e=>{
  if(!pointers.delete(e.pointerId))return;
  if(pointers.size!==0)return;
  b.classList.remove("down");
  const timer=touchHoldTimers.get(id);
  if(timer!==undefined){clearTimeout(timer);touchHoldTimers.delete(id)}
  
  if(action==="attack")heldActions.touchAttack=false;
  if(action==="dash"){
   heldActions.touchSprint=false;
   if(pounceTouchConsumed){pounceTouchConsumed=false;return;}
  }
  if(mode!=="play"||longFired)return;
  const duration=performance.now()-pressStarted;
  if(action==="dash"&&duration<450)act("dash");
  if(action==="context")contextAction(duration>=550);
 };
 b.addEventListener("pointerup",end);b.addEventListener("pointercancel",e=>{
  if(!pointers.delete(e.pointerId)||pointers.size!==0)return;
  b.classList.remove("down");
  if(action==="attack")heldActions.touchAttack=false;
  if(action==="dash"){heldActions.touchSprint=false;pounceTouchConsumed=false;}
  const timer=touchHoldTimers.get(id);if(timer!==undefined){clearTimeout(timer);touchHoldTimers.delete(id)}
  
 });
 b.addEventListener("lostpointercapture",e=>{
  if(!pointers.delete(e.pointerId)||pointers.size!==0)return;
  b.classList.remove("down");
  if(action==="attack")heldActions.touchAttack=false;
  if(action==="dash"){heldActions.touchSprint=false;pounceTouchConsumed=false;}
  const timer=touchHoldTimers.get(id);if(timer!==undefined){clearTimeout(timer);touchHoldTimers.delete(id)}
  
 });
}
const gameSurface=$("app"),orbitPointers=new Map();
let lastPinchDistance=0;
function cameraPointerGap(){
 if(orbitPointers.size!==2)return 0;
 const [a,b]=orbitPointers.values();
 return Math.hypot(a.x-b.x,a.y-b.y);
}
gameSurface.addEventListener("pointerdown",e=>{
 if(mode!=="play"||e.button>0||![gameSurface,$("scene"),$("scene3d")].includes(e.target))return;
 if(orbitPointers.size>=2||orbitPointers.has(e.pointerId))return;
 e.preventDefault();gameSurface.setPointerCapture(e.pointerId);
 orbitPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 lastPinchDistance=cameraPointerGap();
});
gameSurface.addEventListener("wheel",e=>{
 if(mode!=="play"||!e.deltaY)return;
 e.preventDefault();adjustZoom(e.deltaY>0?-.09:.09);
},{passive:false});
gameSurface.addEventListener("pointermove",e=>{
 if(mode!=="play"||!orbitPointers.has(e.pointerId))return;
 const previous=orbitPointers.get(e.pointerId),dx=e.clientX-previous.x;
 orbitPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(orbitPointers.size===1){cameraYaw+=dx*.008;updateCameraView();}
 else if(orbitPointers.size===2){
  const gap=cameraPointerGap();
  if(lastPinchDistance>12&&gap>12){
   cameraZoom=clamp(cameraZoom*gap/lastPinchDistance,CAMERA_ZOOM_MIN,CAMERA_ZOOM_MAX);
   updateCameraView();
  }
  lastPinchDistance=gap;
 }
});
function stopCameraPointer(e){if(orbitPointers.delete(e.pointerId))lastPinchDistance=cameraPointerGap();}
gameSurface.addEventListener("pointerup",stopCameraPointer);
gameSurface.addEventListener("pointercancel",stopCameraPointer);
gameSurface.addEventListener("lostpointercapture",stopCameraPointer);
document.addEventListener("contextmenu",e=>e.preventDefault());
refreshSaveMenu();drawMini();
window.WildGameReady=true;
/* Opt-in debugging interface. Display UI is unlocked by seven title taps.
 * No debug flag is serialized; normal save schema, input and autosave remain intact. */
window.WildDebugBridge={
 startDebugPlay(){
  if(!window.WildDebugSandbox?.active||mode!=="menu")return false;
  const roster=window.WildSquad?.load?.(),snapshot=getAutoSnapshot();
  if(snapshot){
   if(!launchGame(snapshot,false))return false;
   applySquadLeader();
   return true;
  }
  if(roster?.members?.length){
   const leader=roster.members.find(m=>m.id===roster.leaderId)||roster.members[0];
   if(!leader||!animals[leader.species])return false;
   choice=leader.species;
   if(!launchGame(null,roster.newWorldOnStart===true))return false;
   applySquadLeader();
   return true;
  }
  return selectNewGameAnimal(choice)&&launchGame(null,true);
 },
 getState(){
  const active=!!P&&mode!=="menu"&&mode!=="result";
  const loc=active?{x:P.x,y:P.y}:null;
  return {
   mode,day,hour:Math.floor(dayLightProfile(elapsed).hour),
   region:loc?districts[regionAt(loc.x,loc.y)]:null,position:loc,
   weather:WEATHER_NAMES[weather]||weather,weatherOverride:!!debugWeatherOverride,
   mobCount:mobs.filter(m=>m.hp>0).length,carcassCount:carcasses.length,
   hp:active?Math.ceil(P.hp):null,hunger:active?Math.ceil(P.hunger):null,denLevel,denStash,animal:animals[choice]?.name||choice,
   mission,debugTutorialActive:!!debugTutorialSession,strongBoss:strongBossAlive()?STRONG_NAMES[strongBossAlive().type]:null
  };
 },
 setHour(hour){
  if(mode!=="play"||!P||!Number.isInteger(hour)||hour<0||hour>23)return false;
  elapsed=Math.floor(elapsed/85)*85+(((hour-6+24)%24)/24)*85;
  day=1+Math.floor(elapsed/85);
  updateWeather(0);syncHUD(hour);
  return saveAuto();
 },
 setWeather(name){
  if(name!==null&&!["CLEAR","CLOUDY","RAIN","THUNDER","WIND","FOG","SNOW"].includes(name))return false;
  debugWeatherOverride=name;
  if(mode!=="play"||!P)return name===null;
  updateWeather(0);syncHUD(Math.floor(dayLightProfile(elapsed).hour));
  return true;
 },
 warp(place){
  if(mode!=="play"||!P||!Object.prototype.hasOwnProperty.call(START_LOCATIONS,place))return false;
  const source=START_LOCATIONS[place],p=nearestDryBank(source.x,source.y,P.r);
  if(!p||collides(p.x,p.y,P.r,P))return false;
  P.x=p.x;P.y=p.y;P.groundZ=roofAt(P.x,P.y);
  P.jumpHeight=P.groundZ;P.jumpTime=0;P.pounceTime=0;P.pounceRemaining=0;
  P.fallTime=0;P.vx=0;P.vy=0;resetControls();
  cam.x=P.x-vw*.5;cam.y=P.y-vh*.5;
  syncHUD(Math.floor(dayLightProfile(elapsed).hour));
  return saveAuto();
 },
 heal(){
  if(mode!=="play"||!P)return false;
  P.hp=P.maxHp;P.hunger=100;P.sp=100;
  syncHUD(Math.floor(dayLightProfile(elapsed).hour));
  return saveAuto();
 },
 listBosses(){
  const bosses=Object.keys(STRONG_TRAITS).map(id=>({id,name:STRONG_NAMES[id],effect:STRONG_TRAITS[id].effect,
   regions:Object.entries(STRONG_REGIONS).filter(([,types])=>types.includes(id)).map(([index])=>districts[Number(index)])}));
  bosses.push({id:"worldEnd",name:"この世の終わり（最終ボス）",
   effect:"8触手で実戦闘（QA専用・通常は世界100年で出現）",regions:["現在地付近"]});
  return bosses;
 },
 bossState(){const boss=strongBossAlive();return boss?{id:boss.type,name:STRONG_NAMES[boss.type]||boss.type,hp:Math.max(0,Math.ceil(boss.hp))}:null;},
 spawnBoss(type){
  if(mode!=="play"||!P||strongBossAlive())return false;
  if(type==="worldEnd"){
   if(window.WildDebugSandbox?.active!==true||!window.WildWorldEnd?.tick)return false;
   const state=window.WildWorldEnd.read?.();
   if(state?.stage==="corrupt")return false;
   if(state?.stage==="defeated"&&!window.WildWorldEnd.reset?.())return false;
   const success=window.WildWorldEnd.tick({P,mobs,year:100,elapsed,dt:0,WORLD,collides,notify});
   if(!success||!mobs.some(m=>m.worldEndBoss&&m.hp>0))return false;
   syncHUD(Math.floor(dayLightProfile(elapsed).hour));saveAuto();return true;
  }
  if(!Object.prototype.hasOwnProperty.call(STRONG_TRAITS,type))return false;
  const success=spawnStrongBoss(type,regionAt(P.x,P.y));
  if(success){syncHUD(Math.floor(dayLightProfile(elapsed).hour));saveAuto();}
  return success;
 },
 clearBoss(){
  if(mode!=="play"||!P)return false;
  const boss=strongBossAlive();if(!boss)return false;
  const index=mobs.indexOf(boss);if(index<0)return false;
  if(boss.worldEndBoss){
   if(window.WildDebugSandbox?.active!==true)return false;
   const state=window.WildWorldEnd?.read?.();
   // A debug clear must also suppress a new spawn on the next YEAR 100 tick.
   if(state?.stage!=="active"||!window.WildWorldEnd.persist?.({...state,stage:"defeated",
    hp:0,defeatedYear:Math.floor(elapsed/120),updatedAt:Date.now()}))return false;
  }
  mobs.splice(index,1);saveAuto();return true;
 },
 weakenBoss(){
  if(mode!=="play"||!P)return false;
  const boss=strongBossAlive();if(!boss)return false;
  if(boss.worldEndBoss){
   if(window.WildDebugSandbox?.active!==true)return false;
   const state=window.WildWorldEnd?.read?.();
   if(state?.stage!=="active"||!window.WildWorldEnd.persist?.({...state,hp:1,updatedAt:Date.now()}))return false;
  }
  boss.hp=1;boss.attack=0;boss.windup=0;boss.chargeTime=0;saveAuto();return true;
 },
 giveTrophy(type){
  if(mode!=="play"||!P||!Object.prototype.hasOwnProperty.call(STRONG_TRAITS,type))return false;
  strongTrophies[type]=(Number(strongTrophies[type])||0)+1;
  saveAuto();return true;
 },
 warpBossArea(type){
  if(mode!=="play"||!P||!STRONG_TRAITS[type])return false;
  const allowed=Object.keys(STRONG_REGIONS).filter(key=>STRONG_REGIONS[key].includes(type)).map(Number);
  const spots=Object.entries(START_LOCATIONS).filter(([,p])=>allowed.includes(regionAt(p.x,p.y)));
  if(!spots.length)return false;
  spots.sort((a,b)=>Math.hypot(a[1].x-P.x,a[1].y-P.y)-Math.hypot(b[1].x-P.x,b[1].y-P.y));
  return this.warp(spots[0][0]);
 },
 listDens(){return denSites.map(site=>({id:site.id,name:site.name,roof:site.kind==="roof"}));},
 warpDen(id){
  if(mode!=="play"||!P)return false;
  const site=denSites.find(q=>q.id===id);if(!site)return false;
  P.x=site.x;P.y=site.y;P.groundZ=site.z;P.jumpHeight=site.z;
  P.jumpTime=0;P.pounceTime=0;P.pounceRemaining=0;P.fallTime=0;P.vx=0;P.vy=0;
  resetControls();cam.x=P.x-vw*.5;cam.y=P.y-vh*.5;syncHUD(Math.floor(dayLightProfile(elapsed).hour));return saveAuto();
 },
 setHunger(value){
  if(mode!=="play"||!P||!Number.isFinite(value))return false;
  P.hunger=clamp(value,0,100);syncHUD(Math.floor(dayLightProfile(elapsed).hour));return saveAuto();
 },
 setHp(value){
  if(mode!=="play"||!P||!Number.isFinite(value))return false;
  P.hp=clamp(value,0,P.maxHp);
  if(P.hp===0){beginDeath();return true;}
  syncHUD(Math.floor(dayLightProfile(elapsed).hour));return saveAuto();
 },
 setDenLevel(level){
  if(mode!=="play"||!P||!Number.isInteger(level)||level<1||level>DEN_MAX_LEVEL)return false;
  denLevel=level;saveDenLevel();syncHUD(Math.floor(dayLightProfile(elapsed).hour));return saveAuto();
 },
 setDenFood(points){
  if(mode!=="play"||!P||!Number.isFinite(points))return false;
  denStores=normalizeDenStores(null,clamp(points,0,denCapacity()));
  saveDenStash();syncHUD(Math.floor(dayLightProfile(elapsed).hour));return saveAuto();
 },
 tutorialStart(){
  if(debugTutorialSession||!(mode==="play"||mode==="menu"||mode==="pause"))return false;
  const original=currentSnapshot();
  const storage={};
  try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith("wild-reclaim-"))storage[key]=localStorage.getItem(key);}}catch(_){}
  debugTutorialSession={original:original?JSON.parse(JSON.stringify(original)):null,storage,choice,shown:automaticTutorialShown,onboarded:previouslyOnboardedAtRunStart};
  start();
  denLevel=1;denStores=normalizeDenStores(null,0);syncDenStash();territoryClaims=[false,false,false];territoryLastSupply=[day,day,day];
  automaticTutorialShown=false;previouslyOnboardedAtRunStart=false;
  mission=0;missionComplete=false;tutorialSeen.clear();meals=0;hiddenHold=0;kills=0;tutorialHuntBase=0;tutorialStashBase=denStash;
  syncHUD(Math.floor(dayLightProfile(elapsed).hour));openTutorial(0,false);
  return true;
 },
 tutorialStage(stage){
  if(!debugTutorialSession||!P||![0,1,2,4,7].includes(stage)||["menu","over","dying","clear"].includes(mode))return false;
  if(mode==="guide")closeTutorial();
  if(mode==="milestone"){milestoneUntil=0;$("mission-milestone").classList.remove("show");$("mission-milestone").classList.add("hidden");mode="play";}
  if(mode!=="play")return false;
  if(stage===7){
   mission=4;missionComplete=false;previouslyOnboardedAtRunStart=false;
   advanceMission(7);return true;
  }
  mission=stage;missionComplete=false;tutorialSeen.delete(7);
  if(stage===0){meals=0;hiddenHold=0;kills=0;}
  if(stage===1)hiddenHold=0;
  if(stage===2)tutorialHuntBase=kills;
  if(stage===4){denLevel=1;denStores=normalizeDenStores(null,0);syncDenStash();tutorialStashBase=denStash;}
  if(stage===5){denLevel=Math.max(2,denLevel);territoryClaims=[false,false,false];}
  if(stage===6){denLevel=Math.max(2,denLevel);territoryClaims=[true,false,false];discoveredSites=[];}
  objectiveBannerTime=0;$("objective-banner").classList.remove("visible");
  // The sandbox must show the same compact lesson in every selected stage.
  if(TUTORIAL_STAGES.includes(stage)){tutorialSeen.delete(stage);openTutorial(0,true);}
  syncHUD(Math.floor(dayLightProfile(elapsed).hour));return true;
 },
 tutorialStep(direction){
  if(!debugTutorialSession||![-1,1].includes(direction))return false;
  const stages=[0,1,2,4,7],current=stages.indexOf(mission);
  if(current<0)return false;
  const target=current+direction;
  if(target<0||target>=stages.length)return false;
  return this.tutorialStage(stages[target]);
 },
 tutorialStop(){
  if(!debugTutorialSession)return false;
  const session=debugTutorialSession;debugTutorialSession=null;
  automaticTutorialShown=session.shown;previouslyOnboardedAtRunStart=session.onboarded;
  if(session.original){restoreSnapshot(session.original);}
  else{resetControls();mode="menu";P=null;show("menu");}
  try{
   const keys=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith("wild-reclaim-"))keys.push(key);}
   for(const key of keys)localStorage.removeItem(key);
   for(const [key,value] of Object.entries(session.storage))localStorage.setItem(key,value);
  }catch(_){}
  best=+(session.storage["wild-reclaim-best"]||0);
  automaticTutorialShown=session.shown;previouslyOnboardedAtRunStart=session.onboarded;
  if(mode==="menu")refreshSaveMenu();else syncHUD(Math.floor(dayLightProfile(elapsed).hour));
  return true;
 },
 save(){return saveAuto();}
};


/* Playable-species diagnostics: isolated test actors never replace owned IDs. */
let debugActorOrigin=null;
function debugPlayableAnimals(){
 const core=window.WildSquad;
 const normal=[...(core?.playable||[])].filter(id=>Object.prototype.hasOwnProperty.call(animals,id))
  .map(id=>({id,name:core?.names?.[id]||animals[id].name,gachaReady:!!core?.gachaReady?.has(id),boss:false}));
 const boss=Object.entries(window.WildBossRoster?.LABELS||{})
  .filter(([id])=>Object.prototype.hasOwnProperty.call(animals,id))
  .map(([id,name])=>({id:"boss:"+id,name:"ボス・"+name,gachaReady:false,boss:true}));
 return [...normal,...boss];
}
function debugActorLevelFactors(level){
 const n=Math.min(100,level)-1;
 return {hp:Math.pow(1.045,n),attack:1+.025*n,speed:1+.012*n};
}
function debugSetActorLevel(level){
 if(window.WildDebugSandbox?.active!==true||mode!=="play"||!P)return {ok:false,message:"デバッグプレイ中のみレベル設定できます"};
 if(!Number.isInteger(level)||level<1||level>1000)return {ok:false,message:"レベルは1～1000です"};
 const prior={...P},priorOrigin=debugActorOrigin,old=debugActorLevelFactors(Math.max(1,Math.min(1000,Math.floor(P.level||1))));
 const base=P.debugLevelBase||{hp:P.maxHp/old.hp,attack:P.damage/old.attack,speed:P.speed/old.speed};
 if(!Object.values(base).every(n=>Number.isFinite(n)&&n>0))return {ok:false,message:"基礎ステータスが不正です"};
 if(!debugActorOrigin)debugActorOrigin={choice,player:{...P}};
 const next=debugActorLevelFactors(level),ratio=Math.max(0,Math.min(1,P.hp/Math.max(1,P.maxHp)));
 P.debugLevelBase=base;P.squadIndividualId=null;P.bossIndividualId=null;P.squadName=null;
 P.maxHp=Math.max(1,Math.round(base.hp*next.hp));P.hp=Math.max(1,Math.round(P.maxHp*ratio));
 P.damage=Math.round(base.attack*next.attack*100)/100;P.speed=Math.round(base.speed*next.speed*100)/100;
 P.level=level;P.xp=0;P.nextXp=COMBAT_LEVELS.xpThreshold(level);P.combatXpVersion=2;
 syncStrongBossChallenge();syncHUD(Math.floor(dayLightProfile(elapsed).hour));
 if(!saveAuto()){P=prior;debugActorOrigin=priorOrigin;syncHUD();return {ok:false,message:"テスト保存失敗。レベルを戻しました"};}
 return {ok:true,message:"LV"+level+"へ設定。HP・攻撃力・移動速度も反映"};
}
function debugSetPlayableAnimal(type){
 if(window.WildDebugSandbox?.active!==true||mode!=="play"||!P)return {ok:false,message:"デバッグプレイ中のみ切替可能です"};
 if(!debugPlayableAnimals().some(a=>a.id===type))return {ok:false,message:"登録された操作動物ではありません"};
 const prior={...P},oldChoice=choice,priorOrigin=debugActorOrigin;
 const bossType=type.startsWith("boss:")?type.slice(5):null,actualType=bossType||type;
 if(actualType==="carp")return {ok:false,message:"コイは水中ステージ完成まで使用できません。既存のコイのセーブは保護されています"};
 const standard=animals[actualType];
 // Rhino shares an ID with its ordinary form; retain the stronger boss stats in QA.
 const a=bossType==="rhino"?{...standard,hp:species.rhino.hp,r:species.rhino.r,
  speed:species.rhino.speed,damage:species.rhino.damage,rate:.68}:standard;
 if(!a)return {ok:false,message:"この形態のプレイヤー設定がありません"};
 if(!debugActorOrigin)debugActorOrigin={choice,player:{...P}};
 choice=actualType;
 P={...P,type:actualType,base:a,r:a.r,maxHp:a.hp,hp:a.hp,speed:a.speed,damage:a.damage,rate:a.rate,
  debugActorSelectionId:type,debugActorName:debugPlayableAnimals().find(item=>item.id===type)?.name,
  level:1,xp:0,nextXp:5,maxSp:100,sp:100,hunger:100,inv:2,
  squadIndividualId:null,bossIndividualId:null,squadName:null,squadGrowthRate:1,
  debugLevelBase:{hp:a.hp,attack:a.damage,speed:a.speed},carry:null,
  flying:false,flightAltitude:0,flightLanding:false,flightLandingWarned:false,
  swimVisual:0,jumpTime:0,jumpDuration:0,jumpRemaining:0,jumpHeight:0,groundZ:0,
  pounceTime:0,pounceRemaining:0,pounceDir:0,dash:0,dashTime:0,fallTime:0,
  pendingStrike:false,chargeStrike:false,beakStrike:false,beakVisual:0,
  attackAction:0,specialPending:null,specialWindup:0,specialVisual:0,shoebillSwingTime:0,
  windup:0,atk:0,stun:0,poisonTime:0,strongWound:0,hidden:false,
  vx:0,vy:0,combo:0,comboTimer:0,instinctCD:0,inheritedTraits:{},
  catSpeedV2:actualType==="cat",frogBalanceV1:actualType==="giantTreeFrog"||actualType==="pacmanFrog"};
 if(!ensureOwnedAnimalHabitat()){
  P=prior;choice=oldChoice;debugActorOrigin=priorOrigin;
  return {ok:false,message:"移動できる地形がありません。別の場所で試してください"};
 }
 P.groundZ=roofAt(P.x,P.y);P.jumpHeight=P.groundZ;P.swimVisual=waterDepth(P.x,P.y)>.035?1:0;
 resetControls();syncSquadHud();syncHUD(Math.floor(dayLightProfile(elapsed).hour));
 if(!saveAuto()){
  P=prior;choice=oldChoice;debugActorOrigin=priorOrigin;syncHUD();
  return {ok:false,message:"保存失敗。切り替えを取り消しました"};
 }
 return {ok:true,message:(P.debugActorName||animals[actualType].name)+"を操作中。移動・攻撃・特殊技を実操作で確認できます"};
}
function debugRestoreOriginalActor(){
 if(window.WildDebugSandbox?.active!==true||mode!=="play"||!P)return {ok:false,message:"デバッグプレイ中のみ復元できます"};
 if(!debugActorOrigin)return {ok:false,message:"復元対象がありません"};
 const prior=P,oldChoice=choice,origin=debugActorOrigin;P={...origin.player};choice=origin.choice;
 if(!ensureOwnedAnimalHabitat()){P=prior;choice=oldChoice;return {ok:false,message:"元の動物が復元可能な地点を見つけられません"};}
 syncSquadHud();syncHUD(Math.floor(dayLightProfile(elapsed).hour));
 if(!saveAuto()){P=prior;choice=oldChoice;syncHUD();return {ok:false,message:"元キャラの保存失敗"};}
 debugActorOrigin=null;resetControls();
 return {ok:true,message:"元の自キャラ "+animals[P.type].name+" を復元"};
}
function debugActorAction(kind){
 if(window.WildDebugSandbox?.active!==true||mode!=="play"||!P)return {ok:false,message:"デバッグプレイ中のみ検証できます"};
 if(kind==="target"){
  const spot=debugSafePosition(P.x+Math.cos(P.dir||0)*150,P.y+Math.sin(P.dir||0)*150,20,
   (x,y)=>dist(P,{x,y})>95&&dist(P,{x,y})<275);
  if(!spot)return {ok:false,message:"標的を置ける場所がありません"};
  const count=mobs.length;
  if(!spawnMob(false,true,false,spot,"rabbit")||mobs.length<=count)
   return {ok:false,message:"動物の密度上限などで標的を配置できません"};
  return {ok:true,message:"前方にウサギを出現させました。近づいて攻撃を確認してください"};
 }
 if(!["attack","jump","dash","instinct"].includes(kind))return {ok:false,message:"未対応の動作"};
 if(isControlBlocked())return {ok:false,message:"操作制限中。演出や憑依の終了後に実行してください"};
 act(kind);
 const actions={attack:"攻撃",jump:"ジャンプ",dash:"飛びつき・ダッシュ",instinct:"固有アクション"};
 return {ok:true,message:actions[kind]+"を実ゲームに入力しました。表示・当たり判定は実際に確認してください"};
}

/* QA registry: case list mirrors actual engine features. Missing V1 features
 * remain explicitly unavailable, never represented by decorative fake events. */
let debugRendererPreference="auto";
const DEBUG_MISSING_FEATURES=["隕石衝突・クレーター","津波・地形変化","地割れ・崩落の地形変更",
 "伝染病の群れ感染","異星基地と敵対AI","怪獣の建物破壊","突然変異種の操作",
 "繁殖・遺伝・子孫交代","200種類の固有トロフィー","水生・飛行動物の操作"];
function debugCaseList(){
 const out=[],add=(group,id,label)=>out.push({group,id,label,available:true});
 for(const y of [20,50,100,200,300])add("世界時計・季節","year:"+y,"世界"+y+"年へ");
 for(const [m,label] of [[1,"冬"],[4,"春"],[7,"夏"],[10,"秋"]])add("世界時計・季節","season:"+m,label+"へ進める");
 for(const [id,label] of Object.entries({CLEAR:"晴",CLOUDY:"曇",RAIN:"雨",THUNDER:"雷雨",WIND:"強風",FOG:"霧",SNOW:"雪・凍結",auto:"自動"}))add("天候・災害","weather:"+id,label);
 for(const [id,label] of Object.entries({lightning:"落雷（予兆→着弾）",tornado:"竜巻（吸引・巻き上げ・落下）",tsunami:"津波（浸水・引き波）",volcano:"火山噴火（溶岩・降灰）",quake:"地震・倒木",flood:"洪水・冠水",fire:"山火事",clear:"進行中の災害を解除"}))add("天候・災害","disaster:"+id,label);
 for(const [id,label] of Object.entries({ufo:"UFO接近と拉致",ghost:"憑依霊をランダムに呼ぶ",resetUFO:"UFO退去",resetGhost:"亡霊消去"}))add("異常存在","anomaly:"+id,label);
 for(const [id,[name]] of Object.entries(window.WildApparitions?.specs||{}))add("異常存在","anomaly:ghost-"+id,name);
 for(const [id,label] of Object.entries({pack:"群れ生成",prey:"獲物生成",food:"食草生成",corpse:"死骸・腐敗・骨化",migration:"生態圧・地域移住",alert:"動物を警戒させる",flee:"動物を逃走させる",rest:"動物を休息させる",feed:"動物を採食させる",injure:"動物を負傷させる"}))add("動物・生態","ecology:"+id,label);
 for(const id of window.WildFauna?.types||[])if(species[id])add("動物を個別生成","animal:"+id,id);
 for(const [id,label] of Object.entries({poison:"毒",wound:"重傷",stun:"麻痺",exhaust:"持久力0",starve:"空腹0",heal:"全回復",hide:"茂みに潜伏",carry:"肉をくわえる",nearDeath:"HP1",death:"死亡・リトライ",level2:"LV2",level10:"LV10",level20:"LV20",oldAge:"寿命直前",invincible:"無敵6秒"}))add("自キャラ状態","player:"+id,label);
 for(let i=0;i<8;i++)add("地域移動","area:"+i,districts[i]);
 for(const [id,label] of Object.entries({foothill:"山麓",slope:"山腹",summit:"山頂",cave:"洞窟"}))add("地域移動","mountain:"+id,label);
 add("地域移動","coast:beach","南の砂浜");add("地域移動","coast:port","南の港");add("地域移動","coast:east","山岳南の港");
 for(const label of DEBUG_MISSING_FEATURES)out.push({group:"未実装",id:"missing:"+label,label,available:false});
 return out;
}
function debugSafePosition(x,y,r=P?.r||20,accept=null){
 for(let range=0;range<=840;range+=35)for(let k=0;k<(range?20:1);k++){
  const a=k*Math.PI/10,xx=clamp(Math.round(x+range*Math.cos(a)),r+14,WORLD.w-r-14);
  const yy=clamp(Math.round(y+range*Math.sin(a)),r+14,WORLD.h-r-14);
  if((accept&&!accept(xx,yy))||collides(xx,yy,r,null,true)||waterBlocksLand(xx,yy))continue;
  return {x:xx,y:yy};
 }return null;
}
function debugTeleport(x,y,accept=null){
 if(mode!=="play"||!P)return false;
 const pos=debugSafePosition(x,y,P.r,accept);if(!pos)return false;
 P.x=pos.x;P.y=pos.y;P.groundZ=roofAt(P.x,P.y);P.jumpHeight=P.groundZ;
 P.jumpTime=0;P.pounceTime=0;P.pounceRemaining=0;P.fallTime=0;P.vx=0;P.vy=0;
 resetControls();cam.x=P.x-vw/2;cam.y=P.y-vh/2;syncHUD();return true;
}
function debugDiagnostics(){
 const clock=window.WildWorldClock?.at?.(elapsed),dis=window.WildDisaster?.getState?.()||{};
 const alive=mobs.filter(m=>m.hp>0),types={};
 for(const m of alive)types[m.type]=(types[m.type]||0)+1;
 return {
  state:mode,worldYear:clock?.year??Math.floor(elapsed/120),month:clock?.month,season:clock?.season,
  day,elapsed:Math.round(elapsed),weather,weatherOverride:debugWeatherOverride,
  actor:P?{type:P.type,level:P.level,hp:Math.round(P.hp),maxHp:Math.round(P.maxHp),
   hunger:Math.round(P.hunger),stamina:Math.round(P.sp||0),age:Math.round((P.ageYears||0)*10)/10,
   lifespan:P.lifespanYears,poison:P.poisonTime||0,wound:P.strongWound||0,stun:P.stun||0,
   hidden:!!P.hidden,carrying:!!P.carry,x:Math.round(P.x),y:Math.round(P.y)}:null,
  wildlife:{alive:alive.length,byType:types,packs:new Set(alive.map(m=>m.packId).filter(Boolean)).size,
   corpses:carcasses.filter(c=>c.type==="corpse").length,bones:carcasses.filter(c=>c.type==="bones").length},
  ecosystem:P?{district:districts[regionAt(P.x,P.y)],...ecology[regionAt(P.x,P.y)]}:null,
  disasters:{active:(dis.events||[]).filter(e=>e.permanent||elapsed/120-e.year<e.duration).map(e=>e.kind),
   quakeWarning:!!dis.warning,floodWarning:!!dis.floodWarning,fireWarning:!!dis.fireWarning},
  lightning:lightningStrike?{kind:lightningStrike.kind,countdown:lightningStrike.countdown}:null,
  ufo:window.WildUFO?.active?.stage||null,ghost:window.WildApparitions?.active?.stage||null,
  renderer:debugRendererPreference,webglAvailable:!!window.Wild3D?.available,
  saves:{schema:SAVE_SCHEMA,auto:!!getAutoSnapshot(),checkpoints:getCheckpoints().length},
  missing:DEBUG_MISSING_FEATURES
 };
}
function debugRunCase(id){
 const ok=message=>{syncHUD();saveAuto();return {ok:true,message}};
 const no=message=>({ok:false,message});
 if(mode!=="play"||!P)return no("ゲーム開始後に実行してください");
 if(typeof id!=="string"||id.startsWith("missing:"))return no("この機能は現在未実装です");
 const part=id.split(":"),group=part[0],key=part.slice(1).join(":");
 if(group==="year"||group==="season"){
  const n=Number(key);if(!Number.isInteger(n))return no("値が不正");
  let next;
  if(group==="year"){if(n<0||n>1000)return no("範囲外");next=n*120+elapsed%120;if(next<elapsed)return no("時間の巻き戻しは不可。QAバックアップから復元してください");}
  else{if(![1,4,7,10].includes(n))return no("季節が不正");next=Math.floor(elapsed/120)*120+(n-1)*10+1;if(next<elapsed)next+=120;}
  const jump=next-elapsed;elapsed=next;window.WildCoast?.setYear(elapsed/120);day=1+Math.floor(elapsed/85);
  if(Number.isFinite(P.bornAtWorldSeconds))P.bornAtWorldSeconds+=jump;
  initializeLife(P,elapsed,true);debugWeatherOverride=null;updateWeather(0);
  return ok("世界"+Math.floor(elapsed/120)+"年・"+(window.WildWorldClock?.at?.(elapsed)?.season||"")+"へ");
 }
 if(group==="weather"){
  const target=key==="auto"?null:key;
  return window.WildDebugBridge.setWeather(target)?ok("天候："+(target||"自動")):no("設定できない天候です");
 }
 if(group==="disaster"){
  if(key==="tsunami"||key==="volcano")return window.WildCatastrophe?.force(key,{P,elapsed,notify})?ok("災害の予兆を発生"):no("災害進行中");
  if(key==="tornado")return window.WildTornado?.force({P,WORLD,elapsed,windDirection,notify})?ok("竜巻の予兆を発生"):no("竜巻は進行中");
  if(key==="clear"){window.WildCatastrophe?.clear();window.WildTornado?.clear();return window.WildDisaster?.debugClear?.()?ok("進行中の災害と予兆を解除（履歴は保持）"):no("災害を解除できません");}
  if(key==="lightning"){
   debugWeatherOverride="THUNDER";updateWeather(0);
   lightningStrike={x:clamp(P.x+Math.cos(P.dir)*110,25,WORLD.w-25),
    y:clamp(P.y+Math.sin(P.dir)*110,25,WORLD.h-25),kind:"ground",countdown:2.8,afterglow:0};
   return ok("2.8秒後に実着弾。予兆から避難可能");
  }
  const method={quake:"force",flood:"forceFlood",fire:"forceFire"}[key];
  if(!method||!window.WildDisaster?.[method])return no("この災害は未実装");
  if(key==="fire"&&["RAIN","THUNDER"].includes(weather)){debugWeatherOverride="CLEAR";updateWeather(0);}
  const api={P,mobs,elapsed,mode,notify,collides,WORLD,roadsX,roadsY,buildings,riverAxis,canalAxis,weather,
   isSheltered:insideShelter,onAnimalDeath:m=>{if(species[m.type])carcasses.push(animalRemains(m))}};
  return window.WildDisaster[method](api)?ok("予兆を発生。避難後に実イベント開始"):no("同種災害が進行中か、安全な発生地点がありません");
 }
 if(group==="anomaly"){
  if(key==="ufo"){
   if(window.WildUFO?.active)window.WildUFO.resetTransient?.();
   const nearby=mobs.filter(m=>m&&m.hp>0&&!m.companion&&!m.strongBoss&&!m.releasedIndividualId&&dist(m,P)<340&&!lineBlocked(P,m)).sort((a,b)=>dist(a,P)-dist(b,P));
   let prey=nearby[0];
   if(!prey){
    const candidate=debugSafePosition(P.x+Math.cos(P.dir||0)*220,P.y+Math.sin(P.dir||0)*220,22,(x,y)=>dist(P,{x,y})>150&&dist(P,{x,y})<330);
    if(candidate){
     const count=mobs.length;
     if(spawnMob(false,true,false,candidate,"rabbit")&&mobs.length>count)prey=mobs[mobs.length-1];
    }
   }
   const spot=prey?{x:prey.x,y:prey.y}:{x:clamp(P.x+Math.cos(P.dir||0)*110,50,WORLD.w-50),y:clamp(P.y+Math.sin(P.dir||0)*110,50,WORLD.h-50)};
   return window.WildUFO?.debugSummon?.(spot.x,spot.y)?ok(prey?"UFO即出現。動物の吸引→縮小→格納→飛び去りを開始":"UFO即出現。周囲に捕獲可能な動物がいません"):no("UFO生成不可");
  }
  if(key==="ghost"||key.startsWith("ghost-")){
   window.WildApparitions?.debugClear?.(P);
   const angle=P.dir||0,x=clamp(P.x+Math.cos(angle)*85,40,WORLD.w-40),y=clamp(P.y+Math.sin(angle)*85,40,WORLD.h-40);
   if(!window.WildApparitions?.summon?.(x,y,elapsed/120,key.slice(6)))return no("亡霊生成不可");
   const ghost=window.WildApparitions.active;if(ghost){ghost.stage="manifest";ghost.t=0;ghost.fear=0;}
   return ok("亡霊を近距離に即出現。追跡と憑依を開始");
  }
  if(key==="resetUFO"){window.WildUFO?.resetTransient?.();return ok("UFO退去");}
  if(key==="resetGhost")return window.WildApparitions?.debugClear?.()?ok("亡霊を解除"):no("解除APIなし");
  return no("未実装イベント");
 }
 if(group==="animal"){
  if(!window.WildFauna?.types?.includes(key)||!species[key])return no("未登録の種類");
  return spawnMob(false,false,true,null,key,mountainHabitat(P.x,P.y)?MOUNTAIN.zone(P.x):null)?
   ok(key+"を出現させました"):no("地域の密度上限・地形などで出現不可");
 }
 if(group==="ecology"){
  if(key==="prey")return spawnMob(false,true,true)?ok("獲物生成"):no("人口上限などで生成不可");
  if(key==="pack"){
   const level=P.level,old=lastPackSpawnAt;let success=false;
   try{P.level=Math.max(P.level,2);lastPackSpawnAt=elapsed-WILDLIFE.packCooldown-1;success=spawnLocalPack();}
   finally{P.level=level;if(!success)lastPackSpawnAt=old;}
   return success?ok("群れを出現"):no("地形・密度上限、既存の群れにより生成不可");
  }
  if(key==="migration"){
   const from=regionAt(P.x,P.y),to=from<5?(from===4?3:from+1):(from===7?6:from-1);
   ecology[from].food=8;ecology[from].prey=Math.max(45,ecology[from].prey);
   ecology[to].food=94;ecology[to].prey=20;ecologyClock=15;simulateEcology(0);
   return ok("生態移動判定："+ecologyNews);
  }
  if(key==="food"||key==="corpse"){
   const loc=debugSafePosition(P.x+95,P.y+45,16);if(!loc)return no("設置できる地形がありません");
   if(key==="food")carcasses.push({x:loc.x,y:loc.y,r:9,amount:19,type:"berries",ttl:220,phase:0});
   else carcasses.push(animalRemains({type:"rabbit",x:loc.x,y:loc.y,r:15}));
   return ok(key==="food"?"食べられる草を配置":"死骸を配置。腐敗と骨化を観察");
  }
  const m=mobs.filter(a=>a.hp>0&&!a.strongBoss).sort((a,b)=>dist(P,a)-dist(P,b))[0];
  if(!m)return no("状態を与える動物がいません");
  if(key==="alert"){m.alert=8;m.search=4;m.lastX=P.x;m.lastY=P.y;}
  else if(key==="flee"){m.flee=8;m.fleeThreatX=P.x;m.fleeThreatY=P.y;}
  else if(key==="rest"){m.resting=true;m.restTime=5;m.alert=0;}
  else if(key==="feed"){m.foragePose=4;m.resting=false;}
  else if(key==="injure"){m.hp=Math.max(1,m.maxHp*.22);m.flash=.5;}
  else return no("未実装の行動");
  return ok(m.type+"： "+key+"を適用");
 }
 if(group==="player"){
  if(key==="heal"){P.hp=P.maxHp;P.hunger=100;P.sp=100;P.poisonTime=0;P.strongWound=0;P.stun=0;}
  else if(key==="poison")P.poisonTime=9;
  else if(key==="wound")P.strongWound=15;
  else if(key==="stun")P.stun=3;
  else if(key==="exhaust")P.sp=0;
  else if(key==="starve")P.hunger=0;
  else if(key==="nearDeath")P.hp=1;
  else if(key==="invincible")P.inv=6;
  else if(key==="carry")P.carry={type:"meat",animalType:"rabbit",amount:22};
  else if(key==="oldAge")return no("寿命・老衰死は廃止されています");
  else if(key==="hide"){
   const cover=plants.filter(visibleShrub).sort((a,b)=>dist(P,a)-dist(P,b)).find(p=>dist(P,p)<1100&&!collides(p.x,p.y,P.r,P)&&!waterBlocksLand(p.x,p.y));
   if(!cover||!debugTeleport(cover.x,cover.y))return no("潜伏できる茂みが見つかりません");
   P.hidden=true;P.revealTimer=0;
  }else if(/^level[1-9][0-9]*$/.test(key)){
    return debugSetActorLevel(Number(key.slice(5)));
   }else if(key==="death"){P.hp=0;beginDeath();return {ok:true,message:"死亡演出からリトライを確認"};}
  else return no("状態が未実装");
  return ok("自キャラ状態："+key);
 }
 if(group==="area"){
  const i=Number(key);if(!Number.isInteger(i)||i<0||i>7)return no("地区が不正");
  const [x,y,w,h]=BIOME_AREAS[i];
  return debugTeleport(x+w/2,y+h/2,(xx,yy)=>regionAt(xx,yy)===i)?ok(districts[i]+"へ移動"):no("安全な到達地点がありません");
 }
 if(group==="coast"){
  const site={beach:[3500,6300],port:[6350,6650],east:[10450,6650]}[key];
  if(!site||P.type==="carp")return no("陸上の移動地点を選べません");
  return debugTeleport(...site,(x,y)=>y>=6000)?ok("海岸・港へ移動"):no("安全な地点がありません");
 }
 if(group==="mountain"){
  const xx={foothill:MOUNTAIN?.CITY_EDGE+650,slope:MOUNTAIN?.FOOTHILL_END+520,
   summit:MOUNTAIN?.SUMMIT_START+350,cave:(MOUNTAIN?.cave?.start+MOUNTAIN?.cave?.end)/2}[key];
  if(!Number.isFinite(xx)||!MOUNTAIN?.zone||!MOUNTAIN?.center)return no("山岳の座標を取得できません");
  return debugTeleport(xx,MOUNTAIN.center(xx),(x,y)=>MOUNTAIN.zone(x,y)===key&&MOUNTAIN.active(x,y))?
    ok("山岳："+key+"へ移動"):no("このエリアに安全な地点がありません");
 }
 return no("未実装の検証操作です");
}
Object.assign(window.WildDebugBridge,{
 listCases:debugCaseList,diagnostics:debugDiagnostics,runCase:debugRunCase,
 listPlayerSpecies:debugPlayableAnimals,setPlayerSpecies:debugSetPlayableAnimal,
 setPlayerLevel:debugSetActorLevel,restorePlayer:debugRestoreOriginalActor,playerAction:debugActorAction,
 getPlayerTestState(){return P?{type:P.debugActorSelectionId||P.type,
  name:P.debugActorName||animals[P.type]?.name||P.type,level:P.level,
  hp:Math.round(P.hp),maxHp:Math.round(P.maxHp),stamina:Math.round(P.sp||0),
  attack:Math.round(P.damage*100)/100,speed:Math.round(P.speed*100)/100,
  x:Math.round(P.x),y:Math.round(P.y),temporary:!!debugActorOrigin}:null;},
 teleportTo(x,y){
  if(mode!=="play"||!P||!Number.isFinite(x)||!Number.isFinite(y)||x<20||y<20||x>WORLD.w-20||y>WORLD.h-20)
   return {ok:false,message:"ゲーム中にマップ内の座標を指定してください"};
  if(!debugTeleport(x,y))return {ok:false,message:"この地点の周囲に移動できる地形がありません"};
  saveAuto();return {ok:true,message:"移動座標："+Math.round(P.x)+", "+Math.round(P.y)};
 },
 getRenderer:()=>debugRendererPreference,
 setRenderer(value){if(!["auto","2d"].includes(value))return false;
  debugRendererPreference=value;
  const gpu=document.getElementById("scene3d");if(gpu)gpu.style.display=value==="2d"?"none":"";
  return true;}
});

/* Gamepad adapter invokes the same gameplay and UI functions as touch/keyboard. */
window.WildGamepadBridge={
 getMode:()=>mode,
 setMove(x,y){gamepadAxes.x=clamp(Number(x)||0,-1,1);gamepadAxes.y=clamp(Number(y)||0,-1,1)},
 turnCamera(v){if(mode!=="play"||!Number.isFinite(v))return;cameraYaw=(cameraYaw+v)%TWO;updateCameraView()},
 zoom(v){if(mode==="play"&&Number.isFinite(v))adjustZoom(v)},
 action(kind,long=false){
  if(kind==="attack"){heldActions.padAttack=!!long;if(mode==="play"&&long)act("attack");return;}
  if(kind==="sprint"){heldActions.padSprint=mode==="play"&&!!long;return;}
  if(mode!=="play")return;
  if(kind==="jump")act("jump");
  else if(kind==="pounce")act("dash");
  else if(kind==="context")contextAction(!!long);
 },
 pause(){if(mode==="play"||mode==="pause")togglePause()},
 map(){if(mode==="play"||mode==="map")toggleWorldMap()}
};

// Read-only active-play clock for the world chronology UI; never advances while offline.
window.WildGameWorldTime=()=>elapsed;
})();
