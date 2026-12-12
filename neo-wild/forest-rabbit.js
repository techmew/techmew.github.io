(()=>{"use strict";
 const trace=[10060,10132,10204,10276,10348], denX=10422;
 const near=p=>p&&p.x>9820&&p.x<10640&&p.y>1020&&p.y<2260;
 const types=new Set(["cat","dog","fox","wolf","deer","boar","rabbit","serow","mountainGoat"]);
 const approach=(t,a,b)=>Math.min(b,Math.max(a,t));
 const states=new WeakMap(), routes=new WeakMap(), radius=9;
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
 const ready=(p,t,o)=>near(p)&&p.hp>0&&types.has(p.type)&&t>=120&&!o.closed;
 function tick(p,t,dt,o){
  if(!ready(p,t,o)){if(states.get(p)?.phase==="follow")states.delete(p);return;}
  let s=states.get(p);if(!s){s={x:trace[0],phase:"wait",step:0,strain:0};states.set(p,s);}
  if(s.phase==="rest"){if(t<s.until)return;Object.assign(s,{x:trace[0],phase:"wait",step:0,strain:0});}
  if(!route(p,o)||p.flying||p.jumpHeight>13||p.fallTime>0)return;
  const q=pos(s.x,o);
  if(s.phase==="wait"){
   if(d(p,q)>165)return;
   s.phase="follow";s.until=t+45;o.signal("start",q);return;
  }
  if(t>s.until||d(p,q)>275){s.phase="rest";s.until=t+18;o.signal("lost",q);return;}
  if(s.x>=denX){
   if((s.retry||0)>t)return;
   const a=p.hunger,b=p.sp;p.hunger=Math.min(100,a+14);p.sp=Math.min(p.maxSp||100,b+25);
   if(!o.save()){p.hunger=a;p.sp=b;s.retry=t+1;s.until=Math.max(t+3,s.until);o.signal("saveError",q);return;}
   s.phase="rest";s.until=t+180;o.signal("finish",q,[p.hunger-a,p.sp-b]);return;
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
  const s=states.get(p);if(s?.phase==="rest"||!route(p,o))return;
  const q=pos(s?.x??trace[0],o);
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
  const x=s?.x??trace[0];c.fillStyle="#f2d3a8";c.fillRect(X(x)-2,Y(o.trail(x))-2,5,5);c.fillStyle="#a6d97d";c.fillRect(X(denX)-2,Y(o.trail(denX))-2,5,5);
 }
 window.WildForestRabbit={near,tick,draw,map};
})();
