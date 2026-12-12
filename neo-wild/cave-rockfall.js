(()=>{"use strict";
 const WEST=13060,EAST=13372,CYCLE=7.2,HOLD=.33,WARN=1.45;
 const SPOTS=[[13196,0,49,0],[13320,0,41,2.8]];
 const names={entry:["落石洞：奥から戻ろう","Rockfall cave: reach the far shelf and return"],depth:["奥の岩棚：入口へ戻る","Far shelf: return to the entrance"],danger:["地鳴り：落石が来る","Rumble: falling rocks"],exit:["出口への目印","Way back"]};
 const rows=new WeakMap();
 const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const near=p=>p&&p.x>=12960&&p.x<=13515&&p.y>=3530&&p.y<=4130;
 const at=(x,o)=>({x,y:o.center(x)});
 const ready=(p,t,o)=>near(p)&&t>=120&&p.hp>0&&p.type!=="carp"&&!o.closed;
 const grounded=p=>!p.flying&&!(p.jumpHeight>18)&&!(p.fallTime>0);
 function spot([x,dy,r,offset],t,o){
  const y=o.center(x)+dy,k=Math.floor((t+offset)/CYCLE),phase=t+offset-k*CYCLE;
  return {x,y,r,k,phase};
 }
 function tick(p,t,o){
  if(!ready(p,t,o)){ if(rows.get(p)?.state!=="done")rows.delete(p);return; }
  let s=rows.get(p);
  if(!s){s={state:"idle",cycles:[],touched:false};rows.set(p,s);}
  if(s.state==="done"&&t>=s.until)s.state="idle";
  if(s.state==="run"&&t>s.until)s.state="idle";
  if(!grounded(p))return;
  if(s.state==="idle"&&gap(p,at(WEST,o))<38){
   s.state="run";s.deep=false;s.touched=false;s.until=t+40;o.signal("entry",at(WEST,o));
  }
  for(let i=0;i<SPOTS.length;i++){
   const q=spot(SPOTS[i],t,o),d=gap(p,q);
   if(q.phase<WARN&&d<140&&s.cycles[i]?.warn!==q.k){
    s.cycles[i]={warn:q.k};o.signal("warning",q);
   }
   if(q.phase>=WARN&&q.phase<WARN+HOLD&&d<q.r+Math.min(11,p.r*.32)&&s.cycles[i]?.hit!==q.k){
    s.cycles[i]={warn:q.k,hit:q.k};
    p.sp=Math.max(0,p.sp-(p.type==="deer"||p.type==="boar"?11:16));
    s.touched=true;o.signal("hit",q);
   }
  }
  if(s.state!=="run")return;
  if(!s.deep&&gap(p,at(EAST,o))<38){
   s.deep=true;o.signal("turn",at(EAST,o));
  }else if(s.deep&&gap(p,at(WEST,o))<34&&(s.retry||0)<=t){
   const a=p.hunger,b=p.sp;
   p.hunger=Math.min(100,a+(s.touched?8:17));p.sp=Math.min(p.maxSp||100,b+(s.touched?11:26));
   if(!o.save()){
    p.hunger=a;p.sp=b;s.retry=t+1;s.until=Math.max(s.until,t+3);o.signal("saveError",at(WEST,o));return;
   }
   s.state="done";s.until=t+165;o.signal("finish",at(WEST,o),[p.hunger-a,p.sp-b]);
  }
 }
 function draw(c,p,t,o){
  if(!ready(p,t,o))return;
  const s=rows.get(p),marks=[];
  if(s?.state==="run")marks.push([s.deep?WEST:EAST,s.deep?"exit":"depth","#e5e2a6"]);
  else if(s?.state!=="done")marks.push([WEST,"entry","#bceab9"]);
  for(const [x,id,color] of marks){
   const q=o.project(x,o.center(x),5);if(!q||q.x<-42||q.x>o.width+42||q.y<-30||q.y>o.height+48)continue;
   c.save();c.translate(q.x,q.y);c.beginPath();c.moveTo(-9,-5);c.lineTo(0,-13);c.lineTo(9,-5);c.strokeStyle=color;c.lineWidth=3;c.stroke();
   if(Math.abs(p.x-x)<185){c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#1e2323";c.lineWidth=4;c.fillStyle=color;c.strokeText(names[id][o.en?1:0],0,-21);c.fillText(names[id][o.en?1:0],0,-21);}
   c.restore();
  }
  for(const loc of SPOTS){
   const k=spot(loc,t,o);if(Math.abs(p.x-k.x)>328)continue;
   const q=o.project(k.x,k.y,4);if(!q||q.x<-140||q.x>o.width+140||q.y<-80||q.y>o.height+100)continue;
   const warning=k.phase<WARN,fall=k.phase>=WARN&&k.phase<WARN+.78;
   c.save();
   c.strokeStyle=warning?"#ffc25e":"#777a67";c.fillStyle=warning?"#88422370":"#2c302a55";c.lineWidth=warning?2:1;
   c.beginPath();
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8,v=o.project(k.x+Math.cos(a)*k.r,k.y+Math.sin(a)*k.r,4);if(!v)continue;
    if(i===0)c.moveTo(v.x,v.y);else c.lineTo(v.x,v.y);
   }
   c.closePath();c.fill();c.stroke();
   if(warning||fall){
    const f=warning?k.phase/WARN:Math.min(1,(k.phase-WARN)/.32);
    for(let j=0;j<(warning?4:11);j++){
     const ang=j*2.399+1,d=warning?14+j*5:6+j*3;
     const x=k.x+Math.cos(ang)*d,y=k.y+Math.sin(ang)*d,z=warning?17+(j%3)*12:(j%6+2)*17*(1-f);
     const v=o.project(x,y,z);if(!v)continue;
     c.fillStyle=j%2?"#cda477":"#635b4c";const r=warning?2:3+j%4;
     c.beginPath();c.moveTo(v.x-r,v.y+r*.4);c.lineTo(v.x-r*.5,v.y-r);c.lineTo(v.x+r*.8,v.y-r*.35);c.lineTo(v.x+r,v.y+r*.65);c.closePath();c.fill();
    }
    if(fall&&f>.5){c.fillStyle="#d2b08848";c.beginPath();c.ellipse(q.x,q.y,19+20*f,6+4*f,0,0,Math.PI*2);c.fill();}
   }
   c.restore();
  }
 }
 function map(c,X,Y,p,t,o){
  if(!ready(p,t,o))return;
  const s=rows.get(p);
  const x=s?.state==="run"&&!s.deep?EAST:WEST;
  if(s?.state!=="done"){c.fillStyle="#d9eeac";c.fillRect(X(x)-2,Y(o.center(x))-2,5,5);}
  for(const loc of SPOTS){const q=spot(loc,t,o);c.fillStyle=q.phase<WARN?"#ffc45e":"#8b826f";c.fillRect(X(q.x)-2,Y(q.y)-2,4,4);}
 }
 window.WildCaveRockfall={near,tick,draw,map};
})();
