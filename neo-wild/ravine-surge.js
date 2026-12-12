(() => {
 "use strict";
 const passage=new WeakMap();
 const species=new Set(["cat","dog","fox","wolf","deer","boar","tanuki","badger","serow","blackBear","otter"]);
 const terrain=()=>window.WildMountain?.gorge;
 function route(g){const y=g.bridgeY,x=g.xAt(y);return {x,y};}
 function local(p,g){return p&&Math.abs(p.x-g.x)<385&&Math.abs(p.y-g.y)<220;}
 function ready(p,t,o,g){
  return t>=120&&local(p,g)&&p.hp>0&&species.has(p.type)&&!o.closed&&o.rain;
 }
 function phase(t){const n=((t%8)+8)%8;return n<4.8?"calm":n<6.1?"warn":"surge";}
 function tick(p,t,dt,o){
  const geo=terrain();if(!p||!geo)return;
  const g=route(geo);
  let s=passage.get(p);
  if(!ready(p,t,o,g)||p.flying||p.jumpTime>0||p.fallTime>0||p.pounceTime>0){
   if(s?.side)passage.set(p,{until:s.until||0});return;
  }
  if(s?.until>t)return;
  const dx=p.x-g.x,dy=p.y-g.y;
  if(!s?.side&&Math.abs(dx)>94&&Math.abs(dx)<158&&Math.abs(dy)<72&&o.clear(g.x,g.y)){
   passage.set(p,{side:Math.sign(dx),at:t,last:null,until:0,wet:false,entered:false});return;
  }
  if(!s?.side)return;
  if(t-s.at>30||dx*s.side>169||Math.abs(dy)>136){passage.delete(p);return;}
  const beat=phase(t);
  if(beat!==s.last&&beat!=="calm")o.signal(beat,[g.x,g.y]);
  s.last=beat;
  if(Math.abs(dx)<76&&Math.abs(dy)<115){
   s.entered=true;
   if(beat==="surge"){
    s.wet=true;
    o.move(p,0,76*dt);
    p.sp=Math.max(0,p.sp-10*dt);
   }
  }
  if(s.entered&&dx*s.side<-94&&o.clear(p.x,p.y)){
   passage.set(p,{until:t+(s.wet?18:60)});
   if(!s.wet){p.hunger=Math.min(100,p.hunger+18);p.sp=Math.min(p.maxSp||100,p.sp+26);}
   o.signal(s.wet?"wet":"finish",[p.x,p.y]);
  }
 }
 function draw(c,p,t,o){
  const geo=terrain();if(!geo)return;
  const g=route(geo);if(!ready(p,t,o,g))return;
  const beat=phase(t), color=beat==="calm"?"#91efd4":beat==="warn"?"#ffd07f":"#d1f5ff";
  c.save();c.strokeStyle=color;c.fillStyle=color;
  for(const dx of [-118,118]){
   const a=o.project(g.x+dx,g.y,9);if(!a||a.x<0||a.y<0||a.x>o.width||a.y>o.height)continue;
   c.lineWidth=2;c.beginPath();c.ellipse(a.x,a.y,13,5,0,0,Math.PI*2);c.stroke();
   c.font="bold 12px sans-serif";c.textAlign="center";c.strokeStyle="#152c32";c.lineWidth=4;
   const words=beat==="calm"?(o.en?"Clear to cross":"今なら渡れる"):beat==="warn"?(o.en?"Water rising":"水がせまる"):(o.en?"Stay off the bridge":"水が引くまで待つ");
   c.strokeText(words,a.x,a.y-15);c.fillText(words,a.x,a.y-15);c.strokeStyle=color;
  }
  if(beat!=="calm")for(let i=0;i<7;i++){
   const y=g.y-89+((t*(beat==="surge"?88:38)+i*28)%178);
   const a=o.project(g.x-24,y,10),b=o.project(g.x+24,y+17,10);if(!a||!b)continue;
   c.globalAlpha=beat==="surge"?.84:.47;c.lineWidth=beat==="surge"?3.3:1.6;
   c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2-6,(a.y+b.y)/2+8,b.x,b.y);c.stroke();
  }
  c.restore();
 }
 function map(c,X,Y,p,t,o){
  const geo=terrain();if(!geo)return;
  const g=route(geo);if(!ready(p,t,o,g))return;
  c.fillStyle=phase(t)==="calm"?"#91efd4":"#ffd07f";
  c.fillRect(X(g.x)-3,Y(g.y)-3,6,6);
 }
 window.WildRavineSurge={tick,draw,map,phase};
})();
