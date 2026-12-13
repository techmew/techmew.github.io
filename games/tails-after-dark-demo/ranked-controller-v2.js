(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const classic=new URLSearchParams(location.search).get('rules')==='classic';
 const BASE='https://tails-after-dark-demo-rank.magneticpanel1.chatgpt.site/api/'+(classic?'rank/':'rank-v2/'), KEY='tails-ranked-player-v1', secretRe=/^[A-Za-z0-9_-]{43}$/;
 const names=/^[\p{L}\p{N}ぁ-ゖァ-ヺー・ _-]{2,16}$/u;
 const strings={
  ja:{title:'体験版ランキング',intro:'第1〜5章を同じ条件で連続クリア。途中でやられたら第1章から。通常のセーブには影響しません。',entry:'ランキングに挑戦',privacy:'終了後、公開に同意して送信した場合だけ、ニックネームと得点を掲載します。得点の照合にプレイ中の操作記録を送ります。',board:classic?'日英共通ランキング（旧ルール）':'日英共通ランキング（上限なし）',refresh:'順位を更新',remove:'自分の記録を削除',startConsent:'挑戦開始時に、このブラウザ専用の匿名キーをサーバーに送り、照合用のチケットを発行します。',retry:'第1章から再挑戦',continued:'順位にはまだ登録されていません。',end:'5章クリア。公開する場合だけ、ニックネームを入力して送信してください。',nickname:'ニックネーム（2〜16文字）',opt:'ニックネームと得点を公開し、照合用の操作記録を送ることに同意します。',submit:'得点を登録する',cancel:'登録せず破棄',need:'ニックネームは2〜16文字。公開するなら同意欄にチェックしてください。',empty:'まだ登録がありません。',unavail:'通信できません。しばらくしてから再度お試しください。',verified:'確認済みの得点',notVerified:'得点を確認できませんでした。第1章から再挑戦してください。',deleted:'このブラウザで登録した記録を削除しました。',noRecord:'このブラウザに削除用のキーはありません。',confirm:'このブラウザのランキング記録を削除しますか？',failure:'ランキングの走行は終了しました。公開される記録はありません。',closed:'操作記録を破棄しました。',expire:'各章の制限時間は3分です。',working:'通信中…',best:'最高得点'},
  en:{title:'Demo leaderboard',intro:'Clear Chapters 1–5 in a row under the same conditions. If caught, restart at Chapter 1. Regular saves are unaffected.',entry:'Start a ranked run',privacy:'Nothing is posted unless you choose to submit after the run. Your nickname and score are public; your recorded inputs are sent for score verification.',board:classic?'Japanese / English leaderboard (classic)':'Japanese / English leaderboard (uncapped)',refresh:'Refresh leaderboard',remove:'Remove my entry',startConsent:'Starting sends this browser’s anonymous key to issue a verification ticket.',retry:'Restart at Chapter 1',continued:'Nothing has been posted to the leaderboard.',end:'You cleared all five chapters. Enter a nickname only if you want to post your score.',nickname:'Nickname (2–16 characters)',opt:'Publish my nickname and score, and send my recorded inputs for verification.',submit:'Submit score',cancel:'Discard without posting',need:'Use 2–16 characters and check the consent box to post.',empty:'No ranked scores yet.',unavail:'Could not connect. Please try again shortly.',verified:'Verified score',notVerified:'The score could not be verified. Start a new run at Chapter 1.',deleted:'Removed the entry submitted from this browser.',noRecord:'This browser has no key for removing an entry.',confirm:'Remove the leaderboard entry for this browser?',failure:'This ranked run ended. Nothing was posted.',closed:'Run inputs discarded.',expire:'Each chapter has a three-minute limit.',working:'Connecting…',best:'Best score'}
 };
 let play=null, recorder=null, ticket=null, ranking=false, busy=false, memorySecret=null, topItems=null, boardState='idle', status='';
 const lang=()=>window.TailsUI?.lang==='en'||document.documentElement.lang==='en'?'en':'ja';
 const tr=key=>strings[lang()][key]||key;
 function fmt(n){return n.toLocaleString(lang());}
 function rows(){
  const list=$('rankRows');list.replaceChildren();
  if(!topItems)return;
  for(const e of topItems){
   if(!Number.isInteger(e.place)||e.place<1||typeof e.nickname!=='string'||!Number.isSafeInteger(e.points)||e.points<0)continue;
   const row=document.createElement('li'),name=document.createElement('b'),points=document.createElement('span');
   row.value=e.place;name.textContent=e.nickname;points.textContent=fmt(e.points);row.append(name,points);list.append(row);
  }
 }
 let submitReceipt=null;
 function paint(){
  for(const el of document.querySelectorAll('[data-rank-copy]'))el.textContent=tr(el.dataset.rankCopy);
  $('rankStatus').textContent=submitReceipt?tr('verified')+' '+fmt(submitReceipt.points)+' · '+tr('best')+' '+fmt(submitReceipt.best):status?tr(status):'';
  $('rankLobbyStatus').textContent=status?tr(status):'';
  $('rankBoardStatus').textContent=boardState==='idle'?'':tr(boardState);
  for(const id of ['rankStart','rankRestart','rankSubmit','rankRemove','rankDiscard'])$(id).disabled=busy;
  rows();
 }
 function playerKey(make=false){
  let v=memorySecret;try{v=localStorage.getItem(KEY)||v;}catch{}
  if(secretRe.test(v||''))return v;
  if(!make)return null;
  const b=crypto.getRandomValues(new Uint8Array(32));
  v=btoa(String.fromCharCode(...b)).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');memorySecret=v;
  try{localStorage.setItem(KEY,v);}catch{}
  return v;
 }
 async function request(path,body){
  const r=await fetch(BASE+path,body===undefined?{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer'});
  const message=await r.json();
  if(!r.ok||message?.ok===false)throw Object.assign(new Error('Rank service request failed'),{code:message?.code,rejected:true});
  return message;
 }
 async function refresh(){
  boardState='working';paint();
  try{const t=await request('top');const a=Array.isArray(t)?t:t.rows||t.entries||t.top;
   if(!Array.isArray(a))throw Error('unexpected board payload');topItems=a.slice(0,30);boardState=topItems.length?'idle':'empty';
  }catch{boardState='unavail';}paint();
 }
 function wipe(){
  recorder=null;ticket=null;
  $('rankPublish').hidden=true;$('rankOptIn').checked=false;$('rankNickname').value='';
 }
 async function begin(){
  if(busy||!play)return;
  wipe();submitReceipt=null;busy=true;status='working';$('rankRestart').hidden=true;paint();
  try{
   const issued=await request('issue',{playerSecret:playerKey(true)});
   if(typeof issued.ticket!=='string'||typeof issued.build!=='string')throw Error('Bad ticket');
   recorder=window.RankedRecorder.make(issued.challenge);
   ticket={build:issued.build,ticket:issued.ticket};
   ranking=true;status='';$('rankLobby').hidden=true;
   play(1);
  }catch{ranking=false;wipe();status='unavail';$('rankLobby').hidden=false;$('rankRestart').hidden=false;}
  busy=false;paint();
 }
 function enter(n){return recorder?.enter(n)||null;}
 function record(input){return recorder?.record(input)||null;}
 function tap(fn){return !!recorder?.action(fn);}
 function finished(won,n,timedOut=false){
  if(!ranking)return;
  if(!recorder?.finish(won)){wipe();status=timedOut?'expire':'failure';$('rankRestart').hidden=false;paint();return;}
  if(n===5){status='end';$('rankPublish').hidden=false;$('rankRestart').hidden=true;paint();}
  else {status='continued';paint();}
 }
 async function publish(event){
  event.preventDefault();if(busy||!ticket)return;
  const nickname=$('rankNickname').value.normalize('NFKC').trim(),optIn=$('rankOptIn').checked;
  if(!optIn||!names.test(nickname)||[...nickname].length>16){status='need';paint();return;}
  const replay=recorder?.submission();
  if(!replay)return;
  busy=true;status='working';paint();
  try{
   const receipt=await request('submit',{nickname,playerSecret:playerKey(false),optIn:true,build:ticket.build,ticket:ticket.ticket,replays:replay.logs});
   if(!Number.isSafeInteger(receipt.points)||receipt.points<0||!Number.isSafeInteger(receipt.best)||receipt.best<receipt.points)throw Error('bad receipt');
   submitReceipt=receipt;wipe();status='';$('rankRestart').hidden=false;void refresh();
  }catch(err){
   if(err.rejected){status='notVerified';wipe();$('rankRestart').hidden=false;}
   else status='unavail';
  }finally{busy=false;paint();}
 }
 async function remove(){
  if(busy)return;
  const key=playerKey();if(!key){status='noRecord';paint();return;}
  if(!window.confirm(tr('confirm')))return;
  busy=true;paint();
  try{await request('remove',{playerSecret:key});submitReceipt=null;status='deleted';await refresh();}
  catch{status='unavail';}
  finally{busy=false;paint();}
 }
 function wire(){
  $('rankStart').onclick=begin;$('rankRestart').onclick=begin;$('rankRefresh').onclick=refresh;
  $('rankPublish').onsubmit=publish;
  $('rankDiscard').onclick=()=>{if(busy)return;wipe();status='closed';$('rankRestart').hidden=false;paint();};
  $('rankRemove').onclick=remove;
  $('storyLang').addEventListener('change',()=>queueMicrotask(()=>{$('gameHome').href=lang()==='en'?'./en.html':'./';paint();}));
  $('gameHome').href=lang()==='en'?'./en.html':'./';
  paint();
 }
 window.RankedUI=Object.freeze({connect(fn){play=fn;wire();},enter,record,tap,finished});
})();
