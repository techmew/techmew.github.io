(()=>{"use strict";
 const STATES=new WeakMap(), range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const near=p=>p&&p.x>10540&&p.x<10910&&p.y>4320&&p.y<5060;
 const ready=(p,t,o)=>near(p)&&p.hp>0&&o.beds.length>0&&!o.closed;
 function mark(o){return {x:10745,y:o.center(10745)+920};}
 function lot(p){let s=STATES.get(p);if(!s){s={seen:0,hasGrazer:false,done:false};STATES.set(p,s);}return s;}
 function feeding(p,t,a,m,o){
  if(!ready(p,t,o)||m.companion||m.releasedIndividualId||m.hp<=0)return;
  const s=lot(p);if(s.done)return;
  s.grazer=m;s.bed=a;s.feedingAt=t;
 }
 function update(p,t,dt,o){
  if(!ready(p,t,o))return;
  const s=lot(p),q=mark(o);if(s.done||!o.clear(q))return;
  if(range(p,q)>60||o.speed>Math.max(23,p.speed*.28)||p.flying||(p.jumpHeight||0)>12){
   s.seen=Math.max(0,s.seen-dt*1.7);return;
  }
  if(!s.told){s.told=true;o.signal("wait",q);}
  const m=s.grazer;
  if(!m||m.hp<=0||(m.flee||0)>0||t-s.feedingAt>3||range(p,m)>240||!o.visible(p,m)){
   s.seen=Math.max(0,s.seen-dt*.52);return;
  }
  s.seen+=dt;
  if(s.seen<1.2||(s.retry||0)>t)return;
  const hp=p.hp,sp=p.sp;
  p.hp=Math.min(p.maxHp,p.hp+10);p.sp=Math.min(p.maxSp||100,p.sp+14);
  if(!o.save()){p.hp=hp;p.sp=sp;s.retry=t+1;o.signal("saveError",q);return;}
  s.done=true;o.signal("finish",q,[p.hp-hp,p.sp-sp]);
 }
 function draw(c,p,t,o){
  if(!ready(p,t,o)||STATES.get(p)?.done)return;
  const q=mark(o);if(!o.clear(q))return;
  const v=o.project(q.x,q.y,4);if(!v||v.x<-45||v.x>o.width+45||v.y<-35||v.y>o.height+70)return;
  const s=STATES.get(p);c.save();c.translate(v.x,v.y);
  c.fillStyle="#2f4335";c.strokeStyle="#cce4ae";c.lineWidth=2;
  c.beginPath();c.ellipse(0,0,15,6,0,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle="#d9eab6";c.beginPath();c.ellipse(0,-13,10,4,0,0,Math.PI*2);c.fill();
  c.fillStyle="#354f36";c.beginPath();c.arc(0,-13,2.7,0,Math.PI*2);c.fill();
  if(range(p,q)<141){const label=o.en?"Watch for grazing":"離れて草食動物を見守る";c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#222a24";c.fillStyle="#d9eab6";c.lineWidth=4;c.strokeText(label,0,-23);c.fillText(label,0,-23);}
  if(s?.seen>0){c.fillStyle="#3d573c";c.fillRect(-12,8,24,3);c.fillStyle="#d9e8ab";c.fillRect(-12,8,Math.min(24,20*s.seen),3);}
  c.restore();
 }
 function map(c,X,Y,p,t,o){
  if(!ready(p,t,o)||STATES.get(p)?.done)return;
  const q=mark(o);if(!o.clear(q))return;
  c.fillStyle="#bee7a2";c.fillRect(X(q.x)-2,Y(q.y)-2,5,5);
 }
 function choose(m,p,beds,o){
  if(!near(m)||!near(p)||m.companion||m.strongBoss||m.releasedIndividualId||m.squadIndividualId||m.bossIndividualId)return null;
  let best=null,d=240;
  for(const [x,y] of beds){
   const q={x,y,r:12,meadowBloom:true},n=range(m,q);
   if(n<d&&o.clear(q)&&o.route(m,q)){d=n;best=q;}
  }
  return best;
 }
 window.WildMeadowWatch={near,mark,choose,feeding,update,draw,map};
})();
