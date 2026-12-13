"use strict";
const fs=require("node:fs"),A=require("node:assert/strict"),w={};
const src=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
for(const file of ["coast.js","mountain.js","disaster-world.js","return-surf.js"])new Function("window",src(file))(w);
const C=w.WildCoast,R=w.WildReturnSurf,M=w.WildMountain,D=w.WildDisaster;
const ta=(x,d)=>({x,y:C.shore(x)+d});
function journey({type="cat",offset=0,restriction=()=>false,initial=null,canSave=true}={}){
 R.restore(initial);
 let t=127.2+offset,settled=0,attempts=0;
 const notes=[],food=[],p={...ta(R.X,R.FAR),type,r:18,hp:70};
 const blocked=(x,y,r)=>restriction(x,y)||C.blocked(x,y,r)||M.blocked(x,y,r)||
  (D?.blocked?.(x,y,r,C.stage(),p)||false)||(D?.floodDepth?.(x,y,C.stage())||0)>.0001;
 const step=(n=1)=>{for(let i=0;i<n;i++){t+=.02;R.tick(p,t,.02,opt);}};
 const opt={reward:()=>true,reedBlocked:blocked,reedFood:q=>{
  attempts++;if(!canSave)return false;
  A.equal(C.area(q.x,q.y),"beach");A.ok(!blocked(q.x,q.y,18));
  food.push(q);return true;
 },lineBlocked:(a,b)=>M.sightBlocked(a,b),move:(p,dx,dy)=>{p.x+=dx;p.y+=dy;},
 notice:(text,key)=>notes.push({text,key}),onLanding:()=>settled++};
 step(275);for(let i=0;i<750&&p.y-C.shore(p.x)>R.NEAR;i++){p.y-=.85;step();}step();
 A.ok(notes.some(n=>n.key==="land"),type);
 function walk(q){
  let count=0;for(;count<1000;count++){
   const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
   if(d<2)break;
   const v=C.depth(p.x,p.y)>.0001?58:116,ds=Math.min(d,v*.02);
   const x=p.x+dx*ds/d,y=p.y+dy*ds/d;
   A.ok(!C.blocked(x,y,18)&&!M.blocked(x,y,18),[C.stage(),x,y]);
   p.vx=dx/d*v;p.vy=dy/d*v;p.x=x;p.y=y;step();
  }
  A.ok(count<1000);
 }
 function marker(){
  const points=[];
  const ctx=new Proxy({moveTo:(x,y)=>points.push({x,y})},{get:(o,k)=>o[k]??(()=>{})});
  R.map(ctx,x=>x,y=>y,p);
  const first=points[0];
  return first&&Math.abs(first.x-R.X)>=71&&Math.abs(first.x-R.X)<=301?{x:first.x,y:first.y+6}:null;
 }
 function stop(n=32){p.vx=0;p.vy=0;step(n);}
 function land(){walk(ta(R.X,-106));A.equal(settled,1);}
 function complete(){
  const first=marker();A.ok(first,"walkable scent marker");
  walk(first);step(40);A.deepEqual(marker(),first,"sprinting doesn't read first scent");
  stop();const middle=marker();A.notDeepEqual(middle,first);
  walk(middle);const end=marker();A.notDeepEqual(end,middle);
  walk(end);step(40);A.equal(attempts,0,"finish requires stopping too");
  stop();return {first,end};
 }
 return {p,opt,food,step,walk,land,stop,marker,complete,notes,get attempts(){return attempts;}};
}
const directions=new Set();
for(let year=0;year<=100;year+=5){
 C.setYear(year);
 for(const type of ["cat","dog"])for(const offset of [0,10.6]){
  const r=journey({type,offset});r.land();const {first,end}=r.complete();
  directions.add(Math.sign(first.x-R.X));
  A.ok(Math.abs(end.x-R.X)>250);
  A.equal(r.food.length,1);
  A.ok(r.notes.some(n=>n.key==="reed-found"));
  r.step(180);A.equal(r.food.length,1);
  A.deepEqual(R.snapshot(),{cleared:true,reedFound:true});
 }
}
A.equal(directions.size,2,"both cache routes actually used");
C.setYear(30);
const fail=journey({canSave:false});fail.land();fail.complete();A.equal(fail.attempts,1);A.deepEqual(R.snapshot(),{cleared:true});
const swap=journey();swap.land();A.ok(swap.marker());R.tick({...swap.p},170,.02,swap.opt);A.equal(swap.marker(),null);
const blocked=journey({restriction:(x,y)=>Math.abs(x-R.X)>35&&y<C.shore(x)-125});blocked.land();A.equal(blocked.marker(),null);
const o=journey({initial:{cleared:true,reedFound:true}});o.land();A.equal(o.marker(),null);
const carp=journey({type:"carp"});A.equal(carp.marker(),null);
const flood=journey();flood.land();w.WildCatastrophe={state:()=>({kind:"tsunami"})};flood.step();delete w.WildCatastrophe;A.equal(flood.marker(),null);
const screen=journey();screen.land();const labels=[];
const ctx=new Proxy({strokeText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
R.draw(ctx,screen.p,{width:540,height:500,elapsed:145,project:(x,y,z)=>({x:250+(x-screen.p.x)*.6,y:250+(y-screen.p.y)*.55-z})});
R.draw(ctx,screen.p,{width:540,height:500,elapsed:145,en:true,project:(x,y,z)=>({x:250+(x-screen.p.x)*.6,y:250+(y-screen.p.y)*.55-z})});
A.ok(labels.includes("足を止めて匂いをたどる")&&labels.includes("Stop to pick up the scent"));
A.match(src("game.js"),/carcasses.push\(berry\);\s*if\(saveAuto\(\)!==true\)\{carcasses.splice\(carcasses.indexOf\(berry\),1\);return false;\}/);
A.match(src("index.html"),/return-surf\.js\?rev=return-surf1-dune1-reeds1/);
console.log("PASS 84 full cat/dog rides → dune → two reed trail sides → one physical cache; stillness, collision/water, restore, rollback, carp, tsunami, map and bilingual cues.");
