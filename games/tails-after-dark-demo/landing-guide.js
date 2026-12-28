(() => {
'use strict';
const tabs=[...document.querySelectorAll('#guideTabs [role=tab]')];
const list=document.querySelector('#guideTrophies');
function node(tag,value){const n=document.createElement(tag);n.textContent=value;return n;}
function draw(){
 const en=window.TailsUI?.lang==='en';
 const lib=window.TailsTrophies;if(!lib||!list)return;
 let earned=new Set();try{earned=lib.read(localStorage)}catch{}
 const head=document.querySelector('#guideTrophyCount');head.textContent=en?earned.size+' / '+lib.catalog.length+' unlocked':earned.size+' / '+lib.catalog.length+' 獲得';
 const groups=en?['Challenges','Story chapters','Extra nights']:['チャレンジ','本編の章','エクストラの夜'];
 const rows=[lib.catalog.slice(24),lib.catalog.slice(0,12),lib.catalog.slice(12,24)];
 list.replaceChildren(...rows.map((group,i)=>{
  const details=document.createElement('details');details.open=i===0;details.append(node('summary',groups[i]));
  const ul=document.createElement('ul');for(const [id,ja,name,a,b] of group){
   const li=document.createElement('li');const check=node('span',earned.has(id)?'✓':'◇');check.setAttribute('aria-hidden','true');li.dataset.earned=String(earned.has(id));
   li.append(check,node('strong',en?name:ja),node('small',en?b:a));ul.append(li);
  }details.append(ul);return details;
 }));
}
function activate(index,focus=false){
 tabs.forEach((tab,i)=>{
  const selected=i===index;
  tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
  document.getElementById(tab.getAttribute('aria-controls')).hidden=!selected;
 });
 if(focus)tabs[index].focus();
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>activate(i));
 tab.addEventListener('keydown',ev=>{
  const n=ev.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:ev.key==='ArrowRight'?(i+1)%tabs.length:ev.key==='Home'?0:ev.key==='End'?tabs.length-1:null;
  if(n!==null){ev.preventDefault();activate(n,true);}
 });
});
document.addEventListener('tails-demo-v371-language',draw);window.addEventListener('pageshow',draw);
draw();
})();
