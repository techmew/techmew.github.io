(() => {
 "use strict";
 const PERIOD=29, WARNING=2.8, SPEED=129, SPACING=.52, COUNT=5, RADIUS=13;
 const cache=new WeakMap(), crossing=new WeakMap(), bumped=new WeakMap(), wake=new WeakMap(), warned=new WeakMap();
 const near=p=>p&&p.x>9780&&p.x<10840&&p.y>3170&&p.y<4470;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function survey(p,o){
  if(cache.has(p))return cache.get(p);
  let v=null;
  for(const x of [10245,10180,10310,10115,10375,10050,10440]){
   const y=o.center(x),q={x,y};
   for(const slant of [.18,-.21,0]){
    const route={q,a:{x:x-160*slant,y:y-160},b:{x:x+160*slant,y:y+160}};
    let ok=true;
    for(let j=0;j<=32;j++){
     const f=j/32;
     if(!o.clear(route.a.x+(route.b.x-route.a.x)*f,route.a.y+320*f,RADIUS)){ok=false;break;}
    }
    if(ok&&[-1,1].every(sign=>o.clear(x+92*sign,y,Math.max(16,p.r)))){v=route;break;}
   }
   if(v)break;
  }
  cache.set(p,v);return v;
 }
 function state(p,t,o){
  if(!near(p)||o.closed||p.hp<=0||p.type==="carp"||t<120)return null;
  const route=survey(p,o);if(!route)return null;
  const cycle=Math.floor((t-120+12)/PERIOD),age=(t-120+12)-cycle*PERIOD;
  const travel=dist(route.a,route.b)/SPEED, duration=WARNING+travel+(COUNT-1)*SPACING;
  const from=cycle%2?route.b:route.a,to=cycle%2?route.a:route.b;
  const animals=[];
  if(age>=WARNING&&age<duration)for(let i=0;i<COUNT;i++){
   const f=(age-WARNING-i*SPACING)/travel;
   if(f>=0&&f<=1)animals.push({x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f,i,dir:Math.sign(to.y-from.y)});
  }
  return {route,cycle,age,from,to,animals,duration};
 }
 // The herd throws dust behind it, not beneath its damaging front edge.
 // Derive a bounded wake from past hoof positions; no particle state in saves.
 function dustPatches(s,o){
  if(o.wet||s.age<WARNING+.26||s.age>s.duration+1.35)return [];
  const dx=s.to.x-s.from.x,dy=s.to.y-s.from.y,travel=Math.hypot(dx,dy)/SPEED, clouds=[];
  for(let i=0;i<COUNT;i++){
   const age=s.age-WARNING-i*SPACING, old=age-.42;
   if(age<.26||old>travel+1.15)continue;
   const progress=Math.max(0,Math.min(1,old/travel));
   const decay=Math.max(0,old-travel);
   clouds.push({x:s.from.x+dx*progress,y:s.from.y+dy*progress,
    radius:Math.max(16,43-22*decay),alpha:Math.min(1,age*2.2)*(1-decay/1.22),phase:i});
  }
  return clouds;
 }
 function dustCover(p,t,m,d){
  // Close pursuit, already airborne movement and major encounters stay dangerous.
  if(!p||!m||m.strongBoss||m.sealGuardian||m.releasedIndividualId||m.squadIndividualId||p.flying||
     (p.jumpHeight||0)>12||p.dashTime>0||d<Math.max(67,p.r+m.r+19))return false;
  const v=wake.get(p);
  return v?.at===t&&!!v.cover;
 }
 function tick(p,t,o){
  const s=state(p,t,o);if(!s)return;
  const clouds=dustPatches(s,o);
  const covered=!p.flying&&(p.jumpHeight||0)<=12&&(p.dashTime||0)<=0&&clouds.some(q=>q.alpha>.27&&dist(p,q)<q.radius-7);
  wake.set(p,{at:t,cover:covered});
  if(covered&&warned.get(p)!==s.cycle){warned.set(p,s.cycle);o.dust?.(p);}
  if(s.age>=s.duration||dist(p,s.route.q)>265)return;
  const phase=Math.floor(s.age/.45), key=s.cycle*100+phase;
  if(crossing.get(p)!==key){
   crossing.set(p,key);o.beat(s.animals.reduce((a,b)=>dist(p,a)<dist(p,b)?a:b,s.from),s.age<WARNING);
  }
  if(p.flying||p.fallTime>0||p.jumpTime>0||p.inv>0||bumped.get(p)===s.cycle)return;
  const hit=s.animals.find(a=>dist(p,a)<p.r+RADIUS&&o.visible(p,a));
  if(hit){bumped.set(p,s.cycle);o.hit(hit,s.route);}
 }
 function draw(c,p,t,o){
  const s=state(p,t,o);if(!s)return;
  const mark=(x,y,z=0)=>{const v=o.project(x,y,z);return v&&v.x>-42&&v.x<o.width+42&&v.y>-42&&v.y<o.height+42?v:null;};
  const q=s.route.q;
  for(const dy of [-90,-58,-26,22,55,91]){
   const v=mark(q.x+(s.route.b.x-s.route.a.x)*dy/320,q.y+dy,2);if(!v)continue;
   c.fillStyle="#745747";c.fillRect(v.x-3,v.y-1,2,3);c.fillRect(v.x,v.y,2,3);
  }
  if(s.age<WARNING){
   const v=mark(s.from.x,s.from.y,0);
   if(v){c.save();c.globalAlpha=.25+.24*Math.sin(t*9)**2;c.fillStyle="#d9b386";
    c.beginPath();c.ellipse(v.x,v.y,17+8*Math.sin(t*7)**2,6,0,0,Math.PI*2);c.fill();c.restore();}
  }
  for(const d of dustPatches(s,o)){
   const v=mark(d.x,d.y,5),edge=mark(d.x+d.radius,d.y,5);if(!v)continue;
   const k=Math.max(11,Math.min(56,edge?Math.hypot(edge.x-v.x,edge.y-v.y):d.radius));
   c.save();c.fillStyle="#ad8665";c.globalAlpha=.30*d.alpha;
   c.beginPath();c.ellipse(v.x,v.y,k,k*.35,0,0,Math.PI*2);c.fill();
   for(let i=0;i<3;i++){
    const seed=t*3+d.phase*1.38+i*2.15;
    c.fillStyle=i===1?"#e9c89a":"#d8ae83";c.globalAlpha=.26*d.alpha;
    c.beginPath();c.ellipse(v.x+Math.cos(seed)*k*.58,v.y-3+Math.sin(seed)*k*.25,
     k*(.23+i*.09),k*(.12+i*.018),.15,0,Math.PI*2);c.fill();
   }
   c.restore();
  }
  for(const a of [...s.animals].sort((a,b)=>a.y-b.y)){
   const base=mark(a.x,a.y,1), top=mark(a.x,a.y,27);if(!base||!top||!o.visible(p,a))continue;
   const k=Math.max(.28,Math.min(1.65,Math.abs(base.y-top.y)/18)), wave=Math.sin(t*23+a.i*2);
   c.save();c.translate(base.x,base.y);c.scale(a.dir*k,k);
   c.fillStyle="#342a2a99";c.beginPath();c.ellipse(0,0,15,5,0,0,Math.PI*2);c.fill();
   for(let j=0;j<4;j++){
    const x=[-11,-6,7,12][j],d=(j%2===0?1:-1)*wave*4;
    c.strokeStyle=j%2===0?"#452f26":"#6e4a35";c.lineWidth=2.3;
    c.beginPath();c.moveTo(x,-13);c.lineTo(x+d,-6);c.lineTo(x+d*1.5,-1);c.stroke();
   }
   c.fillStyle="#8d6448";c.beginPath();c.ellipse(-2,-14,16,8,0,0,Math.PI*2);c.fill();
   c.fillStyle="#ba8a60";c.beginPath();c.ellipse(-4,-18,12,3,0,0,Math.PI*2);c.fill();
   c.fillStyle="#9c6c4a";c.beginPath();c.moveTo(7,-16);c.lineTo(13,-27);c.lineTo(20,-28);c.lineTo(18,-17);c.lineTo(13,-11);c.fill();
   c.fillRect(13,-29,11,7);c.fillStyle="#423026";c.fillRect(21,-28,4,3);c.fillRect(18,-28,2,1.5);
   c.strokeStyle="#d7a97a";c.lineWidth=1.5;c.beginPath();c.moveTo(15,-27);c.lineTo(10,-35);c.lineTo(10,-39);c.moveTo(13,-32);c.lineTo(7,-34);c.stroke();
   c.fillStyle="#e7c09a";c.fillRect(-17,-17,4,2.5);c.restore();
  }
 }
 function map(c,X,Y,p,t,o){
  const s=state(p,t,o);if(!s)return;
  c.fillStyle=s.age<s.duration?"#eac69a":"#927458";
  for(const q of [s.route.a,s.route.q,s.route.b])c.fillRect(X(q.x)-2,Y(q.y)-2,4,4);
 }
 window.WildFoothillHerd={near,survey,state,tick,draw,map,dustPatches,dustCover};
})();
