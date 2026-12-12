(()=>{"use strict";
 const HOME={x:12840,y:3782},RIDGE=[{x:12882,y:3800},{x:12832,y:3870},{x:12789,y:3750}];
 const near=p=>p&&p.x>=12480&&p.x<=13270&&p.y>=3330&&p.y<=4210;
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const state=new WeakMap(),turn=(x,y,k)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*k;
 function get(p){return state.get(p)?.actor||null;}
 function prints(p){return state.get(p)?.marks||[];}
 function eligible(p,t,o){return near(p)&&p.hp>0&&t>=600&&!o.closed&&o.snow&&p.type!=="carp";}
 function start(p,t,o){
  const spot=[HOME,...RIDGE].find(q=>gap(q,p)>135&&o.clear(q,39));
  if(!spot)return null;
  const a={x:spot.x,y:spot.y,r:39,dir:-2.5,phase:"patrol",stride:0,pace:0,step:0,stance:0,shock:0,wp:0,age:0};
  return {actor:a,next:0,marks:[],alert:false,until:t+64};
 }
 function tick(p,t,dt,o){
  let s=state.get(p);
  if(!eligible(p,t,o)){
   if(s?.actor){s.actor=null;s.next=Math.max(s.next,t+28);}
   return;
  }
  if(!s){s={next:0,marks:[]};state.set(p,s);}
  if(!s.actor){
   if(t<s.next||gap(p,HOME)>365||gap(p,HOME)<108)return;
   const fresh=start(p,t,o);if(!fresh)return;
   Object.assign(s,fresh);
   const q=s.actor;
   for(const [i,dx] of [-58,-96,-132].entries())s.marks.push({x:q.x+dx,y:q.y+10+20*(i%2),dir:q.dir,until:t+19});
   o.signal("tracks",q);return;
  }
  const a=s.actor,d=gap(p,a);
  a.age+=dt;a.shock=Math.max(0,a.shock-dt);a.pace*=Math.pow(.025,dt);
  s.marks=s.marks.filter(k=>k.until>t);
  if(s.until<t||d>660){s.actor=null;s.next=t+90;return;}
  if(a.phase==="watch"){
   a.stance=Math.min(1,a.stance+dt*2.3);a.dir=turn(a.dir,Math.atan2(p.y-a.y,p.x-a.x),Math.min(1,dt*3));
   if(d>240||!o.visible(a,p)){a.phase="patrol";a.stance=0;return;}
   a.timer-=dt;
   if(a.timer<=0){a.phase="pursue";a.leash=t+7;};
   return;
  }
  if(a.phase==="windup"){
   a.timer-=dt;a.stance=Math.min(1,.35+(1-a.timer/.92)*.65);
   if(a.timer<=0){
    a.phase="recover";a.timer=1.55;a.shock=.48;
    const area=gap(p,a)<98+Math.min(16,p.r*.36);
    if(area&&!p.flying&&!(p.jumpHeight>24)&&o.visible(a,p))o.hit(a);
    o.signal("stomp",a);
   }
   return;
  }
  if(a.phase==="recover"){
   a.stance=Math.max(0,a.stance-dt);a.timer-=dt;
   if(a.timer<=0){a.phase="pursue";a.leash=Math.max(t+1,a.leash||0);}
   return;
  }
  if(a.phase==="pursue"&&(d>320||t>a.leash)){
   a.phase="retreat";a.stance=0;o.signal("retreat",a);
  }
  if(a.phase==="retreat"&&gap(a,HOME)<44){s.actor=null;s.next=t+95;return;}
  if(a.phase==="pursue"&&d<108&&o.visible(a,p)){
   a.phase="windup";a.timer=.92;a.stance=.35;o.signal("windup",a);return;
  }
  if(a.phase==="patrol"&&d<215&&!p.hidden&&o.visible(a,p)){
   a.phase="watch";a.timer=1.2;a.stance=0;o.signal("warning",a);return;
  }
  const q=a.phase==="pursue"?p:a.phase==="retreat"?HOME:RIDGE[a.wp%RIDGE.length];
  if(gap(a,q)<38){a.wp++;return;}
  let angle=Math.atan2(q.y-a.y,q.x-a.x);
  const speed=a.phase==="pursue"?81:a.phase==="retreat"?68:32,probe=Math.min(18,speed*.18);
  const route=[angle,angle+1.06,angle-1.06].find(h=>o.clear({x:a.x+Math.cos(h)*probe,y:a.y+Math.sin(h)*probe},a.r));
  if(route===undefined){a.wp++;return;}
  angle=route;a.dir=turn(a.dir,angle,Math.min(1,dt*3.1));a.stance=Math.max(0,a.stance-dt*.9);
  const x=a.x,y=a.y;
  o.move(a,Math.cos(angle)*speed*dt,Math.sin(angle)*speed*dt);
  const moved=Math.hypot(a.x-x,a.y-y);
  a.pace=Math.max(a.pace,Math.min(1,(moved/Math.max(dt,.001))/85));
  a.stride+=moved/23;
  if(moved>0&&Math.floor(a.stride/Math.PI)!==a.step){
   a.step=Math.floor(a.stride/Math.PI);
   const side=a.step%2?1:-1;
   s.marks.push({x:a.x-Math.sin(a.dir)*side*18,y:a.y+Math.cos(a.dir)*side*18,dir:a.dir,until:t+14});
   if(s.marks.length>12)s.marks.shift();
   if(d<330)o.signal("foot",a);
  }
 }
 function overlays(c,p,t,o){
  const a=get(p);
  for(const k of prints(p)){
   const v=o.project(k.x,k.y,0);if(!v||v.x<-36||v.x>o.width+36||v.y<-18||v.y>o.height+28)continue;
   c.save();c.translate(v.x,v.y);const n=o.project(k.x+Math.cos(k.dir)*25,k.y+Math.sin(k.dir)*25,0);
   if(n)c.rotate(Math.atan2(n.y-v.y,n.x-v.x));
   c.globalAlpha=Math.min(1,(k.until-t)/4)*.68;c.fillStyle="#566875";c.beginPath();c.ellipse(0,0,10,5,0,0,Math.PI*2);c.fill();
   for(let i=0;i<4;i++){c.beginPath();c.arc(7+i%2*2,(i-1.5)*2.5,1.8,0,Math.PI*2);c.fill();}
   c.restore();
  }
  if(!a||(!a.shock&&a.phase!=="windup"))return;
  const q=o.project(a.x,a.y,0);if(!q||q.x<-160||q.x>o.width+160||q.y<-115||q.y>o.height+115)return;
  c.save();
  if(a.phase==="windup"){
   c.strokeStyle="#f6c27bbd";c.lineWidth=2;c.beginPath();
   for(let i=0;i<=24;i++){const ang=i*Math.PI/12,v=o.project(a.x+Math.cos(ang)*101,a.y+Math.sin(ang)*101,2);if(i===0)c.moveTo(v.x,v.y);else c.lineTo(v.x,v.y);}
   c.stroke();
  }else{
   const f=1-a.shock/.48;c.globalAlpha=(1-f)*.77;c.fillStyle="#e0f0fc";c.strokeStyle="#cce0f0";
   c.beginPath();c.ellipse(q.x,q.y,12+75*f,6+30*f,0,0,Math.PI*2);c.stroke();
   for(let i=0;i<15;i++){const ang=i*2.399;c.fillRect(q.x+Math.cos(ang)*f*(28+i*3),q.y+(Math.sin(ang)*f*32)-Math.sin(f*Math.PI)*(10+i%6*4),2+i%3,2);}
  }c.restore();
 }
 window.WildSnowYeti={tick,get,near,prints,overlays,home:HOME};
})();
