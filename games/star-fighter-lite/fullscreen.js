/* STAR FIGHTER manual display orientation. Choice, not implicit rotation. */
(()=>{'use strict';
const shell=document.getElementById('shell'),btn=document.getElementById('fullscreenBtn');
const switchBtn=document.getElementById('orientationBtn'),hint=document.getElementById('fullscreenHint');
if(!shell||!btn)return;
let preference='portrait',hintTimer=0,lockVersion=0;
const localText=(ja,en)=>window.StarFighterLocale?.get()==='en'?en:ja;
const full=()=>document.fullscreenElement===shell||document.webkitFullscreenElement===shell;
const installed=()=>!!(window.matchMedia&&(window.matchMedia('(display-mode: fullscreen)').matches||window.matchMedia('(display-mode: standalone)').matches))||window.navigator.standalone===true;
function showHint(message){
 if(!hint)return;hint.textContent=message;hint.hidden=false;
 clearTimeout(hintTimer);hintTimer=setTimeout(()=>{hint.hidden=true},4200);
}
function unlock(){try{screen?.orientation?.unlock?.()}catch(_){}}
function update(){
 const active=full()||installed();
 btn.textContent=active?localText('⤢ 全画面中','⤢ Fullscreen'):localText('⛶ 最大化','⛶ Expand');
 btn.setAttribute('aria-pressed',active?'true':'false');
 btn.setAttribute('aria-label',active?localText('全画面を終了','Exit fullscreen'):localText('ゲームを全画面にする','Enter fullscreen'));
 if(switchBtn){switchBtn.textContent=preference==='portrait'?localText('↻ 横へ','↻ Landscape'):localText('↻ 縦へ','↻ Portrait');
 switchBtn.setAttribute('aria-label',preference==='portrait'?localText('横画面に切り替える','Switch to landscape'):localText('縦画面に切り替える','Switch to portrait'))}
}
function lockMode(mode,notify=false){
 const version=++lockVersion,orient=screen?.orientation;
 if(!orient||typeof orient.lock!=='function'){
  if(notify)showHint(localText('画面方向を固定できません。端末を'+(mode==='portrait'?'縦':'横')+'に向けてください。','Orientation lock unavailable. Rotate your device to '+mode+'.'));return;
 }
 try{
  const result=orient.lock(mode);
  if(result&&typeof result.catch==='function')result.catch(()=>{
   if(version===lockVersion&&notify)showHint(localText('回転制限中です。端末を'+(mode==='portrait'?'縦':'横')+'に向けてください。','Rotation restricted. Rotate your device to '+mode+'.'));
  });
 }catch(_){if(notify)showHint(localText('端末を'+(mode==='portrait'?'縦':'横')+'に向けてください。','Rotate your device to '+mode+'.'))}
}
function enter(notify=true){
 if(full()||installed()){update();lockMode(preference,notify);return}
 const request=shell.requestFullscreen||shell.webkitRequestFullscreen;
 if(!request){if(notify)showHint(localText('このブラウザでは全画面にできません。手動で端末を回転してください。','Fullscreen unavailable. Rotate your device manually.'));return}
 try{
  const p=request.call(shell);
  if(p&&typeof p.then==='function')p.then(()=>{update();lockMode(preference,notify)})
    .catch(()=>{if(notify)showHint(localText('全画面にできません。端末を手動で回転してください。','Cannot enter fullscreen. Rotate your device manually.'))});
  else{update();lockMode(preference,notify)}
 }catch(_){if(notify)showHint(localText('端末の向きを手動で変更してください。','Rotate your device manually.'))}
}
function choose(mode,activate=false,notify=false){
 preference=mode==='landscape'?'landscape':'portrait';
 shell.dataset.orientationPreference=preference;update();
 // Portrait start remains portrait and never asks for landscape by default.
 if(activate&&preference==='landscape')enter(notify);
 else if(full()||installed())lockMode(preference,notify);
 else if(preference==='portrait')unlock();
}
function toggle(){
 if(full()){
  const exit=document.exitFullscreen||document.webkitExitFullscreen;
  try{const p=exit?.call(document);if(p&&typeof p.finally==='function')p.finally(unlock);else unlock()}
  catch(_){unlock()}
 }else{
  // Explicit fullscreen always opts into landscape. Ordinary portrait play
  // stays portrait until the player presses this button or chooses 横へ.
  choose('landscape',true,true);
 }
}
btn.addEventListener('click',toggle);
document.getElementById('startBtn')?.addEventListener('click',()=>{
 const state=document.getElementById('overlay')?.dataset?.state;
 if(state==='title'){
  // Only the explicit portrait START selects portrait; RETRY/RESUME must not.
  choose('portrait',false);
 }else if((state==='over'||state==='win')&&preference==='landscape'&&!full()&&!installed()){
  // Browser left fullscreen during the results overlay: restore the selected mode.
  enter(false);
 }
},true);
document.getElementById('landscapeStartBtn')?.addEventListener('click',()=>choose('landscape',true,true),true);
for(const id of ['continueBtn','seedReplay'])
 document.getElementById(id)?.addEventListener('click',()=>{if(preference==='landscape')enter(false)},true);
switchBtn?.addEventListener('click',()=>choose(preference==='portrait'?'landscape':'portrait',true,true));
document.addEventListener('fullscreenchange',()=>{update();if(!full())unlock()});
document.addEventListener('webkitfullscreenchange',()=>{update();if(!full())unlock()});
document.addEventListener('fullscreenerror',()=>showHint(localText('全画面にできません。端末を手動で回転してください。','Cannot enter fullscreen. Rotate your device manually.')));
window.addEventListener('keydown',e=>{
 if(e.key?.toLowerCase()==='f'&&!e.repeat&&!(e.target&&/input|textarea/i.test(e.target.tagName))){
  e.preventDefault();toggle();
 }
});
window.addEventListener('starfighter:locale',()=>{update();if(hint)hint.hidden=true});
update();
window.StarFighterFullscreen={enter,active:full,choose,getPreference:()=>preference};
})();