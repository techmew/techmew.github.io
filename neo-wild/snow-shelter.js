(() => {
 "use strict";
 const routes=Object.freeze([
  {id:"ridge",points:[[12535,3608],[12630,3715],[12720,3818]],color:"#ffcc91"},
  {id:"lee",points:[[12432,3775],[12504,3890],[12620,3890],[12720,3818]],color:"#9ef0de"}
 ]);
 const start=[12440,3560], radius=46;
 const active=new WeakMap(), surveys=new WeakMap();
 const coat={cat:.95,dog:.76,fox:.57,wolf:.50,deer:.55,boar:.65,serow:.44,snowLeopard:.31};
 const gap=(p,a)=>Math.hypot(p.x-a[0],p.y-a[1]);
 const allowed=(p,t,o)=>p?.hp>0&&Object.hasOwn(coat,p.type)&&t>=120&&o.snow&&!o.closed;
 const nearZone=p=>p&&p.x>=12205&&p.x<=12980&&p.y>=3330&&p.y<=4195;
 function feasible(p,t,o){
  const id=Math.floor(t);
  const prior=surveys.get(p);if(prior?.id===id)return prior.routes;
  const available=routes.filter(r=>[start,...r.points].every((a,i,points)=>{
   if(!o.clear(...a))return false;if(!i)return true;
   const b=points[i-1], n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/24);
   for(let j=1;j<n;j++){const f=j/n;if(!o.clear(b[0]+(a[0]-b[0])*f,b[1]+(a[1]-b[1])*f))return false;}
   return true;
  }));
  surveys.set(p,{id,routes:available});return available;
 }
 function tick(p,t,dt,o){
  let s=active.get(p);
  if(!allowed(p,t,o)||!nearZone(p)){
   if(s?.phase==="route"||s?.phase==="choose")active.delete(p);return;
  }
  if(s?.phase==="done"){if(t<s.until)return;active.delete(p);s=null;}
  if(p.flying||p.jumpTime>0||p.fallTime>0||(p.groundZ||0)>14)return;
  if(!s){
   if(gap(p,start)>radius||!feasible(p,t,o).length)return;
   s={phase:"choose",until:t+21};active.set(p,s);o.signal("choose",start);return;
  }
  if(s.phase==="choose"){
   if(t>s.until){active.delete(p);return;}
   const r=feasible(p,t,o).find(r=>gap(p,r.points[0])<=radius);
   if(r){Object.assign(s,{phase:"route",route:r,next:1,cold:0,shelter:0,until:t+32,warning:false});o.signal("start",r.points[0],r); }
   return;
  }
  const r=s.route, a=r.points[s.next], b=r.points[s.next-1], cover=r.id==="lee"&&r.points.slice(0,3).some(tile=>gap(p,tile)<64);
  if(t>s.until||Math.min(gap(p,a),gap(p,b))>270){active.delete(p);o.signal("lost",[p.x,p.y]);return;}
  if(cover){
   s.cold=Math.max(0,s.cold-dt*.7);
   if(o.speed<43&&s.shelter<1){s.shelter+=dt;if(s.shelter>=1)o.signal("shelter",[p.x,p.y],r);}
  }else{
   s.cold=Math.min(1,s.cold+dt*coat[p.type]*.27);
   if(o.speed>35&&s.cold>.30)p.sp=Math.max(1,p.sp-dt*(2+s.cold*3)*coat[p.type]);
   if(!s.warning&&s.cold>=.56){s.warning=true;o.signal("cold",[p.x,p.y],r);}
  }
  if(gap(p,a)>radius||(s.retryAt||0)>t)return;
  if(++s.next<r.points.length){o.signal("mark",a,r);return;}
  // A stationary pause in the lee creates the larger recovery; the ridge is shorter.
  const supply=s.shelter>=1?[17,30]:r.id==="lee"?[13,20]:[10,16];
  const before=[p.hunger,p.sp];
  p.hunger=Math.min(100,p.hunger+supply[0]);p.sp=Math.min(p.maxSp||100,p.sp+supply[1]);
  if(!o.save()){[p.hunger,p.sp]=before;s.next--;s.retryAt=t+1;s.until=Math.max(s.until,t+4);o.signal("saveError",a,r);return;}
  s.phase="done";s.until=t+150;
  o.signal("finish",a,r,[p.hunger-before[0],p.sp-before[1]]);
 }
 function marks(p,t,o){
  if(!allowed(p,t,o)||!nearZone(p))return [];
  const s=active.get(p);
  if(s?.phase==="done"&&s.until>t)return [];
  if(s?.phase==="route"){
   const a=s.route.points[s.next];
   const next={a,color:s.route.color,tag:s.route.id==="lee"&&s.next<3?"rest":"track",cold:s.cold};
   const last=s.route.points[s.next-1];
   return s.route.id==="lee"&&s.next<4&&s.shelter<1&&gap(p,last)<64?[next,{a:last,color:s.route.color,tag:"rest"}]:[next];
  }
  const possible=feasible(p,t,o);if(!possible.length)return [];
  if(s?.phase==="choose")return possible.map(r=>({a:r.points[0],color:r.color,tag:r.id}));
  return [{a:start,color:"#f6eed4",tag:"start"}];
 }
 function draw(c,p,t,o){
  for(const {a,color,tag,cold} of marks(p,t,o)){
   const q=o.project(...a,3);if(!q||q.x<-45||q.x>o.width+45||q.y<-55||q.y>o.height+45)continue;
   const names={start:["雪山：ふたつの道","Snowfield fork"],ridge:["稜線：近いが寒い","Ridge: short and cold"],lee:["岩陰：遠いが安全","Lee: longer and sheltered"],rest:["岩陰：止まって休む","Rock shelter: stop to rest"],track:["雪の道しるべ","Snow trail marker"]};
   c.save();c.translate(q.x,q.y);c.fillStyle="#253946";c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.ellipse(0,0,16,6,0,0,Math.PI*2);c.fill();c.stroke();
   c.beginPath();c.moveTo(-5,-3);c.lineTo(0,-14);c.lineTo(5,-3);c.closePath();c.fillStyle=color;c.fill();
   if(gap(p,a)<210){c.font="bold 12px sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#1b2630";const msg=names[tag][o.en?1:0];c.strokeText(msg,0,-20);c.fillText(msg,0,-20);}
   if(cold>.30){c.fillStyle="#36536a";c.fillRect(-16,9,32,3);c.fillStyle="#bceeff";c.fillRect(-16,9,Math.round(32*cold),3);}
   c.restore();
  }
 }
 function map(c,X,Y,p,t,o){for(const {a,color} of marks(p,t,o)){c.fillStyle=color;c.fillRect(X(a[0])-3,Y(a[1])-3,6,6);}}
 function pace(p,t,o){
  if(!allowed(p,t,o))return 1;
  const s=active.get(p);
  return s?.phase==="route"?1-Math.max(0,s.cold-.30)*.42*coat[p.type]:1;
 }
 window.WildSnowShelter={tick,draw,map,pace,start,routes,nearZone};
})();
