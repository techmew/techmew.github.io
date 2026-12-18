(() => {
"use strict";
const X=2570,Y=705, YEAR=120, EASE=95;
const inventory=new WeakMap(), rattles=new WeakMap();
const movers=new Set(["cat","dog","wolf","fox","raccoon","tanuki","badger","deer","boar","serow","blackBear","macaque","otter","tibetanFox","cheetah","leopard","snowLeopard","jaguar"]);
function local(p,t,o){return !!(p&&p.hp>0&&t>=YEAR&&!o.closed&&movers.has(p.type)&&Math.abs(p.x-2750)<470&&Math.abs(p.y-Y)<370);}
function location(buildings){
 const b=buildings?.find(b=>b.interior&&b.x===X&&b.y===Y);
 if(!b)return null;
 const x=b.x+b.w*.5;
 return {x,door:{x,y:b.y-45},crate:{x,y:b.y+b.h*.71},parcel:{x:x-47,y:b.y+63},stash:{x:x-66,y:b.y+b.h*.52},safe:{x,y:b.y-150},rattle:{x:x-84,y:b.y-56},bench:{x:x-141,y:b.y-118},corner:{x:x-73,y:b.y-104},from:b.y+32,to:b.y+b.h*.58};
}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const ground=p=>!p.flying&&!(p.jumpTime>0||p.pounceTime>0||p.fallTime>0||p.groundZ>14);
function burden(p){const s=p&&inventory.get(p);return s?.phase==="return"?(s.light?.97:1-Math.max(.07,Math.min(.23,.34-.0065*(p.r||16)))):1;}
function interact(p,t,o){
 const site=location(o.buildings);
 if(!site||!local(p,t,o)||!ground(p))return false;
 let s=inventory.get(p);
 if(canChooseAid(p,t,o,site,s)) {
  deliver(p,t,o,site,s,true);
  return true;
 }
 if((s?.phase==="return"||s?.phase==="stashed")&&gap(p,site.rattle)<=28&&o.visible(p,site.rattle)&&o.clear?.(site.rattle,p)){
  const r=rattles.get(p);
  if(r&&t<r.ready)return true;
  rattles.set(p,{fire:t+1.4,ready:t+16,ring:0});
  o.signal("rattleSet",site.rattle);
  return true;
 }
 // The recess is optional: leave the load, lead a threat away, then retrieve it.
 if((s?.phase==="return"||s?.phase==="stashed")&&gap(p,site.stash)<=32&&o.visible(p,site.stash)&&o.clear?.(site.stash,p)){
  if(s.phase==="stashed"&&p.carry){o.signal("busy",site.stash);return true;}
  s.phase=s.phase==="stashed"?"return":"stashed";
  if(s.phase==="return")s.walkout=false;
  o.signal(s.phase==="stashed"?"stash":"retrieve",site.stash);
  return true;
 }
 const pickup=[site.crate,site.parcel].filter(q=>gap(p,q)<=36&&o.visible(p,q)).sort((a,b)=>gap(p,a)-gap(p,b))[0];
 if(!pickup)return false;
 if(s?.phase==="return"||s?.phase==="stashed"){o.signal(s.phase==="stashed"?"stashWaiting":"already",pickup);return true;}
 if((s?.until??0)>t){o.signal("restock",pickup);return true;}
 if(p.carry){o.signal("busy",pickup);return true;}
 s={phase:"return",light:pickup===site.parcel,until:0,noisy:!!s?.noisy,at:t,walkout:false,lastCreak:s?.lastCreak??-Infinity};
 inventory.set(p,s);o.signal("take",pickup,{light:s.light});
 return true;
}
function medicalRoute(p,o,s){
 // Don't advertise an impassable alley after an era or terrain change.
 if(!o.clear)return false;
 return [s.corner,s.bench].every(q=>o.clear(q,p))&&o.visible(s.door,s.corner)&&o.visible(s.corner,s.bench);
}
function tick(p,t,o){
 const s=p&&inventory.get(p),site=location(o.buildings);
 if(!site||!p)return;
 if(!local(p,t,o)){
  const r=rattles.get(p);if(r)r.fire=0;
  if(s?.phase==="return"||s?.phase==="stashed"){
   s.phase="leave";s.noisy=false;
   if(!o.closed&&p.hp>0)o.signal("lost",p);
  }
  return;
 }
 const r=rattles.get(p);
 if(r?.fire&&r.fire<=t){
  r.fire=0;
  if(o.clear?.(site.rattle,p)){r.ring=t+2.2;o.signal("rattle",site.rattle);}
 }
 if(!ground(p))return;
 const step=s||{phase:"seek",until:0,noisy:false,lastCreak:-Infinity};
 if(!s)inventory.set(p,step);
 if((step.until??0)>t)return;
 if((step.phase==="return"||step.phase==="stashed")&&t-step.at>65){step.phase="seek";step.noisy=false;o.signal("lost",p);}
 if(p.y>=site.from&&p.y<=site.to&&Math.abs(p.x-site.x)<20&&o.speed>EASE&&t-step.lastCreak>1.25){
  step.lastCreak=t;step.noisy=true;o.signal("creak",p);
 }
 if(step.phase!=="return")return;
 if(gap(p,site.door)<39||o.sideExit?.(p))step.walkout=true;
 if(!step.walkout)return;
 const medic=offerAid(p,step,o,site);
 if(medic&&!step.medicalCorner&&gap(p,site.corner)<32&&o.visible(p,site.corner)){step.medicalCorner=true;o.signal("corner",site.corner);}
 if(gap(p,site.safe)<=44&&o.visible(p,site.safe))deliver(p,t,o,site,step,false);
}
function offerAid(p,step,o,site){
 return step?.phase==="return"&&step.walkout&&p.maxHp>p.hp&&medicalRoute(p,o,site);
}
function canChooseAid(p,t,o,site,step){
 return offerAid(p,step,o,site)&&step.medicalCorner&&t>=step.until&&t-step.at<=65&&
  gap(p,site.bench)<=35&&o.visible(p,site.bench);
}
function deliver(p,t,o,site,step,firstAid) {
 const target=firstAid?site.bench:site.safe;
 const food=Math.min(100-p.hunger,firstAid?(step.light?5:9):step.light?11:step.noisy?14:23);
 const sp=Math.min((p.maxSp||100)-p.sp,firstAid?(step.light?12:19):step.light?18:step.noisy?15:32);
 const hp=firstAid?Math.max(0,Math.min((p.maxHp||p.hp)-p.hp,step.light?12:step.noisy?17:25)):0;
 const snapshot=[p.hunger,p.sp,p.hp],wasNoisy=step.noisy;
 p.hunger+=Math.max(0,food);p.sp+=Math.max(0,sp);
 p.hp+=hp;step.phase="cool";step.until=t+145;step.noisy=false;
 if(!o.save()){
  [p.hunger,p.sp,p.hp]=snapshot;step.phase="return";step.noisy=wasNoisy;step.until=t+1.25;o.signal("saveError",target);
  return;
 }
 o.signal("finish",target,{food:Math.max(0,food),sp:Math.max(0,sp),hp,aid:firstAid});
}
function draw(c,p,t,o){
 const s=p&&inventory.get(p),site=location(o.buildings);
 if(!site||!local(p,t,o)||(s?.phase!=="return"&&(s?.until??0)>t))return;
 const goal=s?.phase==="stashed"?site.stash:s?.phase==="return"?(s.walkout?site.safe:site.door):p.y<Y+12?site.door:site.crate;
 const q=o.project(goal.x,goal.y,12);
 if(!q)return;
 const ink=s?.phase==="stashed"?"#b8dbff":s?.phase==="return"?"#aff1bf":"#ffc888";
 c.save();c.strokeStyle=ink;c.fillStyle=ink;
 for(let i=0;i<=7;i++){
  const y=site.from+(site.to-site.from)*i/7;
  const wood=o.project(site.x,y,4),mat=o.project(site.x-35,y,4);if(!wood||!mat)continue;
  c.globalAlpha=.7;
  c.strokeStyle="#c7955f";c.lineWidth=2;c.beginPath();c.moveTo(wood.x-9,wood.y+1);c.lineTo(wood.x+9,wood.y-1);c.stroke();
  c.fillStyle="#6da18f";c.fillRect(mat.x-2,mat.y-2,4,4);
 }
 c.globalAlpha=1;c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=2;
 if(goal===site.safe&&offerAid(p,s,o,site)){
  const points=[site.door,site.corner,site.bench].map(a=>o.project(a.x,a.y,5));
  if(points.every(Boolean)){
   c.strokeStyle="#87d8ee";c.fillStyle="#b8efff";c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();
   points.forEach((v,i)=>i?c.lineTo(v.x,v.y):c.moveTo(v.x,v.y));c.stroke();c.setLineDash([]);
   const v=points[s.medicalCorner?2:1];if(v.x>=0&&v.x<=o.width&&v.y>=0&&v.y<=o.height){
    c.fillRect(v.x-6,v.y-15,12,4);c.fillRect(v.x-2,v.y-19,4,12);
    const txt=s.medicalCorner?(o.en?"Hold action: trade bag for first aid":"○長押し：袋と引き換えに手当て"):(o.en?"Blue alley → optional first aid":"青い路地 → 手当てを選べる");
    c.textAlign="center";c.font="bold 12px sans-serif";c.strokeStyle="#14202b";c.lineWidth=4;
    // Close camera angles can project both destinations onto the same row.
    const x=Math.max(6,Math.min(o.width-6,v.x)),room=Math.max(0,o.width-16);
    const y=v.y-((Math.abs(v.x-q.x)<180&&Math.abs(v.y-q.y)<18)?46:23);
    c.strokeText(txt,x,y,room);c.fillText(txt,x,y,room);
   }
  }
  c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=2;
 }
 if(goal===site.crate){
  const v=o.project(site.parcel.x,site.parcel.y,10);
  if(v&&v.x>=0&&v.x<=o.width&&v.y>=0&&v.y<=o.height){
   c.strokeStyle="#ade8c6";c.fillStyle="#354235";c.fillRect(v.x-7,v.y-10,14,9);c.strokeRect(v.x-7,v.y-10,14,9);
   c.fillStyle="#ade8c6";c.fillRect(v.x-1,v.y-10,2,8);
   c.textAlign="center";c.font="bold 12px sans-serif";c.strokeStyle="#1b2420";c.lineWidth=4;
   const small=o.en?"Hold: light parcel · quick exit":"○長押し：軽い小包・すぐ退ける";
   c.strokeText(small,v.x,v.y-16);c.fillText(small,v.x,v.y-16);
  }
 }
 if((s?.phase==="return"||s?.phase==="stashed")&&o.clear?.(site.stash,p)){
  const v=o.project(site.stash.x,site.stash.y,8);
  if(v&&v.x>=0&&v.x<=o.width&&v.y>=0&&v.y<=o.height){
   c.fillStyle="#1a282f";c.strokeStyle="#b8dbff";c.lineWidth=2;
   c.fillRect(v.x-13,v.y-6,26,13);c.strokeRect(v.x-13,v.y-6,26,13);
   c.fillStyle="#567d9a";c.fillRect(v.x-12,v.y+2,24,4);
   if(s.phase==="stashed"){c.fillStyle="#ab754b";c.fillRect(v.x-7,v.y-12,15,13);c.fillStyle="#ffdb99";c.fillRect(v.x-2,v.y-12,4,9);}
   if(gap(p,site.stash)<105){
    const txt=s.phase==="stashed"?(o.en?"Hold: take the bag":"長押し：荷物を取り出す"):(o.en?"Hold: set the bag down":"長押し：荷物を置く");
    c.textAlign="center";c.font="bold 12px sans-serif";c.strokeStyle="#14202b";c.lineWidth=4;c.fillStyle="#dbedff";c.strokeText(txt,v.x,v.y-20);c.fillText(txt,v.x,v.y-20);
   }
  }
 }
 if((s?.phase==="return"||s?.phase==="stashed")&&o.clear?.(site.rattle,p)){
  const v=o.project(site.rattle.x,site.rattle.y,9),r=rattles.get(p);
  if(v&&v.x>=0&&v.x<=o.width&&v.y>=0&&v.y<=o.height){
   c.fillStyle="#84664e";c.strokeStyle="#f5c77d";c.lineWidth=2;
   c.fillRect(v.x-8,v.y-5,16,11);c.strokeRect(v.x-8,v.y-5,16,11);
   c.beginPath();c.moveTo(v.x-7,v.y-4);c.lineTo(v.x+8,v.y+6);c.stroke();
   if(r?.ring>t){const w=1-(r.ring-t)/2.2;c.globalAlpha=1-w;c.beginPath();c.ellipse(v.x,v.y,8+32*w,4+14*w,0,0,6.3);c.stroke();c.globalAlpha=1;}
   if(gap(p,site.rattle)<63&&(!r||r.fire>t||r.ready<=t)){
    const msg=r?.fire>t?(o.en?"Run now!":"今のうちに離れろ！"):(o.en?"Hold: set a noisy crate":"長押し：木箱の音で誘導");
    c.textAlign="center";c.font="bold 12px sans-serif";c.lineWidth=4;c.strokeStyle="#1b1914";c.fillStyle="#ffe0a5";c.strokeText(msg,v.x,v.y-18);c.fillText(msg,v.x,v.y-18);
   }
  }
 }
 c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=2;
 if(goal!==site.stash&&q.x>=0&&q.x<=o.width&&q.y>=0&&q.y<=o.height){
  c.beginPath();c.ellipse(q.x,q.y,13,6,0,0,6.29);c.stroke();
  const take=goal===site.crate;
  if(take){c.fillStyle="#5b402d";c.fillRect(q.x-10,q.y-14,20,11);c.strokeRect(q.x-10,q.y-14,20,11);c.fillStyle=ink;c.fillRect(q.x-2,q.y-13,4,9);}
  const label=s?.phase==="return"?(goal===site.safe?(o.en?"Walk here: food and stamina":"歩いて納品：満腹・持久"):(o.en?"Back through the door":"入口から戻る")):
   take?(o.en?"Hold: full sack · better haul":"○長押し：奥の物資袋・中身多め"):(o.en?"Ruined supply shop":"廃商店の備蓄");
  c.textAlign="center";c.font="bold 12px sans-serif";c.strokeStyle="#191a19";c.lineWidth=4;c.strokeText(label,q.x,q.y-19);c.fillText(label,q.x,q.y-19);
 }
 if(s?.phase==="return"){
  const r=o.project(p.x,p.y,23);
  if(r){
   c.fillStyle="#6f4c2f";c.fillRect(r.x+10,r.y+1,s.light?7:10,s.light?6:8);c.strokeStyle="#ffdfaa";c.lineWidth=1.5;c.strokeRect(r.x+10,r.y+1,s.light?7:10,s.light?6:8);
   c.fillStyle="#ffdfaa";c.fillRect(r.x+13,r.y,s.light?2:3,s.light?6:8);
  }
 }
 c.restore();
}
function map(c,Xm,Ym,p,t,o){
 const s=p&&inventory.get(p),site=location(o.buildings);
 if(!site||!local(p,t,o)||(s?.phase!=="return"&&(s?.until??0)>t))return;
 const a=s?.phase==="stashed"?site.stash:s?.phase==="return"?(s.walkout?site.safe:site.door):site.door;
 c.fillStyle=s?.phase==="stashed"?"#b8dbff":s?.phase==="return"?"#aff1bf":"#ffc888";
 c.fillRect(Xm(a.x)-3,Ym(a.y)-3,6,6);
 if(offerAid(p,s,o,site)){
  const q=s.medicalCorner?site.bench:site.corner;
  c.fillStyle="#9bdff3";c.fillRect(Xm(q.x)-2,Ym(q.y)-2,5,5);
 }
}
function handlesDoor(b,p,t,o){
 const s=p&&inventory.get(p);
 return b?.x===X&&b?.y===Y&&local(p,t,o)&&(s?.phase==="return"||(s?.until??0)<=t);
}
window.WildRuinSupply={tick,draw,map,interact,burden,location,handlesDoor};
})();