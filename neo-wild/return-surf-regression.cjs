const fs=require("node:fs"), A=require("node:assert/strict"), w={};
const src=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
for(const f of ["coast.js","mountain.js","return-surf.js"])new Function("window",src(f))(w);
const C=w.WildCoast,R=w.WildReturnSurf,M=w.WildMountain;
function rig(type="cat",t=127.2,dx=0){
 R.restore(null);const p={x:R.X+dx,y:C.shore(R.X+dx)+R.FAR,r:18,hp:71,type}, notes=[];
 let hits=0,push=0,allow=true;
 const opt={en:type==="carp",lineBlocked:(a,b)=>M.sightBlocked(a,b),reward:()=>{hits++;return allow;},
  notice:(m,k)=>notes.push([k,m]),move:(p,dx,dy)=>{
  A.ok(C.depth(p.x+dx,p.y+dy)>.04);A.ok(!C.blocked(p.x+dx,p.y+dy,p.r));A.ok(!M.blocked(p.x+dx,p.y+dy,p.r));
  p.x+=dx;p.y+=dy;push-=dy;}};
 function step(seconds,swim=0){for(let i=0;i<Math.round(seconds/.02);i++){t+=.02;
  p.y-=swim*.02;R.tick(p,t,.02,opt);}}
 return {p,opt,notes,step,rewardAllowed:x=>{allow=x;},get hits(){return hits;},get push(){return push;},get time(){return t;}};
}
const d=g=>g.p.y-C.shore(g.p.x);
for(let yr=0;yr<=100;yr+=5){
 C.setYear(yr);
 for(const [type,speed] of [["cat",37],["dog",50],["carp",72]]){
  const g=rig(type,127.2,type==="dog"?-45:25);
  g.step(3.8);A.equal(g.push,0);A.equal(g.notes[0][0],"gather");
  g.step(1.6);A.ok(g.push>5);
  for(let i=0;i<400&&d(g)>R.NEAR;i++)g.step(.02,speed);
  g.step(.02);
  A.ok(d(g)<=R.NEAR&&d(g)>R.NEAR-8);A.ok(g.push>=180);A.equal(g.hits,1);
  A.deepEqual(g.notes.map(x=>x[0]),type==="carp"?["gather","ride","land"]:["gather","ride","land","fork"]);A.equal(g.p.hp,71);A.equal(R.snapshot().cleared,true);
  // Lateral return lane always remains traversable with no forced drift.
  const h=rig(type,132.6,R.HALF+65);for(let i=0;i<23;i++){
   const x=h.p.x,y=C.shore(x)+R.FAR-i*25;
   A.ok(!M.blocked(x,y,18)&&!C.blocked(x,y,18)&&C.depth(x,y)>.035);
   h.p.y=y;h.step(.02);}
  A.equal(h.push,0);A.equal(h.hits,0);
 }
}
const exited=rig();exited.step(6);exited.p.x+=160;exited.step(.02);
A.equal(exited.notes.at(-1)[0],"break");A.equal(exited.hits,0);
const paused=rig();paused.step(5.5);const actual=paused.push;paused.opt.disabled=true;paused.step(2);A.equal(paused.push,actual);
const maiden=rig("cat",105.9);maiden.step(5);A.equal(maiden.push,0);
const blocked=rig();blocked.opt.lineBlocked=()=>true;blocked.step(7);A.equal(blocked.push,0);
const violent=rig();violent.step(5.5);const before=violent.push;w.WildCatastrophe={state:()=>({kind:"tsunami"})};violent.step(2);A.equal(violent.push,before);delete w.WildCatastrophe;
const rolled=rig();rolled.rewardAllowed(false);rolled.step(5.5);
for(let i=0;i<450&&d(rolled)>R.NEAR;i++)rolled.step(.02,37);
rolled.step(.02);
A.equal(rolled.hits,1);A.equal(R.snapshot().cleared,false);
R.restore({cleared:"true"});A.equal(R.snapshot().cleared,false);
const repeat=rig();R.restore({cleared:true});repeat.step(5.5);
for(let i=0;i<450&&d(repeat)>R.NEAR;i++)repeat.step(.02,37);
repeat.step(.02);
A.equal(repeat.hits,0);A.equal(R.snapshot().cleared,true);
let renders=0;
const ctx=new Proxy({quadraticCurveTo:()=>renders++,strokeText:()=>renders++,lineTo:()=>renders++},{get:(o,k)=>o[k]??(()=>{})});
const draw=rig();draw.step(5.2);
R.draw(ctx,draw.p,{project:(x,y,z)=>({x:185+(x-R.X)*.42,y:205+(y-draw.p.y)*.38-z}),width:370,height:410,elapsed:draw.time});
R.map(ctx,x=>x*.02,y=>y*.02,draw.p);A.ok(renders>=12&&renders<35);
const n=renders;R.draw(ctx,{x:R.X+1500,y:draw.p.y},{project:()=>({x:5,y:5}),width:370,height:410,elapsed:draw.time});A.equal(renders,n);
for(const h of [".tick(P,elapsed,dt,", ".draw(ctx,P,", ".map(mc,X,Y,P,", ".map(bm,X,Y,P)", ".restore(snapshot.returnSurf)", ".restore(null)", ".snapshot()"])A.ok(src("game.js").includes("WildReturnSurf?"+h),h);
A.match(src("index.html"),/return-surf\.js\?rev=return-surf1/);
console.log("PASS shore-break: cat/dog/carp through 21 eras (63 rides + 63 alternate routes), early/disabled/tsunami/sight guards, durable reward and map/view.");
