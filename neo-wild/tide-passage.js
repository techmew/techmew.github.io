/* WR-24: optional offshore tide passage. No changes to movement inputs or coast geography. */
(function(root){"use strict";
const route=Object.freeze([[4600,180],[4450,530],[4760,850],[4790,152]].map(Object.freeze));
const CENTER=4600, HALF=107, EARLY=395, LATE=970;
let active=null,earned=false,inside=false;
function restore(value){active=null;inside=false;earned=value===true;}
const snapshot=()=>earned;
const spot=(coast,i)=>({x:route[i][0],y:coast.shore(route[i][0])+route[i][1]});
function phase(t){
 const k=((t%9)+9)%9;
 if(k<3.6)return {kind:"slack",left:3.6-k,flow:0};
 if(k<5)return {kind:"warning",left:5-k,flow:0};
 return {kind:"ebb",left:9-k,flow:Math.min(1,(k-5)*3,(9-k)*3)};
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const grounded=P=>P?.hp>0&&!P.flying&&!P._ufoAbducting&&!P._ufoAbducted&&
 !(P.groundZ>8)&&!(P.jumpHeight>=18)&&!root.WildTornado?.captured(P);
function field(P,c){
 const d=P.y-c.shore(P.x),s=Math.abs(P.x-CENTER);
 if(d<=EARLY||d>=LATE||s>=HALF)return 0;
 return Math.min(1,(HALF-s)/36,(d-EARLY)/85,(LATE-d)/80);
}
function message(opt,kind){
 const texts=opt.en?{
  start:"Riptide passage: first reach the sheltered eddy.",shelter:"Eddy reached. Wait for slack water, then cross the foam.",
  far:"Far beacon reached! Head back via the outer lane.",warning:"Foam rises: keep out of the central channel.",
  pulled:"The tide is pulling out. Swim sideways into calm water.",finish:"Riptide passage surveyed!",again:"Riptide passage complete.",
  abort:"Passage left. Return to the first beacon to try again."
 }:{start:"潮走りの水路：左の穏やかな水域へ",shelter:"脇の水域に到着。泡が消えたら横切ろう",far:"沖の灯りに到着！ 外側を通って浅瀬へ戻ろう",
  warning:"中央に泡が集まった。引き潮が来る！",pulled:"沖へ流されている！ 横へ泳いで脇の水域へ",finish:"潮走りの水路を踏破！",again:"潮走りの水路を通過",abort:"水路から離れた。入口の灯りから再挑戦できる"};
 opt.onNotice?.(texts[kind],kind);
}
function tick(P,t,dt,opt={}){
 const c=root.WildCoast;
 if(!c||!Number.isFinite(t)||!P)return;
 if(active&&(P!==active.P||P.hp<=0||opt.disabled||t<active.start)){active=null;inside=false;}
 if(opt.disabled||!grounded(P))return;
 if(Math.abs(P.x-CENTER)>510||P.y<c.START){
  if(active){active=null;message(opt,"abort");}inside=false;return;
 }
 const wet=c.depth(P.x,P.y)>=.16&&!c.blocked(P.x,P.y,P.r||16);
 if(!wet){
  if(active&&c.area(P.x,P.y)==="beach"){active=null;inside=false;message(opt,"abort");}
  return;
 }
 const current=phase(t),exposure=field(P,c);
 if(active&&current.kind==="warning"&&active.phase!=="warning")message(opt,"warning");
 if(active)active.phase=current.kind;
 if(exposure&&current.flow>0&&Number.isFinite(dt)&&dt>0){
  const push=96*current.flow*exposure*Math.min(.05,dt);
  const target={x:P.x,y:P.y+push};
  if(c.depth(target.x,target.y)>=.16&&!c.blocked(target.x,target.y,P.r||16)&&!opt.lineBlocked?.(P,target)){
   opt.move?.(P,0,push);
   if(active&&t-active.lastPush>5){active.lastPush=t;message(opt,"pulled");}
  }
 }
 const i=active?.i??0,q=spot(c,i);
 if(distance(P,q)>54){if(!active)inside=false;return;}
 if(opt.lineBlocked?.(P,q))return;
 if(!active){if(inside)return;inside=true;active={P,i:1,start:t,phase:current.kind,lastPush:-100};message(opt,"start");return;}
 if(i===1){active.i=2;message(opt,"shelter");return;}
 if(i===2){active.i=3;message(opt,"far");return;}
 active=null;inside=true;
 const reward=!earned;earned=true;message(opt,reward?"finish":"again");if(reward)opt.onReward?.();
}
function render(ctx,P,{project,width,height,elapsed,en=false}){
 const c=root.WildCoast;
 if(!c||!grounded(P)||P.y<c.START-120||Math.abs(P.x-CENTER)>620||width<165||height<125)return;
 const run=active?.P===P?active:null,i=run?.i??0,q=spot(c,i),p=project(q.x,q.y,13);
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
 const water=phase(elapsed),safe=water.kind==="slack",ink=safe?"#9ff0d5":water.kind==="warning"?"#ffd085":"#ffac94";
 const now=en?(safe?"Slack water":water.kind==="warning"?"Foam rising":"Outflow"):(safe?"凪":water.kind==="warning"?"引き潮の予兆":"引き潮");
 const labels=en?["Riptide passage","Calm eddy","Far beacon","Return to shoal"]:["潮走りの水路","流れを避ける脇道","沖の灯り","浅瀬へ戻る"];
 const title=run?labels[i]+" · "+now+" "+Math.ceil(water.left)+(en?"s":"秒"):labels[0]+(earned?(en?" · Surveyed":" · 踏破済み"):"");
 const x=Math.max(82,Math.min(width-82,p.x)),y=Math.max(33,Math.min(height-68,p.y)),on=x===p.x&&y===p.y;
 ctx.save();ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.fillStyle=ink;
 if(run||P.y>=c.shore(P.x)-110){
  if(!safe&&Math.abs(P.x-CENTER)<360){
   // Three small, sea-bound foam tracks. The screen overlay is shared by both render paths.
   ctx.globalAlpha=water.kind==="warning"?.45:.75;
   for(let j=-1;j<=1;j++)for(let k=0;k<4;k++){
    const fx=CENTER+65*j+Math.sin(k*2+j+elapsed)*9;
    const fy=c.shore(fx)+EARLY+((k*134+(water.kind==="warning"?10:elapsed*115))%(LATE-EARLY-44));
    const a=project(fx,fy,7),b=project(fx,fy+39,7);
    if(![a?.x,a?.y,b?.x,b?.y].every(Number.isFinite)||a.x<0||a.x>width||a.y<0||a.y>height)continue;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
   }
   ctx.globalAlpha=1;
  }
  ctx.beginPath();
  if(on){ctx.ellipse(x,y+4,16+Math.sin(elapsed*3)*2,5,0,0,Math.PI*2);ctx.stroke();ctx.moveTo(x-4,y+1);ctx.lineTo(x,y-9);ctx.lineTo(x+4,y+1);ctx.fill();}
  else if(run){const a=Math.atan2(p.y-y,p.x-x);ctx.save();ctx.translate(x,y+4);ctx.rotate(a);ctx.moveTo(9,0);ctx.lineTo(-4,-4);ctx.lineTo(-4,4);ctx.closePath();ctx.fill();ctx.restore();}
  if(on||run){ctx.textAlign="center";ctx.font="700 12px sans-serif";ctx.strokeStyle="#142d3b";ctx.lineWidth=4;ctx.strokeText(title,x,y-18,164);ctx.fillText(title,x,y-18,164);}
 }
 ctx.restore();
}
function drawMap(ctx,X,Y,P,span=3600){
 const c=root.WildCoast;if(!c||!P)return;
 const i=active?.P===P?active.i:0,q=spot(c,i);
 if(Math.abs(P.x-q.x)>span||Math.abs(P.y-q.y)>span)return;
 const x=X(q.x),y=Y(q.y);
 ctx.save();ctx.lineWidth=1.5;ctx.fillStyle=earned?"#244e49":"#193341";ctx.strokeStyle=earned?"#9ed8ba":"#a8f4ec";
 ctx.beginPath();ctx.arc(x,y,span<1500?5:7,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(x-4,y);ctx.quadraticCurveTo(x-2,y-4,x,y);ctx.quadraticCurveTo(x+2,y+4,x+4,y);ctx.stroke();ctx.restore();
}
root.WildTidePassage=Object.freeze({route,phase,field,restore,snapshot,tick,render,drawMap});
})(typeof window!=="undefined"?window:globalThis);
