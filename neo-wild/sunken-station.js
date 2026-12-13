/* A submerged tramway survey: an optional swim, not a change to terrain or controls. */
(function(root){"use strict";
const START_X=1930,MIDDLE_X=2090,TRACK_X=2130,END_X=2290;
const CLUE=Object.freeze([START_X,-55]),ARCH=Object.freeze([MIDDLE_X,480]),SIGNAL=Object.freeze([END_X,796]);
const CARP_GATE=Object.freeze([START_X,35]);
const CURRENT=Object.freeze({x:TRACK_X,enter:566,exit:749,half:112});
const PERIOD=10,WARNING=3.7,SURGE=5.25,RANGE=740;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const target=(c,q)=>({x:q[0],y:c.shore(q[0])+q[1]});
let run=null,cleared=false,near=false;
function restore(s){run=null;cleared=s?.cleared===true;near=false;}
const snapshot=()=>({cleared});
function phase(t,start=0){
 const k=((t-start)%PERIOD+PERIOD)%PERIOD;
 return {kind:k<WARNING?"quiet":k<SURGE?"warning":"surge",power:k<SURGE?0:Math.min(1,(k-SURGE)*2.3,(PERIOD-k)*2.8),left:(k<WARNING?WARNING:k<SURGE?SURGE:PERIOD)-k};
}
function flowAt(p,c){
 const d=p.y-c.shore(p.x),dx=Math.abs(p.x-CURRENT.x);
 return clamp(Math.min((d-CURRENT.enter)/45,(CURRENT.exit-d)/49,(CURRENT.half-dx)/34),0,1);
}
const walker=p=>p?.hp>0&&!p.flying&&!p._ufoAbducting&&!p._ufoAbducted&&!p.spirit?.anchor&&(p.jumpHeight||0)<20&&!root.WildTornado?.captured(p);
const WORDS={
 start:["沈んだ停留所。白い柱を目印に沖へ","Sunken tram stop. Follow the white pillars offshore."],
 arch:["水門跡。泡が集まったら線路の脇へ","Floodgate ruins. When foam gathers, swim beside the tracks."],
 warn:["水門跡の水流が強まる！","The floodgate current is building!"],
 pushed:["押し流されている！ 横に泳ごう","Current pulling you out. Swim sideways!"],
 bell:["停留所の鐘を発見。引き返して浜へ","Station bell found. Return to the beach."],
 done:["沈んだ停留所の調査を完了！","Sunken tramway survey complete!"],
 abort:["津波が近い。今は引き返そう","Tsunami approaching. Turn back for now."]
};
function tick(p,t,dt,api={}){
 const c=root.WildCoast;
 if(!c||!p||!Number.isFinite(t)||!Number.isFinite(dt)||dt<=0)return;
 const say=k=>api.notice?.(WORDS[k][api.en?1:0],k);
 const present=!!run&&run.owner===p;
 if(p.hp<=0||api.disabled||Math.abs(p.x-MIDDLE_X)>RANGE||p.y<c.START-185||t<120){
  run=null;near=false;return;
 }
 if(run&&!present){run=null;near=false;}
 if(root.WildCatastrophe?.state?.()?.kind==="tsunami"){
  if(run)say("abort");run=null;near=false;return;
 }
 const beach=target(c,CLUE);
 const atBeach=dist(p,beach)<64&&!c.depth(p.x,p.y)&&!api.lineBlocked?.(p,beach);
 // Carp cannot visit a dry marker; their start/finish gate is the matching shallows.
 const carp=p.type==="carp"&&Math.abs(p.x-CLUE[0])<56&&c.depth(p.x,p.y)>.045&&c.depth(p.x,p.y)<.26;
 const atEntry=atBeach||carp;
 if(!atEntry)near=false;
 if(!walker(p)||(p.groundZ||0)>8)return;
 if(!run){
  if(cleared||!atEntry||near)return;
  near=true;run={owner:p,step:1,at:t,last:t,phase:"quiet",pushedAt:-99};say("start");return;
 }
 if(t<run.last||t-run.last>1.8){run=null;near=false;return;}run.last=t;
 if(atEntry&&run.step===3){
  cleared=true;
  if(api.reward?.()!==true){cleared=false;return;}
  run=null;near=true;say("done");return;
 }
 const depth=c.depth(p.x,p.y);
 if(depth<.30)return;
 const q=target(c,run.step===1?ARCH:SIGNAL);
 if(run.step<3&&dist(p,q)<(run.step===1?62:55)&&!api.lineBlocked?.(p,q)){
  const next=++run.step;
  if(next===2)run.at=t;
  if(next===2)say("arch");
  else if(p.type==="carp")api.notice?.(api.en?"Station bell found. Return to the shallows.":"停留所の鐘を発見。浅瀬へ戻ろう","bell");
  else say("bell");
 }
 if(run.step<2)return;
 const s=phase(t,run.at),inFlow=flowAt(p,c);
 if(s.kind!==run.phase){
  run.phase=s.kind;
  if(s.kind==="warning"&&Math.abs(p.x-TRACK_X)<165&&Math.abs(p.y-target(c,[TRACK_X,CURRENT.enter+65]).y)<184)say("warn");
 }
 if(inFlow>0&&s.power>0){
  const m=clamp(22/(p.r||17),.3,1.3),d=Math.min(.040,dt);
  api.move?.(p,-27*d*m*s.power*inFlow,105*d*m*s.power*inFlow);
  if(t-run.pushedAt>3){run.pushedAt=t;say("pushed");}
 }
}
function draw(ctx,p,{project,width,height,elapsed,en=false}){
 const c=root.WildCoast;if(!c||!p||Math.abs(p.x-MIDDLE_X)>RANGE||p.y<c.START-185)return;
 const active=run&&run.owner===p,r=active&&run.step>=2?phase(elapsed,run.at):null;
 const inside=q=>q&&Number.isFinite(q.x+q.y)&&q.x>-48&&q.y>-52&&q.x<width+48&&q.y<height+52;
 const poly=(pts,fill,stroke)=>{
  if(!pts.some(inside)||pts.some(z=>!z||!Number.isFinite(z.x+z.y)))return;
  ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.closePath();ctx.fill();ctx.stroke();
 };
 const at=(x,offset,z=0)=>project(x,c.shore(x)+offset,z);
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=1.9;
 // Submerged tracks and sleepers, rendered in the same projected layer in both renderers.
 for(const x of [TRACK_X-25,TRACK_X+25])poly([at(x,420),at(x+8,420),at(x+8,838),at(x,838)],"#46667095","#99b9b490");
 for(let i=0;i<9;i++){
  const y=446+i*42;
  poly([at(TRACK_X-54,y),at(TRACK_X+54,y),at(TRACK_X+54,y+10),at(TRACK_X-54,y+10)],"#4c54579f","#c6c6ad56");
 }
 for(const [x,d] of [[MIDDLE_X-60,480],[MIDDLE_X+60,480],[END_X-64,804],[END_X+70,806]]){
  poly([at(x-9,d),at(x+12,d),at(x+12,d,31),at(x-8,d,42)],"#afc0ba","#455657");
  poly([at(x+12,d),at(x+19,d+5),at(x+19,d+5,29),at(x+12,d,31)],"#718984","#455657");
 }
 const bell=at(END_X,SIGNAL[1],15);
 if(inside(bell)){
  ctx.beginPath();ctx.ellipse(bell.x,bell.y,11,8,0,Math.PI,2*Math.PI);ctx.lineTo(bell.x+14,bell.y+7);ctx.lineTo(bell.x-14,bell.y+7);ctx.closePath();
  ctx.fillStyle=cleared?"#929a7b":"#d4bf72";ctx.strokeStyle="#273644";ctx.fill();ctx.stroke();
  const f=.5+.5*Math.sin(elapsed*2.6);ctx.strokeStyle="rgba(196,238,225,"+(.15+f*.36)+")";
  ctx.beginPath();ctx.ellipse(bell.x,bell.y+9,21+f*24,9+f*10,0,0,Math.PI*2);ctx.stroke();
 }
 if(r&&r.kind!=="quiet"){
  for(let i=0;i<12;i++){
   const x=TRACK_X-94+(i*41)%191,d=CURRENT.enter+13+(i*51+elapsed*(r.kind==="surge"?102:28))%153;
   if(!flowAt({x,y:c.shore(x)+d},c))continue;
   const a=at(x,d,1),b=at(x-10,d+17,1);
   if(!inside(a)||!b)continue;
   ctx.strokeStyle=r.kind==="surge"?"#c5fcf0":"#f4d5a2";ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
 }
 const entry=p.type==="carp"?CARP_GATE:CLUE;
 const q=active?(run.step===1?ARCH:run.step===2?SIGNAL:entry):!cleared?entry:null;
 if(q&&dist(p,target(c,q))<660){
  const pe=at(q[0],q[1],25);
  if(inside(pe)){
   const label=en?(q===ARCH?"Floodgate ruins":q===SIGNAL?"Station bell":active?p.type==="carp"?"Return to the shallows":"Return to the beach":"Sunken tram stop"):(q===ARCH?"水門跡":q===SIGNAL?"停留所の鐘":active?p.type==="carp"?"浅瀬へ戻る":"浜へ戻る":"沈んだ停留所");
   ctx.textAlign="center";ctx.font="700 12px sans-serif";ctx.strokeStyle="#123246";ctx.lineWidth=3;
   ctx.fillStyle="#cff9ee";ctx.strokeText(label,pe.x,pe.y-12,158);ctx.fillText(label,pe.x,pe.y-12,158);
  }
 }
 ctx.restore();
}
function map(ctx,X,Y,p,span=1550){
 const c=root.WildCoast;if(!c||!p||Math.abs(p.x-MIDDLE_X)>span||p.y<c.START-span*.22)return;
 const entry=p.type==="carp"?CARP_GATE:CLUE;
 const k=run&&run.owner===p,points=k?[entry,ARCH,SIGNAL]:[cleared?SIGNAL:entry];ctx.save();ctx.strokeStyle="#97eee4";ctx.lineWidth=1.5;
 if(k){
  ctx.setLineDash([4,4]);ctx.beginPath();points.forEach((s,i)=>{const x=X(s[0]),y=Y(c.shore(s[0])+s[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();ctx.setLineDash([]);
 }
 const q=k?(run.step===1?ARCH:run.step===2?SIGNAL:entry):points[0];
 ctx.beginPath();ctx.arc(X(q[0]),Y(c.shore(q[0])+q[1]),4,0,Math.PI*2);ctx.stroke();ctx.restore();
}
root.WildSunkenStation=Object.freeze({snapshot,restore,tick,draw,map,phase,flowAt,CLUE,ARCH,SIGNAL,CARP_GATE,CURRENT});
})(typeof window!=="undefined"?window:globalThis);
