import {catalogue,targetLabels} from './detection-catalogue.mjs';
import {MODES,buildFullPlan,buildBlindRound,judgeDetection,advanceBlind,eventOf} from './r4-rules.mjs?v=R12';
import {shrines,drawFortune} from './fortune.mjs';

const $=id=>document.getElementById(id);
const IDS=Object.keys(catalogue);
const catalogueEntry=id=>catalogue[id];
const SCENE_NORMAL='observe';
const SCENE_SHRINE='shrine';
const RECORD_KEY='oshogatsu.detection.r4.record';
const modes=MODES;
const el=(tag,txt='',cls='')=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cls)n.className=cls;return n};
const newSeed=()=>{const x=new Uint32Array(1);try{crypto.getRandomValues(x);return x[0]}catch{return Date.now()>>>0}};
const endFor=(mode,missed,failures)=>{
 const n=mode==='blind'?failures:Math.max(missed,failures);
 const thresholds=mode==='full'?[1,4,8,14]:[1,3,6,10];
 return 'END'+(1+thresholds.filter(x=>n>=x).length);
};
export {endFor};

export function initDetection({getRoom,getLanguage,onExit,onScene=()=>{},onPause=()=>{},onStop=()=>{}}){
 const tr=(ja,en)=>getLanguage()==='en'?en:ja;
 const state={active:false,attic:false,phase:'title',mode:'full',seed:0,round:null,roundIndex:0,rounds:[],blind:null,score:0,misses:0,missedKeys:new Set(),failures:0,selected:new Set(),galleryIndex:0,galleryNormal:false,fortunes:{},fortuneOpen:false};
 const room=()=>getRoom();
 const labels=(id)=>{const raw=targetLabels[id];return Array.isArray(raw)?tr(raw[0],raw[1]):(raw&&typeof raw==='object'?tr(raw.ja??id,raw.en??id):id)};
 const name=(id)=>{const a=catalogueEntry(id);return a?tr(a.label,a.en):id};
 const targetSet=new Set([...Object.keys(targetLabels),...IDS.map(x=>catalogue[x].target)]);
 const button=(txt,fn,primary=false)=>{const b=el('button',txt,primary?'primary':'');b.type='button';b.onclick=fn;return b};
 const modal=(heading,body,buttons)=>{
  $('detectModalTitle').textContent=heading;$('detectModalBody').replaceChildren(...body);
  $('detectModalActions').replaceChildren(...buttons);$('detectModal').hidden=false;
 };
 const close=()=>{$('detectModal').hidden=true};
 let toastTimer, transitionToken=0;
 const TRANSITION_MS=220;
 function toast(text){$('detectToast').textContent=text;$('detectToast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('detectToast').hidden=true,1600)}
 function record(end){
  try{
   let r={};try{const read=JSON.parse(localStorage.getItem(RECORD_KEY)||'{}');if(read&&typeof read==='object')r=read}catch{}
   const previous=r[state.mode]&&typeof r[state.mode]==='object'?r[state.mode]:{};
   r[state.mode]={best:Math.max(Number(previous.best)||0,state.score),clears:Math.max(0,Number(previous.clears)||0)+1,endings:[...new Set([...(Array.isArray(previous.endings)?previous.endings:[]),end])]};
   localStorage.setItem(RECORD_KEY,JSON.stringify(r));
  }catch{}
 }
 function updateTitle(){
  const en=getLanguage()==='en';
  document.querySelector('#title .kicker').textContent=tr('正月・異変探しホラー','Japanese New Year anomaly horror');
  $('load').textContent=room()?tr('スマホ・PC対応','Designed for mobile and PC'):tr('この環境では3Dが利用できません。簡易観察モードで正月行事を遊べます。','3D is not available here. Traditional activities use simplified observation mode.');
  const texts={detectFull:['通常モード','21回 · 異変数のヒントあり','Normal mode','21 observations · Anomaly count shown'],detectBlind:['終わらないお正月','ヒントなし · 9回連続正解','Endless New Year','No hints · 9 consecutive correct rounds']};
  for(const [id,arr] of Object.entries(texts)){$(id).replaceChildren(el('b',arr[en?2:0]),el('small',arr[en?3:1]));$(id).disabled=!room()}
  $('detectTitleModes').setAttribute('aria-label',tr('異変探し','Anomaly detection'));
  $('legacyModes').hidden=!!room();$('legacyModesTitle').textContent=tr('正月行事モード（従来の遊び方）','Traditional activity modes (original gameplay)');
  $('detectModeStatus').textContent=room()?tr('異変 '+IDS.length+'種類 · 時間制限なし','Anomalies: '+IDS.length+' · No time limit'):tr('異変探しは3D対応ブラウザで遊べます。正月行事モードは下から利用できます。','Detection requires a 3D-capable browser. Traditional activities remain available below.');
  $('detectZoomIn').setAttribute('aria-label',tr('拡大','Zoom in'));$('detectZoomOut').setAttribute('aria-label',tr('縮小','Zoom out'));$('detectResetView').setAttribute('aria-label',tr('視点リセット','Reset view'));
  $('detectScoreLabel').textContent=tr('ポイント：','Points: ');$('detectResetView').textContent=tr('視点を戻す','Reset view');$('detectExit').textContent=tr('戻る','Exit');
  $('detectReportList').textContent=tr('報告一覧','Reports');$('detectClear').textContent=tr('解除','Clear');
  $('atticHeading').textContent=tr('屋根裏 — 異変鑑賞','The Attic — Anomaly gallery');$('atticExit').textContent=tr('タイトルへ','Return to title');
  $('atticLabel').textContent=tr('異変を選択','Choose an anomaly');$('atticPrev').textContent=tr('前へ','Previous');$('atticNext').textContent=tr('次へ','Next');$('atticFocus').textContent=tr('異変を見る','View anomaly');
  if(state.active)render();if(state.attic)renderGallery();
 }
 function roundLabel(r){const date=tr('1月'+r.day+'日','Jan '+r.day);return date+' · '+(r.event===SCENE_SHRINE?tr(['一','二','三'][r.day-1]+'社目 '+shrines[r.day-1].ja,'Shrine '+r.day+' · '+shrines[r.day-1].en):tr(r.phase==='morning'?'朝・自宅':'夜・帰宅',r.phase==='morning'?'Morning · Home':'Evening · Home'))}
 function currentPlanRound(){if(state.mode!=='blind')return state.rounds[state.roundIndex];return buildBlindRound(catalogue,state.blind.attempt,state.seed,state.blind.seen,state.blind.streak)}
 function viewRound(r,ids){room().showRound(r.event,r.day,r.hour,ids,{detection:true});onScene(r.event===SCENE_SHRINE,r)}
 function tickProgress(){
  const max=modes[state.mode],current=state.mode==='blind'?state.blind.streak:state.roundIndex;
  $('detectProgressBar').style.width=Math.min(100,100*current/max)+'%';
  if(state.phase==='baseline')$('detectProgressText').textContent=state.mode==='blind'?tr('連続正解 '+current+' / '+max,'Correct streak '+current+' / '+max):tr('観察 '+current+' / '+max,'Observation '+current+' / '+max);
  else $('detectProgressText').textContent=state.mode==='blind'?tr('連続正解 '+current+' / '+max,'Consecutive correct '+current+' / '+max):tr('観察 '+(current+1)+' / '+max,'Observation '+(current+1)+' / '+max);
  $('detectHeading').textContent=state.mode==='blind'?tr('終わらないお正月','Endless New Year'):tr('お正月','Oshogatsu');
 }
 function render(){
  const baseline=state.phase==='baseline',observe=state.phase==='observe',transition=state.phase==='transition';
  room()?.setSelection(observe?[...state.selected]:[]);
  tickProgress();$('detectScore').textContent=state.score;
  // No count, category or alternate hint is rendered in blind or baseline modes.
  const showHint=observe&&state.mode!=='blind'&&state.round.ids.length>0;
  $('detectHint').hidden=!showHint;$('detectHint').textContent=showHint?tr('異変 '+state.round.ids.length+'個','Anomalies: '+state.round.ids.length):'';
  $('detectSceneLabel').textContent=state.round?roundLabel(state.round):''; $('detectJourney').textContent=state.round?roundLabel(state.round):'';
  $('detectPicked').hidden=!observe;$('detectPicked').textContent=observe?(state.selected.size?tr('選択 '+state.selected.size+'：','Reports '+state.selected.size+': ')+[...state.selected].map(labels).join(' / '):tr('何も選択していません','No reports selected')):'';
  $('detectInstruction').hidden=!baseline;$('detectInstruction').textContent=baseline
   ?state.round.event===SCENE_SHRINE?tr(shrines[state.round.day-1].descJa+' 正常な境内を覚えよう。おみくじは通常の占いです。',shrines[state.round.day-1].descEn+' Memorize the normal grounds. Fortunes are ordinary readings.'):tr((state.round.phase==='morning'?'新しい朝。':'家へ帰った。')+' 正常な家族と部屋の様子を覚えよう。',(state.round.phase==='morning'?'A new morning. ':'Back home. ')+'Memorize the normal room and family.')
   :transition?tr('場面が変わる…','The scene changes…'):tr('異変があれば全部タップ。異変がないなら選択せず判定。もう一度タップで解除。','Tap every location with an anomaly. If there are none, submit without selecting anything. Tap again to deselect.');
  $('detectFortune').hidden=!(baseline&&state.round?.event===SCENE_SHRINE);$('detectFortune').textContent=state.fortunes[state.round?.day]?tr('占いを見返す','Read fortune again'):tr('おみくじを引く','Draw a fortune');$('detectReportList').hidden=!observe;$('detectClear').hidden=!observe||state.selected.size===0;$('detectNext').disabled=!(baseline||observe);
  $('detectNext').textContent=baseline?tr('覚えた／観察を開始','Ready / Start observation'):tr('次へ（選択を判定）','Next (check selections)');
 }
 function openFortune(){
  if(!state.active||state.fortuneOpen||state.round?.event!==SCENE_SHRINE||!['baseline','observe'].includes(state.phase))return;
  const d=state.round.day;state.fortuneOpen=true;
  if(!state.fortunes[d])state.fortunes[d]=drawFortune();
  const f=state.fortunes[d],en=getLanguage()==='en',keys=en?['Overall','Study / Work','Relationships','Health']:['総合運','学業・仕事','人間関係','健康'];
  const card=el('div','','r9-fortune-paper');card.append(el('div',tr('新春御籤','New Year fortune'),'r9-fortune-head'),el('strong',en?f.en:f.ja,'r9-fortune-rank'));
  keys.forEach((k,i)=>{const p=el('p');p.append(el('b',k+'　'),document.createTextNode((en?f.eng:f.text)[i]));card.append(p)});
  modal(tr(shrines[d-1].ja+'のおみくじ',shrines[d-1].en+' fortune'),[card,el('p',tr('今年の運勢（ゲーム内の占い）。異変・得点・エンディングには影響しません。','An in-game fortune for the year. It has no effect on anomalies, score or ending.'))],[button(tr('観察に戻る','Return to observation'),()=>{state.fortuneOpen=false;close();render()},true)]);
 }
 function toggle(target,point=null){
  if(target==='normalFortuneDraw'){openFortune();return}
  if(state.fortuneOpen||!state.active||state.phase!=='observe'||!targetSet.has(target))return;
  if(state.selected.has(target)){state.selected.delete(target);toast(tr('解除：','Removed: ')+labels(target))}
  else{state.selected.add(target);toast(tr('報告：','Reported: ')+labels(target))}
  room()?.setSelection([...state.selected],target,point);render();
 }
 function beginObservation(){
  onPause();const token=++transitionToken;state.phase='transition';$('detectShade').hidden=false;render();
  setTimeout(()=>{if(token!==transitionToken||!state.active)return;viewRound(state.round,state.round.ids);state.phase='observe';render();$('detectShade').hidden=true},TRANSITION_MS);
 }
 function prepareRound(initial=false,previousScene=null,previousDay=null,previousHour=null){
  state.round=currentPlanRound();state.selected.clear();
  const needsBaseline=initial||previousScene!==state.round.event||previousDay!==state.round.day||(previousHour!==null&&(previousHour>=18)!==(state.round.hour>=18));
  if(needsBaseline){state.phase='baseline';viewRound(state.round,[]);render()}else beginObservation();
 }
 function start(mode){
  if(!room())return;
  state.mode=mode;state.seed=newSeed();state.fortunes={};state.fortuneOpen=false;state.score=0;state.misses=0;state.missedKeys.clear();state.failures=0;state.roundIndex=0;
  state.blind={streak:0,failures:0,seen:[],attempt:1,done:false};
  try{state.rounds=mode==='full'?buildFullPlan(catalogue,state.seed):[]}
  catch(error){console.error(error);modal(tr('準備できませんでした','Unable to start'),[el('p',tr('異変の組合せを準備できませんでした。','An anomaly schedule could not be prepared.'))],[button(tr('戻る','Back'),close,true)]);return}
  state.active=true;state.attic=false;state.selected.clear();
  $('title').hidden=true;$('hud').hidden=true;$('fallback').hidden=true;$('detectHud').hidden=false;
  room().setPick(toggle);prepareRound(true);
 }
 function intro(mode){
  const heading=mode==='blind'?tr('終わらないお正月','Endless New Year'):tr('通常モード · 21回','Normal mode · 21 observations');
  const rule=mode==='blind'
   ?tr('異変は0〜2個。数のヒントはありません。9回連続で正解するとクリア。1回でも間違うと連続正解と得点は0に戻ります。','There are 0–2 anomalies per round, with no count hint. Win by answering 9 consecutive rounds correctly. Any error resets the streak and score to zero.')
   :tr('異変は1〜3個。すべてタップして判定すると次へ。途中の見逃しはエンディングに影響します。最後の観察は全て正しく判定するまで再確認できます。','There are 1–3 anomalies. Tap them all and submit to move on. Missed anomalies affect the ending. The final observation must be judged correctly before the ending.');
  const schedule=mode==='blind'?tr('1日3回（朝・神社・夜）×3日＝9回。','3 observations per day (morning, shrine, evening) × 3 days = 9.'):tr('1日7回（朝2・神社3・夜2）×3日＝21回。','7 observations per day (2 morning, 3 shrine, 2 evening) × 3 days = 21.');
  modal(heading,[el('p',schedule),el('p',tr('日本の九州・中国地方などには、新年に三つの神社へ初詣する「三社参り」の風習があります。この物語では三が日に一社ずつ参拝します。','In parts of western Japan, especially Kyushu and Chugoku, people visit three shrines at New Year, a custom called sansha-mairi. In this story, you visit one shrine each day during the first three days.')),el('p',tr('毎日：朝の自宅 → 神社 → 夜の自宅\n1月1日　一社目・朝日神社\n1月2日　二社目・雪杜神社\n1月3日　三社目・深森神社','Each day: Home (morning) → shrine → home (night)\nJan 1: Asahi Shrine (first)\nJan 2: Yukimori Shrine (second)\nJan 3: Fukamori Shrine (third)')),el('p',tr('場所が変わったら正常な風景を覚える。各神社でおみくじを引けます（任意・異変ではありません）。暗転後の変化を選択して進む。日を追うごとに異変は激しくなります。','Memorize the normal scene whenever the location changes. Each shrine offers an optional ordinary fortune. Report changes after the screen fades. Anomalies grow more intense as the days pass.')),el('p',rule),el('p',tr('見回しはドラッグ、拡大・縮小は2本指（PCはホイール）。時間制限なし。周囲の壁・天井・真後ろも忘れずに。','Drag to look around, pinch or use the mouse wheel to zoom. No time limit. Check all around, including the ceiling and behind you.'))],[button(tr('戻る','Back'),close),button(tr('開始','Start'),()=>{close();start(mode)},true)]);
 }
 function listedTargets(){
  // All available locations in this normal scene, not just active anomalies.
  return [...new Set(IDS.filter(id=>{
   return eventOf(catalogueEntry(id))===state.round.event;
  }).map(id=>catalogueEntry(id).target))];
 }
 function reportList(){
  if(!state.active||state.phase!=='observe')return;
  const grid=el('div','','target-list');grid.id='detectReportTargets';
  for(const target of listedTargets()){
   const control=button(labels(target),()=>{toggle(target);control.setAttribute('aria-pressed',String(state.selected.has(target)))});
   control.setAttribute('aria-pressed',String(state.selected.has(target)));grid.append(control);
  }
  modal(tr('異変の報告一覧','Report locations'),[el('p',tr('実際に見つけた異変の場所だけを選択。何も変わっていないなら選択不要です。','Choose only the locations where you actually found changes. Select nothing if all is normal.')),grid],[button(tr('閉じる','Close'),close,true)]);
 }
 function finish(){
  onStop();state.phase='complete';$('detectNext').disabled=true;
  const end=endFor(state.mode,state.misses,state.failures);record(end);
  const endingTitles={END1:tr('新しい朝','A New Morning'),END2:tr('少し違う朝','A Different Morning'),END3:tr('帰らなかった家族','The Family That Never Came Home'),END4:tr('三社目の影','The Shadow of the Third Shrine'),END5:tr('終わらない三が日','The Endless Three Days')};
  const endingText={
   END1:tr('三社参りを終え、家族と新しい年の朝を迎えた。','You have visited all three shrines, and now a new year begins with your family.'),
   END2:tr('朝は来た。けれど、家族の笑顔が少し違っていた。','Morning arrived. Yet something about their smiles had changed.'),
   END3:tr('家族の声は聞こえない。残った写真の中にも、もう誰もいない。','You can no longer hear your family’s voices. No one remains in the family photograph.'),
   END4:tr('家に帰ったはずなのに、気づけば三社目の鳥居の前にいた。','You thought you had returned home. You are standing before the third shrine again.'),
   END5:tr('また同じ正月の朝。三が日は、決して終わらない。','The same New Year’s morning, yet again. The first three days of the year will never end.')
  };
  const art=el('img','','r10-ending-art');art.src='./r10endings/end-'+end.slice(3)+'.webp';art.alt=endingTitles[end];art.setAttribute('fetchpriority','high');
  const metric=state.mode==='blind'?tr('やり直し '+state.failures+'回','Resets '+state.failures):tr('判定ミス '+state.failures+'回','Incorrect judgments '+state.failures);
  modal(end+'　'+endingTitles[end],[art,el('p',endingText[end]),el('div',state.score+' pt','read'),el('p',metric)],[button(tr('タイトルへ','Return to title'),exit,true),button(tr('もう一度','Play again'),()=>{close();start(state.mode)})]);
 }
 function adjudicate(){
  if(state.fortuneOpen)return;
  if(state.phase==='baseline'){
   state.selected.clear();beginObservation();return;
  }
  if(state.phase!=='observe')return;
  onPause();state.phase='judging';render();
  const result=judgeDetection(catalogue,state.round.ids,[...state.selected]);state.score+=result.points;
  const previousScene=state.round.event,previousDay=state.round.day,previousHour=state.round.hour;
  for(const id of result.missed)state.missedKeys.add(state.roundIndex+':'+id);state.misses=state.missedKeys.size;
  if(state.mode==='blind'){state.blind=advanceBlind(state.blind,state.round,result);state.failures=state.blind.failures;if(!result.ok)state.score=0}
  else if(!result.ok)state.failures++;
  const finalRound=state.mode!=='blind'&&state.roundIndex+1===modes[state.mode];
  const retryFinal=finalRound&&!result.ok;
  const done=state.mode==='blind'?state.blind.done:finalRound&&result.ok;
  const parts=[
   el('p',result.ok?tr('正解。','Correct.'):state.mode==='blind'?tr('不正解。最初に戻されます。','Incorrect. You return to the beginning.'):tr('不正解。','Incorrect.')),
   el('div','+'+result.points+' pt','read'),
  ];
  if(state.mode==='blind')parts.push(el('p',result.ok?tr('連続正解：','Streak: ')+state.blind.streak+' / '+modes.blind:tr('連続正解は0に戻りました。','Your streak has reset to zero.')));
  // Gameplay feedback does not reveal the anomaly identities, missed counts or answer locations.
  const nextLabel=done?tr('結果を見る','View ending'):retryFinal?tr('もう一度確認する','Recheck observation'):state.mode==='blind'&&!result.ok?tr('最初から観察する','Restart streak'):tr('次の観察へ','Next observation');
  modal(result.ok?tr('正解','Correct'):tr('不正解','Incorrect'),parts,[button(nextLabel,()=>{
   close();if(done){finish();return}if(retryFinal){state.phase='observe';onScene(state.round.event===SCENE_SHRINE,state.round);render();return}if(state.mode!=='blind')state.roundIndex++;
   prepareRound(state.mode==='blind'&&!result.ok,previousScene,previousDay,previousHour);
  },true)]);
 }
 function exit(){
  onStop();room()?.setSelection([]);state.fortuneOpen=false;state.active=false;state.attic=false;state.phase='title';state.selected.clear();transitionToken++;$('detectShade').hidden=true;close();
  $('detectHud').hidden=true;$('detectAttic').hidden=true;$('detectToast').hidden=true;
  onExit();updateTitle();
 }
 function askExit(){
  modal(tr('タイトルへ戻りますか？','Return to title?'),[el('p',tr('今回の挑戦は終了します。達成済みの記録は保持されます。','This run will end. Saved achievements will remain.'))],[button(tr('続ける','Continue'),close),button(tr('戻る','Return'),exit,true)]);
 }
 function galleryOptions(){
  $('atticSelect').replaceChildren(...IDS.map((id,i)=>{const option=el('option',(i+1)+' · '+name(id));option.value=String(i);return option}));
  $('atticSelect').value=String(state.galleryIndex);
 }
 function galleryRenderScene(focus=true){
  const id=IDS[state.galleryIndex],v=catalogueEntry(id);if(!v)return;
  const event=eventOf(v);
  room().showRound(event,1,event===SCENE_SHRINE?16:8,state.galleryNormal?[]:[id],{detection:true});
  if(focus)room().focusTarget(v.target);
  renderGallery();
 }
 function renderGallery(){
  const id=IDS[state.galleryIndex];if(!id)return;
  galleryOptions();$('atticCounter').textContent=(state.galleryIndex+1)+' / '+IDS.length+(state.galleryNormal?tr(' · 正常状態',' · Normal'):tr(' · 異変',' · Anomaly'));
  $('atticInfo').textContent=name(id);$('atticToggle').textContent=state.galleryNormal?tr('異変状態','Show anomaly'):tr('正常状態','Show normal');
 }
 function galleryOpen(){
  if(!room()||state.active||state.attic||!IDS.length)return;
  onStop();state.attic=true;state.galleryIndex=0;state.galleryNormal=false;
  $('title').hidden=true;$('hud').hidden=true;$('fallback').hidden=true;$('detectHud').hidden=true;$('detectAttic').hidden=false;
  room().setPick(()=>{});galleryRenderScene();
 }
 function galleryMove(n){if(!state.attic)return;state.galleryIndex=(state.galleryIndex+n+IDS.length)%IDS.length;state.galleryNormal=false;galleryRenderScene()}
 let taps=0,lastTap=0;
 document.querySelector('#title h1').addEventListener('click',()=>{
  const now=Date.now();if(now-lastTap>2500)taps=0;lastTap=now;
  if(++taps>=7){taps=0;galleryOpen()}
 });
 $('detectFull').onclick=()=>intro('full');$('detectBlind').onclick=()=>intro('blind');
 $('detectZoomIn').onclick=()=>room()?.zoom(1.22);$('detectZoomOut').onclick=()=>room()?.zoom(1/1.22);$('detectResetView').onclick=()=>room()?.resetView();
 $('detectExit').onclick=askExit;$('detectFortune').onclick=openFortune;$('detectNext').onclick=adjudicate;$('detectReportList').onclick=reportList;
 $('detectClear').onclick=()=>{if(state.phase==='observe'){state.selected.clear();render()}};
 $('atticExit').onclick=exit;$('atticPrev').onclick=()=>galleryMove(-1);$('atticNext').onclick=()=>galleryMove(1);
 $('atticSelect').onchange=()=>{state.galleryIndex=Number($('atticSelect').value);state.galleryNormal=false;galleryRenderScene()};
 $('atticToggle').onclick=()=>{state.galleryNormal=!state.galleryNormal;galleryRenderScene()};
 $('atticFocus').onclick=()=>room()?.focusTarget(catalogueEntry(IDS[state.galleryIndex]).target);
 $('atticZoomIn').onclick=()=>room()?.zoom(1.22);$('atticZoomOut').onclick=()=>room()?.zoom(1/1.22);
 new MutationObserver(updateTitle).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 updateTitle();
}
