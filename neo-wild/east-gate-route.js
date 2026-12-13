(()=>{"use strict";
 const start=[8432,1680], finish=[9050,1768], search=[8720,1725];
 const routes=[
  {id:"street",color:"#ffcd89",points:[[8560,1690],[8750,1727],[8920,1752],finish],food:12,sp:29},
  {id:"hedge",color:"#ace0a1",points:[[8510,1823],[8660,1840],[8820,1847],[8975,1825],finish],food:21,sp:18}
 ];
 const names={entry:["東門：森への抜け道","East gate: two routes to the woods"],street:["旧街道：短い・見通しがいい","Road: short and exposed"],hedge:["草の縁：長い・隠れやすい","Hedge: longer but sheltered"],cover:["草の縁を進む","Stay by the hedge"],cross:["見晴らし：立ち止まらずに","Open road: keep moving"],finish:["森の入口","Forest entrance"]};
 const states=new WeakMap(), surveys=new WeakMap();
 const near=p=>p&&p.x>8130&&p.x<9215&&p.y>1420&&p.y<2020;
 const ready=(p,t,o)=>near(p)&&p.hp>0&&p.type!=="carp"&&t>=120&&!o.closed;
 const dist=(p,a)=>Math.hypot(p.x-a[0],p.y-a[1]);
 function possible(p,t,o){
  const index=Math.floor(t/4), old=surveys.get(p);
  if(old?.index===index)return old.routes;
  const list=routes.filter(r=>[start,...r.points].every((a,i,points)=>{
   const b=points[i-1]??a,n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/14)||1;
   for(let j=0;j<=n;j++){const f=j/n;if(!o.clear(b[0]+(a[0]-b[0])*f,b[1]+(a[1]-b[1])*f))return false;}
   return true;
  }));
  surveys.set(p,{index,routes:list});return list;
 }
 function tick(p,t,dt,o){
  if(!ready(p,t,o)){if(states.get(p)?.mode!=="done")states.delete(p);return;}
  if(p.flying||p.jumpHeight>17||p.fallTime>0)return;
  let s=states.get(p);
  if(s?.mode==="done"){if(t<s.until)return;states.delete(p);s=null;}
  if(!s){
   if(dist(p,start)>46||!possible(p,t,o).length)return;
   states.set(p,{mode:"choice",until:t+17});o.signal("entry",start);return;
  }
  if(t>s.until){states.delete(p);return;}
  if(s.mode==="choice"){
   const lane=possible(p,t,o).find(r=>dist(p,r.points[0])<48);
   if(lane){Object.assign(s,{mode:"route",lane,next:1,heat:0,alert:false,until:t+39});o.signal(lane.id,lane.points[0]);}
   return;
  }
  const {lane}=s,a=lane.points[s.next],previous=lane.points[s.next-1];
  if(Math.min(dist(p,a),dist(p,previous))>275){states.delete(p);return;}
  if(lane.id==="street"&&!s.alert&&p.x>=8610&&p.x<=8938&&Math.abs(p.y-search[1])<77){
   const aware=o.watch();
   const mass=p.type==="deer"||p.type==="boar"?1.22:p.type==="cat"||p.type==="fox"?.84:1;
   s.heat=Math.max(0,s.heat+dt*(aware?mass:-1.4));
   if(s.heat>.55&&!s.warned){s.warned=true;o.signal("noticed",[p.x,p.y]);}
   if(s.heat>2.5){s.alert=true;o.alert();o.signal("alarm",[p.x,p.y]);}
  }
  if(dist(p,a)>43||(s.retry||0)>t)return;
  if(s.next<lane.points.length-1){s.next++;return;}
  const old=[p.hunger,p.sp],fee=s.alert?6:0;
  p.hunger=Math.min(100,p.hunger+lane.food-fee);p.sp=Math.min(p.maxSp||100,p.sp+lane.sp-fee);
  if(!o.save()){[p.hunger,p.sp]=old;s.retry=t+1;s.until=Math.max(s.until,t+3);o.signal("saveError",a);return;}
  s.mode="done";s.until=t+160;o.signal("finish",a,[p.hunger-old[0],p.sp-old[1]]);
 }
 function marks(p,t,o){
  if(!ready(p,t,o))return [];
  const s=states.get(p);if(s?.mode==="done")return [];
  if(s?.mode==="route"){
   const a=s.lane.points[s.next], last=s.next===s.lane.points.length-1;
   return [[a,last?"finish":s.lane.id==="hedge"?"cover":"cross",s.lane.color,s.heat]];
  }
  const lanes=possible(p,t,o);
  if(!lanes.length)return [];
  return s?.mode==="choice"?lanes.map(r=>[r.points[0],r.id,r.color,0]):[[start,"entry","#e9e5b4",0]];
 }
 function draw(c,p,t,o){
  for(const [a,k,color,heat] of marks(p,t,o)){
   const q=o.project(...a,4);if(!q||q.x<-60||q.x>o.width+60||q.y<-35||q.y>o.height+70)continue;
   c.save();c.translate(q.x,q.y);c.fillStyle="#26251c";c.strokeStyle=color;c.lineWidth=2;
   c.beginPath();c.ellipse(0,0,15,5,0,0,Math.PI*2);c.fill();c.stroke();
   c.beginPath();c.moveTo(-5,-4);c.lineTo(7,-10);c.lineTo(-5,-16);c.stroke();
   if(dist(p,a)<230){c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#25251b";c.lineWidth=4;c.fillStyle=color;c.strokeText(names[k][o.en?1:0],0,-22);c.fillText(names[k][o.en?1:0],0,-22);}
   if(heat>.3){c.fillStyle="#41342a";c.fillRect(-14,9,28,3);c.fillStyle="#ff9755";c.fillRect(-14,9,Math.min(28,heat/2.5*28),3);}
   c.restore();
  }
 }
 function map(c,X,Y,p,t,o){for(const [a,k,color] of marks(p,t,o)){c.fillStyle=color;c.fillRect(X(a[0])-2,Y(a[1])-2,5,5);}}
 window.WildEastGateRoute={near,tick,map,draw,start,routes};
})();
