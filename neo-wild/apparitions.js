/* Possessions share the player's clock. Only the current spirit allocates effects. */
(()=>{
"use strict";
const specs={
 samurai:["落ち武者","敵に向くと居合",45,"#ffde92"],
 fire:["火消し","走って木の火を消す",36,"#80e9ff"],
 hunter:["猟師","獲物は金の足跡・危険は赤",40,"#ffdb71"],
 jizo:["身代わり地蔵","UFOの吸引を一度肩代わり",90,"#fec4b3"],
 drum:["祭囃子","隠れて静止すると退散",35,"#ffa975"],
 hair:["逆さ女","張った髪を□飛びつきで切る",30,"#dfa9eb"],
 chef:["飢えた料理人","肉のそばで○ 調理／長押し お供え",45,"#a5edb2"]
};
const ids=Object.keys(specs),key="wild-reclaim-apparitions-v1",dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let ink=null;
let ghost=null,nextYear=0,sightings=[],clock=0,owner=null,tracks=[],lastTracks=new WeakMap(),slash=null,beat=0,now=0,art=null;
function save(){try{localStorage.setItem(key,JSON.stringify({paceVersion:3,ghost,nextYear,sightings}))}catch{}}
try{const old=JSON.parse(localStorage.getItem(key)||"{}");nextYear=Number(old.nextYear)||0;sightings=(old.sightings||[]).slice(-18);if(specs[old.ghost?.kind])ghost=old.ghost}catch{}
function clearFx(){tracks=[];lastTracks=new WeakMap();slash=null;beat=0}
function summon(x,y,year=10,id){
 if(!Number.isFinite(x+y))return false;
 const kind=specs[id]?id:Math.random()<.005?"samurai":ids[1+Math.floor(Math.random()*6)];
 ghost={kind,x,y,stage:"wander",t:0,fear:0};nextYear=year+2;clock=0;save();return true;
}
function wild(m){return m&&m.hp>0&&!m.dead&&!m.companion&&!m.ownedId&&!m.squadIndividualId&&!m.releasedIndividualId&&!m.releasedId&&!m.wildReleaseId}
function lure(w,point){
 for(const m of w.mobs||[])if(wild(m)&&!w.isPrey?.(m)&&dist(point,m)<320){
  m.alert=4;m.lastX=point.x;m.lastY=point.y;m.search=2;
  m.decoyX=point.x;m.decoyY=point.y;m.decoyUntil=w.elapsed+1.3;
 }
}
function finish(w,message){w.P.spirit=null;tracks=[];w.notify?.(message)}
function possess(w,g,year){
 const p=w.P;p.spirit={kind:g.kind,left:specs[g.kind][2],x:p.x,y:p.y,pulse:0,quiet:0};
 sightings.push({kind:g.kind,year,x:Math.round(p.x),y:Math.round(p.y)});sightings=sightings.slice(-18);
 ghost=null;clock=0;clearFx();save();w.onPossession?.();w.notify?.(specs[g.kind][0]+"が憑依　"+specs[g.kind][1]);w.onEvent?.("ghost-possession",{year,kind:g.kind});
}
function stepHair(p,dx,dy){
 const s=p.spirit;if(s?.kind!=="hair"||!s.anchor)return null;
 const a=s.anchor,r=Math.max(s.radius,dist(a,p)),x=p.x+dx-a.x,y=p.y+dy-a.y,d=Math.hypot(x,y);
 return d>r?{dx:a.x+x*r/d-p.x,dy:a.y+y*r/d-p.y}:null;
}
function update(dt,w){
 const p=w.P,s=p.spirit,k=s.kind,moved=dist(p,s)>.05;
 s.left-=dt;s.pulse-=dt;if(s.wet)s.wet=Math.max(0,s.wet-dt);
 if(s.left<=0){finish(w,specs[k][0]+"が去った");return}
 if(k==="samurai"){
  if(s.pulse>0)return;s.pulse=.12;
  const front=m=>(m.x-p.x)*Math.cos(p.dir||0)+(m.y-p.y)*Math.sin(p.dir||0)>=dist(p,m)*.35;
  const targets=(w.mobs||[]).filter(m=>wild(m)&&!m.worldEndBoss&&m.type!=="worldEnd"&&dist(p,m)<115&&front(m)&&!w.lineBlocked?.(p,m));
  targets.sort((a,b)=>dist(p,a)-dist(p,b));
  let target=targets[0];if(target){target.hp=0;w.kill?.(target)}else target=w.slashCraft?.(front);
  if(target){slash={x:p.x,y:p.y,tx:target.x,ty:target.y,life:.85};w.sound?.("rake");finish(w,"落ち武者の居合が命中");}
 }else if(k==="hair"){
  if(!s.anchor&&s.pulse<=0){s.pulse=.35;s.anchor=w.anchor?.();if(s.anchor)s.radius=Math.max(42,dist(p,s.anchor)+12)}
  if(s.anchor){s.radius=Math.max(35,s.radius-dt*12);
   if((p.pounceTime>0||p.evadingPounce||p.dashTime>0||p.bellySlide>0)&&dist(p,s.anchor)>=s.radius-12){finish(w,"逆さ女の髪を断ち切った！");return}}
 }else if(k==="drum"){
  s.quiet=!moved&&(p.hidden||w.covered?.())?s.quiet+dt:0;
  if(s.quiet>=2){finish(w,"太鼓の音が止み、祭囃子が去った");return}
  if(moved&&s.pulse<=0){s.pulse=.55;beat=.52;w.sound?.("taiko");lure(w,p)}
 }else if(k==="fire"&&moved&&s.pulse<=0){
  s.wet=.24;s.pulse=.10;tracks.push({x:p.x,y:p.y,water:true,at:now});
 }else if(k==="hunter"&&s.pulse<=0){
  s.pulse=.38;let sampled=0;
  for(const m of w.mobs||[]){if(!wild(m)||dist(p,m)>330)continue;
   const prev=lastTracks.get(m);if(prev&&dist(prev,m)<7)continue;
   const danger=!w.isPrey?.(m);tracks.push({x:m.x,y:m.y,angle:prev?Math.atan2(m.y-prev.y,m.x-prev.x):m.dir||0,danger,at:now});
   lastTracks.set(m,{x:m.x,y:m.y});if(++sampled===12)break;
  }
 }else if(k==="chef"&&s.pot){
  const pot=s.pot;pot.time-=dt;
  if(s.pulse<=0){s.pulse=.8;lure(w,pot)}
  if(dist(p,pot)>155){finish(w,"鍋を離れたため、料理人が鍋を持ち去った");return}
  pot.raided=(w.mobs||[]).some(m=>wild(m)&&!w.isPrey?.(m)&&dist(m,pot)<32)?(pot.raided||0)+dt:0;
  if(pot.raided>1.5){finish(w,"獣に鍋を食べられた！");return}
  if(pot.time<=0){p.hunger=100;for(const m of w.mobs||[])if(m.companion&&m.hp>0){m.hunger=100;m.hp=Math.min(m.maxHp||m.hp,m.hp+15)}finish(w,"鍋が完成！ 群れ全員が満腹");return}
 }
 s.x=p.x;s.y=p.y;
 if(tracks.length){tracks=tracks.filter(t=>now-t.at<(t.water?.85:4)).slice(-72)}
}
function tick(dt,w){
 if(!w?.P||w.mode!=="play"||!(dt>0))return;
 const p=w.P,year=w.worldYear??w.elapsed/120;
 if(owner!==p){owner=p;clearFx()}p.ghostPossessedUntil=0;
 now+=dt;beat=Math.max(0,beat-dt);if(slash&&(slash.life-=dt)<=0)slash=null;
 if(p.spirit&&!specs[p.spirit.kind])p.spirit=null;
 if(year<10&&!window.WildDebugSandbox?.active){if(ghost){ghost=null;save()}clock=0;return}
 if(p.spirit){update(dt,w);return}
 if(!ghost){
  clock+=dt;if(clock<70||year<nextYear&&clock<115)return;
  const start=Math.random()*Math.PI*2;
  for(let i=0;i<16;i++){const a=start+i*Math.PI/8,q={x:Math.max(45,p.x+135*Math.cos(a)),y:Math.max(45,p.y+135*Math.sin(a))};
   if(!w.lineBlocked?.(p,q)){summon(q.x,q.y,year);w.notify?.(specs[ghost.kind][0]+"の霊が現れた");break}}return;
 }
 const g=ghost;g.t+=dt;if(g.t>26){ghost=null;clock=0;save();return}
 if(g.stage==="wander"&&g.t>=2)g.stage="manifest";
 if(g.stage!=="manifest"||p.hidden||w.lineBlocked?.(p,g)){g.fear=0;return}
 const d=dist(p,g),step=Math.min(Math.max(0,d-22),dt*82);
 if(d>1){g.x+=(p.x-g.x)*step/d;g.y+=(p.y-g.y)*step/d}
 if((p.specialVisual>.1||p.swing>.015)&&d<80&&((g.x-p.x)*Math.cos(p.dir||0)+(g.y-p.y)*Math.sin(p.dir||0))>0){
  ghost=null;clock=0;save();w.notify?.("霊を追い払った");w.onEvent?.("ghost-repelled",{year,kind:g.kind});return}
 g.fear=d<66?g.fear+dt:0;if(g.fear>=1.15)possess(w,g,year);
}
function substitute(p){if(p.spirit?.kind!=="jizo")return false;p.spirit=null;return true}
function meal(p,offer){
 if(p.spirit?.kind!=="chef"||p.spirit.pot&&!offer)return false;
 if(offer)p.spirit=null;else p.spirit.pot={x:p.x,y:p.y,time:8,raided:0};
 return true;
}
function stroke(c,color,width,points){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function caption(c,q,y,text,color){
 c.font="bold 12px sans-serif";c.textAlign="center";c.textBaseline="middle";
 const width=c.measureText(text).width+12,bounds=c.canvas?.clientWidth||c.canvas?.width||800;
 const x=Math.max(width/2+2,Math.min(bounds-width/2-2,q.x));
 c.fillStyle="rgba(16,21,27,.89)";c.fillRect(x-width/2,y-9,width,18);
 c.fillStyle=color;c.fillText(text,x,y);
}
function draw(c,project,w){
 if(w.mode!=="play")return;
 const p=w.P,s=p?.spirit,id=s?.kind||ghost?.kind,index=ids.indexOf(id);
 if(index<0&&!slash)return;
 if(!art&&typeof Image!=="undefined"){art=new Image();art.src="./possession-spirits.svg?rev=1"}
 c.save();c.lineCap="round";
 if(id){
 const q=project((s?p:ghost).x,(s?p:ghost).y);
 for(const t of tracks){const a=project(t.x,t.y);c.save();c.translate(a.x,a.y);
  c.globalAlpha=Math.max(.12,1-(now-t.at)/(t.water?.85:4));c.beginPath();
  if(t.water){c.strokeStyle="#91ebff";c.lineWidth=3;c.ellipse(0,0,6+13*(now-t.at),3+6*(now-t.at),0,0,Math.PI*2);c.stroke();stroke(c,"#d5fbff",2,[[-6,-3],[-10,-9]]);}
  else{const end=project(t.x+12*Math.cos(t.angle),t.y+12*Math.sin(t.angle));c.rotate(Math.atan2(end.y-a.y,end.x-a.x)+Math.PI/2);const r=t.danger?5:3;c.fillStyle=t.danger?"#ff7864":"#ffe88c";c.ellipse(0,1,r,r*.78,0,0,7);c.fill();for(const [x,y] of [[-.85,-.7],[0,-1.18],[.85,-.7]]){c.beginPath();c.ellipse(r*x,r*y,r*.32,r*.46,0,0,7);c.fill()}}
  c.restore();}
 if(s?.anchor){const a=project(s.anchor.x,s.anchor.y),tight=dist(p,s.anchor)>=s.radius-12;
  for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(a.x,a.y-12+i);c.quadraticCurveTo((a.x+q.x)/2+i*3,(a.y+q.y)/2+(tight?0:16)+i*2,q.x+i,q.y-8);c.strokeStyle=i===0?(tight?"#f28084":"#ad92b5"):"#332335";c.lineWidth=i===0?2:3;c.stroke()}}
 if(id==="drum"&&beat>0){c.save();c.globalAlpha=beat/.52;c.strokeStyle="#ffc18a";c.lineWidth=3;c.beginPath();c.ellipse(q.x,q.y,12+(.52-beat)*84,6+(.52-beat)*42,0,0,7);c.stroke();c.restore()}
 const pot=s?.pot,anchor=pot?project(pot.x,pot.y):q;
 const size=s?48:67,bob=Math.sin(now*3)*2,x=anchor.x+(s&&!pot?12:0),y=anchor.y-(pot?2:s?18:6)+bob;
 if(art?.complete&&art.naturalWidth){
  c.save();c.translate(x,y);
  const lean=id==="drum"?beat*.3:id==="fire"&&s?.wet?Math.sin(now*11)*.13:Math.sin(now*2)*.026;
  c.rotate(lean);c.drawImage(art,index*80,0,80,96,-size/2,-size,size,size);c.restore();
 }
 if(id==="jizo"&&s){c.fillStyle="#dc5149";c.beginPath();c.moveTo(q.x-8,q.y-13);c.lineTo(q.x+8,q.y-13);c.lineTo(q.x+3,q.y-4);c.closePath();c.fill()}
 if(id==="hunter"&&s){for(const off of [-4,4]){c.fillStyle="#ffdf62";c.beginPath();c.ellipse(q.x+off,q.y-14,2.5,1.5,0,0,7);c.fill()}}
 if(pot){for(let j=-1;j<=1;j++){const h=(now*17+j*8)%22;stroke(c,"#f4ecda",2,[[x+j*4,y-12-h],[x+j*4+2,y-17-h],[x+j*4,y-21-h]])}}
 caption(c,{x},Math.max(12,y-size-6),pot?"鍋を守る　"+Math.ceil(pot.time)+"秒":(s?"":index<4?"加護　":id==="chef"?"取引　":"祟り　")+specs[id][0],specs[id][3]);
 if(s&&!pot)caption(c,q,q.y+19,specs[id][1],specs[id][3]);
 }
 if(slash){const a=project(slash.x,slash.y),b=project(slash.tx,slash.ty);
 c.globalAlpha=Math.min(1,slash.life*4);stroke(c,"#ddab5e",8,[[a.x-8,a.y],[b.x+14,b.y-28]]);stroke(c,"#fffaf0",3,[[a.x-10,a.y+2],[b.x+20,b.y-32]]);
 const width=c.canvas?.clientWidth||c.canvas?.width||360;
 c.translate(Math.max(52,Math.min(width-52,b.x)),Math.max(56,b.y-42));c.transform(1,-.08,-.17,1,0,0);// Tapered, hand-drawn ink strokes for the two kanji.
 ink??=new Path2D("M-47 -14 Q-34 -11 -12 -18 L-8 -14 Q-22 -10 -46 -9 Z M-3 -29 L1 -27 L-1 5 L-5 9 Z M0 -28 L13 -30 L12 -13 L1 -12 L1 -15 L8 -16 L9 -20 L1 -19 L1 -22 L9 -23 L10 -26 L1 -25 Z M18 -29 L32 -31 L30 4 Q29 12 20 5 L25 4 L28 -26 L21 -25 L20 -21 L27 -22 L26 -19 L20 -18 L20 -15 L27 -16 L26 -13 L16 -12 Z M12 -10 L17 -11 Q16 -3 23 0 L21 4 Q15 2 13 -4 Q10 2 3 4 Q11 -4 12 -10 Z");
 c.scale(1.13,1.13);c.strokeStyle="#431d26";c.lineWidth=3;c.stroke(ink);c.fillStyle="#fff2ce";c.fill(ink);}
 c.restore();
}
function debugClear(p=owner){if(p)p.spirit=null;ghost=null;clock=0;clearFx();save();return true}
window.WildApparitions={tick,draw,summon,substitute,meal,stepHair,specs,history:()=>sightings.slice(),saveState:()=>({ghost,nextYear,sightings:sightings.slice()}),get active(){return ghost},get hallucinationCount(){return 0},debugClear,resetWorld(){nextYear=0;sightings=[];return debugClear()}};
})();
