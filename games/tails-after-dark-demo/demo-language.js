/* One engine and one save for both storefront languages. UI and share copy only. */
(() => {
 const query=new URLSearchParams(location.search),en=query.get('lang')==='en';
 const words={
 '月夜のしっぽ':'Tails After Dark','TAILS AFTER DARK · 体験版':'TAILS AFTER DARK · FREE DEMO',
 '第1夜　雨の抜け道':'Night 1 · Rain Alley','第2夜　排水路の赤い灯':'Night 2 · Red Lights','第3夜　閉じた配送所':'Night 3 · Closed Depot',
 '第1・2夜＋罠の体験版':'Nights 1–2 + trap trial','住宅街':'the rain alley','旧排水路':'the old drains','配送所':'the depot',
 'ゲームメニュー':'Game menu','音と配信の設定':'Audio and streaming','一時停止':'Pause','再開':'Resume','タイトルへ戻る':'Back to title',
 '子猫の声をたどる':'Follow the kitten','夜の路地':'In the alley','グロ注意：怪異による猫の捕食・流血表現があります。':'Content warning: cat predation and blood.','捕食演出を控えめにする':'Tone down capture scenes',
 '雨の路地、左スティックまたは矢印キーで猫を操作':'Move the cat with the left stick or arrow keys',
 '雨の路地、猫と三体の赤い目の怪異':'A cat in a rainy alley stalked by red-eyed creatures',
 '移動スティック':'Movement stick','ダッシュ体力':'Sprint stamina','アクション':'Action','夜に呑まれた':'Lost in the night',
 '続きから':'Continue','第1夜を始める':'Start Night 1','第3夜 罠の体験を始める':'Start the trap trial','クリア済みの夜':'Replay a cleared night','もう一度遊ぶ夜':'Cleared nights',
 'この面をやり直す':'Try again','第2夜へ進む':'Next: Night 2','画像付きでXへ':'Share to X with image','閉じる':'Close',
 'プレイ画面と結果を収めたキャプチャ':'Gameplay screenshot and result','投稿文':'Post text','画像を共有':'Share image','PNGを保存':'Save PNG','投稿文をコピー':'Copy post','Xを開いて添付':'Open X and attach',
 '助っ人投票':'Viewer vote','1：別の路地におとりの音　2：7秒だけ消灯':'1: decoy in another alley · 2: lights out for 7 seconds',
 '模擬票 1':'Test vote 1','模擬票 2':'Test vote 2','締め切る':'Close vote','BGM':'Music','環境音':'Ambience','鳴き声':'Cat calls','効果音':'Sound effects','音をミュート':'Mute audio','音を出す':'Unmute audio','模擬投票':'Simulate votes',
 '救出失敗':'Rescue failed','子猫を出口まで':'Take the kitten to the exit','格子か整備足場で対岸へ':'Cross by gate or ledge','発見された':'Spotted','最後の場所を捜索中':'Creature searching','物音を調べている':'Noise investigated','おとりの音を追っている':'Following the decoy','追跡が途切れた':'Lost the creature','行動不能':'Game over','捕まった':'Caught','一時停止中':'Paused','忍び足':'Sneaking','物陰':'Cover','草むら':'Tall grass','土管':'Pipe','木箱':'Crate',
 'ダッシュ':'Sprint','缶を投げる':'Throw can','離して投票':'Release to open vote','ジャンプ中':'Jumping','出る':'Leave cover','隠れる':'Hide','飛び移る':'Jump across','近道を開ける':'Open shortcut','格子を開ける':'Open gate','看板を消す':'Cut the lights',
 '火柱に巻き込まれた':'Caught by the flames','火柱が消えてから渡ろう。':'Wait for the flames to die down.','怪異に捕まった。':'The creature caught you.',
 '夜に呑まれた。':'Lost in the night.','子猫を連れて帰った。':'Kitten rescued.','救出成功':'Rescued','子猫を連れて帰れた！':'I brought the kitten home!','怪異の街から帰れなかった…':'I did not make it out of the alley.',
 '体験版クリア。子猫を2匹とも連れ帰った。':'Demo complete. Both kittens are home.','罠の体験クリア。':'Trap trial complete.',
 '空き缶':'Can','近道':'Shortcut','足場':'Ledge','足止め中':'Held','足止め格子':'Snare','火炎センサー':'Heat sensor','小鈴':'Bell','カン！':'CLANG!',
 '強風 →':'Gust →','風 →':'Wind →','踏切警報':'Rail warning','遮断中':'Crossing closed','踏切開放':'Crossing open','看板・消灯予兆':'Lights flickering','看板・消灯':'Lights off','看板・点灯':'Lights on',
 '空き缶を格子に向けて投げ、怪異を足止めした隙に子猫を救おう。':'Throw a can at the floor snare, then grab the kitten while the creature is held.',
 '空き缶を格子の方に投げると、怪異をおびき寄せられる。':'Aim a can at the floor snare to lure the creature.',
 'カン！ 怪異が着地音に振り向いた。':'Clang! The creature turned toward the sound.',
 'カン！ 誰も来ない。空き缶は拾い直せる。':'Clang! No one came. You can pick up the can again.',
 '格子が怪異を3秒だけ足止めした！ 今のうちに抜けよう。':'The snare holds it for three seconds. Go!',
 '北の通用口か格子の通路を通って、黄色い出口に戻ろう。':'Return to the yellow exit via the north door or the snare corridor.',
 '空き缶を投げた。':'Can thrown.','空き缶を拾った。':'Can picked up.','落ちた空き缶を拾い直した。':'Can recovered.',
 '缶が壁に当たりそう。通れる方向を向いて投げよう。':'Face a clear corridor before throwing.',
 '怪異が「？」と立ち止まった。3秒の隙に離れよう。':'The creature will search for three seconds. Move now.',
 '子猫が鳴いた。怪異が声の方を探る。':'The kitten cried. A creature is listening.',
 '子猫といっしょに出口へ帰った。':'You made it out with the kitten.',
 '怪異がおとりの音を追っている。その隙に離れよう。':'It followed the decoy. Now is your chance.',
 '見つかった。角を曲がるか、草むらで視線を切ろう。':'Spotted! Turn a corner or slip into tall grass.',
 '視線は切れた。怪異はさっきの場所を探している。':'Out of sight. The creature is searching your last position.',
 '追跡が途切れた。足音を立てずに先へ。':'You lost it. Move quietly.',
 '高い足場へ飛び移った！ 怪異は向こう側へ回り込む。':'Crossed the ledge. The creature has to go around.',
 '着地。怪異が回り込む前に、離れるか隠れよう。':'Down safely. Get clear before the creature loops around.',
 '子猫を抱いた瞬間、灯りが落ちた。東端の非常灯の下に、帰りの足場が見える。':'The lights went out. The east ledge by the emergency light offers a way back.',
 '雨に混じって、爪がアスファルトをひっかく。子猫の声は路地の奥。':'Claws scrape the pavement. The kitten is somewhere deeper in the alleys.',
 'キャプチャを準備中…':'Preparing screenshot…','画像を準備できなかったため、X投稿は開けません。':'Could not prepare the screenshot. No post was opened.',
 'PNGを作れなかったため、X投稿は開けません。':'Could not create the PNG. No post was opened.',
 'PNGを保存してから、Xで画像を添付してください。':'Save the PNG, then attach it on X.','共有先にXがなければ、PNGを保存してからXで添付できます。':'If X is not in the share menu, save the PNG and attach it on X.',
 '共有先で画像と投稿文を確認してから投稿してください。':'Check your image and text in the share app before posting.',
 'この端末では直接共有できません。PNGを保存してXで添付してください。':'Sharing is unavailable here. Save the PNG and attach it on X.',
 'Xを開いたら、保存したPNGを画像ボタンから添付してください。':'Attach the saved PNG when X opens.',
 '投稿文をコピーしました。画像も添付して投稿してください。':'Text copied. Remember to attach the image.',
 '選択した投稿文をコピーしてください。':'Copy the selected post text.'
 };
 const tokens=[['に隠れている',' · hidden'],['物陰で聞こえる：','From cover: '],['爪が擦れる音','Claws scraping'],['水をかき分ける音','Water splashing'],['硬い足音','Heavy footsteps'],['怪異が飛びかかる！','It lunges!'],['近く','nearby'],[' · 左',' · left'],[' · 右',' · right'],[' ／ 固定ステージ',' · Fixed stage'],[' ／ DEBUG・記録なし',' · Test only']];
 const t=(s,fallback)=>{
  if(!en||typeof s!=='string'||!s)return s;
  if(Object.prototype.hasOwnProperty.call(words,s))return words[s];
  if(/^缶 [0-9]+$/.test(s))return 'Cans '+s.slice(2);
  const n=s.match(/^第([0-9]+)夜(へ進む)?$/);
  if(n)return (n[2]?'Next: ':'')+'Night '+n[1];
  let result=s;
  if(s.includes(' · ')||s.endsWith('に隠れている')||s.includes('怪異が飛びかかる！')||s.includes(' ／ ')){
   result=result.split(' · ').map(x=>words[x]||x).join(' · ');
   for(const [a,b] of tokens)result=result.replaceAll(a,b);
   for(const [a,b] of Object.entries(words))if(a.length>1&&result.startsWith(a))result=b+result.slice(a.length);
   if(result.includes('It lunges!'))return 'It lunges!';
  }
  return fallback&&/[\u3040-\u30ff\u3400-\u9fff]/.test(result)?fallback:result;
 };
 function shell(){
  if(!en)return;
  document.documentElement.lang='en';
  document.title='Tails After Dark · Free demo';
  const walk=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){
   const el=walk.currentNode,raw=el.nodeValue,trim=raw.trim();
   if(trim&&t(trim)!==trim)el.nodeValue=raw.replace(trim,t(trim));
  }
  for(const el of document.querySelectorAll('main [title],main [aria-label],main [alt]'))
   for(const key of ['title','aria-label','alt'])if(el.hasAttribute(key))el.setAttribute(key,t(el.getAttribute(key)));
  document.querySelector('.field-nav a').setAttribute('href','./en.html');
 }
 window.TailsDemoLocale={en,t,shell};
})();
