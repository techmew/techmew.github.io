(()=>{
 "use strict";
 const midpoint=9680, R=25, REARM=12, routes=new WeakMap(), actors=new WeakMap(), pockets=new WeakMap(), zone=new Map();
 const near=p=>p&&Math.abs(p.x-midpoint)<520&&p.y>3050&&p.y<4450;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function marks(p,o){
  const old=routes.get(p);if(old?.radius===p.r)return old.value;
  let value=null;
  for(const x of [9680,9650,9710]){
   const y=o.center(x),q={x,y};
   if(!o.clear(x,y,p.r))continue;
   const paths=[];
   for(const sign of [-1,1])for(const gap of [92,113,131]){
    const pts=[{x:x-107,y},{x:x-65,y:y+sign*gap},{x:x+65,y:y+sign*gap},{x:x+107,y}];
    const pass=pts.every((v,i)=>{const u=pts[i-1]||v,n=Math.max(1,Math.ceil(distance(u,v)/8));
     for(let j=0;j<=n;j++)if(!o.clear(u.x+(v.x-u.x)*j/n,u.y+(v.y-u.y)*j/n,p.r))return false;
     return true;
    });
    if(pass){paths.push(pts);break;}
   }
   if(paths.length){value={q,paths};break;}
  }
  routes.set(p,{radius:p.r,value});return value;
 }
 function ready(p,t,o){return t>=120&&near(p)&&p.hp>0&&!p.flying&&p.type!=="carp"&&!o.closed;}
 function sideBoards(a){
  return a.paths.map(pts=>({x:a.q.x,y:pts[1].y}));
 }
 function tick(p,t,o,dt){
  if(!ready(p,t,o)){pockets.delete(p);return;}
  const a=marks(p,o);if(!a)return;
  const {q}=a;
  const grounded=!p.jumpTime&&!p.pounceTime&&!p.fallTime&&(!p.jumpHeight||p.jumpHeight<(p.groundZ||0)+12);
  const aboard=grounded&&distance(p,q)<R+Math.min(7,p.r*.25);
  const was=actors.get(p);actors.set(p,aboard);
  const prev=zone.get(q.x);
  const sound=pos=>{
   const count=o.distract(pos);
   zone.set(q.x,{at:t,count,pos});o.signal(pos,count);
  };
  if(prev?.at<=t&&t-prev.at<REARM){pockets.delete(p);return;}
  if(aboard&&!was&&(o.dash||o.speed>(p.speed||150)*.73)){pockets.delete(p);sound(q);return;}
  const board=grounded&&sideBoards(a).find(b=>distance(p,b)<21+Math.min(8,p.r*.2));
  let pocket=pockets.get(p);
  if(!pocket){pocket={board:null,held:0,pending:null};pockets.set(p,pocket);}
  if(pocket.pending){
   if(t>pocket.pending.at+.5||distance(p,pocket.pending.board)>260){pockets.delete(p);return;}
   if(t>=pocket.pending.at){sound(pocket.pending.board);pockets.delete(p);}
   return;
  }
  if(!board){
   if(grounded&&pocket.held>=.62&&pocket.board&&distance(p,pocket.board)<84){
    pocket.pending={board:pocket.board,at:t+.56};
   }else{pocket.held=0;pocket.board=null;}
   return;
  }
  if(!pocket.board||board.y!==pocket.board.y){pocket.held=0;pocket.board=board;}
  if(o.speed<28)pocket.held=Math.min(.9,pocket.held+Math.max(0,Math.min(.08,dt||0)));
  else if(pocket.held<.62)pocket.held=0;
 }
 function draw(c,p,t,o){
  if(!ready(p,t,o))return;
  const a=marks(p,o);if(!a)return;
  const {q,paths}=a,s=zone.get(q.x);
  const marker=(x,y)=>{const v=o.project(x,y,4);return v&&v.x>=-45&&v.x<=o.width+45&&v.y>=-45&&v.y<=o.height+45?v:null;};
  for(const pts of paths)for(let i=1;i<pts.length;i++){
   const u=pts[i-1],v=pts[i],n=Math.max(1,Math.ceil(distance(u,v)/21));
   for(let j=0;j<n;j++){
    const w=marker(u.x+(v.x-u.x)*j/n,u.y+(v.y-u.y)*j/n);if(!w)continue;
    c.save();c.translate(w.x,w.y);c.fillStyle="#9ecc95";c.strokeStyle="#213426";c.lineWidth=1.2;
    c.beginPath();c.moveTo(0,-3);c.lineTo(5,0);c.lineTo(0,3);c.lineTo(-5,0);c.closePath();c.fill();c.stroke();c.restore();
   }
  }
  const pocket=pockets.get(p),age=t-(s?.at??-1e9);
  for(const b of sideBoards(a)){
   const w=marker(b.x,b.y);if(!w)continue;
   const reacts=s?.pos?.y===b.y&&age>=0&&age<1.0;
   const held=pocket?.board?.y===b.y?pocket.held:0;
   const spring=pocket?.pending?.board.y===b.y;
   c.save();c.translate(w.x,w.y);
   c.fillStyle="#251e19";c.beginPath();c.ellipse(0,5,19,8,0,0,Math.PI*2);c.fill();
   c.translate(0,Math.min(1,held/.62)*3*(spring?0:1));
   c.rotate(spring?Math.sin(t*34)*.14:-.16);
   c.fillStyle=reacts||held>=.62?"#c89051":"#815b3d";c.fillRect(-16,-6,32,10);
   c.fillStyle="#e4bf86";c.fillRect(-15,-6,30,2);
   c.fillStyle="#301e17";c.fillRect(-12,-3,24,1);
   c.strokeStyle="#38281f";c.lineWidth=1.6;c.beginPath();c.moveTo(3,-6);c.lineTo(0,-2);c.lineTo(5,0);c.lineTo(2,4);c.stroke();
   if(reacts){c.strokeStyle="#f3c686";c.globalAlpha=1-age;c.beginPath();c.ellipse(0,0,20+42*age,8+12*age,0,0,Math.PI*2);c.stroke();c.globalAlpha=1;}
   c.restore();
   if(distance(p,b)<54){
    const hint=o.en?"Pause on the board, then step off":"板の上で止まってから離れる";
    c.save();c.fillStyle="#ffe0af";c.strokeStyle="#241a16";c.lineWidth=4;c.textAlign="center";c.font="bold 12px sans-serif";
    c.strokeText(hint,w.x,w.y-19);c.fillText(hint,w.x,w.y-19);c.restore();
   }
  }
  const w=marker(q.x,q.y);if(!w)return;
  const ringing=s?.pos?.y===q.y&&age>=0&&age<1.35;
  c.save();c.translate(w.x,w.y);
  c.fillStyle="#261d17";c.beginPath();c.ellipse(0,2,26,10,0,0,Math.PI*2);c.fill();
  for(let i=0;i<5;i++){
   c.save();c.translate((i-2)*8,1);c.rotate(i===2?(ringing?Math.sin(t*46)*.18:.19):-.22);
   c.fillStyle=ringing?"#e99d52":i===2?"#a16a3e":"#766049";c.fillRect(-3,-8,6,16);
   c.fillStyle="#d8b180";c.fillRect(-1,-6,1,8);c.restore();
  }
  if(ringing){
   c.strokeStyle=s.count?"#f7c06a":"#c4ad7d";c.lineWidth=2;
   for(let i=0;i<3;i++){const f=age-i*.16;if(f<0)continue;
    c.globalAlpha=Math.max(0,1-f);c.beginPath();c.ellipse(0,1,16+53*f,6+23*f,0,0,Math.PI*2);c.stroke();}
   c.globalAlpha=1;
  }
  if(distance(p,q)<172&&!sideBoards(a).some(b=>distance(p,b)<54)){
   const msg=o.en?"Run over the boards to lure predators":"走って板を鳴らすと、捕食者が寄る";
   c.fillStyle="#f2d5a4";c.strokeStyle="#221c19";c.lineWidth=4;c.textAlign="center";c.font="bold 12px sans-serif";
   c.strokeText(msg,0,-20);c.fillText(msg,0,-20);
  }
  c.restore();
 }
 function map(c,X,Y,p,t,o){
  if(!ready(p,t,o))return;
  const a=marks(p,o);if(!a)return;
  c.fillStyle="#a9ce94";for(const pts of a.paths)for(const q of pts.slice(1,-1))c.fillRect(X(q.x)-1,Y(q.y)-1,3,3);
  c.fillStyle="#e6a85f";c.fillRect(X(a.q.x)-2,Y(a.q.y)-2,5,5);
  for(const b of sideBoards(a))c.fillRect(X(b.x)-1,Y(b.y)-1,3,3);
 }
 window.WildForestEcho={near,tick,draw,map,marks,sideBoards,reset:()=>zone.clear()};
})();
