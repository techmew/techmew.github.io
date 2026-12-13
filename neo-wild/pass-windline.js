(() => {
 "use strict";
 // A two-way challenge along the existing north pass. It doesn't reshape the terrain or persist progress.
 const points=[[10320,2280],[10440,2360],[10585,2470],[10740,2590],[10850,2910],[10960,3280]];
 const kinds=new Set(["cat","dog","fox","wolf","deer","boar","tanuki","badger","serow","blackBear"]);
 const states=new WeakMap(), starts=new WeakMap(), markerSurveys=new WeakMap();
 const near=(p,q,r)=>Math.hypot(p.x-q[0],p.y-q[1])<r;
 const inside=p=>p.x>=10170&&p.x<=11145&&p.y>=2110&&p.y<=3440;
 const active=(p,t,o)=>p?.hp>0&&t>=120&&kinds.has(p.type)&&!o.closed;
 const grounded=p=>!p.flying&&!p.jumpTime&&!p.fallTime&&!p.pounceTime&&!p.coastPaddling&&
  !((p.jumpHeight||0)>(p.groundZ||0)+8);
 const end=d=>d===1?points.length-1:0;
 function phase(t){
  const step=(t%5.6+5.6)%5.6;
  return step<2.6?"calm":step<3.45?"warn":step<4.90?"gust":"calm";
 }
 function tick(p,t,dt,o){
  let s=states.get(p);
  if(!active(p,t,o)||!grounded(p)||!inside(p)){
   if(s&&!s.ready)states.delete(p);if(p)starts.delete(p);return;
  }
  if(s?.ready>t)return;
  if(!s||s.ready){
   const from=near(p,points[0],42)?0:near(p,points.at(-1),42)?points.length-1:-1;
   if(from<0||o.speed>36){starts.delete(p);return;}
   const rest=starts.get(p)||{from,at:t};
   if(rest.from!==from){starts.set(p,{from,at:t});return;}
   starts.set(p,rest);
   if(t-rest.at<.58)return;
   starts.delete(p);
   if(!points.every(q=>o.clear(...q)))return;
   const d=from===0?1:-1;
   s={d,next:from+d,expires:t+34,exposure:0,lastPhase:null,recheckAt:t+.65};
   states.set(p,s);o.signal("start",points[from]);return;
  }
  const next=points[s.next];
  const blocked=t>=s.recheckAt&&!o.clear(...next);
  if(t>=s.recheckAt)s.recheckAt=t+.65;
  if(t>=s.expires||!near(p,next,530)||blocked){
   states.set(p,{ready:t+10});o.signal("lost",[p.x,p.y]);return;
  }
  const shelter=points.some(q=>near(p,q,42)),beat=phase(t);
  if(!shelter&&s.lastPhase!==beat){
   if(beat==="warn")o.signal("warn",[p.x,p.y]);
   if(beat==="gust")o.signal("gust",[p.x,p.y]);
  }
  s.lastPhase=beat;
  if(!shelter&&beat==="gust"){
   s.exposure+=dt;
   const force=o.snow?88:65;
   o.move(p,-force*dt,force*.24*dt);
   p.sp=Math.max(0,p.sp-(o.snow?9:6)*dt);
   if(s.exposure>2.4){
    states.set(p,{ready:t+10});o.signal("lost",[p.x,p.y]);return;
   }
  }else if(shelter){
   s.exposure=Math.max(0,s.exposure-dt*1.8);
  }
  if(!near(p,next,40))return;
  if(s.next===end(s.d)){
   p.sp=Math.min(p.maxSp||100,p.sp+34);p.hunger=Math.min(100,p.hunger+16);
   states.set(p,{ready:t+65});o.signal("finish",next);return;
  }
  s.next+=s.d;
  o.signal("shelter",next);
 }
 function markerClear(p,t,a,o){
  const epoch=Math.floor(t*2);
  let survey=markerSurveys.get(p);
  if(survey?.epoch!==epoch){survey={epoch,valid:new Map()};markerSurveys.set(p,survey);}
  if(!survey.valid.has(a))survey.valid.set(a,o.clear(...a));
  return survey.valid.get(a);
 }
 function draw(c,p,t,o){
  if(!active(p,t,o)||!inside(p))return;
  const s=states.get(p),live=!!s&&!s.ready,mode=phase(t);
  const position=a=>o.project(...a,5);
  function sign(a,label,color){
   const q=position(a);if(!q||q.x< -45||q.y< -45||q.x>o.width+45||q.y>o.height+45)return;
   c.save();c.translate(q.x,q.y);c.strokeStyle=color;c.fillStyle="#29363d";c.lineWidth=2;
   c.beginPath();c.ellipse(0,4,19,8,0,0,Math.PI*2);c.fill();c.stroke();
   c.strokeStyle="#d3d9cf";c.beginPath();c.moveTo(-8,0);c.lineTo(-8,-15);c.stroke();
   c.fillStyle=color;c.beginPath();c.moveTo(-7,-15);c.lineTo(10,-12);c.lineTo(-7,-7);c.closePath();c.fill();
   if(label&&near(p,a,235)){
    c.font="bold 12px sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#101820";
    c.strokeText(label,0,-22);c.fillText(label,0,-22);
   }
   c.restore();
  }
  if(!live){
   for(const a of [points[0],points.at(-1)])if(near(p,a,630)&&markerClear(p,t,a,o))sign(a,s?.ready>t?(o.en?"Pass resting":"峠の休憩所"):(o.en?"Stop here: Windline Pass":"立ち止まる：風よけ峠"),s?.ready>t?"#84929c":"#f2e39f");
   return;
  }
  const a=points[s.next-s.d],b=points[s.next];
  sign(a,"","#a6c7ce");
  const step=s.d===1?s.next:points.length-1-s.next;
  sign(b,s.next===end(s.d)?(o.en?"Pass cache":"峠の備蓄"):(o.en?"Shelter ":"風よけ ")+step+"/"+(points.length-2),"#ffe08e");
  c.save();
  for(let i=1;i<=10;i++){
   const f=i/11,q=position([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);
   if(!q||q.x< -20||q.y< -20||q.x>o.width+20||q.y>o.height+20)continue;
   c.strokeStyle=mode==="gust"?"#fff7dc":mode==="warn"?"#f6b676":"#b7d5d6";
   c.lineWidth=mode==="gust"?2.4:1.2;c.globalAlpha=mode==="gust"?.76:.66;
   const w=mode==="gust"?12+(i%3)*4:4;
   c.beginPath();c.moveTo(q.x+w,q.y-3);c.lineTo(q.x-w,q.y+3);c.lineTo(q.x-w+4,q.y-2);c.stroke();
  }
  c.restore();
 }
 function map(c,X,Y,p,t,o){
  if(!active(p,t,o)||p.x<9650||p.x>11600||p.y<1700||p.y>3790)return;
  const s=states.get(p),locs=s&&!s.ready?[points[s.next]]:[points[0],points.at(-1)];
  for(const a of locs)if(markerClear(p,t,a,o)){
   c.fillStyle=s?.ready>t?"#758693":"#ffe08e";c.fillRect(X(a[0])-2,Y(a[1])-2,5,5);
  }
 }
 window.WildPassWindline={tick,draw,map,phase};
})();
