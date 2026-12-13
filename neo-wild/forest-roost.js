(()=>{
 "use strict";
 const memo=new WeakMap(), states=new WeakMap(), duration=3.2;
 const near=p=>p&&p.x>8840&&p.x<9600&&p.y>3080&&p.y<4430;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function survey(p,o){
  const old=memo.get(p);if(old?.radius===p.r)return old.value;
  let value=null;
  for(const x of [9290,9250,9330,9210,9370,9170]){
   const y=o.center(x),paths=[];
   for(const sign of [-1,1])for(const off of [58,80,104,124]){
    const path=[{x:x-126,y},{x:x-71,y:y+off*sign},{x:x+71,y:y+off*sign},{x:x+126,y}];
    if(!path.every((b,i)=>{
     const a=path[Math.max(0,i-1)],n=Math.max(1,Math.ceil(dist(a,b)/9));
     for(let j=0;j<=n;j++)if(!o.clear(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n,p.r))return false;
     return true;
    }))continue;
    paths.push({path,roost:{x,y:y+off*sign},sign});break;
   }
   if(paths.length===2){value=paths;break;}
  }
  memo.set(p,{radius:p.r,value});return value;
 }
 const enabled=(p,o)=>near(p)&&!o.closed&&p.hp>0&&p.type!=="carp"&&!p.flying;
 function tick(p,t,o){
  if(!enabled(p,o))return;
  const choices=survey(p,o);if(!choices)return;
  let book=states.get(p);if(!book){book=new Map();states.set(p,book);}
  for(const side of choices){
   if(dist(p,side.roost)>260)continue;
   const prev=book.get(side.sign);
   if(prev?.check>t)continue;
   const danger=o.predators().filter(e=>dist(e,side.roost)<=59).sort((a,b)=>dist(a,side.roost)-dist(b,side.roost))[0];
   if(!danger){book.set(side.sign,{...prev,at:prev?.at??-1e9,present:false,check:t+.22});continue;}
   if(prev&&(prev.present||t-prev.at<11)){prev.check=t+.24;continue;}
   const start={...side.roost};book.set(side.sign,{at:t,present:true,check:t+.24,direction:Math.sign(start.x-danger.x)||side.sign});
   o.wing(start);
  }
 }
 function marker(c,X,Y,t,side,st){
  c.fillStyle=st&&t-st.at<duration?"#f2b47f":"#789986";
  const {x,y}=side.roost;
  c.fillRect(X(x)-2,Y(y)-2,4,4);
 }
 function map(c,X,Y,p,t,o){
  if(!enabled(p,o))return;
  for(const side of survey(p,o)||[])marker(c,X,Y,t,side,states.get(p)?.get(side.sign));
 }
 function draw(c,p,t,o){
  if(!enabled(p,o))return;
  const project=(x,y,z)=>{const a=o.project(x,y,z);return a&&a.x>=-36&&a.x<=o.width+36&&a.y>=-36&&a.y<=o.height+36?a:null;};
  for(const side of survey(p,o)||[]){
   const a=side.roost,st=states.get(p)?.get(side.sign),age=t-(st?.at??-1e9);
   for(const g of side.path.slice(1,-1)){
    const w=project(g.x,g.y,2);if(!w)continue;
    c.fillStyle="#99ad89";c.fillRect(w.x-3,w.y-2,6,3);
   }
   const base=project(a.x,a.y,0);
   if(base){c.fillStyle="#1b241d";c.beginPath();c.ellipse(base.x,base.y,16,6,0,0,Math.PI*2);c.fill();
    c.strokeStyle="#74664d";c.lineWidth=2;c.beginPath();c.moveTo(base.x-10,base.y);c.lineTo(base.x,base.y-12);c.lineTo(base.x+14,base.y-9);c.stroke();}
   if(age>=0&&age<duration){
    c.save();c.globalAlpha=Math.min(1,(duration-age)*2);
    for(let i=0;i<3;i++){
     const f=age-i*.12;if(f<0)continue;
     const wing=.43+Math.sin(f*20+i)*.60;
     const w=project(a.x+st.direction*f*(45+i*9),a.y+side.sign*f*(19+i*10),13+f*(35+i*9));if(!w)continue;
     c.save();c.translate(w.x,w.y);c.strokeStyle="#d5c6a6";c.lineWidth=1.1;
     c.fillStyle="#151b23";c.beginPath();c.moveTo(-12,-8*wing);c.lineTo(-4,-5);c.lineTo(0,-1);c.lineTo(5,-5);c.lineTo(13,-8*wing);c.lineTo(7,3);c.lineTo(0,5);c.lineTo(-7,3);c.closePath();c.fill();c.stroke();c.restore();
    }
    c.restore();
   }else if(base)for(const i of [-1,1]){c.fillStyle="#212833";c.fillRect(base.x+i*8-3,base.y-10,7,5);c.fillStyle="#d6bea1";c.fillRect(base.x+i*8+3,base.y-11,2,2);}
  }
 }
 window.WildForestRoost={near,survey,tick,draw,map};
})();
