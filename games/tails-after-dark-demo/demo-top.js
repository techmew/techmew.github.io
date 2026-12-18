(() => {
const list=document.querySelector('.guide-tabs'); if(!list)return;
const tabs=[...list.querySelectorAll('[role="tab"]')];
function activate(i,focus){tabs.forEach((t,k)=>{const yes=k===i;t.setAttribute('aria-selected',String(yes));t.tabIndex=yes?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!yes;});if(focus)tabs[i].focus();}
tabs.forEach((t,i)=>{t.addEventListener('click',()=>activate(i,false));t.addEventListener('keydown',e=>{const n=e.key==='ArrowRight'?(i+1)%tabs.length:e.key==='ArrowLeft'?(i+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:-1;if(n>=0){e.preventDefault();activate(n,true);}});});activate(0,false);
})();
