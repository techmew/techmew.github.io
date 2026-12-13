/* WR-29: a local typhoon encounter along the seaside mountain road. */
(function(root){"use strict";
const ROAD_X=10080, SHORE_ENTRY=6200;
const REFUGE=Object.freeze({x:ROAD_X,y:5750});
const DIVERSION=Object.freeze({x:9950,y:6125}); // dry land west of the warehouses
const WRACK=Object.freeze([{x:9730,y:6300},{x:9940,y:6220}]);
const DRIFT=Object.freeze({x:9970,y:6080,rx:130,ry:69});
const SALVAGE_TIME=53;
const WARN=5.4, EYE=13, RETURN=17, END=29, PI=Math.PI;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const range=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const storm=w=>w==="THUNDER"||w==="WIND";
const marine=f=>f?.state?.()?.kind==="tsunami";
const actor=p=>p?.hp>0&&!p.flying&&p.type!=="carp"&&!p._ufoAbducting&&!p._ufoAbducted&&!p.spirit?.anchor&&!root.WildTornado?.captured(p);
let current=null,known=false,recovered=false,recovery=null,owner=null,attemptKey=-1,lastTime=-Infinity;
function restore(s){known=s?.known===true;recovered=s?.recovered===true;owner=null;current=null;recovery=null;attemptKey=-1;lastTime=-Infinity;}
const snapshot=()=>({known,recovered});
const driftField=p=>((p.x-DRIFT.x)/DRIFT.rx)**2+((p.y-DRIFT.y)/DRIFT.ry)**2<1;
function recoveryState(elapsed){return recovery&&elapsed>=recovery.at&&elapsed-recovery.at<SALVAGE_TIME?recovery:null;}
function recoverySpeed(p,elapsed){
 const r=recoveryState(elapsed);
 if(!r||p!==owner||!actor(p)||(p.jumpHeight||0)>22||(p.groundZ||0)>=24)return 1;
 return (r.carried?.81:1)*(driftField(p)?.66:1);
}
function sheltered(p,api={}){
 return !!p&&(!!api.insideShelter?.(p)||(p.groundZ||0)>=29||
  Math.abs(p.x-REFUGE.x)<92&&Math.abs(p.y-REFUGE.y)<87);
}
function phase(age){
 if(age<WARN)return {id:"warning",level:0,reach:0,side:0};
 if(age<EYE){
  const t=clamp((age-WARN)/(EYE-WARN),0,1);
  return {id:"front",level:.25+.75*Math.sin(t*PI*.74),reach:t*460,side:1};
 }
 if(age<RETURN){
  const t=(age-EYE)/(RETURN-EYE);
  return {id:"eye",level:0,reach:460-70*t,side:0};
 }
 const t=clamp((age-RETURN)/(END-RETURN),0,1);
 return {id:"back",level:Math.max(0,1-t),reach:390*(1-t),side:-1};
}
function state(elapsed){
 if(!current||!Number.isFinite(elapsed)||elapsed<current.at||elapsed-current.at>=END)return null;
 const age=elapsed-current.at;return {...phase(age),age,flip:current.flip,held:current.held};
}
function frontAt(x,s){
 const lateral=clamp(1-Math.abs(x-ROAD_X)/740,0,1);
 return root.WildCoast.shore(x)-s.reach*lateral;
}
function surge(p,s){
 const coast=root.WildCoast;
 if(!coast||!s||s.reach<=0||Math.abs(p.x-ROAD_X)>=740||p.y>coast.shore(p.x)+260)return 0;
 return clamp((p.y-frontAt(p.x,s))/116,0,1)*clamp((740-Math.abs(p.x-ROAD_X))/185,0,1);
}
function pressure(p,s){
 if(!s||!p||s.level<=0||Math.abs(p.x-ROAD_X)>660||p.y<5930||p.y>6900)return 0;
 return s.level * clamp((p.y-5930)/145,0,1)*clamp((660-Math.abs(p.x-ROAD_X))/140,0,1);
}
function multiplier(p,elapsed){
 if(p!==owner||!actor(p)||sheltered(p))return 1;
 const active=state(elapsed);
 return active?1-.23*surge(p,active):1;
}
function debrisAt(s,i){
 if(!s||s.level<.30)return null;
 const speed=s.side===1?154:175;
 const y=6085+i*104+Math.sin(s.age*2+i)*13;
 const t=(s.age*speed+i*278)%930;
 return {x:ROAD_X+(t-465)*s.side*s.flip,y,z:13+i*2};
}
function guide(p){return p.y>6130&&p.x<ROAD_X-105?DIVERSION:REFUGE;}
const WORDS=Object.freeze({
 warning:["台風接近！ 山道の青い矢印をたどって高台へ","Typhoon incoming: follow the blue markers uphill"],
 front:["高潮が上がる。流される前に高台へ","Storm surge rising. Move uphill before the water reaches you"],
 eye:["台風の目。風が弱い今のうちに進もう","In the eye: use this lull to climb"],
 back:["逆向きの暴風！ 海側へ戻らない","Wind reverses. Stay clear of the coast"],
 wrack:["波が引いた。青い浮きの先に漂着物","The surge has ebbed. Follow the blue floats to salvage"],
 haul:["漂着物を回収。高台へ運ぼう","Salvage recovered. Carry it back uphill"],
 delivered:["漂着物を高台へ運んだ！","Storm salvage brought to safety"],
 lost:["回収時間終了。次の台風を待とう","Salvage window closed. Try after the next storm"],
 blocked:["また水が増えた。回収は打ち切り","Water is rising again. Salvage aborted"],
 hit:["飛ばされた漂流物でスタミナ低下","Windblown debris drained stamina"],
 finish:["高台への避難に成功","Typhoon refuge reached"]
});
function tick(p,elapsed,dt,api={}){
 if(!Number.isFinite(elapsed)||!Number.isFinite(dt)||dt<=0)return;
 if(p!==owner||elapsed<lastTime||elapsed-lastTime>2){owner=p;current=null;recovery=null;attemptKey=-1;}
 lastTime=elapsed;
 const coast=root.WildCoast, ds=root.WildDisaster;
 const say=k=>api.notice?.(WORDS[k][api.en?1:0],k);
 if(!coast||!actor(p)||api.disabled||marine(root.WildCatastrophe)||Math.abs(p.x-ROAD_X)>940||p.y<5500){
  if(recovery&&marine(root.WildCatastrophe)&&actor(p)&&!api.disabled)say("blocked");
  current=null;recovery=null;return;
 }
 if(recovery){
  if(!recoveryState(elapsed)){recovery=null;say("lost");return;}
  const r=recovery,target=r.carried?REFUGE:r.target;
  if(ds?.floodDepth?.(p.x,p.y,elapsed/120)>.16||ds?.floodDepth?.(r.target.x,r.target.y,elapsed/120)>.16){
   recovery=null;say("blocked");return;
  }
  if(range(p,target)<(r.carried?76:43)&&coast.depth(p.x,p.y)===0&&(p.jumpHeight||0)<30&&!api.lineBlocked?.(p,target)){
   if(!r.carried){r.carried=true;say("haul");}
   else if(!recovered){
    recovered=true;
    if(api.recover?.()!==true){recovered=false;return;}
    recovery=null;say("delivered");
   }else recovery=null;
  }
  return;
 }
 const slot=Math.floor(elapsed/85);
 if(!current){
  if(!storm(api.weather)||elapsed<120||slot===attemptKey||p.y<SHORE_ENTRY||
    p.y>coast.shore(p.x)+270||coast.depth(p.x,p.y)>.55||Math.abs(p.x-ROAD_X)>460)return;
  if(ds?.floodDepth?.(p.x,p.y,elapsed/120)>.12)return;
  attemptKey=slot;current={at:elapsed,flip:Math.cos(api.windDirection||0)<0?-1:1,phase:"warning",held:0,hit:-99,cleared:false};
  say("warning");return;
 }
 const s=state(elapsed);
 if(!s){
  const targets=[WRACK[Math.abs(attemptKey)%2],WRACK[1-Math.abs(attemptKey)%2]];
  const target=targets.find(q=>coast.depth(q.x,q.y)===0&&!api.blocked?.(q)&&!(ds?.floodDepth?.(q.x,q.y,elapsed/120)>.12));
  const eligible=current.cleared&&!recovered&&elapsed-current.at<=END+.25&&target;
  current=null;
  if(eligible){recovery={at:elapsed,carried:false,target};say("wrack");}
  return;
 }
 if(current.phase!==s.id){current.phase=s.id;if(!current.cleared)say(s.id);}
 const refuge=sheltered(p,api),eligibleRefuge=range(p,REFUGE)<105&&!coast.depth(p.x,p.y)&&!api.lineBlocked?.(p,REFUGE);
 const seconds=Math.min(dt,.035);
 if(!current.cleared&&s.age>=WARN&&eligibleRefuge){
  current.held+=seconds;
  if(current.held>=2.35){
   const first=!known;
   known=true;
   if(first&&api.reward?.()===false){known=false;current.held=1.5;return;}
   current.cleared=true;say("finish");
  }
 }else if(!eligibleRefuge)current.held=0;
 if(refuge||s.level===0||(p.jumpHeight||0)>28||(p.groundZ||0)>=24||ds?.floodDepth?.(p.x,p.y,elapsed/120)>.16)return;
 const wet=surge(p,s),wind=pressure(p,s);
 if(!wet&&!wind)return;
 const mass=clamp(23/(p.r||18),.3,1.25)*(p.strongBoss?.45:1);
 const covered=api.cover?.(p,{x:s.flip*s.side,y:s.side===1?-.34:.54})?.29:1;
 const dx=s.flip*s.side*Math.max(wind*112,wet*s.level*56)*mass*covered*seconds;
 const dy=(s.side===1?-1:1)*Math.max(wet*s.level*92,wind*42)*mass*covered*seconds;
 api.move?.(p,dx,dy);
 if(elapsed-current.hit<1.6||covered<1||p.inv>0)return;
 for(let i=0;i<3;i++){
  const d=debrisAt(s,i);
  if(d&&range(p,d)<19+Math.min(22,(p.r||15)*.5)&&!api.lineBlocked?.(p,d)){
   current.hit=elapsed;p.sp=Math.max(0,(p.sp||0)-12);say("hit");break;
  }
 }
}
function coversGust(p,elapsed){
 const s=state(elapsed);
 return p===owner&&!!s&&(s.level>0&&pressure(p,s)>0||sheltered(p));
}
function draw(ctx,p,{project,width,height,elapsed,en=false}){
 if(!p||!root.WildCoast||Math.abs(p.x-ROAD_X)>930||p.y<5550||p.y>7000)return;
 const s=state(elapsed),within=q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>-75&&q.x<width+75&&q.y>-75&&q.y<height+75;
 const trace=(pts,ink,w)=>{
  if(!pts.some(within)||pts.some(z=>!z||!Number.isFinite(z.x+z.y)))return;
  ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();
 };
 ctx.save();ctx.lineCap="round";
 if(s){
  // One screen overlay serves Canvas and WebGL. Bounds are tested before drawing.
  if(s.reach>0)for(let i=-6;i<6;i++){
   const x=ROAD_X+i*115,x2=x+115,y=frontAt(x,s),y2=frontAt(x2,s);
   const a=project(x,y,1),b=project(x2,y2,1),c=project(x2,y2+105,1),d=project(x,y+105,1);
   if([a,b,c,d].every(Boolean)&&[a,b,c,d].some(within)){
    ctx.fillStyle="rgba(72,155,169,.28)";ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fill();
    trace([a,b],"rgba(180,235,232,.80)",2.6);
   }
  }
  if(s.level>0&&Math.abs(p.x-ROAD_X)<680)for(let i=0;i<13;i++){
   const x=p.x+((i*173+elapsed*145)%820)-410,y=p.y+(i*113%615)-308;
   trace([project(x,y,18+i%3*11),project(x+s.flip*s.side*(21+i%4*11)*s.level,y+23,4)],"rgba(193,233,244,.44)",1.35);
  }
  for(let i=0;i<3;i++){
   const d=debrisAt(s,i);if(!d||range(d,p)>690)continue;
   const q=project(d.x,d.y,d.z);if(!within(q))continue;
   ctx.save();ctx.translate(q.x,q.y);ctx.rotate(elapsed*7.3+i);ctx.fillStyle=i===1?"#ddd599":"#a17e60";ctx.fillRect(-7,-3,14,6);ctx.strokeStyle="#5b4d48";ctx.strokeRect(-7,-3,14,6);ctx.restore();
  }
 }
 const r=recoveryState(elapsed);
 if(r){
  const d=DRIFT;
  // Stylized wet debris, only drawn where the actual friction test applies.
  if(range(p,d)<770)for(let i=0;i<11;i++){
   const x=d.x+(i*83%195)-97,y=d.y+(i*31%75)-37;
   if(!driftField({x,y}))continue;
   const a=project(x-10,y,2),b=project(x+12,y+5,2);
   trace([a,b],"rgba(86,131,142,.70)",3.1);
   trace([a,b],"rgba(174,159,110,.75)",1.25);
  }
  for(const f of [.25,.48,.72]){
   const x=REFUGE.x+(r.target.x-REFUGE.x)*f,y=REFUGE.y+(r.target.y-REFUGE.y)*f;
   if(range(p,{x,y})>580)continue;
   const m=project(x,y,7);if(!within(m))continue;
   ctx.strokeStyle="#203448";ctx.lineWidth=2;ctx.fillStyle=r.carried?"#e9cc88":"#91eaff";
   ctx.beginPath();ctx.arc(m.x,m.y,4,0,PI*2);ctx.fill();ctx.stroke();
  }
  const target=r.carried?REFUGE:r.target,q=project(target.x,target.y,13),center=project(p.x,p.y,21);
  if(r.carried&&within(center)){
   ctx.fillStyle="#d2b583";ctx.strokeStyle="#332d2d";ctx.lineWidth=2;
   ctx.fillRect(center.x+6,center.y-9,14,9);ctx.strokeRect(center.x+6,center.y-9,14,9);
  }
  if(!r.carried&&within(q)){
   ctx.fillStyle="#d2b583";ctx.strokeStyle="#203448";ctx.lineWidth=2.5;
   ctx.fillRect(q.x-12,q.y-3,24,12);ctx.strokeRect(q.x-12,q.y-3,24,12);
   trace([{x:q.x-9,y:q.y},{x:q.x+9,y:q.y+7}],"#d9e5d3",2.4);
  }
  const labelAt=within(q)?q:within(center)?{x:Math.max(52,Math.min(width-52,center.x+Math.sign(target.x-p.x)*63)),y:Math.max(55,Math.min(height-15,center.y+Math.sign(target.y-p.y)*40))}:null;
  if(labelAt){
   const label=(r.carried?(en?"Return uphill":"高台へ運ぶ"):(en?"Storm salvage":"漂着物を拾う"))+" · "+Math.ceil(SALVAGE_TIME-(elapsed-r.at))+"s";
   ctx.fillStyle="#c8f1f5";ctx.strokeStyle="#233448";ctx.lineWidth=3;ctx.textAlign="center";ctx.font="700 12px sans-serif";
   ctx.strokeText(label,labelAt.x,labelAt.y-17,160);ctx.fillText(label,labelAt.x,labelAt.y-17,160);
  }
  ctx.restore();return;
 }
 const route=guide(p),m=project(route.x,route.y,13);
 if(within(m)&&range(route,p)<630){
  const label=s?(s.id==="warning"?(en?"Typhoon warning · uphill":"台風の予兆・高台へ"):route===REFUGE?(en?"High-ground refuge":"高台の避難地点"):(en?"Mountain road":"高台へ続く山道")):(en?"Mountain road · coast refuge":"山道・海岸の避難地点");
  ctx.fillStyle="#adf2fb";ctx.strokeStyle="#203448";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(m.x,m.y+3);ctx.lineTo(m.x-7,m.y-9);ctx.lineTo(m.x+7,m.y-9);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.textAlign="center";ctx.font="700 12px sans-serif";ctx.strokeText(label,m.x,m.y-14,165);ctx.fillText(label,m.x,m.y-14,165);
  if(s&&s.held>0&&s.held<2.35){ctx.strokeStyle="#d3f5e1";ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x,m.y,11,-PI/2,-PI/2+2*PI*s.held/2.35);ctx.stroke();}
 }
 ctx.restore();
}
function map(ctx,X,Y,p,elapsed,span=1800){
 if(!p||Math.abs(p.x-ROAD_X)>span||Math.abs(p.y-REFUGE.y)>span)return;
 const s=state(elapsed),r=recoveryState(elapsed);if(!s&&!r)return;
 if(r){
  const q=r.carried?REFUGE:r.target;
  ctx.save();ctx.strokeStyle=r.carried?"#e9cc88":"#8feaf8";ctx.lineWidth=1.7;
  ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(X(p.x),Y(p.y));ctx.lineTo(X(q.x),Y(q.y));ctx.stroke();
  ctx.setLineDash([]);ctx.beginPath();ctx.arc(X(q.x),Y(q.y),4.5,0,PI*2);ctx.stroke();ctx.restore();return;
 }
 const q=guide(p);ctx.save();
 ctx.strokeStyle="#a3e7f0";ctx.lineWidth=1.8;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(X(ROAD_X),Y(SHORE_ENTRY));ctx.lineTo(X(q.x),Y(q.y));ctx.lineTo(X(REFUGE.x),Y(REFUGE.y));ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.arc(X(REFUGE.x),Y(REFUGE.y),5,0,PI*2);ctx.stroke();ctx.restore();
}
root.WildCoastalTyphoon=Object.freeze({tick,state,phase,surge,pressure,multiplier,frontAt,debrisAt,sheltered,coversGust,restore,snapshot,draw,map,recoveryState,recoverySpeed,WRACK,DRIFT,SALVAGE_TIME,REFUGE,DIVERSION,ROAD_X,SHORE_ENTRY,WARN,EYE,RETURN,END});
})(typeof window!=="undefined"?window:globalThis);
