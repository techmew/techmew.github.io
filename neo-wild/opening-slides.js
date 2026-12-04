/* Six illustrated opening scenes. No gameplay or save-schema changes. */
(()=>{
"use strict";
const SEEN="wild-reclaim-opening-slides-v1",slides=[{"title":"もうひとつの地球","lines":["ここは、もうひとつの地球。","人類の文明が崩れ、動物たちが生きる世界。"],"src":"./opening/slide-01.webp"},{"title":"世界の外にいるあなた","lines":["あなたの使命は、この世界を救うこと。","しかし、あなた自身は直接干渉できない。"],"src":"./opening/slide-02.webp"},{"title":"動物アバター","lines":["動物をアバターとして操り、","あなたの意志で世界の未来を変えよう。"],"src":"./opening/slide-03.webp"},{"title":"生き延びろ","lines":["飢餓、獣の攻撃、そして自然災害。","あらゆる脅威を乗り越え、生き延びろ。"],"src":"./opening/slide-04.webp"},{"title":"強くなれ","lines":["探索し、経験を積み、武器を集めよ。","来たる戦いに備えて強くなれ。"],"src":"./opening/slide-05.webp"},{"title":"セカイノオワリ","lines":["100年後、「セカイノオワリ」が現れる。","その存在を倒し、パラレルワールドの崩壊を防げ。"],"src":"./opening/slide-06.webp"}];
const $=id=>document.getElementById(id);
const root=$("opening-slides"),art=$("opening-art"),caption=$("opening-caption"),title=$("opening-title"),count=$("opening-count"),prev=$("opening-prev"),next=$("opening-next"),skip=$("opening-skip"),replay=$("opening-replay");
if(!root||!art||!caption||!title||!count||!prev||!next||!skip||!replay)return;
let index=0,active=false,automatic=false,finishCallback=null,priorFocus=null,priorInert=false,sessionSeen=false,startPoint=null;
const app=$("app");
function shouldShow(){try{return !sessionSeen&&localStorage.getItem(SEEN)!=="1"}catch(_){return !sessionSeen}}
function render(){
 const slide=slides[index];title.textContent=slide.title;caption.textContent=slide.lines.join("\n");
 count.textContent=(index+1)+" / "+slides.length;
 art.hidden=false;art.alt=slide.title;art.src=slide.src;
 prev.disabled=index===0;next.textContent=index===slides.length-1?(automatic?"冒険を始める":"タイトルへ戻る"):"次へ";
 skip.textContent=automatic?"スキップ":"閉じる";
 if(index+1<slides.length){const preload=new Image();preload.src=slides[index+1].src;}
}
function open(options={}){
 if(active)return false;
 active=true;automatic=!!options.automatic;finishCallback=typeof options.onFinish==="function"?options.onFinish:null;
 priorFocus=document.activeElement;priorInert=!!app?.inert;
 if(app)app.inert=true;
 index=0;startPoint=null;root.hidden=false;render();next.focus({preventScroll:true});return true;
}
function finish(){
 if(!active)return;
 const cb=finishCallback,wasAutomatic=automatic;active=false;finishCallback=null;startPoint=null;root.hidden=true;
 if(app)app.inert=priorInert;
 if(wasAutomatic){sessionSeen=true;try{localStorage.setItem(SEEN,"1")}catch(_){}}
 if(cb)cb();else if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
}
function move(delta){
 if(!active)return;
 if(delta>0&&index===slides.length-1){finish();return;}
 index=Math.max(0,Math.min(slides.length-1,index+delta));render();
}
art.addEventListener("error",()=>{art.hidden=true;});
prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));skip.addEventListener("click",finish);
art.addEventListener("pointerdown",e=>{if(!active||e.button>0||startPoint)return;startPoint={id:e.pointerId,x:e.clientX,y:e.clientY};art.setPointerCapture?.(e.pointerId);});
art.addEventListener("pointerup",e=>{
 if(!startPoint||startPoint.id!==e.pointerId)return;
 const dx=e.clientX-startPoint.x,dy=e.clientY-startPoint.y;startPoint=null;
 if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);
 else if(Math.hypot(dx,dy)<18)move(1);
});
for(const event of ["pointercancel","lostpointercapture"])art.addEventListener(event,e=>{if(startPoint?.id===e.pointerId)startPoint=null});
document.addEventListener("keydown",e=>{
 if(!active)return;
 e.stopImmediatePropagation();
 if(e.key==="Tab"){e.preventDefault();const options=[skip,prev,next].filter(b=>!b.disabled),i=options.indexOf(document.activeElement);options[(i+(e.shiftKey?-1:1)+options.length)%options.length].focus();return;}
 if(["ArrowRight","ArrowLeft","Enter"," ","Escape"].includes(e.key)){e.preventDefault();if(e.repeat)return;
  if(e.key==="Escape")finish();else if(e.key==="ArrowLeft")move(-1);else if((e.key==="Enter"||e.key===" ")&&[skip,prev,next].includes(document.activeElement))document.activeElement.click();else move(1);}
},true);
replay.addEventListener("click",()=>open());
window.WildOpening=Object.freeze({open,shouldShow,isOpen:()=>active,move,finish});
})();