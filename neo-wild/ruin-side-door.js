(() => {
"use strict";
const bx=2570,by=705,half=44,wall=15;
let states=new WeakMap();
const isShop=b=>b?.interior&&b.x===bx&&b.y===by;
const near=p=>p&&p.x>bx+100&&p.x<bx+560&&p.y>by-180&&p.y<by+420;
const center=b=>({x:b.x+b.w,y:b.y+b.h*.81});
const opened=b=>states.has(b);
function eastWalls(b){
 const x=b.x+b.w-wall;
 if(!opened(b))return [{x,y:b.y,w:wall,h:b.h}];
 const y=center(b).y,upper=y-half,lower=y+half;
 return [{x,y:b.y,w:wall,h:upper-b.y},{x,y:lower,w:wall,h:b.y+b.h-lower}];
}
function site(o){return o.buildings.find(isShop);}
function thresholds(b){
 const q=center(b);return {q,in:{x:q.x-68,y:q.y},out:{x:q.x+63,y:q.y}};
}
function activate(p,time,o){
 if(!near(p)||o.closed||time<120||p.hp<=0||p.flying||p.jumpTime||p.pounceTime||p.fallTime||p.groundZ>14)return false;
 const b=site(o);if(!b||opened(b))return false;
 const t=thresholds(b);
 if(p.x>t.q.x-wall-8||Math.hypot(p.x-t.in.x,p.y-t.in.y)>41||!o.visible(p,t.in))return false;
 if(!o.clear(t.in,p)||!o.clear(t.out,p)){o.signal("jam",t.q);return true;}
 states.set(b,time);
 o.signal("open",t.q);
 return true;
}
function crossedOutside(p,b){
 if(!opened(b))return false;
 const q=center(b);
 return p.x>=q.x+19&&p.x<=q.x+105&&Math.abs(p.y-q.y)<=half+3;
}
function draw(c,p,time,o){
 if(!near(p)||o.closed||time<120)return;
 const b=site(o);if(!b)return;
 const {q}=thresholds(b),open=opened(b),inside=p.x<q.x-wall&&p.x>b.x&&p.y>b.y&&p.y<b.y+b.h;
 for(const side of [-1,1]){
  const at=o.project(q.x-7,q.y+side*half,1),up=o.project(q.x-7,q.y+side*half,open?25:45);
  if(!at||!up||at.x< -30||at.x>o.width+30||at.y< -30||at.y>o.height+30)continue;
  c.save();c.beginPath();c.moveTo(at.x,at.y);c.lineTo(up.x,up.y);c.lineWidth=5;c.strokeStyle=open?"#b0f2c9":"#ffc489";c.stroke();
  c.fillStyle=open?"#dafbdd":"#ffe3a7";c.fillRect(up.x-3,up.y-4,6,6);c.restore();
 }
 const marker=o.project(q.x,q.y,15);if(!marker||marker.x<0||marker.y<15||marker.x>o.width||marker.y>o.height||Math.hypot(p.x-q.x,p.y-q.y)>170||(!open&&!inside))return;
 c.save();c.textAlign="center";c.font="bold 13px sans-serif";c.strokeStyle="#162720";c.fillStyle=open?"#c7f8dc":"#ffd8a1";c.lineWidth=4;
 const label=open?(o.en?"Side alley open":"脇道が開いた"):(o.en?"Hold Action: unbar the door":"長押し：かんぬきを外す");
 c.strokeText(label,marker.x,marker.y-25);c.fillText(label,marker.x,marker.y-25);
 if(open&&time-states.get(b)<.9){
  const f=(time-states.get(b))/.9;c.beginPath();c.ellipse(marker.x,marker.y+8,8+f*30,4+f*12,0,0,Math.PI*2);
  c.globalAlpha=(1-f)*.7;c.lineWidth=2;c.strokeStyle="#d5daba";c.stroke();
 }
 c.restore();
}
function map(c,X,Y,p,time,o){
 if(!near(p)||o.closed||time<120)return;
 const b=site(o);if(!opened(b))return;
 const {q}=thresholds(b);c.fillStyle="#a5efc1";c.fillRect(X(q.x)-2,Y(q.y)-2,5,5);
}
window.WildRuinSideDoor={activate,eastWalls,crossedOutside,opened,isShop,center,draw,map,near,reset:()=>{states=new WeakMap();}};
})();
