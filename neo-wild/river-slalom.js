(() => {
 "use strict";
 // Course is entirely inside the continuous Asagiri channel between two bridges.
 const gates=[[0,1312],[-63,1423],[62,1530],[-62,1637],[0,1748]];
 const range=36,limit=9,cooldown=42;
 const attempts=new WeakMap();
 const eligible=p=>p?.hp>0&&(p.type==="otter"||p.type==="carp");
 const at=(gate,axis)=>({x:axis(gate[1])+gate[0],y:gate[1]});
 const active=(p,t,o)=>eligible(p)&&t>=120&&!o.closed&&p.y>1250&&p.y<1810&&
  Math.abs(p.x-o.axis(p.y))<112&&!p.flying&&!p.jumpTime&&!p.pounceTime&&!p.fallTime&&
  !(p.groundZ>4)&&!p._ufoAbducting&&!p._ufoAbducted&&o.depth(p.x,p.y)>.09;
 const near=(p,gate)=>Math.hypot(p.x-gate.x,p.y-gate.y)<=range;
 const phase=t=>Math.floor(t/2.6)%2===0?1:-1;
 function tick(p,t,o){
  const r=attempts.get(p);
  if(!active(p,t,o)){
   if(r?.end){r.end=0;r.wait=t+3;}
   return;
  }
  if(r?.wait>t)return;
  if(!r?.end){
   const i=near(p,at(gates[0],o.axis))?0:near(p,at(gates[4],o.axis))?4:-1;
   if(i<0)return;
   const dir=i===0?1:-1;
   attempts.set(p,{dir,next:i+dir,end:t+limit,wait:0});
   o.signal("start",0,limit);
   return;
  }
  if(t>=r.end){r.end=0;r.wait=t+5;o.signal("expired",0,0);return;}
  if(!near(p,at(gates[r.next],o.axis)))return;
  const last=r.dir>0?4:0;
  if(r.next===last){
   r.end=0;r.wait=t+cooldown;
   p.sp=Math.min(p.maxSp||100,p.sp+26);
   // Feed normally through the survival meter: no inventory or save format keys.
   p.hunger=Math.min(100,p.hunger+12);
   o.signal("finish",4,0);return;
  }
  const count=r.dir>0?r.next:4-r.next;
  r.next+=r.dir;
  o.signal("gate",count,r.end-t);
 }
 function flow(p,t,o){
  if(!attempts.get(p)?.end||t>=attempts.get(p).end||!active(p,t,o))return 0;
  const centerFalloff=Math.max(0,1-Math.abs(p.x-o.axis(p.y))/115);
  return (p.type==="carp"?46:62)*phase(t)*centerFalloff;
 }
 function draw(ctx,p,t,o){
  if(!eligible(p)||t<120||o.closed||Math.abs(p.x-o.axis(p.y))>620||p.y<850||p.y>2200)return;
  const r=attempts.get(p),running=r?.end>t,waiting=r?.wait>t;
  ctx.save();
  for(let i=0;i<gates.length;i++){
   if(!running&&i!==0&&i!==4)continue;
   const g=at(gates[i],o.axis),s=o.project(g.x,g.y,3);
   if(!s||s.x< -36||s.y< -36||s.x>o.width+36||s.y>o.height+36)continue;
   const next=running&&i===r.next,complete=running&&(r.dir>0?i<r.next:i>r.next);
   const color=waiting||complete?"#81a7ad":next?"#ffe78c":"#63e9e2";
   ctx.lineWidth=next?3:2;ctx.strokeStyle=color;ctx.fillStyle=color;
   ctx.beginPath();ctx.ellipse(s.x,s.y,18,9,0,0,Math.PI*2);ctx.stroke();
   if(next){
    // A living shoal, not a floating UI-only token; the school leads the swim.
    const shimmer=(Math.sin(t*12)+1)*.5;
    for(let f=0;f<3;f++){
     const xx=s.x+(f-1)*9+Math.sin(t*7+f*2)*3,yy=s.y+(f%2)*5-2;
     ctx.fillStyle=f===1?"#fff2b0":`rgba(138,246,230,${.58+shimmer*.39})`;
     ctx.beginPath();ctx.moveTo(xx,yy-3*r.dir);ctx.lineTo(xx-3,yy+2*r.dir);
     ctx.lineTo(xx,yy+r.dir);ctx.lineTo(xx+3,yy+2*r.dir);ctx.closePath();ctx.fill();
    }
   }
   if(next||!running&&!waiting){
    const msg=next?`${r.dir>0?i:4-i}/4  ${Math.ceil(r.end-t)}s`:o.en?"River run":"川の流れ渡り";
    ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.strokeStyle="#12343d";ctx.lineWidth=3;
    ctx.strokeText(msg,s.x,s.y-15);ctx.fillText(msg,s.x,s.y-15);
   }
  }
  if(running){
   ctx.strokeStyle="#8ee2ed";ctx.lineWidth=2;
   for(const y of [1355,1470,1585,1700]){
    const x=o.axis(y),sign=phase(t),a=o.project(x,y-16*sign,2),b=o.project(x,y+16*sign,2);
    const c=o.project(x-10,y+3*sign,2),d=o.project(x+10,y+3*sign,2);
    if(!a||!b||!c||!d)continue;
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.moveTo(c.x,c.y);ctx.lineTo(b.x,b.y);ctx.lineTo(d.x,d.y);ctx.stroke();
   }
  }
  ctx.restore();
 }
 function map(ctx,X,Y,p,t,o){
  if(!eligible(p)||t<120||o.closed)return;
  const r=attempts.get(p);
  for(const i of r?.end>t?[r.next]:[0,4]){
   const g=at(gates[i],o.axis);
   ctx.fillStyle=r?.end>t?"#ffe78c":"#63e9e2";
   ctx.fillRect(X(g.x)-2,Y(g.y)-2,5,5);
  }
 }
 window.WildRiverSlalom={tick,flow,draw,map};
})();
