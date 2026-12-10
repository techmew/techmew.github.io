/* WR-18: southward coast expansion. One deterministic shoreline is used
 * by collision, both renderers and both maps; no old world coordinates move. */
(function(root){"use strict";
const START=6000,END=8100,WIDTH=13600,STEP=200;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let era=0;
function setYear(year){era=clamp(Math.floor((Number(year)||0)/5)*5,0,100);}
function stage(){return era;}
const sample=x=>Math.max(6350,6580+96*Math.sin(x/590)+47*Math.sin(x/211)-Math.max(0,era-40)*2.8);
const sandWidth=()=>100+Math.max(0,era-20)*3.4;
const roadX=10080,roadStart=4080,roadHalf=115;
function roadAt(x,y,r=0){return y>=roadStart&&y<=START&&Math.abs(x-roadX)<=roadHalf-Math.min(55,r);}
function eachRoad(height,visit,visible=()=>true){
 for(let y=roadStart;y<START;y+=70){
  const y2=Math.min(START,y+70),a=roadX-roadHalf,b=roadX+roadHalf;
  if(visible(roadX,(y+y2)/2,180))visit([[a,y,height(a,y)+.8],[b,y,height(b,y)+.8],[b,y2,height(b,y2)+.8],[a,y2,height(a,y2)+.8]],"#a89b79");
 }
}
function drawRoad(ctx,X,Y){ctx.save();ctx.fillStyle="#a89b79";ctx.fillRect(X(roadX-roadHalf),Y(roadStart),X(roadX+roadHalf)-X(roadX-roadHalf),Y(START)-Y(roadStart));ctx.restore();}
// Grid samples are static during an era. Keep exactly the old interpolation.
let sampledEra=-1,shoreSamples=null;
function shore(x){
 if(sampledEra!==era){
  shoreSamples=Array.from({length:WIDTH/STEP+2},(_,i)=>sample(i*STEP));sampledEra=era;
 }
 const u=clamp(x,0,WIDTH),i=Math.floor(u/STEP),t=(u-i*STEP)/STEP;
 return shoreSamples[i]*(1-t)+shoreSamples[i+1]*t;
}
const piers=Object.freeze([
 {x:5950,y:6250,w:820,h:740},{x:6900,y:6380,w:230,h:690},
 {x:10160,y:6250,w:670,h:730},{x:10970,y:6400,w:205,h:610}
].map(Object.freeze));
const props=Object.freeze([
 {kind:"warehouse",x:6030,y:6280,w:220,h:120,hz:58,col:"#9a8876"},
 {kind:"warehouse",x:6460,y:6280,w:210,h:120,hz:52,col:"#77888b"},
 {kind:"container",x:6035,y:6455,w:120,h:43,hz:37,col:"#a9513f"},
 {kind:"container",x:6035,y:6510,w:120,h:43,hz:38,col:"#3d7d83"},
 {kind:"container",x:6180,y:6510,w:120,h:43,hz:69,col:"#b69b4d"},
 {kind:"crane",x:6570,y:6750,w:48,h:45,hz:155,col:"#c1a45a"},
 {kind:"lighthouse",x:6970,y:6920,w:62,h:62,hz:138,col:"#e1ded0"},
 {kind:"warehouse",x:10200,y:6280,w:210,h:125,hz:55,col:"#9a8876"},
 {kind:"container",x:10520,y:6460,w:135,h:45,hz:42,col:"#a9513f"},
 {kind:"container",x:10520,y:6518,w:135,h:45,hz:76,col:"#407d86"},
 {kind:"crane",x:10680,y:6750,w:48,h:45,hz:160,col:"#c1a45a"},
 {kind:"lighthouse",x:11030,y:6880,w:62,h:62,hz:130,col:"#ddd9c8"},
 {kind:"boat",x:6810,y:7135,w:240,h:92,hz:25,col:"#5c747d"},
 {kind:"boat",x:10740,y:7140,w:300,h:112,hz:30,col:"#5c747d"}
].map(Object.freeze));
const within=(p,x,y)=>x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h;
function depth(x,y){if(y<START||y>END||x<0||x>WIDTH||piers.some(p=>within(p,x,y)))return 0;const d=y-shore(x);return d>0?clamp(d/235,.001,1):0;}
const WADE_LIMIT=.40,NEARSHORE_BAND=515,STROKE_DEPTH=.34;
function canPaddle(x,y,total=depth(x,y)){
 const wet=depth(x,y);
 return wet>0&&total<=wet+1e-5;
}
function paddleSpeed(type){return type==="dog"||type==="wildDog"||type==="wolf"?.59:type==="cat"||type==="manul"?.47:type==="penguin"||type==="crocodile"?.78:.52;}
function stroke(actor,time,visit){
 const r=actor.r||16,t=actor.type, cat=t==="cat"||t==="manul"||t==="tiger"||t==="lion"||t==="cheetah";
 const bird=t==="crow"||t==="pigeon"||t==="shoebill"||t==="penguin";
 const effort=clamp(Math.hypot(actor.vx||0,actor.vy||0)/75,0,1);
 const amplitude=.23+effort*.77;
 for(const front of (bird?[1]:[-1,1]))for(const side of [-1,1]){
  const angle=time*(cat?10.5:8.3)+(side===1?Math.PI:0)+(front===1?0:2.25);
  const reach=(cat?.37:.51)*amplitude;
  visit(r*(front*.52+Math.cos(angle)*reach),r*side*(.58+Math.sin(angle)*.14*amplitude),
    r*(.17+Math.max(0,Math.sin(angle))*.33*amplitude),r*(cat?.21:.27),r*.16);
 }
}
function drawWake(ctx,{P,elapsed,project}){
 if(!P?.coastPaddling)return;
 const dir=P.dir||0,c=Math.cos(dir),s=Math.sin(dir),r=P.r||16;
 const speed=Math.hypot(P.vx||0,P.vy||0),effort=clamp(speed/105,0,1);
 const at=(dx,dy,z=3)=>project(P.x+dx*c-dy*s,P.y+dx*s+dy*c,z);
 ctx.save();ctx.lineWidth=1.65;
 for(let k=0;k<4;k++){
  const t=(elapsed*(.85+.65*effort)+k*.25)%1;
  const x=-r*(.32+t*1.7),w=r*(.69+t*(.40+effort*.60));
  for(const side of [-1,1]){
   const a=at(x-r*t*.6,w*side),b=at(x,w*.53*side),d=at(x+r*.36,w*.23*side);
   ctx.strokeStyle="rgba(216,250,251,"+((1-t)*(.27+.43*effort))+")";
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(b.x,b.y,d.x,d.y);ctx.stroke();
  }
 }
 stroke(P,elapsed,(x,y,z)=>{
  const a=at(x,y,Math.max(5,z+3));
  ctx.fillStyle="rgba(226,251,251,"+(.42+effort*.44)+")";
  ctx.fillRect(a.x,a.y,2.6,2.6);
  if(effort>.48){const b=at(x-r*.28,y*1.18,Math.min(16,z+8));ctx.fillRect(b.x,b.y,2,2);}
 });
 ctx.restore();
}
function canWade(x,y,total=depth(x,y)){const wet=depth(x,y);return wet>0&&total<=WADE_LIMIT&&total<=wet+1e-5;}
function blocked(x,y,r=0){if(y<START-90)return false;return props.some(p=>x>p.x-r*.8&&x<p.x+p.w+r*.8&&y>p.y-r*.8&&y<p.y+p.h+r*.8);}
function area(x,y){if(y<START)return null;if(piers.some(p=>within(p,x,y)))return "port";const d=depth(x,y);return d>.65?"ocean":d>0?"shallows":"beach";}
// Mesh geometry is also fixed within an era. Culling remains live, so camera pan
// and zoom neither submit off-screen terrain nor leave holes in the beach.
let surfaceEra=-1,surfaceStrips=null;
function eachSurface(visit,visible=()=>true){
 if(surfaceEra!==era){
  surfaceStrips=[];
  const add=(pts,col,z,cx,cy,r)=>surfaceStrips.push({pts:Object.freeze(pts.map(Object.freeze)),col,z,cx,cy,r});
  const width=sandWidth();
  for(let x=0;x<WIDTH;x+=STEP){
   const x2=Math.min(WIDTH,x+STEP),a=shore(x),b=shore(x2);
   const sa=Math.max(START,a-width),sb=Math.max(START,b-width);
   const bounds=[[START,START,sa,sb,era>=40?"#b9a17a":era>=20?"#ada17e":"#a69c79"],[sa,sb,a,b,era>=60?"#e1c99a":"#d9c59a"],[a,b,a+34,b+34,"#7cb7b4"],[a+34,b+34,a+235,b+235,"#397f94"],[a+235,b+235,a+NEARSHORE_BAND,b+NEARSHORE_BAND,"#306980"],[a+NEARSHORE_BAND,b+NEARSHORE_BAND,END,END,"#24516b"]];
   for(const [y0,y1,y2,y3,col] of bounds)
    add([[x,y0],[x2,y1],[x2,y3],[x,y2]],col,1.2,(x+x2)/2,(y0+y1+y2+y3)/4,Math.max(STEP,(y2-y0)/2+120));
  }
  for(const p of piers)add([[p.x,p.y],[p.x+p.w,p.y],[p.x+p.w,p.y+p.h],[p.x,p.y+p.h]],"#96958a",3,p.x+p.w/2,p.y+p.h/2,Math.max(p.w,p.h)/2+120);
  surfaceEra=era;
 }
 for(const q of surfaceStrips)if(visible(q.cx,q.cy,q.r))visit(q.pts,q.col,q.z);
}
function drawMap(ctx,X,Y,visible=()=>true){
 ctx.save();eachSurface((p,c)=>{ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(X(x),Y(y)):ctx.moveTo(X(x),Y(y)));ctx.closePath();ctx.fill();},visible);
 for(const p of props){if(!visible(p.x+p.w/2,p.y+p.h/2,Math.max(p.w,p.h)))continue;ctx.fillStyle=p.kind==="boat"?"#ced8d4":"#555f5c";ctx.fillRect(X(p.x),Y(p.y),X(p.x+p.w)-X(p.x),Y(p.y+p.h)-Y(p.y));}
 ctx.restore();
}
function draw2D(ctx,visible){
 drawMap(ctx,x=>x,y=>y,visible);
 for(const p of props){
  if(!visible(p.x+p.w/2,p.y+p.h/2,240))continue;
  ctx.save();ctx.fillStyle=p.col;ctx.fillRect(p.x,p.y,p.w,p.h);ctx.strokeStyle="#3d4445";ctx.lineWidth=3;ctx.strokeRect(p.x,p.y,p.w,p.h);
  if(p.kind==="container"){ctx.strokeStyle="#ffffff45";ctx.lineWidth=2;for(let x=p.x+9;x<p.x+p.w-5;x+=12){ctx.beginPath();ctx.moveTo(x,p.y+3);ctx.lineTo(x,p.y+p.h-3);ctx.stroke();}}
  if(p.kind==="warehouse"){ctx.fillStyle="#c1b6a2";ctx.fillRect(p.x+6,p.y+8,p.w-12,14);ctx.fillStyle="#35464b";ctx.fillRect(p.x+p.w*.3,p.y+p.h-22,p.w*.4,19);}
  if(p.kind==="crane"){ctx.fillStyle="#dbbd68";ctx.fillRect(p.x+p.w/2-6,p.y-5,12,p.h+130);ctx.fillStyle="#494e50";ctx.fillRect(p.x+p.w/2-3,p.y+p.h+110,6,16);}
  if(p.kind==="lighthouse"){ctx.fillStyle="#aa4d3e";ctx.fillRect(p.x+4,p.y+p.h*.38,p.w-8,p.h*.24);ctx.fillStyle="#f8e9a9";ctx.fillRect(p.x+17,p.y+17,p.w-34,p.h-34);}
  if(p.kind==="boat"){ctx.fillStyle="#d5d8d1";ctx.fillRect(p.x+p.w*.25,p.y+12,p.w*.35,p.h-24);}
  ctx.restore();
 }
}
// Rough-sea draw-back: a short, visible burst only in exposed shallows.
function backwashPhase(elapsed,weather){
 if(!Number.isFinite(elapsed)||(weather!=="THUNDER"&&weather!=="WIND"))return null;
 const t=((elapsed%13)+13)%13;
 if(t<8.30||t>=11.25)return null;
 if(t<9.50)return {warning:true,level:(t-8.30)/1.20,remaining:11.25-t};
 return {warning:false,level:Math.sin(Math.PI*(t-9.50)/1.75)*(weather==="THUNDER"?1:.72),remaining:11.25-t};
}
function openSurf(x,y,r=0){
 const d=depth(x,y);
 return d>=.065&&d<=.42&&x>r+15&&x<WIDTH-r-15&&!blocked(x,y,r+6)&&
  !piers.some(p=>x>p.x-r-16&&x<p.x+p.w+r+16&&y>p.y-r-16&&y<p.y+p.h+r+16);
}
function backwashStep(P,elapsed,weather,dt){
 if(!P||!(P.hp>0)||P.flying||P.type==="carp"||P._ufoAbducting||P._ufoAbducted||
    P.spirit?.anchor||root.WildTornado?.captured(P)||
    (P.groundZ||0)>4||(P.jumpHeight||0)>=18||!Number.isFinite(dt)||dt<=0)return null;
 const phase=backwashPhase(elapsed,weather);
 if(!phase||phase.warning)return null;
 const {x,y}=P,r=clamp(Number(P.r)||16,8,54);
 if(!openSurf(x,y,r))return null;
 const slope=(shore(x+45)-shore(x-45))/90,len=Math.hypot(slope,1);
 const weight=clamp(20/r,.30,1.20);
 const shift=phase.level*49*weight*Math.min(dt,.035)/len;
 const dx=-slope*shift,dy=shift;
 return openSurf(x+dx,y+dy,r)?{dx,dy}:null;
}
function drawBackwash(ctx,{P,elapsed,project,vw,vh}){
 const weather=root.WildSevereWeather?.frameWeather?.(P)?.weather;
 const phase=backwashPhase(elapsed,weather);
 if(!phase||P.y<shore(P.x)-180||P.y>shore(P.x)+420)return;
 const start=Math.floor((P.x-625)/70)*70;
 ctx.save();ctx.lineCap="round";
 ctx.strokeStyle=phase.warning?"#ffd59a":"#d9fdfb";
 ctx.lineWidth=phase.warning?2:2.7;ctx.setLineDash(phase.warning?[6,5]:[]);
 ctx.globalAlpha=phase.warning?.42+.45*phase.level:.4+.42*phase.level;
 for(let i=0;i<19;i++){
  const x=start+i*70,y=shore(x)+25+(phase.warning?0:phase.level*23)+(i%2)*18;
  if(!openSurf(x-11,y,8)||!openSurf(x+11,y,8)||!openSurf(x,y+17,8))continue;
  const a=project(x-12,y,5),b=project(x,y+15,5),c=project(x+12,y,5);
  if(Math.max(a.x,b.x,c.x)<-20||Math.min(a.x,b.x,c.x)>vw+20||
     Math.max(a.y,b.y,c.y)<-20||Math.min(a.y,b.y,c.y)>vh+20)continue;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.stroke();
 }
 ctx.restore();
}
function drawWaves(ctx,{P,elapsed,project,vw,vh}){
 if(!P||P.y<START-900)return;
 const start=Math.max(0,Math.floor((P.x-1100)/STEP)*STEP),end=Math.min(WIDTH,P.x+1100);
 ctx.save();ctx.lineCap="round";
 for(let x=start;x<end;x+=STEP)for(let j=0;j<3;j++){
  const d=8+((elapsed*23+j*52+x*.04)%156),y=shore(x)+d;
  if(depth(x+45,y)<.001||depth(x+150,shore(x+150)+d)<.001)continue;
  const a=project(x+20,shore(x+20)+d,4),b=project(x+175,shore(x+175)+d+5,4);
  if(Math.max(a.x,b.x)<-40||Math.min(a.x,b.x)>vw+40||Math.max(a.y,b.y)<-40||Math.min(a.y,b.y)>vh+40)continue;
  ctx.strokeStyle=j===0?"rgba(234,245,230,.66)":"rgba(178,224,224,.32)";ctx.lineWidth=j===0?2.2:1.1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
 }ctx.restore();
 drawBackwash(ctx,{P,elapsed,project,vw,vh});
}
root.WildCoast=Object.freeze({START,END,WIDTH,shore,piers,props,depth,canWade,canPaddle,paddleSpeed,stroke,drawWake,WADE_LIMIT,NEARSHORE_BAND,STROKE_DEPTH,blocked,area,eachSurface,drawMap,draw2D,drawWaves,backwashPhase,backwashStep,backwashExposed:openSurf,setYear,stage,roadAt,eachRoad,drawRoad});
})(typeof window!=="undefined"?window:globalThis);
