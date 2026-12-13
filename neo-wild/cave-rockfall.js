(()=>{"use strict";
 const WEST=13060,EAST=13372,CYCLE=7.2,HOLD=.33,WARN=1.45;
 const SPOTS=[[13196,0,49,0],[13320,0,41,2.8]];
 const names={entry:["落石洞：奥から戻ろう","Rockfall cave: reach the far shelf and return"],depth:["奥の岩棚：入口へ戻る","Far shelf: return to the entrance"],danger:["地鳴り：落石が来る","Rumble: falling rocks"],exit:["出口への目印","Way back"]};
 // Offset in world coordinates from the existing cave centre, not screen space.
 // Pillars alternate sides. These two branches rejoin between the fall zones.
 const BANKS=[
  [[13121,0],[13136,-27],[13156,-64],[13185,-76],[13213,-76],[13242,-66],[13263,-34],[13263,0]],
  [[13263,0],[13265,38],[13280,70],[13303,75],[13344,75],[13365,64],[13380,30],[13387,0]]
 ];
 const rows=new WeakMap(), routes=new WeakMap(), crunch=new WeakMap();
 const SETTLE=4.55;
 const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const near=p=>p&&p.x>=12960&&p.x<=13515&&p.y>=3530&&p.y<=4130;
 const at=(x,o)=>({x,y:o.center(x)});
 const ready=(p,t,o)=>near(p)&&t>=120&&p.hp>0&&p.type!=="carp"&&!o.closed;
 const grounded=p=>!p.flying&&!(p.jumpHeight>18)&&!(p.fallTime>0);
 function spot([x,dy,r,offset],t,o){
  const y=o.center(x)+dy,k=Math.floor((t+offset)/CYCLE),phase=t+offset-k*CYCLE;
  return {x,y,r,k,phase};
 }
 function rubbleAt(p,t,o){
  if(!ready(p,t,o)||!grounded(p))return null;
  for(const loc of SPOTS){
   const q=spot(loc,t,o);
   if(q.phase>=WARN+HOLD&&q.phase<SETTLE&&gap(p,q)<q.r*.79+Math.min(5,p.r*.15))return q;
  }
  return null;
 }
 function pace(p,t,o){
  const q=rubbleAt(p,t,o);if(!q)return 1;
  return p.type==="deer"||p.type==="boar"?.85:.68;
 }
 function bypasses(p,o){
  if(!o.clear)return [];
  const old=routes.get(p);
  if(old?.r===p.r)return old.points;
  const points=BANKS.map(bank=>bank.map(([x,offset])=>({x,y:o.center(x)+offset}))).filter(bank=>
   bank.every((q,i)=>{
    const a=bank[i-1]||q,n=Math.max(1,Math.ceil(gap(a,q)/5));
    for(let j=0;j<=n;j++)if(!o.clear({x:a.x+(q.x-a.x)*j/n,y:a.y+(q.y-a.y)*j/n},p.r))return false;
    return true;
   }));
  routes.set(p,{r:p.r,points});return points;
 }
 // An optional spring off the direct route. Its reward stays provisional until
 // the existing round trip is saved. Carrying it adds no inventory/save fields.
 function spring(p,o){
  const bank=bypasses(p,o).find(row=>row[0].x===BANKS[1][0][0]);
  if(!bank)return null;
  const q={x:bank[4].x,y:bank[4].y+10};
  return o.clear?.(q,p.r)?q:bank[4];
 }
 const shelves=(p,o)=>bypasses(p,o).map((row,i)=>({x:row[3].x,y:row[3].y,id:i})).filter(q=>
  o.clear?.(q,p.r)&&SPOTS.every(([x,dy,r])=>gap(q,{x,y:o.center(x)+dy})>r+Math.min(11,p.r*.32)+14));
 function ledgeRest(p,t,o,s){
  const q=shelves(p,o).find(q=>gap(p,q)<20);
  if(!q||s.rested?.has(q.id)||p.carry||Math.hypot(p.vx||0,p.vy||0)>9||p.dashTime>0){s.rest=null;return;}
  if(!s.rest||s.rest.id!==q.id){s.rest={id:q.id,at:t};return;}
  if(t-s.rest.at<1.4)return;
  (s.rested??=new Set()).add(q.id);s.rest=null;
  const stamina=p.sp;p.sp=Math.min(p.maxSp||100,p.sp+17);
  if(p.sp>stamina)o.signal("catchBreath",q,p.sp-stamina);
 }
 function tick(p,t,o){
  if(!ready(p,t,o)){ if(rows.get(p)?.state!=="done")rows.delete(p);return; }
  let s=rows.get(p);
  if(!s){s={state:"idle",cycles:[],touched:false};rows.set(p,s);}
  if(s.state==="done"&&t>=s.until)s.state="idle";
  if(s.state==="run"&&t>s.until)s.state="idle";
  if(!grounded(p))return;
  const loose=rubbleAt(p,t,o);
  if(!loose)crunch.delete(p);
  else if(Math.hypot(p.vx||0,p.vy||0)>19){
   const was=crunch.get(p);
   if(!was||was.x!==loose.x||t-was.at>.72){
    crunch.set(p,{x:loose.x,at:t});o.signal("rubbleStep",{x:p.x,y:p.y});
   }
  }

  if(s.state==="idle"&&gap(p,at(WEST,o))<38){
   s.state="run";s.deep=false;s.touched=false;s.water=false;s.spilled=false;s.banks=new Set();s.rested=new Set();s.rest=null;s.retry=0;s.until=t+40;o.signal("entry",at(WEST,o));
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
    if(s.water){s.water=false;s.spilled=true;o.signal("springSpill",q);}
   }
  }
  if(s.state!=="run")return;
  ledgeRest(p,t,o,s);
  if(s.deep&&!s.water&&!s.spilled&&!p.carry){
   const q=spring(p,o);
   if(q&&gap(p,q)<14){s.water=true;o.signal("springFill",q);}
  }
  for(const bank of bypasses(p,o)){
   const a=bank[3],b=bank[4],q={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
   if(gap(p,q)<19&&!s.banks.has(a.x)){s.banks.add(a.x);o.signal("ledge",q);}
  }
  if(!s.deep&&gap(p,at(EAST,o))<38){
   s.deep=true;o.signal("turn",at(EAST,o));
  }else if(s.deep&&gap(p,at(WEST,o))<34&&(s.retry||0)<=t){
   const a=p.hunger,b=p.sp,h=p.hp;
   const wallRun=!s.touched&&s.banks.size===2;
   p.hunger=Math.min(100,a+(s.touched?8:wallRun?23:17));p.sp=Math.min(p.maxSp||100,b+(s.touched?11:26));
   if(s.water)p.hp=Math.min(p.maxHp||h,h+24);
   if(!o.save()){
    p.hunger=a;p.sp=b;p.hp=h;s.retry=t+1;s.until=Math.max(s.until,t+3);o.signal("saveError",at(WEST,o));return;
   }
   s.state="done";s.until=t+165;o.signal("finish",at(WEST,o),[p.hunger-a,p.sp-b,wallRun]);
   if(s.water)o.signal("springFinish",at(WEST,o),p.hp-h);
   s.water=false;
  }
 }
 function draw(c,p,t,o){
  if(!ready(p,t,o))return;
  const s=rows.get(p),marks=[];
  const paths=bypasses(p,o);
  if(s?.state==="run")for(const perch of shelves(p,o)){
   if(gap(p,perch)>175)continue;
   const q=o.project(perch.x,perch.y,2);
   if(!q||q.x<-20||q.x>o.width+20||q.y<0||q.y>o.height+14)continue;
   const used=s.rested?.has(perch.id), active=s.rest?.id===perch.id, fill=active?Math.min(1,(t-s.rest.at)/1.4):0;
   c.save();c.translate(q.x,q.y);
   for(let j=0;j<4;j++){
    c.fillStyle=used?'#54534a':j%2?'#968752':'#ad9b57';
    c.beginPath();c.ellipse((j-1.5)*6,2-j%2,6,4,0,0,Math.PI*2);c.fill();
   }
   if(active){c.fillStyle="#d7eac9";c.fillRect(-10,-9,20*fill,2);}
   if(!used&&gap(p,perch)<60&&q.y>20){
    c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#172624";c.lineWidth=3;
    c.fillStyle="#efe2ae";const label=o.en?"Moss shelf: rest":"苔の岩棚で休む";c.strokeText(label,0,-12);c.fillText(label,0,-12);
   }
   c.restore();
  }
  const source=s?.state==="run"&&s.deep&&!s.water&&!s.spilled?spring(p,o):null;
  const carried=s?.state==="run"&&s.water;
  const water=source|| (carried?p:null);
  if(water&&gap(p,water)<165){
   const q=o.project(water.x,water.y,carried?21:5);
   if(q&&q.x>=8&&q.x<=o.width-8&&q.y>=14&&q.y<=o.height-8){
    c.save();c.translate(q.x,q.y);
    const pulse=(1+Math.sin(t*6))*.5;
    if(source){
     c.fillStyle="rgba(109,217,249,.2)";c.strokeStyle="#90d8ee";
     c.beginPath();c.ellipse(0,0,12+pulse*4,5+pulse*2,0,0,Math.PI*2);c.fill();c.stroke();
    }
    c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(9,-2,5,2);c.quadraticCurveTo(0,8,-5,2);c.quadraticCurveTo(-9,-2,0,-11);
    c.fillStyle="#9ae7f9";c.fill();c.strokeStyle="#2a5f73";c.stroke();
    if(source&&gap(p,source)<97){c.textAlign="center";c.font="bold 12px sans-serif";c.lineWidth=4;c.strokeStyle="#172b24";c.fillStyle="#bbf4ff";
     const msg=o.en?"Cave spring":"洞窟の湧き水";c.strokeText(msg,0,-17);c.fillText(msg,0,-17);}
    c.restore();
   }
  }
  // Each green foothold is actual walkable ground. Safe marks are visible in
  // either renderer (projectGroundLabel), not painted over the rock itself.
  for(const bank of paths){
   if(p.x<bank[0].x-160||p.x>bank.at(-1).x+160)continue;
   for(let i=0;i<bank.length-1;i++){
    const a=bank[i],b=bank[i+1],n=Math.max(1,Math.ceil(gap(a,b)/17));
    for(let k=0;k<n;k++){
     const f=k/n,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;
     const q=o.project(x,y,3);if(!q||q.x<-15||q.x>o.width+15||q.y<-15||q.y>o.height+15)continue;
     c.save();c.translate(q.x,q.y);c.beginPath();c.moveTo(0,-4);c.lineTo(6,0);c.lineTo(0,3);c.lineTo(-6,0);c.closePath();
     c.fillStyle='#82c6a5';c.fill();c.lineWidth=1.5;c.strokeStyle='#263d35';c.stroke();c.restore();
    }
   }
   const hint=p.x<(bank[0].x+bank.at(-1).x)*.5?bank[1]:bank.at(-2);
   if(gap(p,hint)<95){
    const q=o.project(hint.x,hint.y,13);
    if(q&&q.x>=20&&q.x<=o.width-20&&q.y>=30&&q.y<=o.height){
     const msg=o.en?'Wall-side detour':'岩ぞいの迂回';
     c.save();c.font='bold 12px sans-serif';c.textAlign='center';c.strokeStyle='#172b24';c.lineWidth=4;c.fillStyle='#b7e9cb';
     c.strokeText(msg,q.x,q.y-13);c.fillText(msg,q.x,q.y-13);c.restore();
    }
   }
  }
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
   if(!warning&&k.phase>=WARN+HOLD&&k.phase<SETTLE){
    // Leave a footprint of real rubble, not an icon. The larger pieces are
    // also where grounded creatures lose traction after the fall itself.
    const fade=Math.min(1,(SETTLE-k.phase)*3);
    c.globalAlpha=fade*.92;
    for(let j=0;j<12;j++){
     const a=j*2.399,s=Math.sqrt((j+1)/12)*k.r*.69;
     const v=o.project(k.x+Math.cos(a)*s,k.y+Math.sin(a)*s,4);if(!v)continue;
     const r=2+j%4;
     c.fillStyle="#262421";c.beginPath();c.ellipse(v.x+2,v.y+2,r+2,r*.54,0,0,Math.PI*2);c.fill();
     c.fillStyle=j%2?"#a89d84":"#746957";c.beginPath();
     c.moveTo(v.x-r,v.y+1);c.lineTo(v.x-r*.54,v.y-r*.63);c.lineTo(v.x+r*.55,v.y-r*.7);c.lineTo(v.x+r,v.y+1);c.closePath();c.fill();
     c.fillStyle="#cabb99";c.fillRect(v.x-r*.5,v.y-r*.69,r,1);
    }
    c.globalAlpha=1;
   }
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
  c.fillStyle="#82c6a5";
  for(const bank of bypasses(p,o))for(const q of bank.slice(1,-1))c.fillRect(X(q.x)-1,Y(q.y)-1,2,2);
  if(s?.state==="run")for(const q of shelves(p,o))if(!s.rested?.has(q.id)){
   c.fillStyle="#b9a65f";c.fillRect(X(q.x)-2,Y(q.y)-2,4,4);
  }
  const water=s?.state==="run"&&s.deep&&!s.water&&!s.spilled?spring(p,o):null;
  if(water){c.fillStyle="#9ae7f9";c.fillRect(X(water.x)-2,Y(water.y)-2,5,5);}
  for(const loc of SPOTS){const q=spot(loc,t,o);c.fillStyle=q.phase<WARN?"#ffc45e":q.phase>=WARN+HOLD&&q.phase<SETTLE?"#aa926e":"#8b826f";c.fillRect(X(q.x)-2,Y(q.y)-2,4,4);}
 }
 window.WildCaveRockfall={near,tick,draw,map,bypasses,spring,shelves,pace,rubbleAt};
})();
