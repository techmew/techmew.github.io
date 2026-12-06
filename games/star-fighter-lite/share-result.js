/* STAR FIGHTER — genuine in-game 16:9 outcome screenshot and voluntary X sharing. */
(()=>{
'use strict';
const GAME_URL='https://techmew.github.io/games/star-fighter-lite/';
const W=1200,H=675;
const $=id=>document.getElementById(id);
const localText=(ja,en)=>window.StarFighterLocale?.get()==='en'?en:ja;
const titleMode=mode=>mode==='win'?'ALL CLEAR':'GAME OVER';
const difficultyName=mode=>({easy:'イージー',normal:'ノーマル',hard:'ハード'})[mode]||'ノーマル';
const int=(x,cap=1e12)=>Math.max(0,Math.min(cap,Math.floor(Number(x)||0)));
const pad=(x,n=2)=>String(x).padStart(n,'0');
const duration=t=>pad(Math.floor(int(t)/60))+':'+pad(int(t)%60);
let imageBlob=null,previewUrl=null,current=null,generation=0,sourceFrame=null,sourceResult=null;
function normalized(value){
 if(!value||!['win','over'].includes(value.mode))return null;
 return {mode:value.mode,score:int(value.score),best:int(value.best),
  stage:Math.min(8,Math.max(1,int(value.stage)||1)),difficulty:difficultyName(value.difficulty),
  kills:int(value.kills),combo:int(value.combo),grazes:int(value.grazes),
  level:Math.max(1,int(value.level)),seconds:int(value.seconds),seed:String(value.seed||'').slice(0,8),
  demo:!!value.demo};
}
function postText(d=current){
 if(!d)return '';
 if(window.StarFighterLocale?.get()==='en'){
  const score=d.score.toLocaleString('en-US');
  const difficulty=({'イージー':'EASY','ノーマル':'NORMAL','ハード':'HARD'})[d.difficulty]||d.difficulty;
  if(d.mode==='win')return '🚀🌌 STAR FIGHTER | DEMO CLEARED!\n💥 DEMO BOSS DESTROYED. BOTH DEMO SECTORS CLEAR!\n🏆 SCORE '+score+' | '+difficulty+'\n🔥 '+d.kills+' KOs / '+d.combo+' MAX CHAIN / SHIP Lv.'+d.level+'\n😈 Think you can beat this score?\n🎮 Play FREE 👇\n'+GAME_URL+'\n#STARFIGHTER #ShootEmUp';
  return '💀💥 STAR FIGHTER | SHIP DOWN!\n🚨 DESTROYED AT SECTOR '+pad(d.stage)+'/02!\n🏆 SCORE '+score+' | '+difficulty+'\n🔥 '+d.kills+' KOs / '+d.combo+' MAX CHAIN / SHIP Lv.'+d.level+'\n👾 Think YOU can survive this bullet hell?\n🎮 Play FREE 👇\n'+GAME_URL+'\n#STARFIGHTER #BulletHell';
 }
 const score=d.score.toLocaleString('ja-JP');
 if(d.mode==='win'){
  return '🚀🌌【STAR FIGHTER｜銀河突破！】\n'+
   '💥 無料版ボス撃破！無料版2ステージ制覇！\n'+
   '🏆 SCORE '+score+'｜'+d.difficulty+'\n'+
   '🔥 '+d.kills+'機撃破 / 最大'+d.combo+'連鎖 / SHIP Lv.'+d.level+'\n'+
   '😈 この記録、超えられる猛者いる？\n'+
   '🎮 無料で挑戦👇\n'+GAME_URL+'\n#STARFIGHTER #シューティング';
 }
 return '💀💥【STAR FIGHTER｜撃墜！】\n'+
  '🚨 SECTOR '+pad(d.stage)+'/02 で機体が大破…！\n'+
  '🏆 SCORE '+score+'｜'+d.difficulty+'\n'+
  '🔥 '+d.kills+'機撃破 / 最大'+d.combo+'連鎖 / SHIP Lv.'+d.level+'\n'+
  '👾 この弾幕、突破できるなら見せてくれ！\n'+
  '🎮 無料で出撃👇\n'+GAME_URL+'\n#STARFIGHTER #弾幕シューティング';
}
function status(value){const el=$('sfShareStatus');if(el)el.textContent=value}
function revoke(){if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}}
function reset(){
 generation++;revoke();imageBlob=null;current=null;sourceFrame=null;sourceResult=null;
 const img=$('sfSharePreview');if(img)img.removeAttribute('src');
 const panel=$('sfSharePanel');if(panel)panel.hidden=true;
 const demo=$('sfShareSampleBtn');if(demo)demo.hidden=false;
 for(const id of ['sfShareDownload','sfShareX','sfShareCopy','sfShareImageCopy']){const b=$(id);if(b)b.disabled=true}
 if($('sfShareX'))$('sfShareX').textContent=localText('📸 画像＋文章をXで共有','📸 Share image + text on X');
 status('');
}
function fit(ctx,t,maxWidth){
 let s=String(t);
 while(s.length>2&&ctx.measureText(s).width>maxWidth)s=s.slice(0,-2)+'…';
 return s;
}
function card(d,gameCanvas){
 if(!gameCanvas||!gameCanvas.width||!gameCanvas.height)return null;
 const img=document.createElement('canvas');img.width=W;img.height=H;
 const ctx=img.getContext('2d');
 if(!ctx)return null;
 ctx.fillStyle='#071422';ctx.fillRect(0,0,W,H);
 // The frame comes only from the actual game's Canvas, not promotional artwork.
 try{ctx.drawImage(gameCanvas,0,0,gameCanvas.width,gameCanvas.height,0,0,W,429)}
 catch(err){console.warn('STAR FIGHTER capture unavailable',err);return null}
 const shade=ctx.createLinearGradient(0,0,0,430);
 shade.addColorStop(0,'rgba(1,8,23,.5)');shade.addColorStop(.58,'rgba(1,8,23,0)');
 shade.addColorStop(1,'rgba(1,8,23,.94)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,430);
 const accent=d.mode==='win'?'#5cead6':'#ffc173';
 ctx.fillStyle=accent;ctx.fillRect(0,0,12,H);
 ctx.textBaseline='middle';ctx.textAlign='left';
 ctx.fillStyle='#f2fcff';ctx.font='900 27px system-ui,sans-serif';ctx.fillText('STAR FIGHTER',44,48);
 ctx.fillStyle=accent;ctx.textAlign='right';ctx.font='800 22px system-ui,sans-serif';
 ctx.fillText('RESULT SCREENSHOT',1152,48);ctx.textAlign='left';
 ctx.shadowColor='#051021';ctx.shadowBlur=13;
 ctx.fillStyle='#fff';ctx.font='900 76px system-ui,sans-serif';
 ctx.fillText(titleMode(d.mode),44,352);ctx.shadowBlur=0;
 if(d.demo){
  ctx.fillStyle='rgba(255,217,112,.96)';ctx.font='900 22px system-ui,sans-serif';
  ctx.textAlign='right';ctx.fillText(window.StarFighterLocale?.get()==='en'?'SAMPLE / NOT A REAL RUN':'SAMPLE / 実際の記録ではありません',1150,385);ctx.textAlign='left';
 }
 ctx.fillStyle='#091d31';ctx.fillRect(0,430,W,245);
 ctx.fillStyle=accent;ctx.fillRect(44,453,96,5);
 ctx.font='800 24px system-ui,sans-serif';ctx.fillStyle='#9dc5dc';
 ctx.fillText(window.StarFighterLocale?.get()==='en'?(d.mode==='win'?'BOTH DEMO SECTORS CLEARED':'SECTOR REACHED'):(d.mode==='win'?'無料版2ステージクリア':'到達ステージ'),44,483);
 ctx.font='900 35px system-ui,sans-serif';ctx.fillStyle='#fff';
 ctx.fillText(d.mode==='win'?'SECTOR 02 / 02':'SECTOR '+pad(d.stage)+' / 02',44,529);
 ctx.textAlign='right';ctx.fillStyle='#9dc5dc';ctx.font='800 20px system-ui,sans-serif';
 ctx.fillText('SCORE',1152,474);
 ctx.fillStyle=accent;ctx.font='900 53px system-ui,sans-serif';
 ctx.fillText(d.score.toLocaleString('ja-JP'),1152,530);
 ctx.textAlign='left';ctx.strokeStyle='#31526b';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(44,554);ctx.lineTo(1152,554);ctx.stroke();
 const en=window.StarFighterLocale?.get()==='en';
 const metrics=en?[
  ['DIFFICULTY',({'イージー':'EASY','ノーマル':'NORMAL','ハード':'HARD'})[d.difficulty]||d.difficulty],
  ['KILLS',d.kills],['MAX CHAIN',d.combo],['GRAZE',d.grazes],['SHIP LV',String(d.level)],['TIME',duration(d.seconds)]
 ]:[
  ['難易度',d.difficulty],['撃破',d.kills+'体'],['最大連続',d.combo],
  ['GRAZE',d.grazes],['SHIP LEVEL',String(d.level)],['TIME',duration(d.seconds)]
 ];
 metrics.forEach(([name,value],i)=>{
  const x=44+i*184;
  ctx.fillStyle='#8caec6';ctx.font='700 17px system-ui,sans-serif';ctx.fillText(name,x,582);
  ctx.fillStyle='#f5fdff';ctx.font='900 24px system-ui,sans-serif';ctx.fillText(fit(ctx,value,170),x,616);
 });
 ctx.fillStyle='#132f46';ctx.fillRect(0,645,W,30);
 ctx.fillStyle='#e2f5ff';ctx.font='700 17px system-ui,sans-serif';
 ctx.fillText(en?'CAN YOU BEAT THIS RUN?':'君はどこまで進める？',44,662);
 ctx.textAlign='right';ctx.fillStyle=accent;
 ctx.fillText('techmew.github.io/games/star-fighter/',1152,662);
 return img;
}
function freezeFrame(gameCanvas){
 if(!gameCanvas?.width||!gameCanvas?.height)return null;
 const frame=document.createElement('canvas');frame.width=gameCanvas.width;frame.height=gameCanvas.height;
 try{const context=frame.getContext('2d');if(!context)return null;context.drawImage(gameCanvas,0,0);return frame}catch(_){return null}
}
function renderShare(value,gameCanvas,frozen=false){
 reset();
 const d=normalized(value);if(!d)return false;current=d;sourceResult={...value};sourceFrame=frozen?gameCanvas:freezeFrame(gameCanvas);
 const panel=$('sfSharePanel');if(panel)panel.hidden=false;
 const demo=$('sfShareSampleBtn');if(demo)demo.hidden=true;
 const caption=$('sfShareText');if(caption)caption.textContent=postText(d);
 const image=card(d,sourceFrame);
 if(!image){status(localText('プレイ画面を取得できませんでした。',"Could not capture the gameplay frame."));return false}
 const gen=generation;
 status(localText('スクリーンショットを生成中…',"Generating screenshot…"));
 image.toBlob(blob=>{
  if(gen!==generation||!current)return;
  if(!blob){status(localText('PNG画像を作成できませんでした。',"Could not create PNG."));return}
  imageBlob=blob;previewUrl=URL.createObjectURL(blob);
  const preview=$('sfSharePreview');if(preview){preview.src=previewUrl;preview.alt=d.demo?localText('X共有カードの見本',"Sample X sharing card"):localText('実際の戦闘画面と戦績を合成した16対9の画像',"16:9 screenshot of actual combat and results")}
  if($('sfShareDownload'))$('sfShareDownload').disabled=false;
  if($('sfShareCopy'))$('sfShareCopy').disabled=false;
  if($('sfShareImageCopy'))$('sfShareImageCopy').disabled=d.demo;
  if($('sfShareX'))$('sfShareX').textContent=canNativeShareFile()?localText('📸 画像＋文章をXで共有',"📸 Share image + text on X"):localText('📸 画像コピーしてXを開く',"📸 Copy image and open X");
  if($('sfShareX'))$('sfShareX').disabled=d.demo;
  status(d.demo?localText('サンプル表示です。実際の結果ではありません。',"Sample only. This is not a real result."):localText('プレイ画面のPNGが完成しました。Xで共有できます。',"Gameplay PNG is ready to share on X."));
 },'image/png');
 return true;
}
function refreshLocale(){
 if(!sourceResult)return false;
 return renderShare(sourceResult,sourceFrame,true);
}
function prepare(result,gameCanvas){
 if(result?.debug){reset();status(localText('デバッグの戦績は共有できません。',"Debug results cannot be shared."));return false}
 return renderShare(result,gameCanvas);
}
function sample(gameCanvas){
 // Explicitly marked as a sample; never allowed to post as a real result.
 return renderShare({mode:'win',score:1234560,best:1234560,stage:8,difficulty:'normal',
  kills:247,combo:28,grazes:83,level:20,seconds:845,seed:'DEMO',demo:true},gameCanvas);
}
function filename(){return 'star-fighter-'+(current?.mode==='win'?'clear':'game-over')+'-'+(current?.demo?'sample':('sector-'+pad(current?.stage||1)))+'.png'}
function download(){
 if(!imageBlob||!current)return false;
 const url=URL.createObjectURL(imageBlob),a=document.createElement('a');
 a.href=url;a.download=filename();document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),10000);
 status(localText('スクリーンショットを保存しました。',"Screenshot download requested."));
 return true;
}
async function copyText(){
 if(!current)return false;
 const t=postText(current);
 try{if(!navigator.clipboard?.writeText)throw Error('clipboard unavailable');await navigator.clipboard.writeText(t);status(localText('投稿文をコピーしました。',"Post text copied."));return true}
 catch(err){status(localText('コピーできませんでした。表示中の投稿文を選択してコピーしてください。',"Copy failed. Select and copy the displayed post text."));return false}
}
function makeShareFile(){
 if(!imageBlob||!current||typeof File!=='function')return null;
 try{return new File([imageBlob],filename(),{type:'image/png'})}
 catch(err){return null}
}
function canNativeShareFile(){
 if(typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return false;
 const file=makeShareFile();if(!file)return false;
 try{return !!navigator.canShare({files:[file]})}catch(err){return false}
}
function clipboardImageAvailable(){
 return typeof ClipboardItem==='function'&&typeof navigator.clipboard?.write==='function';
}
function writeImageClipboard(){
 if(!imageBlob||!current||!clipboardImageAvailable())return Promise.resolve(false);
 // Call Clipboard.write synchronously from the user's gesture to preserve activation.
 try{
  return navigator.clipboard.write([new ClipboardItem({'image/png':imageBlob})])
   .then(()=>true,error=>{console.warn('STAR FIGHTER image copy failed',error);return false});
 }catch(error){console.warn('STAR FIGHTER image clipboard unavailable',error);return Promise.resolve(false)}
}
async function copyImage(){
 if(!imageBlob||!current||current.demo)return false;
 const success=await writeImageClipboard();
 status(success?localText('📸 画像をコピーしました。Xの投稿欄で貼り付けてください。',"📸 Image copied. Paste it into your X post."):localText('画像コピーには非対応です。「画像を保存」してXに添付してください。',"Image copying is unavailable. Save the PNG and attach it on X."));
 return success;
}
function openXComposer(text){
 const url='https://twitter.com/intent/tweet?text='+encodeURIComponent(text);
 const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';
 document.body.appendChild(a);a.click();a.remove();
}
async function share(){
 if(!current||!imageBlob||current.demo)return false;
 const text=postText();
 // Most convenient supported path: pass the actual PNG plus text to Android/iOS native share.
 // The user chooses X as destination, confirms attachment and taps Post. No auto-post.
 if(canNativeShareFile()){
  try{
   await navigator.share({files:[makeShareFile()],text,title:localText('STAR FIGHTER 撃墜／クリア記録',"STAR FIGHTER run result")});
   status(localText('📸 共有先でXを選択し、画像と文章が付いているか確認して投稿してください。',"📸 Choose X and verify the image and text before posting."));
   return true;
  }catch(error){
   if(error?.name==='AbortError'){status(localText('共有をキャンセルしました。',"Sharing cancelled."));return false}
   console.warn('STAR FIGHTER file share failed',error);
  }
 }
 // X Web Intent only accepts text. Attempt to copy the actual PNG on the same
 // user gesture, then immediately open the X composer; the player pastes the PNG.
 const pending=writeImageClipboard();
 openXComposer(text); // Synchronous while the click still has transient activation.
 const copied=await pending;
 status(copied?
  localText('📸 X投稿画面を開き、画像をコピーしました。投稿欄でCtrl+V（スマホは貼り付け）して画像を追加してください。',"📸 X composer opened and image copied. Paste the image into the post."):
  localText('X投稿画面を開きました。画像の自動添付はできない環境です。「画像を保存」からXに添付してください。',"X composer opened. Automatic attachment is unavailable. Save the PNG and attach it manually."));
 return true;
}
$('sfShareX')?.addEventListener('click',share);
$('sfShareDownload')?.addEventListener('click',download);
$('sfShareCopy')?.addEventListener('click',copyText);
$('sfShareImageCopy')?.addEventListener('click',copyImage);
$('sfShareSampleBtn')?.addEventListener('click',()=>sample($('game')));
window.StarFighterResultShare={prepare,reset,sample,refreshLocale,postText,normalized,card,copyImage,share,canNativeShareFile};
})();