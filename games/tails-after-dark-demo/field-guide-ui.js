(()=>{'use strict';
 const el=document.getElementById('fieldGuide');
 if(!el||!window.TailsFieldGuideCards)return;
 const make=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
 const t={
  ja:{tab:'アイテム・仕掛け',title:'アイテム・仕掛け',intro:'ゲーム画面を切り出した図鑑。見分け方と使い方を、ひとつずつ紹介します。',basic:'基本の道具と動き',main:'通り道の仕掛け',later:'終盤・追加の仕掛けを見る（ネタバレあり）',catalog:'持ち運べる罠 全13種類',watch:'映像で操作を見る',alt:'ゲーム画面：'},
  en:{tab:'Items & mechanics',title:'Items & mechanics',intro:'See what each item or mechanism looks like in the game and how to use it.',basic:'Basic items and moves',main:'Ways through the town',later:'Show late-game and extra mechanics (spoilers)',catalog:'All 13 portable traps',watch:'Watch how to use it',alt:'In-game view: '}
 };
 const markers={
  'festival-lantern':[['点灯','消灯'],['Lit','Dark']],
  'autumn-gust':[['突風の予告'],['Gust warning']],
  'stair-fan':[['送風中の鉄板'],['Fan running']],
  'shrine-drum':[['音が鳴る間の板'],['Drum masking these boards']],
  'shutter-lever':[['東の非常レバー'],['East emergency lever']]
 };
 let last=null;
 function render(){
  const lang=(window.TailsUI?.lang||document.documentElement.lang)==='en'?'en':'ja';
  if(last===lang)return;last=lang;
  const open=new Set([...el.querySelectorAll('details[open]')].map(n=>n.id));
  const L=t[lang],en=lang==='en',tab=document.getElementById('tab-field-guide');
  if(tab)tab.textContent=L.tab;
  const title=make('h2',L.title),intro=make('p',L.intro);
  intro.className='field-guide-intro';
  const groups=['basic','main'].map(key=>{
   const section=make(key==='later'?'details':'section');
   section.className='field-guide-group';
   if(key==='later'){section.id='field-spoilers';section.open=open.has(section.id);}
   section.append(make(key==='later'?'summary':'h3',L[key]));
   const grid=make('div');grid.className='field-guide-grid';
   for(const [id,group,ja,jdesc,name,desc] of window.TailsFieldGuideCards){
    if(group!==key)continue;
    const n=make('article');n.className='field-guide-card';n.id='field-'+id;n.dataset.guideId=id;
    const pic=make('img'),label=en?name:ja,body=make('div');
    pic.alt=L.alt+label;pic.width=320;pic.height=192;pic.loading='lazy';pic.decoding='async';
    pic.src='./field-guide-'+id+'.webp';
    body.append(make('h4',label),make('p',en?desc:jdesc));
    // Optional: enable only IDs verified by the tutorial owner in the same release.
    if(window.TailsFieldGuideVideoIds?.includes(id)){
     const watch=make('a',L.watch);watch.className='field-guide-watch';
     const params=new URLSearchParams({guide:'1',step:({"cover-hide":"cover-hide","drain-pump":"drain-pump","market-power":"market-power","rail-crossing":"rail-crossing","house-latch":"house-wedge"})[id]||id,lang,v:"313-demo4"});
     watch.href='./stalk.html?'+params.toString();watch.setAttribute('aria-label',label+'：'+L.watch);
     body.append(watch);
    }
    const frame=make('figure');frame.className='field-guide-frame';frame.append(pic);
    if(markers[id]){
     const tags=make('figcaption');tags.className='field-guide-frame-marks';
     tags.append(...markers[id][en?1:0].map(word=>make('span',word)));
     frame.append(tags);
    }
    n.append(frame,body);grid.append(n);
   }
   section.append(grid);
   if(key==='basic'&&window.TailsFieldGuideTraps.length){
    const catalog=make('details'),list=make('ul');
    catalog.id='field-trap-catalog';catalog.className='field-catalog';catalog.open=open.has(catalog.id);
    catalog.append(make('summary',L.catalog));list.className='field-catalog-grid';
    for(const [id,ja,name] of window.TailsFieldGuideTraps){
     const li=make('li'),icon=make('img'),label=en?name:ja;
     li.id='field-trap-'+id;
     icon.alt='';icon.loading='lazy';icon.decoding='async';icon.width=80;icon.height=64;
     icon.src='./field-guide-catalog-'+id+'.webp';
     li.append(icon,make('span',label));list.append(li);
    }
    catalog.append(list);section.append(catalog);
   }
   return section;
  });
  el.replaceChildren(title,intro,...groups);
 }
 document.addEventListener('tails-language',render);
 window.addEventListener('pageshow',render);
 render();
})();
