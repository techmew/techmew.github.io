/* Shore rescue: lead stranded seabirds from rough water back to dry sand. */
(function(root){"use strict";
const sites=Object.freeze([
 Object.freeze({id:"westGull",x:4210,out:470,xp:14}),
 Object.freeze({id:"eastGull",x:8600,out:600,xp:19})
]);
const known=new Set(sites.map(s=>s.id));
let rescued=new Set(), follower=null, startledUntil=0;
function restore(v){rescued=new Set(Array.isArray(v)?v.slice(0,16).filter(x=>known.has(x)):[]);follower=null;startledUntil=0;}
function snapshot(){return [...rescued];}
function active(p){return p&&p.hp>0&&!p.flying&&!p._ufoAbducted&&!p._ufoAbducting&&!(p.jumpHeight>18)&&!(p.groundZ>8)&&!root.WildTornado?.captured(p);}
const pos=(c,s)=>({x:s.x,y:c.shore(s.x)+s.out});
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const say=(cb,key,en)=>{
 const ja={follow:"海鳥を見つけた！ 離れすぎず砂浜へ",panic:"海鳥が怯えた！ 近くで追いつくのを待とう",lost:"海鳥とはぐれた。元の場所に戻った",safe:"海鳥を砂浜まで救助！"};
 const eng={follow:"Seabird found! Lead it to dry sand.",panic:"Bird startled! Stay close and let it catch up.",lost:"The bird went back to where you found it.",safe:"Seabird rescued on dry sand!"};
 cb?.((en?eng:ja)[key],key);
};
function scare(p,now,{onNotice,en=false}={}){
 if(follower?.owner!==p||now<startledUntil)return;
 startledUntil=now+2.25;say(onNotice,"panic",en);
}
function tick(p,now,dt,{onNotice,onReward,lineBlocked=()=>false,en=false}={}){
 const c=root.WildCoast;if(!c||!Number.isFinite(now))return;
 if(follower&&(follower.owner!==p||!p||p.hp<=0||p._ufoAbducted||p._ufoAbducting)){follower=null;startledUntil=0;}
 if(!active(p))return;
 if(follower){
  const f=follower,dist=d(p,f);
  if(dist>205){follower=null;startledUntil=now+1;say(onNotice,"lost",en);return;}
  if(now<startledUntil)return;
  if(dist>22&&!lineBlocked(f,p)){
   // Do not walk the bird through port walls, or tunnel on a delayed frame.
   const step=Math.min(dist-22,68*Math.min(.08,Math.max(0,Number(dt)||0)));
   const x=f.x+(p.x-f.x)*step/dist,y=f.y+(p.y-f.y)*step/dist;
   if(c.area(x,y)!=="port"&&!c.blocked(x,y,8)){f.x=x;f.y=y;}
  }
  if(dist<57&&c.area(p.x,p.y)==="beach"&&p.y<c.shore(p.x)&&c.area(f.x,f.y)==="beach"&&f.y<c.shore(f.x)){
   rescued.add(f.site.id);follower=null;startledUntil=0;say(onNotice,"safe",en);onReward?.(f.site);
  }
  return;
 }
 if(now<startledUntil||p.y<c.START||c.depth(p.x,p.y)<.25)return;
 for(const s of sites){
  if(rescued.has(s.id)||Math.abs(s.x-p.x)>60)continue;
  const point=pos(c,s);
  if(d(p,point)<=56&&!lineBlocked(p,point)){
   follower={...point,owner:p,site:s};say(onNotice,"follow",en);return;
  }
 }
}
function render(ctx,p,{project,width,height,elapsed,en=false}){
 const c=root.WildCoast;if(!active(p)||!c||p.y<c.START-100)return;
 const draw=(point,name,isFollowing)=>{
  const pt=project(point.x,point.y,13);
  if(!pt||pt.x<18||pt.y<40||pt.x>width-18||pt.y>height-15)return;
  const x=pt.x,y=pt.y+Math.sin(elapsed*5)*1.5,alarm=isFollowing&&elapsed<startledUntil;
  ctx.save();
  ctx.fillStyle="#143441";ctx.beginPath();ctx.ellipse(x,y+5,11,4,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#e8e0cd";ctx.beginPath();ctx.ellipse(x-1,y,7,4.5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#ffedc5";ctx.beginPath();ctx.arc(x+4,y-4,3.6,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#ff9b57";ctx.fillRect(x+7,y-4,4,2);
  ctx.fillStyle="#263541";ctx.fillRect(x+5,y-5,1.4,1.4);
  ctx.textAlign="center";ctx.font="700 11px sans-serif";ctx.strokeStyle="#15252c";ctx.lineWidth=3;
  ctx.strokeText(name,x,y-16,150);ctx.fillStyle=alarm?"#ffb394":"#a5f3d6";ctx.fillText(name,x,y-16,150);ctx.restore();
 };
 if(follower?.owner===p){
  if(d(p,follower)<230)draw(follower,elapsed<startledUntil?(en?"Wait for the bird":"海鳥を待とう"):(en?"Lead to dry sand":"砂浜へ誘導"),true);
  return;
 }
 for(const s of sites){
  if(rescued.has(s.id)||Math.abs(p.x-s.x)>340)continue;
  const point=pos(c,s);
  if(d(p,point)<340)draw(point,en?"Stranded seabird":"取り残された海鳥",false);
 }
}
root.WildShoreRescue=Object.freeze({sites,restore,snapshot,tick,scare,render});
})(typeof window!=="undefined"?window:globalThis);
