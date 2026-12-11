/* Read the shore break and ride the same incoming wave from the outer buoys to the shallows. */
(function(root){"use strict";
const X=8820,FAR=675,NEAR=100,HALF=95,PERIOD=10.6;
let run=null,cleared=false;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const snapshot=()=>({cleared});
function restore(s){cleared=s?.cleared===true;run=null;}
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
function tick(p,t,dt,opt={}){
 const c=root.WildCoast,surge=root.WildCatastrophe?.state?.();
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
 ctx.save();ctx.strokeStyle=run?.p===p?"#ceffef":"#7ccfdc";ctx.lineWidth=1.6;
 ctx.beginPath();ctx.moveTo(x,a);ctx.lineTo(x,b);ctx.moveTo(x-r,b+r);ctx.lineTo(x,b);ctx.lineTo(x+r,b+r);ctx.moveTo(x+r,a);ctx.arc(x,a,r,0,Math.PI*2);ctx.stroke();ctx.restore();
}
root.WildReturnSurf=Object.freeze({tick,draw,map,phase,restore,snapshot,X,FAR,NEAR,HALF});
})(typeof window!=="undefined"?window:globalThis);
