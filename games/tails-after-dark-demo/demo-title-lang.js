(() => {
'use strict';
const copy=Object.freeze({
"月夜のしっぽ | 無料体験版": "Tails After Dark | Free Demo", "無料体験版：本編第1〜3章＋Extra第1・5夜 · v371": "Free demo: Chapters 1–3 + Extra Nights 1 & 5 · v371", "製品版：全25ステージ（本編12章、エクストラ12夜、真捜索1ステージ）": "Full game: 25 stages (12 story chapters, 12 Extra Nights, 1 True Search)", "体験版で出会う怪異の見分け方。": "How to recognize the creatures in the demo.", "残りの怪異は製品版で登場します。": "The remaining monsters appear in the full game.", "本編12章をクリアしてからが、本番。": "The real test begins after Chapter 12.", "製品版では、挑戦するたびに道や仕掛けの配置が変わるエクストラ12夜が待ち受けます。": "The full game unlocks 12 roguelike Extra Nights, with routes and hazards that change between runs.", "トロフィーは製品版の機能です。": "Trophies are a full-game feature.", "体験版ランキング（従来ルール）": "Demo leaderboard (legacy rules)", "体験版の感想を送る（匿名・任意）": "Share demo feedback (anonymous, optional)", "はじめの物語を見る": "Watch the prologue", "夜の町で怪異から逃げながら、迷子の子猫を見つけて家まで連れ帰るホラーゲーム。": "Find lost kittens and bring them home through a haunted town at night.",
"踏切の警報は踏切から、列車の警笛と車輪の音は、来る側から通り過ぎる側へ移動して聞こえます。":"The crossing bell stays by the tracks. The train horn and wheels travel across the stereo field as the train passes.",
"本編の怪異（全7種＋？）":"Main Story Monsters (7 + ?)",
"プレイ開始":"Play",
"全25ステージ（本編12章、エクストラ12夜、真捜索1ステージ）":"25 stages: 12 story chapters, 12 Extra Nights, and 1 True Search stage.",
"第1章から":"Chapter 1 onward",
"赤い目と垂れた大きなくちばし。路地を歩き回り、猫を見つけると追ってくる。":"Look for red eyes and a low, heavy beak. It prowls the alleys and gives chase when it spots the cat.",
"ゲーム画面の泥嘴（どろばし）":"In-game screenshot of Mudbeak",
"地面すれすれを這う怪異。暗がりで三つ並んだ赤い目が目印。":"It crawls low to the ground. Three red eyes give it away in the dark.",
"ゲーム画面の三ツ眼の水這い":"In-game screenshot of Three-Eyed Crawler",
"第2章から":"Chapter 2 onward",
"折れた角と長いあごが目印。狭い路地では、追いつかれる前に横へ抜けよう。":"A broken horn and a long jaw mark this one. Get out of the narrow alley before it catches up.",
"ゲーム画面の角嘴（つのばし）":"In-game screenshot of Hornbeak",
"壁這い":"Wall-Crawler",
"エクストラで遭遇":"Appears in Extra Nights",
"ゲーム画面の壁這い":"In-game screenshot of Wall-Crawler",

 "月夜のしっぽ": "Tails After Dark",
 "全25ステージ": "25 Stages",
 "本編の怪異": "Main Story Monsters",
 "泥嘴（どろばし）": "Mudbeak",
 "三ツ眼の水這い": "Three-Eyed Crawler",
 "角嘴（つのばし）": "Hornbeak",
 "表現について": "Content warning",
 "グロ注意：": "Content warning:",
 "怪異による猫の捕食・流血表現があります。": "Contains monster attacks on cats and depictions of blood.",
 "捕食演出を控えめにする": "Reduce capture intensity",
 "移動 ＋ ボタンひとつ。": "Move. One button does the rest.",
 "場所や持ち物によって、右タップでできることが変わる。": "The right-hand action changes with where you are and what you carry.",
 "右下全体：タップで行動": "Tap anywhere in the lower-right area to act",
 "右タップで投げる。音に気を取られている間に通り抜ける。": "Tap right to throw it. Slip past while the sound distracts them.",
 "左に移動スティック、右にスタミナとアクション。右ボタンはどこでも短押しできます。": "Move stick on the left; stamina and Action on the right. Tap anywhere on the action button.",
 "右ボタンは、どこを押しても同じです。上の％は、ダッシュに使えるスタミナの残量です。": "Every part of the right button works the same way. The percentage above it shows your remaining dash stamina.",
 "缶と罠を両方持つと、短押しで罠を置きます。罠の上で押すと拾い直します。缶を投げるなら、罠から離れて短押しするか、その場で右ボタンを投げたい方向にスワイプします。": "Carrying both? Tap to place the trap. Tap on the trap to pick it back up. To throw the can, step away and tap, or swipe the right button in the direction you want without moving.",
 "第3章から。光る枠が出た場所で右タップして拾う・置く": "From Chapter 3. Tap to pick up or place a trap on the marked tile.",
 "子猫をくわえたら黄色い出口へ。鳴き声を聞いた怪異が近づいてくる。": "Carry the kitten to the yellow exit. Its cries draw monsters toward you.",
 "罠は敵が踏むと発動する。足止めできたら、そのすきに逃げよう。": "Traps trigger when an enemy steps on them. Use the opening to get away.",
 "左：スティックで移動": "Left: move",
 "隠れる": "Hide",
 "土管・木箱の前でタップ": "Tap by a pipe or crate.",
 "草むらに入る": "Slip into tall grass",
 "歩いて入るだけで隠れる": "Walk in to hide automatically.",
 "飛び移る": "Leap across",
 "手すりや色付きの縁がある足場でタップ": "Tap by a platform with a handrail or colored edge.",
 "缶でおびき寄せる": "Lure with a can",
 "罠を運ぶ": "Move a trap",
 "走って逃げる": "Run for it",
 "移動しながら右を長押し。つかまったら右を連打して脱出。": "Hold the right button while moving to sprint. If grabbed, tap it repeatedly to escape.",
 "プレイ動画": "Gameplay video",
 "月夜のしっぽのプレイ動画（閲覧注意）": "Tails After Dark gameplay (content warning)",
 "ヘッドホン・イヤホン推奨": "Headphones recommended",
 "子猫の鳴き声は探す方向の手がかり。怪異の足音は近いほどはっきり、壁の向こうではこもって聞こえます。": "Follow the kitten’s cries. A monster’s footsteps sound clearer up close and muffled through walls.",
 "左右の音を聞き分けると、隠れるか進むかを決めやすくなります。音なしでも遊べます。": "Listen left and right to decide when to hide and when to move. You can play without sound, too.",
 "クレジット": "Credits",
 "猫の実録音：": "Cat recording:",
 "（原音）。効果音素材：": "(original). Sound effects:",
 "（CC0、加工あり）。": "(CC0, edited).",
 "一時停止": "Pause",
 "移動スティック": "Movement stick",
 "アクション": "Action",
 "はじめの物語を見る": "Watch the prologue",
 "制作：himaneko": "Game by himaneko",
 "鳴き声": "Cat sounds",
 "効果音": "Sound effects",
 "ステージ": "Chapter",
 "捕食演出": "Capture scene",
 "草むら": "Tall grass",
 "土管": "Pipe",
 "木箱": "Crate",
 "罠": "Trap",
 "真捜索": "True Search",
 "ダッシュ": "Sprint",
 "缶を投げる": "Throw can",
 "なし": "None",
 "左": "Left",
 "右": "Right",
 "踏切": "Crossing",
 "缶": "Can",
 "出口": "Exit",
 "子猫": "Kitten",
 "仕掛け": "Mechanism",
 "YouTubeで見る ↗": "Watch on YouTube ↗",
 "または": "or",
 "を長押し": "",
 "キーボード": "Keyboard",
 "ゲームコントローラー": "Controller",
 "スマホ・タブレット": "Phone and tablet",
 "ブラウザが標準配列として認識するパッドに対応。": "Supports controllers recognized by your browser with the standard gamepad layout.",
 "怪異が徘徊する夜の町。鳴き声を頼りに子猫を探し、無事に家まで連れ帰ろう。": "A town haunted after dark. Follow the kittens’ cries, evade the creatures, and bring them home safely.",
 "全体": "Full map",
 "左スティック／十字キー": "Left stick or D-pad",
 "機器ごとの操作": "Controls by device",
 "画面の右下をタップ": "Tap the lower-right area",
 "画面左のスティック": "On-screen stick on the left",
 "移動": "Move",
 "移動しながら": "While moving, hold",
 "移動しながら右下を長押し": "Hold the lower-right area while moving",
 "行動": "Act",
 "行動・決定": "Act / Confirm",
 "雨の路地の水彩画。みゃあが奥にいる子猫を見つめ、暗がりから怪異の長い手が伸びる。": "Watercolor of a rainy alley. Myaa watches a kitten as a long hand reaches from the shadows.",
 "トロフィー": "Trophies",
 "ゲームガイド": "Game guide",
 "操作": "Controls",
});
/* EN interface. The game rules, saves and canonical Japanese strings stay untouched. */
const hasJP=/[ぁ-ゖァ-ヺ㐀-鿿]/u;
const key='tails-demo-v371-story-language-v1';
const explicit=new URLSearchParams(location.search).get('lang')||document.documentElement.dataset.demoDefaultLang;
let locale=explicit==='en'||explicit==='ja'?explicit:'ja';
try{if(explicit==='en'||explicit==='ja')localStorage.setItem(key,locale);else locale=localStorage.getItem(key)==='en'?'en':'ja';}catch{}
const nightOrdinal=['一','二','三','四','五','六','七','八','九','十','十一','十二'];
const rules=[
 [/^第(十二|十一|[一二三四五六七八九十])夜(?:\s+(.+))?$/u,(_,n,v)=>'Night '+(nightOrdinal.indexOf(n)+1)+(v?' · '+phrase(v):'')],
 [/^Night (1[012]|[1-9])\s+(.+)$/u,(_,n,v)=>'Night '+n+' · '+phrase(v)],
 [/^(?:第(十二|十一|[一二三四五六七八九十])夜|Night (1[012]|[1-9]))(を選択中|から開始|へ進む)$/u,(_,a,b,v)=>{
  const name='Night '+(b||nightOrdinal.indexOf(a)+1);
  return v==='を選択中'?name+' selected':v==='から開始'?'Start at '+name:'On to '+name;
 }],
 [/^エクストラ\s*第(\d+)夜(?:へ進む)?$/u,(_,n)=>'Extra · Night '+n],
 [/^第(\d+)夜$/u,(_,n)=>'Night '+n],
 [/^第(\d+)章　次は\s*(.+)$/u,(_,n,v)=>'Chapter '+n+' · Next: '+phrase(v)],
 [/^(.+)から開始$/u,(_,v)=>'Start at '+phrase(v)],
 [/^(.+)\s*追われている！$/u,(_,v)=>phrase(v)+' You are being chased!'],

 [/^第(\d+)章を選択中$/u,(_,n)=>'Chapter '+n+' selected'],
 [/^第(\d+)章クリア$/u,(_,n)=>'Chapter '+n+' cleared'],
 [/^第(\d+)章から開始$/u,(_,n)=>'Start at Chapter '+n],
 [/^第(\d+)章へ進む$/u,(_,n)=>'On to Chapter '+n],
 [/^(.+)エリア$/u,(_,v)=>phrase(v)+' area'],
 [/^全員救出。救出\s*([\d/ ]+)。捜索マップを拡大$/u,(_,n)=>'Everyone rescued ('+n.trim()+'). Expand search map.'],

 [/^第\s*(\d+)\s*[章夜]\s*[・:：]?\s*(.+)$/u,(_,n,v)=>'Chapter '+n+' · '+phrase(v)],
 [/^エクストラ\s*第(\d+)章$/u,(_,n)=>'Extra · Chapter '+n],
 [/^第(\d+)章$/u,(_,n)=>'Chapter '+n],
 [/^第(\d+)章から開始$/u,(_,n)=>'Start at Chapter '+n],
 [/^第(\d+)章へ進む$/u,(_,n)=>'On to Chapter '+n],
 [/^子猫：\s*(.+)$/u,(_,v)=>'Kitten: '+phrase(v)],
 [/^あと\s*(\d+)\s*回$/u,(_,n)=>n+' taps left'],
 [/^罠\s+(.+)$/u,(_,v)=>'Trap: '+phrase(v)],
 [/^救出\s*([\d/ ]+)。捜索マップを拡大$/u,(_,n)=>'Rescued '+n.trim()+'. Expand the search map.'],
 [/^子猫の足跡\s*(.*)$/u,(_,n)=>'Kitten tracks '+n],
 [/^青い避難印で静止\s*(.*)$/u,(_,n)=>'Stay still on blue marks '+n],
 [/^中継灯\s*(.*)$/u,(_,n)=>'Relay lights '+n],
 [/^非常開放：残り (\d+)秒$/u,(_,n)=>'Emergency opening: '+n+' s left'],
 [/^夜明け\s*(\d+)秒$/u,(_,n)=>'Dawn in '+n+' s'],
 [/^次は\s+(.+)$/u,(_,v)=>'Next: '+phrase(v)],
 [/^(.+)\s*に隠れている$/u,(_,v)=>'Hidden: '+phrase(v)],
 [/^(.+)に身を隠した。赤い目が遠ざかるまで待とう。$/u,(_,v)=>'Hidden in '+phrase(v)+'. Wait for the red eyes to move away.'],
 [/^(.+)をくわえた。$/u,(_,v)=>'Picked up: '+phrase(v)+'.'],
 [/^(.+)を置いた。$/u,(_,v)=>'Placed: '+phrase(v)+'.'],
 [/^(.+)が命中。怪異は3秒動けない！$/u,(_,v)=>phrase(v)+' hit. The monster is held for 3 seconds!'],
 [/^(.+)\s*命中$/u,(_,v)=>phrase(v)+' hit'],
 [/^全確認\s*·\s*(.+)$/u,(_,v)=>'Test Map · '+phrase(v)],
 [/^捕食テスト：\s*(.+)$/u,(_,v)=>'Capture test: '+phrase(v)],
 [/^(\d+)\s*\/\s*(\d+)\s*箇所の罠を確認(?:\s*·\s*拘束中\s*(\d+)体)?$/u,(_,a,b,c)=>a+' / '+b+' trap locations checked'+(c?' · '+c+' held':'')],
 [/^第(\d+)章\s*·\s*(.+)$/u,(_,n,v)=>'Chapter '+n+' · '+v.replace(/配置/g,'Formation').replace(/無敵/g,'Invincible').replace(/救出済み/g,'Rescued')],
 [/^(.+)\s*／\s*(DEBUG・記録なし|固定ステージ)$/u,(_,v,label)=>phrase(v)+' / '+(label.startsWith('DEBUG')?'Debug · No save':'Fixed stage')],
 [/^(.+)\s*怪異が飛びかかる！$/u,(_,v)=>phrase(v)+' The monster lunges!'],
 [/^物陰で聞こえる：\s*(.+)$/u,(_,v)=>'From cover: '+phrase(v)],
 [/^(.+)\s*[·／]\s*(.+)$/u,(_,a,b)=>phrase(a)+' · '+phrase(b)],
 [/^✓\s*(.+)$/u,(_,v)=>'✓ '+phrase(v)],
];
function phrase(v){
 if(typeof v!=='string'||!hasJP.test(v))return v;
 const t=v.trim();
 if(Object.hasOwn(copy,t)){const i=v.indexOf(t);return v.slice(0,i)+copy[t]+v.slice(i+t.length);}
 for(const [p,tr] of rules){const m=t.match(p);if(m)return tr(...m);}
 return v;
}
const english=v=>locale==='en'?phrase(v):v;
const originalText=new WeakMap(),originalAttrs=new WeakMap();
const attributes=['title','aria-label','placeholder','alt'];
const ignore='script,style,textarea,option[lang],[data-no-translation]';
function translateNode(node){
 if(node.nodeType===3){
  if(node.parentElement?.closest?.(ignore))return;
  const current=node.data,saved=originalText.get(node);
  const source=saved&&current===saved.last?saved.from:current;
  const rendered=english(source);
  if(source!==rendered||saved){
   originalText.set(node,{from:source,last:rendered});
   if(current!==rendered)node.data=rendered;
  }
 }else if(node.nodeType===1&&!node.closest(ignore)){
  let cache=originalAttrs.get(node);
  for(const attr of attributes){
   const current=node.getAttribute(attr);
   if(!current)continue;
   const saved=cache?.[attr],source=saved&&saved.last===current?saved.from:current,rendered=english(source);
   if(source!==rendered||saved){
    if(!cache){cache={};originalAttrs.set(node,cache);}
    cache[attr]={from:source,last:rendered};
    if(current!==rendered)node.setAttribute(attr,rendered);
   }
  }
 }
}
function translateTree(root){
 translateNode(root);
 const iter=document.createTreeWalker(root,5);
 for(let n=iter.nextNode();n;n=iter.nextNode())translateNode(n);
}
const css=`
 :lang(en) .landing .kicker{visibility:hidden;margin-top:-.9em}
 :lang(en) #uiLangPanel{display:flex;align-items:center;justify-content:flex-end;gap:.55rem;margin:.65rem 0 0;font-size:.85rem}
 #uiLangPanel{display:flex;align-items:center;justify-content:flex-end;gap:.55rem;margin:.65rem 0 0;font-size:.85rem}
 #uiLangPanel select{background:#191c24;color:#f0dcc0;padding:.25rem .4rem;border:1px solid #8a6c50;border-radius:3px}
 :lang(en) #chapterCardName{max-width:22ch}
`;
const storyControl=()=>document.getElementById('storyLang');
function display(){
 document.documentElement.lang=locale;
 const title=document.querySelector('head title');if(title)translateTree(title);
 const main=document.querySelector('main')||document.body;if(main)translateTree(main);
 const card=document.getElementById('chapterCard');if(card&&!main?.contains(card))translateTree(card);
 const mark=document.querySelector('.landing .title-wordmark');
 if(mark){
  const path=locale==='en'?'./moon-title-en.svg':'./moon-title.svg';
  if(mark.getAttribute('src')!==path)mark.setAttribute('src',path);
 }
 const id=locale==='en'?'AA3KBawI-hU':'Xcoz-5u-X6o';
 const video=document.querySelector('[data-trailer="embed"]'),watch=document.querySelector('[data-trailer="watch"]'),play=document.querySelector('.landing .play');
 const embedURL='https://www.youtube-nocookie.com/embed/'+id,watchURL='https://www.youtube.com/watch?v='+id;
 if(video&&video.getAttribute('src')!==embedURL)video.setAttribute('src',embedURL);
 if(watch&&watch.getAttribute('href')!==watchURL)watch.setAttribute('href',watchURL);
 if(play){
  const href=play.getAttribute('href'),next=href.replace(/&lang=(?:en|ja)/,'')+'&lang='+locale;
  if(next!==href)play.setAttribute('href',next);
 }
 const select=document.getElementById('uiLang')||storyControl();
 if(select&&select.value!==locale)select.value=locale;
}
function change(value){
 if(value!=='ja'&&value!=='en')return;
 locale=value;
 try{localStorage.setItem(key,value);}catch{}
 if(explicit==='ja'||explicit==='en'){
  const u=new URL(location.href);u.searchParams.set('lang',value);try{history.replaceState(history.state,'',u);}catch{}
 }
 if(window.TailsStory&&window.TailsStory.lang!==locale)window.TailsStory.select(locale);
 display();
 document.dispatchEvent?.(new Event('tails-demo-v371-language'));
}
function start(){
 const main=document.querySelector('main')||document.body;if(!main)return;
 if(!document.getElementById('tailsUIStyle')){
  const st=document.createElement('style');st.id='tailsUIStyle';st.textContent=css;document.head.append(st);
 }
 if(main.classList.contains('landing')&&!document.getElementById('uiLangPanel')){
  const row=document.createElement('div');row.id='uiLangPanel';
  row.innerHTML='<label for="uiLang">言語 / Language</label><select id="uiLang"><option value="ja" lang="ja">日本語</option><option value="en" lang="en">English</option></select>';
  main.querySelector('.title-block')?.before(row);
 }
 const select=document.getElementById('uiLang')||storyControl();
 if(select){select.value=locale;select.addEventListener('change',()=>change(select.value));}
 if(window.TailsStory&&window.TailsStory.lang!==locale)window.TailsStory.select(locale);
 display();
 const obs=new MutationObserver(records=>{
  if(locale!=='en')return;
  const changed=new Set();
  for(const rec of records){
   if(rec.type==='childList')for(const n of rec.addedNodes)changed.add(n);
   else changed.add(rec.target);
  }
  for(const n of changed)if(n.isConnected){if(n.nodeType===1)translateTree(n);else translateNode(n);}
 });
 const options={subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:attributes};
 obs.observe(main,options);
 const card=document.getElementById('chapterCard');if(card&&!main.contains(card))obs.observe(card,options);
}
document.documentElement.lang=locale;
window.TailsUI={t:english,phrase,get lang(){return locale;},select:change};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();

})();
