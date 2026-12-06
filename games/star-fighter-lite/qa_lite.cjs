/* STAR FIGHTER seed/formation safety regression.
 * Run from games/star-fighter/: node qa_100_runs.js
 * Deterministic headless tests; not a replacement for physical-device QA. */
'use strict';
function runHarness(gameSource,musicSource,extrasSource,htmlSource,cssSource,readmeSource,trophySource,shareSource,localeSource){
 const assert=(condition,message)=>{if(!condition)throw Error(message)};
 const elements=new Map();
 function el(id){
  if(elements.has(id))return elements.get(id);
  const obj={id,hidden:false,textContent:'',innerHTML:'',value:'',title:'',style:{},dataset:{},
   classList:{_s:new Set(),add(...v){v.forEach(x=>this._s.add(x))},remove(...v){v.forEach(x=>this._s.delete(x))},toggle(x,f){if(f===undefined)f=!this._s.has(x);if(f)this._s.add(x);else this._s.delete(x);return f},contains(x){return this._s.has(x)}},setAttribute(){},getAttribute(){},
   setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,right:200,bottom:180,width:200,height:180}},
   children:[{classList:{toggle(){}}},{classList:{toggle(){}}},{classList:{toggle(){}}}],
   addEventListener(type,fn){(this.handlers??={})[type]??=[];this.handlers[type].push(fn)},
   querySelector(q){return el(id+' '+q)},click(){ev(id,'click')},dispatchEvent(e){ev(id,e.type)},scrollIntoView(){this.scrolled=true}};
  elements.set(id,obj);return obj;
 }
 const gradientStats={linear:0,radial:0},drawStats={rects:0};
 const context=new Proxy({
  createLinearGradient(){gradientStats.linear++;return {addColorStop(){}}},
  createRadialGradient(){gradientStats.radial++;return {addColorStop(){}}},
  fillRect(){drawStats.rects++},
  setTransform(){},save(){},restore(){}
 },{get(target,key){return key in target?target[key]:()=>{}},set(target,key,value){target[key]=value;return true}});
 el('game').getContext=()=>context;
 const upgrades=Array.from({length:6},(_,i)=>el('upgrade'+i));
 const document={getElementById:el,querySelectorAll(q){return q==='.upgrade'?upgrades:[]},addEventListener(){}};
 const storageData=new Map([['star_fighter_sound','off']]);
 const storage={getItem:k=>storageData.get(k)||null,setItem:(k,v)=>storageData.set(k,String(v)),removeItem:k=>storageData.delete(k)};
 const audioStats={starts:0,stops:0,updates:0,sfxRoutes:0};
 class AudioStub{
  constructor(){this.state='running';this.destination={};this.currentTime=0}
  resume(){return Promise.resolve()}
  createOscillator(){return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){}}}
  createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(dest){if(dest?.isSfxBus)audioStats.sfxRoutes++},disconnect(){}}}
 }
 let attachedPads=[];const navigatorMock={userAgent:'QA',getGamepads:()=>attachedPads};
 const window={devicePixelRatio:2,innerWidth:390,innerHeight:840,location:{search:''},
  AudioContext:AudioStub,CyberBGM:class{
   constructor(){this.enabled=true;this.sfxInput={isSfxBus:true}}
   setMix(music,effects){this.musicLevel=music;this.effectsLevel=effects}
   setEnabled(x){this.enabled=x}
   start(){audioStats.starts++}
   stop(){audioStats.stops++}
   update(){audioStats.updates++}
  },matchMedia(q){return {matches:q.includes('pointer: coarse')}},
  addEventListener(type,fn){(this.handlers??={})[type]??=[];this.handlers[type].push(fn)}
 };
 if(extrasSource)new Function('window',extrasSource)(window);
 assert(typeof trophySource==='string'&&trophySource.includes('CATALOG'),'trophies.js required');
 new Function('window','document','localStorage',trophySource)(window,document,storage);
 // Native disabled buttons never dispatch click. Model this instead of
 // bypassing disabled as the previous headless test incorrectly did.
 const ev=(id,type,more={})=>{
  if(type==='click'&&el(id).disabled)return;
  return (el(id).handlers?.[type]||[]).forEach(fn=>fn({
  pointerId:1,clientX:80,clientY:120,preventDefault(){},stopPropagation(){},...more
 }));
 };
 let frame=null,clock=0;
 const hooked=gameSource.replace(/\}\)\(\);\s*$/,'window.__QA={showAnnounce,transferStatus,bossOrder,validateRushCheckpoint,readRushCheckpoint,RUSH_CHECKPOINT_KEY,interceptTacticShot,BOSS_STATUS,BOSS_TACTICS,applyBossStatus,clearBossStatus,updateBossStatus,statusControls,beginBossTactic,bossTacticStep,drawBossTactic,evolveTacticBullet,startBossBattle,updateBossBattleMenu,rushAvailable,BOSS_CHOREOGRAPHY,bossAggressionTier,beginBossChoreography,bossChoreographyStep,bossChoreographyDraw,dispatchBossAttack,startAttack,readAttackRecords,ATTACK_RECORD_KEY,ATTACK_SEED,readRushRecords,recordRush,RUSH_RECORD_KEY,startRush,prepareRushBoss,RUSH_ROSTER,gpState,padMenuItems,selectPadMenu,snapshotSave,validateTransfer,applyTransfer,TRANSFER_KEYS,TRANSFER_BACKUP,KEY,clearKeyboard,showToast,refreshToastLocale,bossDisplayName,bossMoveText,missionText,updateDebugModeControls,displayText,translateNotice,G,endGame,render,queueManualUpgrade,enemy,drawEnemy,fireEnemy,seedStage,spawnWave,routeProfile,encounterDirector,waveRadius,waveClearance,placeOutsideLane,spawnAmbient,spawnElite,spawnRoutePatrol,mixSeed,destroyEnemy,planTerrain,advanceTerrain,resetTerrain,terrainQueued,bullet,update,spawnBoss,bossVariant,bossAttack,stageClear,openRoute,chooseRoute,drawScene,drawShip,wreckFragments,drawFlightGate,routeOffer,rewardOptions,openReward,chooseReward,hitPlayer,readCheckpoint,saveCheckpoint,chargeDrive,playerFire,missileFire,pulse,nextStage,pickupMagnetRadius,pickupPullSpeed,salvageRate,MEDALS,medalState,readMedals,unlockMedal,cycleMedal,PASSIVES,SYNERGIES,synergyActive,synergySummary,applyShotSynergy,steerDrone,renderRouteMap,renderRouteCards,renderRewardCards,depthField,depthX,drawDepthPlane,drawBackground,routeArtField,drawRouteArt,hostileBulletVisual,drawHostileBullet,tone,updateHud,powerMeterIndex,advancePowerMeter,debugJumpTo,launchDebug,pollGamepad,gamepadVector,resetGamepad,startGame,pause,TROPHIES,DEBUG_BOSS_ROSTER,damageBoss,invulnerablePracticeBoss,applyShotSynergy,actualHullDamage,grantShipXP,maxHull,repairHull,BOSS_SPECIAL_MOVES,startBossMove,bossMoveStep,drawBossSpecial,bossMoveGuarded,offensiveBuild,bossArmorMultiplier,damageEnemy,drawAdaptiveBossArmor,projectileFirstHit,drawBossReactor,pilotThreat,refreshEnemyStrength,refreshActiveEnemies,refreshBossStrength,setDifficulty,difficultyProfile,bossStageMultiplier,DIFFICULTIES,resumeCheckpoint};})();');
 assert(hooked!==gameSource,'cannot attach QA hooks');
 new Function('window','document','localStorage','performance','requestAnimationFrame','navigator','Event',hooked)(
  window,document,storage,{now:()=>clock},fn=>{frame=fn},navigatorMock,class{constructor(type){this.type=type}});
 const q=window.__QA,G=q.G;
 assert(G.mode==='title','initial mode');
 ev('startBtn','click');
 assert(G.mode==='playing','start');

 assert(q.TROPHIES.catalog.length===30,'30 trophies');
 assert(q.rushAvailable()===false,'rush disabled');
 assert(q.startRush()===false,'rush entry denied');
 assert(q.startAttack()===false,'score attack entry denied');
 assert(q.startBossBattle()===false,'duel denied');
 for(let k=0;k<7;k++)ev('debugTrigger','click');
 assert(el('debugPanel').hidden,'debug hidden');
 assert(q.TRANSFER_KEYS.every(k=>k.startsWith('star_fighter_lite_')),'isolated keys');
 q.stageClear();assert(G.flowPhase==='reward','first boss reward retained');
 G.transitioning=false;q.nextStage();assert(G.stage===1&&G.mode==='playing','second stage');
 q.stageClear();assert(G.flowPhase==='finish','second boss finishes demo');
 q.nextStage();assert(G.mode==='win','third stage blocked');
 assert(q.startGame(true)===undefined&&G.mode==='win','debug flag blocked');
 const bad=JSON.stringify({v:2,stage:2});assert(q.readCheckpoint(bad)===null,'late checkpoint denied');
 return 'PASS lite mode gates, two-stage progression, isolated saves, 30 trophies';
}

if(require.main===module){const fs=require('node:fs'),path=require('node:path');const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');console.log(runHarness(read('game.js'),read('music.js'),read('enemies_plus.js'),read('index.html'),read('style.css'),'',read('trophies.js'),read('share-result.js'),read('i18n.js')))}
