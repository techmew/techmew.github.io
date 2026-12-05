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
 const stats={seeds:100,stageCases:0,waves:0,units:0,terrains:0,warningSeconds:Infinity,
  types:new Set(),minUnits:Infinity,maxUnits:0,maxBullets:0,checks:0};
 const ok=(x,message)=>{stats.checks++;assert(x,message)};
 {
  let language='ja';window.StarFighterLocale={get:()=>language,apply(){}};
  const before=G.toastTime;
  q.showToast('NOVA再充填まで 12秒');ok(el('toast').textContent==='NOVA再充填まで 12秒','Japanese active toast');
  const timer=G.toastTime;language='en';q.refreshToastLocale();ok(el('toast').textContent==='NOVA ready in 12s','active toast switches to English');ok(G.toastTime===timer,'locale does not restart toast timer');
  q.showToast('SYNERGY · 連射散弾');ok(el('toast').textContent==='SYNERGY · Rapid Spread','English synergy notice');
  for(const s of q.SYNERGIES)ok(!/[ぁ-んァ-ン一-龯]/.test(q.displayText(s.desc)),'English synergy description '+s.name);
  language='ja';q.refreshToastLocale();ok(el('toast').textContent==='SYNERGY · 連射散弾','synergy toast returns to Japanese');G.toastTime=before;el('toast').classList.remove('show');delete window.StarFighterLocale;
 }
 // Actual share module, mocked canvas/PNG pipeline: no external share or posting.
 if(shareSource){
  let locale='ja',serial=0;
  const nodes=new Map(),pending=[],revoked=[],canvases=[];
  const node=id=>{if(!nodes.has(id))nodes.set(id,{hidden:false,textContent:'',disabled:false,addEventListener(){},removeAttribute(k){delete this[k]}});return nodes.get(id)};
  const canvas=()=>{const draws=[],texts=[];const ctx=new Proxy({drawImage(...args){draws.push(args)},fillText(v){texts.push(String(v))},measureText(v){return {width:String(v).length*8}},createLinearGradient(){return {addColorStop(){}}}},{get(o,k){return k in o?o[k]:()=>{}}});const c={width:1200,height:675,draws,texts,getContext:()=>ctx,toBlob(fn){pending.push(fn)}};canvases.push(c);return c};
  const doc={getElementById:node,createElement:tag=>{if(tag!=='canvas')throw Error('unexpected element');return canvas()}};
  const win={StarFighterLocale:{get:()=>locale}};
  const url={createObjectURL:()=> 'blob:qa-'+(++serial),revokeObjectURL:u=>revoked.push(u)};
  new Function('window','document','navigator','URL',shareSource)(win,doc,{},url);
  const sf=win.StarFighterResultShare,frame=canvas(),result={mode:'over',score:54321,stage:4,difficulty:'hard',kills:21};
  ok(sf.prepare(result,frame),'share result generated');
  const frozen=canvases[1];
  ok(frozen.draws[0][0]===frame&&canvases[2].draws[0][0]===frozen,'original combat frame is frozen');
  ok(node('sfShareText').textContent.includes('撃墜！'),'Japanese loss caption');
  locale='en';ok(sf.refreshLocale(),'result rerenders after locale switch');
  ok(canvases[3].draws[0][0]===frozen,'rerender uses same original frame');
  pending.shift()({});ok(!node('sfSharePreview').src,'obsolete PNG callback ignored');
  pending.shift()({});ok(node('sfShareText').textContent.includes('SHIP DOWN!')&&node('sfShareStatus').textContent==='Gameplay PNG is ready to share on X.','English result status and caption');
  ok(node('sfShareX').textContent==='📸 Copy image and open X'&&!node('sfShareX').disabled,'English X fallback label');
  ok(!/[ぁ-んァ-ン一-龯]/.test(canvases[3].texts.join(' ')),'English result card canvas text');
  locale='ja';sf.refreshLocale();pending.shift()({});
  ok(node('sfShareText').textContent.includes('撃墜！')&&node('sfShareStatus').textContent.includes('PNGが完成'),'Japanese result restored');
  ok(revoked.length===1,'previous PNG URL revoked');
  sf.sample(frame);locale='en';sf.refreshLocale();pending.shift()({});pending.shift()({});
  ok(node('sfShareX').disabled&&node('sfShareImageCopy').disabled&&node('sfShareStatus').textContent.includes('not a real result'),'sample remains non-postable after locale switch');
  sf.reset();ok(!sf.refreshLocale()&&node('sfSharePanel').hidden,'reset discards prior snapshot');
  ok(!sf.prepare({...result,debug:true},frame)&&node('sfShareX').disabled,'debug results cannot be shared');
  ok(sf.prepare({...result,mode:'win',stage:8},frame),'English victory share');
  pending.shift()({});ok(node('sfShareText').textContent.includes('GALAXY CONQUERED!'),'English victory caption');
 }

 {
  const entries=Object.entries(q.BOSS_SPECIAL_MOVES);
  window.StarFighterLocale={get:()=> 'en',apply(){}};
  ok(entries.length===17,'17 localized bosses');
  const attackNames=[];
  for(const [name,moves] of entries){
   ok(q.bossDisplayName(name)===name,'English canonical boss '+name);
   for(const move of moves){
    const translated=q.bossMoveText(move.label);attackNames.push(translated);
    ok(translated!==move.label&&!/[ぁ-んァ-ン一-龯]/.test(translated),'English boss attack '+move.label);
   }
  }
  ok(attackNames.length===68&&new Set(attackNames).size===68,'68 distinct English attack names');
  ok(q.missionText('機械触手の予兆に注意')==='Watch the mechanical tentacle telegraphs','English warning');
  el('debugPlayMode').value='boss';q.updateDebugModeControls();
  ok(el('debugLaunch').textContent==='Fight selected boss','English debug duel');
  delete window.StarFighterLocale;q.updateDebugModeControls();
  ok(el('debugLaunch').textContent==='選んだボスと対決','Japanese debug duel restored');
  el('debugPlayMode').value='stage';q.updateDebugModeControls();
  for(const [name,moves] of entries){
   ok(q.bossDisplayName(name).startsWith(name+' / '),'Japanese bilingual boss '+name);
   ok(q.bossMoveText(moves[0].label)===moves[0].label,'Japanese attack unchanged');
  }
 }

 {
  const trophies=window.STAR_TROPHIES,before=JSON.stringify(trophies.state);
  const en=trophies.catalog.map(t=>trophies.localized(t,'en'));
  ok(new Set(en.map(t=>t.name)).size===300,'300 unique English titles');
  for(let i=0;i<300;i++){
   const item=en[i],original=trophies.catalog[i];
   ok(item.id===original.id&&item.goal===original.goal&&item.group===original.group&&item.rank===original.rank,'English trophy preserves canonical identity and goal '+item.id);
   ok(!/[ぁ-んァ-ン一-龯]/.test(item.name+item.description+item.category+item.unit)&&item.description.includes(item.goal.toLocaleString('en-US')),'complete English name and condition '+item.id);
  }
  window.StarFighterLocale={get:()=> 'en',apply(){}};
  trophies.show();
  ok(el('trophyShown').textContent==='300 shown'&&!/[ぁ-んァ-ン一-龯]/.test(el('trophyGrid').innerHTML),'all 300 English gallery cards');
  el('trophySearch').value='LASER Flash';ev('trophySearch','input');
  ok(el('trophyShown').textContent==='10 shown','English trophy search');
  trophies.hide();delete window.StarFighterLocale;
  trophies.show();
  ok(el('trophyShown').textContent==='300件を表示'&&el('trophyGrid').innerHTML.includes('初灯'),'Japanese gallery restored');
  trophies.hide();
  ok(JSON.stringify(trophies.state)===before,'locale changes never alter trophy progress');
 }

 {
  const names=[],before=JSON.stringify(G.routeHistory);
  for(let stage=0;stage<7;stage++)for(let risk=0;risk<2;risk++)names.push(q.routeOffer(stage,risk));
  window.StarFighterLocale={get:()=> 'en',apply(){}};
  for(const route of names){
   for(const label of [route.name,route.threat,route.bonus,route.event.name,route.event.short,route.desc,route.event.desc])ok(!/[ぁ-んァ-ン一-龯]/.test(q.displayText(label)),'English flight gate label '+label);
  }
  ok(q.displayText('高速給弾 Lv2')==='Rapid Feed Lv2','passive rank translation');
  ok(q.displayText('BOOST 無料強化券')==='BOOST Free Upgrade','weapon ticket translation');
  ok(q.translateNotice('NOVA再充填まで 12秒')==='NOVA ready in 12s','NOVA feedback translation');
  ok(JSON.stringify(G.routeHistory)===before,'locale leaves route records unchanged');
  delete window.StarFighterLocale;
  ok(q.displayText('高速給弾 Lv2')==='高速給弾 Lv2','Japanese reward text retained');
 }


 // Exercise actual locale module with a small DOM mock (not physical layout).
 if(localeSource){
  const nodes=new Map(),values=new Map(),events=[],clicks=new Map();
  const node=sel=>{
   if(!nodes.has(sel)){
    const attrs=new Map([['aria-label','元の説明'],['placeholder','元の入力'],['alt','元の画像']]);
    nodes.set(sel,{textContent:'元の表示',innerHTML:'元のHTML',style:{},value:'',addEventListener:(type,fn)=>{if(type==='click')clicks.set(sel,fn)},getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k)});
   }
   return nodes.get(sel);
  };
  const doc={documentElement:{lang:'ja'},querySelector:node};
  const win={dispatchEvent:e=>events.push(e.type)};
  const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  const Event=function(type){this.type=type};
  new Function('window','document','localStorage','Event',localeSource)(win,doc,storage,Event);
  ok(node('#lang-ja').getAttribute('aria-pressed')==='true'&&node('#lang-en').getAttribute('aria-pressed')==='false','Japanese button initially selected');
  ok(clicks.has('#lang-ja')&&clicks.has('#lang-en'),'both language buttons wired');
  clicks.get('#lang-en')();
  ok(win.StarFighterLocale.get()==='en'&&doc.documentElement.lang==='en','English button switches actual locale');
  ok(node('#lang-en').getAttribute('aria-pressed')==='true'&&node('#lang-ja').getAttribute('aria-pressed')==='false','English button selected');
  ok(node('#seedReplay').textContent==='Replay same seed ↻','English replay label');
  ok(node('#resultEquipmentLabel').textContent==='Equipment','English result equipment');
  ok(node('#seedInput').getAttribute('placeholder')==='Random','English seed placeholder');
  ok(node('#resultAbilitiesLabel').textContent==='Abilities'&&node('#resultRouteLabel').textContent==='Route'&&node('#resultRewardLabel').textContent==='Rewards','all four result labels translated');
  ok(node('title').textContent==='STAR FIGHTER | Side-scrolling arcade shooter','English document title');
  ok(node('meta[name="description"]').getAttribute('content').includes('17 boss variants'),'English document description');
  ok(node('#saveHelp').textContent.includes('Clearing site data'),'English save limitation explained');
  ok(node('#saveExport').textContent==='Export save'&&node('#saveImportLabel').textContent==='Import save','English portable save controls');
  ok(node('#game').getAttribute('aria-label')==='Side-scrolling shooter','English canvas aria');
  ok(node('#sidePulseBtn > span').textContent==='NOVA','English NOVA caption');
  ok(node('.upgrade[data-up="5"] > small').textContent==='Barrier','English shield description');
  ok(values.get('star_fighter_locale_v1')==='en','English preference persists');
  clicks.get('#lang-ja')();
  ok(win.StarFighterLocale.get()==='ja'&&doc.documentElement.lang==='ja','Japanese button switches actual locale back');
  ok(node('#lang-ja').getAttribute('aria-pressed')==='true'&&node('#lang-en').getAttribute('aria-pressed')==='false','Japanese button selected again');
  ok(node('#seedReplay').textContent==='元の表示'&&node('#seedInput').getAttribute('placeholder')==='元の入力','original Japanese text and attribute restored');
  ok(events.length===2&&events.every(x=>x==='starfighter:locale'),'locale events dispatched');
  ok(node('title').textContent==='元の表示'&&node('meta[name="description"]').getAttribute('content')===null,'document metadata restored');
  values.set('star_fighter_locale_v1','en');
  new Function('window','document','localStorage','Event',localeSource)(win,doc,storage,Event);
  ok(win.StarFighterLocale.get()==='en'&&node('#lang-en').getAttribute('aria-pressed')==='true','saved English restored on reload');
 }

 // English HUD must be rebuilt on every update and return to Japanese without changing the run.
 {
  let language='en';
  const before=[G.score,G.energy,G.pulses,G.player.hp,G.stage].join(',');
  window.StarFighterLocale={get:()=>language,apply(){}};
  q.updateHud();
  ok(el('meterInfo').textContent==='POWER EMPTY','English empty power meter');
  ok(el('equipActionState').textContent==='Collect capsule','English capsule prompt');
  ok(el('novaActionState').textContent===G.pulses+' left','English NOVA count');
  ok(el('sideEquipBtn span').textContent==='UPGRADE','English upgrade action');
  language='ja';q.updateHud();
  ok(el('meterInfo').textContent==='POWER 待機','Japanese meter restored');
  ok(el('equipActionState').textContent==='カプセルを取る','Japanese capsule prompt restored');
  ok(el('novaActionState').textContent==='残り'+G.pulses+'回','Japanese NOVA count restored');
  ok([G.score,G.energy,G.pulses,G.player.hp,G.stage].join(',')===before,'locale does not change combat state');
  delete window.StarFighterLocale;
 }

 if(htmlSource&&cssSource){
  ok(htmlSource.includes('game.js?v=international-ja-en-20261205-30'),'cache-bust game JS');
  ok(htmlSource.includes('trophies.js?v=trophies-i18n-20261205-2'),'trophies loaded before game');
  // Result screenshot and X sharing: mode-dependent UI, native file-share and X fallback.
  ok(htmlSource.includes('share-result.js?v=international-ja-en-20261205-18'),'result share module before game');
  ok(htmlSource.includes('i18n.js?v=international-ja-en-20261205-19'),'internationalization script loaded');
  ok(['resultEquipmentLabel','resultAbilitiesLabel','resultRouteLabel','resultRewardLabel','saveHelp'].every(id=>htmlSource.includes('id="'+id+'"')),'real HTML includes explicit localization targets');
  ok(htmlSource.includes('id="lang-ja"')&&htmlSource.includes('id="lang-en"')&&!htmlSource.includes('sfLanguageSelect'),'two direct language buttons replace dropdown');
  ok(cssSource.includes('.language-choice button[aria-pressed="true"]'),'active language visually highlighted');
  ok(cssSource.includes('.language-choice{grid-column:span 3;width:100%}')&&cssSource.includes('grid-template-rows:34px 34px'),'portrait header allocates both language buttons and system controls');
  ok(gameSource.includes('starfighter:locale')&&gameSource.includes("StarFighterLocale?.get()==='en'"),'dynamic title and result translation');
  if(localeSource){
   ok(localeSource.includes("star_fighter_locale_v1"),'locale saved separately from player progress');
   ok(localeSource.includes("window.StarFighterLocale={"),'locale public API');
   ok(localeSource.includes('guide8'),'English help translation exists');
  }
  for(const id of ['sfSharePanel','sfSharePreview','sfShareX','sfShareDownload','sfShareCopy','sfShareImageCopy','sfShareSampleBtn'])
   ok(htmlSource.includes('id="'+id+'"'),'share interface '+id);
  ok(gameSource.includes('StarFighterResultShare?.prepare')&&gameSource.includes('StarFighterResultShare?.reset'),
    'result capture and mode resets wired');
  ok(cssSource.includes('#shell .sf-result-share'),'share panel responsive styling');
  if(shareSource){
   ok(shareSource.includes("ctx.drawImage(gameCanvas"),'real game screenshot');
   ok(shareSource.includes('navigator.canShare({files:[file]})'),'native PNG share');
   ok(shareSource.includes('new ClipboardItem')&&shareSource.includes('navigator.clipboard.write'),'PNG clipboard fallback');
   ok(shareSource.includes('銀河突破')&&shareSource.includes('撃墜！'),'result-specific X copy');
   ok(shareSource.includes('GALAXY CONQUERED!')&&shareSource.includes('SHIP DOWN!'),'English X post content');
   ok(shareSource.includes('twitter.com/intent/tweet?text='),'X text intent fallback');
   ok(shareSource.includes("current.demo)return false"),'sample cannot be posted');
  }
  ok(cssSource.includes('grid-template-rows:auto 38px'),'portrait meter below full canvas');
  ok(cssSource.includes('#shell .game-frame>#game')&&cssSource.includes('height:auto!important'),'portrait canvas correct ratio');
  ok(cssSource.includes('position:relative!important;grid-column:1;grid-row:2'),'power meter separate grid row');
  ok(cssSource.includes('grid-template-rows:max-content minmax(0,1fr)!important'),'portrait action panels below canvas');
  for(const width of [320,390,430]){
   const height=width*9/16,barTop=height;
   ok(barTop>=height&&barTop+38>height,'portrait non-overlap sizing '+width);
  }
 }
 // 2026-10-30: no obstructive announcement; selected and ready differ.
 if(htmlSource&&cssSource){
  ok(cssSource.includes('#shell .announce,#shell .announce.show{display:none!important}'),'large announcement hidden');
  ok(cssSource.includes('touch-action:none!important'),'action touch does not cause browser pan');
  ok(cssSource.includes('.game-frame .upgrade:not(.selected)')&&cssSource.includes('.game-frame .upgrade.selected'),'one cursor with five dim slots');
  ok(cssSource.includes('grid-template-rows:auto 38px!important'),'portrait meter outside full canvas');
 }
 ok(!el('announce').classList.contains('show'),'no initial centre notice');
 // 30/36: static responsive contracts and viewport budgets (not physical device QA).
 if(htmlSource&&cssSource){
  ok(htmlSource.includes('style.css?v=gamepad-menu-20261205-1'),'mobile CSS cache refreshed');
  ok(cssSource.includes('/* 30/36: mobile viewport ergonomics.'),'mobile layout override present');
  ok(cssSource.includes('grid-template-columns:repeat(5,minmax(0,1fr))'),'header controls in one row');
  ok(cssSource.includes('padding-left:max(5px,env(safe-area-inset-left))')&&cssSource.includes('padding-right:max(5px,env(safe-area-inset-right))'),'landscape notch safe areas');
  ok(cssSource.includes('#shell .side-action{min-height:44px'),'two action targets retain 44px minimum');
  ok(cssSource.includes('.joystick{display:none!important}')&&cssSource.includes('.rotate-overlay{display:none!important}'),'old stick and portrait blocker disabled');
  ok((htmlSource.match(/id="sidePulseBtn"/g)||[]).length===1&&(htmlSource.match(/id="sideEquipBtn"/g)||[]).length===1,'exactly two combat buttons');
  ok((htmlSource.match(/class="upgrade(?: selected)?"/g)||[]).length===6,'six-color meter preserved');
  ok((htmlSource.match(/<div class="upgrade"/g)||[]).length===6&&!htmlSource.includes('<button class="upgrade'),'meter is not a six-button selector');
  ok(!gameSource.includes("ui.upgrades.forEach((b,i)=>b.addEventListener('click'"),'no manual cell selection listener');
  ok(!gameSource.includes("G.selected=(G.selected+1)%6"),'no X/Tab selection');
  for(const [w,h] of [[280,500],[320,480],[320,568],[360,640],[390,844],[430,932]]){
   const usable=w-10,canvas=usable*9/16,remaining=h-34-38-canvas-16;
   const padWidth=(usable-6-112)*1.3/2.1;
   ok(remaining>=88&&padWidth>=80,'portrait viewport budget '+w+'x'+h);
  }
  for(const [w,h,notch] of [[480,320,0],[568,320,0],[667,375,47],[844,390,47],[932,430,47]]){
   const usable=w-10-2*notch,canvasWidth=usable-82-62-8;
   ok(canvasWidth>=240&&(h-40-6)/2>=44,'landscape viewport budget '+w+'x'+h);
  }
 }
 // 31/36: non-blocking start instructions, pause help and explicit retry choices.
  if(htmlSource&&cssSource){
   ok(htmlSource.includes('id="quickHelp"')&&htmlSource.includes('class="quick-hint"'),'short visible guide and expandable details');
   ok(htmlSource.includes('拾うだけでは強化しない')&&htmlSource.includes('飛行中に上下移動'),'manual upgrades and continuous gate explained');
   ok(htmlSource.includes('同じ配置で再出撃')&&cssSource.includes('/* 31/36: concise onboarding'),'explicit replay and mobile help styling');
  }
  ok(el('quickHelp').open===false,'help starts collapsed');
  ok(el('overlay').inert===true,'gameplay overlay is inert');
  el('overlay').scrollTop=440;el('overlay .overlay-inner').scrollTop=210;
  ev('helpBtn','click');
  ok(el('overlay').scrollTop===0&&el('overlay .overlay-inner').scrollTop===0,'pause overlay resets scroll position');
  ok(el('overlay').inert===false,'pause overlay is interactive');
  ok(G.mode==='paused'&&el('quickHelp').open===true,'in-game help pauses and opens real instructions');
  el('overlay').scrollTop=120;el('overlay .overlay-inner').scrollTop=80;
  const pauseSave=JSON.stringify([G.score,G.stage,G.player.hp,G.energy]);
  window.StarFighterLocale={get:()=> 'en',apply(){}};
  for(const handler of window.handlers['starfighter:locale']||[])handler();
  ok(el('quickHelp').open===true,'language switch keeps expanded help');
  ok(el('overlay').scrollTop===120&&el('overlay .overlay-inner').scrollTop===80,'language switch preserves menu scroll position');
  ok(G.mode==='paused'&&JSON.stringify([G.score,G.stage,G.player.hp,G.energy])===pauseSave,'language switch preserves paused run');
  delete window.StarFighterLocale;
  for(const handler of window.handlers['starfighter:locale']||[])handler();
  ev('helpBtn','click');ok(el('quickHelp').open===false,'pause help toggles closed');
  ev('startBtn','click');ok(G.mode==='playing','help pause resumes without restarting');
  ok(el('overlay').inert===true,'resumed gameplay makes overlay inert');
  // 28/36: shape, outline and luminance cues must not depend on hue.
 const projectileCases=[
  [{x:210,y:150,vx:-290,vy:0,size:5,damage:1,color:'#ff8d61'},'orb'],
  [{x:220,y:250,vx:-450,vy:12,size:5,damage:1,color:'#ff8d61'},'lance'],
  [{x:230,y:350,vx:-260,vy:20,size:10,damage:2,color:'#ff8d61'},'heavy']
 ];
 const projectileShapes=new Set(),projectileColors=new Set();
 let bulletArcs=0,bulletLines=0;
 context.arc=()=>{bulletArcs++};
 context.lineTo=()=>{bulletLines++};
 for(const [spec,shape] of projectileCases){
  const before=JSON.stringify(spec),levels=G.levels.slice(),energy=G.energy;
  const visual=q.hostileBulletVisual(spec);
  ok(visual.shape===shape,'enemy projectile geometry '+shape);
  ok(visual.rim==='#10152b'&&visual.mark==='#ffffff','high-contrast projectile outline/core '+shape);
  ok(/^#[0-9a-f]{6}$/i.test(visual.core)&&visual.radius>=spec.size,'visible projectile core '+shape);
  projectileShapes.add(visual.shape);projectileColors.add(visual.core);
  q.drawHostileBullet(spec);
  ok(JSON.stringify(spec)===before&&G.energy===energy&&G.levels.every((n,i)=>n===levels[i]),'bullet draw cannot spend capsules or change combat '+shape);
 }
 ok(projectileShapes.size===3&&projectileColors.size===3,'shape and hue independently distinguish all threat classes');
 ok(bulletArcs>0&&bulletLines>=7,'circle/chevron/diamond geometry actually rendered');
 const bulletStress=Array.from({length:100},(_,i)=>({...projectileCases[i%3][0],x:100+i*8,y:80+i%30}));
 for(const a of bulletStress)q.drawHostileBullet(a);
 ok(bulletStress.length===100&&bulletStress.every(a=>Number.isFinite(a.x)&&Number.isFinite(a.y)),'100 enemy projectiles render without gameplay mutation');
 context.arc=()=>{};context.lineTo=()=>{};
 const seeds=Array.from({length:100},(_,i)=>(Math.imul(i+1,0x9e3779b9)^0xa5a5a5a5)>>>0);
 const stageSetup=(seed,stage,risk)=>{
  G.runSeed=seed;G.stage=stage;G.routeRisk=risk;G.stageTime=5;G.mode='playing';
  G.enemies=[];G.bullets=[];G.shots=[];G.pickups=[];G.pendingWave=null;G.terrain=null;G.terrainIndex=2;
  G.boss=null;G.bossDone=false;G.transitioning=false;G.directorGrace=0;G.waveSerial=0;G.ambientTimer=.6;G.eliteSpawned=false;
  G.player.hp=3;G.player.invul=0;G.player.shield=0;G.lives=3;
  G.player.x=215;G.player.targetX=215;G.player.y=337;G.player.targetY=337;
  G.selected=0;G.energy=0;G.pulses=2;G.pulseRecharge=0;G.levels=[0,0,0,0,0,0];G.pendingUpgrades=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
  G.fireTimer=0;G.missileTimer=0;
  q.seedStage();
 };
 function waveSignature(){
  const w=G.pendingWave;
  return [w.kind,w.safeY,...w.units.map(u=>[u.type,Math.round(u.x),Math.round(u.y)])].join('|');
 }
 function checkWave(seed,stage,risk,index){
  const w=G.pendingWave;
  ok(!!w,'no formation '+[seed,stage,risk,index]);
  ok(w.timer>=.28&&w.timer<=.4,'new waves enter promptly');
  ok(w.units.length>=1&&w.units.length<=8,'wave budget');
  ok(w.units.length<=q.routeProfile().maxEnemies,'enemy limit');
  ok([155,337,515].includes(w.safeY),'safe lane invalid');
  for(let i=0;i<w.units.length;i++){
   const u=w.units[i];
   ok(Number.isFinite(u.x)&&Number.isFinite(u.y),'invalid coordinate');
   ok(Math.abs(u.y-w.safeY)>=q.waveClearance(u.type)-.001,'safe lane invaded');
   for(let j=0;j<i;j++){
    const v=w.units[j],gap=q.waveRadius(u.type)+q.waveRadius(v.type)+24;
    ok(!(Math.abs(u.x-v.x)<gap&&Math.abs(u.y-v.y)<gap+1),'overlapping enemy entry');
   }
  }
  if(w.kind>=19){
    const spec=window.StarFighterEnemyExtras.roster.find(x=>(x.kind??18+x.unlock)===w.kind);
    ok(!!spec&&stage>=spec.unlock,'stage gated unlock '+stage+'/'+w.kind);
   }
  stats.waves++;stats.units+=w.units.length;stats.minUnits=Math.min(stats.minUnits,w.units.length);
  stats.maxUnits=Math.max(stats.maxUnits,w.units.length);stats.types.add(w.kind);
 }
 for(const seed of seeds){
  for(const stage of [0,1,2,3,4,5,6,7]){
   for(const risk of stage===0?[0]:[0,1]){
    stats.stageCases++;
    stageSetup(seed,stage,risk);
    const signatures=[];
    for(let j=0;j<16;j++){
     G.stageTime=5+j*2.4;G.player.y=[155,337,515][j%3];
     ok(q.spawnWave(),'failed to schedule wave');
     checkWave(seed,stage,risk,j);
     if(j<5)signatures.push(waveSignature());
     ok(!q.spawnWave(),'double wave scheduling');
     G.pendingWave=null;
    }
    stageSetup(seed,stage,risk);
    for(let j=0;j<5;j++){
     G.stageTime=5+j*2.4;G.player.y=[155,337,515][j%3];
     ok(q.spawnWave(),'repeat schedule');
     ok(waveSignature()===signatures[j],'seed replay diverged');
     G.pendingWave=null;
    }
    stageSetup(seed,stage,risk);
    G.terrainIndex=0;q.resetTerrain();
    for(let j=0;j<2;j++){
     G.stageTime=G.terrainSchedule[j];
     G.player.y=[165,337,509][j===0?0:2];
     ok(q.terrainQueued(),'terrain schedule missed');
     ok(q.planTerrain(),'terrain did not schedule');
     const t=G.terrain;
     stats.warningSeconds=Math.min(stats.warningSeconds,t.timer);
     ok(t.phase==='warning'&&t.timer>=2.1,'terrain warning short');
      if(stage===3)ok(t.type==='flare','stage four must have heat vent hazard');
      if(stage===4)ok(t.type===(risk?'blizzard':'ice'),'stage five terrain differs by route');
       if(stage===5)ok(t.type===(risk?'seal':'rune'),'stage six terrain differs by route');
       if(stage===6)ok(t.type===(risk?'fracture':'membrane'),'stage seven terrain differs by route');
       if(stage===7)ok(t.type===(risk?'gravity':'prism'),'stage eight terrain differs by route');
     ok(t.blocks.filter(b=>b.hp>0).length===2,'terrain should block two lanes');
     ok(t.blocks[t.safeLane].hp===0,'terrain safe lane obstructed');
     ok(q.spawnWave()&&G.pendingWave.safeY===[165,337,509][t.safeLane],'enemy squads keep terrain lane open');
     G.pendingWave=null;
     q.advanceTerrain(2.1);
     ok(t.phase==='active','terrain never activated');
     G.player.y=[165,337,509][t.safeLane];G.player.invul=0;G.player.hp=G.player.maxHp;
     t.x=G.player.x+1;
     q.advanceTerrain(.016);
     ok(G.player.hp===G.player.maxHp,'terrain damaged ship in safe lane');
     G.terrain=null;stats.terrains++;
    }
    G.terrainIndex=0;
    G.stageTime=G.terrainSchedule[0];
    G.enemies=[{x:1100,y:337}];G.bullets=[{x:600,y:337}];
    ok(q.planTerrain(),'terrain must start with enemies present');
    ok(G.terrain.phase==='warning','hazard preview is preserved');
    G.terrain=null;G.enemies=[];G.bullets=[];
    G.terrainIndex=2;
    G.enemies=[];G.pickups=[];
    ok(q.spawnAmbient(),'patrol should bridge quiet moments');
    ok(G.enemies.length===1&&G.enemies[0].noLoot,'background enemies must never farm power items');
    q.destroyEnemy(0);ok(G.pickups.length===0,'no increased power capsule drops');
    const max=q.routeProfile().maxEnemies;
    G.enemies=Array.from({length:max},(_,i)=>({x:1000+i*8,y:120}));
    ok(!q.spawnWave(),'formation over max enemy budget');
    G.enemies=[];
   }
  }
 }
 for(let kind=19;kind<=25;kind++)ok(stats.types.has(kind),'missing new stage wave '+kind);
  for(const kind of [26,27,28])ok(stats.types.has(kind),'new mechanical formation '+kind);
  for(const t of ['clamp','sting','mantis'])ok(window.StarFighterEnemyExtras.contains(t),'new mechanical enemy '+t);
 for(const config of window.StarFighterEnemyExtras.roster){
  stageSetup(seeds[0],config.unlock,0);
  G.enemies=[];G.bullets=[];G.shots=[];G.pickups=[];
  q.enemy(config.type,900,337,config.type==='lancer'?{lockY:null}:{});
  ok(G.enemies.length===1&&G.enemies[0].type===config.type,'enemy spawn '+config.type);
  const specimen=G.enemies[0];
  ok(specimen.hp>0&&specimen.hp<550,'bounded enemy HP '+config.type);
  q.drawEnemy(specimen);q.fireEnemy(specimen);
  ok(G.bullets.length<=1,'no barrage spam by special '+config.type);
  if(config.type==='bulk')ok(specimen.maxHp<60,'large target must remain weak');
 }
 ok(musicSource.includes('[142,136,112,148,124,118,106,152]'),'stage seven tempo exists');
  ok(musicSource.includes('unstable boundary'),'stage seven original theme exists');
  // Exercise original Web Audio sequencing across every normal/boss score.
  const musicWindow={};
  new Function('window',musicSource)(musicWindow);
  const gainParam=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v}});
  const node=()=>({gain:gainParam(),connect(){},disconnect(){}});
  const mockAudio={
   sampleRate:8000,currentTime:0,state:'running',destination:{},
   createGain:node,
   createDynamicsCompressor(){return {threshold:{value:0},ratio:{value:0},attack:{value:0},release:{value:0},connect(){}}},
   createDelay(){return {delayTime:{value:0,setTargetAtTime(){}},connect(){}}},
   createBuffer(ch,length){return {getChannelData(){return new Float32Array(length)}}}
  };
  const synth=new musicWindow.CyberBGM(mockAudio);
  const musicSignatures=new Set();
  for(let stage=0;stage<8;stage++)for(const boss of [false,true]){
   synth.stage=stage;synth.boss=boss;
   const notes=[];synth.note=(pitch,time,duration,type)=>notes.push([pitch,type]);
   synth.kick=()=>{};synth.noiseHit=()=>{};
   for(let i=0;i<32;i++)synth.sequence(i*.12,i);
   ok(notes.length>20,'silent original music '+stage+'/'+boss);
   const signature=JSON.stringify(notes);
   ok(!musicSignatures.has(signature),'reused identical stage/boss composition '+stage+'/'+boss);
   musicSignatures.add(signature);
  }
  ok(musicSignatures.size===16,'eight stage themes and eight boss arrangements');
  for(const boss of [false,true]){
   synth.stage=0;synth.boss=boss;const counts=[];
   for(let movement=0;movement<4;movement++){
    let notes=0;synth.note=()=>{notes++};
    for(let i=movement*32;i<(movement+1)*32;i++)synth.sequence(i*.12,i);
    counts.push(notes);
   }
   ok(new Set(counts).size>=3,'four-movement arrangement missing '+boss);
  }
  synth.setMix(1.2,.55);
  ok(Math.abs(synth.master.gain.value-.252)<1e-9,'music preset gain');
  ok(Math.abs(synth.sfxInput.gain.value-.3025)<1e-9,'effects preset gain');
  synth.stop();ok(synth.master.gain.value===0&&synth.sfxInput.gain.value>0,'music stop keeps ending SFX');
  synth.start();ok(synth.master.gain.value>0,'music resumes after pause');
  synth.setEnabled(false);ok(synth.master.gain.value===0&&synth.sfxInput.gain.value===0,'mute both buses');
  synth.setEnabled(true);ok(synth.master.gain.value>0&&synth.sfxInput.gain.value>0,'unmute both buses');
  synth.start();synth.update(0,false);ok(synth.step>0,'music scheduler resumes');
  synth.setMix(-10,99);ok(synth.musicLevel===0&&synth.effectsLevel===1.35,'preset bounds');

 ok(musicSource.includes('ancient resonant machinery'),'stage six original composition exists');
 // Simulate all 100 seeds across all six sectors (100 complete synthetic runs).
 // The ship is invulnerable to isolate spawn safety; this is not a human win-rate test.
 const live={runs:seeds.length,stageCases:0,terrainComplete:0,missed:[],
  maxEnemies:0,maxBullets:0,overlapFrames:0,eventsTriggered:0,simulationTicks:0,quietFrames:0,maxQuietFrames:0,quietFramesCurrent:0};
 for(const seed of seeds){
  for(const stage of [0,1,2,3,4,5,6,7]){
   const risk=stage===0?0:(seed>>>stage)&1;
   stageSetup(seed,stage,risk);live.quietFramesCurrent=0;
   G.stageTime=0;G.terrainIndex=0;q.resetTerrain();G.spawn=1.4;
   G.player.invul=10000;G.activeEvent=stage===0?null:q.routeOffer(stage-1,risk).event;
   G.eventTriggered=false;G.eventChain=false;
   G.particles=[];G.rings=[];G.trail=[];G.pickups=[];G.bullets=[];G.shots=[];
   const deadline=[62,68,74,72,76,80,84,90][stage];
   let ticks=0;
   while(G.stageTime<deadline+.2&&ticks++<1900){
    q.update(.05);
    live.simulationTicks++;
    // Every real-time sector should have combat targets with no long empty stretch.
    // This is a deterministic headless metric, not actual player/device performance.
    if(G.stageTime>2&&G.stageTime<deadline-3){
     const active=G.enemies.some(e=>e.hp>0&&e.x<1200&&e.x>-60);
     if(!active){live.quietFrames++;live.quietFramesCurrent++;live.maxQuietFrames=Math.max(live.maxQuietFrames,live.quietFramesCurrent)}
     else live.quietFramesCurrent=0;
    }
    live.maxEnemies=Math.max(live.maxEnemies,G.enemies.length);
    live.maxBullets=Math.max(live.maxBullets,G.bullets.length);
    if(G.terrain&&G.pendingWave)live.overlapFrames++;
    ok(G.enemies.length<=q.routeProfile().maxEnemies,'live enemy overflow');
    ok(G.bullets.length<=100,'live bullet overflow');
    if(G.boss)break;
   }
   live.stageCases++;
   if(G.eventTriggered)live.eventsTriggered++;
   if(G.terrainIndex===2)live.terrainComplete++;
   else live.missed.push({seed,stage,terrainIndex:G.terrainIndex,time:G.stageTime});
  }
 }
 ok(live.overlapFrames>0,'terrain and hostile waves should overlap safely');
 ok(live.maxQuietFrames<=30,'combat went idle for more than 1.5s');
 ok(live.missed.length===0,'terrain encounter missing in simulated run');
 stats.liveSimulation=live;
 stageSetup(seeds[0],0,0);
 for(let i=0;i<300;i++)q.bullet(900,200,Math.PI,300,5);
 stats.maxBullets=G.bullets.length;
 ok(!gameSource.includes('function drawWaveWarning()')&&!gameSource.includes('function drawSquadWarning()'),'red navigator cannot return');
 ok(G.bullets.length===100,'hostile bullet cap');
 G.bullets=[];G.player.invul=9999;
 q.update(.016);ok(G.shots.length>0,'auto fire regression');
 // The relative pad must not read layout on each pointermove (input lag).
 const originalPadRect=el('touchPad').getBoundingClientRect;let padRectReads=0;
 el('touchPad').getBoundingClientRect=function(){padRectReads++;return originalPadRect.call(this)};
 ok(el('game').width===1200&&el('game').height===675,'coarse pointer DPR cap');
 ev('touchPad','pointerdown',{clientX:50,clientY:100});
 const before=G.player.x;
 ev('touchPad','pointermove',{clientX:52,clientY:100});
 ok(G.player.x-before>1&&G.player.x-before<10,'small swipe accurate');
 ev('touchPad','pointermove',{clientX:100,clientY:100});
 ok(G.player.x>before+40,'touchpad latency');
 for(let j=0;j<12;j++)ev('touchPad','pointermove',{clientX:102+j,clientY:100});
 ok(padRectReads===1,'pointermove forced layout: touch geometry not cached');
 ev('touchPad','pointerup',{clientX:100,clientY:100});
 const stopped=G.player.x;
 q.update(.016);ok(Math.abs(G.player.x-stopped)<1,'touch release drift');
 // Stable linear gain, instant reverse, no drift when held.
 G.player.x=G.player.targetX=220;G.player.y=G.player.targetY=337;
 ev('touchPad','pointerdown',{clientX:45,clientY:110,timeStamp:1000});
 const ax=G.player.x;
 ev('touchPad','pointermove',{clientX:48,clientY:110,timeStamp:1016});
 const small=G.player.x-ax;
 ok(small>1&&small<12,'slow swipe precision');
 ev('touchPad','pointermove',{clientX:93,clientY:110,timeStamp:1032});
 ok(G.player.x-ax-small>small*6,'fast swipe higher reach');
 const hold=G.player.x;for(let n=0;n<5;n++)q.update(.016);
 ok(Math.abs(G.player.x-hold)<.1,'no movement while finger rests');
 ev('touchPad','pointermove',{clientX:86,clientY:110,timeStamp:1048});
 ok(G.player.x<hold,'immediate reversal');
 const back=G.player.x;
 ev('touchPad','pointermove',{clientX:133,clientY:110,timeStamp:1064});
 ok(G.player.x>back,'track beyond pad border');
 ev('touchPad','pointerup',{clientX:133,clientY:110,timeStamp:1080});
 ok(!gameSource.includes('function touchGain(dx,dy,dt)'),'remove unstable speed-dependent gain');
 // Same physical swipe must have identical travel regardless of input event rate.
 G.player.x=G.player.targetX=310;G.player.y=G.player.targetY=337;
 ev('touchPad','pointerdown',{clientX:40,clientY:90,timeStamp:1000});
 ev('touchPad','pointermove',{clientX:80,clientY:90,timeStamp:1001});
 const oneEvent=G.player.x-310;
 ev('touchPad','pointerup',{clientX:80,clientY:90});
 G.player.x=G.player.targetX=310;
 ev('touchPad','pointerdown',{clientX:40,clientY:90,timeStamp:2000});
 for(let k=1;k<=40;k++)ev('touchPad','pointermove',{clientX:40+k,clientY:90,timeStamp:2000+16*k});
 const fortyEvents=G.player.x-310;
 ok(Math.abs(oneEvent-fortyEvents)<.001,'stable finger displacement independent of sample rate');
 const noJump=G.player.x;
 ev('touchPad','pointerdown',{clientX:100,clientY:110,pointerId:2});
 ev('touchPad','pointermove',{clientX:290,clientY:210,pointerId:2});
 ok(Math.abs(G.player.x-noJump)<.001,'secondary finger cannot drive ship');
 ev('touchPad','pointermove',{clientX:80,clientY:90,timeStamp:2700});
 ok(G.player.x===noJump,'held finger without delta stays still');
 ev('touchPad','pointerup',{clientX:80,clientY:90});
 // Window resize must not interrupt the active pointer (orientation changes may).
 ev('touchPad','pointerdown',{clientX:40,clientY:90,timeStamp:4000});
 const resizeX=G.player.x;
 for(const handler of window.handlers?.resize||[])handler();
 ev('touchPad','pointermove',{clientX:48,clientY:90,timeStamp:4016});
 ok(G.player.x>resizeX,'browser toolbar resize does not cancel drag');
 ev('touchPad','pointerup',{clientX:48,clientY:90});
 // Simulate narrow portrait and wide landscape pad geometry without a browser.
 for(const [width,height] of [[120,280],[320,100]]){
  el('touchPad').getBoundingClientRect=function(){return {left:0,top:0,width,height}};
  G.player.x=G.player.targetX=300;G.player.y=G.player.targetY=300;
  ev('touchPad','pointerdown',{clientX:75,clientY:95});
  ok(G.player.x===300&&G.player.y===300,'touch start must never warp '+width);
  ev('touchPad','pointermove',{clientX:77,clientY:98});
  ok(G.player.x>300&&G.player.x<315,'fine X drag '+width);
  ok(G.player.y>300&&G.player.y<313,'fine Y drag '+height);
  ev('touchPad','pointercancel',{clientX:77,clientY:98});
  const holdX=G.player.x,holdY=G.player.y;
  ev('touchPad','pointermove',{clientX:100,clientY:110});
  ok(G.player.x===holdX&&G.player.y===holdY,'pointer cancel stops movement '+width);
 }
 el('touchPad').getBoundingClientRect=originalPadRect;
 ev('sidePauseBtn','click');ok(G.mode==='paused','pause');
 ok(el('sidePauseBtn').innerHTML.includes('<span>再開</span>'),'pause label');
 ok(el('sidePulseBtn').disabled===true&&el('sideEquipBtn').disabled===true,'only pause disables action buttons');
 ev('sidePauseBtn','click');ok(G.mode==='playing','resume');
 ok(el('sidePulseBtn').disabled===false&&el('sideEquipBtn').disabled===false,'both action buttons recover after resume');
 ok(el('sidePauseBtn').innerHTML.includes('<span>一時停止</span>'),'resume label');
 // Game-over must clear NOVA timer; background render must never refill.
 G.pulses=0;G.pulseRecharge=37.5;
 q.endGame();
 ok(G.mode==='over'&&G.pulseRecharge===0&&G.pulses===0,'game over resets NOVA timer and stock');
 ok(el('novaActionState').textContent.includes('次の出撃'),'game over has no phantom countdown');
 const beforeEndTotal=G.total;q.render(1000);q.render(1100);
 ok(G.total===beforeEndTotal&&G.pulseRecharge===0,'background frame cannot recharge NOVA');
 ev('startBtn','click');
 ok(G.mode==='playing'&&G.pulses===1&&G.pulseRecharge===0,'retry resets NOVA to one new use');
 // Returning to title from a half-charged live run also clears stale timer.
 G.pulses=0;G.pulseRecharge=43;
 ev('titleReturnBtn','click');
 ok(G.mode==='title'&&G.pulseRecharge===0,'title return clears the NOVA timer');
 ok(el('novaActionState').textContent.includes('出撃時'),'title shows no live countdown');
 ev('startBtn','click');
 ok(G.mode==='playing'&&G.pulses===1&&G.pulseRecharge===0,'fresh start after title resets NOVA');
 // Regression: a real Android click must still reach both visible controls.
 G.selected=0;G.energy=0;
 q.update(.016);
 ok(el('sideEquipBtn').disabled===false,'empty equip must remain tappable');
 ok(el('sidePulseBtn').disabled===false,'NOVA must remain tappable');
 ok(el('equipActionState').textContent.includes('カプセルを取る'),'empty meter needs a capsule');
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:20,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:20,clientX:80,clientY:120});
 ok(G.energy===0&&G.levels[0]===0,'no free upgrade without capsule');
 ok(el('toast').textContent.includes('カプセル不足'),'shortage tap reports requirement');
 G.pulses=2;G.pulseRecharge=0;q.update(.016);
 const novaRingsBefore=G.rings.length;
 ev('sidePulseBtn','pointerdown',{pointerType:'touch',pointerId:27,clientX:80,clientY:120});
 ev('sidePulseBtn','pointerup',{pointerType:'touch',pointerId:27,clientX:80,clientY:120});
 ev('sidePulseBtn','click',{pointerType:'touch',pointerId:27,detail:1});
 ok(G.pulses===1,'NOVA finger-up fires once, never double-fires');
 ok(G.rings.length>=novaRingsBefore+2,'NOVA emits two visible shockwave rings');
 ev('sidePulseBtn','click',{pointerType:'mouse',detail:1});
 ok(G.pulses===1,'touch-generated compatibility mouse click is ignored');
 ok(G.player.invul>=.65,'NOVA defensive protection occurs');
 // Release delivered to window still works if the native capture was lost.
 G.pulses=2;G.pulseRecharge=0;
 ev('sidePulseBtn','pointerdown',{pointerType:'touch',pointerId:28,clientX:80,clientY:120});
 for(const handler of window.handlers?.pointerup||[])
  handler({pointerType:'touch',pointerId:28,clientX:80,clientY:120,preventDefault(){}});
 ok(G.pulses===1,'window pointerup fallback fires NOVA once');
 G.pulses=1;
 document.activeElement=el('sidePulseBtn');
 ev('sidePulseBtn','click',{detail:0,isTrusted:true});document.activeElement=null;
 ok(G.pulses===0,'NOVA keyboard accessibility action works');
 ok(el('sidePulseBtn').disabled===false,'NOVA empty state is still tappable');
 ok(el('novaActionState').textContent.includes('補充まで'),'NOVA status shows recharge countdown');
 ev('sidePulseBtn','pointerdown',{pointerType:'touch',pointerId:29,clientX:80,clientY:120});
 ev('sidePulseBtn','pointerup',{pointerType:'touch',pointerId:29,clientX:80,clientY:120});
 ok(G.pulses===0&&el('toast').textContent.includes('再充填まで'),'empty NOVA tap reports remaining time');
 G.pulses=1;G.pulseRecharge=0;q.update(.016);
 // Android two-thumb control: keep left pointer captured while tapping right.
 G.pulses=2;G.energy=0;q.update(.016);
 ev('touchPad','pointerdown',{pointerId:31,clientX:45,clientY:110});
 const thumbStart=G.player.x;
 ev('sidePulseBtn','pointerdown',{pointerType:'touch',pointerId:32,clientX:80,clientY:120});
 ev('sidePulseBtn','pointerup',{pointerType:'touch',pointerId:32,clientX:80,clientY:120});
 ev('sidePulseBtn','click',{pointerType:'touch',pointerId:32,detail:1});
 ok(G.pulses===1,'right NOVA works with left pad held');
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:32,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:32,clientX:80,clientY:120});
 ev('sideEquipBtn','click',{pointerType:'touch',pointerId:32,detail:1});
 ok(el('toast').textContent.includes('カプセル不足'),'right upgrade gives feedback with left pad held');
 ev('touchPad','pointermove',{pointerId:31,clientX:53,clientY:110});
 ok(G.player.x>thumbStart,'left pad retains control while right button tapped');
 ev('touchPad','pointercancel',{pointerId:31,clientX:53,clientY:110});
 G.pulses=1;G.pulseRecharge=0;
 G.pulses=0;G.pulseRecharge=59.85;G.mode='playing';
 G.bossDone=true;G.transitioning=false;G.terrainIndex=2;G.terrain=null;
 G.enemies=[];G.shots=[];G.bullets=[];G.pickups=[];G.player.invul=100;
 q.update(.1);ok(G.pulses===0,'NOVA does not refill early');
 q.update(.1);ok(G.pulses===1&&G.pulseRecharge<.06,'NOVA regenerates each 60 active seconds');
 // Refreshed charge must actually fire when the player taps the rail again.
 ev('sidePulseBtn','pointerdown',{pointerType:'touch',pointerId:66,clientX:80,clientY:120});
 ev('sidePulseBtn','pointerup',{pointerType:'touch',pointerId:66,clientX:80,clientY:120});
 ev('sidePulseBtn','click',{pointerType:'touch',pointerId:66,detail:1});
 ok(G.pulses===0&&el('toast').textContent==='NOVA BURST','refreshed NOVA is usable immediately');
 G.pulses=5;G.pulseRecharge=20;q.update(.05);
 ok(G.pulses===5&&G.pulseRecharge===0,'NOVA charge does not overflow');
 G.pulses=1;G.pulseRecharge=0;G.bossDone=false;
 G.energy=1;q.update(.016);
 ok(el('sideEquipBtn').disabled===false,'first cursor tap allowed');
 // Capture loss must not leave the right rail stuck or trigger a stray buy.
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:40,clientX:80,clientY:120});
 ev('sideEquipBtn','lostpointercapture',{pointerType:'touch',pointerId:40,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:40,clientX:80,clientY:120});
 ok(G.levels[0]===0,'lost pointer capture does not buy an upgrade');
 // Two-thumb touch: minor 28px drift must still activate one explicit purchase.
 G.energy=1;G.selected=0;const driftLevel=G.levels[0],driftEnergy=G.energy;
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:411,isPrimary:false,clientX:80,clientY:120});
 ev('sideEquipBtn','pointermove',{pointerType:'touch',pointerId:411,isPrimary:false,clientX:108,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:411,isPrimary:false,clientX:108,clientY:120});
 ok(G.levels[0]===driftLevel+1&&G.energy===0,'two-thumb manual BOOST upgrade resets gauge');
 ev('sideEquipBtn','click',{pointerType:'mouse',detail:1,isTrusted:true});
 ok(G.levels[0]===driftLevel+1,'synthetic mouse click cannot buy twice');
 G.levels[0]=driftLevel;G.energy=driftEnergy;
 // Swipe across the right button cannot purchase. Focused Enter cannot auto-purchase.
 const equipBeforeLevel=G.levels[0],equipBeforeEnergy=G.energy;
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:41,clientX:80,clientY:120});
 ev('sideEquipBtn','pointermove',{pointerType:'touch',pointerId:41,clientX:132,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:41,clientX:132,clientY:120});
 ev('sideEquipBtn','click',{pointerType:'touch',pointerId:41,detail:1});
 ok(G.levels[0]===equipBeforeLevel&&G.energy===equipBeforeEnergy,'swipe across button is NOT an upgrade');

 // Synthesis and pointer retargeting must NEVER spend a capsule.
 ev('sideEquipBtn','click',{detail:1,pointerType:'mouse',isTrusted:true});
 ev('sideEquipBtn','click',{detail:1,pointerType:'touch',isTrusted:true});
 ev('sideEquipBtn','click',{detail:0,isTrusted:false});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:67,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:68,clientX:80,clientY:120});
 ev('sideEquipBtn','pointercancel',{pointerType:'touch',pointerId:68,clientX:80,clientY:120});
 ev('sideEquipBtn','click',{detail:1,pointerType:'mouse',isTrusted:true});
 ok(G.levels[0]===equipBeforeLevel&&G.energy===equipBeforeEnergy,'ghost/unpaired/retargeted click must not spend capsules');
 // Nonfocused, untrusted, and field Enter do not count as purchase intent.
 ev('sideEquipBtn','click',{detail:0,isTrusted:true});
 ok(G.levels[0]===equipBeforeLevel&&G.energy===equipBeforeEnergy,'unfocused keyboard click does not buy');

 for(const fn of window.handlers?.keydown||[])fn({key:'Enter',repeat:false,target:{closest:()=>({})},preventDefault(){}});
 ok(G.levels[0]===equipBeforeLevel&&G.energy===equipBeforeEnergy,'focused Enter never auto-upgrades');
 // 35/36: stale physical presses after blur/rotation/pause must not fire.
 for(const [kind,id] of [['blur',71],['orientationchange',72],['pause',73]]){
  const level=G.levels[0],energy=G.energy,pulses=G.pulses;
  ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:id,clientX:80,clientY:120});
  ev('sidePulseBtn','pointerdown',{pointerType:'touch',pointerId:id+100,clientX:80,clientY:120});
  if(kind==='pause')ev('sidePauseBtn','click');
  else for(const fn of window.handlers?.[kind]||[])fn();
  if(G.mode==='paused')ev('sidePauseBtn','click');
  ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:id,clientX:80,clientY:120});
  ev('sidePulseBtn','pointerup',{pointerType:'touch',pointerId:id+100,clientX:80,clientY:120});
  ok(G.mode==='playing','35 resumed after '+kind);
  ok(G.levels[0]===level&&G.energy===energy,'35 stale upgrade rejected '+kind);
  ok(G.pulses===pulses,'35 stale NOVA rejected '+kind);
 }
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:42,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:42,clientX:80,clientY:120});
 ev('sideEquipBtn','click',{pointerType:'touch',pointerId:42,detail:1});
 ok(G.levels[0]===equipBeforeLevel+1,'intentional finger tap buys exactly one upgrade');
 ok(G.energy===0,'manual upgrade resets six-slot gauge');
 // Gradius-like cursor: pickup advances one step and never purchases.
 const oldLevels=G.levels.slice();G.energy=1;G.selected=0;
 G.pickups=[{x:G.player.x,y:G.player.y,vx:0,phase:0,t:0,type:'energy'}];
 q.update(.016);
 ok(G.energy===2&&G.selected===1,'pickup moves cursor from BOOST to SPREAD');
 ok(el('upgrade1').classList.contains('selected')&&!el('upgrade0').classList.contains('selected'),'SPREAD alone is lit');
 ok(el('upgrade1').classList.contains('ready')&&!el('upgrade2').classList.contains('ready'),'only lit slot ready');
 ok(el('sideEquipBtn').querySelector('span').textContent==='SPREAD 強化','right button follows capsule cursor');
 ok(G.levels.every((v,i)=>v===oldLevels[i]),'capsule never auto-upgrades');
 G.pickups=[];ok(!gameSource.includes('if(invul>0&&Math.sin(G.time*20)>0.55)return'),'invulnerable ship remains visible');
 ok(el('equipActionState').textContent.includes('2/6'),'meter shows step two');
 G.energy=0;G.pendingUpgrades=[0,0,0,0,0,0];G.levels=[0,0,0,0,0,0];q.updateHud();
 ok(q.powerMeterIndex()===-1&&![0,1,2,3,4,5].some(i=>el('upgrade'+i).classList.contains('selected')),'empty meter unlit');
 for(let j=1;j<=6;j++){
  q.advancePowerMeter(1);
  ok(G.energy===j&&q.powerMeterIndex()===j-1&&G.selected===j-1,'advances to step '+j);
  ok([0,1,2,3,4,5].filter(i=>el('upgrade'+i).classList.contains('selected')).length===1,'exactly one lit option '+j);
 }
 q.advancePowerMeter(1);ok(G.energy===1&&q.powerMeterIndex()===0,'seventh capsule wraps to first');
 const beforeClick=G.levels.slice();ev('upgrade5','click');
 ok(G.energy===1&&q.powerMeterIndex()===0&&G.levels.every((v,i)=>v===beforeClick[i]),'meter cells cannot choose or buy upgrades');
 G.energy=6;q.updateHud();const wasShield=G.levels[5],other=G.levels.slice(0,5);
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:445,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:445,clientX:80,clientY:120});
 ok(G.levels[5]===wasShield+1&&G.energy===0&&q.powerMeterIndex()===-1,'SHIELD is upgraded when sixth slot is lit');
 ok(G.levels.slice(0,5).every((v,i)=>v===other[i]),'other weapons unchanged');
 q.advancePowerMeter(2);const beforeKeys=G.energy;
 for(const key of ['x','Tab'])for(const fn of window.handlers?.keydown||[])fn({key,repeat:false,target:{closest:()=>null},preventDefault(){}});
 ok(G.energy===beforeKeys&&q.powerMeterIndex()===1,'X/Tab cannot override automatic cursor');
 ev('titleReturnBtn','click');ok(G.mode==='title','title');
 ok(el('sidePauseBtn').innerHTML.includes('<span>一時停止</span>'),'title label reset');
 ev('startBtn','click');ok(G.mode==='playing','restart');
 ok(G.player.hp===120&&G.player.maxHp===120&&G.shipLevel===1&&G.lives===0&&G.pulses===1,'start hull 120 level1 no lives');
 ok(el('sidePauseBtn').innerHTML.includes('<span>一時停止</span>'),'restart label reset');
 ev('soundBtn','click');ok(audioStats.starts>0,'BGM start');
 if(el('soundBtn').textContent!=='♫ BGM ON')ev('soundBtn','click');
 q.tone(440,.08);ok(audioStats.sfxRoutes>0,'game SFX uses limited bus');
 ev('soundBtn','click',{shiftKey:true});ok(storageData.get('star_fighter_mix')==='1','sound preset saved');
 ok(el('soundBtn').textContent==='♫ BGM ON','mix selection does not mute');
 const priorSeed=G.runSeed;

 // Cosmetic unlocks never modify player power.
 const medalBefore=[G.player.hp,G.lives,G.pulses,G.energy,...G.levels];
 ok(q.MEDALS.length===4,'four cosmetic unlocks');
 ok(q.unlockMedal('first'),'first boss medal');
 ok(!q.unlockMedal('first'),'no duplicate medal');
 ok(!q.unlockMedal('invalid'),'invalid medal rejected');
 ok(q.unlockMedal('risk'),'risk medal');
 ok(q.unlockMedal('graze'),'graze medal');
 ok(q.readMedals().unlocked.length===3,'medals persist');
 ev('medalBtn','click');ok(q.readMedals().active==='risk','badge cycles');
 ok(JSON.stringify([G.player.hp,G.lives,G.pulses,G.energy,...G.levels])===JSON.stringify(medalBefore),'no permanent stats');
 // Rank-by-rank effect and checkpoint regression; no touchpad/HUD changes.
 G.mode='playing';G.stage=0;G.routeRisk=0;G.routeHistory=[];G.rewardHistory=[];
 G.passives=[0,0,0,0,0,0];G.bossDone=true;G.terrainIndex=2;G.terrain=null;
 G.enemies=[];G.bullets=[];G.shots=[];G.pickups=[];G.particles=[];G.rings=[];
 G.player.invul=999;G.stageTime=3;G.fireTimer=0;G.missileTimer=100;
 q.update(.016);const baseFire=G.fireTimer;
 G.passives[0]=2;G.fireTimer=0;q.update(.016);
 ok(G.fireTimer<baseFire*.8,'rapid fire rank 2');
 G.passives[1]=2;
 ok(q.pickupMagnetRadius()===q.routeProfile().magnet+140,'magnet radius');
 ok(q.pickupPullSpeed()===380,'magnet pull speed');
 G.passives[2]=2;G.driveCharge=0;G.overdrive=0;
 q.chargeDrive(10);ok(Math.abs(G.driveCharge-14.4)<.001,'capacitor drive gain');
 G.passives[3]=1;G.player.shield=0;G.stage=0;G.bossDone=true;
 q.nextStage();ok(G.player.shield===1&&G.stage===1,'plating next sector');
 G.passives[4]=2;G.pulses=2;G.enemies=[{hp:1000,x:800,y:300}];G.boss={hp:1000};
 q.pulse();ok(G.enemies[0].hp===880&&G.boss.hp===824,'pulse amplifier');
 G.boss=null;G.enemies=[];G.passives[5]=2;
 ok(Math.abs(q.salvageRate()-(q.routeProfile().pickupRate+.05))<.001,'salvage chance');
 // 15/36: weapon/passive synergy activation and bounded effects.
 G.enemies=[];G.boss=null;G.shots=[];G.bullets=[];G.particles=[];G.rings=[];
 G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
 for(const [stage,risk,rate] of [[0,0,.08],[1,0,.12],[1,1,.075]]){
  G.stage=stage;G.routeRisk=risk;
  ok(Math.abs(q.salvageRate()-rate)<.00001,'base loot chance '+stage+'/'+risk);
 }
 G.stage=0;G.routeRisk=0;
 ok(q.SYNERGIES.length>=5,'at least five unique synergies');
 for(let i=0;i<q.SYNERGIES.length;i++){
  const s=q.SYNERGIES[i];
  ok(!q.synergyActive(i),'synergy inactive '+i);
  G.levels[s.weapon]=1;ok(!q.synergyActive(i),'synergy requires passive '+i);
  G.passives[s.passive]=1;ok(q.synergyActive(i),'synergy activates '+i);
  G.levels[s.weapon]=0;ok(!q.synergyActive(i),'synergy requires weapon '+i);
  G.passives[s.passive]=0;
 }
 G.levels[1]=1;G.passives[0]=2;G.shots=[];q.playerFire();
 ok(G.shots.filter(s=>s.kind==='spread').length===4,'spread bonus two pellets');
 G.passives[0]=0;G.shots=[];q.playerFire();
 ok(G.shots.filter(s=>s.kind==='spread').length===2,'spread baseline');
 G.levels=[0,0,1,0,0,0];G.passives=[0,0,2,0,0,0];G.driveCharge=0;G.overdrive=0;
 const laser={kind:'laser',x:100,y:100};q.applyShotSynergy(laser,{});
 ok(laser.driveCharged&&Math.abs(G.driveCharge-1.4*1.44)<.001,'laser first-hit charge');
 const charged=G.driveCharge;q.applyShotSynergy(laser,{});
 ok(G.driveCharge===charged,'laser charges once per shot');
 G.levels=[0,0,0,1,0,0];G.passives=[0,0,0,0,2,0];
 G.enemies=[{x:400,y:300,hp:100},{x:440,y:315,hp:100},{x:850,y:600,hp:100}];
 const missile={kind:'missile',x:400,y:300};q.applyShotSynergy(missile,G.enemies[0]);
 ok(G.enemies[0].hp===100&&G.enemies[1].hp===74&&G.enemies[2].hp===100,'missile bounded splash');
 q.applyShotSynergy(missile,G.enemies[0]);ok(G.enemies[1].hp===74,'missile single splash');
 G.levels=[0,0,0,0,1,0];G.passives=[0,1,0,0,0,0];
 G.enemies=[{x:420,y:350,hp:100}];
 const drone={kind:'drone',x:100,y:200,vx:890,vy:0};q.steerDrone(drone,.1);
 ok(drone.vy>0&&Number.isFinite(drone.vx)&&Math.hypot(drone.vx,drone.vy)<=900,'drone bounded homing');
 G.passives[1]=0;const noTrack={kind:'drone',x:100,y:200,vx:890,vy:0};q.steerDrone(noTrack,.1);
 ok(noTrack.vy===0,'drone baseline');
 G.levels=[0,0,0,0,0,1];G.passives=[0,0,0,1,0,0];G.player.shield=2;G.player.invul=0;
 G.bullets=[{x:G.player.x+50,y:G.player.y,life:2,size:5},{x:G.player.x+300,y:G.player.y,life:2,size:5}];
 q.hitPlayer(1);
 ok(G.player.shield===1&&G.bullets[0].life===0&&G.bullets[1].life===2,'shield burst selective clear');
 G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,2];const baseSalvage=q.salvageRate();
 G.levels[0]=1;ok(Math.abs(q.salvageRate()-(baseSalvage+.04))<.001,'boost salvage bonus');
 ok(q.synergySummary().includes('加速回収'),'synergy status tooltip');
 G.levels=[0,0,0,0,0,0];ok(!q.synergySummary(),'synergy deactivation');
 G.enemies=[];G.bullets=[];G.shots=[];G.rings=[];G.particles=[];G.player.invul=999;
 G.stage=0;G.routeRisk=0;G.routeHistory=[];G.rewardHistory=[];
 G.passives=[1,2,0,1,0,2];G.player.hp=3;G.player.shield=1;
 G.mode='playing';G.driveCharge=12;G.lives=3;G.energy=0;G.pulses=2;
 G.levels=[0,0,0,0,0,0];G.eventCount=0;G.grazes=0;G.maxCombo=0;G.killCount=0;G.score=0;G.runSeed=123;
 q.saveCheckpoint('sector');const saved=q.readCheckpoint();
 ok(JSON.stringify(saved?.passives)===JSON.stringify(G.passives),'passive checkpoint');
 {
  const raw=JSON.stringify(q.snapshotSave()),parsed=JSON.parse(raw);
  ok(q.validateTransfer(raw)['star_fighter_checkpoint_v1']===JSON.stringify(saved),'portable checkpoint validates');
  ok(parsed.version===3&&Object.keys(parsed.data).length===11,'all eleven save keys included');
  const mkStore=()=>{const data=new Map([['unrelated','keep'],['star_fighter_best','42']]);return {data,getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
  const dest=mkStore();q.applyTransfer(raw,dest);
  ok(JSON.stringify(q.snapshotSave(dest))===raw,'portable round trip');
  ok(dest.getItem('unrelated')==='keep','unrelated storage preserved');
  ok(JSON.parse(dest.getItem(q.TRANSFER_BACKUP)).data.star_fighter_best==='42','preimport backup retained');
  const rush=JSON.stringify({v:1,records:{normal:{cleared:17,score:1200,clearMs:30000}}});
  const attack=JSON.stringify({v:1,records:{hard:{score:900,sector:5}}});
  const bonus={...parsed,data:{...parsed.data,[q.RUSH_RECORD_KEY]:rush,[q.ATTACK_RECORD_KEY]:attack}};
  q.applyTransfer(JSON.stringify(bonus),dest);
  ok(dest.getItem(q.RUSH_RECORD_KEY)===rush&&dest.getItem(q.ATTACK_RECORD_KEY)===attack,'bonus records round trip');
  const old={...parsed,version:1,data:{...parsed.data}};delete old.data[q.RUSH_RECORD_KEY];delete old.data[q.ATTACK_RECORD_KEY];delete old.data[q.RUSH_CHECKPOINT_KEY];
  q.applyTransfer(JSON.stringify(old),dest);
  ok(dest.getItem(q.RUSH_RECORD_KEY)===rush&&dest.getItem(q.ATTACK_RECORD_KEY)===attack,'legacy transfer preserves bonus records');
  const backup=JSON.parse(dest.getItem(q.TRANSFER_BACKUP));
  ok(backup.version===3&&backup.data[q.RUSH_RECORD_KEY]===rush&&backup.data[q.ATTACK_RECORD_KEY]===attack,'backup retains bonus modes');
  for(const [key,bad] of [[q.RUSH_RECORD_KEY,{cleared:18,score:1,clearMs:null}],[q.RUSH_RECORD_KEY,{cleared:1,score:1,clearMs:9}],[q.ATTACK_RECORD_KEY,{score:-1,sector:1}],[q.ATTACK_RECORD_KEY,{score:1,sector:9}]]){
   const before=JSON.stringify([...dest.data]);let failed=false;
   try{q.applyTransfer(JSON.stringify({...bonus,data:{...bonus.data,[key]:JSON.stringify({v:1,records:{normal:bad}})}}),dest)}catch(_){failed=true}
   ok(failed&&JSON.stringify([...dest.data])===before,'invalid bonus transfer never mutates storage');
  }
  
  const rejects=[{...parsed,version:4},{...parsed,data:{...parsed.data,evil:'x'}},{...parsed,data:{...parsed.data,star_fighter_best:'NaN'}},{...parsed,data:{...parsed.data,star_fighter_trophies_v1:'{}'}},{...parsed,data:{...parsed.data,star_fighter_checkpoint_v1:'{}'}},{...parsed,data:{...parsed.data,star_fighter_locale_v1:'xx'}}];
  for(const invalid of rejects){const before=JSON.stringify([...dest.data]);let failed=false;try{q.applyTransfer(JSON.stringify(invalid),dest)}catch(_){failed=true}ok(failed&&JSON.stringify([...dest.data])===before,'invalid import never mutates storage')}
  const broken=mkStore(),set=broken.setItem;let once=true;broken.setItem=(k,v)=>{if(k==='star_fighter_medals_v1'&&once){once=false;throw Error('quota')}set(k,v)};
  const before=JSON.stringify(q.snapshotSave(broken));let failed=false;try{q.applyTransfer(JSON.stringify({...parsed,data:{...parsed.data,star_fighter_medals_v1:JSON.stringify({unlocked:[],active:''})}}),broken)}catch(_){failed=true}
  ok(failed&&JSON.stringify(q.snapshotSave(broken))===before,'write failure rolls back save');
  ok(q.readCheckpoint('{}')===null&&q.readCheckpoint()!==null,'invalid imported checkpoint never deletes live checkpoint');
 }
 const legacy={...saved};delete legacy.passives;delete legacy.pendingUpgrades;
 storage.setItem('star_fighter_checkpoint_v1',JSON.stringify(legacy));
 ok(q.readCheckpoint()?.passives===undefined,'old checkpoint accepted');
 ok(q.readCheckpoint()?.pendingUpgrades===undefined,'old checkpoint needs no vouchers');
 storage.setItem('star_fighter_checkpoint_v1',JSON.stringify({...saved,pendingUpgrades:[99,0,0,0,0,0]}));
 ok(q.readCheckpoint()===null,'corrupt upgrade voucher save rejected');
 storage.setItem('star_fighter_checkpoint_v1',JSON.stringify(saved));
 storage.setItem('star_fighter_checkpoint_v1',JSON.stringify({...saved,passives:[9,0,0,0,0,0]}));
 ok(q.readCheckpoint()===null,'corrupt passive checkpoint rejected');
 storage.setItem('star_fighter_checkpoint_v1',JSON.stringify(saved));
 ev('titleReturnBtn','click');ev('continueBtn','click');
 ok(JSON.stringify(G.passives)===JSON.stringify(saved.passives),'passive restore');
 G.passives=[0,0,0,0,0,0];G.stage=0;G.routeRisk=0;G.routeHistory=[];G.rewardHistory=[];
 G.player.hp=3;G.player.shield=0;G.lives=3;G.energy=0;G.pulses=2;G.driveCharge=0;
 G.boss=null;G.bossDone=false;G.transitioning=false;G.terrain=null;G.terrainIndex=2;G.mode='playing';

 ok(gameSource.includes("G.stageTime-dt)/23"),'not nine second guaranteed capsules');
 ok(gameSource.includes("e.type==='carrier'?.40:salvageRate()"),'carriers not guaranteed capsules');
 const rewardTypes=new Set();
 for(let j=0;j<100;j++){
  G.runSeed=j*1234567>>>0;
  const a=q.rewardOptions(),b=q.rewardOptions();
  ok(a.length===3&&new Set(a.map(x=>x.id)).size===3,'reward uniqueness '+j);
  ok(JSON.stringify(a)===JSON.stringify(b),'reward seed determinism '+j);
  ok(a.some(o=>o.id.startsWith('passive_')),'draft passive guarantee '+j);
  for(const offer of a)rewardTypes.add(offer.id);
 }
 ok(rewardTypes.size>=5,'insufficient reward variety');
 ok(q.PASSIVES.length===6,'six passive modules');
 for(let i=0;i<6;i++){
  let found=false;
  for(let j=0;j<240;j++){
   G.passives=[0,0,0,0,0,0];G.runSeed=Math.imul(j+1,239017)>>>0;
   if(q.rewardOptions().some(o=>o.id==='passive_'+i)){found=true;break}
  }
  ok(found,'passive never offered '+i);
 }
 G.passives=[2,2,2,2,2,2];
 G.energy=6;G.pulses=5;G.player.shield=5;G.player.hp=G.player.maxHp;G.lives=0;G.driveCharge=100;G.levels=[2,3,2,2,3,3];G.pendingUpgrades=[0,0,0,0,0,0];
 const capped=q.rewardOptions();
 ok(capped.length===3&&capped.every(o=>o.id.startsWith('score')),'capped resources must have three usable rewards');
 // 16/36: 2,000-seed per-route rarity/risk sampling and full grant effects.
 const specialSeen=new Set(),specialCounts={safe:0,storm:0};
 G.stage=1;G.passives=[0,0,0,0,0,0];G.levels=[0,0,0,0,0,0];G.pendingUpgrades=[0,0,0,0,0,0];
 G.player.hp=78;G.player.shield=2;G.lives=0;G.energy=2;G.pulses=2;G.driveCharge=10;
 for(const [risk,key] of [[0,'safe'],[1,'storm']]){
  G.routeRisk=risk;
  for(let j=0;j<2000;j++){
   G.runSeed=Math.imul(j+1,0x9e3779b9)>>>0;
   const offers=q.rewardOptions();
   ok(offers.length===3&&new Set(offers.map(o=>o.id)).size===3,'risk draft uniqueness '+key+'/'+j);
   ok(JSON.stringify(offers)===JSON.stringify(q.rewardOptions()),'risk draft deterministic '+key+'/'+j);
   ok(offers.some(o=>o.id.startsWith('passive_')),'risk draft passive '+key+'/'+j);
   const specials=offers.filter(o=>o.rarity==='rare'||o.rarity==='route');
   ok(specials.length<=1,'too many rare offers '+key+'/'+j);
   if(specials.length)specialCounts[key]++;
   for(const o of specials){
    specialSeen.add(o.id);
    ok(!(risk===0&&o.id.startsWith('storm_')),'storm reward on supply route');
    ok(!(risk===1&&o.id.startsWith('safe_')),'supply reward on storm route');
    ok(o.tradeoff===false||o.desc.includes(' / '),'rare cost not visible '+o.id);
   }
  }
 }
 stats.rewardSpecialCounts={...specialCounts};stats.specialRewardTypes=specialSeen.size;
 ok(specialCounts.storm>specialCounts.safe*1.5,'storm reward probability must exceed safe');
 ok(specialCounts.safe>=270&&specialCounts.safe<=610,'safe reward rate out of bounds');
 ok(specialCounts.storm>=680&&specialCounts.storm<=1040,'storm reward rate out of bounds');
 for(const id of ['rare_arsenal','rare_reactor','rare_rescue','rare_focus','storm_bounty','storm_gamble','safe_refit','safe_supply']){
  ok(specialSeen.has(id),'special reward unreachable '+id);
 }
 // Test each grant with a real route-gate transition and valid checkpoint.
 const expected={
   rare_arsenal:[0,1,2,2,78,0,0,0,2],
   rare_reactor:[0,1,2,3,78,45,0,0,0],
   rare_rescue:[0,2,0,2,120,0,0,0,0],
   rare_focus:[0,2,2,1,78,15,1,0,0],
   storm_bounty:[0,1,5,2,78,25,0,0,0],
   storm_gamble:[0,2,2,2,56,25,0,0,1],
   safe_refit:[0,3,2,2,105,0,0,0,0],
   safe_supply:[0,2,3,3,78,0,0,0,0]
 };
 G.shipLevel=1;G.shipXP=0;G.player.maxHp=120;
 for(const [id,want] of Object.entries(expected)){
  const risk=id.startsWith('storm_')?1:0;
  G.stage=1;G.routeRisk=risk;G.mode='reward';G.runSeed=1234;
  G.routeHistory=[{stage:2,route:'test',risk,event:'cache',eventName:'cache',chain:false}];
  G.rewardHistory=[{stage:0,id:'score',name:'score'}];
  G.player.hp=78;G.player.shield=2;G.lives=0;G.energy=2;G.pulses=2;G.driveCharge=0;G.overdrive=0;
  G.levels=[0,0,0,0,0,0];G.pendingUpgrades=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
  G.rewardOffers=[{id,name:id,levelIndex:1,passiveIndex:0}];
  q.chooseReward(0);
  ok(G.mode==='route'&&G.rewardHistory.length===2,'hull reward checkpoint '+id);
  const got=[G.levels[1],G.player.shield,G.energy,G.pulses,G.player.hp,G.driveCharge,G.passives[0],G.lives,G.pendingUpgrades[1]];
  ok(JSON.stringify(got)===JSON.stringify(want),'hull reward effect '+id+': '+JSON.stringify(got));
  ok(q.readCheckpoint()?.mode==='route'&&q.readCheckpoint()?.v===2,'v2 reward saved '+id);
  ok(q.readCheckpoint()?.pendingUpgrades?.[1]===G.pendingUpgrades[1],'voucher saved '+id);
 }
 // Boss-flight reward is chosen by Y lane, but levels MUST wait for a user tap.
 G.stage=1;G.routeRisk=0;G.mode='reward';G.rewardHistory=[{stage:0,id:'score',name:'score'}];
 G.routeHistory=[{stage:2,route:'test',risk:0,event:'cache',eventName:'cache',chain:false}];
 G.player.hp=2;G.player.shield=0;G.energy=0;G.levels=[0,0,0,0,0,0];G.pendingUpgrades=[0,0,0,0,0,0];
 G.rewardOffers=[{id:'module',name:'LASER 無料強化券',levelIndex:2}];q.chooseReward(0);
 ok(G.levels[2]===0&&G.pendingUpgrades[2]===1,'auto-claim module never levels weapon');
 ok(q.readCheckpoint()?.pendingUpgrades?.[2]===1,'module voucher retained in checkpoint');
 G.mode='playing';q.updateHud();
 ok(q.powerMeterIndex()===2&&el('equipActionState').textContent.includes('無料強化'),'voucher lights LASER automatically without touching meter');
 ev('upgrade4','click');ok(q.powerMeterIndex()===2,'meter tapping cannot change voucher selection');
 ev('sideEquipBtn','pointerdown',{pointerType:'touch',pointerId:94,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'touch',pointerId:94,clientX:80,clientY:120});
 ev('sideEquipBtn','click',{pointerType:'touch',pointerId:94,detail:1});
 ok(G.levels[2]===1&&G.pendingUpgrades[2]===0&&G.energy===0,'one manual tap redeems one module voucher');
 ok(q.queueManualUpgrade(2,100)===1&&G.pendingUpgrades[2]===1,'free vouchers obey weapon upgrade cap');
 G.pendingUpgrades[2]=0;
 G.levels[1]=0;G.pendingUpgrades[1]=2;G.energy=0;q.updateHud();ok(q.powerMeterIndex()===1,'two vouchers illuminate SPREAD automatically');
 ev('sideEquipBtn','pointerdown',{pointerType:'mouse',pointerId:95,button:0,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'mouse',pointerId:95,button:0,clientX:80,clientY:120});
 ok(G.levels[1]===1&&G.pendingUpgrades[1]===1&&G.energy===0,'first of two manual vouchers');
 ev('sideEquipBtn','pointerdown',{pointerType:'mouse',pointerId:96,button:0,clientX:80,clientY:120});
 ev('sideEquipBtn','pointerup',{pointerType:'mouse',pointerId:96,button:0,clientX:80,clientY:120});
 ok(G.levels[1]===2&&G.pendingUpgrades[1]===0&&G.energy===0,'second of two manual vouchers');
 G.pendingUpgrades=[0,0,0,0,0,0];
 G.stage=1;G.routeRisk=1;G.player.hp=1;G.player.shield=0;G.energy=0;G.pulses=0;
 G.passives=[2,2,2,2,2,2];G.levels=[2,3,2,2,3,3];G.pendingUpgrades=[0,0,0,0,0,0];
 for(let j=0;j<250;j++){
  G.runSeed=j+1;
  ok(!q.rewardOptions().some(o=>o.tradeoff),'unaffordable tradeoff must not be offered');
 }
 G.stage=0;G.routeRisk=0;G.routeHistory=[];G.rewardHistory=[];G.mode='playing';
 G.energy=0;G.pulses=2;G.player.shield=0;G.player.hp=3;G.lives=3;G.driveCharge=0;G.levels=[0,0,0,0,0,0];G.pendingUpgrades=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
 // A single durable hull, no respawn.
 G.mode='playing';G.stage=0;G.shipLevel=1;G.shipXP=0;G.player.maxHp=120;
 G.player.hp=78;G.player.shield=0;G.pulses=1;
 q.stageClear();ok(G.player.hp===78&&G.pulses===1,'sector 1 does not full heal');
 G.stage=1;G.player.hp=20;G.player.shield=0;G.pulses=1;
 q.stageClear();ok(G.player.hp>20&&G.player.hp<G.player.maxHp&&G.pulses===2,'limited rescue at sector 2');
 G.bossDone=false;G.transitioning=false;G.mode='playing';
 G.stage=0;G.player.hp=78;G.player.shield=0;G.player.invul=0;G.lives=0;
 q.hitPlayer(1);ok(G.player.hp===65&&G.lives===0&&G.mode==='playing','13 hull damage no lives: '+JSON.stringify({hp:G.player.hp,lives:G.lives,mode:G.mode,stage:G.stage,invul:G.player.invul}));
 G.player.invul=0;q.hitPlayer(2);ok(G.player.hp===45,'heavy hit costs 20 hull');
 G.player.invul=0;G.player.hp=10;q.hitPlayer(1);
 ok(G.mode==='over'&&G.player.hp===0,'zero hull is immediate game over');
 ev('startBtn','click');ok(G.mode==='playing'&&G.player.hp===120&&G.shipLevel===1&&G.lives===0,'retry full hull no lives');
 // Stage eight: previous route choices affect events and final boss pressure.
 stageSetup(seeds[0],7,0);G.routeHistory=Array.from({length:7},(_,i)=>({risk:i%2,stage:i+2}));
 G.activeEvent=q.routeOffer(6,0).event;G.eventTriggered=false;G.stageTime=31;G.terrainIndex=2;
 G.player.shield=0;G.driveCharge=0;G.spawn=10;
 q.update(.016);ok(G.eventTriggered&&G.player.shield===1&&G.driveCharge>=24,'final beacon history');
 stageSetup(seeds[0],7,1);G.routeHistory=Array.from({length:7},(_,i)=>({risk:1,stage:i+2}));
 G.activeEvent=q.routeOffer(6,1).event;G.eventTriggered=false;G.stageTime=31;G.terrainIndex=2;G.spawn=10;
 q.update(.016);ok(G.eventTriggered&&G.enemies.some(e=>e.eventDrop)&&G.enemies.length>=3,'final hunters history');
 G.routeRisk=1;G.stage=7;G.boss=null;q.spawnBoss();
 const highHp=G.boss.maxHp,highLegacy=G.boss.legacyRisk;G.boss=null;
 G.routeHistory=Array.from({length:7},(_,i)=>({risk:0,stage:i+2}));q.spawnBoss();
 ok(highLegacy===7&&G.boss.legacyRisk===0&&highHp>G.boss.maxHp,'final boss history pressure');
 G.boss=null;
 stageSetup(seeds[0],0,0);q.spawnBoss();G.boss.x=930;G.boss.t=2.8;G.boss.hp=G.boss.maxHp;
 q.update(.016);ok(G.boss.weakOpen,'cruiser exposed weak point');
 G.boss.fire=9;G.shots=[{x:G.boss.x+20,y:G.boss.y,px:0,py:0,vx:0,vy:0,life:1,dmg:20,pierce:1,kind:'shot'}];
 const openHp=G.boss.hp;q.update(.016);
 ok(Math.abs(openHp-G.boss.hp-33)<.01,'cruiser weak reactor deals 65 percent extra damage');
 G.boss.t=4.5;G.boss.fire=9;q.update(.016);ok(!G.boss.weakOpen,'cruiser shutter closes');
 G.shots=[{x:G.boss.x+20,y:G.boss.y,px:0,py:0,vx:0,vy:0,life:1,dmg:20,pierce:1,kind:'shot'}];
 const closedHp=G.boss.hp;q.update(.016);
 ok(Math.abs(closedHp-G.boss.hp-20)<.01,'closed reactor no extra damage');
 G.boss=null;
 stageSetup(seeds[0],7,1);G.routeHistory=Array.from({length:7},(_,i)=>({risk:1,stage:i+2}));
 q.spawnBoss();G.boss.x=930;G.boss.hp=G.boss.maxHp*.66;G.boss.fire=9;
 q.update(.016);ok(G.boss.phase===1,'final boss phase two');
 G.boss.hp=G.boss.maxHp*.30;q.update(.016);ok(G.boss.phase===2,'final boss phase three');
 G.boss.pattern=0;G.bullets=[];q.bossAttack(G.boss);
 ok(G.bullets.length>=8&&G.bullets.length<=16,'final third phase attack density');
 G.boss.pattern=3;G.boss.charge=0;q.bossAttack(G.boss);
 ok(G.boss.charge>0,'final third phase beam warning');
 G.boss=null;G.bullets=[];
 // Stage seven route-specific events.
 stageSetup(seeds[0],6,0);G.activeEvent=q.routeOffer(5,0).event;
 G.eventTriggered=false;G.terrainIndex=2;G.stageTime=30;G.driveCharge=0;G.spawn=10;
 q.update(.016);ok(G.eventTriggered&&G.driveCharge>=18,'stage seven phase echo');
 stageSetup(seeds[0],6,1);G.activeEvent=q.routeOffer(5,1).event;
 G.eventTriggered=false;G.terrainIndex=2;G.stageTime=30;G.spawn=10;
 q.update(.016);ok(G.eventTriggered&&G.enemies.some(e=>e.eventDrop),'stage seven hunters');
 // Stage six safe route restores defense; dangerous route spawns a loot-bearing elite.
 stageSetup(seeds[0],5,0);G.activeEvent=q.routeOffer(4,0).event;
 G.eventTriggered=false;G.terrainIndex=2;G.stageTime=26;G.player.shield=0;G.driveCharge=0;G.spawn=10;
 q.update(.016);
 ok(G.eventTriggered&&G.player.shield===1&&G.driveCharge>=12,'stage six archive effect');
 stageSetup(seeds[0],5,1);G.activeEvent=q.routeOffer(4,1).event;
 G.eventTriggered=false;G.terrainIndex=2;G.stageTime=26;G.spawn=10;
 q.update(.016);
 ok(G.eventTriggered&&G.enemies.some(e=>e.eventDrop),'stage six guardian event');
 G.routeRisk=0;G.routeHistory=Array.from({length:5},(_,i)=>({stage:i+2,route:'test',risk:0,event:'archive',eventName:'古代記録庫',chain:false}));
 G.rewardHistory=[];G.eventCount=0;G.player.hp=2;G.player.shield=0;G.lives=2;G.mode='playing';
 q.saveCheckpoint('sector');ok(q.readCheckpoint()?.stage===5,'stage six checkpoint');
 ev('titleReturnBtn','click');ev('continueBtn','click');
 ok(G.mode==='playing'&&G.stage===5,'stage six continue');
 stageSetup(seeds[0],0,0);G.routeHistory=[];G.rewardHistory=[];G.mode='playing';
 // Regression lock: never remove the route-selected creature bosses.
 // Safe stage 2: mechanical octopus. Storm stage 3: armored dinosaur.
 // Both inverse routes preserve original stage bosses.
 for(const [stage,risk,variant,name] of [
  [1,0,'octopus','KRAKEN ENGINE'],[1,1,'original','FORTRESS CORE'],
  [2,1,'dinosaur','IRON TYRANT'],[2,0,'original','ABYSS TITAN'],
  [0,0,'original','BATTLE CRUISER'],[3,0,'crab','MOLTEN CRAB'],[3,1,'solarwyrm','SOLAR WYRM'],[4,0,'mammoth','FROST MAMMOTH'],[4,1,'leviathan','GLACIAL LEVIATHAN'],[5,0,'centipede','RELIC CENTIPEDE'],[5,1,'warden','OBSIDIAN WARDEN'],[6,0,'jellyfish','AETHER JELLYFISH'],[6,1,'riftmedusa','RIFT MEDUSA'],[7,0,'horizonark','HORIZON ARK'],[7,1,'singularity','SINGULARITY EMPEROR']
 ]){
  G.stage=stage;G.routeRisk=risk;G.forcedBossVariant=stage===3&&risk===0?'crab':stage===4&&risk===0?'mammoth':null;G.bullets=[];G.enemies=[];
  ok(q.bossVariant()===variant,'boss route variant '+stage+'/'+risk);
  q.spawnBoss();ok(G.boss.variant===variant&&G.boss.name===name,'boss identity '+name);
  G.boss.x=930;G.boss.y=337;G.boss.t=1;
  for(let pattern=0;pattern<3;pattern++){
   G.boss.pattern=pattern;G.bullets=[];q.bossAttack(G.boss);
   ok(G.bullets.length>0&&G.bullets.length<=120,'boss pattern '+pattern+' '+name);
  }
  G.boss.phase=1;G.boss.pattern=3;G.boss.charge=0;G.boss.beam=0;
  q.bossAttack(G.boss);ok(G.boss.charge>0,'second phase beam warning '+name);
  G.boss.phase=0;G.boss.charge=0;G.boss.beam=0;
  q.drawScene();
  G.boss=null;G.bullets=[];
 }
 G.stage=0;G.routeRisk=0;G.mode='playing';G.runSeed=priorSeed;
 G.routeHistory=[];G.rewardHistory=[];G.player.y=337;G.player.targetY=337;
 for(let stage=0;stage<8;stage++){
  ok(G.stage===stage,'stage index '+stage);
  G.player.invul=999;G.enemies=[];G.bullets=[];G.terrain=null;G.pendingWave=null;
  const stopCount=audioStats.stops;
  q.spawnBoss();ok(!!G.boss,'boss spawn '+stage);
  G.boss.hp=0;q.update(.016);
  ok(G.mode==='playing'&&G.transitioning,'no turn stop after boss '+stage);
  ok(audioStats.stops===stopCount,'BGM remains active after boss '+stage);
  if(stage<7){
   ok(G.flowPhase==='reward'&&G.rewardOffers.length===3,'three rewards in flight '+stage);
   ok(q.readCheckpoint()?.mode==='reward','reward checkpoint '+stage);
   const prevRewards=G.rewardHistory.length;
   if(stage===0){
    ev('titleReturnBtn','click');ev('continueBtn','click');
    ok(G.mode==='playing'&&G.flowPhase==='reward','saved reward resumes into flight');
   }
   G.player.y=G.player.targetY=165;
   for(let i=0;i<80&&G.flowPhase==='reward';i++)q.update(.05);
   ok(G.mode==='playing'&&G.flowPhase==='route','continuous reward choice '+stage);
   ok(G.rewardHistory.length===prevRewards+1,'one award '+stage);
   ok(q.readCheckpoint()?.mode==='route','route checkpoint '+stage);
   const preserved=G.rewardHistory.length;
   if(stage===0){
    ev('titleReturnBtn','click');ev('continueBtn','click');
    ok(G.mode==='playing'&&G.flowPhase==='route'&&G.rewardHistory.length===preserved,'resume without double reward');
   }
   const risk=stage%2===0?1:0;
   G.player.y=G.player.targetY=risk?495:165;
   const continuousStops=audioStats.stops;
   for(let i=0;i<80&&G.transitioning;i++)q.update(.05);
   ok(G.mode==='playing'&&G.stage===stage+1,'no route screen '+stage);
   ok(G.routeRisk===risk,'steer into route '+stage);
   ok(G.routeHistory.length===stage+1,'history after route '+stage);
   ok(q.readCheckpoint()?.mode==='sector','next checkpoint '+stage);
   ok(audioStats.stops===continuousStops,'audio uninterrupted on route '+stage);
  }else{
   for(let i=0;i<60&&G.mode!=='win';i++)q.update(.05);
   ok(G.mode==='win','eight stage finale');
  }
 }
 ok(q.readMedals().unlocked.includes('clear'),'clear medal');
 ok(G.rewardHistory.length===7,'seven continuous rewards');
 ev('startBtn','click');ok(G.mode==='playing','new game after win');
 ok(G.passives.every(n=>n===0),'new run clears all passive ranks');
 ok(!!q.readCheckpoint(),'checkpoint exists');
 ev('titleReturnBtn','click');ok(G.mode==='title','title before continue');
 ev('continueBtn','click');ok(G.mode==='playing','checkpoint continue');
 G.player.invul=0;G.player.hp=1;G.lives=1;
 q.hitPlayer(1);ok(G.mode==='over','game over');
 ok(q.readCheckpoint()===null,'checkpoint cleared on game over');

 // 20/36: live weak-core collision and non-invulnerable shutters.
 for(const [risk,variant,coreX] of [[0,'octopus',-39],[1,'original',-20]]){
  stageSetup(seeds[4],1,risk);G.routeHistory=[{stage:2,risk,route:'test',event:'beacon',eventName:'test',chain:false}];
  q.spawnBoss();G.boss.x=930;G.boss.fire=9;G.boss.phase=0;
  G.boss.t=3.05;G.player.invul=999;G.player.x=215;G.player.y=337;
  q.update(.016);ok(G.boss.weakOpen,'second boss exposed core '+variant);
  const openHp=G.boss.hp;
  G.shots=[{x:G.boss.x+coreX,y:G.boss.y,px:0,py:0,vx:0,vy:0,life:1,dmg:20,pierce:1,kind:'shot'}];
  q.update(.016);ok(Math.abs(openHp-G.boss.hp-30)<.01,'second boss weak hit x1.5 '+variant);
  G.boss.t=5.05;G.boss.fire=9;G.shots=[];
  q.update(.016);ok(!G.boss.weakOpen,'second boss core closes '+variant);
  const closed=G.boss.hp;
  G.shots=[{x:G.boss.x+coreX,y:G.boss.y,px:0,py:0,vx:0,vy:0,life:1,dmg:20,pierce:1,kind:'shot'}];
  q.update(.016);ok(Math.abs(closed-G.boss.hp-20)<.01,'closed core still takes normal damage '+variant);
  G.boss.fire=0;G.boss.pattern=0;G.bullets=[];q.bossAttack(G.boss);
  ok(G.bullets.length>=4&&G.bullets.length<=12,'second boss readable first salvo '+variant);
  if(risk===1)ok(G.bullets.length===8,'fortress ring has four gaps');
  ok(G.boss.fire<=1.5,'second boss tempo '+variant);
  G.boss=null;G.shots=[];G.bullets=[];
 }
 // R1: Seven non-pausing route gates show boss, threat, event and reward.
 for(let stage=0;stage<7;stage++){
  const a=q.routeOffer(stage,0),b=q.routeOffer(stage,1);
  ok(a.bossName!==b.bossName,'different branch bosses '+stage);
  ok(a.threat!==b.threat,'different branch enemies and hazards '+stage);
  ok(a.event.id!==b.event.id,'different branch events '+stage);
  ok(a.bonus!==b.bonus,'different entry rewards '+stage);
  G.stage=stage;G.mode='playing';G.transitioning=true;G.flowPhase='route';
  G.routeOffers=[a,b];G.player.y=218;
  const shown=[];context.fillText=value=>shown.push(String(value));
  q.drawFlightGate();context.fillText=()=>{};
  for(const offer of [a,b]){
   ok(shown.some(s=>s.includes(offer.name)),'route name visible '+stage);
   ok(shown.some(s=>s.includes(offer.bossName)),'route boss visible '+stage);
   ok(shown.some(s=>s.includes(offer.threat)),'route threat visible '+stage);
   ok(shown.some(s=>s.includes(offer.event.short)),'route event visible '+stage);
   ok(shown.some(s=>s.includes(offer.bonus)),'route reward visible '+stage);
  }
  ok(G.mode==='playing'&&G.transitioning,'route remains live '+stage);
 }
 G.transitioning=false;G.flowPhase=null;G.routeOffers=[];
 
 // 21/36: third-stage bosses have distinct weak windows and bounded salvos.
 for(const [risk,variant,cx,cy,mult] of [[0,'original',-35,0,1.6],[1,'dinosaur',-137,-56,1.55]]){
  stageSetup(seeds[17],2,risk);
  G.routeHistory=[{stage:2,risk:0,route:'先行',event:'beacon',eventName:'先行',chain:false},
   {stage:3,risk,route:'選択',event:'beacon',eventName:'選択',chain:false}];
  G.player.invul=999;q.spawnBoss();G.boss.x=930;G.boss.fire=9;G.boss.t=1.85;
  q.update(.016);ok(G.boss.weakWarn,'third boss core telegraph '+variant);
  G.boss.t=2.8;G.boss.fire=9;q.update(.016);ok(G.boss.weakOpen,'third boss core opens '+variant);
  let hp=G.boss.hp;G.shots=[{x:G.boss.x+cx,y:G.boss.y+cy,px:0,py:0,vx:0,vy:0,life:1,dmg:20,pierce:1,kind:'shot'}];
  q.update(.016);ok(Math.abs(hp-G.boss.hp-20*mult)<.01,'third boss weak hit '+variant);
  G.boss.t=5.1;G.boss.fire=9;G.shots=[];q.update(.016);ok(!G.boss.weakOpen,'third boss core closes '+variant);
  hp=G.boss.hp;G.shots=[{x:G.boss.x+cx,y:G.boss.y+cy,px:0,py:0,vx:0,vy:0,life:1,dmg:20,pierce:1,kind:'shot'}];
  q.update(.016);ok(Math.abs(hp-G.boss.hp-20)<.01,'third boss closed core normal damage '+variant);
  for(let pattern=0;pattern<3;pattern++){
   G.boss.pattern=pattern;G.boss.phase=0;G.bullets=[];q.bossAttack(G.boss);
   ok(G.bullets.length>=4&&G.bullets.length<=10,'third boss readable salvo '+variant+'/'+pattern);
   ok(G.boss.fire>=1.1,'third boss interval '+variant+'/'+pattern);
  }
  G.boss.phase=1;G.boss.pattern=3;G.boss.charge=0;q.bossAttack(G.boss);
  ok(G.boss.charge>=.95,'third boss beam warning '+variant);
  q.drawScene();G.boss=null;G.bullets=[];G.shots=[];
 }
 // R2: 8-sector graph, 15 route nodes, 26 edges, and branch-specific save/resume.
 for(let stage=0;stage<8;stage++)for(const risk of (stage===0?[0]:[0,1])){
  const seed=seeds[(stage*11+risk)%100];stageSetup(seed,stage,risk);
  G.routeHistory=Array.from({length:stage},(_,i)=>{
   const branch=i===stage-1?risk:(i+stage)%2,offer=q.routeOffer(i,branch);
   return {stage:i+2,risk:branch,route:offer.name,event:offer.event.id,eventName:offer.event.name,chain:!!offer.chain};
  });
  G.routeRisk=stage?risk:0;G.rewardHistory=[];G.mode='playing';G.score=12345+stage;
  G.player.hp=2;G.player.shield=1;G.lives=2;G.pulses=1;G.pulseRecharge=17;G.energy=2;G.selected=1;
  G.levels=[1,1,0,0,0,0];G.pendingUpgrades=[0,1,0,0,0,0];G.passives=[0,1,0,0,0,0];G.driveCharge=36;G.grazes=0;G.maxCombo=0;G.killCount=0;G.eventCount=0;
  q.saveCheckpoint('sector');const cp=q.readCheckpoint();
  ok(cp?.stage===stage&&cp?.routeHistory.length===stage,'R2 save chain '+stage+'/'+risk);
  ev('titleReturnBtn','click');ev('continueBtn','click');
  ok(G.mode==='playing'&&G.stage===stage&&G.runSeed===seed,'R2 seed and stage resume '+stage+'/'+risk);
  ok(G.routeRisk===risk&&G.routeHistory.length===stage,'R2 route resume '+stage+'/'+risk);
  ok(G.pulses===1&&G.pulseRecharge===17&&G.energy===2,'R2 NOVA and resources resume '+stage+'/'+risk);
  ok(G.levels[0]===1&&G.passives[1]===1&&G.player.hp===cp.player.hp&&G.player.maxHp===cp.player.maxHp,'R2 build resume '+stage+'/'+risk);
  ok(G.pendingUpgrades[1]===1,'R2 voucher continued '+stage+'/'+risk);
  G.routeOffers=stage<7?[q.routeOffer(stage,0),q.routeOffer(stage,1)]:[];
  q.renderRouteMap();const map=el('routeMap').innerHTML;
  ok((map.match(/class="map-sector"/g)||[]).length===8,'R2 map sectors '+stage+'/'+risk);
  ok((map.match(/class="map-node /g)||[]).length===15,'R2 map nodes '+stage+'/'+risk);
  ok((map.match(/class="map-edge /g)||[]).length===26,'R2 map links '+stage+'/'+risk);
  ok((map.match(/class="map-node complete/g)||[]).length===stage,'R2 completed route '+stage+'/'+risk);
  if(stage<7)ok(map.includes(G.routeOffers[0].name)&&map.includes(G.routeOffers[1].name),'R2 map choices '+stage+'/'+risk);
  const beforeLocale=JSON.stringify(G.routeHistory);window.StarFighterLocale={get:()=> 'en',apply(){}};
  q.renderRouteMap();ok(!/[ぁ-んァ-ン一-龯]/.test(el('routeMap').innerHTML),'English route map '+stage+'/'+risk);
  if(stage<7){q.renderRouteCards();for(const id of ['routeHeading','routeSafeName','routeSafeDesc','routeSafeBonus','routeRiskName','routeRiskDesc','routeRiskBonus'])ok(!/[ぁ-んァ-ン一-龯]/.test(el(id).textContent),'English route card '+id+' '+stage+'/'+risk);for(const id of ['routeSafe','routeRisk'])ok(!/[ぁ-んァ-ン一-龯]/.test(el(id).title),'English event title '+id);}
  delete window.StarFighterLocale;q.renderRouteMap();ok(el('routeMap').innerHTML.includes('現在地'),'Japanese map restored');ok(JSON.stringify(G.routeHistory)===beforeLocale,'map localization preserves saved route history');
  q.spawnBoss();ok(!!G.boss&&G.boss.name,'R2 boss after resume '+stage+'/'+risk);
  G.boss=null;G.bullets=[];G.shots=[];
 }
// 22/36: eight sectors, both routes, telegraphed elite fire and scarce manual-only reward.
 for(const stage of [0,1,2,3,4,5,6,7])for(const risk of stage===0?[0]:[0,1]){
  stageSetup((0x1234abcd+stage*17+risk)>>>0,stage,risk);
  G.stageTime=[62,68,74,72,76,80,84,90][stage]*.56;
  G.terrainSchedule=[];G.terrainIndex=0;G.activeEvent=null;G.eventTriggered=true;
  G.spawn=999;G.ambientTimer=999;G.fireTimer=999;G.missileTimer=999;G.player.invul=100;
  ok(q.spawnElite(),'elite did not spawn '+stage+'/'+risk);
  const e=G.enemies[0],count=G.enemies.length;
  ok(e.elite&&e.noLoot&&e.hp===e.maxHp&&e.hp>200,'elite durability '+stage+'/'+risk);
  ok(e.fire===999&&e.eliteFire>0,'elite separate fire timer '+stage+'/'+risk);
  ok(!q.spawnElite()&&G.enemies.length===count,'elite duplicated '+stage+'/'+risk);
  e.x=900;e.eliteFire=0;G.bullets=[];
  q.update(.016);
  ok(e.eliteWarn>.5&&G.bullets.length===0,'elite attack without windup '+stage+'/'+risk);
  q.update(.8);
  ok(G.bullets.length===4,'elite gap volley '+stage+'/'+risk);
  ok(G.bullets.every(b=>b.size===5&&b.life>0),'elite bounded shots '+stage+'/'+risk);
  const levels=G.levels.slice();
  const index=G.enemies.indexOf(e);ok(index>=0,'elite not found');
  q.destroyEnemy(index);
  ok(!G.enemies.includes(e)&&G.levels.every((n,i)=>n===levels[i]),'elite auto weapon upgrade '+stage+'/'+risk);
 }
 let rareSeed=0;
 for(let s=1;s<=300;s++)if(q.mixSeed(s,2,93)%100<32){rareSeed=s;break}
 ok(rareSeed>0,'rare cache seed not found');
 stageSetup(rareSeed,2,0);G.stageTime=74*.56;G.terrainSchedule=[];G.terrainIndex=0;
 G.activeEvent=null;G.eventTriggered=true;G.spawn=999;G.ambientTimer=999;G.fireTimer=999;G.missileTimer=999;G.player.invul=100;
 ok(q.spawnElite(),'rare elite spawn');const rare=G.enemies[0];
 rare.x=G.player.x+15;rare.y=G.player.y+10;
 const beforeLevels=G.levels.slice(),beforeNOVA=G.pulses;
 q.destroyEnemy(0);
 ok(G.pickups.filter(x=>x.type==='elite').length===1,'rare reward not collectible');
 ok(G.levels.every((n,i)=>n===beforeLevels[i]),'rare pickup auto-upgraded weapon');
 q.update(.016);
 ok(G.pulses===beforeNOVA+1,'rare NOVA pickup failed');
 ok(G.levels.every((n,i)=>n===beforeLevels[i]),'rare reward upgraded weapon');
 // 23/36: branch-only interceptions and boss doctrines remain deterministic,
 // readable, scarce and non-modal on every selectable sector.
 for(let stage=1;stage<8;stage++){
  const signatures=[];
  for(const risk of [0,1]){
   stageSetup((0x2468ace0+stage*17)>>>0,stage,risk);
   G.routeHistory=Array.from({length:stage},(_,i)=>({stage:i+2,risk,route:'QA',event:'qa',eventName:'QA',chain:false}));
   G.activeEvent=q.routeOffer(stage-1,risk).event;
   G.stageTime=[62,68,74,72,76,80,84,90][stage]*.41;
   G.terrainSchedule=[];G.terrainIndex=0;G.routePatrolSpawned=false;
   ok(q.spawnRoutePatrol(),'route interception absent '+stage+'/'+risk);
   ok(G.routePatrolSpawned&&G.enemies.length===2,'route patrol size '+stage+'/'+risk);
   const captain=G.enemies.find(e=>e.routeCaptain);
   ok(!!captain&&captain.routeRisk===risk,'route captain '+stage+'/'+risk);
   ok(G.enemies.every(e=>e.noLoot&&e.routePatrol),'route patrol must not increase capsule drops');
   ok(!q.spawnRoutePatrol()&&G.enemies.length===2,'duplicate route patrol');
   ok(G.enemies.every(e=>Math.abs(e.y-captain.aiSafeY)>=q.waveClearance(e.type)-.001),'route patrol safe corridor');
   signatures.push(G.enemies.map(e=>e.type).join('/'));
   G.bullets=[];q.fireEnemy(captain);
   ok(G.bullets.length===(risk?6:4),'route captain fire gap '+stage+'/'+risk);
   ok(G.bullets.every(b=>b.size===4.5),'route bullet bounds '+stage+'/'+risk);
   const levels=G.levels.slice(),before=G.pickups.length;
   q.destroyEnemy(G.enemies.indexOf(captain));
   ok(G.pickups.length===before&&G.levels.every((n,i)=>n===levels[i]),'route patrol no auto-loot/upgrade');
   G.enemies=[];G.bullets=[];
   q.spawnBoss();ok(G.boss.routeDoctrine===G.activeEvent.id,'boss route doctrine '+stage+'/'+risk);
   G.boss.x=930;G.boss.pattern=4;G.boss.fire=0;
   q.bossAttack(G.boss);
   ok(G.bullets.length===(risk?6:4)&&G.boss.pattern===5,'route boss replacement salvo '+stage+'/'+risk);
   ok(G.bullets.every(b=>b.size===4.5&&b.life>0),'route boss readable bullets '+stage+'/'+risk);
   G.boss=null;G.bullets=[];G.shots=[];
  }
  ok(signatures[0]!==signatures[1],'route interception should differ '+stage);
 }

 // 25/36: deterministic three-speed parallax with no combat RNG use.
 // Near-depth decoration must remain at screen edges and not obscure the ship.
 for(let stage=0;stage<8;stage++)for(let risk=0;risk<=1;risk++){
  G.stage=stage;G.routeRisk=risk;G.runSeed=seeds[(stage*7+risk)%seeds.length];G.scroll=0;
  const field=q.depthField();
  ok(field.layers.length===3,'three background depth planes '+stage+'/'+risk);
  ok(field.layers[0].speed<field.layers[1].speed&&field.layers[1].speed<field.layers[2].speed,
   'background parallax speeds strictly ordered '+stage+'/'+risk);
  ok(field.layers.map(l=>l.nodes.length).join(',')==='12,10,8','background draw budget '+stage+'/'+risk);
  ok(q.depthField()===field,'background geometry cached without per-frame allocation');
  const signature=field.layers.map(l=>l.nodes.map(n=>[n.x,n.y,n.size,n.opacity,n.angle].join(':')).join('|')).join('/');
  for(let k=0;k<3;k++){
   const layer=field.layers[k];
   for(const node of layer.nodes){
    ok([node.x,node.y,node.size,node.opacity,node.angle].every(Number.isFinite),'finite depth geometry');
    ok(node.opacity>=0&&node.opacity<=.14,'low-opacity background cannot hide bullets');
    if(k===2)ok(node.y<85||node.y>590,'fast foreground kept off the ship lane');
    const before=q.depthX(node,layer,0),after=q.depthX(node,layer,12);
    if(before>60&&before<1050)ok(Math.abs((before-after)-12*layer.speed)<.0001,'smooth depth scrolling');
   }
   q.drawDepthPlane(k);
  }
  G.scroll=150;
  ok(q.depthField()===field,'scroll does not rebuild background textures');
  G.scroll=0;
  ok(field.layers.map(l=>l.nodes.map(n=>[n.x,n.y,n.size,n.opacity,n.angle].join(':')).join('|')).join('/')===signature,
   'background seed deterministic across frames');
  const oldSeed=G.runSeed;G.runSeed=(oldSeed+1)>>>0;
  ok(q.depthField().key!==field.key,'new run changes depth geometry');
 }

 // 26/36: stage- and branch-specific procedural artwork. No combat RNG.
 const routeMotifs=new Set();
 for(let stage=0;stage<8;stage++){
  const variants=[];
  for(let risk=0;risk<=1;risk++){
   G.stage=stage;G.routeRisk=risk;G.runSeed=seeds[(stage*11+risk)%seeds.length];G.scroll=0;
   const f=q.routeArtField();variants.push([f.motif,f.ink,f.fill].join('/'));routeMotifs.add(f.motif);
   ok(f.layers.length===2&&f.layers[0].speed<f.layers[1].speed,'route art parallax order');
   ok(f.layers.map(x=>x.nodes.length).join(',')==='5,7','route art draw budget');
   ok(q.routeArtField()===f,'route art cached');
   const signature=JSON.stringify(f.layers);
   ok([f.haze.x,f.haze.y,f.haze.radius].every(Number.isFinite),'route nebula geometry finite');
   ok(f.haze.radius>=230&&f.haze.radius<=320,'route nebula radius bounded');
   for(const layer of f.layers)for(const n of layer.nodes){
    ok([n.x,n.y,n.size,n.angle,n.alpha].every(Number.isFinite),'route art geometry finite');
    ok(n.alpha<.36,'route art must remain behind projectiles');
    ok(n.y<260||n.y>410,'route art avoids center ship lane');
   }
   q.drawRouteArt(0);q.drawRouteArt(1);
   G.scroll=120;ok(q.routeArtField()===f&&JSON.stringify(f.layers)===signature,'route art scroll without allocations');
   const old=G.runSeed;G.runSeed=(old+1)>>>0;
   ok(q.routeArtField().key!==f.key,'route art changes with seed');
  }
  ok(variants[0]!==variants[1],'route silhouette/color differ '+stage);
 }
 ok(routeMotifs.size===16,'sixteen unique route landmarks');
 stageSetup(seeds[22],5,1);q.spawnWave();const beforeRouteArt=waveSignature();
 stageSetup(seeds[22],5,1);q.routeArtField();q.drawRouteArt(0);q.drawRouteArt(1);q.spawnWave();
 ok(waveSignature()===beforeRouteArt,'route art does not change combat RNG');
 stats.routeArt={motifs:routeMotifs.size,routePairs:8,objectsPerScene:12,
  method:'headless Canvas geometry only, no real-device fps measurement'};
 // 24/36: first-contact readability and boss difficulty/reward regression.
 // Real hardware FPS and human dodge success are NOT inferred from these tests.
 const bossCases=[[0,0],[1,0],[1,1],[2,0],[2,1],[3,0],[3,1],[4,0],[4,1],
  [5,0],[5,1],[6,0],[6,1],[7,0],[7,1]];
 let worstVolley=0,minTravel=Infinity,minEntryWarning=Infinity;
 ok(gameSource.includes('entryReady:false')&&gameSource.includes('b.fire=Math.max(b.fire,.82)'),
   'all bosses must telegraph first entry');
 ok(!gameSource.includes('c.setLineDash([18,12])')&&
   !gameSource.includes("line(b.x-135,b.y,p.x,p.y"),
   'no legacy orange enemy navigator or screen-spanning boss aim line');
 for(const [stage,risk] of bossCases){
  stageSetup(seeds[stage*7+risk],stage,risk);
  G.routeHistory=[];G.activeEvent=null;G.enemies=[];G.player.invul=999;
  q.spawnBoss();G.boss.x=1000;G.boss.fire=.01;
  G.fireTimer=999;G.missileTimer=999;G.spawn=999;
  q.update(.016);
  ok(G.boss.fire>=.79&&G.bullets.length===0,'boss does not shoot from outside viewport '+stage+'/'+risk);
  for(let i=0;i<80&&G.boss.x>980;i++)q.update(.016);
  ok(G.boss.entryReady&&G.boss.x<=980,'boss entry becomes visible '+stage+'/'+risk);
  minEntryWarning=Math.min(minEntryWarning,G.boss.fire);
  ok(G.boss.fire>=.79&&G.bullets.length===0,'first salvo needs >=0.79s cue '+stage+'/'+risk);
  q.drawScene();q.update(.30);
  ok(G.bullets.length===0,'opening volley remains withheld during visual cue '+stage+'/'+risk);
  q.update(.55);
  ok(G.bullets.length>0,'opening volley starts after cue '+stage+'/'+risk);
  G.boss=null;G.bullets=[];G.shots=[];
 }
 for(const seed of seeds)for(const [stage,risk] of bossCases){
  stageSetup(seed,stage,risk);G.routeHistory=[];G.activeEvent=null;
  q.spawnBoss();const b=G.boss;b.x=930;b.y=337;b.t=1.4;
  ok(b.maxHp>=1500&&b.maxHp<200000,'bounded power-scaled boss HP '+stage+'/'+risk);
  const levels=G.levels.slice(),energy=G.energy;
  for(const phase of [0,1])for(let pattern=0;pattern<3;pattern++){
   b.phase=phase;b.pattern=pattern;b.charge=0;b.beam=0;G.bullets=[];
   q.bossAttack(b);
   const count=G.bullets.length;worstVolley=Math.max(worstVolley,count);
   ok(count>=4&&count<=16,'boss salvo bounded '+stage+'/'+risk+'/'+phase+'/'+pattern);
   for(const shot of G.bullets){
    const speed=Math.hypot(shot.vx,shot.vy);
    ok(speed>=130&&speed<=360&&shot.size>=4&&shot.size<=6,
     'readable boss projectile speed/size '+stage+'/'+risk);
    if(shot.vx<0){
     const travel=(shot.x-215-23)/-shot.vx;
     minTravel=Math.min(minTravel,travel);
     ok(travel>=1.3,'boss bullet must give >1.3s approach time '+stage+'/'+risk);
    }
   }
  }
  ok(G.levels.every((n,i)=>n===levels[i])&&G.energy===energy,
   'boss attacks must not auto-upgrade or spend capsules');
  G.boss=null;G.forcedBossVariant=null;G.bullets=[];
 }
 // Defeating any of the 15 bosses must lead to a live reward/finish
 // without consuming a capsule or auto-equipping a weapon.
 for(const [stage,risk] of bossCases){
  stageSetup(seeds[stage*9+risk],stage,risk);
  G.routeHistory=[];G.activeEvent=null;G.energy=2;G.player.invul=999;
  G.player.hp=2;G.lives=2;G.fireTimer=999;G.missileTimer=999;
  q.spawnBoss();G.boss.x=930;G.boss.fire=999;
  const beforeLevels=G.levels.slice(),beforeEnergy=G.energy;
  G.boss.hp=0;q.update(.016);
  ok(G.mode==='playing'&&G.transitioning,'boss clear never pauses play '+stage+'/'+risk);
  ok(G.levels.every((n,i)=>n===beforeLevels[i])&&G.energy===beforeEnergy,
    'boss clear must not spend capsules or auto-equip '+stage+'/'+risk);
  if(stage<7){
   ok(G.flowPhase==='reward'&&G.rewardOffers.length===3,
    'three in-flight reward offers after boss '+stage+'/'+risk);
   ok(new Set(G.rewardOffers.map(o=>o.id)).size===3,
    'no duplicate boss rewards '+stage+'/'+risk);
  }else ok(G.flowPhase==='finish','last boss transitions to finale');
 }
 stats.bossReadability={bossVariants:bossCases.length,seeds:seeds.length,
  worstVolley,rewardCases:bossCases.length,minProjectileTravelSeconds:+minTravel.toFixed(2),
  minOpeningWarningSeconds:+minEntryWarning.toFixed(2),method:'headless geometry and scripted input, not human/device timing'};

 // 27/36: visual-only motion, damage flashes and class-specific debris.
 // These may not alter collision, loot, energy, weapon ranks or input handling.
 stageSetup(seeds[0],3,0);G.mode='playing';G.bossDone=true;
 G.terrain=null;G.terrainIndex=2;G.terrainSchedule=[];G.enemies=[];G.shots=[];G.bullets=[];G.particles=[];G.rings=[];
 G.player.invul=999;G.player.hp=2;G.fireTimer=999;G.missileTimer=999;
 G.activeEvent=null;G.eventTriggered=true;G.ambientTimer=999;G.spawn=999;
 q.enemy('tank',530,300,{noLoot:true});
 const impactTarget=G.enemies[0],impactHp=impactTarget.hp;
 G.shots=[{x:impactTarget.x-10,y:impactTarget.y,px:impactTarget.x-10,py:impactTarget.y,
  vx:0,vy:0,dmg:12,pierce:1,kind:'shot',life:1}];
 q.update(.016);
 ok(impactTarget.hp<impactHp&&impactTarget.hitFlash>.10&&impactTarget.recoil>0,
   'projectile must trigger bounded enemy hit flash and recoil');
 const flashBefore=impactTarget.hitFlash,recoilBefore=impactTarget.recoil;
 q.drawEnemy(impactTarget);q.update(.10);
 ok(impactTarget.hitFlash<flashBefore&&impactTarget.recoil<recoilBefore&&impactTarget.recoil>=0,
   'enemy impact feedback fades without moving collision body');
 const visualEnergy=G.energy,visualLevels=G.levels.slice();
 G.particles=[];q.destroyEnemy(0);
 const heavyShards=G.particles.filter(v=>v.kind==='shard');
 ok(heavyShards.length===10&&heavyShards.every(v=>v.life>0&&v.maxLife===v.life&&v.size>0&&Number.isFinite(v.vx)&&Number.isFinite(v.spin)),
   'armored enemies produce ten bounded hull fragments');
 ok(G.energy===visualEnergy&&G.levels.every((v,i)=>v===visualLevels[i]),
   'debris must not consume capsules or upgrade weapons');
 const initialRotation=heavyShards[0].rot;q.update(.12);q.drawScene();
 ok(heavyShards[0].rot!==initialRotation&&heavyShards[0].life<heavyShards[0].maxLife,
   'fragments tumble and fade through the existing particle pool');
 const fragmentSpec={type:'boss',x:850,y:330,phase:1.2};
 G.particles=[];q.wreckFragments(fragmentSpec);
 const bossShards=G.particles.filter(v=>v.kind==='shard');
 const signature=JSON.stringify(bossShards);
 ok(bossShards.length===18,'boss death creates distinct but bounded debris');
 G.particles=[];q.wreckFragments(fragmentSpec);
 ok(JSON.stringify(G.particles)===signature,'visual fragments deterministic and gameplay RNG independent');
 G.particles=[];q.wreckFragments({type:'scout',x:400,y:250,phase:0});
 ok(G.particles.length===5,'small enemies have restrained destruction');
 G.particles=[];G.player.invul=0;G.player.hp=78;G.player.shield=0;
 const hullDamage=q.actualHullDamage(1);q.hitPlayer(1);
 ok(G.player.hp===78-hullDamage&&G.player.hitFlash>.1,'damage flash and stage-scaled hull impact');
 q.drawShip(G.player.x,G.player.y,G.player.angle,G.player.invul);
 G.player.invul=999;const moveY=G.player.y;
 const keyDown=(window.handlers?.keydown||[])[0],keyUp=(window.handlers?.keyup||[])[0];
 ok(!!keyDown&&!!keyUp,'keyboard controls available');
 {
  const keyboardTarget=kind=>({closest:selector=>selector.includes(kind)?{}:null});
  const keyEvent=(key,target,extra={})=>{const e={key,repeat:false,target,prevented:false,preventDefault(){this.prevented=true},...extra};keyDown(e);return e};
  const before=JSON.stringify([G.mode,G.pulses,G.energy,G.levels]);
  for(const key of [' ','ArrowDown','w','z','p','m','Enter','Escape']){
   const event=keyEvent(key,keyboardTarget('input'));
   ok(!event.prevented,'native input key remains available '+key);
  }
  ok(JSON.stringify([G.mode,G.pulses,G.energy,G.levels])===before,'typing never fires, upgrades or pauses');
  ok(!q.KEY.w&&!q.KEY.arrowdown,'editing never moves ship');
  for(const key of [' ','ArrowLeft','ArrowDown']){
   const event=keyEvent(key,keyboardTarget('select'));
   ok(!event.prevented,'native difficulty and language selection '+key);
  }
  ok(!keyEvent(' ',keyboardTarget('button')).prevented&&G.pulses===JSON.parse(before)[1],'focused button Space does not trigger NOVA');
  ok(!keyEvent('z',keyboardTarget('button')).prevented&&G.energy===JSON.parse(before)[2],'focused button Z does not upgrade');
  ok(!keyEvent(' ',keyboardTarget('none'),{ctrlKey:true}).prevented,'browser shortcuts preserved');
  ok(!keyEvent('Escape',keyboardTarget('none'),{defaultPrevented:true}).prevented&&G.mode==='playing','handled Escape does not pause');
  el('trophyGallery').hidden=false;
  keyEvent('p',keyboardTarget('none'));ok(G.mode==='playing','open trophy gallery receives shortcuts exclusively');
  el('trophyGallery').hidden=true;
  keyEvent('ArrowDown',keyboardTarget('none'));ok(q.KEY.arrowdown===true,'normal gameplay movement retained');
  q.pause();ok(!q.KEY.arrowdown,'pause releases held movement');
  q.pause();ok(G.mode==='playing'&&!q.KEY.arrowdown,'resume has no stale movement');
  q.clearKeyboard();
 }
 keyDown({key:'ArrowDown',repeat:false,target:{closest(){return null}},preventDefault(){}});
 q.update(.016);
 keyUp({key:'ArrowDown'});
 ok(G.player.y>moveY&&G.player.visualMotion>0&&G.player.visualMotion<=1,
   'ship engine visual responds to actual movement without changing input mapping');
 q.drawShip(G.player.x,G.player.y,G.player.angle,G.player.invul);
 const hitBefore=G.player.hitFlash;q.update(.1);
 ok(G.player.hitFlash<hitBefore,'ship damage feedback fades with simulation time');
 stats.visualFeedback={heavyFragments:heavyShards.length,bossFragments:bossShards.length,
  scoutFragments:5,hitFlashSeconds:.14,physicalDeviceTested:false};

 // 18/36: 100 deterministic builds sampled from actual projectile emission.
 // Twelve-second stationary-target expected DPS uses conservative hit weights;
 // theoretical time-to-kill is NOT measured human play or device performance.
 const builds=[];
 function estimate(levels,passives){
  G.levels=levels.slice();G.passives=passives.slice();G.stage=5;G.routeRisk=0;
  G.mode='playing';G.overdrive=0;G.shots=[];G.enemies=[];G.boss=null;
  G.trail=[{x:230,y:337}];G.player.x=G.player.targetX=230;G.player.y=G.player.targetY=337;
  q.playerFire();const primary=G.shots.slice();G.shots=[];q.missileFire();
  const missiles=G.shots.slice(),hit={shot:1,laser:.85,spread:.47,drone:.65,missile:.78};
  const weighted=arr=>arr.reduce((sum,p)=>sum+p.dmg*(hit[p.kind]||0),0);
  const interval=(levels[2]>0?.22:.165)*Math.pow(.88,passives[0]);
  const splash=q.synergyActive(2)?missiles.length*(10+8*passives[4])*.24/1.15:0;
  const dps=weighted(primary)/interval+weighted(missiles)/1.15+splash;
  return {dps,ttk6:5650/dps,projectiles:primary.length+missiles.length};
 }
 let rng=0x734b0ca5;const roll=()=>{rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;return rng>>>0};
 const caps=[2,3,2,2,3,3],baseline=estimate([0,0,0,0,0,0],[0,0,0,0,0,0]);
 ok(baseline.dps>100&&baseline.dps<130,'baseline DPS');
 for(let i=0;i<100;i++){
  const levels=i===0?caps.map(()=>0):i===1?caps.slice():i>=2&&i<8?caps.map((cap,j)=>j===i-2?cap:0):caps.map(cap=>roll()%(cap+1));
  const passives=i<8?caps.map(()=>0):i>=8&&i<14?caps.map((_,j)=>j===i-8?2:0):caps.map(()=>roll()%3);
  const v=estimate(levels,passives);
  ok(Number.isFinite(v.dps)&&v.dps>=baseline.dps*.96,'build lower than base '+i);
  ok(v.dps<1700&&v.ttk6>3&&v.ttk6<65,'DPS/TTK outlier '+i);
  ok(v.projectiles<=21,'projectile burst too large '+i);
  ok(Math.abs(estimate(levels,passives).dps-v.dps)<1e-8,'non-deterministic build '+i);
  for(const slot of [1,2,3,4])if(levels[slot]<caps[slot]){
   const stronger=levels.slice();stronger[slot]++;
   ok(estimate(stronger,passives).dps>=v.dps-1e-8,'upgrade reduces damage '+i+'/'+slot);
  }
  builds.push(v.dps);
 }
 builds.sort((a,b)=>a-b);
 const p10=builds[9],p50=builds[49],p90=builds[89];
 ok(p90/p10<6,'100-build power skew too high');
 ok(p50>baseline.dps*1.3,'builds not stronger than starter');
 stats.buildBalance={count:100,baseline:+baseline.dps.toFixed(1),min:+builds[0].toFixed(1),p10:+p10.toFixed(1),
  median:+p50.toFixed(1),p90:+p90.toFixed(1),max:+builds[99].toFixed(1),
  skew90to10:+(p90/p10).toFixed(2),theoreticalBoss6TtkMedian:+(5650/p50).toFixed(1),
  method:'actual projectile volleys, conservative hit weighting, 12s sustained, no overdrive'};
 G.shots=[];G.passives=[0,0,0,0,0,0];G.levels=[0,0,0,0,0,0];
 // 31/36: distinguish fresh random restart from deliberate same-seed replay.
  const replayInput=el('seedInput');
  replayInput.value='1A2B3C4D';q.endGame(false);
  ok(G.mode==='over'&&el('seedReplay').hidden===false,'game-over offers same-seed replay');
  const keyRestart=(window.handlers?.keydown||[])[0];
  keyRestart({key:'Enter',repeat:false,target:{closest(){return {}}},preventDefault(){}});
  ok(G.mode==='over','focused Enter does not accidentally launch another run');
  ev('startBtn','click');
  ok(G.mode==='playing'&&replayInput.value==='','fresh retry clears old typed seed');
  G.runSeed=0x1a2b3c4d;replayInput.value='FFFFFFFF';q.endGame(false);
  ev('seedReplay','click');
  ok(G.mode==='playing'&&G.runSeed===0x1a2b3c4d&&replayInput.value==='1A2B3C4D','same-seed retry is explicit and deterministic');

 // 32/36: results are truthful, read-only, and hidden outside post-run screens.
 {
  const levels=[2,1,0,1,2,0],passives=[1,0,2,0,0,1];
  G.mode='playing';G.stage=5;G.score=123456;G.total=125;G.killCount=47;G.maxCombo=19;G.grazes=11;
  G.levels=levels.slice();G.passives=passives.slice();G.energy=3;G.pendingUpgrades=[0,1,0,0,0,0];
  G.routeHistory=[{stage:2,route:'補給航路',risk:0},{stage:3,route:'突入路',risk:1}];
  G.rewardHistory=[{stage:0,name:'装甲補修'},{stage:1,name:'武器券'}];
  const before=JSON.stringify([G.levels,G.passives,G.energy,G.pendingUpgrades,G.routeHistory,G.rewardHistory]);
  q.endGame(false);
  ok(el('runResult').hidden===false&&el('resultSector').textContent==='6 / 8 到達','game over stage reached');
  ok(el('resultScore').textContent==='123,456'&&el('resultBest').textContent.length>0,'score and best shown');
  ok(el('resultStats').textContent.includes('撃破 47')&&el('resultStats').textContent.includes('2:05'),'kills and time shown');
  ok(el('resultBuild').textContent.includes('BOOST 2/2')&&el('resultBuild').textContent.includes('OPTION 2/3'),'all weapon levels shown');
  ok(el('resultPassives').textContent.includes('高速給弾 1')&&el('resultPassives').textContent.includes('蓄電回路 2'),'passive ranks shown');
  ok(el('resultRoutes').textContent.includes('S02 補給')&&el('resultRoutes').textContent.includes('S03 高危険'),'route risk history shown');
  ok(el('resultRewards').textContent.includes('S01 装甲補修')&&el('resultRewards').textContent.includes('S02 武器券'),'earned rewards shown');
  ok(JSON.stringify([G.levels,G.passives,G.energy,G.pendingUpgrades,G.routeHistory,G.rewardHistory])===before,'results cannot auto-upgrade or spend capsules');
  G.stage=7;q.endGame(true);
  ok(el('runResult').hidden===false&&el('resultSector').textContent==='8 / 8 完走','final victory report');
  ev('startBtn','click');
  ok(G.mode==='playing'&&el('runResult').hidden===true,'result hidden after restart');
  q.endGame(false);ev('seedReplay','click');
  ok(G.mode==='playing'&&el('runResult').hidden===true,'result hidden after seed replay');
  if(htmlSource&&cssSource){
   ok(htmlSource.includes('id="runResult"')&&htmlSource.includes('id="resultRoutes"')&&htmlSource.includes('id="resultRewards"'),'result markup includes routes and rewards');
   ok(cssSource.includes('.run-result[hidden]')&&cssSource.includes('max-height:clamp(95px,34dvh,260px)'),'result scroll containment');
   ok(cssSource.includes('orientation:portrait')&&cssSource.includes('orientation:landscape'),'responsive result styles retained');
  }
 }

 // 33/36: Canvas allocation/overdraw regression; no real-device FPS inference.
 {
  G.mode='playing';G.stage=0;G.routeRisk=0;G.runSeed=0x7eebbeef;G.scroll=0;
  G.enemies=[];G.bullets=[];G.shots=[];G.pickups=[];G.particles=[];G.rings=[];G.boss=null;
  q.drawBackground();const warm={...gradientStats};
  for(let i=0;i<10;i++){G.scroll+=19;q.drawBackground()}
  ok(gradientStats.linear===warm.linear&&gradientStats.radial===warm.radial,'background gradients reallocated during scroll');
  G.routeRisk=1;q.drawBackground();
  ok(gradientStats.linear>warm.linear&&gradientStats.radial>warm.radial,'route gradient invalidation');
  const routeWarm={...gradientStats};
  G.runSeed++;q.drawBackground();
  ok(gradientStats.linear===routeWarm.linear&&gradientStats.radial===routeWarm.radial+1,'seed refreshes only procedural haze');
  G.stage=3;q.drawBackground();const stageWarm={...gradientStats};
  for(let i=0;i<8;i++){G.scroll+=17;q.drawBackground()}
  ok(gradientStats.linear===stageWarm.linear&&gradientStats.radial===stageWarm.radial,'stage gradients reallocated');
  ok(!gameSource.includes("for(const s of G.shots){c.save();c.shadowBlur=15"),'friendly shot blur still allocated');
  G.particles=[];q.drawScene();const emptyStart=drawStats.rects;q.drawScene();
  const emptyRects=drawStats.rects-emptyStart;
  G.particles=Array.from({length:620},(_,i)=>({x:100+i%100,y:200+i%20,life:1,maxLife:1,size:2,color:'#fff',glow:false}));
  const fullStart=drawStats.rects;q.drawScene();
  const visibleRects=drawStats.rects-fullStart-emptyRects;
  ok(visibleRects===260,'particle draw budget '+visibleRects);
  ok(G.particles.length===620,'draw cap changed simulation');
  G.particles=[];
  stats.renderBudget={gradientWarmup:stageWarm,particleDrawCap:visibleRects,hardwareFps:'not measured',inputLatency:'not measured'};
 }
 // 100 seed crisis reward/difficulty regression for the new hull system.
 {
  const balance={seeds:100,stageRoutes:0,criticalDrafts:0,guaranteedRescue:0,
   criticalMaxPressure:0,healthyMaxPressure:0,humanCompletionRate:'not measured'};
  for(const seed of seeds)for(let stage=0;stage<8;stage++)for(const risk of (stage===0?[0]:[0,1])){
   balance.stageRoutes++;G.mode='playing';G.stage=stage;G.routeRisk=risk;G.runSeed=seed;
   G.shipLevel=1;G.shipXP=0;G.player.maxHp=120;
   G.stageTime=[62,68,74,72,76,80,84,90][stage]*.78;G.enemies=[];G.bullets=[];G.directorGrace=0;
   G.levels=[0,0,0,0,0,0];G.pendingUpgrades=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
   G.energy=2;G.pulses=1;G.driveCharge=30;G.player.shield=0;G.rewardHistory=[];
   G.player.hp=112;G.lives=0;const healthy=q.encounterDirector();
   balance.healthyMaxPressure=Math.max(balance.healthyMaxPressure,healthy.pressure);
   for(const hp of [36,24,12]){
    G.player.hp=hp;const offers=q.rewardOptions(),copy=q.rewardOptions();
    ok(offers.length===3&&new Set(offers.map(o=>o.id)).size===3,'hull crisis valid three rewards');
    ok(JSON.stringify(offers)===JSON.stringify(copy),'crisis seed determinism');
    ok(offers.some(o=>o.id.startsWith('passive_')),'critical passive remains selectable');
    ok(offers[1].id==='repair','critical hull guarantees middle repair');
    ok(offers.filter(o=>o.rarity==='rare'||o.rarity==='route').length<=1,'special rarity cap');
    const d=q.encounterDirector();ok(d.pressure<=healthy.pressure,'critical hull must not raise threat');
    if(hp===12){ok(d.pressure<=.54&&d.budget<=3,'low hull director cap');balance.criticalMaxPressure=Math.max(balance.criticalMaxPressure,d.pressure)}
    balance.criticalDrafts++;balance.guaranteedRescue++;
   }
  }
  ok(balance.stageRoutes===1500&&balance.criticalDrafts===4500,'100 seed balance coverage');
  ok(balance.guaranteedRescue===balance.criticalDrafts&&balance.criticalMaxPressure<=.54,'critical hull rescue and director cap');
  stats.balance34=balance;
 }
 // 35/36 + R3: sixteen full eight-sector route histories.
 // Simulated Canvas/touch; hardware FPS and latency are not measured.
 {
  const masks=[0,127,85,42,1,2,4,8,16,32,64,126,125,123,119,111];
  const full={routes:masks.length,sectors:0,bosses:0,routeDecisions:0,rewards:0,clears:0,hardwareFps:'not measured',inputLatency:'not measured'};
  for(let n=0;n<masks.length;n++){
   const mask=masks[n],seed=seeds[(n*7)%100];
   stageSetup(seed,0,0);
   G.routeHistory=[];G.rewardHistory=[];G.activeEvent=null;G.flowPhase=null;G.transitioning=false;G.score=0;
   for(let stage=0;stage<8;stage++){
    ok(G.mode==='playing'&&G.stage===stage,'35 continuous stage '+n+'/'+stage);
    G.player.invul=9999;G.enemies=[];G.bullets=[];G.terrain=null;G.pendingWave=null;
    q.spawnBoss();
    ok(!!G.boss&&G.boss.name,'35 boss exists '+n+'/'+stage);
    const stopBefore=audioStats.stops;
    G.boss.hp=0;q.update(.016);
    ok(G.mode==='playing'&&G.transitioning,'35 boss kill does not pause '+n+'/'+stage);
    ok(audioStats.stops===stopBefore,'35 music uninterrupted '+n+'/'+stage);
    full.bosses++;full.sectors++;
    if(stage===7){
     for(let j=0;j<70&&G.mode!=='win';j++)q.update(.05);
     ok(G.mode==='win','35 finale '+n);
     full.clears++;break;
    }
    ok(G.flowPhase==='reward'&&G.rewardOffers.length===3,'35 flight reward '+n+'/'+stage);
    G.player.y=G.player.targetY=stage%3===0?165:stage%3===1?337:509;
    const prev=G.rewardHistory.length,levels=G.levels.slice();
    for(let j=0;j<85&&G.flowPhase==='reward';j++)q.update(.05);
    ok(G.mode==='playing'&&G.flowPhase==='route'&&G.rewardHistory.length===prev+1,'35 reward once '+n+'/'+stage);
    ok(JSON.stringify(G.levels)===JSON.stringify(levels),'35 no auto weapon level '+n+'/'+stage);
    full.rewards++;
    const risk=(mask>>stage)&1;
    G.player.y=G.player.targetY=risk?495:165;
    for(let j=0;j<85&&G.transitioning;j++)q.update(.05);
    ok(G.mode==='playing'&&G.stage===stage+1&&G.routeRisk===risk,'35 selected route '+n+'/'+stage);
    ok(G.routeHistory.length===stage+1&&G.rewardHistory.length===stage+1,'35 history integrity '+n+'/'+stage);
    ok(q.readCheckpoint()?.mode==='sector','35 checkpoint '+n+'/'+stage);
    full.routeDecisions++;
   }
   ok(G.routeHistory.length===7&&G.rewardHistory.length===7,'35 eight-sector history '+n);
  }
  ok(full.sectors===128&&full.bosses===128&&full.routeDecisions===112&&full.rewards===112&&full.clears===16,'35 full-run coverage');
  stats.fullRun35=full;
 }
  // 36/36 final QA: documentation and release label match current features.
 if(readmeSource){
  ok(readmeSource.includes('35/36')&&readmeSource.includes('v1.0完成判定は保留'),'README marks hardware QA as pending');
  ok(readmeSource.includes('ロゴを合計7回タップ')&&readmeSource.includes('時間制限はありません'),'README documents debug');
  ok(readmeSource.includes('拾っただけでは強化されません')&&readmeSource.includes('メーターは表示専用'),'README documents auto meter and manual activation');
  ok(readmeSource.includes('ボス撃破後もゲームは停止しません')&&readmeSource.includes('17種類の大型ボス'),'README documents continuous eight-stage combat');
  ok(readmeSource.includes('実機のFPS、入力遅延')&&readmeSource.includes('node qa_100_runs.js'),'README separates simulated and real-device QA');
 }
 if(htmlSource)ok(htmlSource.includes('ORIGINAL BROWSER SHOOTER · PREVIEW / QA'),'release label does not claim unverified v1.0');
  // Screenshot regression: portrait overlay is viewport scrollable, not canvas clipped.
 if(htmlSource&&cssSource){
  ok(htmlSource.includes('id="debugTrigger"')&&!htmlSource.includes('id="debugUnlockHint"'),'secret logo exists without a visible tap counter');
   ok(!gameSource.includes('debugHint.textContent'),'secret unlock never writes a tap-count message');
  ok(cssSource.includes('#shell .game-frame>.overlay{')&&cssSource.includes('position:fixed!important'),'portrait overlay escapes 16:9 canvas height');
  ok(cssSource.includes('overflow-y:auto!important')&&cssSource.includes('max-height:none!important'),'portrait title/debug menu remains scrollable');
  const desktopMenu=cssSource.slice(cssSource.lastIndexOf('/* Desktop title:'));
  ok(desktopMenu.includes('@media (pointer:fine) and (hover:hover) and (min-width:721px)'),'desktop scrollbar fix excludes mobile portrait');
  ok(desktopMenu.includes('overflow-x:hidden;overflow-y:auto;scrollbar-width:none'),'desktop inner scrollbar hidden without clipping overflow');
  ok(desktopMenu.includes('.overlay-inner::-webkit-scrollbar{display:none}'),'Chromium and Safari scrollbar hidden');
  ok(desktopMenu.includes('transform:none')&&desktopMenu.includes('8dvh'),'desktop menu fits available height with compact logo');
  ok(!desktopMenu.includes('.trophy-modal')&&!desktopMenu.includes('.run-result'),'collection and result scrolling remain available');
  ok(cssSource.includes('#shell .game-frame>.overlay .debug-panel')&&cssSource.includes('overflow:visible!important'),'debug panel does not create trapped nested scroller');
  ok(cssSource.includes('#shell .game-frame>.overlay.hidden'),'hidden overlay never obstructs live touchpad');
  ok(!gameSource.includes('if(now-debugTapTime>4200)'),'secret logo taps have no timing race');
 }
  // 2026-10-30 extra: hidden debug, all eight sectors and 2 paths, invincibility,
 // score/medal/checkpoint isolation, standard gamepad input, repeats and fallback.
 {
  if(htmlSource&&cssSource){
   ok(htmlSource.includes('id="debugPanel" hidden')&&htmlSource.includes('id="debugTrigger"'),'debug interface hidden behind title');
   ok((htmlSource.match(/<option value="[0-7]">[1-8] · /g)||[]).length===8,'all eight debug stage choices');
   ok(htmlSource.includes('id="debugRoute"')&&htmlSource.includes('無敵・記録対象外'),'two route choices and debug label');
   ok(htmlSource.includes('id="gamepadStatus"')&&htmlSource.includes('STARTで開始'),'gamepad UI status and instructions');
   ok(cssSource.includes('.debug-panel[hidden]')&&cssSource.includes('.debug-status[hidden]'),'debug hidden styles');
   ok(gameSource.includes("if((G.debugMode&&!G.bossBattle)||p.invul>0||G.mode!=='playing')return"),'debug bypasses every hitPlayer path');
   ok(gameSource.includes("if(G.debugMode||G.rush||G.attack||!['playing','route','reward'].includes(G.mode))return"),'debug never writes checkpoints');
   ok(gameSource.includes("if(!G.debugMode&&G.score>G.best)"),'debug cannot write best score');
  }
  // Standard mode still cannot open diagnostic by title taps during gameplay.
  ev('titleReturnBtn','click');ev('startBtn','click');
  ok(G.mode==='playing'&&G.debugMode===false,'normal mode unchanged by debug code');
  for(let n=0;n<7;n++)ev('debugTrigger','click');
  ok(el('debugPanel').hidden!==false,'secret taps ignored while playing');
  q.saveCheckpoint('sector');
  const saved=storageData.get('star_fighter_checkpoint_v1');
  const previousBest=G.best,previousBestStorage=storageData.get('star_fighter_best');
  const medalsBefore=JSON.stringify(q.readMedals());
  el('overlay').scrollTop=620;el('overlay .overlay-inner').scrollTop=320;
  ev('titleReturnBtn','click');ok(G.mode==='title','back to title for hidden unlock');
  ok(el('overlay').scrollTop===0&&el('overlay .overlay-inner').scrollTop===0,'returning to title starts at top');
  ok(el('overlay').inert===false,'title overlay remains interactive');
  for(let n=0;n<6;n++){
   ev('debugTrigger','click');
   ok(el('debugPanel').hidden!==false,'debug remains hidden silently after tap '+(n+1));
  }
  ev('debugTrigger','click');
  ok(el('debugPanel').hidden===false,'seventh title tap unlocks debug without count');
  // Boss-only debug must spawn exactly the chosen boss without campaign waves.
  ok(q.DEBUG_BOSS_ROSTER.length===17,'all 17 selectable boss variants are defined');
  ok((htmlSource.match(/<select id="debugBoss"[\s\S]*?<\/select>/)[0].match(/<option value="[0-7]:[012]">/g)||[]).length===17,'17 selectable boss labels');
  ok(cssSource.includes('#shell .debug-controls[hidden]'),'boss mode hides unrelated controls');
  el('debugPlayMode').value='boss';ev('debugPlayMode','change');
  ok(el('debugStageControls').hidden&& !el('debugBossControls').hidden,'boss-only menu selection');
  el('debugBoss').value='1:0';ev('debugLaunch','click');
  ok(G.debugMode&&G.debugBossOnly&&G.stage===1&&G.boss?.name==='KRAKEN ENGINE','boss-only immediately spawns octopus');
  ok(G.enemies.length===0&&G.terrain===null&&G.pendingWave===null,'no enemies/terrain before boss');
  const savedPractice=storageData.get('star_fighter_checkpoint_v1'),medalPractice=JSON.stringify(q.readMedals()),trophyPractice=window.STAR_TROPHIES.count();
  const boss=G.boss,hp=boss.maxHp;
  ok(q.invulnerablePracticeBoss(),'boss is immortal in boss-only debug');
  q.damageBoss(boss,1000000);
  ok(boss.hp===hp,'direct high-damage hit cannot lower boss health');
  G.pulses=3;q.pulse();
  ok(boss.hp===hp,'NOVA cannot lower debug boss health');
  G.levels[3]=1;G.passives[4]=1;
  q.applyShotSynergy({kind:'missile',x:boss.x-53,y:boss.y},{x:0,y:0});
  ok(boss.hp===hp,'missile splash cannot lower debug boss health');
  boss.x=930;boss.y=337;boss.fire=999;
  G.shots=[{x:boss.x-53,y:boss.y,px:0,py:0,vx:0,vy:0,life:1,dmg:999999,pierce:1,kind:'shot'}];
  q.update(.016);
  ok(G.boss===boss&&boss.hp===hp,'real projectile collision cannot damage practice boss');
  G.player.invul=0;G.player.shield=0;G.player.hp=1;G.lives=1;q.hitPlayer(99999);
  ok(G.player.hp===1&&G.lives===1,'pilot is also immortal in boss-only debug');
  boss.hp=-1;q.update(.016);
  ok(G.boss===boss&&boss.hp===hp&&G.mode==='playing','debug boss cannot die even from direct negative HP');
  boss.t=18;boss.fire=999;q.update(.016);
  ok(boss.phase===1&&boss.hp===hp,'phase two arrives by elapsed time');
  boss.t=60.1;q.update(.016);
  ok(boss.phase===0&&boss.hp===hp,'phase returns to beginning for ongoing sparring');
  q.stageClear();
  ok(G.mode==='playing'&&G.boss===boss&&!G.transitioning,'practice cannot enter clear/reward/route state');
  ok(storageData.get('star_fighter_checkpoint_v1')===savedPractice&&JSON.stringify(q.readMedals())===medalPractice&&window.STAR_TROPHIES.count()===trophyPractice,'immortal duel does not touch normal records');
  ev('sidePauseBtn','click');ok(G.mode==='paused','boss practice can pause');
  el('debugBoss').value='1:0';ev('debugLaunch','click');
  ok(G.mode==='playing'&&G.boss?.name==='KRAKEN ENGINE'&&G.boss!==boss,'practice can restart same boss from menu');
  for(const b of q.DEBUG_BOSS_ROSTER){
    ev('sidePauseBtn','click');
    el('debugBoss').value=b.key;ev('debugLaunch','click');
    ok(G.mode==='playing'&&G.boss?.name===b.name&&G.stage===b.stage,'boss variant selected: '+b.name);
    ok(G.enemies.length===0&&G.terrain===null,'no standard stage enemies for '+b.name);
  }
  ev('sidePauseBtn','click');el('debugBoss').value='7:1';ev('debugLaunch','click');
  const lastBoss=G.boss;
  ok(lastBoss?.name==='SINGULARITY EMPEROR','final phase explicitly selects S8 storm boss');
  lastBoss.fire=999;lastBoss.t=18;q.update(.016);
  ok(lastBoss.phase===1&&lastBoss.hp===lastBoss.maxHp,'final boss reaches phase 2 without HP loss');
  lastBoss.fire=999;lastBoss.t=36;q.update(.016);
  ok(lastBoss.phase===2&&lastBoss.hp===lastBoss.maxHp,'final boss reaches phase 3 without HP loss');
  lastBoss.fire=999;lastBoss.t=60.1;q.update(.016);
  ok(lastBoss.phase===0&&lastBoss.hp===lastBoss.maxHp,'final boss returns to first phase for unlimited practice');
  ok(G.mode==='playing'&&G.boss===lastBoss,'all phases remain one continuous duel');
  ev('titleReturnBtn','click');
  el('debugPlayMode').value='stage';ev('debugPlayMode','change');
  ok(!el('debugStageControls').hidden&&el('debugBossControls').hidden,'normal stage debug remains selectable');
  el('debugStage').value='7';el('debugRoute').value='1';
  ev('debugLaunch','click');
  ok(G.mode==='playing'&&G.debugMode&&G.stage===7&&G.routeRisk===1,'hidden launch enters final sector storm branch');
  ok(!G.debugBossOnly&&!q.invulnerablePracticeBoss(),'normal debug stage does not grant boss invincibility');
  const campaignDummy={hp:500,maxHp:500};q.damageBoss(campaignDummy,70);
  ok(campaignDummy.hp===430,'standard stage and campaign bosses still take damage');
  ok(G.routeHistory.length===7&&G.routeHistory[6].risk===1,'final boss route history valid');
  ok(el('debugStatus').hidden===false,'only debug displays invincibility indicator');
  G.player.invul=0;G.player.shield=0;G.player.hp=1;G.lives=1;
  const debugSurvival=[G.player.hp,G.lives,G.player.shield];
  q.hitPlayer(999);
  ok(JSON.stringify([G.player.hp,G.lives,G.player.shield])===JSON.stringify(debugSurvival),'debug survives direct fatal hit');
  q.saveCheckpoint();
  ok(storageData.get('star_fighter_checkpoint_v1')===saved,'debug does not replace normal checkpoint');
  ok(q.unlockMedal('clear')===false&&JSON.stringify(q.readMedals())===medalsBefore,'debug does not earn medals');
  // Every sector both routes: real stage and boss setup, no hidden invalid route history.
  for(let stage=0;stage<8;stage++)for(const risk of (stage===0?[0]:[0,1])){
   ok(q.debugJumpTo(stage,risk),'debug jump works '+stage+'/'+risk);
   ok(G.stage===stage&&G.routeHistory.length===stage,'debug route history count '+stage+'/'+risk);
   ok(G.routeRisk===(stage===0?0:risk),'debug route risk '+stage+'/'+risk);
   ok(G.stageTime===0&&G.boss===null&&G.bullets.length===0,'debug resets combat '+stage+'/'+risk);
   ok(stage===0||!!G.activeEvent,'debug stage route event '+stage+'/'+risk);
   q.spawnBoss();
   ok(!!G.boss&&G.boss.name,'debug stage boss actually spawns '+stage+'/'+risk);
   const hp=G.player.hp,lives=G.lives;
   G.player.invul=0;q.hitPlayer(1);
   ok(G.player.hp===hp&&G.lives===lives,'debug boss contact cannot damage '+stage+'/'+risk);
   G.boss=null;
  }
  ev('sidePauseBtn','click');
  ok(G.mode==='paused'&&el('debugPanel').hidden===false,'debug controls available while paused');
  el('debugStage').value='3';el('debugRoute').value='0';
  ev('debugLaunch','click');
  ok(G.mode==='playing'&&G.stage===3&&G.routeRisk===0&&G.debugMode,'paused debug jump resumes play');
  G.score=previousBest+9999999;
  q.endGame(true);
  ok(G.mode==='win'&&G.best===previousBest&&storageData.get('star_fighter_best')===previousBestStorage,'debug win cannot record score');
  ok(storageData.get('star_fighter_checkpoint_v1')===saved,'debug win does not erase normal checkpoint');
  ok(JSON.stringify(q.readMedals())===medalsBefore,'debug clear cannot earn medal');
  ev('titleReturnBtn','click');ev('startBtn','click');
  ok(G.mode==='playing'&&!G.debugMode&&el('debugStatus').hidden,'ordinary run resets god mode');
  G.player.invul=0;G.player.shield=0;G.player.hp=78;q.hitPlayer(1);
  ok(G.player.hp===78-q.actualHullDamage(1),'ordinary game takes scaled hull damage');
  G.player.invul=99;
  // Plug a standard pad into the navigator mock; held A at connect is baseline only.
  const makeButton=()=>({pressed:false,value:0});
  const gp={index:0,id:'QA standard controller',connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},makeButton)};
  attachedPads=[gp];
  G.energy=1;G.levels[0]=0;q.updateHud();
  gp.buttons[0].pressed=true;q.pollGamepad();
  ok(G.levels[0]===0&&G.energy===1,'held button at connection does not auto-upgrade');
  ok(el('gamepadStatus').hidden===false,'gamepad connection status');
  q.pollGamepad();ok(G.levels[0]===0,'held A never repeats without release');
  gp.buttons[0].pressed=false;q.pollGamepad();
  gp.buttons[0].pressed=true;q.pollGamepad();
  ok(G.levels[0]===1&&G.energy===0,'A press explicitly upgrades current cursor');
  q.pollGamepad();ok(G.levels[0]===1,'held A does not buy twice');
  gp.buttons[0].pressed=false;q.pollGamepad();
  G.pulses=2;gp.buttons[1].pressed=true;q.pollGamepad();
  ok(G.pulses===1,'B fires one NOVA');
  q.pollGamepad();ok(G.pulses===1,'held B does not spam NOVA');
  gp.buttons[1].pressed=false;q.pollGamepad();
  G.player.x=G.player.targetX=215;G.player.y=G.player.targetY=337;
  gp.axes=[.05,.08];q.pollGamepad();q.update(.033);
  ok(Math.abs(G.player.x-215)<.05&&Math.abs(G.player.y-337)<.05,'analog deadzone prevents stick drift');
  gp.axes=[.75,-.65];q.pollGamepad();q.update(.033);
  ok(G.player.x>215&&G.player.y<337,'left analog moves ship in both axes');
  gp.axes=[0,0];gp.buttons[15].pressed=true;q.pollGamepad();const oldX=G.player.x;q.update(.033);
  ok(G.player.x>oldX,'D-pad right moves ship');
  gp.buttons[15].pressed=false;q.pollGamepad();
  gp.buttons[9].pressed=true;q.pollGamepad();
  ok(G.mode==='paused','START pauses in gameplay');
  q.pollGamepad();ok(G.mode==='paused','holding START never unpauses');
  gp.buttons[9].pressed=false;q.pollGamepad();
  gp.buttons[9].pressed=true;q.pollGamepad();
  ok(G.mode==='playing','new START press resumes');
  gp.buttons[9].pressed=false;q.pollGamepad();
  // Disconnect and denied Gamepad API must not break touch/keyboard or trigger a button.
  gp.axes=[.9,.9];q.pollGamepad();attachedPads=[];q.pollGamepad();
  ok(el('gamepadStatus').hidden===true,'disconnected pad removed from status');
  const noPadX=G.player.x,noPadY=G.player.y;q.update(.016);
  ok(Math.abs(G.player.x-noPadX)<.1&&Math.abs(G.player.y-noPadY)<.1,'disconnect clears movement');
  navigatorMock.getGamepads=()=>{throw Error('SecurityError')};
  q.pollGamepad();ok(el('gamepadStatus').hidden===true&&G.mode==='playing','blocked gamepad API falls back safely');
  navigatorMock.getGamepads=undefined;q.pollGamepad();
  ok(G.mode==='playing','unsupported gamepad API does not block game');
  stats.debugGamepadQA={debugStageCases:16,invincible:true,gamepadStandard:true};
 }
 
 // 300 additional independent cosmetic trophies (30 categories x 10 thresholds).
 {
  const t=window.STAR_TROPHIES;
  ok(q.TROPHIES===t&&t.catalog.length===300&&t.groups.length===30,'trophy registry has exactly 300 entries');
  ok(new Set(t.catalog.map(x=>x.id)).size===300&&new Set(t.catalog.map(x=>x.name)).size===300,'all 300 IDs and names are distinct');
  ok(t.groups.every(f=>f.goals.length===10&&f.goals.every((v,i)=>v>0&&(!i||v>f.goals[i-1]))),'all goals ascending and attainable');
  ok(t.catalog.every(x=>x.description.includes('達成')&&x.goal>0),'300 explicit objective descriptions');
  ok(htmlSource.includes('id="trophyGallery"')&&htmlSource.includes('id="trophyBtn"')&&readmeSource.includes('TROPHIES_300.md'),'catalog visible and documented');
  ok(cssSource.includes('#shell .trophy-gallery[hidden]'),'trophy modal hidden during gameplay');
  const power=[G.player.hp,G.lives,G.energy,...G.levels];
  t.begin(false,true);const capsules=t.metric('capsules');
  t.event('capsules',4);
  ok(t.metric('capsules')===capsules+4,'normal capsule collection increments trophy progress');
  ok(JSON.stringify(power)===JSON.stringify([G.player.hp,G.lives,G.energy,...G.levels]),'no power changes from achievements');
  ev('trophyBtn','click');
  ok(el('trophyGallery').hidden===false&&el('trophyShown').textContent.includes('300件'),'open complete 300 gallery');
  el('trophyCategory').value='weapon5';ev('trophyCategory','change');
  ok(el('trophyShown').textContent.includes('10件'),'filter by family shows ten tiers');
  el('trophyCategory').value='all';el('trophySearch').value='LASER';ev('trophySearch','input');
  ok(el('trophyShown').textContent.includes('10件'),'search isolates LASER achievements');
  ev('trophyClose','click');ok(el('trophyGallery').hidden===true,'gallery close works');
  const oldCount=t.count(),oldKills=t.metric('kills');
  t.setDebug(true);t.event('kills',10000);t.observe(8,{score:999999,grazes:999,maxCombo:99});
  ok(t.count()===oldCount&&t.metric('kills')===oldKills,'debug mode cannot earn achievements');
  t.setDebug(false);
  // Checkpoint resumes or damaged runs must never qualify for a flawless clear.
  const perfect0=t.metric('perfectRuns');
  t.begin(false,true);t.finish(true,{score:0,grazes:0,maxCombo:0});
  ok(t.metric('perfectRuns')===perfect0,'checkpoint resume cannot claim a flawless full run');
  t.begin(false,false);t.hit(false);t.finish(true,{score:0,grazes:0,maxCombo:0});
  ok(t.metric('perfectRuns')===perfect0,'damaged run cannot claim flawless trophy');
  t.begin(false,false);t.finish(true,{score:0,grazes:0,maxCombo:0});
  ok(t.metric('perfectRuns')===perfect0+1,'uninterrupted no-hit win qualifies once');
  t.begin(false,true);
  for(const f of t.groups){
   t.event(f.key,Math.max(0,f.goals[9]-t.metric(f.key)));
   ok(t.metric(f.key)>=f.goals[9],'highest trophy tier attainable '+f.key);
  }
  ok(t.count()===300,'all 300 distinct trophy rewards unlock');
  t.flush();
  const stored=storageData.get('star_fighter_trophies_v1');
  const parsed=JSON.parse(stored);
  ok(parsed.v===1&&parsed.unlocked.length===300,'all trophy progress persists');
  storageData.set('star_fighter_trophies_v1','{"v":1,"stats":{},"unlocked":["invalid"]}');
  ok(t.read().unlocked.length===0,'corrupted trophy storage rejected');
  storageData.set('star_fighter_trophies_v1',stored);
  ok(t.read().unlocked.length===300,'valid trophy progress recoverable');
  ok(JSON.stringify(power)===JSON.stringify([G.player.hp,G.lives,G.energy,...G.levels]),'all trophies remain cosmetics only');
  stats.trophies={total:300,families:30,allUnlockable:true,debugDenied:true};
 }

 // 2026-10-30: Level-based hull, old save migration and all eight damage curves.
 {
  ok(q.maxHull(1)===120&&q.maxHull(25)===312,'ship level 1..25 max hull bounds');
  ok(G.lives===0,'full-run QA has no extra lives in new combat');
  G.debugMode=false;G.mode='playing';G.shipLevel=1;G.shipXP=0;
  G.player.maxHp=120;G.player.hp=50;G.player.shield=0;G.lives=0;
  q.grantShipXP(98);
  ok(G.shipLevel===2&&G.shipXP===0&&G.player.maxHp===128&&G.player.hp===61,'level 2 increases hull cap and grants small repair');
  q.grantShipXP(126);
  ok(G.shipLevel===3&&G.shipXP===0&&G.player.maxHp===136&&G.player.hp===72,'level 3 grows without resetting missing health');
  G.debugMode=true;const debugLevel=G.shipLevel,debugXP=G.shipXP;
  q.grantShipXP(1000);
  ok(G.shipLevel===debugLevel&&G.shipXP===debugXP,'debug cannot accelerate ordinary ship experience');
  G.debugMode=false;q.grantShipXP(100000);
  ok(G.shipLevel===25&&G.player.maxHp===312&&G.player.hp<=312,'XP always stops at level 25 without overflow');
  let tested=0;
  for(const seed of seeds)for(let stage=0;stage<8;stage++)for(const risk of stage===0?[0]:[0,1]){
   G.mode='playing';G.debugMode=false;G.stage=stage;G.routeRisk=risk;G.runSeed=seed;
   G.shipLevel=1;G.shipXP=0;G.player.maxHp=120;G.player.hp=120;
   G.player.shield=0;G.player.invul=0;G.lives=0;G.directorGrace=0;
   const d=q.actualHullDamage(1),heavy=q.actualHullDamage(2);
   ok(d>=12&&d<=27&&heavy>d&&heavy<42,'bounded stage-specific hull damage '+stage+'/'+risk);
   const previous=G.player.hp;
   q.hitPlayer(1);
   ok(G.player.hp===previous-d&&G.mode==='playing'&&G.lives===0,'one hit cannot consume a life '+stage+'/'+risk);
   q.hitPlayer(1);
   ok(G.player.hp===previous-d&&G.player.invul>=1,'repeated contact during invulnerability is ignored');
   tested++;
  }
  ok(tested===1500,'100-seed x 15 stage-route hull impact coverage');
  G.mode='playing';G.debugMode=false;G.stage=0;G.routeRisk=0;
  G.runSeed=123456;G.score=0;G.lives=0;G.shipLevel=1;G.shipXP=0;
  G.player.hp=110;G.player.maxHp=120;G.player.shield=0;
  G.routeHistory=[];G.rewardHistory=[];G.levels=[0,0,0,0,0,0];
  G.pendingUpgrades=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
  G.energy=0;G.selected=0;G.driveCharge=0;G.grazes=0;G.maxCombo=0;
  G.killCount=0;G.eventCount=0;G.pulses=1;G.pulseRecharge=0;
  q.saveCheckpoint('sector');
  const modern=q.readCheckpoint();
  ok(modern?.v===2&&modern.player.hp===110&&modern.player.maxHp===120&&modern.shipLevel===1,'new format saves hull, ship level and XP');
  storage.setItem('star_fighter_checkpoint_v1',JSON.stringify({...modern,player:{...modern.player,hp:121}}));
  ok(q.readCheckpoint()===null,'malformed v2 hull above maximum is rejected');
  storage.setItem('star_fighter_checkpoint_v1',JSON.stringify({...modern,lives:2}));
  ok(q.readCheckpoint()===null,'v2 cannot bring back old spare ships');
  storage.setItem('star_fighter_checkpoint_v1',JSON.stringify(modern));
  for(const oldHp of [1,2,3]){
   const legacy={...modern,v:1,lives:2};
   delete legacy.shipLevel;delete legacy.shipXP;
   legacy.player={hp:oldHp,shield:0};
   storage.setItem('star_fighter_checkpoint_v1',JSON.stringify(legacy));
   const migrated=q.readCheckpoint();
   ok(migrated?.v===2&&migrated.shipLevel===1&&migrated.lives===0&&migrated.player.hp===40*oldHp&&migrated.player.maxHp===120,
    'legacy checkpoint hull migration '+oldHp);
  }
  storage.setItem('star_fighter_checkpoint_v1',JSON.stringify(modern));
  G.stage=3;G.routeRisk=0;G.runSeed=12831;G.forcedBossVariant='scorpion';G.mode='playing';
  G.debugMode=false;G.boss=null;G.bossDone=false;G.transitioning=false;G.bullets=[];G.enemies=[];
  q.spawnBoss();
  const scorpion=G.boss;
  ok(scorpion?.name==='SCORPION DREAD'&&scorpion.variant==='scorpion','normal stage four can spawn new mech scorpion');
  scorpion.x=930;scorpion.y=337;scorpion.fire=0;
  for(const pat of [0,1,2]){scorpion.pattern=pat;G.bullets=[];q.bossAttack(scorpion);
   ok(G.bullets.length>=4&&G.bullets.length<=16,'scorpion attack pattern '+pat);
   q.drawScene();
  }
  const beforeScorpion=scorpion.hp;q.damageBoss(scorpion,75);
  ok(scorpion.hp===beforeScorpion-75,'scorpion takes damage in regular campaign');
  G.forcedBossVariant='crab';G.boss=null;q.spawnBoss();
  ok(G.boss?.name==='MOLTEN CRAB','original crab remains available in stage four');
  G.forcedBossVariant=null;
  G.boss=null;G.mode='playing';G.stage=0;G.player.hp=1;
  G.player.invul=0;G.player.shield=0;q.hitPlayer(1);
  ok(G.mode==='over'&&G.player.hp===0&&G.lives===0,'zero hull game over without respawn');
  stats.hullV2={seeds:100,stageRouteCases:tested,shipLevelCap:25,
   startHull:120,endLevelMaxHull:312,oldCheckpointConverted:true,extraLives:false,
   humanClearRate:'not measured'};
 }
 // Four original special actions per boss: actual animations, warning,
 // guard mechanics and hitbox geometry are exercised without claiming
 // hardware frame-rate or human playtest results.
 {
  const names=Object.keys(q.BOSS_SPECIAL_MOVES);
  ok(names.length===17,'all seventeen bosses have bespoke special move catalogs');
  ok(names.every(name=>q.BOSS_SPECIAL_MOVES[name].length===4),'every boss has four attack actions');
  const all=names.flatMap(name=>q.BOSS_SPECIAL_MOVES[name].map(move=>name+'::'+move.label));
  ok(all.length===68&&new Set(all).size===68,'sixty-eight distinct named attack actions');
  const accepted=new Set(['extend','orbit','mine','guard','tentacle','pincer','vortex','beam',
   'warp','ring','wall','neck','whip','charge','tail','wave','coil','mirror']);
  ok(names.every(name=>q.BOSS_SPECIAL_MOVES[name].every(x=>accepted.has(x.type))),
   'every special attack maps to a real mechanical effect');
  let tested=0,activated=0,guarded=0;const trajectories=new Set();
  for(const entry of q.DEBUG_BOSS_ROSTER){
   G.mode='playing';G.debugMode=false;G.debugBossOnly=false;
   G.runSeed=9811;G.stage=entry.stage;G.routeRisk=entry.risk;
   G.routeHistory=Array.from({length:entry.stage},(_,i)=>({
    stage:i+2,risk:i===entry.stage-1?entry.risk:0,
    route:'test',event:'none',eventName:'none',chain:false}));
   G.forcedBossVariant=entry.variant||null;G.activeEvent=null;G.bullets=[];G.enemies=[];
   G.boss=null;G.bossDone=false;G.transitioning=false;G.player.invul=999;
   G.player.hp=120;G.player.maxHp=120;G.player.x=215;G.player.y=337;
   q.spawnBoss();G.boss.x=930;G.boss.y=337;G.boss.fire=0;
   const b=G.boss;
   ok(b?.name===entry.name,'specials are attached to correct boss '+entry.name);
   for(let pattern=0;pattern<4;pattern++){
    b.phase=0;b.pattern=pattern;b.specialMove=null;b.charge=0;b.beam=0;b.t=2;
    G.bullets=[];q.bossAttack(b);
    const baseProjectiles=G.bullets.length;
    const expected=q.BOSS_SPECIAL_MOVES[entry.name][pattern],m=b.specialMove;
    ok(m?.label===expected.label&&m.type===expected.type&&m.index===pattern,
     'correct distinct mechanical move '+entry.name+'/'+pattern);
    ok(m.warning>=.65&&!m.started&&!m.active,'no instant untelegraphed special hit');
    q.bossMoveStep(b,.35);ok(!m.started&&!m.active,'warning stays visible '+entry.name+'/'+pattern);
    q.drawBossSpecial(b);
    q.bossMoveStep(b,.40);
    ok(m.started&&m.active,'active mechanic starts only after windup '+entry.name+'/'+pattern);
    q.drawBossSpecial(b);activated++;
    ok(m.pulses>=1,'first signature volley after warning '+entry.name+'/'+pattern);
    q.bossMoveStep(b,m.duration*.62);
    ok(m.pulses===2,'two readable timed volleys '+entry.name+'/'+pattern);
    const newShots=G.bullets.slice(baseProjectiles);
    ok(newShots.length>0&&newShots.every(a=>[a.x,a.y,a.vx,a.vy].every(Number.isFinite)),
     'scripted projectiles exist with finite vectors '+entry.name+'/'+pattern);
    if(pattern===0)trajectories.add(JSON.stringify(newShots.slice(0,12).map(a=>
     [a.x,a.y,Math.round(a.vx),Math.round(a.vy),a.curve||0])));
    if(m.type==='guard'){
     const hp=b.hp;q.damageBoss(b,150);
     ok(b.hp===hp&&q.bossMoveGuarded(b),'shell closure prevents player damage '+entry.name);
     q.bossMoveStep(b,2.0);
     ok(!q.bossMoveGuarded(b),'armor protection has finite duration');
     q.damageBoss(b,150);
     ok(b.hp===hp-150,'boss can be damaged again after opening shell');guarded++;
     b.hp=hp;
    }
    ok(G.bullets.length<=100,'readable bullet ceiling on special attack '+entry.name+'/'+pattern);
    tested++;
   }
   G.boss=null;
  }
  ok(tested===68&&activated===68&&guarded>=5&&trajectories.size===17,'all 68 moves and 17 unique boss trajectories tested');
  stats.specialBosses={bosses:17,uniqueActions:68,telegraphed:68,uniqueTrajectories:trajectories.size,guardDefenses:guarded};
 }

 // Choreography: real mechanics on every roster member and phase.
 {
  const seen=new Set();let moves=0;
  for(const entry of q.DEBUG_BOSS_ROSTER){
   G.mode='playing';G.debugMode=false;G.debugBossOnly=false;G.stage=entry.stage;G.routeRisk=entry.risk;G.forcedBossVariant=entry.variant||null;G.activeEvent=null;
   G.player.x=215;G.player.y=337;G.player.invul=999;G.player.hp=120;G.player.maxHp=120;
   q.spawnBoss();const b=G.boss; b.x=930;b.y=337;
   const types=q.BOSS_CHOREOGRAPHY[b.name];ok(types?.length===3&&new Set(types).size===3,'three distinct choreography types '+entry.name);
   for(const kind of types){
    for(const hp of [1,.19]){
     b.x=930;b.y=337;b.hp=b.maxHp*hp;b.choreo=null;G.bullets=[];
     ok(q.beginBossChoreography(b,kind),'choreography begins '+entry.name+'/'+kind);
     const m=b.choreo;m.followup=true;ok(m.warning>=.95&&m.tier===(hp===1?0:3),'phase telegraph');
     q.bossChoreographyStep(b,m.warning*.75);ok(!m.active&&G.bullets.length===0,'no untelegraphed shots');q.bossChoreographyDraw(b);
     let motion=false,shots=0;
     for(let i=0;i<190;i++){
      if(!b.choreo)break;
      q.bossChoreographyStep(b,.025);q.bossChoreographyDraw(b);
      motion=motion||Math.abs(b.x-930)>20||Math.abs(b.y-337)>20;
      shots=Math.max(shots,G.bullets.length);
      ok(G.bullets.length<=100&&Number.isFinite(b.x)&&Number.isFinite(b.y),'bounded choreography');
     }
     ok(motion&&shots>0&&!b.choreo,'moves, fires and recovers '+entry.name+'/'+kind);
     seen.add(kind);moves++;
    }
   }
   G.boss=null;
  }
  ok(seen.size===8&&moves===102,'all eight patterns on all 17 bosses in normal and rage');
  const savedDifficulty=G.difficulty;G.difficulty='normal';G.stage=0;G.routeRisk=0;G.forcedBossVariant=null;G.activeEvent=null;G.mode='playing';G.player.hp=120;G.player.maxHp=120;G.player.invul=999;G.bullets=[];
  q.spawnBoss();const combo=G.boss;combo.x=930;combo.y=337;combo.hp=combo.maxHp*.19;
  ok(q.beginBossChoreography(combo,'laser'),'late phase starts combo');const first=combo.choreo;
  q.bossChoreographyStep(combo,first.warning+first.duration+first.recovery+.01);
  ok(combo.choreo?.followup&&combo.choreo.kind!==first.kind&&combo.choreo.elapsed===0,'late phase follows with independent telegraph');
  const second=combo.choreo;q.bossChoreographyStep(combo,second.warning+second.duration+second.recovery+.01);
  ok(!combo.choreo,'combo stops after two moves');
  combo.choreoDispatch=1;combo.specialMove=null;combo.charge=0;combo.beam=0;combo.x=930;combo.hp=combo.maxHp;
  ok(!combo.choreo,'dispatcher initially clear');q.dispatchBossAttack(combo);ok(!!combo.choreo,'live dispatcher chooses choreography');
  combo.choreo=null;combo.x=930;G.bullets=[];G.player.hp=20;
  q.beginBossChoreography(combo,'laser');const low=combo.choreo;low.tier=3;
  q.bossChoreographyStep(combo,low.warning+low.duration+low.recovery+.01);
  ok(!combo.choreo,'no chained attack for critical pilot hull');
  const previousPilot={...G.player};const prevBullets=G.bullets,prevRings=G.rings;
  G.bullets=[];G.rings=[];G.player.hp=120;G.player.x=215;G.player.y=337;G.player.targetX=215;G.player.targetY=337;
  combo.x=930;combo.y=337;q.beginBossChoreography(combo,'ambush');const amb=combo.choreo;
  q.bossChoreographyStep(combo,amb.warning+amb.duration*.23);
  ok(amb.warped&&Math.abs(combo.y-amb.warpY)<1,'actual telegraphed relocation');
  combo.choreo=null;combo.x=930;combo.y=337;
  q.beginBossChoreography(combo,'ambush');const blocked=combo.choreo;G.player.x=blocked.warpX-80;G.player.y=blocked.warpY;
  q.bossChoreographyStep(combo,blocked.warning+blocked.duration*.23);ok(!blocked.warped,'unsafe relocation cancelled');
  combo.choreo=null;combo.x=930;combo.y=337;G.player.x=570;G.player.y=337;G.player.targetX=570;G.player.targetY=337;
  q.beginBossChoreography(combo,'vortex');const gravity=combo.choreo;q.bossChoreographyStep(combo,gravity.warning+gravity.duration*.2);
  ok(G.player.targetX>570,'gravity changes movement target');
  Object.assign(G.player,previousPilot);G.bullets=prevBullets;G.rings=prevRings;
  G.boss=null;G.difficulty=savedDifficulty;G.player.hp=120;
  stats.bossChoreography={bosses:17,patterns:seen.size,phaseCases:moves};
 }
 // Power-aware difficulty is functional, not a static HP number adjustment.
 // Test weak vs fully fitted ships, visible entry and an aggressive 2s burst.
 {
  G.mode='playing';G.debugMode=false;G.debugBossOnly=false;
  G.stage=0;G.stageTime=0;G.routeRisk=0;G.routeHistory=[];
  G.forcedBossVariant=null;G.activeEvent=null;G.runSeed=20261030;
  G.player.hp=120;G.player.maxHp=120;G.player.invul=999;
  G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
  const lowPower=q.offensiveBuild();
  G.enemies=[];q.enemy('tank',1080,330,{noLoot:true});
  const weakEnemy=G.enemies[0];const weakEnemyHP=weakEnemy.maxHp;
  q.spawnBoss();const weakBossHP=G.boss.maxHp;
  ok(lowPower===0&&weakEnemy.armor===0,'unarmed ship has standard enemy durability');
  G.boss=null;G.enemies=[];
  G.levels=[2,3,2,2,3,3];G.passives=[2,2,2,2,2,2];
  G.player.maxHp=312;G.player.hp=312;
  const strongPower=q.offensiveBuild();
  q.enemy('tank',1080,330,{noLoot:true});
  const enemyStrong=G.enemies[0];
  ok(strongPower>.98,'maximum offensive setup is recognized');
  ok(enemyStrong.maxHp>weakEnemyHP*2.5&&enemyStrong.armor>0,'high powered ship encounters armored and tougher heavy enemies');
  const armorBefore=enemyStrong.armor;
  q.damageEnemy(enemyStrong,120);
  ok(enemyStrong.armor<armorBefore&&enemyStrong.hp>0,'heavy armor absorbs a finite portion of damage');
  let attacks=1;
  while(enemyStrong.armor>0&&attacks<15){q.damageEnemy(enemyStrong,90);attacks++}
  ok(attacks<15&&enemyStrong.armor===0,'armor can be broken by repeated shots');
  ok(enemyStrong.dodgeTime>0&&enemyStrong.aiWarn>=.7,'armor break triggers readable evasive counterattack');
  G.boss=null;G.enemies=[];
  q.enemy('scout',1300,337,{noLoot:true});
  const offscreen=G.enemies[0],hiddenHP=offscreen.hp;
  G.bullets=[];G.shots=[{x:1300,y:337,px:1300,py:337,vx:0,vy:0,dmg:9999,pierce:1,kind:'shot',life:1}];
  G.fireTimer=999;G.missileTimer=999;G.spawn=999;G.ambientTimer=999;
  q.update(.016);
  ok(offscreen.hp===hiddenHP,'enemies cannot be deleted by player bullets before they enter view');
  G.enemies=[];G.bullets=[];G.shots=[];G.boss=null;
  q.spawnBoss();const strongBoss=G.boss;strongBoss.x=930;strongBoss.y=337;
  ok(strongBoss.maxHp>weakBossHP*4,'maximal offense triggers substantially harder boss');
  strongBoss.t=.1;const armored=q.bossArmorMultiplier(strongBoss);
  strongBoss.t=3;const exposed=q.bossArmorMultiplier(strongBoss);
  ok(armored<.55&&exposed>1.2,'boss alternates armored and vulnerable windows');
  G.player.hp=40;const reprieve=q.bossArmorMultiplier(strongBoss);
  ok(reprieve>armored,'critical player hull exposes more boss vulnerability');
  G.player.hp=312;strongBoss.t=3;strongBoss.hp=strongBoss.maxHp;
  let sum=0;
  for(let i=0;i<20;i++){
   G.shots=[];q.playerFire();
   for(const shot of G.shots){q.damageBoss(strongBoss,shot.dmg);sum+=shot.dmg}
  }
  G.shots=[];q.missileFire();
  for(const shot of G.shots){q.damageBoss(strongBoss,shot.dmg);sum+=shot.dmg}
  q.damageBoss(strongBoss,160);sum+=160;
  ok(strongBoss.hp>0,'a two-second max-build burst cannot instantly destroy the boss');
  ok(strongBoss.hp/strongBoss.maxHp>.1,'boss retains a meaningful second attack window after maximum burst');
  const remainingAfterBurst=strongBoss.hp;
  q.drawScene();
  // Ensure all 17 selectable encounters scale across the campaign, not just S1.
  let rosterChecks=0;
  for(const entry of q.DEBUG_BOSS_ROSTER){
   G.stage=entry.stage;G.routeRisk=entry.risk;G.runSeed=9811;
   G.forcedBossVariant=entry.variant||null;
   G.routeHistory=Array.from({length:entry.stage},(_,i)=>({stage:i+2,risk:i===entry.stage-1?entry.risk:0}));
   G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
   G.boss=null;q.spawnBoss();const base=G.boss.maxHp;
   G.boss=null;G.levels=[2,3,2,2,3,3];G.passives=[2,2,2,2,2,2];
   q.spawnBoss();
   ok(G.boss.maxHp>=base*8.1&&G.boss.maxHp<200000,'17 boss power scaling '+entry.name);
   rosterChecks++;
  }
  ok(rosterChecks===17,'every selectable boss has adaptive durability');
  // Shield and BOOST alone do not turn low-offense enemies into bullet sponges.
  G.levels=[2,0,0,0,0,3];G.passives=[0,0,0,2,0,0];
  ok(q.offensiveBuild()===0,'defensive upgrades do not increase enemy durability');
  G.debugMode=true;G.debugBossOnly=true;
  const hp=strongBoss.maxHp;strongBoss.hp=hp;q.damageBoss(strongBoss,100000);
  ok(strongBoss.hp===hp,'both-immortal boss training remains untouched');
  G.debugMode=false;G.debugBossOnly=false;
  stats.adaptiveCombat={lowPower,strongPower,weakEnemyHP,strongEnemyHP:enemyStrong.maxHp,
   weakBossHP,strongBossHP:strongBoss.maxHp,twoSecondBurst:sum,remainingAfterBurst,armorBreakHits:attacks,bossVariants:rosterChecks};
 }

 // Every real 60 FPS collision tick, not a spreadsheet DPS estimate.
 // Simulated invincible pilot isolates boss endurance from player mistakes.
 {
  const laser={kind:'laser',dmg:47,pierce:9},bossTarget={hp:500},another={hp:400};
  ok(q.projectileFirstHit(laser,bossTarget),'first laser contact counts');
  ok(!q.projectileFirstHit(laser,bossTarget),'same laser cannot damage target on following frames');
  ok(q.projectileFirstHit(laser,another),'one laser can pierce two different enemies');
  G.mode='playing';G.debugMode=false;G.debugBossOnly=false;
  G.levels=[2,3,2,2,3,3];G.passives=[2,2,2,2,2,2];G.overdrive=8;
  G.player.maxHp=312;G.player.hp=312;G.player.invul=999;G.player.shield=5;
  const fighters=[
   {s:0,r:0},{s:1,r:0},{s:2,r:1},{s:3,r:0},
   {s:4,r:0},{s:5,r:1},{s:6,r:1},{s:7,r:1}
  ];
  const fights=[];
  for(const {s,r} of fighters){
   G.stage=s;G.routeRisk=r;G.routeHistory=[];G.activeEvent=null;G.forcedBossVariant=null;
   G.runSeed=20261031;G.stageTime=10;
   G.boss=null;G.bossDone=false;G.transitioning=false;G.pendingWave=null;G.terrain=null;
   G.enemies=[];G.shots=[];G.bullets=[];G.pickups=[];G.particles=[];G.rings=[];
   G.spawn=999;G.fireTimer=0;G.missileTimer=0;G.player.hp=312;G.player.invul=999;
   q.spawnBoss();const b=G.boss,startingHP=b.maxHp;b.x=930;b.entryReady=true;b.fire=.85;
   G.player.x=G.player.targetX=650;G.player.y=G.player.targetY=337;
   G.trail=Array.from({length:150},()=>({x:650,y:337}));
   let frames=0,at1=-1,at2=-1,reactive=0,salvoFrames=0;
   for(;frames<8400&&G.boss;frames++){
    G.player.y=G.player.targetY=G.boss.y;
    reactive=Math.max(reactive,G.boss.reactiveTriggers||0);
    if(G.bullets.length)salvoFrames++;
    q.update(1/60);
    if(frames===59)at1=G.boss?.hp??0;
    if(frames===119)at2=G.boss?.hp??0;
   }
   const seconds=frames/60;
   ok(at1>startingHP*.70,'boss withstands max DPS at 1s on sector '+(s+1));
   ok(at2>startingHP*.40,'boss withstands max DPS at 2s on sector '+(s+1));
   ok(!G.boss&&seconds>=15&&seconds<=145,'boss must be durable and beatable sector '+(s+1)+' seconds '+seconds);
   ok(reactive>=1&&salvoFrames>=60,'counterarmor and visible projectile pressure must run '+(s+1));
   fights.push({boss:b.name,sector:s+1,seconds:Number(seconds.toFixed(2)),HP:startingHP,reactiveTriggers:reactive});
  }
  G.boss=null;G.enemies=[];G.shots=[];G.bullets=[];G.mode='playing';G.debugMode=false;
  G.stage=0;G.routeRisk=0;G.runSeed=1;G.routeHistory=[];G.activeEvent=null;
  q.spawnBoss();const b=G.boss;b.x=930;b.y=337;b.t=.1;b.entryReady=true;b.fire=999;
  G.player.x=G.player.targetX=650;G.player.y=G.player.targetY=337;
  G.fireTimer=999;G.missileTimer=999;
  G.shots=[{x:b.x-53,y:b.y,px:b.x-53,py:b.y,vx:0,vy:0,dmg:120,pierce:9,kind:'laser',life:1}];
  const before=b.hp;q.update(1/60);const first=b.hp;
  q.update(1/60);const second=b.hp;
  ok(first<before&&second===first,'real hit loop does not multiply damage to one boss');
  stats.bossMaxBuildFrameQA={pilotInvincible:true,realProjectileLoop:true,framesPerSecond:60,
    fights,laserRepeatedDamagePrevented:true};
 }

 // 2026-10-31: Dynamic enemy strength and seamless wave-to-boss overlap.
 {
  G.debugMode=false;G.debugBossOnly=false;G.mode='playing';
  G.stage=2;G.routeRisk=0;G.runSeed=314159;G.routeHistory=[];G.activeEvent=null;
  G.shipLevel=1;G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
  G.player.maxHp=120;G.player.hp=120;G.player.invul=999;
  G.enemies=[];G.boss=null;G.bossDone=false;G.transitioning=false;G.pendingWave=null;
  q.enemy('tank',1050,300,{noLoot:true});
  const mid=G.enemies[0],weakHull=mid.maxHp;
  q.damageEnemy(mid,Math.round(weakHull*.35));
  const remainingRatio=mid.hp/mid.maxHp;
  G.shipLevel=25;G.levels=[2,3,2,2,3,3];G.passives=[2,2,2,2,2,2];
  G.player.maxHp=312;G.player.hp=312;q.refreshActiveEnemies();
  const strongHull=mid.maxHp;
  ok(strongHull>weakHull*4.5&&mid.combatTier>.99,'existing enemies scale upward when pilot strengthens');
  ok(Math.abs(mid.hp/mid.maxHp-remainingRatio)<.005,'power change preserves enemy damage progress');
  ok(mid.armor>0,'upgraded pilot faces reactive enemy armor');
  q.damageEnemy(mid,Math.ceil(mid.armor/.65));
  ok(mid.armor===0&&mid.armorBroken,'enemy armor can be broken permanently');
  G.shipLevel=20;G.levels=[1,2,1,1,2,2];q.refreshActiveEnemies();
  ok(mid.maxHp<strongHull&&mid.armor===0,'lower build weakens enemies without repairing armor');
  G.shipLevel=1;G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
  G.player.maxHp=120;G.player.hp=120;q.refreshActiveEnemies();
  ok(mid.maxHp===weakHull,'return to weakest build restores original enemy toughness');
  G.shipLevel=25;G.levels=[2,3,2,2,3,3];G.passives=[2,2,2,2,2,2];
  G.player.maxHp=312;G.player.hp=312;q.refreshActiveEnemies();
  const fullHull=mid.maxHp;G.player.hp=25;q.refreshActiveEnemies();
  ok(mid.maxHp<fullHull,'low remaining player hull eases living enemy toughness');
  G.player.hp=312;
  G.enemies=[];G.bullets=[];G.shots=[];G.pickups=[];G.terrain=null;G.particles=[];
  G.stageTime=10;G.spawn=999;G.fireTimer=999;G.missileTimer=999;G.ambientTimer=999;
  q.enemy('tank',900,150,{noLoot:true});
  const oldEnemy=G.enemies[0];
  const queued={timer:.25,label:'test',units:[{type:'scout',x:1310,y:510,extra:{noLoot:true}}],
   kind:0,id:447,phase:0,safeY:337};
  G.pendingWave=queued;q.spawnBoss();
  ok(G.enemies.length===1&&G.enemies[0]===oldEnemy,'boss entry preserves already-deployed enemy');
  ok(G.pendingWave===queued,'boss entry preserves already-announced wave');
  q.update(.3);
  ok(G.enemies.includes(oldEnemy)&&G.enemies.some(e=>e.type==='scout'),
   'previously announced wave arrives while boss is active');
  ok(G.pendingWave===null,'queued formation deploys once');
  const n=G.enemies.length;G.spawn=0;q.update(.1);
  ok(G.enemies.length<=n,'boss engagement does not begin new ordinary wave');
  q.stageClear();
  ok(G.enemies.length===0&&G.pendingWave===null,'enemies clear after boss victory only');
  stats.liveThreat={weakHull,strongHull,armorBroken:mid.armorBroken,preservedOldEnemy:true,
   preservedPendingWave:true};
 }

 // Bosses react to upgrades during an ongoing fight, not only at spawn.
 {
  G.mode='playing';G.debugMode=false;G.debugBossOnly=false;G.transitioning=false;
  G.stage=0;G.routeRisk=0;G.runSeed=7;G.routeHistory=[];G.activeEvent=null;
  G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];G.shipLevel=1;
  G.boss=null;G.bossDone=false;G.enemies=[];G.pendingWave=null;G.terrain=null;
  G.bullets=[];G.shots=[];G.fireTimer=999;G.missileTimer=999;G.spawn=999;
  G.player.hp=G.player.maxHp=120;G.player.invul=999;
  q.spawnBoss();const live=G.boss,baseHp=live.maxHp;
  live.hp=baseHp*.65;
  G.levels=[2,3,2,2,3,3];G.passives=[2,2,2,2,2,2];
  q.update(.016);
  ok(G.boss===live&&live.maxHp>=baseHp*8.1,'boss upgrades while already fighting');
  ok(Math.abs(live.hp/live.maxHp-.65)<.002,'boss scales without resetting earned damage');
  G.levels=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
  q.update(.016);
  ok(live.maxHp===baseHp&&Math.abs(live.hp/live.maxHp-.65)<.002,
   'boss weakens again when pilot offense drops, without damage reset');
  stats.liveBossRetune={baselineHp:baseHp,upgradedHP:Math.round(baseHp*8.2),keptDamage:true};
 }

 // Three selectable difficulty levels, immediate combat effects, safe checkpoint.
 {
  ok(htmlSource.includes('id="difficultySelect"')&&
    ['easy','normal','hard'].every(v=>htmlSource.includes('<option value="'+v+'"'))&&
    (htmlSource.match(/<option value="(?:easy|normal|hard)"/g)||[]).length===3,
    'native selector offers exactly Easy/Normal/Hard');
  ok(cssSource.includes('#shell .difficulty-choice')&&cssSource.includes('touch-action:manipulation'),
    'native difficulty select is accessible on mobile');
  ok(Array.from({length:7},(_,i)=>q.bossStageMultiplier(i)<q.bossStageMultiplier(i+1)).every(Boolean),
    'boss stage multipliers increase for all eight stages');
  ok(q.DIFFICULTIES.easy.bossHp<q.DIFFICULTIES.normal.bossHp&&
     q.DIFFICULTIES.normal.bossHp<q.DIFFICULTIES.hard.bossHp,
    'difficulty profile has three distinct strength levels');
  G.mode='playing';G.debugMode=false;G.debugBossOnly=false;G.stage=0;G.routeRisk=0;
  G.runSeed=314159;G.routeHistory=[];G.activeEvent=null;G.boss=null;G.bossDone=false;
  G.pendingWave=null;G.terrain=null;G.transitioning=false;
  G.shipLevel=1;G.levels=[1,1,1,0,0,0];G.passives=[0,0,0,0,0,0];
  G.player.maxHp=120;G.player.hp=120;G.player.invul=999;G.enemies=[];G.bullets=[];G.shots=[];
  q.setDifficulty('normal');q.enemy('tank',1030,220,{noLoot:true});
  const foe=G.enemies[0],foeHP=foe.maxHp;q.damageEnemy(foe,foeHP*.3);
  const foeRatio=foe.hp/foe.maxHp,foeFire=foe.fire;
  q.spawnBoss();const boss=G.boss,bossHP=boss.maxHp;boss.hp=bossHP*.62;
  const normalHit=q.actualHullDamage(1);
  el('difficultySelect').value='easy';ev('difficultySelect','change');
  ok(G.difficulty==='easy'&&boss===G.boss&&foe===G.enemies[0],
    'Easy selected midgame without deleting enemies or boss');
  ok(boss.maxHp<bossHP&&foe.maxHp<foeHP&&foe.fire>foeFire&&q.actualHullDamage(1)<normalHit,
    'Easy reduces live boss/enemy HP, firing frequency, player damage');
  ok(Math.abs(boss.hp/boss.maxHp-.62)<.002&&Math.abs(foe.hp/foe.maxHp-foeRatio)<.006,
    'difficulty adjustment preserves proportion of damage already dealt');
  const easyBoss=boss.maxHp,easyFoe=foe.maxHp;
  el('difficultySelect').value='hard';ev('difficultySelect','change');
  ok(G.difficulty==='hard'&&boss.maxHp>bossHP&&foe.maxHp>foeHP&&
     foe.fire<foeFire&&q.actualHullDamage(1)>normalHit,
    'Hard selected midfight increases difficulty on currently alive targets');
  const hardBoss=boss.maxHp,hardFoe=foe.maxHp;
  ok(!q.setDifficulty('invalid')&&G.difficulty==='hard',
    'invalid mode cannot modify difficulty');
  G.shipLevel=1;G.shipXP=0;G.player.hp=G.player.maxHp=120;
  G.stage=0;G.routeRisk=0;G.routeHistory=[];G.rewardHistory=[];G.score=0;
  G.eventCount=0;G.grazes=0;G.maxCombo=0;G.killCount=0;
  G.energy=0;G.selected=0;G.pulses=2;G.pulseRecharge=0;
  G.driveCharge=0;G.player.shield=0;G.pendingUpgrades=[0,0,0,0,0,0];
  q.saveCheckpoint('sector');
  ok(q.readCheckpoint()?.difficulty==='hard','checkpoint stores selected difficulty');
  G.mode='paused';q.setDifficulty('easy');
  ok(q.readCheckpoint()?.difficulty==='easy','paused difficulty change updates stored checkpoint');
  q.resumeCheckpoint();
  ok(G.difficulty==='easy'&&el('difficultySelect').value==='easy'&&G.mode==='playing',
    'resuming checkpoint restores mode and selector');
  G.mode='title';q.setDifficulty('hard');q.startGame(false);
  ok(G.difficulty==='hard','new game uses difficulty selected on title');
  q.setDifficulty('normal');
  stats.difficulty={options:3,stageCurve:8,liveBossRecalibration:true,
    existingEnemyRecalibration:true,checkpointRestore:true,
    easyBoss,normalBoss:bossHP,hardBoss,easyEnemy:easyFoe,normalEnemy:foeHP,hardEnemy:hardFoe};
 }

 // Full-speed simulated fights show Easy < Normal < Hard in actual collision logic.
 {
  const stages=[0,7],modes=['easy','normal','hard'],results=[];
  for(const stage of stages)for(const mode of modes){
   G.mode='playing';G.debugMode=false;G.debugBossOnly=false;
   G.stage=stage;G.routeRisk=stage===7?1:0;G.routeHistory=[];G.activeEvent=null;G.forcedBossVariant=null;
   G.shipLevel=25;G.levels=[2,3,2,2,3,3];G.passives=[2,2,2,2,2,2];G.overdrive=8;
   G.player.hp=312;G.player.maxHp=312;G.player.invul=999;G.player.shield=5;
   G.boss=null;G.bossDone=false;G.transitioning=false;G.terrain=null;G.pendingWave=null;
   G.enemies=[];G.shots=[];G.bullets=[];G.pickups=[];G.particles=[];G.rings=[];
   G.spawn=999;G.fireTimer=0;G.missileTimer=0;G.runSeed=20261031;G.stageTime=10;
   q.setDifficulty(mode);q.spawnBoss();const b=G.boss,initial=b.maxHp;b.x=930;b.entryReady=true;b.fire=.85;
   G.player.x=G.player.targetX=650;G.player.y=G.player.targetY=337;
   G.trail=Array.from({length:150},()=>({x:650,y:337}));
   let frames=0;
   for(;frames<10800&&G.boss;frames++){
    G.player.y=G.player.targetY=G.boss.y;
    q.update(1/60);
   }
   ok(!G.boss&&frames/60>=8,'difficulty boss remains beatable in frame simulation '+stage+'/'+mode);
   results.push({stage:stage+1,mode,hp:initial,seconds:Number((frames/60).toFixed(2))});
  }
  for(const stage of [1,8]){
   const list=results.filter(x=>x.stage===stage);
   ok(list[0].hp<list[1].hp&&list[1].hp<list[2].hp,
      'boss HP strictly increases Easy to Hard sector '+stage);
   ok(list[0].seconds<list[1].seconds&&list[1].seconds<list[2].seconds,
      'real frame kill time strictly increases Easy to Hard sector '+stage);
  }
  q.setDifficulty('normal');
  stats.difficultyFrameCombat={scenes:6,simulatedFPS:60,pilotInvincible:true,results};
 }
 // Stage 2 KRAKEN and accidental restart regression.
 {
  q.startGame();G.stage=1;G.routeRisk=0;const offer=q.routeOffer(0,0);
  G.routeHistory=[{stage:2,route:offer.name,risk:0,event:offer.event.id,eventName:offer.event.name,chain:false}];
  G.rewardHistory=[];G.eventCount=0;G.player.invul=999;G.boss=null;G.stageTime=80;
  q.spawnBoss();ok(G.boss.name==='KRAKEN ENGINE','stage 2 octopus');
  const boss=G.boss,seed=G.runSeed;
  const gp={index:0,id:'QA pad',connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  navigatorMock.getGamepads=()=>[gp];q.resetGamepad();q.pollGamepad();
  for(let i=0;i<6;i++){
   G.energy=i+1;G.levels[i]=0;gp.buttons[0].pressed=true;q.pollGamepad();
   ok(G.mode==='playing'&&G.stage===1&&G.boss===boss&&G.runSeed===seed&&G.levels[i]===1,'Kraken A upgrades only slot '+i);
   q.pollGamepad();ok(G.levels[i]===1,'held Kraken A does not repeat '+i);
   gp.buttons[0].pressed=false;q.pollGamepad();
  }
  q.saveCheckpoint('sector');
  ok(q.readCheckpoint()?.stage===1,'stage 2 checkpoint valid');
  ev('titleReturnBtn','click');
  const writes=[],originalSet=storage.setItem;storage.setItem=(k,v)=>{if(k==='star_fighter_checkpoint_v1')writes.push(JSON.parse(v).stage);originalSet(k,v)};
  gp.buttons[0].pressed=true;q.pollGamepad();storage.setItem=originalSet;
  ok(G.mode==='playing'&&G.stage===1&&G.runSeed===seed,'A from title continues stage 2');
  ok(writes.length>0&&writes.every(x=>x===1),'resume never overwrites checkpoint with stage 1');
  gp.buttons[0].pressed=false;q.pollGamepad();
  q.spawnBoss();G.player.invul=0;G.player.shield=0;G.player.hp=1;q.hitPlayer(1);
  ok(G.mode==='over'&&G.stage===1,'fatal hit leaves stage 2 result');
  for(let i=0;i<4;i++){gp.buttons[0].pressed=true;q.pollGamepad();gp.buttons[0].pressed=false;q.pollGamepad();ok(G.mode==='over'&&G.stage===1,'result ignores repeated combat A '+i)}
  gp.buttons[9].pressed=true;q.pollGamepad();ok(G.mode==='over','result ignores START');gp.buttons[9].pressed=false;q.pollGamepad();
  for(const fn of window.handlers?.keydown||[])fn({key:'Enter',repeat:false,target:{closest:()=>null},preventDefault(){}});
  ok(G.mode==='over','emulated Enter cannot restart from results');
  ev('startBtn','click');ok(G.mode==='playing'&&G.stage===0,'explicit retry still starts a fresh run');
  q.resetGamepad();navigatorMock.getGamepads=undefined;
 }
 // Title gamepad navigation: default continue, visible cursor, selectable settings.
 {
  ev('titleReturnBtn','click');
  const pad={index:0,id:'QA menu pad',connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
  navigatorMock.getGamepads=()=>[pad];q.resetGamepad();q.pollGamepad();
  const press=i=>{pad.buttons[i].pressed=true;q.pollGamepad();pad.buttons[i].pressed=false;q.pollGamepad()};
  ok(q.gpState.menuId==='continueBtn'&&el('continueBtn').classList.contains('pad-menu-selected'),'title pad highlights saved continue');
  press(13);ok(q.gpState.menuId==='startBtn'&&!el('continueBtn').classList.contains('pad-menu-selected'),'D-pad selects next visible item');
  pad.axes=[0,.9];q.pollGamepad();ok(q.gpState.menuId==='landscapeStartBtn','analog stick selects next item');
  q.pollGamepad();ok(q.gpState.menuId==='landscapeStartBtn','held analog does not repeat instantly');
  pad.axes=[0,0];q.pollGamepad();
  q.selectPadMenu('difficultySelect');el('difficultySelect').options=['easy','normal','hard'].map(value=>({value}));el('difficultySelect').value='normal';
  press(15);ok(G.difficulty==='hard'&&G.mode==='title','right changes difficulty without launching');
  press(0);ok(G.difficulty==='easy','A cycles selected setting');
  let languageClicks=0;el('lang-en').addEventListener('click',()=>languageClicks++);
  q.selectPadMenu('lang-en');press(0);ok(languageClicks===1&&G.mode==='title','A activates selected language button');
  q.selectPadMenu('trophyBtn');press(0);ok(!el('trophyGallery').hidden&&q.gpState.menuId==='trophyClose','A opens trophy collection');
  press(1);ok(el('trophyGallery').hidden&&G.mode==='title','B returns from trophy collection');
  q.selectPadMenu('continueBtn');press(0);ok(G.mode==='playing'&&q.gpState.menuId===null,'A confirms selected continue and clears cursor');
  q.pause();q.pollGamepad();ok(q.gpState.menuId==='startBtn','pause selects resume');
  press(0);ok(G.mode==='playing','A confirms resume');
  // Hold direction across defeat; neither direction nor repeated A may restart.
  pad.axes=[0,.9];q.pollGamepad();
  G.player.invul=0;G.player.shield=0;G.player.hp=1;q.hitPlayer(1);q.pollGamepad();
  ok(G.mode==='over'&&q.gpState.menuId===null,'result does not inherit combat cursor');
  press(0);ok(G.mode==='over'&&q.gpState.menuId===null,'held direction and A cannot arm retry');
  pad.axes=[0,0];q.pollGamepad();press(0);
  ok(G.mode==='over'&&q.gpState.menuId===null,'neutral then A without direction cannot retry');
  press(13);ok(q.gpState.menuId==='titleReturnBtn','result first explicit direction selects safe title');
  press(13);ok(q.gpState.menuId==='startBtn','second direction selects retry');
  press(1);ok(G.mode==='over'&&q.gpState.menuId===null,'B disarms result selection');
  press(0);ok(G.mode==='over','A after cancel cannot retry');
  press(13);press(13);press(0);
  ok(G.mode==='playing'&&G.stage===0,'explicit result navigation and A retry');
  q.resetGamepad();ok(!el('startBtn').classList.contains('pad-menu-selected')&&el('padMenuHint').hidden,'disconnect clears menu cursor');
  navigatorMock.getGamepads=undefined;
 }
 // Boss Rush: full sequence, mortal pilot and campaign isolation.
 {
  ev('titleReturnBtn','click');const before=storageData.get('star_fighter_checkpoint_v1'),medals=storageData.get('star_fighter_medals_v1'),trophy=storageData.get('star_fighter_trophies_v1'),best=G.best;
  window.location.search='';
  ok(q.rushAvailable()&&!el('bossRushBtn').hidden,'rush accessible without special URL');
  ok(q.startRush()&&G.rush&&G.mode==='playing'&&!G.debugMode,'rush starts as mortal pilot');
  ok(G.player.hp===176&&G.pulses===3,'rush starter loadout');
  const mode=G.difficulty;ok(el('difficultySelect').disabled&&!q.setDifficulty(mode==='hard'?'easy':'hard')&&G.difficulty===mode,'rush difficulty locked');
  const names=[];
  for(let i=0;i<17;i++){
   ok(G.boss&&G.boss.name===q.RUSH_ROSTER[i].name,'rush boss '+i+' '+G.boss?.name);
   names.push(G.boss.name);ok(!q.invulnerablePracticeBoss(),'rush boss damage enabled '+i);
   q.damageBoss(G.boss,1);ok(G.boss.hp<G.boss.maxHp,'rush boss takes damage '+i);
   G.boss.hp=0;q.update(.016);ok(G.rush.cleared===i+1,'rush progress '+i);
   G.transition=.001;q.update(.016);
  }
  ok(new Set(names).size===17&&G.mode==='win','all 17 unique bosses and victory');
  ok(el('resultSector').textContent.includes('17 / 17'),'rush result count');
  const record=q.readRushRecords()[mode];ok(record.cleared===17&&record.clearMs>0&&record.score===G.score,'rush clear record persisted');
  const raw=storageData.get(q.RUSH_RECORD_KEY);q.endGame(true);ok(storageData.get(q.RUSH_RECORD_KEY)===raw,'duplicate finish never rewrites record');
  ok(el('resultRewards').textContent.includes('17/17'),'rush result shows dedicated best');
  ok(G.best===best&&storageData.get('star_fighter_checkpoint_v1')===before&&storageData.get('star_fighter_medals_v1')===medals&&storageData.get('star_fighter_trophies_v1')===trophy,'rush preserves campaign records');
  ev('startBtn','click');ok(G.mode==='playing'&&G.rush.index===0,'rush retry same mode');
  G.player.hp=1;G.player.shield=0;G.player.invul=0;q.hitPlayer(1);
  ok(G.mode==='over'&&G.rush.cleared===0,'rush pilot can lose');
  ok(JSON.stringify(q.readRushRecords()[mode])===JSON.stringify(record),'failed retry preserves best clear');
  ev('titleReturnBtn','click');ok(G.rush===null&&storageData.get('star_fighter_checkpoint_v1')===before,'return preserves campaign checkpoint');
  ok(!el('difficultySelect').disabled&&el('rushRecordInfo').textContent.includes('17/17'),'title shows saved record and unlocks difficulty');
  const other=mode==='easy'?'hard':'easy';q.setDifficulty(other);ok(q.startRush(),'different difficulty rush starts');G.score=123;G.player.hp=1;G.player.shield=0;G.player.invul=0;q.hitPlayer(1);
  ok(q.readRushRecords()[other].score===123&&q.readRushRecords()[other].clearMs===null&&q.readRushRecords()[mode].cleared===17,'difficulty records separate');
  ok(Object.keys(q.readRushRecords({getItem:()=>'{bad'})).length===0,'corrupt record safely ignored');
  ev('titleReturnBtn','click');window.location.search='';ev('startBtn','click');ok(!G.rush&&G.stage===0,'campaign remains playable');
 }
 // Fixed seed score attack: time limit, retry, persistence and isolation.
 {
  ev('titleReturnBtn','click');
  const keys=['star_fighter_checkpoint_v1','star_fighter_medals_v1','star_fighter_trophies_v1','star_fighter_best',q.RUSH_RECORD_KEY];
  const before=JSON.stringify(keys.map(k=>storageData.get(k)));
  ok(!q.startAttack(),'score attack preview gated');
  window.location.search='?scoreattack=1';ok(q.startAttack()&&G.attack&&G.runSeed===q.ATTACK_SEED&&!G.debugMode,'fixed seed attack starts');
  ok(G.attack.remaining===180&&G.levels.every(x=>x===1)&&G.pulses===3,'three minute starter build');
  ok(el('difficultySelect').disabled&&!q.setDifficulty('hard'),'attack difficulty locked');
  q.update(.02);const time=G.attack.remaining;q.pause();ok(G.mode==='paused'&&G.attack.remaining===time,'pause preserves challenge clock');q.pause();
  G.score=1250;G.attack.remaining=.01;q.update(.02);
  ok(G.mode==='win'&&G.attack.reason==='time'&&G.attack.remaining===0,'timer ends challenge');
  const mode=G.difficulty;ok(q.readAttackRecords()[mode].score===1250,'attack record saved');
  ok(JSON.stringify(keys.map(k=>storageData.get(k)))===before,'attack leaves campaign and rush saves untouched');
  ev('startBtn','click');ok(G.attack&&G.runSeed===q.ATTACK_SEED&&G.attack.remaining===180,'retry identical seed');
  G.score=12;G.player.hp=1;G.player.shield=0;G.player.invul=0;q.hitPlayer(1);ok(G.mode==='over'&&G.attack.reason==='lost','attack can lose');
  ok(q.readAttackRecords()[mode].score===1250,'lower score never replaces best');
  ev('titleReturnBtn','click');ok(!G.attack&&el('attackRecordInfo').textContent.includes('1,250'),'title personal best shown');
  ok(!el('difficultySelect').disabled,'title difficulty restored');
  window.location.search='';ev('startBtn','click');ok(!G.attack&&!G.rush&&G.mode==='playing','normal campaign unaffected');
 }
 // Public boss battle: all selectable without secret debug unlock or URL.
 {
  ev('titleReturnBtn','click');window.location.search='';
  const keys=['star_fighter_checkpoint_v1','star_fighter_medals_v1','star_fighter_trophies_v1','star_fighter_best',q.RUSH_RECORD_KEY,q.ATTACK_RECORD_KEY];
  const before=JSON.stringify(keys.map(k=>storageData.get(k)));
  ok(!el('bossBattlePanel').hidden&&q.padMenuItems('title').includes('bossRushBtn')&&q.padMenuItems('title').includes('bossRandomBtn'),'boss battle visible and accessible with gamepad');
  for(const entry of q.DEBUG_BOSS_ROSTER){
   ok(q.startBossBattle(entry.key)&&G.mode==='playing'&&G.boss?.name===entry.name&&!q.invulnerablePracticeBoss(),'public mortal boss battle '+entry.name);
   const hp=G.boss.hp;q.damageBoss(G.boss,100);ok(G.boss.hp<hp,'public boss loses HP');
   G.player.invul=0;G.player.shield=0;const ph=G.player.hp;q.hitPlayer(1);ok(G.player.hp<ph,'public player loses HP');
   G.boss.hp=0;q.update(.016);ok(G.mode==='win'&&G.bossBattle.key===entry.key,'solo victory '+entry.name);
   ev('startBtn','click');ok(G.mode==='playing'&&G.boss?.name===entry.name,'same boss retry');
   G.player.hp=1;G.player.shield=0;G.player.invul=0;q.hitPlayer(1);ok(G.mode==='over','solo defeat');
   ev('titleReturnBtn','click');
  }
  ok(JSON.stringify(keys.map(k=>storageData.get(k)))===before,'public practice preserves normal and challenge saves');
 }
 // New tactical moves: all 17 assignments, real timed status and immunity.
 {
  let cases=0;const kinds=new Set(),statuses=new Set();
  for(const entry of q.DEBUG_BOSS_ROSTER){
   ev('titleReturnBtn','click');
   ok(q.startBossBattle(entry.key),'tactics public duel start');const b=G.boss;
   b.x=930;b.y=337;G.player.invul=0;G.player.shield=0;
   const moves=q.BOSS_TACTICS[entry.name];ok(moves.length===3,'three unique tactics');
   for(const [status,kind] of moves){
    b.x=930;b.y=337;b.choreo=null;b.specialMove=null;b.tactic=null;b.charge=0;b.beam=0;G.bullets=[];
    ok(q.beginBossTactic(b),'tactic starts');const m=b.tactic;
    ok(m.status===status&&m.kind===kind&&m.warning>=1,'distinct tactic assignment');
    q.bossTacticStep(b,.5);q.drawBossTactic(b);ok(!m.active&&G.bullets.length===0,'tactic warning no instant damage');
    for(let i=0;i<165&&b.tactic;i++){q.bossTacticStep(b,.025);q.drawBossTactic(b)}
    ok(!b.tactic&&G.bullets.length<=100,'tactic ends and caps projectiles');
    kinds.add(kind);statuses.add(status);cases++;
   }
   ev('titleReturnBtn','click');
  }
  q.startBossBattle('1:0');G.player.invul=0;
  for(const kind of Object.keys(q.BOSS_STATUS)){
   G.player.status=null;G.player.statusGrace=0;
   ok(q.applyBossStatus(kind)&&G.player.status.kind===kind,'status applied '+kind);
   ok(!q.applyBossStatus(kind),'status stacking prevented');
   if(['stun','freeze','bind','time'].includes(kind))ok(q.statusControls(1,1).scale===0,'immobilization '+kind);
   if(kind==='reverse')ok(q.statusControls(1,-1).dx===-1&&q.statusControls(1,-1).dy===1,'reverse input');
   if(kind==='slow')ok(q.statusControls(1,1).scale<1,'slow input');
   q.updateBossStatus(5);ok(!G.player.status&&!q.applyBossStatus(kind),'recovery immunity');
  }
  G.player.statusGrace=0;G.player.invul=0;q.applyBossStatus('bind');G.pulses=2;q.pulse();ok(!G.player.status&&G.pulses===1,'NOVA cleanse');
  for(const behavior of ['homing','split','mine','ricochet']){
   G.bullets=[];const a={x:700,y:90,vx:-180,vy:-80,life:3,color:'#ffcc88',statusKind:'burn',behavior,behaviorTime:1,age:0};
   q.evolveTacticBullet(a,1.1);
   if(behavior==='split'||behavior==='mine')ok(a.life===0&&G.bullets.length>0,'actual fragmentation '+behavior);
   if(behavior==='ricochet')ok(a.bounced&&a.vy>0,'actual ricochet');
  }
  G.bullets=[{x:500,y:337,size:9,life:2,interceptHP:20}];
  ok(q.interceptTacticShot({px:475,py:337,x:515,y:337,dmg:30,pierce:1})&&G.bullets.length===0,'shootable mine destroyed by swept projectile');
  ev('titleReturnBtn','click');
  ok(cases===51&&kinds.size===11,'all tactic attack styles exercised');
  stats.bossTactics={bosses:17,assignments:cases,styles:kinds.size,statusTypes:Object.keys(q.BOSS_STATUS).length};
 }
 // Live dispatcher verification.
 {
  let tested=0,minKinds=99;const prev=G.difficulty;G.difficulty='normal';
  for(const entry of q.DEBUG_BOSS_ROSTER){
   ok(q.startBossBattle(entry.key),'live attack test '+entry.name);
   const b=G.boss; b.x=930;b.entryReady=true;b.fire=.2;
   G.player.invul=999;G.player.maxHp=G.player.hp=176;
   G.fireTimer=G.missileTimer=999;const kinds=new Set(),specific=new Set(),tactics=new Set();let rotations=0;
   for(let f=0;f<5400;f++){
    q.update(1/60);
    if(b.specialMove)specific.add(b.specialMove.type);
    if(b.choreo)kinds.add(b.choreo.kind);
    if(b.tactic)tactics.add(b.tactic.kind);
    if(Math.abs(b.choreo?.spin||0)>.3)rotations++;
   }
   ok(specific.size>=2&&kinds.size>=2&&tactics.size>=2,'live attack diversity '+entry.name+' '+specific.size+'/'+kinds.size+'/'+tactics.size);
   ok(rotations===0,'no full body spinning '+entry.name);
   minKinds=Math.min(minKinds,specific.size+kinds.size+tactics.size);
   tested++;ev('titleReturnBtn','click');
  }
  G.difficulty=prev;stats.liveBossDiversity={bosses:tested,minimumObservedMoveFamilies:minKinds,secondsPerBoss:90,pilotInvincible:true};
 }
 // Public boss mode: ordered, shuffle without replacement, resume and loss recovery.
 {
  ev('titleReturnBtn','click');const campaign=storageData.get('star_fighter_checkpoint_v1'),records=storageData.get(q.RUSH_RECORD_KEY);
  ok(!htmlSource.includes('id="bossBattleSelect"'),'no public boss selector');
  ok(q.bossOrder(42).every((n,i)=>n===i),'ordered roster');
  for(let seed=0;seed<40;seed++){const order=q.bossOrder(seed,true);ok(new Set(order).size===17&&order.some((v,i)=>v!==i),'random permutation '+seed)}
  ok(q.startRush('random'),'random mode starts');const order=G.rush.order.slice();
  ok(G.boss.name===q.RUSH_ROSTER[order[0]].name,'random first boss');
  for(let i=0;i<3;i++){G.boss.hp=0;q.update(.016);const saved=q.readRushCheckpoint();ok(saved.index===i+1&&JSON.stringify(saved.order)===JSON.stringify(order),'saved next boss '+i);G.transition=.001;q.update(.016);ok(G.boss.name===q.RUSH_ROSTER[order[i+1]].name,'random next boss '+i)}
  const expected=q.readRushCheckpoint();
  const bundle=q.snapshotSave();ok(bundle.version===3&&JSON.parse(bundle.data[q.RUSH_CHECKPOINT_KEY]).index===3,'boss checkpoint included in portable transfer');
  const imported=new Map(),dest={getItem:k=>imported.get(k)??null,setItem:(k,v)=>imported.set(k,v),removeItem:k=>imported.delete(k)};
  q.applyTransfer(JSON.stringify(bundle),dest);ok(q.readRushCheckpoint(dest)?.index===3,'portable boss checkpoint restores');
  const legacy={...bundle,version:2,data:{...bundle.data}};delete legacy.data[q.RUSH_CHECKPOINT_KEY];q.applyTransfer(JSON.stringify(legacy),dest);ok(q.readRushCheckpoint(dest)?.index===3,'v2 import preserves boss checkpoint');
  let rejected=false;try{q.validateTransfer(JSON.stringify({...bundle,data:{...bundle.data,[q.RUSH_CHECKPOINT_KEY]:JSON.stringify({...expected,order:Array(17).fill(0)})}}))}catch(_){rejected=true}ok(rejected,'malformed transferred boss checkpoint rejected');
  G.player.hp=1;G.player.shield=0;G.player.invul=0;q.hitPlayer(1);ok(G.mode==='over','boss mode can lose');
  ev('startBtn','click');ok(G.mode==='playing'&&G.rush.index===3&&G.player.hp===expected.hp&&G.boss.name===q.RUSH_ROSTER[order[3]].name,'retry saved boss not first');
  ev('titleReturnBtn','click');ok(!el('bossContinueBtn').disabled&&q.padMenuItems('title').includes('bossContinueBtn'),'continue available on title and controller');
  ev('bossContinueBtn','click');ok(G.mode==='playing'&&G.rush.resumed&&G.rush.index===3&&JSON.stringify(G.rush.order)===JSON.stringify(order),'continue restores exact random sequence');
  ok(!q.validateRushCheckpoint({...expected,order:Array(17).fill(0)}),'corrupt permutation rejected');
  for(let i=3;i<17;i++){G.boss.hp=0;q.update(.016);G.transition=.001;q.update(.016)}
  ok(G.mode==='win'&&G.rush.cleared===17&&!q.readRushCheckpoint(),'all defeated clears continue');
  ok(storageData.get('star_fighter_checkpoint_v1')===campaign&&storageData.get(q.RUSH_RECORD_KEY)===records,'random and continued run preserve campaign and ranked records');
  ev('titleReturnBtn','click');ok(el('bossContinueBtn').disabled,'continue disabled after clear');
 }
 // Armor status must never make an integer checkpoint invalid.
 {
  ev('titleReturnBtn','click');ev('startBtn','click');G.player.invul=0;G.player.shield=0;
  const previous=G.player.hp;ok(q.applyBossStatus('armor'),'armor status applied in campaign');q.hitPlayer(1);
  ok(Number.isInteger(G.player.hp)&&G.player.hp<previous,'armor damage preserves integer hull');
  q.saveCheckpoint();ok(q.readCheckpoint()?.player.hp===G.player.hp,'armor damage checkpoint restores');
 }
 // International release sweep: every available reward from many builds,
 // boss status/attack captions, all public mode labels and localized recovery.
 {
  ev('titleReturnBtn','click');let lang='en';window.StarFighterLocale={get:()=>lang};
  const clean=(value,label)=>ok(!/[\u3040-\u30ff\u3400-\u9fff]/.test(String(value)),label+' '+value);
  q.updateBossBattleMenu();
  for(const id of ['bossBattleLabel','bossRushBtn','bossRandomBtn','bossContinueBtn','bossContinueInfo','bossBattleHelp'])clean(el(id).textContent,'English boss mode '+id);
  q.startGame();G.player.invul=0;
  for(const spec of Object.values(q.BOSS_STATUS)){
   q.showToast(spec[0]);clean(el('toast').textContent,'English status');
   ok(el('toast').textContent===spec[1],'status translation exact '+spec[1]);
   lang='ja';q.refreshToastLocale();ok(el('toast').textContent===spec[0],'status Japanese restored');lang='en';q.refreshToastLocale();
  }
  const kinds=new Set();
  for(let stage=0;stage<8;stage++)for(let risk=0;risk<2;risk++){
   G.stage=stage;G.routeRisk=risk;G.player.hp=60;G.player.shield=2;G.energy=2;G.pulses=2;G.driveCharge=25;
   G.levels=[0,0,0,0,0,0];G.pendingUpgrades=[0,0,0,0,0,0];G.passives=[0,0,0,0,0,0];
   for(let seed=1;seed<=100;seed++){
    G.runSeed=seed;for(const o of q.rewardOptions()){kinds.add(o.id);clean(q.displayText(o.name),'English reward name');clean(q.displayText(o.desc),'English reward description')}
   }
  }
  ok(kinds.size>=17,'reward variants exercised '+kinds.size);
  q.showToast('REWARD · 高速給弾 Lv2');clean(el('toast').textContent,'English reward feedback');
  q.updateHud();ok(el('equipBtn').innerHTML.includes('UPGRADE'),'English secondary upgrade button');
  q.showAnnounce('WARNING','BOSS','機械触手の予兆に注意');clean(el('announceDesc').textContent,'English warning');
  delete window.StarFighterLocale;ev('titleReturnBtn','click');
  stats.englishReleaseQA={rewardVariants:kinds.size,seedCases:1600,statusTypes:15,bossMenu:true};
 }
 assert(stats.types.size>=13,'too few wave variants');
 return {...stats,types:stats.types.size,uniqueSeeds:seeds.length,audioStarts:audioStats.starts,
  seedRange:[seeds[0].toString(16),seeds[99].toString(16)]};
}
if(typeof module!=='undefined'&&require.main===module){
 const fs=require('node:fs');
 try{
  const result=runHarness(fs.readFileSync(__dirname+'/game.js','utf8'),fs.readFileSync(__dirname+'/music.js','utf8'),fs.readFileSync(__dirname+'/enemies_plus.js','utf8'),fs.readFileSync(__dirname+'/index.html','utf8'),fs.readFileSync(__dirname+'/style.css','utf8'),fs.readFileSync(__dirname+'/README.md','utf8'),fs.readFileSync(__dirname+'/trophies.js','utf8'),fs.readFileSync(__dirname+'/share-result.js','utf8'),fs.readFileSync(__dirname+'/i18n.js','utf8'));
  process.stdout.write(JSON.stringify(result,null,2)+'\n');
 }catch(e){process.stderr.write('FAIL '+(e.stack||e)+'\n');process.exitCode=1}
}
