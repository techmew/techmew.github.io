'use strict';
/* Refined UI structural regression: verifies existing game HTML without browser/Android. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const css=fs.readFileSync(__dirname+'/ui-refresh-v124.css','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/i)?.[1];
assert.ok(script,'embedded full game is present');
new vm.Script(script,{filename:'koedama-v124-game.js'});
assert.ok(Number(html.match(/href="\.\/ui-refresh-v124\.css\?v=(\d+)"/)?.[1])>=141,'versioned ui-refresh-v124.css loads at the verified revision or newer');
assert.match(css,/KOEDAMA Refined UI v0\.10\.24/);
assert.match(css,/--bg:#edf4fa/,'light base palette');
assert.match(css,/\.modalbox\{background:#fff/,'readable game battle panel');
assert.match(html,/追加モードの要望は/);
const mainIDs=['heroCanvas','recordBtn','randomBtn','stopRecordBtn','voicePreviewBtn','waveCanvas',
 'micHint','countdown','micNotice','recordingCaution','controlCard','fightBtn','saveBtn',
 'voiceMetrics','battleMetrics','voiceRoleName','voiceRoleDesc','dnaPanel','dnaAllFeatures',
 'dnaTraits','questLine','stageHint','stageMissionHint','campaignRank','campaignXp',
 'campaignStreak','exportSaveBtn','importSaveFile','dailyBtn','dailyBox','codexGrid',
 'survivalBtn','survivalHomeStatus','survivalLocalTop5','roster','searchBtn','cancelSearchBtn',
 'serverUrl','applyServer','roomCode','createRoom','joinRoom','rankingAlias',
 'rankingRegisterBtn','rankingRefreshBtn','onlineLeaderboard','shareVoice','receiveVoice',
 'muteOpponentVoice','roomLine','readyBar','readyBtn','leaveBtn','netDot','netLabel',
 'arenaCanvas','battleSpeech','battleSpeechText','battlePanel','battleReport',
 'battleMsg','fightLog','enemyTactic','battleModal','closeBattle','audioResumeBtn',
 'battleVolume','musicVolume','voiceFxEnabled','roarEnabled','repeatSpeechBtn','rematchBtn','backBtn'];
const drawerIDs=['characterDetails','extraModes','collectionDetails','helpDetails','onlineDrawer',
 'onlineAdvanced','battleAudioSettings'];
for(const id of [...mainIDs,...drawerIDs]){
 assert.equal(html.split('id="'+id+'"').length-1,1,'game element must be unique: '+id);
}
assert.equal((html.match(/<details class="home-details"/g)||[]).length,8);
assert.equal((html.match(/<details class="battle-settings"/g)||[]).length,1);
assert.match(html,/id="fightBtn">▶ たたかう<\/button>/);
assert.match(html,/id="recordBtn">● 声でキャラをつくる<\/button>/);
assert.match(html,/id="battleMetrics"/,'five combat bars remain accessible');
assert.match(script,/const CAPTURE_MS=2000/,'fixed microphone duration');
assert.match(script,/const VOICE_EFFECTS=\[/,'28 recorded voice transformations');
for(const fn of ['analyseVoiceDNA','pcmWavDataUrl','startRecord','stopRecord',
 'playDecodedVoice','playVictoryRoar','saveCurrent','exportSave','importSave',
 'beginLiveBattle','receiveLiveTurn','drawCreature','drawVictorySequence']){
 assert.ok(script.includes('function '+fn+'(')||script.includes('async function '+fn+'('),
  'game function preserved: '+fn);
}
assert.match(html,/id="shareVoice"/);
assert.match(html,/id="receiveVoice"/);
assert.doesNotMatch(html,/id="shareVoice" disabled/,'consensual audio sharing must be available');
assert.match(script,/function sendVoiceConsent\(\)/);
assert.match(script,/function forgetRemoteVoice\(\)/);
assert.match(html,/id="roster"/,'character collection remains');
assert.match(script,/if\(won\|\|m\.live\|\|m\.mode==='COM MATCH'\)scheduleNextAfterQuote\(m\)/,'CPU continues even after loss; PvP returns to CPU');
assert.match(html,/id="survivalChallengerOptIn"/,'public matchmaking opt-in switch');
assert.match(script,/function canSearchPvP\(\)/,'CPU-only PvP matchmaking guard');
assert.match(script,/match\.resumeSurvival=interruptedSurvival/,'preserves interrupted survival');
// Reject missing closing tags and accidental nesting of primary actions in collapsed drawers.
const beforeScript=html.slice(0,html.indexOf('<script>')).replace(/<style>[\s\S]*?<\/style>/i,'');
const tags=beforeScript.match(/<\/?[a-z][^>]*>/gi)||[];
const voidTags=new Set(['meta','link','input','br','img','hr','source','area','embed','wbr','param','track','col','base']);
const stack=[],found=new Map();
for(const tag of tags){
 const mt=tag.match(/^<(\/?)([a-z0-9-]+)/i);if(!mt)continue;
 const [,closing,word]=mt,name=word.toLowerCase();
 if(!closing){
  const id=tag.match(/\bid="([^"]+)"/)?.[1];
  if(id)found.set(id,{tag:name,details:stack.filter(x=>x.name==='details').map(x=>x.id)});
  if(voidTags.has(name))continue;
  if(!tag.endsWith('/>'))stack.push({name,id});
 }else{
  if(voidTags.has(name))continue;
  const item=stack.pop();
  assert.equal(item?.name,name,'HTML closing tag must match '+tag);
 }
}
assert.deepEqual(stack.map(x=>x.name),['html','body'],'all pre-script HTML elements properly closed');
for(const id of ['heroCanvas','recordBtn','voicePreviewBtn','fightBtn','saveBtn','battleMetrics',
 'campaignRank','stageHint']){
 assert.deepEqual(found.get(id)?.details,[],'primary screen element must not be folded: '+id);
}
for(const id of ['dnaPanel','voiceMetrics'])assert.ok(found.get(id)?.details.includes('characterDetails'),'advanced audio analysis folded: '+id);
for(const id of ['dailyBox','survivalBtn'])assert.ok(found.get(id)?.details.includes('extraModes'),'other modes folded');
for(const id of ['partyPlan','cupPlayer','cupPlan','partyCompare']){
 assert.ok(found.get(id)?.details.includes('optionalBattle'),'strategy remains optional: '+id);
}
assert.match(html,/<details class="home-details" id="optionalBattle">/,'options start closed');
assert.ok(found.get('survivalChallengerOptIn')?.details.includes('onlineDrawer'),'online opt-in is not a start step');
assert.ok(html.indexOf('id="recordBtn"')<html.indexOf('id="fightBtn"'),'creation comes first in reading order');
assert.match(html,/<option value="balance">おまかせ<\/option>/);
assert.ok(found.get('serverUrl')?.details.includes('onlineAdvanced'),'advanced server settings folded');
assert.ok(found.get('rankingAlias')?.details.includes('onlineDrawer')&&!found.get('rankingAlias')?.details.includes('onlineAdvanced'),'monthly leaderboard appears on the first ranking disclosure');
assert.deepEqual(found.get('audioResumeBtn')?.details,[],'audio recovery always visible in fight');
assert.ok(found.get('voiceFxEnabled')?.details.includes('battleAudioSettings'),'secondary fight settings folded');
assert.ok(html.indexOf('id="fightBtn"')>html.indexOf('id="heroCanvas"')&&html.indexOf('id="fightBtn"')<html.indexOf('id="roster"'),'battle controls located under fighter');
assert.ok(html.indexOf('id="heroCanvas"')<html.indexOf('id="statusCard"')&&html.indexOf('id="statusCard"')<html.indexOf('id="creatureName"'),'selected fighter stats visible to the right of the preview');
assert.match(css,/\.stage \.preview-art>\.preview-stat-pane\{/,'status panel remains in character preview');
assert.match(css,/\.stage \.preview-figure\{\s*position:absolute;z-index:0/,'large fighter appears underneath overlay');
assert.match(css,/\.stage \.preview-art>\.preview-stat-pane\{\s*position:relative;z-index:2/,'stats overlay stays readable');
assert.ok(html.indexOf('id="creatureName"')<html.indexOf('id="evolveBtn"')&&html.indexOf('id="evolveBtn"')<html.indexOf('id="fightBtn"'),'evolution lives to the right of fighter name');
assert.doesNotMatch(html,/class="evolution-levels"/,'no milestone ladder clutter');
assert.match(html,/id="evolveBtn" type="button" disabled>声を重ねて進化/,'single gated evolution control');
assert.match(html,/id="saveBtn" type="button" hidden/,'redundant manual save button visually hidden');
assert.ok(html.indexOf('id="fightBtn"')<html.indexOf('id="onlineDrawer"')&&html.indexOf('id="onlineDrawer"')<html.indexOf('id="roster"'),'ranking placed below battle actions');
assert.ok(html.indexOf('id="recordBtn"')<html.indexOf('id="rarityResearch"')&&html.indexOf('id="rarityResearch"')<html.indexOf('id="collectionDetails"'),'rarity study placed below voice recording');
assert.ok(html.indexOf('id="characterDetails"')<html.indexOf('id="creatureName"'),'detailed DNA collapsible in right-hand stats panel');
assert.match(html,/id="resetAdventureBtn"/,'exploration reset button available');
assert.match(script,/function resetAdventure\(\)/,'exploration reset function');
assert.match(script,/displayName\(cur\)\+'  Lv\.'\+levelOf\(cur\)/,'name includes character level');
assert.match(html,/id="extraModes" hidden/,'other modes hidden on home');
console.log('REFINED UI v137 PASS | large layered fighter, simple gated evolution, long start, ranking and research moved');
