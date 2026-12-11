const fs=require("node:fs"),A=require("node:assert/strict"),w={};
const src=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
for(const file of ["coast.js","mountain.js","return-surf.js"])new Function("window",src(file))(w);
const C=w.WildCoast,R=w.WildReturnSurf,M=w.WildMountain;
function prepare(type="cat"){
 R.restore(null);let t=127.2,push=0,rest=0;
 const p={x:R.X,y:C.shore(R.X)+R.FAR,type,r:18,hp:66},notes=[];
 const block=(x,y)=>C.blocked(x,y,18)||M.blocked(x,y,18);
 const opt={reward:()=>true,lineBlocked:(a,b)=>M.sightBlocked(a,b),move:(p,dx,dy)=>{
  A.ok(!block(p.x+dx,p.y+dy));
  if(dy>0){A.ok(C.depth(p.x,p.y+dy)>0);push+=dy;}
  p.x+=dx;p.y+=dy;
 },onLanding:()=>rest++,notice:(s,k)=>notes.push(k)};
 const step=(n=1)=>{for(let i=0;i<n;i++){t+=.02;R.tick(p,t,.02,opt);}};
 step(275);for(let i=0;i<750&&p.y-C.shore(p.x)>R.NEAR;i++){p.y-=.85;step();}
 step();
 A.ok(notes.includes("land"));A.equal(notes.includes("fork"),type!=="carp");
 const point=(x,d)=>({x,y:C.shore(x)+d});
 function walk(x,d){
  const q=point(x,d);
  for(let i=0;i<550;i++){
   const delta=Math.hypot(q.x-p.x,q.y-p.y);if(delta<2)return;
   const speed=C.depth(p.x,p.y)>.0001?56:116,ds=Math.min(delta,speed*.02);
   const tx=p.x+(q.x-p.x)*ds/delta,ty=p.y+(q.y-p.y)*ds/delta;
   A.ok(!block(tx,ty),[C.stage(),tx,ty]);p.x=tx;p.y=ty;step();
  }
  throw Error("could not reach "+JSON.stringify(q));
 }
 return {p,opt,step,walk,notes,point,get rest(){return rest;},get push(){return push;},get time(){return t;}};
}
for(let yr=0;yr<=100;yr+=5){
 C.setYear(yr);
 for(const type of ["cat","dog"]){
  const h=prepare(type);h.walk(R.X,58);h.step(Math.ceil((137.91-h.time)/.02)); // early backwash after t=137.8
  h.step(20);A.ok(h.push>20);A.equal(h.notes.filter(x=>x==="wash").length,1);
  h.walk(R.X,-106);A.equal(h.rest,1);h.step(52);A.equal(h.rest,1);
  const safe=prepare(type);safe.walk(R.X+167,66);safe.walk(R.X+167,-106);safe.walk(R.X,-106);
  A.equal(safe.rest,1);A.equal(safe.push,0);
 }
}
const carp=prepare("carp");carp.step(30);A.equal(carp.rest,0);A.equal(carp.push,0);
const switched=prepare();R.tick({...switched.p},switched.time+.02,.02,switched.opt);switched.walk(R.X,-106);A.equal(switched.rest,0);
const surge=prepare();w.WildCatastrophe={state:()=>({kind:"tsunami"})};surge.step();delete w.WildCatastrophe;surge.walk(R.X,-106);A.equal(surge.rest,0);
const restore=prepare();R.restore({cleared:true});restore.walk(R.X,-106);A.equal(restore.rest,0);A.deepEqual(R.snapshot(),{cleared:true});
const off=prepare();off.opt.disabled=true;off.step();off.opt.disabled=false;off.walk(R.X,-106);A.equal(off.rest,0);
const draw=prepare();const paints=[];const cx=new Proxy({strokeText:(...m)=>paints.push(m[0]),lineTo:()=>paints.push("line")},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{if(k==="strokeStyle")paints.push(v);o[k]=v;return true;}});
R.draw(cx,draw.p,{width:420,height:400,elapsed:draw.time,project:(x,y,z)=>({x:180+(x-R.X)*.63,y:195+(y-draw.p.y)*.65-z})});R.map(cx,x=>x*.02,y=>y*.02,draw.p);
A.ok(paints.includes("#ffd17c")&&paints.includes("砂丘の休憩杭"));
A.match(src("game.js"),/onLanding:\(\)=>\{P.sp=Math.min\(P.maxSp\|\|100,P.sp\+18\);\}/);
A.match(src("index.html"),/return-surf\.js\?rev=return-surf1-dune1/);
console.log("PASS dune landing: 84 cat/dog traversals, led backwash and safe bank routes, fish/death and save handling, rendering.");
