/* STAR FIGHTER — locale groundwork for international distribution.
   Preserve the existing Japanese game by default. */
(()=>{
 'use strict';
 const KEY='star_fighter_locale_v1';
 const root=document.documentElement;
 const $=selector=>document.querySelector(selector);
 const dictionary={
  'ja':{},
  'en':{
   saveTransferHelp:'Export a JSON file to move campaign progress, boss-mode checkpoints, records and settings to another device or Windows edition. Import replaces included progress and keeps a pre-import backup.',
   saveExport:'Export save',savePrevious:'Export pre-import backup',saveImportLabel:'Import save',
   pageTitle:'STAR FIGHTER | Side-scrolling arcade shooter',
   saveHelp:'Saves: Checkpoints, medals and trophies are stored in this browser. Clearing site data or moving to another device may remove or leave behind your progress.',
   resultEquipment:"Equipment",
   resultAbilities:"Abilities",
   resultRoute:"Route",
   resultReward:"Rewards",
   seedReplay:"Replay same seed ↻",
   novaButton:"NOVA",
   deviceNote:"PC / MOBILE · Portrait & landscape",
   inputNote:"Auto-fire · Left touchpad",
   shareHeading:"X post preview",
   shareHelp:"On mobile, choose X in the share menu. On PC, copy the image and paste it into your post, or save and attach it. You confirm the post yourself.",
   shareX:"📸 Share image + text on X",
   weapon0:"Movement speed",
   weapon1:"Spread shot",
   weapon2:"Piercing laser",
   weapon3:"Homing missile",
   weapon4:"Wingman",
   weapon5:"Barrier",
   trophyTitle:"Trophy collection",
   trophyClose:"Close ×",
   trophyCategoryLabel:"Category",
   trophyStatusLabel:"Status",
   trophySearchLabel:"Search",
   trophyAllGroups:"All 30 categories",
   trophyAll:"All",
   trophyEarned:"Earned",
   trophyLocked:"Locked",
   trophyExplain:"30 categories × 10 tiers. Unlock automatically through normal play. Invincible debug mode does not count. Trophies are cosmetic only.",
   debugModeLabel:"Mode",
   debugStageLabel:"Sector",
   debugRouteLabel:"Route",
   debugBossLabel:"Boss",
   debugStageMode:"Sector run",
   debugBossMode:"Boss duel",
   debugSupply:"Supply",
   debugRisk:"High risk",
   debugExplanation:"Choose any of 17 bosses for an immediate duel. Both your ship and the boss are invincible. Practice repeated attacks and phases. Pause to resume, restart or choose another boss. Normal records are unaffected.",
   debugBoss0:"01 · BATTLE CRUISER",
   debugBoss1:"02 · KRAKEN ENGINE",
   debugBoss2:"02 · FORTRESS CORE",
   debugBoss3:"03 · ABYSS TITAN",
   debugBoss4:"03 · IRON TYRANT",
   debugBoss5:"04 · MOLTEN CRAB",
   debugBoss6:"04 · SCORPION DREAD",
   debugBoss7:"04 · SOLAR WYRM",
   debugBoss8:"05 · FROST MAMMOTH",
   debugBoss9:"05 · TURTLE BULWARK",
   debugBoss10:"05 · GLACIAL LEVIATHAN",
   debugBoss11:"06 · RELIC CENTIPEDE",
   debugBoss12:"06 · OBSIDIAN WARDEN",
   debugBoss13:"07 · AETHER JELLYFISH",
   debugBoss14:"07 · RIFT MEDUSA",
   debugBoss15:"08 · HORIZON ARK",
   debugBoss16:"08 · SINGULARITY EMPEROR",
   lang:'English',
rewardChoose:"Choose one reward",
rewardNext:"Then choose your next route",
rewardTake1:"1 · Claim ▶",
rewardTake2:"2 · Claim ▶",
rewardTake3:"3 · Claim ▶",
rewardHelp:"Tap to choose / PC: 1, 2, 3 or ← → and Enter",
routeHelpTop:"Changes the next battle and rewards",
routeUpper:"Upper route",
routeLower:"Lower route",
routeGo:"Take this route ▶",
routeHelp:"PC: 1 / 2 · Mobile: tap to choose",
   localeLabel:'Language',difficulty:'Difficulty',easy:'Easy',normal:'Normal',hard:'Hard',
   title:'⌂ Title',help:'Controls ?',swipe:'Swipe to maneuver precisely',
   quickHint:'Move with left pad; weapons auto-fire. NOVA and upgrade buttons are on the right.\nChoose rewards and routes mid-flight by moving vertically.\nChange Easy / Normal / Hard at any time above.',
   firstStart:'Launch in portrait',landscapeStart:'Launch in landscape',
   paused:'Paused',resume:'Resume',clear:'All 8 sectors cleared',over:'Mission failed',
   playAgain:'Deploy again',introWin:'You saved the galaxy!',
   introOver:'Suit up and beat your previous record.',
   titleSubtitle:'Side-scrolling arcade shooter',
   titleIntro:'Fast-paced battles, evolving weapons, giant mechanical bosses.\nPilot your fighter to victory.',
   sharing:'X share example',copyText:'Copy text',copyImage:'Copy image',saveImage:'Save PNG',
   trophy:'Trophy collection',medals:'Medals',gameTips:'How to play',
   debug:'DEBUG MODE — Invincible; scores not saved',
   guide1:'Move: left touchpad, or WASD / arrow keys. Weapons fire automatically.',
   guide2:'Upgrade: Collect capsules to advance the six-color power meter. Press Upgrade to activate the highlighted item.',
   guide3:'NOVA: Right button or Space on PC. Recharges once every 60 seconds.',
   guide4:'After each boss: Choose one of three rewards and one of two routes by moving your fighter vertically.',
   guide5:'PC: Press Z to upgrade, P to pause. No manual slot selection.',
   guide6:'The campaign starts at 120 hull. At 0 hull, the run ends. Destroy enemies to level up and increase maximum hull. There are no spare lives.',
   guide7:'Gamepad: Left stick / D-pad to move, A to upgrade, B for NOVA, START to start, pause or resume. On title/pause menus, use D-pad or left stick to select, A to confirm, B to go back. Left/right changes the selected setting. START resumes a saved run if available. On results, release the direction, select an item with the D-pad or stick, then press A. Repeated A alone never restarts.',
   guide8:'Difficulty: Switch Easy / Normal / Hard during the campaign, including boss fights. Boss Mode and Score Attack lock difficulty for each run.',
   bossGuide:'Boss Mode: start from the first boss, play all 17 in random order, or resume your saved encounter. Checkpoints are separate from the campaign.',
   statusGuide:'Status attacks: watch the telegraphs. NOVA clears most status effects, except NOVA lock. Recovery grants brief immunity to further status effects.'
  }
 };
 let locale='ja';
 try{if(localStorage.getItem(KEY)==='en')locale='en'}catch(_){}
 const originals=new Map();
 const originalHtml=new Map();
 const originalAttrs=new Map();
 const staticAttrs=[['.language-choice','aria-label','Language'],['#routeMap','aria-label','Route map: current and next destinations'],["meta[name=\"description\"]","content","STAR FIGHTER — an original side-scrolling arcade shooter with 8 stages, 17 boss variants and weapon upgrades. Play on PC or mobile."],["#rewardPanel","aria-label","Choose a sector clear reward"],["#routePanel","aria-label","Choose next route"],["#routeSeed","aria-label","Current run seed"],["#debugPanel","aria-label","Hidden debug menu"],["#debugPlayMode","aria-label","Debug practice mode"],["#debugStage","aria-label","Starting sector"],["#debugRoute","aria-label","Starting route"],["#debugBoss","aria-label","Choose practice boss"],["#debugTrigger","aria-label","STAR FIGHTER logo"],["#trophyGallery","aria-label","Collection of 300 trophies"],["#trophyClose","aria-label","Close trophy collection"],["#trophySearch","aria-label","Search trophies"],["#trophySearch","placeholder","Name or condition"],["#difficultySelect","aria-label","Choose difficulty at any time"],["#touchPad","aria-label","Relative movement touchpad"],["#game","aria-label","Side-scrolling shooter"],["#seedInput","placeholder","Random"],["#seedInput","aria-label","Replay seed; leave blank for random"],["#medalBtn","aria-label","Cycle unlocked medals"],["#trophyBtn","aria-label","Open all 300 trophies"],["#runResult","aria-label","Run summary"],["#sfSharePanel","aria-label","Result screenshot and X sharing"],["#actionPanel","aria-label","Combat controls"]];
 const staticText=[
  ['title','pageTitle'],
  ['#saveHelp','saveHelp'],['#bossGuide','bossGuide'],['#statusGuide','statusGuide'],
  ['#saveTransferHelp','saveTransferHelp'],['#saveExport','saveExport'],['#savePrevious','savePrevious'],['#saveImportLabel','saveImportLabel'],
[".reward-heading > strong","rewardChoose"],
[".reward-heading > span:not(.passive-owned)","rewardNext"],
["#rewardCard0 > em","rewardTake1"],
["#rewardCard1 > em","rewardTake2"],
["#rewardCard2 > em","rewardTake3"],
[".reward-help","rewardHelp"],
[".route-head > small","routeHelpTop"],
["#routeSafe .route-tier","routeUpper"],
["#routeRisk .route-tier","routeLower"],
["#routeSafe .route-go","routeGo"],
["#routeRisk .route-go","routeGo"],
[".route-help","routeHelp"],
  ["#debugPanel label[for=\"debugPlayMode\"]","debugModeLabel"],
  ["#debugPanel label[for=\"debugStage\"]","debugStageLabel"],
  ["#debugPanel label[for=\"debugRoute\"]","debugRouteLabel"],
  ["#debugPanel label[for=\"debugBoss\"]","debugBossLabel"],
  ["#debugPlayMode option[value=\"stage\"]","debugStageMode"],
  ["#debugPlayMode option[value=\"boss\"]","debugBossMode"],
  ["#debugRoute option[value=\"0\"]","debugSupply"],
  ["#debugRoute option[value=\"1\"]","debugRisk"],
  ["#debugPanel > small","debugExplanation"],
  ["#debugBoss option[value=\"0:0\"]","debugBoss0"],
  ["#debugBoss option[value=\"1:0\"]","debugBoss1"],
  ["#debugBoss option[value=\"1:1\"]","debugBoss2"],
  ["#debugBoss option[value=\"2:0\"]","debugBoss3"],
  ["#debugBoss option[value=\"2:1\"]","debugBoss4"],
  ["#debugBoss option[value=\"3:0\"]","debugBoss5"],
  ["#debugBoss option[value=\"3:2\"]","debugBoss6"],
  ["#debugBoss option[value=\"3:1\"]","debugBoss7"],
  ["#debugBoss option[value=\"4:0\"]","debugBoss8"],
  ["#debugBoss option[value=\"4:2\"]","debugBoss9"],
  ["#debugBoss option[value=\"4:1\"]","debugBoss10"],
  ["#debugBoss option[value=\"5:0\"]","debugBoss11"],
  ["#debugBoss option[value=\"5:1\"]","debugBoss12"],
  ["#debugBoss option[value=\"6:0\"]","debugBoss13"],
  ["#debugBoss option[value=\"6:1\"]","debugBoss14"],
  ["#debugBoss option[value=\"7:0\"]","debugBoss15"],
  ["#debugBoss option[value=\"7:1\"]","debugBoss16"],
  ["#trophyTitle","trophyTitle"],
  ["#trophyClose","trophyClose"],
  ["#trophyCategoryLabel","trophyCategoryLabel"],
  ["#trophyStatusLabel","trophyStatusLabel"],
  ["#trophySearchLabel","trophySearchLabel"],
  ["#trophyCategory option[value=\"all\"]","trophyAllGroups"],
  ["#trophyStatus option[value=\"all\"]","trophyAll"],
  ["#trophyStatus option[value=\"earned\"]","trophyEarned"],
  ["#trophyStatus option[value=\"locked\"]","trophyLocked"],
  [".trophy-explain","trophyExplain"],
  ["#resultEquipmentLabel","resultEquipment"],
  ["#resultAbilitiesLabel","resultAbilities"],
  ["#resultRouteLabel","resultRoute"],
  ["#resultRewardLabel","resultReward"],
  ["#seedReplay","seedReplay"],
  ["#sidePulseBtn > span","novaButton"],
  [".bottom-note > span:nth-child(2)","deviceNote"],
  [".bottom-note > span:nth-child(4)","inputNote"],
  [".sf-share-heading","shareHeading"],
  [".sf-share-help","shareHelp"],
  [".upgrade[data-up=\"0\"] > small","weapon0"],
  [".upgrade[data-up=\"1\"] > small","weapon1"],
  [".upgrade[data-up=\"2\"] > small","weapon2"],
  [".upgrade[data-up=\"3\"] > small","weapon3"],
  [".upgrade[data-up=\"4\"] > small","weapon4"],
  [".upgrade[data-up=\"5\"] > small","weapon5"],
  ['.difficulty-choice > span','difficulty'],
  ['#difficultySelect option[value="easy"]','easy'],
  ['#difficultySelect option[value="normal"]','normal'],
  ['#difficultySelect option[value="hard"]','hard'],
  ['#titleReturnBtn','title'],
  ['#helpBtn','help'],
  ['.touch-pad-center small','swipe'],
  ['#sfShareSampleBtn','sharing'],
  ['#sfShareDownload','saveImage'],
  ['#sfShareImageCopy','copyImage'],
  ['#sfShareCopy','copyText'],
  ['#debugPanel > strong','debug'],
  ['.quick-help summary','gameTips'],
  ['.quick-help-body p:nth-child(1)','guide1'],
  ['.quick-help-body p:nth-child(2)','guide2'],
  ['.quick-help-body p:nth-child(3)','guide3'],
  ['.quick-help-body p:nth-child(4)','guide4'],
  ['.quick-help-body p:nth-child(5)','guide5'],
  ['.quick-help-body p:nth-child(6)','guide6'],
  ['.quick-help-body p:nth-child(7)','guide7'],
  ['.quick-help-body p:nth-child(8)','guide8']
 ];
 function t(key){return dictionary[locale]?.[key]||dictionary.en[key]||key}
 function apply(){
  root.lang=locale;
  for(const code of ['ja','en']){
   const button=$('#lang-'+code);
   if(button)button.setAttribute('aria-pressed',String(code===locale));
  }
  for(const [selector,key] of staticText){
   const node=$(selector);if(!node)continue;
   if(!originals.has(node))originals.set(node,node.textContent);
   const result=locale==='en'?t(key):originals.get(node);
   if(node.textContent!==result)node.textContent=result;
  }
  for(const [selector,attribute,english] of staticAttrs){
   const node=$(selector);if(!node)continue;
   if(!originalAttrs.has(node))originalAttrs.set(node,new Map());
   const values=originalAttrs.get(node);
   if(!values.has(attribute))values.set(attribute,node.getAttribute(attribute));
   const value=locale==='en'?english:values.get(attribute);
   if(value===null)node.removeAttribute(attribute);else if(node.getAttribute(attribute)!==value)node.setAttribute(attribute,value);
  }
  const hint=$('.quick-hint');if(hint){
   if(!originalHtml.has(hint))originalHtml.set(hint,hint.innerHTML);
   if(locale==='en'){hint.textContent=t('quickHint');hint.style.whiteSpace='pre-line'}
   else {hint.innerHTML=originalHtml.get(hint);hint.style.whiteSpace='normal'}
  }
  const start=$('#landscapeStartBtn');
  if(start){
   if(!originals.has(start))originals.set(start,start.innerHTML);
   if(locale==='en')start.innerHTML='Launch in landscape <span>▶</span>';
   else start.innerHTML=originals.get(start);
  }
  return locale;
 }
 function set(value){
  if(value!=='ja'&&value!=='en')return false;
  locale=value;
  try{localStorage.setItem(KEY,value)}catch(_){}
  apply();
  window.dispatchEvent(new Event('starfighter:locale'));
  return true;
 }
 for(const code of ['ja','en']){
  const button=$('#lang-'+code);
  if(button)button.addEventListener('click',()=>set(code));
 }
 apply();
 window.StarFighterLocale={get:()=>locale,set,t,apply};
})();