const fs=require("node:fs"),a=require("node:assert/strict"),w={};
const src=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
for(const f of ["coast.js","mountain.js","sunken-station.js"])new Function("window",src(f))(w);
const C=w.WildCoast,S=w.WildSunkenStation,M=w.WildMountain;
const coords=(x,d)=>({x,y:C.shore(x)+d});
const native=d=>coords(...d);
const blocked=(x,y)=>C.blocked(x,y,18)||M.blocked(x,y,18);
function start({type="dog",at=138,en=false,old,beforeReward,disabled=false}={}){
 S.restore(old);let t=at,hits=0,hori=0,vertical=0;
 const entry=type==="carp"?S.CARP_GATE:S.CLUE,p={...native(entry),r:17,hp:68,type};
 let notes=[];
 const opt={en,disabled,notice:(msg,k)=>notes.push([k,msg]),
  reward:()=>{hits++;return beforeReward?beforeReward(hits):true;},
  move:(p,dx,dy)=>{hori+=dx;vertical+=dy;p.x+=dx;p.y+=dy;},
  lineBlocked:(p,q)=>M.sightBlocked(p,q)};
 function tick(seconds=.025,q){
  if(q)Object.assign(p,q);
  for(let left=seconds;left>1e-8;){const dt=Math.min(left,.025);left-=dt;t+=dt;S.tick(p,t,dt,opt);}
 }
 return {p,entry,notes,tick,opt,get hits(){return hits;},get elapsed(){return t;},get movement(){return [hori,vertical];}};
}
function walk(g,v){
 const source={x:g.p.x,y:g.p.y},bound=Math.hypot(v.x-source.x,v.y-source.y),steptime=.025,n=Math.max(1,Math.ceil(bound/(g.p.type==="dog"?65:95)/steptime));
 for(let i=1;i<=n;i++){
  const f=i/n,q={x:source.x+(v.x-source.x)*f,y:source.y+(v.y-source.y)*f};
  a.equal(blocked(q.x,q.y),false,"sealed route "+q.x+","+q.y);
  if(g.p.type==="carp")a.ok(C.depth(q.x,q.y)>.035);
  g.tick(steptime,q);
 }
}
for(let year=0;year<=100;year+=5){
 C.setYear(year);
 for(const type of ["dog","carp"]){
  const g=start({type,en:type==="carp"});g.tick();
  a.equal(g.notes[0][0],"start");
  walk(g,native(S.ARCH));
  // Route around the water jet rather than forcing a timed run down the middle.
  for(const q of [[2310,535],[2310,770],S.SIGNAL])walk(g,native(q));
  a.ok(g.notes.some(([k])=>k==="bell"));
  a.equal(g.hits,0);
  for(const q of [[2310,770],[2310,535],S.ARCH,g.entry])walk(g,native(q));
  a.equal(g.hits,1);
  a.equal(g.p.hp,68);a.deepEqual(S.snapshot(),{cleared:true});
  g.tick(.9);a.equal(g.hits,1);
  a.deepEqual(g.notes.map(([k])=>k).filter(k=>k!=="warn"),["start","arch","bell","done"]);
 }
}
const p=start();p.tick();p.tick(.025,native(S.SIGNAL));a.equal(p.notes.length,1);p.tick(.025,native(S.ARCH));let q=coords(S.CURRENT.x,650);
p.tick(4.95,q);a.equal(p.notes.at(-1)[0],"warn");a.equal(p.movement[1],0);
p.tick(.92,q);a.equal(p.notes.at(-1)[0],"pushed");a.ok(p.movement[1]>10&&p.movement[0]<-2);
let moved=p.movement;p.tick(.2,coords(S.CURRENT.x+S.CURRENT.half+22,650));a.deepEqual(p.movement,moved);
const short=phase=>S.phase(phase).kind;
a.equal(short(2),"quiet");a.equal(short(4.5),"warning");a.equal(short(7),"surge");a.equal(short(10.1),"quiet");
a.equal(S.flowAt(coords(S.CURRENT.x,742),C)<.2,true);
const cat=start({beforeReward:n=>n>1});cat.tick();cat.tick(.025,native(S.ARCH));cat.tick(.025,native(S.SIGNAL));cat.tick(.025,native(cat.entry));a.equal(S.snapshot().cleared,false);cat.tick();a.equal(S.snapshot().cleared,true);a.equal(cat.hits,2);
const flood=start();flood.tick();w.WildCatastrophe={state:()=>({kind:"tsunami"})};flood.tick();a.equal(flood.notes.at(-1)[0],"abort");a.equal(flood.hits,0);delete w.WildCatastrophe;
for (const opts of [{disabled:true},{at:70},{old:{cleared:true}}]) {const u=start(opts);u.tick();a.equal(u.notes.length,0);}
const reload=start({old:{cleared:"true"}});reload.tick();a.equal(reload.notes[0][0],"start");a.equal(S.snapshot().cleared,false);
const flight=start();flight.p.flying=true;flight.tick();a.equal(flight.notes.length,0);
const draw=start();draw.tick();draw.tick(.025,native(S.ARCH));draw.tick(7,coords(S.CURRENT.x,639));const labels=[],shapes=[];
const ctx=new Proxy({strokeText(text){labels.push(text);},lineTo(){shapes.push("line");},ellipse(){shapes.push("ellipse");}},{get:(o,k)=>o[k]??(()=>{})});
S.draw(ctx,draw.p,{project:(x,y,z)=>({x:190+(x-draw.p.x)*.24,y:200+(y-draw.p.y)*.24-z*.40}),width:380,height:400,elapsed:draw.elapsed,en:true});
S.map(ctx,x=>x*.025,y=>y*.025,draw.p);
a.ok(labels.includes("Station bell"));a.ok(shapes.length>24&&shapes.length<160);
const previousLength=shapes.length;S.draw(ctx,{x:5200,y:7600},{project:()=>({x:30,y:30}),width:480,height:350,elapsed:draw.elapsed,en:true});a.equal(shapes.length,previousLength);
for(const hook of [".tick(P,elapsed,dt,", ".draw(ctx,P,", ".map(mc,X,Y,P,", ".map(bm,X,Y,P)", ".restore(snapshot.sunkenStation)"])a.ok(src("game.js").includes("WildSunkenStation?"+hook));
a.match(src("index.html"),/sunken-station\.js\?rev=sunken-station1/);
console.log("PASS: sunken tramway clue, survey order, warned current and detour, bell, dry or aquatic return, unique durable reward, 42 simulated paths through 21 eras, render culling, and legacy saves");
