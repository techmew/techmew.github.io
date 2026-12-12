/* Shared native Gamepad API input for the cover, game and desktop wrapper. */
(function(root){
 'use strict';
 const cap=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function axes(x=0,y=0,d=.20){
  x=Number.isFinite(x)?cap(x,-1,1):0;y=Number.isFinite(y)?cap(y,-1,1):0;
  const m=Math.hypot(x,y);
  if(m<=d)return [0,0];
  const k=Math.min(1,(m-d)/(1-d))/m;
  return [x*k,y*k];
 }
 function state(p){
  const b=i=>{const v=p?.buttons?.[i];return v?.pressed===true||Number(v?.value??v??0)>=.55;};
  const [x,y]=axes(p?.axes?.[0],p?.axes?.[1]);
  const dx=Number(b(15))-Number(b(14)),dy=Number(b(13))-Number(b(12));
  const [sx,sy]=axes(dx,dy,0);
  return {x:dx||dy?sx:x,y:dx||dy?sy:y,a:b(0),back:b(1),settings:b(2),view:b(3),pause:b(9),
   dir:dy<0?'up':dy>0?'down':dx<0?'left':dx>0?'right':Math.max(Math.abs(x),Math.abs(y))<.48?'':Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'};
 }
 function tracker(){
  let prev=state(),id=null,dir='',when=0,armed=false;
  return {tick(p,t,active=true){
   const now=state(p),disconnected=id!==null&&(!p||p.index!==id);
   if(!active||!p||disconnected){const canceled=prev.a||disconnected;prev=state();id=p?.index??null;dir='';armed=false;return {...state(),canceled};}
   id=p.index;
   if(!armed){if(!now.a&&!now.back&&!now.settings&&!now.view&&!now.pause&&!now.dir)armed=true;prev=now;return state();}
   let repeat='';
   if(now.dir!==dir){repeat=now.dir;dir=now.dir;when=t+330;}
   else if(dir&&t>=when){repeat=dir;when=t+112;}
   const out={...now,nav:repeat,aDown:now.a&&!prev.a,aUp:!now.a&&prev.a,backDown:now.back&&!prev.back,
    settingsDown:now.settings&&!prev.settings,viewDown:now.view&&!prev.view,pauseDown:now.pause&&!prev.pause};
   prev=now;return out;
  }};
 }
 function connect(nav,frame,doc){
  const t=tracker();let index=null;
  return now=>{
   let p=null;
   try{
    const pads=Array.from(nav.getGamepads?.()||[]).filter(p=>p&&p.connected!==false&&p.mapping==='standard'&&p.buttons?.length>=16);
    p=pads.find(g=>g.index===index)||pads.find(g=>{const s=state(g);return !!(s.dir||s.a||s.back||s.pause);})||pads[0]||null;
   }catch{}
   index=p?.index??null;frame(t.tick(p,now,!doc.hidden&&doc.hasFocus()),p);
  };
 }
 const selector='button,a[href],summary,input:not([type=hidden]),select';
 function visible(e){
  return !!e&&!e.disabled&&!e.closest('[hidden],[inert]')&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible';
 }
 function controls(scope){
  return Array.from(scope.querySelectorAll(selector)).filter(e=>visible(e)&&!e.matches('[data-dev-title],[aria-hidden=true]'));
 }
 function focus(e){if(!visible(e))return false;e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'});return true;}
 function menu(doc,o,opt={}){
  const modal=doc.querySelector('dialog[open]'),scope=modal||opt.scope||doc,items=controls(scope);
  if(!items.length)return false;
  let e=doc.activeElement;
  if(o.backDown){if(opt.back&&opt.back(modal)!==false)return true;if(modal){modal.close();return true;}}
  if(!items.includes(e)){
   if(!o.nav&&!o.aDown&&!o.pauseDown)return false;
   e=items.find(q=>!modal&&q.matches(opt.preferred||'[data-pad-primary]'))||items[0];focus(e);
   if(!o.aDown&&!o.pauseDown)return true;
  }
  if(o.nav){
   if(e.matches('input[type=range],select')&&/left|right/.test(o.nav)){
    const sign=o.nav==='left'?-1:1;
    if(e.tagName==='SELECT')e.selectedIndex=cap(e.selectedIndex+sign,0,e.options.length-1);
    else{const min=Number(e.min||0),max=Number(e.max||100),step=Number(e.step)||5;e.value=String(cap(Number(e.value)+sign*Math.max(step,(max-min)/20),min,max));}
    e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true;
   }
   const rect=e.getBoundingClientRect(),xc=(rect.left+rect.right)/2,yc=(rect.top+rect.bottom)/2;
   const vert=o.nav==='up'||o.nav==='down',sgn=/up|left/.test(o.nav)?-1:1;
   const candidates=items.filter(q=>q!==e).map(q=>{
    const b=q.getBoundingClientRect(),x=(b.left+b.right)/2-xc,y=(b.top+b.bottom)/2-yc;
    const primary=(vert?y:x)*sgn,other=Math.abs(vert?x:y);
    return [q,primary,primary+other*2.15];
   }).filter(a=>a[1]>4).sort((a,b)=>a[2]-b[2]);
   const index=items.indexOf(e);
   return focus(candidates[0]?.[0]||items[(index+sgn+items.length)%items.length]);
  }
  if(o.aDown||o.pauseDown){
   if(e.matches('select')){e.selectedIndex=(e.selectedIndex+1)%e.options.length;e.dispatchEvent(new Event('change',{bubbles:true}));}
   else if(!e.matches('input[type=range]'))e.click();
   return true;
  }
  return false;
 }
 const api={axes,state,tracker,connect,menu,visible};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else if(root)root.TailsPad=api;
})(typeof window==='undefined'?null:window);
