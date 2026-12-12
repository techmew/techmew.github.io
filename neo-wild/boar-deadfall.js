(() => {
 "use strict";
 const sites=[[9220,1980],[9580,2050]];
 const states=new WeakMap();
 const active=(p,t,o)=>p?.hp>0&&p.type==="boar"&&t>=120&&!o.closed;
 const d=(p,a)=>Math.hypot(p.x-a[0],p.y-a[1]);
 const usable=(a,o)=>o.dry(a[0],a[1]);
 function records(p){let a=states.get(p);if(!a){a=sites.map(()=>({hits:0,until:0,leave:false,changed:-10}));states.set(p,a);}return a;}
 function tick(p,t,o){
  if(!active(p,t,o)||p.flying||p.jumpTime||p.fallTime||p.coastPaddling||(p.groundZ||0)>8)return;
  if(!sites.some(a=>d(p,a)<160))return;
  const rs=records(p);
  for(let i=0;i<sites.length;i++){
   const a=sites[i],r=rs[i],range=Math.min((p.r||28)+34,76);
   if(d(p,a)>range+12)r.leave=false;
   if(d(p,a)>145||!usable(a,o))continue;
   if(r.until&&t>=r.until){r.until=0;r.hits=0;}
   if(r.until||r.leave||!o.ram)continue;
   const dx=p.x-o.x0,dy=p.y-o.y0,sq=dx*dx+dy*dy;
   if(sq<1||Math.hypot(o.x0-a[0],o.y0-a[1])<=d(p,a)+.2)continue;
   const f=Math.max(0,Math.min(1,((a[0]-o.x0)*dx+(a[1]-o.y0)*dy)/sq));
   if(Math.hypot(o.x0+dx*f-a[0],o.y0+dy*f-a[1])>range||o.block(p,{x:a[0],y:a[1]}))continue;
   r.leave=true;r.changed=t;r.hits++;
   p.noiseBurst=Math.max(1.55,p.noiseBurst||0);p.revealTimer=Math.max(.9,p.revealTimer||0);
   if(r.hits===2){r.until=t+55;p.hunger=Math.min(100,p.hunger+18);p.sp=Math.min(p.maxSp||100,p.sp+20);}
   o.signal(r.hits===2?"open":"crack",a[0],a[1]);
  }
 }
 function draw(c,p,t,o){
  if(!active(p,t,o))return;
  const rs=states.get(p);
  for(let i=0;i<sites.length;i++){
   const a=sites[i];if(d(p,a)>460||!usable(a,o))continue;
   const s=o.project(a[0],a[1],3);if(!s||s.x< -40||s.y< -40||s.x>o.width+40||s.y>o.height+40)continue;
   const r=rs?.[i],open=r?.until>t,cracked=!open&&r?.hits===1;
   c.save();c.translate(s.x,s.y);
   c.fillStyle="#182019";c.beginPath();c.ellipse(0,2,24,8,0,0,Math.PI*2);c.fill();
   if(!open){
    c.fillStyle="#63432b";c.strokeStyle=cracked?"#ffd87b":"#d49b60";c.lineWidth=2;
    c.beginPath();c.moveTo(-25,-5);c.lineTo(13,-17);c.lineTo(26,-10);c.lineTo(23,-1);c.lineTo(-20,7);c.closePath();c.fill();c.stroke();
    c.beginPath();c.moveTo(-10,1);c.lineTo(-2,-8);c.lineTo(4,-6);c.lineTo(11,-13);c.stroke();
    if(cracked){c.beginPath();c.moveTo(3,-14);c.lineTo(-3,-7);c.lineTo(3,-3);c.lineTo(-2,3);c.stroke();}
   }else{
    c.fillStyle="#916444";
    for(const [x,y,w] of [[-22,-4,11],[-11,6,13],[9,-8,14],[15,4,8]])c.fillRect(x,y,w,3);
    c.fillStyle="#dce998";for(let j=0;j<3;j++){c.beginPath();c.ellipse(-7+j*7,0,2,3,-.4,0,Math.PI*2);c.fill();}
   }
   const age=t-(r?.changed??-10);
   if(age<.48&&age>=0){
    c.globalAlpha=1-age/.48;c.fillStyle=open?"#ffc674":"#df9f63";
    for(let n=0;n<(open?14:6);n++){
     const angle=n*2.399963,b=(n%4+2)*18*age;c.fillRect(Math.cos(angle)*b,Math.sin(angle)*b-25*age,3+n%3,2);
    }
    c.globalAlpha=1;
   }
   if(d(p,a)<165){
    const label=open?(o.en?"Roots uncovered":"木の根を発見"):
     cracked?(o.en?"Back up and ram again":"離れてもう一度突進"):(o.en?"Ram the fallen log":"倒木に突進");
    c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#182019";c.lineWidth=4;
    c.fillStyle=open?"#dce998":"#ffe4b7";c.strokeText(label,0,-24);c.fillText(label,0,-24);
   }
   c.restore();
  }
 }
 function map(c,X,Y,p,t,o){
  if(!active(p,t,o))return;
  const rs=states.get(p);for(let i=0;i<sites.length;i++){const a=sites[i];if(usable(a,o)){c.fillStyle=rs?.[i]?.until>t?"#8e8d69":"#edb46a";c.fillRect(X(a[0])-2,Y(a[1])-2,5,5);}}
 }
 window.WildBoarDeadfall={tick,draw,map};
})();
