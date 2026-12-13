(() => {
 "use strict";
 const near=(p,q)=>!!(p&&q&&Math.abs(p.x-q.x)<290&&Math.abs(p.y-q.y)<235);
 const small=(p,q)=>p.r*2<q.width;
 // These are per-run impressions, not save data or map markers.
 const trackActors=new WeakMap(), trackFields=new WeakMap(), trackLife=8.5, trackLimit=30;
 function field(q,t){
  let f=trackFields.get(q);
  if(!f||t<f.last){f={list:[],last:t};trackFields.set(q,f);}
  if(t>f.last){f.last=t;while(f.list.length&&f.list[0].at+trackLife<t)f.list.shift();}
  return f;
 }
 function tracks(p,q,t){
  if(!near(p,q)||!Number.isFinite(t))return [];
  return field(q,t).list.filter(v=>Math.hypot(v.x-p.x,v.y-p.y)<=215);
 }
 function stamp(m,q,t){
  if(!Number.isFinite(t)||m.flying||m.jumpTime>0||m.fallTime>0||m._ufoAbducted||m._ufoAbducting)return;
  const prev=trackActors.get(m),f=field(q,t);
  if(!prev||prev.q!==q||prev.at>t||t-prev.at>2){trackActors.set(m,{q,x:m.x,y:m.y,at:t,foot:0});return;}
  const dx=m.x-prev.x,dy=m.y-prev.y,gap=Math.hypot(dx,dy);
  if(gap>85){trackActors.set(m,{q,x:m.x,y:m.y,at:t,foot:0});return;}
  const broad=!small(m,q);if(gap<(broad?21:16)||t-prev.at<.12)return;
  const sign=prev.foot^1, side=(broad?5.1:3.4)*(sign?1:-1);
  f.list.push({x:m.x-dy/gap*side,y:m.y+dx/gap*side,dx:dx/gap,dy:dy/gap,broad,at:t});
  if(f.list.length>trackLimit)f.list.shift();
  trackActors.set(m,{q,x:m.x,y:m.y,at:t,foot:sign});
 }
 const crossed=new WeakMap(), routeCache=new WeakMap(), pursuits=new WeakMap();
 function tick(p,t,o){
  const q=o.gap;
  if(!near(p,q)||!small(p,q)||p.hp<=0||p.type==="carp"||p.flying||p.jumpTime>0||p.fallTime>0||
      Math.abs(p.y-q.y)>Math.max(3,q.width/2-p.r+3)){crossed.delete(p);return;}
  const a=crossed.get(p);
  const delta=p.x-q.x;
  if(Math.abs(delta)>84){crossed.delete(p);return;}
  if(!a){if(Math.abs(delta)>=50)crossed.set(p,{side:Math.sign(delta),at:t});return;}
  if(t-a.at>9){crossed.delete(p);return;}
  if(Math.abs(delta)>50&&Math.sign(delta)!==a.side){crossed.delete(p);o.feedback(q,p);}
 }
 function pursue(m,target,t,o){
  const q=o.gap;
  if(!near(m,q)||!near(target,q)||m.hp<=0||m.companion||m.strongBoss||m.releasedIndividualId||m.sealGuardian){
   pursuits.delete(m);return null;
  }
  stamp(m,q,t);
  const from=Math.sign(m.x-q.x),to=Math.sign(target.x-q.x);
  const old=pursuits.get(m);
  if(old&&old.to===to&&t<old.until){
   while(old.points.length&&Math.hypot(m.x-old.points[0].x,m.y-old.points[0].y)<9)old.points.shift();
   if(old.points.length)return old.points[0];
   pursuits.delete(m);return null;
  }
  pursuits.delete(m);
  if(from===to||Math.abs(m.x-q.x)<28||Math.abs(target.x-q.x)<28)return null;
  const size=small(m,q), options=size?[0]:[140,-140];
  let best=null;
  for(const y of options){
   const points=(size?[[from*85,0],[-from*85,0]]:[[from*106,y],[-from*106,y],[-from*106,0]])
    .map(([x,y])=>({x:q.x+x,y:q.y+y}));
   const route=[m,...points,target];
   let cost=0;
   if(!route.slice(1).every((b,i)=>{const a=route[i];cost+=Math.hypot(a.x-b.x,a.y-b.y);return o.segment(a,b,m.r,m);}))continue;
   if(!best||cost<best.cost)best={cost,points,to,until:t+9};
  }
  if(!best)return null;
  while(best.points.length&&Math.hypot(m.x-best.points[0].x,m.y-best.points[0].y)<9)best.points.shift();
  if(!best.points.length)return null;
  pursuits.set(m,best);if(!size&&(!old||old.to!==to))o.detour(m);
  return best.points[0];
 }
 function marks(p,o){
  const q=o.gap;
  if(!near(p,q)||p.type==="carp"||p.hp<=0)return [];
  if(small(p,q))return [[-48,0],[0,0],[48,0]];
  const sample=Math.floor(o.now||0), cached=routeCache.get(p);
  if(cached?.sample===sample&&cached.r===p.r)return cached.points;
  const choices=[1,-1].map(dir=>{
   const chosen=[[-110,0],[-91,dir*140],[0,dir*140],[91,dir*140],[110,0]];
   return chosen.every(([x,y],i)=>{
    const a=chosen[i-1]||chosen[i];
    for(let j=0;j<=12;j++)if(!o.clear(q.x+a[0]+(x-a[0])*j/12,q.y+a[1]+(y-a[1])*j/12,p.r))return false;
    return true;
   })?chosen.slice(1,-1):[];
  }).filter(v=>v.length);
  const points=choices[0]??[];routeCache.set(p,{sample,r:p.r,points});return points;
 }
 function draw(c,p,o){
  const q=o.gap, pts=marks(p,o), low=small(p,q);
  const q0=o.project(q.x,q.y,0);if(!q0||q0.x<-40||q0.x>o.width+40||q0.y<-40||q0.y>o.height+40)return;
  c.save();c.strokeStyle=low?"#83d8ed":"#e7c789";c.fillStyle=c.strokeStyle;c.lineWidth=1.6;
  for(const [x,y] of pts){
   const a=o.project(q.x+x,q.y+y,3);if(!a)continue;
   c.beginPath();c.ellipse(a.x,a.y,4.8,2.2,0,0,Math.PI*2);c.stroke();c.fillRect(a.x-1,a.y-1,2,2);
  }
  for(const v of tracks(p,q,o.now)){
   const a=o.project(v.x,v.y,1.5),b=o.project(v.x+v.dx*12,v.y+v.dy*12,1.5);
   if(!a||!b||a.x<-14||a.x>o.width+14||a.y<-14||a.y>o.height+14)continue;
   const angle=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2, size=v.broad?1.12:.82;
   c.save();c.translate(a.x,a.y);c.rotate(angle);c.scale(size,size);
   c.globalAlpha=Math.min(.82,Math.max(0,(v.at+trackLife-o.now)/trackLife));
   c.fillStyle="#456577";c.beginPath();c.ellipse(0,1.3,3.1,2.1,0,0,Math.PI*2);c.fill();
   for(const [x,y] of [[-2.5,-2],[-.75,-3],[.75,-3],[2.5,-2]]){
    c.beginPath();c.ellipse(x,y,1.01,.86,0,0,Math.PI*2);c.fill();
   }
   c.restore();
  }
  if(Math.hypot(p.x-q.x,p.y-q.y)<118){
   const a=o.project(q.x,q.y,38);if(a){
    const words=low?(o.en?"Rock gap":"岩のすき間"):(o.en?"Too narrow. Go around":"細くて通れない。岩の外へ");
    c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#263741";c.lineWidth=4;
    c.strokeText(words,a.x,a.y);c.fillText(words,a.x,a.y);
   }
  }
  c.restore();
 }
 function map(c,X,Y,p,o){
  const q=o.gap;if(!near(p,q))return;
  const points=marks(p,o);if(!points.length)return;
  c.fillStyle=small(p,q)?"#91dbea":"#efd29f";
  for(const [x,y] of points)c.fillRect(X(q.x+x)-1,Y(q.y+y)-1,3,3);
 }
 window.WildSnowGap={near,small,marks,tick,draw,map,pursue,tracks};
})();
