(()=>{"use strict";
 const trace=[10060,10132,10204,10276,10348], denX=10422;
 const near=p=>p&&p.x>9820&&p.x<10640&&p.y>1020&&p.y<2260;
 const types=new Set(["cat","dog","fox","wolf","deer","boar","rabbit","serow","mountainGoat"]);
 const approach=(t,a,b)=>Math.min(b,Math.max(a,t));
 const states=new WeakMap(), routes=new WeakMap(), pockets=new WeakMap(), radius=9;
 const pos=(x,o)=>({x,y:o.trail(x)});
 function route(p,o){
  const prior=routes.get(p);if(prior)return prior;
  const checkpoints=[9970,...trace,denX];
  const path=checkpoints.every((x,i,all)=>{
   const left=i?all[i-1]:x;
   for(let q=left;q<=x;q+=11)if(!o.clear(q,o.trail(q),radius))return false;
   return o.clear(x,o.trail(x),radius);
  });
  if(path)routes.set(p,true);
  return path;
 }
 const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 // The clearing is a separate, optional feeding choice, never a second reward.
 function clearing(p,o){
  const r=p.r||18;
  const cached=pockets.get(p);if(cached?.r===r)return cached.q;
  for(const approachX of [9987,9970,10002])for(const sign of [1,-1]){
   const x=approachX+42, y=o.trail(approachX), q={x,y:y+sign*101,approachX};
   let open=true;
   for(let i=0;i<=9&&open;i++)open=o.clear(approachX,y+(q.y-y)*i/9,r);
   for(let i=0;i<=4&&open;i++)open=o.clear(approachX+(q.x-approachX)*i/4,q.y,r);
   if(open){pockets.set(p,{r,q});return q;}
  }
  pockets.set(p,{r,q:null});return null;
 }
 function award(p,t,o,s,q,food,stamina,berries=false){
  const a=p.hunger,b=p.sp;
  p.hunger=Math.min(100,a+food);p.sp=Math.min(p.maxSp||100,b+stamina);
  if(!o.save()){p.hunger=a;p.sp=b;s.retry=t+1;s.until=Math.max(t+3,s.until);o.signal("saveError",q);return;}
  s.phase="rest";s.until=t+180;
  const gained=[p.hunger-a,p.sp-b];
  if(berries)s.berryReward={q,gained,until:t+2.6};
  o.signal(berries?"berryFinish":"finish",q,gained);
 }
 const ready=(p,t,o)=>near(p)&&p.hp>0&&types.has(p.type)&&t>=120&&!o.closed;
 function tick(p,t,dt,o){
  if(!ready(p,t,o)){if(states.get(p)?.phase==="follow")states.delete(p);return;}
  let s=states.get(p);if(!s){s={x:trace[0],phase:"wait",step:0,strain:0,watch:0,retry:0};states.set(p,s);}
  if(s.phase==="rest"){if(t<s.until)return;Object.assign(s,{x:trace[0],phase:"wait",step:0,strain:0,watch:0,retry:0});}
  if(!route(p,o)||p.flying||(p.jumpHeight||0)>(p.groundZ||0)+13||p.fallTime>0)return;
  const q=pos(s.x,o);
  if(s.phase==="wait"){
   if(d(p,q)>165)return;
   s.phase="follow";s.until=t+45;o.signal("start",q);return;
  }
  const pocket=Math.abs(p.x-10029)<160?clearing(p,o):null;
  if(pocket&&d(p,pocket)<36&&t<=s.until&&o.speed<22&&o.clear(pocket.x,pocket.y,p.r||18)){
   s.watch=Math.min(1.35,s.watch+dt);
   if(s.watch>=1.35&&(s.retry||0)<=t)award(p,t,o,s,pocket,24,8,true);
   return;
  }
  s.watch=Math.max(0,(s.watch||0)-dt*3);
  if(t>s.until||d(p,q)>275){s.phase="rest";s.until=t+18;o.signal("lost",q);return;}
  if(s.x>=denX){
   if((s.retry||0)<=t)award(p,t,o,s,q,14,25);
   return;
  }
  const gap=q.x-p.x,side=Math.abs(p.y-q.y);
  const crowd=gap>-35&&gap<34&&d(p,q)<60;
  const fast=o.speed>Math.max(60,(p.speed||125)*.77)&&d(p,q)<100;
  s.strain=approach(s.strain+dt*(crowd||fast?1:-2),0,.8);
  if(s.strain>.44){
   s.phase="rest";s.until=t+18;o.signal("scare",q);return;
  }
  if(gap<36||gap>145||side>70||s.strain>.16)return;
  const next=Math.min(denX,s.x+Math.min(82,54+gap*.21)*dt), target=pos(next,o);
  if(!o.clear(target.x,target.y,radius))return;
  s.x=next;
  if(s.step<trace.length-1&&s.x>=trace[s.step+1]){
   s.step++;o.signal("hop",target);
  }
 }
 function draw(c,p,t,o){
  if(!ready(p,t,o))return;
  const s=states.get(p);
  if(s?.phase==="rest"){
   const result=s.berryReward;
   if(result&&result.until>t){
    const a=o.project(result.q.x,result.q.y,8);
    if(a&&a.x>=0&&a.x<=o.width&&a.y>=32&&a.y<=o.height){
     const [food,sp]=result.gained.map(Math.round);
     c.save();c.textAlign="center";c.font="bold 12px sans-serif";c.strokeStyle="#1e261b";c.lineWidth=4;c.fillStyle="#ffc791";
     const msg=o.en?`Berries: food +${food} / stamina +${sp}`:`野いちご：満腹 +${food}・持久 +${sp}`;
     c.strokeText(msg,a.x,a.y-25);c.fillText(msg,a.x,a.y-25);c.restore();
    }
   }
   return;
  }
  if(!route(p,o))return;
  const q=pos(s?.x??trace[0],o);
  const pocket=Math.abs(p.x-10029)<230?clearing(p,o):null;
  if(pocket){
   const spot=o.project(pocket.x,pocket.y,4);
   if(spot&&spot.x>-45&&spot.x<o.width+45&&spot.y>-45&&spot.y<o.height+45){
    c.save();c.translate(spot.x,spot.y);c.fillStyle="#3d5835";c.beginPath();c.ellipse(0,0,15,6,0,0,Math.PI*2);c.fill();
    c.fillStyle="#ee8c7a";for(let i=0;i<4;i++){c.beginPath();c.arc(i*5-8,-5-(i%2)*4,2.4,0,Math.PI*2);c.fill();}
    const progress=(s?.watch||0)/1.35;c.fillStyle="#ffc791";if(progress>0)c.fillRect(-14,7,28*progress,3);
    c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#1e261b";c.lineWidth=4;
    const copy=o.en?"Wild berries: stay still here":"野いちご：ここで静かに待つ";
    c.strokeText(copy,0,-18);c.fillText(copy,0,-18);c.restore();
   }
  }
  const target=o.project(denX,o.trail(denX),6);
  if(target&&target.x>-45&&target.x<o.width+45&&target.y>-45&&target.y<o.height+45){
   c.save();c.translate(target.x,target.y);c.fillStyle="#242819";c.strokeStyle="#afd685";c.lineWidth=2;c.beginPath();c.ellipse(0,-3,13,8,0,Math.PI,0);c.lineTo(13,-1);c.lineTo(-13,-1);c.closePath();c.fill();c.stroke();c.restore();
  }
  const v=o.project(q.x,q.y,5);if(!v||v.x<-90||v.x>o.width+90||v.y<-52||v.y>o.height+52)return;
  c.save();c.translate(v.x,v.y);
  const bob=s?.phase==="follow"&&d(p,q)<145?Math.max(0,Math.sin(t*24))*3:0;
  c.fillStyle="#17281e88";c.beginPath();c.ellipse(0,1,12,5,0,0,Math.PI*2);c.fill();
  c.translate(0,-bob);c.fillStyle="#d7b787";c.strokeStyle="#342924";c.lineWidth=1.4;
  c.beginPath();c.ellipse(-1,-7,10,6,0,0,Math.PI*2);c.fill();c.stroke();
  c.beginPath();c.ellipse(6,-12,5,5,0,0,Math.PI*2);c.fill();c.stroke();
  for(let j=0;j<2;j++){c.beginPath();c.ellipse(4+j*4,-19+j*1,2.2,5.8,-.30,0,Math.PI*2);c.fill();c.stroke();}
  c.fillStyle="#28231e";c.fillRect(8,-13,2,2);
  c.fillStyle="#fff1ca";c.beginPath();c.arc(-10,-9,3,0,Math.PI*2);c.fill();
  if(d(p,q)<174){c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#223024";c.lineWidth=4;c.fillStyle=s?.strain>.15?"#ffbf85":"#edf2c8";
   const m=s?.strain>.15?(o.en?"Too close":"近すぎる"):(o.en?"Follow from behind":"少し離れて、後ろから");c.strokeText(m,0,-29);c.fillText(m,0,-29);}
  c.restore();
 }
 function map(c,X,Y,p,t,o){
  if(!ready(p,t,o)||!route(p,o))return;
  const s=states.get(p);if(s?.phase==="rest")return;
  const pocket=Math.abs(p.x-10029)<230?clearing(p,o):null;
  if(pocket){c.fillStyle="#ef927d";c.fillRect(X(pocket.x)-2,Y(pocket.y)-2,5,5);}
  const x=s?.x??trace[0];c.fillStyle="#f2d3a8";c.fillRect(X(x)-2,Y(o.trail(x))-2,5,5);c.fillStyle="#a6d97d";c.fillRect(X(denX)-2,Y(o.trail(denX))-2,5,5);
 }
 window.WildForestRabbit={near,tick,draw,map,clearing};
})();
