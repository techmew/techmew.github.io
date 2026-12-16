/* WILD RECLAIM | the end of the world: mandatory encounter at YEAR 100.
 * Six-stage urban predator. Existing world-state key remains backward compatible.
 */
(()=>{"use strict";
const KEY="wild-reclaim-world-end-v1",TYPE="worldEnd",SPAWN_YEAR=100,RADIUS=345;
let warningAt=-1000;
const en=()=>window.WildI18n?.locale==="en";
const GATES=[0,1,3,6,10,15],NAMES=["単眼のウニ","車を喰う","廃屋を裂く","街喰い","腕脚の発生","コノヨノオワリ"];
function diet(s){
 const raw=Array.isArray(s?.eaten)?s.eaten:[];
 return [...new Set(raw.filter(k=>typeof k==="string"&&/^(?:b|p):\d{1,5}:[-\d]+:[-\d]+$/.test(k)))].slice(0,16);
}
function growth(s){const score=diet(s).reduce((n,k)=>n+(k[0]==="b"?3:1),0);return GATES.reduce((n,t,i)=>score>=t?i:n,0)}
function foodKey(o,building){
 if(!Number.isInteger(o?.seed)||!Number.isFinite(o.x)||!Number.isFinite(o.y))return "";
 return (building?"b":"p")+":"+o.seed+":"+Math.round(o.x)+":"+Math.round(o.y);
}
function selectFood(m,items,used,phase){
 return items.filter(f=>!used.has(f.key)&&(phase<2?f.kind!=="building":true)&&
   Math.hypot(f.x-m.x,f.y-m.y)<(phase<2?1060:1290))
  .map(f=>[f,Math.hypot(f.x-m.x,f.y-m.y)+(phase>=2&&f.kind!=="building"?420:0)])
  .sort((a,b)=>a[1]-b[1]||a[0].key.localeCompare(b[0].key))[0]?.[0]||null;
}
const validPos=(x,y,w)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=RADIUS&&x<=w.w-RADIUS&&y>=RADIUS&&y<=w.h-RADIUS;
function read(){
 try{
  const raw=localStorage.getItem(KEY);
  if(!raw)return {version:1,stage:"dormant"};
  const s=JSON.parse(raw);
  if(s?.version!==1||!["dormant","active","defeated"].includes(s.stage))throw Error("stage");
  if(s.stage!=="dormant"&&(!Number.isFinite(s.x)||!Number.isFinite(s.y)||
   !Number.isFinite(s.year)||s.year<SPAWN_YEAR))throw Error("position");
  return s;
 }catch(_){return {version:1,stage:"corrupt"}}
}
function persist(s){
 const raw=JSON.stringify(s);
 try{localStorage.setItem(KEY,raw);return localStorage.getItem(KEY)===raw}catch(_){return false}
}
function findSpawn(P,WORLD,blocked,food=[]){
 let nearest=null,best=null,bestScore=-Infinity;
 const preferred=Math.atan2(P.y-WORLD.h*.50,P.x-WORLD.w*.52);
 // Search the existing connected world, not a new level or a teleport map.
 for(const radius of [850,1100,1450,1900]){
  for(let i=0;i<16;i++){
   const a=preferred+i*Math.PI/8,x=Math.max(RADIUS+40,Math.min(WORLD.w-RADIUS-40,P.x+Math.cos(a)*radius));
   const y=Math.max(RADIUS+40,Math.min(WORLD.h-RADIUS-40,P.y+Math.sin(a)*radius));
   if(Math.hypot(x-P.x,y-P.y)<520||blocked?.(x,y,75))continue;
   if(!food.length)return {x,y};
   nearest??={x,y};
   let street=0,structures=0;
   for(const f of food){const dist=Math.hypot(x-f.x,y-f.y);
    if(f.kind!=="building"&&dist<1060)street++;
    else if(f.kind==="building"&&dist<1290)structures++;
   }
   const score=4*Math.min(street,3)+2*Math.min(structures,5)-radius*.001;
   if(score>bestScore){best={x,y};bestScore=score;}
  }
 }
 if(best||nearest)return best||nearest;
 return {x:Math.max(RADIUS+40,Math.min(WORLD.w-RADIUS-40,P.x+800)),y:Math.max(RADIUS+40,Math.min(WORLD.h-RADIUS-40,P.y+480))};
}
// Three readable, avoidable attack layouts. Pure runtime state: no save schema changes.
function planStrikes(mob,player,WORLD){
 const phase=Math.max(0,Math.floor(Number(mob.worldEndStrikeCount)||0))%3;
 const baseX=player.x+(Number(player.vx)||0)*.18;
 const baseY=player.y+(Number(player.vy)||0)*.18;
 const angle=Math.atan2(player.y-mob.y,player.x-mob.x);
 const sideX=-Math.sin(angle),sideY=Math.cos(angle);
 const point=(offset,radius)=>{
  const margin=radius+12;
  return {x:Math.max(margin,Math.min(WORLD.w-margin,baseX+sideX*offset)),
   y:Math.max(margin,Math.min(WORLD.h-margin,baseY+sideY*offset)),radius};
 };
 const offsets=phase===0?[[0,190]]:phase===1?[[0,148],[320,148]]:[[0,122],[-270,122],[270,122]];
 const form=Math.min(5,Math.max(0,Number(mob.worldEndForm)||0));
 const baseDamage=Math.max(28,Math.min(64,32+form*3+Math.floor(Number(mob.worldEndStrikeCount)||0)*2));
 return {phase,threats:offsets.map(([offset,radius])=>({...point(offset,radius),damage:phase===0?baseDamage:Math.round(baseDamage*.9)}))};
}
function makeMob(state){
 const hp=Math.max(1,Math.min(5000,Math.round(Number(state.hp)||3600)));
 return {type:TYPE,x:state.x,y:state.y,r:RADIUS, hp,maxHp:3600,
  color:"#09090c",belly:"#15121d",vx:0,vy:0,dir:0,step:0,swing:0,attack:0,
  wander:0,flash:0,stun:0,windup:0,windupTotal:0,alert:0,search:0,
  flee:0,fleeEnergy:1,evadeTime:0,evadeCooldown:0,escapeTimer:0,
  strongBoss:true,worldEndBoss:true,worldEndCooldown:3.5,worldEndCharge:0,
  worldEndTargetX:null,worldEndTargetY:null,worldEndStrikeCount:0,
  worldEndAttackPhase:0,worldEndThreats:[],worldEndForm:growth(state),worldEndFeedDelay:7,worldEndFeeding:null,
  bossBalanceVersion:2,poise:0,poiseLastAt:0,guardBreakUntil:0};
}
function tick({P,mobs,year,elapsed,dt=0,WORLD,collides,notify,onSpawn,onImpact,onConsume,food=[],paused=false}){
 if(paused||!P||year<SPAWN_YEAR)return false;
 let state=read();
 if(state.stage==="corrupt"){
  if(elapsed-warningAt>35){warningAt=elapsed;notify?.("100年のボス記録が破損しています。JSONバックアップを保護してください")}
  return false;
 }
 if(state.stage==="defeated")return false;
 if(state.stage==="dormant"){
  const site=findSpawn(P,WORLD,collides,food);
  state={version:1,stage:"active",year:SPAWN_YEAR,x:site.x,y:site.y,hp:3600,updatedAt:Date.now()};
  // Irreversible event is stored before any NPC enters the live simulation.
  if(!persist(state)){
   if(elapsed-warningAt>35){warningAt=elapsed;notify?.("100年ボスの出現記録を保存できません。ブラウザの容量を確認してください")}
   return false;
  }
  onSpawn?.(state);notify?.("世界100年。この世の終わりが目覚めた。討伐が最終目標",6);
 }
 let mob=mobs.find(m=>m?.type===TYPE&&m.hp>0);
 if(!mob){
  // Reserve a live slot at YEAR 100 even if ordinary wildlife hit the cap.
  // Never evict owned, released, companion or existing boss individuals.
  if(mobs.length>=119){
   const expendable=mobs.filter(m=>m&&m.hp>0&&m.type!==TYPE&&
    !m.strongBoss&&!m.worldEndBoss&&!m.companion&&!m.squadIndividualId&&
    !m.bossIndividualId&&!m.releasedIndividualId)
    .sort((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)-Math.hypot(a.x-P.x,a.y-P.y));
   while(mobs.length>=119&&expendable.length){
    const old=expendable.shift(),index=mobs.indexOf(old);
    if(index>=0)mobs.splice(index,1);
   }
  }
  if(mobs.length>=119){
   if(elapsed-warningAt>35){warningAt=elapsed;notify?.("最終ボスの出現枠を確保できません。近くの野生動物を減らしてください")}
   return false;
  }
  mob=makeMob(state);mobs.push(mob);
 }
 // A newer, separately persisted boss HP wins over an old autosave snapshot.
 // The final boss never heals when a stale checkpoint is loaded.
 if(state.stage==="active"&&Number.isFinite(state.hp)&&state.hp>0&&mob.hp>state.hp)mob.hp=state.hp;
 if(mob.hp<=0)return false;
 mob.worldEndBoss=true;mob.strongBoss=true;mob.r=RADIUS;
 mob.worldEndCooldown=Math.max(0,Number(mob.worldEndCooldown)||0);
 mob.worldEndCharge=Math.max(0,Number(mob.worldEndCharge)||0);
 mob.worldEndStrikeCount=Math.max(0,Math.floor(Number(mob.worldEndStrikeCount)||0));
 const delta=Math.max(0,Math.min(.05,Number(dt)||0));
 const distance=Math.hypot(P.x-mob.x,P.y-mob.y),dir=Math.atan2(P.y-mob.y,P.x-mob.x);
 mob.worldEndOpening=Math.max(0,(Number(mob.worldEndOpening)||0)-delta);
 mob.dir=dir;
 // Terrifyingly slow; never teleport into the player's den or chase through walls.
 if(mob.worldEndOpening===0&&distance>RADIUS+120&&distance<1900){
  const step=19*delta;
  const x=mob.x+Math.cos(dir)*step,y=mob.y+Math.sin(dir)*step;
  if(validPos(x,y,WORLD)&&!collides?.(x,y,75)){
   mob.vx=delta>0?(x-mob.x)/delta:0;mob.vy=delta>0?(y-mob.y)/delta:0;mob.x=x;mob.y=y;
  }else{mob.vx=0;mob.vy=0}
 }else{mob.vx=0;mob.vy=0}
 const eaten=diet(state),form=growth(state);
 mob.worldEndForm=form;
 mob.worldEndFeedDelay=Math.max(0,(mob.worldEndFeedDelay??7)-delta);
 if(mob.worldEndFeeding){
  const f=mob.worldEndFeeding;
  f.left=Math.max(0,f.left-delta);
  if(mob.hp<=f.hp-Math.max(12,Math.round(mob.maxHp*.004))){
   mob.worldEndFeeding=null;mob.worldEndFeedDelay=8;mob.worldEndOpening=2.4;
   notify?.(en()?"Feeding interrupted! The central eye is open.":"吸収を止めた！ 単眼が開いた",2.4);
  }else if(f.left===0){
   const next={...state,hp:mob.hp,x:mob.x,y:mob.y,eaten:[...eaten,f.key],updatedAt:Date.now()};
   if(persist(next)){
    state=next;mob.worldEndForm=growth(next);onConsume?.(f,next);
    if(mob.worldEndForm!==form)notify?.(en()?"WORLD END · FORM "+(mob.worldEndForm+1):"第"+(mob.worldEndForm+1)+"形態："+NAMES[mob.worldEndForm],3.4);
   }
   mob.worldEndFeeding=null;mob.worldEndFeedDelay=7;
  }
  return true;
 }
 if(food.length&&form<5&&eaten.length<16&&distance<1320&&mob.worldEndFeedDelay===0&&
    mob.worldEndCharge===0&&mob.worldEndOpening===0&&mob.worldEndCooldown>0){
  const f=selectFood(mob,food,new Set(eaten),form);
  if(f){mob.worldEndFeeding={...f,left:3,total:3,hp:mob.hp};
   notify?.(en()?"Feeding! Strike before it grows.":f.kind==="building"?"建物を吸収している！ 今のうちに攻撃":"路上の物を吸収している！ 今のうちに攻撃",3);return true;}
 }
 if(mob.worldEndCharge>0){
  mob.worldEndCharge=Math.max(0,mob.worldEndCharge-delta);
  if(mob.worldEndCharge===0){
   // Every drawn warning is also a real collision target; overlapping hits
   // cannot stack because game.js applies its existing invulnerability window.
   const attacks=Array.isArray(mob.worldEndThreats)&&mob.worldEndThreats.length?
    mob.worldEndThreats:[{x:mob.worldEndTargetX,y:mob.worldEndTargetY,radius:190,damage:32}];
   const dodged=attacks.every(t=>Math.hypot(P.x-t.x,P.y-t.y)>t.radius+(P.r||0));
   for(const impact of attacks)onImpact?.(mob,impact);
   if(dodged){
    mob.worldEndOpening=2.4;
    notify?.("触手が地面に刺さった！ 反撃ダメージ＋35％",2.4);
   }
   mob.worldEndThreats=[];
   mob.worldEndCooldown=4.7;mob.worldEndStrikeCount++;
  }
 }else if(mob.worldEndCooldown>0)mob.worldEndCooldown=Math.max(0,mob.worldEndCooldown-delta);
 else if(distance<1080){
  mob.worldEndCharge=2.2;
  const attack=planStrikes(mob,P,WORLD);
  mob.worldEndAttackPhase=attack.phase;
  mob.worldEndThreats=attack.threats;
  mob.worldEndTargetX=attack.threats[0].x;
  mob.worldEndTargetY=attack.threats[0].y;
  notify?.(["巨大触手の叩きつけ！ 円から離れろ",
   "二本の触手が落ちる！ 二つの円を避けろ",
   "八触手の三連衝撃！ 着弾地点から逃げろ"][attack.phase],2.2);
 }
 // Throttled independent HP persistence supports death/reload without a full autosave.
 if(!mob.worldEndSaveAt||elapsed-mob.worldEndSaveAt>=4){
  mob.worldEndSaveAt=elapsed;
  const ratio=Math.max(0,Math.min(1,mob.hp/mob.maxHp));
  if(Math.abs((state.hp||3600)-mob.hp)>=1||
     Math.hypot(state.x-mob.x,state.y-mob.y)>=8)
   persist({...state,x:mob.x,y:mob.y,hp:mob.hp,updatedAt:Date.now()});
 }
 return true;
}
function defeat(m,year){
 if(!m?.worldEndBoss||m.hp>0)return false;
 const current=read();
 if(current.stage==="defeated")return true;
 if(current.stage!=="active")return false;
 return persist({...current,stage:"defeated",hp:0,defeatedYear:year,updatedAt:Date.now()});
}
function chapter(state,year){
 if(!state||!Number.isFinite(year)||year<SPAWN_YEAR-1)return null;
 if(state.stage==="dormant"&&year===SPAWN_YEAR-1)return {kind:"omen"};
 if(state.stage==="active"&&year>=SPAWN_YEAR)return {kind:"hunt"};
 if(state.stage!=="defeated"||year<SPAWN_YEAR)return null;
 const fallen=diet(state);
 return {kind:"victory",year:Math.max(SPAWN_YEAR,Math.floor(Number(state.defeatedYear)||Number(state.year)||SPAWN_YEAR)),
  buildings:fallen.filter(k=>k.startsWith("b:")).length,props:fallen.filter(k=>k.startsWith("p:")).length};
}
function reset(){try{localStorage.removeItem(KEY);return localStorage.getItem(KEY)===null}catch(_){return false}}
function drawWarnings(ctx,mobs,elapsed){
 const feeding=mobs.find(m=>m?.worldEndFeeding&&m.hp>0);
 if(feeding){
  const f=feeding.worldEndFeeding,t=Math.max(0,Math.min(1,1-f.left/f.total));
  ctx.save();ctx.lineCap="round";
  for(let i=0;i<3;i++){
   const bend=Math.sin(elapsed*5+i*2)*36,dx=f.x-feeding.x,dy=f.y-feeding.y;
   ctx.beginPath();
   ctx.moveTo(feeding.x,feeding.y);ctx.quadraticCurveTo(feeding.x+dx*.54+bend,feeding.y+dy*.46-bend,f.x,f.y);
   ctx.strokeStyle=i%2?"#986481":"#36263f";ctx.lineWidth=8-i;ctx.stroke();
  }
  ctx.beginPath();ctx.arc(f.x,f.y,38+24*t,-Math.PI/2,-Math.PI/2+Math.PI*2*t);
  ctx.strokeStyle="#ffe3a8";ctx.lineWidth=5;ctx.stroke();ctx.restore();
 }
 const mob=mobs.find(m=>m?.worldEndBoss&&m.hp>0&&m.worldEndCharge>0);
 if(!mob)return;
 const threats=Array.isArray(mob.worldEndThreats)&&mob.worldEndThreats.length?
  mob.worldEndThreats:[{x:mob.worldEndTargetX,y:mob.worldEndTargetY,radius:190}];
 if(!threats.every(t=>Number.isFinite(t.x)&&Number.isFinite(t.y)&&Number.isFinite(t.radius)))return;
 const progress=Math.max(0,Math.min(1,1-mob.worldEndCharge/2.2));
 const pulse=.5+.5*Math.sin(elapsed*9);
 ctx.save();
 // Eight living tentacles reach from the original one-eyed colossus to the
 // marked impact zones, but actual damage remains constrained to those zones.
 for(let arm=0;arm<8;arm++){
  const a=arm*Math.PI/4+elapsed*.11,mark=threats[arm%threats.length];
  const sx=mob.x+Math.cos(a)*mob.r*.65,sy=mob.y+Math.sin(a)*mob.r*.65;
  ctx.beginPath();ctx.moveTo(sx,sy);
  ctx.bezierCurveTo(sx+Math.cos(a)*160,sy+Math.sin(a)*160,
   (sx+mark.x)*.5+Math.sin(elapsed*2+arm)*48,
   (sy+mark.y)*.5-Math.cos(elapsed*2+arm)*48,mark.x,mark.y);
  ctx.strokeStyle="rgba(36,12,45,"+(.38+.2*pulse).toFixed(3)+")";
  ctx.lineWidth=7-arm%3;ctx.stroke();
 }
 for(const mark of threats){
  ctx.beginPath();ctx.arc(mark.x,mark.y,mark.radius,0,Math.PI*2);
  ctx.fillStyle="rgba(160,27,35,"+(.07+progress*.15).toFixed(3)+")";ctx.fill();
  ctx.setLineDash([18,9]);ctx.strokeStyle="#ffad80";ctx.lineWidth=3.6;ctx.stroke();
  ctx.setLineDash([]);ctx.beginPath();
  ctx.arc(mark.x,mark.y,mark.radius+7,-Math.PI/2,-Math.PI/2+progress*Math.PI*2);
  ctx.strokeStyle="#ffe2b3";ctx.lineWidth=5;ctx.stroke();
 }
 ctx.restore();
}
window.WildWorldEnd=Object.freeze({KEY,TYPE,SPAWN_YEAR,RADIUS,read,persist,tick,defeat,chapter,reset,drawWarnings,makeMob,planStrikes,growth,diet,foodKey,selectFood});
})();