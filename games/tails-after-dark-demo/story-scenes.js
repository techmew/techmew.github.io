/* Tails After Dark: the same illustrations and timing in both languages. */
(() => {
 'use strict';
 const story={
  ja:{
   openingTitle:'月夜のしっぽのはじまり', endingTitle:'月夜のしっぽのおわり',
   start:'第1章を始める',viewOpening:'はじめの物語を見る',next:'次へ',prev:'戻る',skip:'スキップ',last:'最後へ',hold:'一時停止',resume:'自動再生',close:'閉じる',home:'タイトルへ',viewEnding:'エンディングを見る',credits:'制作・素材クレジット',
   opening:[
    ['からっぽの毛布','','あめのつよいよる、みゃあはいつもいっしょにいるこねこたちがいないことにきづきました。'],
    ['まちにつづく12のあしあととあやしいヘドロ','','みゃあが外をみてみると、12のあしあととあやしいヘドロが、まちにむかってつづいていました。'],
    ['こねこたちをさがすみゃあ','「こねこたちになにかあった？」','みゃあはいてもたってもいられず、12ひきのこねこたちをさがしにいくのでした。']],
   ending:[],
   openingAlt:['雨の音を聞きながら、みゃあが空っぽの毛布を見つめる。','戸口の外。小さな足あとと黒紫のヘドロが雨の道をまちへつづく。','みゃあが明るい家を出て、雨の路地へ足をふみ出す。'],
   endingAlt:[]
  },
  en:{
   openingTitle:'TAILS AFTER DARK · PROLOGUE',endingTitle:'TAILS AFTER DARK · EPILOGUE',
   start:'Begin Chapter 1',viewOpening:'Watch the prologue',next:'Next',prev:'Back',skip:'Skip',last:'To the end',hold:'Pause',resume:'Play',close:'Close',home:'Title screen',viewEnding:'Watch the ending',credits:'Credits',
   opening:[
    ['The Empty Blanket','','One night, as rain poured down, Myaa noticed that the kittens who were always with her were gone.'],
    ['Twelve Trails and Strange Sludge','','Myaa looked outside. Twelve trails of tiny pawprints led toward town beside a streak of strange sludge.'],
    ['Myaa Goes Looking','“Did something happen to the kittens?”','Myaa couldn’t sit still. She set out to find all twelve kittens.']],
   ending:[],
   openingAlt:['Myaa looks at the empty blanket as rain falls outside.','Tiny pawprints and dark sludge lead toward town in the rain.','Myaa leaves the warm house and steps into the rainy alley.'],
   endingAlt:[]
  }
 };
 let lang='ja';const key='tails-demo-v371-story-language-v1';
 try{const chosen=new URLSearchParams(location.search).get('lang');lang=(chosen==='en'||chosen==='ja')?chosen:localStorage.getItem(key)==='en'?'en':'ja';}catch{}
 const $=id=>document.getElementById(id);
 const t=()=>story[lang];
 function update(){
  const d=t();
  const texts={start:d.start,storyReplay:d.viewOpening, storyTitle:d.openingTitle, storyPrev:d.prev, storyNext:d.next, storySkip:d.skip,
   endingTitle:d.endingTitle,endingNavSkip:d.last,endingPrev:d.prev,endingNext:d.next,
   endingClose:d.close,endingHome:d.home,showEnding:d.viewEnding};
  for(const [k,v] of Object.entries(texts))if($(k))$(k).textContent=v;
  for(const [group,root] of [['opening',$('storyDialog')],['ending',$('endingDialog')]])if(root){
   root.lang=lang;
   const nodes=root.querySelectorAll('figure');nodes.forEach((node,i)=>{
    const row=d[group][i];if(!row)return;
    node.querySelector('.ending-chapter').textContent=String(i+1).padStart(2,'0')+'　'+row[0];
    const line=node.querySelector('.ending-line');line.textContent=row[1];line.hidden=!row[1];
    node.querySelector('.ending-caption').textContent=row[2];
    node.querySelector('img').alt=d[group+'Alt'][i];
   });
  }
  if($('endingCredits')?.querySelector('summary')){
   const q=$('endingCredits');q.querySelector('summary').textContent=d.credits;
   q.querySelector('p').innerHTML=lang==='en'?'Game: himaneko<br>Cat recording: Dan Crosby (CC BY-SA 3.0)<br>Sound effects: OwlishMedia, qubodup, rubberduck (CC0)<br>Cutscene illustrations: generated with OpenAI and edited for this game.':'制作：himaneko<br>猫の鳴き声：Dan Crosby（CC BY-SA 3.0）<br>効果音：OwlishMedia、qubodup、rubberduck（CC0）<br>場面イラスト：OpenAIで生成し、ゲーム用に編集。';
  }
  if($('storyLang'))$('storyLang').value=lang;
 }
 function select(v){if(v!=='ja'&&v!=='en')return;lang=v;try{localStorage.setItem(key,v);}catch{}update();}
 window.TailsStory={t,get lang(){return lang;},update,select};
})();
