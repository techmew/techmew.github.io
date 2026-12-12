(() => {
"use strict";
const X=11400, SAFE=35, A=11380, B=11500;
const track=new WeakMap();
const land=new Set(["cat","dog","fox","wolf","deer","boar","tanuki","badger","serow","blackBear","otter"]);
const center=x=>window.WildMountain?.headwater?.yAt(x);
const mod=(x,m)=>((x%m)+m)%m;
function flow(t){
 const beat=mod(t-3,8);
 const state=beat<4.45?"clear":beat<5.75?"warning":"debris";
 const distance=Math.max(0,beat-5.75)*75;
 return {state,logs:state==="debris"?[11524-distance,11592-distance]:[]};
}
function active(p,t,o){
 const y=center(X);
 return !!(p&&p.hp>0&&Number.isFinite(y)&&t>=120&&!o.closed&&o.rain&&land.has(p.type)&&
  Math.abs(p.x-X)<245&&Math.abs(p.y-y)<220);
}
function tick(p,t,dt,o){
 if(!active(p,t,o)||p.flying||p.jumpTime>0||p.fallTime>0||p.pounceTime>0){const saved=p&&track.get(p);if(saved)saved.side=0;return;}
 if(!Number.isFinite(dt)||dt<=0)return;
 const open=window.WildMountain.headwater;
 const dy=p.y-center(p.x);
 let attempt=track.get(p);
 if(!attempt){attempt={side:0,until:0};track.set(p,attempt);}
 if(attempt.until>t)return;
 const side=Math.sign(dy);
 if(!attempt.side&&Math.abs(p.x-X)<60&&Math.abs(dy)>=SAFE&&Math.abs(dy)<=SAFE+40&&o.clear(p.x,p.y)){
  Object.assign(attempt,{side,at:t,entered:false,hit:false,last:"",impact:-Infinity});
 }
 if(!attempt.side)return;
 if(t-attempt.at>28||p.x<A-22||p.x>B+22||dy*attempt.side>145){attempt.side=0;return;}
 const f=flow(t);
 if(f.state!==attempt.last&&f.state==="warning")o.signal("warn",[X,center(X)]);
 attempt.last=f.state;
 if(open.fordAt(p.x,p.y,5)){
  attempt.entered=true;
  if(f.logs.some(x=>Math.abs(p.x-x)<Math.min(38,17+(p.r||16)*.55))&&t-attempt.impact>.55){
   attempt.hit=true;attempt.impact=t;
   o.move(p,-Math.min(20,6+16*dt),0);
   p.sp=Math.max(0,p.sp-12);
   o.signal("hit",[p.x,p.y]);
  }
 }
 if(attempt.entered&&dy*attempt.side<=-SAFE&&o.clear(p.x,p.y)){
  if(!attempt.hit){p.hunger=Math.min(100,p.hunger+12);p.sp=Math.min(p.maxSp||100,p.sp+27);}
  o.signal(attempt.hit?"crossed":"finish",[p.x,p.y]);
  attempt.until=t+(attempt.hit?10:78);
  attempt.side=0;
 }
}
function draw(c,p,t,o){
 if(!active(p,t,o))return;
 const f=flow(t),y=center(X);
 const ink=f.state==="clear"?"#a4e8ba":f.state==="warning"?"#ffcd75":"#ff9469";
 c.save();c.fillStyle=ink;c.strokeStyle=ink;
 for(const side of [-1,1]){
  const q=o.project(X,y+side*47,12);
  if(!q||q.x<0||q.x>o.width||q.y<0||q.y>o.height)continue;
  c.lineWidth=3;c.beginPath();c.moveTo(q.x-8,q.y+5);c.lineTo(q.x,q.y-3);c.lineTo(q.x+8,q.y+5);c.stroke();
  const title=f.state==="clear"?(o.en?"Shallow ford":"浅瀬を渡る"):f.state==="warning"?(o.en?"Logs approaching":"流木がくる"):(o.en?"Logs in the ford":"流木に注意");
  c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#123132";c.lineWidth=4;
  c.strokeText(title,q.x,q.y-14);c.fillText(title,q.x,q.y-14);c.strokeStyle=ink;
 }
 for(const x of f.logs){
  if(x<A-10||x>B+25)continue;
  const a=o.project(x-16,center(x)-7,10),b=o.project(x+15,center(x)+8,10);
  if(!a||!b)continue;
  c.lineCap="round";c.strokeStyle="#c6eff0";c.lineWidth=8;
  c.beginPath();c.moveTo(a.x-4,a.y-2);c.lineTo(b.x-2,b.y+4);c.stroke();
  c.strokeStyle="#745145";c.lineWidth=5;
  c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  c.fillStyle="#ffdeab";c.beginPath();c.arc(b.x,b.y,2.5,0,Math.PI*2);c.fill();
 }
 c.restore();
}
function map(c,Xm,Ym,p,t,o){
 if(!active(p,t,o))return;
 c.fillStyle=flow(t).state==="clear"?"#a4e8ba":"#ff9f70";
 c.fillRect(Xm(X)-3,Ym(center(X))-3,6,6);
}
window.WildHeadwaterFord={tick,draw,map,flow};
})();