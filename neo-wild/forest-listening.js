(() => {
 "use strict";
 // A quiet forage loop. Nothing here is serialized or changes the survival save format.
 const origin=[9380,1770], routes=[
  {id:"brush",points:[[9480,1730],[9635,1720],[9780,1735]],color:"#a9e5a4",quiet:.61,time:16,food:22,sp:18},
  {id:"ridge",points:[[9530,1860],[9720,1900],[9900,1850]],color:"#ffd486",quiet:.85,time:12,food:12,sp:32}
 ];
 const allowed=new Set(["cat","dog","fox","deer","wolf","boar"]);
 const states=new WeakMap(), surveys=new WeakMap();
 const dist=(p,a)=>Math.hypot(p.x-a[0],p.y-a[1]);
 const available=(p,t,o)=>p?.hp>0&&allowed.has(p.type)&&t>=120&&!o.closed;
 function routeSurvey(p,t,o){
  const epoch=Math.floor(t);
  const cached=surveys.get(p);
  if(cached?.epoch===epoch)return cached.routes;
  const usable=routes.filter(r=>[origin,...r.points].every((a,i,all)=>{
   if(!o.dry(...a))return false;
   if(!i)return true;
   const prev=all[i-1];
   if(o.block({x:prev[0],y:prev[1]},{x:a[0],y:a[1]}))return false;
   for(let j=1;j<=4;j++){
    const f=j/4;
    if(!o.dry(prev[0]+(a[0]-prev[0])*f,prev[1]+(a[1]-prev[1])*f))return false;
   }
   return true;
  }));
  surveys.set(p,{epoch,routes:usable});
  return usable;
 }
 function stateFor(p){let s=states.get(p);if(!s)states.set(p,s={phase:"rest",rest:0,seen:0,until:0});return s;}
 function tick(p,t,dt,o){
  const s=stateFor(p);
  if(!available(p,t,o)||p.flying||p.jumpTime||p.fallTime||p.coastPaddling||(p.groundZ||0)>8){
   if(s.phase!=="cool"){s.phase="rest";s.rest=0;s.seen=0;}return;
  }
  if(s.phase==="cool"){
   if(t<s.until)return;
   s.phase="rest";s.rest=0;s.seen=0;
  }
  const speed=Math.max(0,o.speed), slow=speed<Math.max(25,p.speed*.25);
  function abort(){
   s.phase="cool";s.until=t+13;s.seen=0;
   p.noiseBurst=Math.max(p.noiseBurst||0,.72);o.signal("lost",[p.x,p.y]);
  }
  if(s.phase==="rest"){
   if(dist(p,origin)>53||!slow||!routeSurvey(p,t,o).length){s.rest=0;return;}
   s.rest+=dt;
   if(s.rest>=1){s.phase="choose";s.until=t+11;o.signal("listen",origin);}
   return;
  }
  if(s.phase==="choose"){
   if(t>s.until||dist(p,origin)>340){s.phase="rest";s.rest=0;return;}
   const r=routeSurvey(p,t,o).find(r=>dist(p,r.points[0])<48);
   if(r){s.phase="trail";s.route=r;s.step=1;s.until=t+r.time;s.seen=0;o.signal("enter",r.points[0],r);}
   return;
  }
  const r=s.route, a=r.points[s.step];
  if(t>s.until||dist(p,a)>395){abort();return;}
  // Sustained rushing scatters the forage; a short input correction is harmless.
  const noisy=p.dashTime>0||speed>p.speed*r.quiet;
  s.seen=Math.max(0,s.seen+dt*(noisy?1:-1.6));
  if(s.seen>.64){abort();return;}
  if(dist(p,a)>49||noisy)return;
  if(++s.step<r.points.length){o.signal("mark",a,r);return;}
  p.hunger=Math.min(100,p.hunger+r.food);p.sp=Math.min(p.maxSp||100,p.sp+r.sp);
  s.phase="cool";s.until=t+52;s.seen=0;o.signal("finish",a,r);
 }
 function draw(c,p,t,o){
  if(!available(p,t,o)||dist(p,origin)>830)return;
  const s=states.get(p);
  function sign(a,color,label,alpha=1){
   const q=o.project(...a,4);
   if(!q||q.x< -55||q.y< -60||q.x>o.width+55||q.y>o.height+45)return;
   c.save();c.translate(q.x,q.y);c.globalAlpha=alpha;
   c.fillStyle="#18251b";c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.ellipse(0,1,19,7,0,0,Math.PI*2);c.fill();c.stroke();
   c.beginPath();c.moveTo(-5,1);c.quadraticCurveTo(-3,-9,7,-8);c.quadraticCurveTo(6,0,-5,1);c.closePath();c.fillStyle=color;c.fill();
   if(label&&dist(p,a)<185){
    c.font="bold 12px sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#111a14";
    c.strokeText(label,0,-18);c.fillText(label,0,-18);
   }
   c.restore();
  }
  if(s?.phase==="trail"){
   const r=s.route,a=r.points[s.step];
   const prev=r.points[s.step-1];
   c.save();c.globalAlpha=.76;c.fillStyle=r.color;
   for(let i=1;i<6;i++){
    const f=i/6,x=prev[0]+(a[0]-prev[0])*f,y=prev[1]+(a[1]-prev[1])*f;
    const dot=o.project(x,y,4);if(!dot)continue;
    c.beginPath();c.ellipse(dot.x,dot.y+(i%2?3:-3),3.4,2.1,-.35,0,Math.PI*2);c.fill();
   }
   c.restore();
   sign(a,s.seen>.32?"#ffab91":r.color,s.seen>.32?(o.en?"Slow down":"足音を落として"):(o.en?"Follow the tracks":"足跡をたどる"));
   return;
  }
  if(s?.phase==="choose"){
   for(const r of routeSurvey(p,t,o))sign(r.points[0],r.color,r.id==="brush"?(o.en?"Thicket · food":"茂み：満腹"):(o.en?"Ridge · stamina":"尾根：スタミナ"));
   return;
  }
  if(routeSurvey(p,t,o).length)sign(origin,"#c9f4bc",s?.phase==="cool"&&s.until>t?(o.en?"Tracks settling":"足跡が消えた"):(o.en?"Stop to listen":"立ち止まって耳を澄ます"),s?.phase==="cool"&&s.until>t?.5:1);
 }
 function map(c,X,Y,p,t,o){
  if(!available(p,t,o))return;
  const s=states.get(p), r=s?.route;
  const marks=s?.phase==="trail"?[[r.points[s.step],r.color]]:
   s?.phase==="choose"?routeSurvey(p,t,o).map(r=>[r.points[0],r.color]):
   routeSurvey(p,t,o).length?[[origin,s?.phase==="cool"&&s.until>t?"#728673":"#adefa8"]]:[];
  for(const [a,color] of marks){c.fillStyle=color;c.fillRect(X(a[0])-2,Y(a[1])-2,5,5);}
 }
 window.WildForestListening={tick,draw,map};
})();
