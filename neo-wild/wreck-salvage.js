/* WR-21: salvage at the offshore wrecks and return it to a dry beach. */
(function(root){"use strict";
const SITES=Object.freeze([
 Object.freeze({key:"westWreck",x:3380,y:7885,offset:-75,name:"西沖の航海日誌",nameEn:"West ship’s log",xp:16}),
 Object.freeze({key:"eastWreck",x:9635,y:7920,offset:76,name:"東沖の信号灯",nameEn:"East signal lantern",xp:22}),
]);
const known=new Set(SITES.map(s=>s.key));let claimed=new Set(),cargo=null,dropped=null;
function restore(payload){claimed=new Set(Array.isArray(payload)?payload.slice(0,16).filter(k=>known.has(k)):[]);cargo=null;dropped=null;}
function snapshot(){return [...claimed];}
function validP(P){return !!P&&P.hp>0&&P.type!=="carp"&&!P.flying&&!P._ufoAbducting&&!P._ufoAbducted&&!(P.jumpHeight>18)&&!(P.groundZ>8)&&!root.WildTornado?.captured(P);}
function distance(P,q){return Math.hypot(P.x-q.x,P.y-q.y);}
function point(s){return {x:s.x+s.offset,y:s.y};}
function notice(cb,site,action,english){
 const name=english?site.nameEn:site.name;
 if(action==="found")cb?.(english?name+" aboard. Bring it to dry sand.":name+"を発見！ 砂浜まで運ぼう","found",site);
 if(action==="lost")cb?.(english?"Salvage dropped! Recover it from the floating marker.":"積荷を落とした！ 水面の目印から拾い直せる","lost",site);
 if(action==="land")cb?.(english?name+" recovered! +"+site.xp+" XP":name+"を回収！ 経験値 +"+site.xp,"land",site);
}
function drop(P,elapsed,cb,english){
 if(!cargo||cargo.owner!==P)return false;
 const site=cargo.site,c=root.WildCoast;
 dropped=c?.depth(P.x,P.y)>.16&&!c?.blocked(P.x,P.y,9)?{site,x:P.x,y:P.y,until:elapsed+24,ready:elapsed+1.25}:null;
 cargo=null;notice(cb,site,"lost",english);return true;
}
function tick(P,elapsed,{lineBlocked=()=>false,onNotice,onReward,english=false}={}){
 const c=root.WildCoast;if(!c)return;
 if(dropped&&elapsed>=dropped.until)dropped=null;
 if(cargo&&cargo.owner!==P){cargo=null;dropped=null;}
 if(!validP(P)){if(cargo&&(P?.hp<=0||P?._ufoAbducted||P?._ufoAbducting)){cargo=null;dropped=null;}return;}
 const area=c.area(P.x,P.y),dep=c.depth(P.x,P.y);
 if(cargo){
  if(area==="beach"&&dep===0&&!c.blocked(P.x,P.y,P.r||16)){
   const {site}=cargo;cargo=null;dropped=null;claimed.add(site.key);
   notice(onNotice,site,"land",english);onReward?.(site);
  }
  return;
 }
 if(dep<.18)return;
 for(const s of SITES){if(claimed.has(s.key))continue;
  const floating=dropped?.site===s?dropped:null, target=floating||point(s);
  if((floating&&elapsed<floating.ready)||distance(P,target)>57||lineBlocked(P,target))continue;
  dropped=null;cargo={site:s,owner:P};notice(onNotice,s,"found",english);return;
 }
}
function burden(P){return cargo?.owner===P ? .90 : 1;}
function render(ctx,P,{project,width,height,elapsed,english=false}){
 if(!validP(P))return;
 const draw=(q,above,title,shade)=>{
  const p=project(q.x,q.y,above);
  if(!p||p.x<18||p.y<30||p.x>width-18||p.y>height-23)return;
  const a=Math.sin(elapsed*4)*2;
  ctx.save();ctx.lineWidth=2;ctx.strokeStyle=shade;ctx.fillStyle="rgba(11,33,42,.92)";
  ctx.beginPath();ctx.moveTo(p.x,p.y-10+a);ctx.lineTo(p.x+8,p.y+a);ctx.lineTo(p.x,p.y+8+a);ctx.lineTo(p.x-8,p.y+a);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.textAlign="center";ctx.font="700 11px sans-serif";ctx.strokeStyle="#102530";ctx.lineWidth=3;ctx.strokeText(title,p.x,p.y-15+a,173);ctx.fillStyle=shade;ctx.fillText(title,p.x,p.y-15+a,173);ctx.restore();
 };
 if(cargo?.owner===P){draw(P,56,english?"Bring cargo to dry sand":"積荷を砂浜へ","#ffe6a5");return;}
 for(const s of SITES){if(claimed.has(s.key))continue;const pos=dropped?.site===s?dropped:point(s);if(distance(P,pos)<320)draw(pos,39,english?s.nameEn:s.name,"#ffda83");}
}
root.WildWreckSalvage=Object.freeze({restore,snapshot,burden,tick,drop,render,SITES});
})(typeof window!=="undefined"?window:globalThis);
