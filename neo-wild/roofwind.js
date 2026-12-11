(()=>{
"use strict";
const W=window,COL="#9ff4f4",PAD=83;
let roofs=[],source=null,owner=null,trip=null,restUntil=0,valid=false;
const bird=p=>p?.type==="crow"||p?.type==="pigeon";
const en=()=>W.WildI18n?.locale==="en";
const words=(ja,eng)=>en()?eng:ja;
function adapt(buildings){
 if(source===buildings&&roofs.length===2)return;
 source=buildings;
 roofs=[7,8].map(seed=>buildings.find(b=>b.seed===seed&&b.roofZ>24&&!b.interior)).filter(Boolean).map(b=>({x:b.x+b.w*.5,y:b.y+b.h*.5,z:b.roofZ}));
}
function reset(){owner=null;trip=null;restUntil=0;valid=false;}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const onRoof=(p,q)=>!!q&&!p.flying&&!p.jumpTime&&!p.fallTime&&(p.groundZ||0)===q.z&&dist(p,q)<PAD;
function usable(p,t,storm,disabled){
 return !!p&&bird(p)&&p.hp>0&&t>=120&&!storm&&!disabled&&!p._ufoAbducting&&!p._ufoAbducted&&!p.ghostPossessedUntil;
}
function tick(p,t,opt={}){
 if(p!==owner){owner=p;trip=null;} // An individual cannot inherit another bird's run.
 valid=usable(p,t,opt.storm,opt.disabled)&&roofs.length===2&&!opt.captured;
 if(!valid){trip=null;return;}
 if(trip?.started){
  if(t>trip.deadline){trip=null;restUntil=t+4;return;}
  if(p.flying){trip.flown=true;return;}
  if(trip.flown){
   if(onRoof(p,trip.to)&&trip.mid){
    const gain=Math.min(24,Math.max(0,100-p.sp));
    p.sp+=gain;restUntil=t+32;trip=null;
    opt.notice?.(words("屋上渡り成功！", "Roof crossing complete!"),"done");
   }else{trip=null;restUntil=t+4;}
   return;
  }
 }
 if(t<restUntil)return;
 if(!trip){
  const i=roofs.findIndex(q=>onRoof(p,q));
  if(i!==-1){
   trip={from:roofs[i],to:roofs[1-i],started:false,flown:false,mid:false};
   opt.notice?.(words("屋上渡り：飛んで風の帯をたどる","Take off and follow the roof wind"),"ready");
  }
 }else if(p.flying&&dist(p,trip.from)<PAD+48){
  trip.started=true;trip.flown=true;trip.deadline=t+11;
 }else if(!onRoof(p,trip.from)){trip=null;}
}
function lift(p,heading){
 if(p!==owner||!p.flying||!trip?.started||p.flightLanding||!(p.flightAltitude>=45))return false;
 const {from,to}=trip,dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
 const x=p.x-from.x,y=p.y-from.y,along=x*ux+y*uy;
 if(along < -30||along>len+45||Math.abs(x*uy-y*ux)>137||
    ux*Math.cos(heading)+uy*Math.sin(heading)<.4)return false;
 if(along>=len*.34&&along<=len*.66)trip.mid=true;
 return true;
}
function padAt(p,z){return valid&&p===owner&&z>0&&roofs.some(q=>q.z===z&&dist(p,q)<PAD);}
function landingBrake(p){return p===owner&&p.flying&&!!trip?.started&&trip.mid&&dist(p,trip.to)<PAD+25;}
function markers(ctx,p,t,opt={}){
 if(!usable(p,t,opt.storm,opt.disabled)||opt.captured||roofs.length!==2||t<restUntil)return;
 const active=p===owner?trip:null,points=active?[active.from,active.to]:roofs;
 if(!points.some(q=>dist(p,q)<730))return;
 ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=2;
 for(const q of points){
  const {x,y}=opt.project(q.x,q.y,q.z+3);
  if(x<25||x>opt.width-25||y<24||y>opt.height-34)continue;
  ctx.strokeStyle="#1b3e47";ctx.beginPath();ctx.ellipse(x,y,25,12,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle=COL;ctx.beginPath();ctx.ellipse(x,y,22,9,0,0,Math.PI*2);ctx.stroke();
  ctx.font="800 12px sans-serif";ctx.fillStyle=COL;ctx.strokeStyle="#13252d";ctx.lineWidth=3;
  const label=active?.to===q?words("着地","Land"):words("屋上渡り","Roof crossing");
  ctx.strokeText(label,x,y-18);ctx.fillText(label,x,y-18);
 }
 if(active){
  for(let i=1;i<=11;i++){
   const f=i/12,{from,to}=active;
   const X=from.x+(to.x-from.x)*f,Y=from.y+(to.y-from.y)*f;
   const height=62+Math.sin(f*Math.PI)*53;
   const a=opt.project(X,Y,height),b=opt.project(X+(to.x-from.x)*.018,Y+(to.y-from.y)*.018,height);
   if(a.x<10||a.x>opt.width-10||a.y<10||a.y>opt.height-10)continue;
   ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
   ctx.strokeStyle="#153744";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-8,-5);ctx.lineTo(1,0);ctx.lineTo(-8,5);ctx.stroke();
   ctx.strokeStyle=COL;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
 }
 ctx.restore();
}
function map(ctx,X,Y,p,t,opt={}){
 if(!usable(p,t,opt.storm,opt.disabled)||opt.captured||roofs.length!==2||t<restUntil)return;
 const [a,b]=roofs;
 ctx.save();ctx.strokeStyle=COL;ctx.fillStyle=COL;ctx.lineWidth=1.6;ctx.setLineDash([3,3]);
 ctx.beginPath();ctx.moveTo(X(a.x),Y(a.y));ctx.lineTo(X(b.x),Y(b.y));ctx.stroke();ctx.setLineDash([]);
 for(const q of roofs){ctx.beginPath();ctx.arc(X(q.x),Y(q.y),3.4,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
W.WildRoofWind={adapt,reset,tick,lift,padAt,landingBrake,markers,map};
})();
