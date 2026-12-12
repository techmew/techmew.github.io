(() => {
 "use strict";
 const sites=[[9220,1980],[9580,2050]];
 const states=new WeakMap();
 const diggers=new Set(["cat","dog","fox","tibetanFox","otter"]);
 const pocket=(a,i)=>[a[0]+(i===0?-45:45),a[1]-60];
 const underground=(p)=>diggers.has(p.type);
 const viable=(p,a,o)=>usable(a,o)&&(!o.clear||o.clear(a[0],a[1],p));
 const active=(p,t,o)=>p?.hp>0&&(p.type==="boar"||underground(p))&&t>=120&&!o.closed;
 const d=(p,a)=>Math.hypot(p.x-a[0],p.y-a[1]);
 const usable=(a,o)=>o.dry(a[0],a[1]);
 function records(p){let a=states.get(p);if(!a){a=sites.map(()=>({hits:0,until:0,leave:false,changed:-10}));states.set(p,a);}return a;}
 function dig(p,t,dt,o){
  const rs=records(p);
  for(let i=0;i<sites.length;i++){
   const a=sites[i],r=rs[i];
   if(r.until>t)continue;
   if(r.until){r.until=0;r.dig=0;}
   const slot=[0,1].find(j=>{
    const q=pocket(a,j);return d(p,q)<29&&viable(p,q,o)&&!o.block(p,{x:q[0],y:q[1]});
   });
   if(slot===undefined||p.stun>0||p.dashTime>0||o.throttle>.14||o.speed>Math.max(19,p.speed*.11)){
    r.dig=0;r.slot=null;continue;
   }
   if(r.slot!==slot){r.slot=slot;r.dig=0;o.signal("dig",...pocket(a,slot),slot);}
   if(r.retry>t)continue;
   r.dig=(r.dig||0)+dt;
   if(r.dig<1.4)continue;
   const [food,sp,hp]=[p.hunger,p.sp,p.hp];
   if(slot===0)p.hunger=Math.min(100,p.hunger+20);
   else{p.sp=Math.min(p.maxSp||100,p.sp+24);p.hp=Math.min(p.maxHp,p.hp+7);}
   if(!o.save()){
    [p.hunger,p.sp,p.hp]=[food,sp,hp];r.dig=1.12;r.retry=t+1;
    o.signal("saveError",...pocket(a,slot),slot);continue;
   }
   r.until=t+90;r.changed=t;r.dig=0;
   o.signal("dug",...pocket(a,slot),slot,[p.hunger-food,p.sp-sp,p.hp-hp]);
  }
 }
 function tick(p,t,o){
  if(!active(p,t,o)||p.flying||p.jumpTime||p.pounceTime||p.fallTime||p.coastPaddling||(p.groundZ||0)>8||!sites.some(a=>d(p,a)<160)){
   const rs=states.get(p);if(rs)for(const r of rs){r.dig=0;r.slot=null;}
   return;
  }
  if(underground(p)){if(o.dt>0)dig(p,t,o.dt,o);return;}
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
   if(d(p,a)<165&&(!underground(p)||open)){
    const label=open?(o.en?"Roots uncovered":"木の根を発見"):
     cracked?(o.en?"Back up and ram again":"離れてもう一度突進"):(o.en?"Ram the fallen log":"倒木に突進");
    c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#182019";c.lineWidth=4;
    c.fillStyle=open?"#dce998":"#ffe4b7";c.strokeText(label,0,-24);c.fillText(label,0,-24);
   }
   c.restore();
   if(underground(p)&&!open)for(let j=0;j<2;j++){
    const q=pocket(a,j);if(!viable(p,q,o))continue;
    const v=o.project(q[0],q[1],3);if(!v||v.x<-40||v.y<-40||v.x>o.width+40||v.y>o.height+40)continue;
    const color=j===0?"#ffc881":"#aee6a8",progress=r?.slot===j?r?.dig||0:0;
    c.save();c.translate(v.x,v.y);
    c.fillStyle="#221b14";c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.ellipse(0,1,13,6,0,0,Math.PI*2);c.fill();c.stroke();
    for(let k=0;k<3;k++){c.fillStyle=color;c.fillRect(-6+k*5,-6-(k%2)*4,4,4);}
    if(progress>0){
     c.fillStyle=color;c.fillRect(-11,9,22*Math.min(1,progress/1.4),3);
     for(let k=0;k<5;k++){const clock=(t*3+k*.23)%1;c.fillRect((k-2)*8*clock,-5-Math.sin(Math.PI*clock)*16,3,2);}
    }
    if(d(p,q)<140){
     const line=j===0?(o.en?"Stop to dig · food":"止まって掘る：食料"):(o.en?"Stop to dig · recovery":"止まって掘る：回復");
     c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#201912";c.lineWidth=4;c.fillStyle=color;c.strokeText(line,0,-20);c.fillText(line,0,-20);
    }
    c.restore();
   }
  }
 }
 function map(c,X,Y,p,t,o){
  if(!active(p,t,o))return;
  const rs=states.get(p);for(let i=0;i<sites.length;i++){const a=sites[i];
   if(underground(p)&&!(rs?.[i]?.until>t)){
    for(let j=0;j<2;j++){const q=pocket(a,j);if(viable(p,q,o)){c.fillStyle=j===0?"#ffc881":"#aee6a8";c.fillRect(X(q[0])-2,Y(q[1])-2,5,5);}}
    continue;
   }
   if(usable(a,o)){c.fillStyle=rs?.[i]?.until>t?"#8e8d69":"#edb46a";c.fillRect(X(a[0])-2,Y(a[1])-2,5,5);}}
 }
 window.WildBoarDeadfall={tick,draw,map};
})();
