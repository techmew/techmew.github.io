(()=>{"use strict";
 const west={x:12654,y:3658},edge={x:12736,y:3658},east={x:12818,y:3658}, low={x:12736,y:3737};
 const near=p=>p&&p.x>=12570&&p.x<=12920&&p.y>=3470&&p.y<=3895;
 const allowed=(p,t,o)=>near(p)&&p.hp>0&&t>=120&&!o.closed&&!["carp","crow","pigeon"].includes(p.type);
 const states=new WeakMap(),d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 const safe=(p,o)=>o.walkable(west)&&o.walkable(east)&&o.walkable(edge)&&o.walkable(low);
 // Use the same movement and collision path as normal control. If a new
 // obstacle or flood cuts the slope off, the existing stamina-only fallback remains.
 function slideLane(p,o){
  if(!o.move)return false;
  const n=Math.ceil(d(p,low)/7);
  for(let j=1;j<=n;j++)if(!o.walkable({x:p.x+(low.x-p.x)*j/n,y:p.y+(low.y-p.y)*j/n}))return false;
  return n>3;
 }
 function tick(p,t,dt,o){
  if(!allowed(p,t,o)){if(states.get(p)?.phase!=="cool")states.delete(p);return;}
  let s=states.get(p);
  if(s?.phase==="cool"){if(t<s.until)return;states.delete(p);s=null;}
  if(!s){
   if(p.flying||p.jumpTime||p.fallTime||Math.min(d(p,west),d(p,east))>38||!safe(p,o))return;
   const out=d(p,west)<d(p,east)?east:west;
   s={phase:"cross",out,until:t+21,stress:0,broke:false,jumped:false,onSide:false,carefulDistance:0,lastX:p.x};
   states.set(p,s);o.signal("start",d(p,west)<d(p,east)?west:east);return;
  }
  if(t>s.until){states.delete(p);return;}
  if(s.slideUntil>t&&!p.flying&&!p.jumpTime&&!p.fallTime){
   const dx=low.x-p.x,dy=low.y-p.y,left=Math.hypot(dx,dy);
   if(left>5&&o.walkable({x:p.x+dx/left*5,y:p.y+dy/left*5})){
    const stride=Math.min(left,dt*(130+70*Math.min(1,(s.slideUntil-t)*2)));
    o.move(p,dx/left*stride,dy/left*stride);s.lastX=p.x;return;
   }
   s.slideUntil=0;
  }
  const advance=(p.x-s.lastX)*Math.sign(s.out.x-edge.x);s.lastX=p.x;
  const lane=Math.abs(p.x-edge.x)<34&&Math.abs(p.y-edge.y)<48;
  const offGround=(p.jumpTime>0&&(p.jumpHeight||0)>(p.groundZ||0)+14)||p.flying;
  if(lane){
   if(offGround&&!p.flying&&Math.abs(p.x-edge.x)<12)s.jumped=true;
   if(!offGround&&!s.broke){
    const weight=p.type==="deer"||p.type==="boar"?1.29:p.type==="cat"||p.type==="fox"?.82:1;
    const speed=o.speed>90?1.6:1;
    // Slow, continuous movement spreads the load; stopping still strains
    // the shelf. Count only supported progress toward the chosen exit.
    const careful=o.speed>=8&&o.speed<=Math.max(54,(p.speed||120)*.50);
    if(careful){
     s.carefulDistance=Math.max(0,s.carefulDistance+advance);
     s.stress=Math.max(0,s.stress-dt*.37);
    }else{
     if(advance<0)s.carefulDistance=Math.max(0,s.carefulDistance+advance);
     s.stress+=dt*weight*speed;
    }
    if(s.stress>.16&&!s.warned){s.warned=true;o.signal("crack",edge);}
    if(s.stress>.31){
     s.broke=t;p.sp=Math.max(1,p.sp-12);
     if(slideLane(p,o)){s.slideUntil=t+.58;o.signal("slide",edge);}
     else o.signal("collapse",edge);
    }
   }
  }else if(Math.abs(p.x-edge.x)<24&&p.y>edge.y+58&&p.y<low.y+55)s.onSide=true;
  const walked=s.carefulDistance>=38;
  if(d(p,s.out)>33||(!s.jumped&&!s.onSide&&!s.broke&&!walked)||(s.retry||0)>t||p.flying||p.jumpTime||p.fallTime)return;
  const a=p.hunger,b=p.sp;
  p.hunger=Math.min(100,a+(s.broke?7:s.jumped?14:s.onSide?19:16));p.sp=Math.min(p.maxSp||100,b+(s.broke?9:s.jumped?25:s.onSide?16:20));
  if(!o.save()){p.hunger=a;p.sp=b;s.retry=t+1;s.until=Math.max(s.until,t+4);o.signal("saveError",s.out);return;}
  s.phase="cool";s.until=t+150;o.signal("finish",s.out,[p.hunger-a,p.sp-b]);
 }
 function visual(p,t,o){
  if(!allowed(p,t,o))return [];
  const s=states.get(p);
  if(s?.phase==="cool")return [];
  if(!s){if(!safe(p,o))return [];return [[west,"start"],[east,"start"],[edge,"edge"],[low,"side"]];}
  return [[s.out,"arrival"],[edge,"edge"],[low,"side"]];
 }
 const copy={start:["白い雪庇：そっと歩く・跳ぶ・迂回","Snow shelf: creep, leap or detour"],arrival:["向こう側","Far side"],edge:["もろい雪：止まらずそっと進む","Brittle snow: move slowly, don’t stop"],side:["岩の脇の回り道","Rockside detour"]};
 function draw(c,p,t,o){
  const s=states.get(p);
  for(const [a,id] of visual(p,t,o)){
   const q=o.project(a.x,a.y,4);if(!q||q.x<-58||q.x>o.width+58||q.y<-45||q.y>o.height+65)continue;
   c.save();c.translate(q.x,q.y);
   const color=id==="edge"?(s?.broke?"#7896ac":"#b8eaff"):id==="side"?"#d7f0ac":"#eaf0fd";
   c.fillStyle=id==="edge"?"#6f9ab56b":"#25383a";c.strokeStyle=color;c.lineWidth=2;
   c.beginPath();c.ellipse(0,0,id==="edge"?25:14,id==="edge"?13:5,0,0,Math.PI*2);c.fill();c.stroke();
   if(id==="edge"){
    c.beginPath();c.moveTo(-16,2);c.lineTo(-9,-5);c.lineTo(-2,4);c.lineTo(6,-5);c.lineTo(15,2);c.stroke();
    const age=s?.broke?t-s.broke:0;if(s?.broke&&age<.85)for(let i=0;i<12;i++){
     const ang=i*2.399;c.fillStyle=i%2?"#c4e6fd":"#9ebad7";c.fillRect(Math.cos(ang)*age*31,-(Math.sin(ang)*age*20+11)*(1-age),3+i%3,3);
    }
   }else{c.beginPath();c.moveTo(-6,-3);c.lineTo(0,-10);c.lineTo(6,-3);c.stroke();}
   if(id==="side"&&s?.slideUntil>t){
    c.fillStyle="#d7edf0";
    for(let i=0;i<7;i++){const tail=((i*9+(t-s.broke)*130)%58);c.fillRect((i%3-1)*5,-tail*.35,2+i%2,2);}
   }
   if(d(p,a)<132){c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#24343d";c.fillStyle=color;c.lineWidth=4;
    const text=copy[id][o.en?1:0];c.strokeText(text,0,-24);c.fillText(text,0,-24);}
   c.restore();
  }
 }
 function map(c,X,Y,p,t,o){
  for(const [a,id] of visual(p,t,o)){c.fillStyle=id==="edge"?"#a9daf0":id==="side"?"#bedf92":"#eaf0fd";c.fillRect(X(a.x)-2,Y(a.y)-2,5,5);}
 }
 window.WildSnowLedge={near,tick,draw,map,west,edge,east,low};
})();
