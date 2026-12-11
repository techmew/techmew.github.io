/* WR-23: offshore buoy circuits with swim-only progress and replayable bests. */
(function(root){"use strict";
const COURSES=Object.freeze([
 {id:"west",ja:"西沖ブイ航路",en:"West buoy circuit",limit:40,xp:18,points:[[2750,120],[2780,420],[3040,700],[3290,1080],[3020,830],[2850,120]]},
 {id:"east",ja:"東沖ブイ航路",en:"East buoy circuit",limit:44,xp:24,points:[[9130,120],[8950,480],[9140,780],[9350,1130],[9450,600],[9300,125]]}
].map(s=>Object.freeze({...s,points:Object.freeze(s.points.map(Object.freeze))})));
let run=null,record=Object.create(null),coolUntil=0,presence=null;
function restore(value){
 run=null;presence=null;coolUntil=0;record=Object.create(null);
 for(const s of COURSES){const n=value&&Object.hasOwn(value,s.id)?value[s.id]:null;if(Number.isFinite(n)&&n>0&&n<=s.limit)record[s.id]=Math.round(n*10)/10;}
}
function snapshot(){return {...record};}
function point(c,p){return {x:p[0],y:c.shore(p[0])+p[1]};}
function capsule(P,q){return Math.hypot(P.x-q.x,P.y-q.y);}
function grounded(P){return P?.hp>0&&!P.flying&&!P._ufoAbducting&&!P._ufoAbducted&&!(P.groundZ>8)&&!(P.jumpHeight>18)&&!root.WildTornado?.captured(P);}
function left(t){return Math.max(0,run.s.limit-(t-run.start+run.penalty));}
function say(opt,kind,s,extra=""){
 const en=opt.english, course=en?s.en:s.ja;
 const words=en?{start:course+" started! Swim through all buoys.",next:"Buoy cleared • "+extra,hit:"Sea hit: −3 seconds.",end:"Time up. Return to the start buoy.",abort:"Buoy circuit cancelled.",complete:course+" complete: "+extra+" s"}:{start:course+"：光るブイを順番に回ろう",next:"ブイ通過 "+extra,hit:"被弾！ 残り時間 −3秒",end:"時間切れ。スタートのブイから再挑戦",abort:"ブイ航路を中断",complete:course+" クリア "+extra+"秒"};
 opt.onNotice?.(words[kind],kind,s);
}
function end(t){run=null;coolUntil=t+3;}
function hit(P,t,opt={}){
 if(run?.P!==P||t<run.hitAt+1)return false;
 run.penalty+=3;run.hitAt=t;say(opt,"hit",run.s);return true;
}
function tick(P,t,opt={}){
 const c=root.WildCoast;if(!c||!Number.isFinite(t)||!P)return;
 if(run&&(run.P!==P||P.hp<=0||t<run.start||opt.disabled)){end(t);return;}
 if(!grounded(P))return;
 if(P.y<c.START-120){if(run){say(opt,"abort",run.s);end(t);}presence=null;return;}
 const d=c.depth(P.x,P.y),isWet=d>=.16&&!c.blocked(P.x,P.y,P.r||12);
 if(run){
  const s=run.s;
  if(left(t)<=0){say(opt,"end",s);end(t);return;}
  if(!isWet){if(run.drySince===null)run.drySince=t;
   if(t-run.drySince>=2.5){say(opt,"abort",s);end(t);}return;}
  run.drySince=null;
  const q=point(c,s.points[run.i]);
  if(capsule(P,q)>54||opt.lineBlocked?.(P,q))return;
  if(run.i<s.points.length-1){run.i++;presence=null;say(opt,"next",s,(run.i-1)+"/"+(s.points.length-1));return;}
  const secs=Math.min(s.limit,Math.max(.1,Math.round((t-run.start+run.penalty)*10)/10));
  const first=!Object.hasOwn(record,s.id),better=first||secs<record[s.id];
  if(better)record[s.id]=secs;
  say(opt,"complete",s,secs.toFixed(1));end(t);if(better)opt.onFinish?.(s,first,secs);
  return;
 }
 const s=COURSES.find(s=>Math.abs(P.x-s.points[0][0])<55&&capsule(P,point(c,s.points[0]))<=52);
 if(!s){presence=null;return;}
 if(presence===s.id||t<coolUntil||!isWet||opt.disabled||opt.lineBlocked?.(P,point(c,s.points[0])))return;
 presence=s.id;run={P,s,start:t,i:1,penalty:0,hitAt:-100,drySince:null};say(opt,"start",s);
}
function render(ctx,P,{project,width,height,elapsed,english=false}){
 const c=root.WildCoast;if(!c||!grounded(P)||P.y<c.START-160||width<80||height<80)return;
 function draw(q,label,color){
  const p=project(q.x,q.y,14);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<14||p.x>width-14||p.y<24||p.y>height-16)return false;
  ctx.save();ctx.beginPath();ctx.ellipse(p.x,p.y+4,13+Math.sin(elapsed*4),4,0,0,Math.PI*2);ctx.lineWidth=2;ctx.strokeStyle=color;ctx.stroke();
  ctx.beginPath();ctx.moveTo(p.x-4,p.y+2);ctx.lineTo(p.x-2,p.y-12);ctx.lineTo(p.x+5,p.y-7);ctx.lineTo(p.x-2,p.y-4);ctx.closePath();ctx.fillStyle=color;ctx.fill();
  ctx.textAlign="center";ctx.font="700 12px sans-serif";ctx.strokeStyle="#142d3b";ctx.lineWidth=4;ctx.strokeText(label,p.x,p.y-17,195);ctx.fillText(label,p.x,p.y-17,195);ctx.restore();return true;
 }
 if(run?.P===P){
  const s=run.s,q=point(c,s.points[run.i]),goal=run.i===s.points.length-1;
  const txt=(goal?(english?"Finish":"ゴール"):(english?"Buoy ":"ブイ ")+(run.i)+"/"+(s.points.length-2))+" · "+Math.ceil(left(elapsed))+(english?"s":"秒");
  if(!draw(q,txt,goal?"#ffe38d":"#9bf4ff")){
   const p=project(q.x,q.y,14);if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
   const x=Math.max(65,Math.min(width-65,p.x)),y=Math.max(35,Math.min(height-70,p.y));
   ctx.save();ctx.textAlign="center";ctx.font="700 12px sans-serif";ctx.lineWidth=4;ctx.strokeStyle="#142d3b";ctx.fillStyle="#9bf4ff";
   ctx.strokeText(txt,x,y,140);ctx.fillText(txt,x,y,140);
   const r=Math.atan2(p.y-y,p.x-x);ctx.translate(x,y+10);ctx.rotate(r);ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,-3);ctx.lineTo(-4,3);ctx.closePath();ctx.fill();ctx.restore();
  }
  return;
 }
 for(const s of COURSES){const q=point(c,s.points[0]);if(capsule(P,q)>310)continue;
  const best=record[s.id]!==undefined?" · "+record[s.id].toFixed(1)+(english?"s":"秒"):"";
  draw(q,(english?s.en:s.ja)+best,"#90e6e7");
 }
}
root.WildCoastalTrials=Object.freeze({COURSES,restore,snapshot,tick,hit,render});
})(typeof window!=="undefined"?window:globalThis);
