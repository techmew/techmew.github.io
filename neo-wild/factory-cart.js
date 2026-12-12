(()=>{"use strict";
 const laneY=4242,origin=4360,joint=4460,dock=4555;
 const near=p=>p&&p.x>4200&&p.x<4720&&p.y>4070&&p.y<4430;
 const states=new WeakMap(),surveys=new WeakMap(),point=x=>({x,y:laneY});
 const dist=(p,x)=>Math.hypot(p.x-x,p.y-laneY);
 const ready=(p,t,o)=>near(p)&&p.hp>0&&t>=120&&p.type!=="carp"&&!o.closed;
 function route(o){for(let x=origin-40;x<=dock+4;x+=15)if(!o.clear(point(x)))return false;return true;}
 function activate(p,t,o){
  if(!ready(p,t,o)||p.flying||p.jumpHeight>12||p.fallTime>0)return false;
  let s=states.get(p);
  if(s?.phase==="done"&&t<s.until)return false;
  if(s?.phase==="run")return false;
  if(p.x>=origin||dist(p,origin)>66||!route(o))return false;
  s={phase:"run",until:t+43,x:origin,v:0,slipped:false,passed:false,jam:0,noiseAt:0,warning:false};states.set(p,s);o.signal("take",point(origin));return true;
 }
 function tick(p,t,dt,o){
  const s=states.get(p);
  if(!s||s.phase!=="run")return;
  if(!ready(p,t,o)||t>s.until||dist(p,s.x)>285){states.delete(p);return;}
  if(p.flying||p.jumpHeight>12||p.fallTime>0||t<s.jam){s.v=0;return;}
  const gap=s.x-p.x,push=gap>8&&gap<66&&Math.abs(p.y-laneY)<34&&o.vx>12;
  if(!s.warning&&s.x>joint-69){s.warning=true;o.signal("warning",point(joint));}
  // Match brisk walking, but allow a stopped load to roll back a little.
  const high=p.type==="deer"||p.type==="boar";
  const power=push?Math.min(185,o.vx*(high?1.18:1.08)):s.x>=joint-42&&s.x<joint+18?-16:0;
  const alpha=Math.min(1,dt*(push?8:3.7));
  s.v+=(power-s.v)*alpha;
  if(s.x<joint+13&&s.x>joint-25&&push&&o.dash&&t>(s.noiseAt||0)){
   s.slipped=true;s.jam=t+.65;s.noiseAt=t+1.7;s.v=0;s.x=Math.max(origin,s.x-18);o.signal("jam",point(s.x));return;
  }
  const next=Math.max(origin,Math.min(dock,s.x+s.v*dt));
  if(o.clear(point(next)))s.x=next;
  else s.v=0;
  if(s.x>joint+18&&!s.passed){s.passed=true;o.signal("passed",point(s.x));}
  if(s.x<dock-2||!s.passed||(s.retry||0)>t)return;
  const a=p.hunger,b=p.sp;
  p.hunger=Math.min(100,a+(s.slipped?11:22));p.sp=Math.min(p.maxSp||100,b+(s.slipped?13:21));
  if(!o.save()){p.hunger=a;p.sp=b;s.retry=t+1;s.until=Math.max(s.until,t+4);o.signal("saveError",point(dock));return;}
  s.phase="done";s.until=t+165;s.v=0;o.signal("finish",point(dock),[p.hunger-a,p.sp-b]);
 }
 function visuals(p,t,o){
  if(!ready(p,t,o))return null;
  const s=states.get(p);
  if(s?.phase==="done"){if(s.until>t)return null;}
  if(!s){
   const sample=surveys.get(p),bucket=Math.floor(t/3);
   const ok=sample?.bucket===bucket?sample.ok:route(o);
   if(sample?.bucket!==bucket)surveys.set(p,{bucket,ok});
   if(!ok)return null;
  }
  return s?.phase==="run"?s:{x:origin,jam:0,v:0};
 }
 function draw(c,p,t,o){
  const s=visuals(p,t,o);if(!s)return;
  const q=o.project(s.x,laneY,4);if(!q||q.x<-80||q.x>o.width+80||q.y<-60||q.y>o.height+90)return;
  function line(a,b,col,width){
   const u=o.project(a,laneY-9,1),v=o.project(b,laneY-9,1),uu=o.project(a,laneY+10,1),vv=o.project(b,laneY+10,1);
   c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(u.x,u.y);c.lineTo(v.x,v.y);c.moveTo(uu.x,uu.y);c.lineTo(vv.x,vv.y);c.stroke();
  }
  c.save();line(origin-4,dock+2,"#625c51",2);line(joint-14,joint+12,"#db9a4e",3);
  c.translate(q.x,q.y);c.fillStyle="#302927";c.fillRect(-20,-10,40,12);
  c.fillStyle="#8d664c";c.fillRect(-18,-22,36,16);c.strokeStyle="#d4af7b";c.lineWidth=2;c.strokeRect(-18,-22,36,16);
  for(let i=-12;i<=12;i+=8){c.strokeStyle="#554036";c.beginPath();c.moveTo(i,-20);c.lineTo(i,-7);c.stroke();}
  for(const dx of [-13,13]){
   c.fillStyle="#333436";c.strokeStyle="#9b998b";c.beginPath();c.arc(dx,1,5,0,Math.PI*2);c.fill();c.stroke();
   const theta=s.x/4.8;c.strokeStyle="#c9c4af";c.beginPath();c.moveTo(dx,1);c.lineTo(dx+Math.cos(theta)*4,1+Math.sin(theta)*4);c.stroke();
  }
  if(s.jam>t){for(let i=0;i<5;i++){c.fillStyle=i%2?"#ffc86d":"#fff1b1";c.fillRect(16+Math.sin(i*2.1+t*12)*9,-2+Math.cos(i*2.1+t*12)*7,2,2);}}
  if(dist(p,s.x)<162){
   const msg=s.phase==="run"?(o.en?"Push from behind":"うしろから押す"):(o.en?"Hold action behind the cart":"台車のうしろで○長押し");
   c.font="bold 12px sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#2a2625";c.fillStyle="#f2d7a5";c.strokeText(msg,0,-32);c.fillText(msg,0,-32);
  }
  c.restore();
 }
 function map(c,X,Y,p,t,o){const s=visuals(p,t,o);if(!s)return;c.fillStyle="#f8c079";c.fillRect(X(s.x)-3,Y(laneY)-2,6,5);c.fillStyle="#acd8ba";c.fillRect(X(dock)-2,Y(laneY)-2,5,5);}
 window.WildFactoryCart={near,activate,tick,draw,map,origin,joint,dock,laneY};
})();
