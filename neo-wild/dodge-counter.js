// A single foreground opponent keeps the direction cue legible in a pack.
((global)=>{
 "use strict";
 let threat=null,impact=null,focus=null;
 function featured(m){return m.type==="oldBear"||m.type==="boar"||m.type==="giantBoar"}
 function load(m){
  if(m.signature)return Math.min(1,1-m.signature.time/m.signature.total);
  return m.windup>0?Math.min(1,1-m.windup/(m.windupTotal||.6)):0;
 }
 function pawLift(m){
  if(m.windup>0||m.signature)return Math.min(1,load(m)*1.65);
  return Math.max(0,Math.min(1,((m.swing||0)-.075)/.145));
 }
 function scrape(m,side){const u=load(m);return u?Math.sin(u*Math.PI*4)*(side>0?1:-1)*Math.min(1,u*8):0}
 function begin(actor,enemy,now,reach){
  if(enemy.strongBoss&&!featured(enemy)||enemy.worldEndBoss||enemy.companion||enemy.releasedIndividualId)return false;
  if(threat&&threat.actor===actor&&threat.enemy.hp>0&&now>=threat.at&&
     (threat.until>now||threat.enemy!==enemy&&now-threat.at<2&&(threat.enemy.signature||threat.enemy.windup>0||threat.enemy.chargeTime>0)))return false;
  threat={actor,enemy,x:actor.x,y:actor.y,angle:enemy.signature?.dir??enemy.strikeDir,reach,until:0,at:now,crossedAt:-Infinity};
  return !enemy.salvageCacheId; // Guardians already draw their own committed direction.
 }
 function sidestep(actor,now,axis){
  const t=threat;
  if(!t||t.actor!==actor||t.until||now<t.at||now-t.at>2||t.enemy.hp<=0||
     !(t.enemy.signature||t.enemy.windup>0||t.enemy.chargeTime>0)||Math.hypot(actor.x-t.enemy.x,actor.y-t.enemy.y)>t.reach+48)return null;
  if(featured(t.enemy)){t.dodgeAt=now;t.dodgeX=actor.x;t.dodgeY=actor.y}
  const side=-axis.x*Math.sin(t.angle)+axis.y*Math.cos(t.angle);
  return t.angle+(side<0?-Math.PI/2:Math.PI/2);
 }
 function track(actor,now){
  const t=threat;
  if(!t||t.actor!==actor||t.until||Number.isFinite(t.crossedAt)||now<t.at||now-t.at>2)return;
  const lateral=Math.abs((actor.y-t.y)*Math.cos(t.angle)-(actor.x-t.x)*Math.sin(t.angle));
  if(lateral>=Math.max(14,actor.r))t.crossedAt=now;
 }
 function timeScale(actor,realDt){
  if(!focus)return 1;
  if(focus.actor!==actor||realDt>.5){focus=null;return 1;}
  focus.age+=realDt;
  if(focus.age>=.44){focus=null;return 1;}
  const release=Math.max(0,(focus.age-.20)/.24);
  return .22+.78*release*release;
 }
 function nearMiss(actor,enemy,now,blocked){
  const t=threat;
  if(!t||t.actor!==actor||t.enemy!==enemy||!featured(enemy)||t.until||!(now>=t.dodgeAt&&now-t.dodgeAt<=.18)||
   actor.inv>0||actor.hp<=0||enemy.hp<=0||actor.flying||blocked(enemy,actor)||
   Math.abs((actor.groundZ||0)-(enemy.groundZ||0))>=22)return false;
  if(Math.hypot(actor.x-t.dodgeX,actor.y-t.dodgeY)<4)return false;
  t.perfect=true;t.until=now+.85;
  focus={actor,enemy,age:0,x:t.dodgeX,y:t.dodgeY,angle:t.angle};
  global.WildAudio?.play?.("perfect",{volume:.32});return true;
 }
 function counterTarget(actor,now){
  const t=threat;
  return t?.actor===actor&&t.perfect&&t.until>now&&t.enemy.hp>0&&Math.hypot(actor.x-t.enemy.x,actor.y-t.enemy.y)<=actor.r+t.enemy.r+92&&featured(t.enemy)?t.enemy:null;
 }
 function miss(actor,enemy,now,blocked){
  const t=threat;
  if(!t||t.actor!==actor||t.enemy!==enemy||now<t.at||now-t.at>2||t.until||
     actor.hp<=0||enemy.hp<=0||actor.inv>0||actor.flying)return false;
  const lateral=Math.abs((actor.y-t.y)*Math.cos(t.angle)-(actor.x-t.x)*Math.sin(t.angle));
  if(lateral<Math.max(14,actor.r)||Math.hypot(actor.x-enemy.x,actor.y-enemy.y)>t.reach+48||
     Math.abs((actor.groundZ||0)-(enemy.groundZ||0))>=22||blocked(enemy,actor))return false;
  if(featured(enemy)&&nearMiss(actor,enemy,now,blocked))return true;
  if(!featured(enemy)&&now>=t.crossedAt&&now-t.crossedAt<=.16){
   focus={actor,age:0,x:t.x,y:t.y};
   t.perfect=true;global.WildAudio?.play?.("perfect",{volume:.32});
  }
  t.until=now+.85;
  return true;
 }
 function strike(actor,enemy,now){
  if(!threat||threat.actor!==actor||threat.enemy!==enemy||!(threat.until>now)||now<threat.at)return false;
  impact={actor,perfect:threat.perfect,x:enemy.x,y:enemy.y,angle:Math.atan2(enemy.y-actor.y,enemy.x-actor.x),at:now};
  threat=null;return true;
 }
 // One contact drives the cut, the pressure wave and the trailing hot fragments.
 function bodyPose(m,player,now){
  if(!player&&(m.windup>0||m.signature)){
   const sig=m.signature,wind=sig?sig.time:m.windup,total=sig?sig.total:(m.windupTotal||.5);
   const load=.25+.75*Math.max(0,Math.min(1,1-wind/Math.max(.01,total)));
   if(m.type==="oldBear")return {angle:sig?.dir??m.strikeDir??m.dir??0,lean:-.25*load,height:1+.14*load};
   return {angle:sig?.dir??m.strikeDir??m.dir??0,lean:-.36*load,height:1-.31*load};
  }
  if(player&&m.evadingPounce&&m.pounceTime>0){
   const u=1-Math.min(1,m.pounceTime/(m.pounceDuration||.18)),spring=Math.sin(Math.PI*u);
   return {angle:m.pounceDir,lean:.38*spring,height:.75+.37*spring};
  }
  if(player&&m.dodgeLandedAt!=null&&now>=m.dodgeLandedAt&&now-m.dodgeLandedAt<.14){
   const settle=1-(now-m.dodgeLandedAt)/.14;
   return {angle:m.pounceDir,lean:-.19*settle,height:1-.25*settle};
  }
  if(!player&&m.hp>0&&m.hitRecoilUntil>now&&Number.isFinite(m.hitBearing)){
   const u=Math.min(1,(m.hitRecoilUntil-now)/.16),force=Math.sin(Math.PI*u)*(m.strongBoss?.22:.47);
   return {angle:m.hitBearing,lean:force,height:1-force*.25};
  }
  return null;
 }
 // Pixel-stepped blades, with a broad dark edge and a hot inner face.
 function prism(c,length,width,tint){
  c.fillStyle=tint;c.beginPath();c.moveTo(-length*.44,width*.24);
  c.lineTo(-length*.16,width*.24);c.lineTo(-length*.16,width);
  c.lineTo(length*.19,width*.32);c.lineTo(length*.19,width*.16);
  c.lineTo(length,0);c.lineTo(length*.14,-width*.31);c.lineTo(0,-width);
  c.lineTo(-length*.12,-width*.33);c.closePath();c.fill();
 }
 const impactLights=new Map();
 function impactLight(ctx,cool,w,h){
  if(typeof document==="undefined")return;
  let light=impactLights.get(cool);
  if(!light){
   light=document.createElement("canvas");light.width=light.height=96;
   const brush=light.getContext("2d"),halo=brush.createRadialGradient(48,48,0,48,48,48);
   halo.addColorStop(0,cool?"#edffff":"#ffffde");
   halo.addColorStop(.13,cool?"#a4ebff":"#ffe694");
   halo.addColorStop(.43,cool?"rgba(38,139,255,.56)":"rgba(255,128,38,.58)");
   halo.addColorStop(1,cool?"rgba(24,55,238,0)":"rgba(216,48,20,0)");
   brush.fillStyle=halo;brush.fillRect(0,0,96,96);impactLights.set(cool,light);
  }
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.drawImage(light,-w,-h,w*2,h*2);ctx.restore();
 }
 function finisher(c,u,size){
  const open=1-(1-Math.min(1,u*4))**2;
  c.save();c.scale(size,size);c.globalAlpha=Math.min(1,(1-u)*2);
  impactLight(c,false,82*(1-u)+9,45*(1-u)+5);
  c.rotate(-.42);prism(c,(40+88*open),12*(1-u)+2,"#883559");
  prism(c,42+95*open,7*(1-u)+1,"#ffb527");prism(c,46+99*open,2.8*(1-u)+.8,"#ffffcf");
  c.rotate(1.12);prism(c,18+44*open,4*(1-u)+1,"#fff7ac");c.restore();
 }
 function perfectImpact(c,u){
  finisher(c,u,1.24);
  const cut=Math.min(1,u/.33),tail=Math.min(1,(1-u)*3);
  c.save();c.rotate(-.42);c.globalAlpha=tail;
  for(const [half,tint] of [[12,"#ec652a"],[6,"#ffcf4b"],[2,"#fffbd9"]]){
   const front=12+cut*86,back=-12-cut*38+Math.max(0,u-.32)*100;
   c.fillStyle=tint;c.beginPath();c.moveTo(back,2);c.lineTo(1,-half*(1-u));
   c.lineTo(front,-4);c.lineTo(8,half*(1-u));c.closePath();c.fill();
  }
  if(u>.13){
   const wave=(u-.13)/.87,r=10+70*wave;
   c.globalAlpha=(1-wave)*.88;c.strokeStyle="#ffcb61";c.lineWidth=3*(1-wave)+1;
   c.beginPath();c.ellipse(0,3,r,r*.54,0,.15,2.85);c.moveTo(-r,3);
   c.ellipse(0,3,r,r*.54,0,Math.PI,5.95);c.stroke();
   c.fillStyle="#fff3a4";c.beginPath();
   for(let k=0;k<10;k++){
    const a=k*2.4,dx=Math.cos(a),dy=Math.sin(a)*.72,len=(18+(k%3)*9)*(1+wave);
    const x=dx*len,y=dy*len+wave*wave*8;
    c.moveTo(x,y);c.lineTo(x+dx*(10-6*wave),y+dy*(10-6*wave));
    c.lineTo(x-dy*2,y+dx*2);c.closePath();
   }
   c.fill();
   // Broken chunks travel beyond the ring, with a lit top and an amber side.
   for(let k=0;k<8;k++){
    const a=k*2.4,w=(k%3+2)*2,d=(28+k%4*9)+wave*(48+k%3*16);
    const x=2*Math.round(Math.cos(a)*d/2),y=2*Math.round((Math.sin(a)*d*.72+wave*wave*18)/2);
    c.fillStyle="#e88024";c.fillRect(x,y,w,w);c.fillStyle="#fff8ab";c.fillRect(x,y,w,2);
   }
  }
  c.restore();
 }
 function drawStrike(ctx,m,project){
  const bear=m.type==="oldBear",r=m.r,dir=m.chargeTime>0?m.chargeDir:m.signature?.dir??m.strikeDir??m.dir;
  const swing=Math.min(1,(m.swing||0)/.22),lift=pawLift(m);
  if(!bear&&!(m.chargeTime>0)||bear&&!swing&&lift<.5)return;
  const c=Math.cos(dir),s=Math.sin(dir);
  const point=(forward,side,up)=>project(m.x+r*(forward*c-side*s),m.y+r*(forward*s+side*c),r*up);
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<(bear?3:2);i++){
   const side=bear?-.91+i*.13:i===0?-.43:.43;
   const start=bear?point(.73,side,1.15+lift*1.25):point(-.43,side,.62);
   const mid=bear?point(1.10,side,1.2+lift):point(.42,side*1.2,.64);
   const end=bear?point(1.31+(1-lift)*.25,side,.32+lift*2):point(1.25,side,.83);
   ctx.globalAlpha=bear&&!swing?.64:.88;ctx.strokeStyle="#936c54";ctx.lineWidth=3.4;
   ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.quadraticCurveTo(mid.x,mid.y,end.x,end.y);ctx.stroke();
   ctx.strokeStyle=bear?"#fff1cf":"#ffe1a5";ctx.lineWidth=1.5;ctx.stroke();
  }ctx.restore();
 }
 function drawPawDust(ctx,m,project){
  const a=m.signature?.dir??m.strikeDir??m.dir??0,r=m.r||18;
  const left=m.signature?.time??m.windup,total=m.signature?.total??m.windupTotal??.5;
  const u=Math.max(0,Math.min(1,1-left/Math.max(.01,total)));
  if(m.type==="boar"||m.type==="giantBoar"){
   ctx.save();const phase=u*2;
   for(let side=-1;side<=1;side+=2){
    const kick=(phase+(side>0?.5:0))%1,fade=Math.sin(Math.PI*kick);
    for(let j=0;j<4;j++){
     const travel=r*(.40-kick*(1.45+j*.14)),wide=r*side*(.60+j*.08);
     const point=project(m.x+travel*Math.cos(a)-wide*Math.sin(a),m.y+travel*Math.sin(a)+wide*Math.cos(a),r*fade*(.2+j*.13));
     const h=(2+j*.65)*fade;
     ctx.fillStyle=j%2?"#b08051":"#865e40";ctx.fillRect(point.x,point.y,h*1.7,h);
     ctx.fillStyle="#e4be85";ctx.fillRect(point.x,point.y,h*1.3,h*.35);
    }
   }ctx.restore();
  }
  ctx.save();ctx.lineCap="round";
  for(const side of [-1,1])for(let j=0;j<3;j++){
   const travel=r*(.35+u*(.6+j*.19)),width=side*r*(.34+j*.13);
   const x=m.x-travel*Math.cos(a)-width*Math.sin(a),y=m.y-travel*Math.sin(a)+width*Math.cos(a);
   const foot=project(x,y,1),trail=project(x-r*.24*Math.cos(a),y-r*.24*Math.sin(a),2+j*2);
   ctx.globalAlpha=.35+.55*u;ctx.strokeStyle=j===0&&u>.72?"#ffe3a1":"#c5a37b";ctx.lineWidth=1.7+j*.65;
   ctx.beginPath();ctx.moveTo(foot.x,foot.y);ctx.lineTo(trail.x,trail.y);ctx.stroke();
  }
  ctx.restore();
 }
 function draw(ctx,actor,now,project,drawEcho){
  if(focus&&focus.actor===actor){
   const start=project(focus.x,focus.y,6),end=project(actor.x,actor.y,6);
   if(focus.enemy){
    ctx.save();ctx.globalAlpha=.54*(1-focus.age/.44);drawEcho?.(start);ctx.restore();
    const tip=project(focus.x+Math.cos(focus.angle)*26,focus.y+Math.sin(focus.angle)*26,6);
    ctx.save();ctx.translate(start.x,start.y);ctx.rotate(Math.atan2(tip.y-start.y,tip.x-start.x));
    ctx.globalAlpha=Math.min(1,(.44-focus.age)*5);ctx.fillStyle=focus.enemy.type==="oldBear"?"#ffdfab":"#fff0cc";
    const bear=focus.enemy.type==="oldBear";
    for(let i=0;i<(bear?3:2);i++){const y=(i-1)*7;
     ctx.beginPath();ctx.moveTo(-25,y-13);ctx.quadraticCurveTo(-3,y+1,20,y+(bear?8:-5));ctx.quadraticCurveTo(-7,y+8,-25,y-13);ctx.fill()}
    ctx.restore();
   }
   const angle=Math.atan2(end.y-start.y,end.x-start.x),length=Math.min(65,Math.hypot(end.x-start.x,end.y-start.y));
   ctx.save();ctx.translate(end.x,end.y);ctx.rotate(angle);ctx.globalAlpha=.8*(1-focus.age/.44);
   impactLight(ctx,true,48,22);
   ctx.fillStyle="#6666ff";ctx.beginPath();
   for(let i=-1;i<=1;i++){
    const back=-length-15-Math.abs(i)*7;
    ctx.moveTo(back,i*11);ctx.quadraticCurveTo(-length*.45,i*7-6,6,i*2);
    ctx.quadraticCurveTo(-length*.48,i*7+4,back,i*11);ctx.closePath();
   }
   ctx.fill();
   for(let j=0;j<3;j++){
    const back=length*(.36+j*.35),h=13-j*2;
    ctx.save();ctx.translate(-back,0);ctx.globalAlpha=(1-focus.age/.44)*(.65-j*.12);
    ctx.strokeStyle=j===0?"#e0ffff":"#41ceff";ctx.lineWidth=j===0?4:3;ctx.beginPath();
    ctx.moveTo(-8,-h);ctx.lineTo(-2,-h);ctx.lineTo(-2,-h+4);ctx.lineTo(4,-h+4);
    ctx.lineTo(10,0);ctx.lineTo(4,h-4);ctx.lineTo(-2,h-4);ctx.lineTo(-2,h);ctx.lineTo(-8,h);
    ctx.stroke();ctx.restore();
   }
   ctx.strokeStyle="#79fff4";ctx.lineWidth=2.5;ctx.beginPath();
   for(let i=-1;i<=1;i++){
    ctx.moveTo(-length-5,i*7);ctx.quadraticCurveTo(-length*.45,i*4,0,i*2);
   }
   ctx.stroke();ctx.restore();
  }
  if(impact&&impact.actor===actor&&now>=impact.at&&now-impact.at<(impact.perfect ? .42 : .18)){
   const u=(now-impact.at)/(impact.perfect ? .42 : .18),pos=project(impact.x,impact.y,12);
   const tip=project(impact.x+Math.cos(impact.angle)*24,impact.y+Math.sin(impact.angle)*24,12);
   ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(Math.atan2(tip.y-pos.y,tip.x-pos.x));
   if(impact.perfect)perfectImpact(ctx,u);
   ctx.globalAlpha=1-u;ctx.strokeStyle=impact.perfect?"#fff4a4":"#d4ffee";ctx.lineWidth=impact.perfect?3:2;ctx.beginPath();
   for(let i=-1;i<=1;i++){ctx.moveTo(3+u*7,i*2);ctx.lineTo((impact.perfect?24:11)+u*12,i*(6+5*u));}
   ctx.stroke();ctx.restore();
  }
  const t=threat;
  if(!t||t.actor!==actor||t.enemy.hp<=0||now<t.at||now-t.at>3)return;
  const m=t.enemy,open=t.until>now;
  if(m.salvageCacheId)return;
  if(!open&&!(m.windup>0&&!t.until))return;
  const base=project(m.x,m.y,3);
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();
  if(open){
   if(counterTarget(actor,now)){
    ctx.save();ctx.textAlign="center";ctx.font="bold 14px sans-serif";ctx.lineWidth=4;ctx.strokeStyle="#1c2629";ctx.fillStyle="#fff4af";
    ctx.strokeText("△ 反撃",base.x,base.y+20);ctx.fillText("△ 反撃",base.x,base.y+20);ctx.restore();
   }
   const u=(t.until-now)/.85,r=10+m.r*.35;
   ctx.ellipse(base.x,base.y,r,r*.46,0,Math.PI*(1-u),Math.PI*(1+u));
  }else if(featured(m)){ctx.restore();return}
  else{
   ctx.restore();drawPawDust(ctx,m,project);return;
  }
  ctx.strokeStyle="#17231f";ctx.lineWidth=4;ctx.stroke();
  ctx.strokeStyle=open?"#a6f2cf":m.windup<.16?"#fff0be":"#efaa79";ctx.lineWidth=2;ctx.stroke();
  ctx.restore();
 }
 global.WildDodgeCounter=Object.freeze({drawStrike,featured,load,pawLift,scrape,nearMiss,counterTarget,begin,sidestep,track,timeScale,miss,strike,draw,bodyPose,finisher,drawPawDust});
})(window);
