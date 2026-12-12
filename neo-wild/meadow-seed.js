(()=>{"use strict";
 const flower=[10762,788],beds=[[10832,741],[10636,868]],states=new WeakMap();
 const near=p=>p&&p.x>=10510&&p.x<=10885&&p.y>4370&&p.y<5100;
 const ready=(p,t,o)=>near(p)&&p.hp>0&&p.type!=="carp"&&t>=120&&!o.closed;
 const offset=(a,o)=>[a[0],o.center(a[0])+a[1]];
 const dist=(p,a)=>Math.hypot(p.x-a[0],p.y-a[1]);
 const petal=["#fff0a5","#ffd29d","#eebadf"];
 function points(o){return [offset(flower,o),...beds.map(a=>offset(a,o))];}
 function tick(p,t,dt,o){
  if(!ready(p,t,o)){if(!["done","fail"].includes(states.get(p)?.mode))states.delete(p);return;}
  if(p.flying||p.jumpHeight>16||p.fallTime>0)return;
  let s=states.get(p),a=points(o);
  if(s?.mode==="done"||s?.mode==="fail"){
   if(t<s.until)return;states.delete(p);s=null;
  }
  if(!s){
   if(dist(p,a[0])>32||!a.every(q=>o.clear(...q)))return;
   s={mode:"carry",used:[false,false],fuss:0,until:t+34};states.set(p,s);o.signal("take",a[0]);return;
  }
  if(t>s.until){states.set(p,{mode:"fail",until:t+3});o.signal("lost",[p.x,p.y]);return;}
  const fast=o.speed>Math.max(94,(p.speed||130)*.82);
  const bulk=p.type==="deer"||p.type==="boar"?.77:1;
  s.fuss=Math.max(0,s.fuss+(fast?dt*bulk:-1.22*dt));
  if(s.fuss>.36&&!s.warn){s.warn=true;o.signal("rustle",[p.x,p.y]);}
  if(s.fuss>.94){states.set(p,{mode:"fail",until:t+3});o.signal("lost",[p.x,p.y]);return;}
  for(let i=0;i<2;i++){
   if(s.used[i]||dist(p,a[1+i])>32||!o.clear(...a[1+i])||(s.retry||0)>t)continue;
   if(!s.used[1-i]){s.used[i]=true;o.signal("plant",a[1+i]);continue;}
   const food=p.hunger,sp=p.sp;
   p.hunger=Math.min(100,p.hunger+16);p.sp=Math.min(p.maxSp||100,p.sp+21);
   if(!o.save()){p.hunger=food;p.sp=sp;s.retry=t+1;s.until=Math.max(t+3,s.until);o.signal("saveError",a[1+i]);return;}
   s.used[i]=true;s.mode="done";s.until=t+155;o.signal("finish",a[1+i],[p.hunger-food,p.sp-sp]);
  }
 }
 function markers(p,t,o){
  if(!ready(p,t,o))return [];
  const a=points(o),s=states.get(p);
  if(s?.mode==="fail")return [];
  if(!s||!["done","carry"].includes(s.mode))return a.every(q=>o.clear(...q))?[[a[0],"flower"]]:[];
  return a.slice(1).map((q,i)=>[q,s.used[i]?"bloom":"soil"]);
 }
 function draw(c,p,t,o){
  const s=states.get(p);
  for(const [a,k] of markers(p,t,o)){
   const q=o.project(...a,3);if(!q||q.x<-60||q.x>o.width+60||q.y<-40||q.y>o.height+65)continue;
   c.save();c.translate(q.x,q.y);c.fillStyle=k==="soil"?"#69452f":"#494933";c.strokeStyle=k==="soil"?"#debc8b":"#c7d393";c.lineWidth=2;
   c.beginPath();c.ellipse(0,0,15,6,0,0,Math.PI*2);c.fill();c.stroke();
   if(k!=="soil")for(let i=0;i<6;i++){
    const x=(i%3-1)*8+Math.sin(t*2.9+i)*2,y=-8-((i*13)%4)*3;
    c.strokeStyle="#799958";c.beginPath();c.moveTo(x*.7,-1);c.lineTo(x,y);c.stroke();
    c.fillStyle=petal[i%3];c.beginPath();c.arc(x,y,2.8,0,Math.PI*2);c.fill();
    if(k==="bloom"&&i<3){const a=t*2.9+i*2.3;c.fillStyle="#ffefb3";c.fillRect(x+Math.sin(a)*11,y-7+Math.cos(a)*6,3,2);}
   }else{
    c.strokeStyle="#fed49f";c.beginPath();c.moveTo(-6,-4);c.lineTo(0,-9);c.lineTo(6,-4);c.stroke();
   }
   if(dist(p,a)<128){
    const line=k==="flower"?(o.en?"Brush past the seed heads":"花にふれて種を運ぶ"):k==="soil"?(o.en?"Bare soil":"種を落とす土"):null;
    if(line){c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#27261b";c.lineWidth=4;c.fillStyle="#fff0b5";c.strokeText(line,0,-24);c.fillText(line,0,-24);}
   }
   c.restore();
  }
  if(s?.mode==="carry"){
   const q=o.project(p.x,p.y,15);if(!q)return;
   c.fillStyle=petal[s.fuss>.4?1:0];
   for(let i=0;i<(s.used.some(Boolean)?2:4);i++){const a=t*3+i*1.6;c.fillRect(q.x+Math.sin(a)*13,q.y-4+Math.cos(a)*6,3,2);}
  }
 }
 function map(c,X,Y,p,t,o){
  for(const [a,k] of markers(p,t,o)){c.fillStyle=k==="bloom"?"#cceca4":k==="soil"?"#e7b67d":"#ffedaa";c.fillRect(X(a[0])-2,Y(a[1])-2,5,5);}
 }
 function bloomBeds(p,t,o){
  const s=states.get(p);return s?.mode==="done"&&s.until>t&&ready(p,t,o)?points(o).slice(1):[];
 }
 window.WildMeadowSeed={near,tick,draw,map,points,bloomBeds};
})();
