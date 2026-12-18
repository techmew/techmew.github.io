(()=>{"use strict";
 const laneY=4242,origin=4360,fork=4424,joint=4460,dock=4555,rampDock=4594,rampY=4331;
 const near=p=>p&&p.x>4200&&p.x<4740&&p.y>4070&&p.y<4470;
 const states=new WeakMap(),surveys=new WeakMap(),clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const pathY=(x,lane)=>lane==="ramp"?laneY+(rampY-laneY)*clamp((x-fork)/88,0,1):laneY;
 const point=(x,lane="short")=>({x,y:pathY(x,lane)}),end=lane=>lane==="ramp"?rampDock:dock;
 const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const ready=(p,t,o)=>near(p)&&p.hp>0&&t>=120&&p.type!=="carp"&&!o.closed;
 function route(o,lane){for(let x=origin-40;x<=end(lane)+8;x+=12)if(!o.clear(point(x,lane)))return false;return o.clear(point(end(lane),lane));}
 const grounded=p=>!p.flying&&!(p.jumpHeight>12)&&!(p.fallTime>0);
 const forkReady=(p,s)=>s?.phase==="run"&&Math.abs(s.x-fork)<=65&&s.x<=fork+6&&Math.abs(s.v)<=24&&dist(p,point(fork))<=132;
 const forkLane=p=>p.y>=laneY+22?"ramp":"short";
 function activate(p,t,o){
  if(!ready(p,t,o)||!grounded(p))return false;
  let s=states.get(p);
  if(s?.phase==="done"&&t<s.until)return false;
  if(s?.phase==="run"){
   if(!forkReady(p,s))return false;
   const lane=forkLane(p);
   if(!route(o,lane)){o.signal("blocked",point(fork,lane));return true;}
   s.lane=lane;
   if(lane==="ramp")s.warning=false;
   o.signal(lane,point(fork,lane));
   return true;
  }
  if(p.x>=origin||dist(p,point(origin))>66)return false;
  const lanes=["short","ramp"].filter(l=>route(o,l));if(!lanes.length)return false;
  s={phase:"run",until:t+62,x:origin,v:0,slipped:false,jam:0,noiseAt:0,warning:false,lane:lanes[0],asked:false};
  states.set(p,s);o.signal("take",point(origin));return true;
 }
 function tick(p,t,dt,o){
  const s=states.get(p);
  if(!s||s.phase!=="run")return;
  if(!ready(p,t,o)||t>s.until||dist(p,point(s.x,s.lane))>310){states.delete(p);return;}
  if(p.flying||p.jumpHeight>12||p.fallTime>0||t<s.jam){s.v=0;return;}
  const lane=s.lane, beforeY=pathY(p.x,lane), along=Math.abs(p.y-beforeY)<32;
  const gap=s.x-p.x;
  const forward=gap>8&&gap<66&&along&&o.vx>12,back=gap<-8&&gap>-66&&along&&o.vx<-12;
  if(!s.asked&&s.x>fork-62){s.asked=true;o.signal("switch",point(fork));}
  if(!s.warning&&s.x>(lane==="short"?joint-54:fork+28)){
   s.warning=true;o.signal(lane==="short"?"warning":"slope",point(lane==="short"?joint:fork+44,lane));
  }
  const high=p.type==="deer"||p.type==="boar", grade=lane==="ramp"&&s.x>fork+6&&s.x<fork+89;
  const force=high?1.19:1.09;
  const power=forward?Math.min(185,o.vx*force)*(grade?(high?.91:.80):1):back?Math.max(-100,o.vx*.86):grade?-27:0;
  const alpha=Math.min(1,dt*((forward||back)?8:4.2));s.v+=(power-s.v)*alpha;
  if(lane==="short"&&s.x<joint+13&&s.x>joint-25&&forward&&o.dash&&t>s.noiseAt){
   s.slipped=true;s.jam=t+.65;s.noiseAt=t+1.7;s.v=0;s.x=Math.max(origin,s.x-18);o.signal("jam",point(s.x,lane));return;
  }
  const next=clamp(s.x+s.v*dt,origin,end(lane));
  if(o.clear(point(next,lane)))s.x=next;else s.v=0;
  if(s.x<=fork-4&&back)s.warning=false;
  if(s.x<end(lane)-2||(s.retry||0)>t)return;
  const old=[p.hunger,p.sp],supply=s.slipped?(lane==="ramp"?[10,24]:[11,13]):lane==="ramp"?[12,36]:[22,21];
  p.hunger=Math.min(100,p.hunger+supply[0]);p.sp=Math.min(p.maxSp||100,p.sp+supply[1]);
  if(!o.save()){[p.hunger,p.sp]=old;s.retry=t+1;s.until=Math.max(t+4,s.until);o.signal("saveError",point(end(lane),lane));return;}
  s.phase="done";s.until=t+165;s.v=0;o.signal("finish",point(end(lane),lane),[p.hunger-old[0],p.sp-old[1],lane]);
 }
 function visuals(p,t,o){
  if(!ready(p,t,o))return null;
  const s=states.get(p);
  if(s?.phase==="done"&&s.until>t)return null;
  const sample=surveys.get(p),bucket=Math.floor(t/3);
  const lanes=sample?.bucket===bucket?sample.lanes:["short","ramp"].filter(l=>route(o,l));
  if(sample?.bucket!==bucket)surveys.set(p,{bucket,lanes});
  if(!lanes.length)return null;
  return {...(s?.phase==="run"?s:{x:origin,jam:0,v:0,lane:lanes[0]}),lanes};
 }
 function draw(c,p,t,o){
  const s=visuals(p,t,o);if(!s)return;
  const a=point(s.x,s.lane),q=o.project(a.x,a.y,4);if(!q||q.x<-100||q.x>o.width+100||q.y<-80||q.y>o.height+120)return;
  function rail(xs,lane,col,width){
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();
   for(const side of [-1,1])xs.forEach((x,i)=>{
    const v=o.project(x,pathY(x,lane)+side*10,1);if(!i)c.moveTo(v.x,v.y);else c.lineTo(v.x,v.y);
   });c.stroke();
  }
  function label(v,txt,col){
   c.font="bold 12px sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#292927";c.fillStyle=col;
   c.strokeText(txt,v.x,v.y-18);c.fillText(txt,v.x,v.y-18);
  }
  c.save();rail([origin-4,fork],"short","#686559",2);
  if(s.lanes.includes("short")){rail([fork,dock+2],"short","#c98f52",s.lane==="short"?2.7:1.35);rail([joint-14,joint+12],"short","#f1b86d",3);}
  if(s.lanes.includes("ramp"))rail([fork,fork+88,rampDock],"ramp","#8cb9a5",s.lane==="ramp"?2.7:1.35);
  // The worn sleepers show the two actual rail branches even under foliage.
  for(const lane of s.lanes){
   const side=lane==="ramp"?1:-1;
   c.strokeStyle=side>0?"#635c44":"#665544";c.lineWidth=2.2;c.beginPath();
   for(let i=0;i<7;i++){
    const x=fork+13+i*13,y=pathY(x,lane);
    const a=o.project(x,y-13,1),b=o.project(x,y+13,1);c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
   }c.stroke();
  }
  const choice=grounded(p)&&forkReady(p,s)&&s.lanes.length>1?forkLane(p):null;
  const canChoose=choice&&s.lanes.includes(choice);
  if(canChoose){
   // Mark the side the cat is actually standing on, not the current cart rail.
   const x=fork+15,y=pathY(x,choice),a=o.project(x-7,y,2),b=o.project(x,y+6,2),d=o.project(x+7,y,2);
   c.strokeStyle=choice==="ramp"?"#bbdbbc":"#f3cb91";c.lineWidth=3;
   c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);c.stroke();
  }
  if(dist(p,point(fork))<163){
   const names=o.en?["Short road: food","Long ramp: stamina"]:["近道：食料","坂道：スタミナ"];
   if(s.lanes.includes("short"))label(o.project(fork+29,laneY-21,4),names[0],"#f4bf81");
   if(s.lanes.includes("ramp"))label(o.project(fork+24,laneY+53,4),names[1],"#bde1bf");
  }
  c.translate(q.x,q.y);c.fillStyle="#302927";c.fillRect(-20,-10,40,12);
  c.fillStyle="#8d664c";c.fillRect(-18,-22,36,16);c.strokeStyle="#d4af7b";c.lineWidth=2;c.strokeRect(-18,-22,36,16);
  for(let i=-12;i<=12;i+=8){c.strokeStyle="#554036";c.beginPath();c.moveTo(i,-20);c.lineTo(i,-7);c.stroke();}
  for(const dx of [-13,13]){
   c.fillStyle="#333436";c.strokeStyle="#9b998b";c.beginPath();c.arc(dx,1,5,0,Math.PI*2);c.fill();c.stroke();
   const theta=s.x/4.8;c.strokeStyle="#c9c4af";c.beginPath();c.moveTo(dx,1);c.lineTo(dx+Math.cos(theta)*4,1+Math.sin(theta)*4);c.stroke();
  }
  if(s.jam>t){for(let i=0;i<5;i++){c.fillStyle=i%2?"#ffc86d":"#fff1b1";c.fillRect(16+Math.sin(i*2.1+t*12)*9,-2+Math.cos(i*2.1+t*12)*7,2,2);}}
  if(dist(p,a)<162){
   const text=s.phase!=="run"?(o.en?"Hold action behind the cart":"台車のうしろで○長押し"):
    canChoose?(choice==="ramp"?(o.en?"Hold action: choose ramp":"○長押し：坂道を選ぶ"):
     (o.en?"Hold action: choose shortcut":"○長押し：近道を選ぶ")):
    (o.en?"Push from either side":"前後どちらからでも押せる");
   label({x:0,y:-15},text,"#efdbaf");
  }c.restore();
 }
 function map(c,X,Y,p,t,o){
  const s=visuals(p,t,o);if(!s)return;
  c.fillStyle="#f6dfaa";c.fillRect(X(s.x)-3,Y(pathY(s.x,s.lane))-2,6,5);
  for(const lane of s.lanes){const x=end(lane);c.fillStyle=lane==="short"?"#edb683":"#acd8ba";c.fillRect(X(x)-2,Y(pathY(x,lane))-2,5,5);}
 }
 window.WildFactoryCart={near,activate,tick,draw,map,origin,fork,joint,dock,rampDock,laneY,pathY};
})();
