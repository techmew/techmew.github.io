/* Read the shore break and ride the same incoming wave from the outer buoys to the shallows. */
(function(root){"use strict";
const X=8820,FAR=675,NEAR=100,HALF=95,PERIOD=10.6;
const BANK=167,DRY=-106,BACKWASH=2.25;
let run=null,landing=null,cleared=false;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const snapshot=()=>({cleared});
function restore(s){cleared=s?.cleared===true;run=null;landing=null;}
function phase(t){
 const k=((t%PERIOD)+PERIOD)%PERIOD;
 return k<3.6?{kind:"calm",left:3.6-k,power:0}:k<5?{kind:"gather",left:5-k,power:0}:
  {kind:"ride",left:PERIOD-k,power:clamp(Math.min((k-5)*3,(PERIOD-k)*3),0,1)};
}
const at=(c,x,d)=>({x,y:c.shore(x)+d});
const fits=p=>p?.hp>0&&!p.flying&&!p._ufoAbducting&&!p._ufoAbducted&&!p.spirit?.anchor&&!(p.groundZ>8)&&!(p.jumpHeight>16)&&!root.WildTornado?.captured(p);
const msgs={
 gather:["白波が集まる。次の波は浜へ向かう","Foam gathers. The next wave runs ashore."],
 ride:["波に乗った！ 白い矢印に沿って浅瀬へ","On the wave! Follow the white arrows into the shallows."],
 break:["波から外れた。横の海からも帰れる","Off the wave. You can still swim home beside it."],
 land:["寄せ波で浜に帰還！","You rode the shore break home!"]
};
const wash=t=>((t%PERIOD)+PERIOD)%PERIOD<BACKWASH;
const landingLabels={
 fork:["浜の分かれ道：白い近道 / 黄色い迂回","Beach fork: white shortcut / amber detour"],
 wash:["引き波！ 黄色い杭の側なら流されない","Backwash! The amber side avoids the current."],
 done:["砂丘に到着・スタミナ回復","Dune reached · stamina recovered"]
};
function tickLanding(p,t,dt,c,surge,opt){
 if(!landing)return;
 if(!c||!fits(p)||p!==landing.p||opt.disabled||!Number.isFinite(t)||!Number.isFinite(dt)||dt<=0||t<landing.last||t-landing.start>56||Math.abs(p.x-X)>310||surge?.kind==="tsunami"){landing=null;return;}
 landing.last=t;
 const q=at(c,X,DRY),d=p.y-c.shore(p.x),dx=p.x-X;
 if(Math.hypot(p.x-q.x,p.y-q.y)<35&&c.area(p.x,p.y)==="beach"&&!opt.lineBlocked?.(p,q)){
  landing=null;opt.onLanding?.();opt.notice?.(landingLabels.done[opt.en?1:0],"dune");return;
 }
 if(d>190||d<DRY-145){landing=null;return;}
 if(!wash(t)||d<3||d>108||Math.abs(dx)>75)return;
 // The visible sheet retreats seaward only in the foamy shortcut, never upriver or through solids.
 const amt=97*Math.min(.045,dt)*clamp((75-Math.abs(dx))/20,0,1)*clamp((110-d)/21,0,1),
       q2={x:p.x,y:p.y+amt};
 if(!amt||c.depth(q2.x,q2.y)<=0||c.blocked(q2.x,q2.y,p.r||16)||opt.lineBlocked?.(p,q2))return;
 const y=p.y;opt.move?.(p,0,amt);
 if(p.y>y&&t-landing.warn>10){landing.warn=t;opt.notice?.(landingLabels.wash[opt.en?1:0],"wash");}
}
function drawLanding(ctx,p,{project,width,height,elapsed,en}){
 const c=root.WildCoast;if(!c||landing?.p!==p||width<170||height<120)return;
 const to=(x,d)=>{const a=at(c,x,d);return project(a.x,a.y,5);};
 const ok=a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y);
 const on=a=>a.x>-26&&a.y>-22&&a.x<width+26&&a.y<height+26;
 const moving=wash(elapsed),soon=elapsed%PERIOD>PERIOD-.85,paths=[[[X,94],[X,0],[X,DRY]],[[X,94],[X+BANK,66],[X+BANK,DRY],[X,DRY]]];
 ctx.save();ctx.lineCap="round";
 for(let i=0;i<2;i++){
  const pts=paths[i].map(v=>to(...v));if(!pts.every(ok)||!pts.some(on))continue;
  ctx.strokeStyle=i?"#ffd17c":moving||soon?"#ffad88":"#eafffa";ctx.lineWidth=i?3:2.5;
  ctx.setLineDash(i?[7,5]:[5,4]);ctx.beginPath();pts.forEach((a,k)=>k?ctx.lineTo(a.x,a.y):ctx.moveTo(a.x,a.y));ctx.stroke();ctx.setLineDash([]);
  for(const a of pts.slice(1)){if(!on(a))continue;ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(a.x,a.y,3.8,0,Math.PI*2);ctx.fill();}
 }
 if(moving||soon)for(let i=0;i<3;i++){
  const d=4+(i*34+elapsed*95%99)%99,a=to(X-67,d),b=to(X,d+10),e=to(X+67,d);
  if(![a,b,e].every(ok)||![a,b,e].some(on))continue;
  ctx.strokeStyle="#fbf9db";ctx.lineWidth=3;ctx.globalAlpha=moving?.75:.28;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(b.x,b.y,e.x,e.y);ctx.stroke();
 }
 ctx.globalAlpha=1;const end=to(X,DRY);if(ok(end)&&on(end)){
  ctx.textAlign="center";ctx.font="700 12px sans-serif";ctx.strokeStyle="#1c2633";ctx.fillStyle="#baf2b3";ctx.lineWidth=4;
  const msg=en?"Dune shelter":"砂丘の休憩杭";ctx.strokeText(msg,end.x,end.y-17,144);ctx.fillText(msg,end.x,end.y-17,144);
 }
 ctx.restore();
}
function tick(p,t,dt,opt={}){
 const c=root.WildCoast,surge=root.WildCatastrophe?.state?.();
 tickLanding(p,t,dt,c,surge,opt);
 if(!c||!fits(p)||opt.disabled||t<120||!Number.isFinite(t)||!Number.isFinite(dt)||dt<=0||Math.abs(p.x-X)>340||p.y<c.START||surge?.kind==="tsunami"){run=null;return;}
 const d=p.y-c.shore(p.x),side=Math.abs(p.x-X),s=phase(t);
 const say=k=>opt.notice?.(msgs[k][opt.en?1:0],k);
 if(run&&(run.p!==p||t<run.last||t-run.last>.4))run=null;
 if(run){
  run.last=t;
  if(side>HALF+12||d>FAR+67){if(run.ridden)say("break");run=null;}
  else if(d<=NEAR&&c.depth(p.x,p.y)>.04){
   const awarded=run.ridden&&run.pushed>=180;
   run=null;
   if(awarded){
    if(!cleared){cleared=true;if(opt.reward?.()!==true)cleared=false;}
    say("land");
    if(p.type!=="carp"&&!landing){landing={p,start:t,last:t,warn:-Infinity};opt.notice?.(landingLabels.fork[opt.en?1:0],"fork");}
   }
   return;
  }
 }
 if(!run&&side<HALF-12&&d>FAR-48&&d<FAR+52&&c.depth(p.x,p.y)>.6&&!opt.lineBlocked?.(p,at(c,X,FAR))){
  run={p,last:t,phase:s.kind,ridden:false,pushed:0};if(s.kind==="gather")say("gather");
 }
 if(!run)return;
 if(run.phase!==s.kind){run.phase=s.kind;if(s.kind==="gather")say("gather");}
 if(s.kind!=="ride"||d<NEAR||d>FAR+54||side>=HALF)return;
 const foot=clamp((HALF-side)/22,0,1),dy=-108*Math.min(dt,.045)*s.power*foot;
 const target={x:p.x,y:p.y+dy};
 if(c.depth(target.x,target.y)<.07||c.blocked(target.x,target.y,p.r||16)||opt.lineBlocked?.(p,target))return;
 const old=p.y;opt.move?.(p,0,dy);
 const pushed=old-p.y;
 if(pushed>0){run.pushed+=pushed;if(!run.ridden){run.ridden=true;say("ride");}}
}
function draw(ctx,p,{project,width,height,elapsed,en=false}){
 const c=root.WildCoast;
 if(!c||elapsed<120||!p||Math.abs(p.x-X)>610||p.y<c.START+42||width<180||height<125)return;
 drawLanding(ctx,p,{project,width,height,elapsed,en});
 const s=phase(elapsed),moving=s.kind==="ride",gather=s.kind==="gather",color=moving?"#ddfffa":gather?"#fcda93":"#77cade";
 const q=(x,d,z=1)=>{const a=at(c,x,d);return project(a.x,a.y,z);};
 const ok=v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y),on=v=>ok(v)&&v.x>-32&&v.y>-32&&v.x<width+32&&v.y<height+32;
 ctx.save();ctx.lineWidth=2;ctx.lineCap="round";ctx.strokeStyle=color;ctx.fillStyle=color;
 for(const x of [X-HALF,X+HALF])for(const d of [FAR,NEAR+30]){
  const v=q(x,d,5),top=q(x,d,28+Math.sin(elapsed*4+x*.05)*2);
  if(!on(v)||!ok(top))continue;
  ctx.beginPath();ctx.moveTo(v.x,v.y);ctx.lineTo(top.x,top.y);ctx.stroke();
  ctx.beginPath();ctx.arc(top.x,top.y,4.8,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<5;i++){
  const d=NEAR+30+((i*111+(moving?700-elapsed*114%555:gather?elapsed*19:0))%555+555)%555;
  const a=q(X-51,d+9),b=q(X,d-22),e=q(X+51,d+9);
  if(![a,b,e].every(ok)||![a,b,e].some(on))continue;
  ctx.globalAlpha=moving?.84:gather?.58:.26;
  ctx.lineWidth=moving?4:1.5;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(b.x,b.y,e.x,e.y);ctx.stroke();
 }
 ctx.globalAlpha=1;
 const active=run?.p===p,anchor=q(X,active?clamp(p.y-c.shore(p.x)-53,NEAR,FAR):FAR,18);
 if(on(anchor)&&Math.abs(p.y-at(c,X,FAR).y)<710){
  const msg=active?(en?(moving?"Ride to shore":gather?"Wave coming":"Wait for the wave"):(moving?"波に乗って浅瀬へ":gather?"寄せ波が来る":"次の波を待つ")):(en?"Shore-break buoys":"寄せ波のブイ");
  const x=clamp(anchor.x,78,width-78),y=clamp(anchor.y-16,24,height-50);
  ctx.font="700 12px sans-serif";ctx.textAlign="center";ctx.strokeStyle="#163142";ctx.lineWidth=4;
  ctx.strokeText(msg,x,y,151);ctx.fillText(msg,x,y,151);
 }
 ctx.restore();
}
function map(ctx,Xp,Y,p,span=1600){
 const c=root.WildCoast;if(!c||!p||Math.abs(p.x-X)>span||Math.abs(p.y-c.shore(X)-FAR)>span)return;
 const x=Xp(X),a=Y(c.shore(X)+FAR),b=Y(c.shore(X)+NEAR),r=span<1000?4:6;
 if(landing?.p===p){const d=at(c,X,DRY),bank=at(c,X+BANK,DRY),q=at(c,X+BANK,66);
  ctx.save();ctx.strokeStyle="#ffd17c";ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(x,b);ctx.lineTo(Xp(q.x),Y(q.y));ctx.lineTo(Xp(bank.x),Y(bank.y));ctx.lineTo(Xp(d.x),Y(d.y));ctx.lineTo(x,b);ctx.stroke();ctx.restore();}
 ctx.save();ctx.strokeStyle=run?.p===p?"#ceffef":"#7ccfdc";ctx.lineWidth=1.6;
 ctx.beginPath();ctx.moveTo(x,a);ctx.lineTo(x,b);ctx.moveTo(x-r,b+r);ctx.lineTo(x,b);ctx.lineTo(x+r,b+r);ctx.moveTo(x+r,a);ctx.arc(x,a,r,0,Math.PI*2);ctx.stroke();ctx.restore();
}
root.WildReturnSurf=Object.freeze({tick,draw,map,phase,restore,snapshot,X,FAR,NEAR,HALF});
})(typeof window!=="undefined"?window:globalThis);
