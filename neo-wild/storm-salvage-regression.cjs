const fs=require("node:fs"),a=require("node:assert/strict"),w={};
const source=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
for(const f of ["coast.js","mountain.js","coastal-typhoon.js"])new Function("window",source(f))(w);
const T=w.WildCoastalTyphoon,C=w.WildCoast,M=w.WildMountain;
const B=(x,y)=>C.blocked(x,y,19)||M.blocked(x,y,19)||C.depth(x,y)>0;
function start({old,now=205,block=null,reward,skip=false}={}){
 T.restore(old);const p={x:T.ROAD_X,y:6290,type:"cat",r:16,hp:75,sp:80};let rewards=0,events=[];
 const api={weather:"THUNDER",move:()=>{},blocked:q=>q===block||B(q.x,q.y),lineBlocked:(p,q)=>Array.from({length:6},(_,i)=>B(p.x+(q.x-p.x)*i/5,p.y+(q.y-p.y)*i/5)).some(Boolean),notice:(txt,k)=>events.push(k),reward:()=>true,recover:()=>{rewards++;return reward?reward(rewards):true;}};
 function step(dt=.025,point){if(point)Object.assign(p,point);for(let left=dt;left>.0000001;){const n=Math.min(left,.025);now+=n;left-=n;T.tick(p,now,n,api);}}
 step();
 if(!skip)step(7.92,T.REFUGE);
 else step(7.92);
 step(21.2);
 return {p,api,step,events,get now(){return now;},get state(){return T.recoveryState(now);},get rewards(){return rewards;}};
}
function walk(g,point){
 for(let i=0;i<1600;i++){
  const dx=point.x-g.p.x,dy=point.y-g.p.y,d=Math.hypot(dx,dy);
  if(d<2)return;
  const speed=110*T.recoverySpeed(g.p,g.now),len=Math.min(d,speed*.025);
  const x=g.p.x+dx/d*len,y=g.p.y+dy/d*len;
  a.equal(B(x,y),false,"route unexpectedly inaccessible at "+x+","+y);
  g.step(.025,{x,y});
 }
 a.fail("route did not complete");
}
for(let year=0;year<=100;year+=5){
 C.setYear(year);
 for(let i=0;i<2;i++){
  const g=start({now:205+i*85}),depot=g.state?.target;
  a.equal(depot,T.WRACK[i]);a.ok(g.events.includes("wrack"));a.equal(T.snapshot().recovered,false);
  if(i)walk(g,{x:T.ROAD_X,y:6230});else {walk(g,{x:T.ROAD_X,y:5980});walk(g,{x:9800,y:6130});}
  walk(g,depot);a.ok(g.state?.carried);a.ok(T.recoverySpeed(g.p,g.now)<1);
  if(i)walk(g,{x:T.ROAD_X,y:6230});else {walk(g,{x:9800,y:6130});walk(g,{x:T.ROAD_X,y:5980});}
  walk(g,T.REFUGE);a.equal(g.rewards,1);a.equal(g.state,null);a.equal(T.snapshot().recovered,true);a.equal(g.p.hp,75);
  a.deepEqual(g.events.filter(k=>["wrack","haul","delivered"].includes(k)),["wrack","haul","delivered"]);
  g.step(1);a.equal(g.rewards,1);a.equal(T.recoverySpeed(g.p,g.now),1);
 }
}
const lost=start();lost.step(T.SALVAGE_TIME+.1);a.equal(lost.state,null);a.equal(lost.rewards,0);a.ok(lost.events.includes("lost"));a.equal(T.snapshot().recovered,false);
const retry=start({reward:n=>n>1});retry.step(.025,retry.state.target);retry.step(.025,T.REFUGE);a.equal(T.snapshot().recovered,false);a.ok(retry.state.carried);retry.step();a.equal(T.snapshot().recovered,true);a.equal(retry.rewards,2);
const retreat=start();w.WildCatastrophe={state:()=>({kind:"tsunami"})};retreat.step();a.equal(retreat.state,null);a.equal(retreat.rewards,0);a.ok(retreat.events.includes("blocked"));delete w.WildCatastrophe;
const bypass=start({block:T.WRACK[0]});a.equal(bypass.state.target,T.WRACK[1]);
const neither=start({skip:true});a.equal(neither.state,null);
const old=start({old:{known:true}});a.ok(old.state);a.deepEqual(T.snapshot(),{known:true,recovered:false});old.step(.025,T.DRIFT);a.equal(T.recoverySpeed(old.p,old.now),.66);old.step(.025,{...T.DRIFT,jumpHeight:24});a.equal(T.recoverySpeed(old.p,old.now),1);
const known=start({old:{known:true,recovered:true}});a.equal(known.state,null);a.equal(known.rewards,0);
const draw=start(),texts=[],ops=[];
const ctx=new Proxy({strokeText(t){texts.push(t);},fillRect(){ops.push("crate");},arc(){ops.push("float");}},{get:(o,k)=>o[k]??(()=>{})});
const v={project:(x,y,z)=>({x:(x-draw.p.x)*.3+185,y:(y-draw.p.y)*.3+130-z}),width:410,height:530,elapsed:draw.now,en:true};
T.draw(ctx,draw.p,v);T.map(ctx,x=>x/85,y=>y/85,draw.p,draw.now);
a.ok(texts.some(t=>t.startsWith("Storm salvage")));a.ok(ops.includes("crate")&&ops.includes("float"));
a.match(source("game.js"),/\.recoverySpeed\(P,elapsed\)/);a.match(source("game.js"),/if\(saveAuto\(\)!==true\)\{P.xp=xp;P.sp=sp;P.hunger=hunger/);a.match(source("index.html"),/coastal-typhoon\.js\?rev=storm-salvage1/);
console.log("PASS: storm refuge -> optional timed salvage -> pickup/hauling slowdown -> return and durable reward; two variants x 21 eras, high/low terrain gates, collision, retry, expiry, drawing, old saves");
