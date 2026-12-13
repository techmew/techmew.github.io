/* Let vertical scrolling and pinch zoom remain native. A deliberate horizontal
   swipe inside a scene moves one page and never activates a final CTA. */
(() => {
 'use strict';
 function bind(dialog,step){
  if(!dialog)return;
  let p=null;
  dialog.addEventListener('pointerdown',e=>{
   if(!e.isPrimary){p=null;return;}
   if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
   const area=e.target?.closest?.('figure');
   if(!area||e.target.closest('button,a,input,select,summary')){p=null;return;}
   p={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  dialog.addEventListener('pointercancel',()=>{p=null;});
  dialog.addEventListener('close',()=>{p=null;});
  dialog.addEventListener('pointerup',e=>{
   const q=p;p=null;
   if(!q||e.pointerId!==q.id||!dialog.open)return;
   const dx=e.clientX-q.x,dy=e.clientY-q.y;
   if(Math.abs(dx)<46||Math.abs(dx)<Math.abs(dy)*1.4)return;
   step(dx<0?1:-1);
  });
 }
 window.TailsStorySwipe={bind};
})();
