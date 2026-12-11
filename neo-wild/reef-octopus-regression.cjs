const fs=require("node:fs"),a=require("node:assert/strict"),w={};
const src=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
for(const f of ["coast.js","marine.js"])new Function("window",src(f))(w);
const C=w.WildCoast,M=w.WildMarine;
function session({site=0,at=151,dx=125,dy=0,type="dog"}={}){
 let t=at;const p={x:0,y:0,r:16,hp:77,type,speed:164};M.reset(p);
 const actor=()=>M.state().filter(o=>o.kind==="octopus")[site];const q=actor();
 Object.assign(p,{x:q.x+dx,y:q.y+dy});
 const events=[];
 const opts={P:p,onWarn:o=>o.kind==="octopus"&&events.push("warn"),onOpen:o=>o.kind==="octopus"&&events.push("open"),
  onHit:(o,damage,k)=>k==="octopus"&&events.push("hit:"+damage)};
 const step=(s=.025)=>{for(let left=s;left>1e-8;){const dt=Math.min(left,.025);left-=dt;t+=dt;M.tick(dt,{...opts,elapsed:t});}};
 const strike=(amount=18,extra={})=>{
  const o=actor();return M.strikePlayerTarget(p,t,{facing:Math.atan2(o.y-p.y,o.x-p.x),reach:63,arc:.9,damage:amount,...extra});
 };
 return {p,actor,step,strike,events,near:(dx,dy)=>{const q=actor();Object.assign(p,{x:q.x+dx,y:q.y+dy});}};
}
for(let year=0;year<=100;year+=5){
 C.setYear(year);
 for(let site=0;site<2;site++){
  const h=session({site,type:site?"carp":"dog"}),q=h.actor();
  a.ok(C.depth(q.x,q.y)>.65);
  h.step();a.deepEqual(h.events,["warn"]);
  a.equal(h.actor().armLength,188);
  a.equal(M.activeAttackCrosses(h.p,{x:q.x+119,y:q.y+6}),true);
  h.step(1.45);a.deepEqual(h.events,["warn","hit:19"]);a.ok(h.actor().lash>0&&h.actor().splash>0);
  h.step(1);a.equal(h.events.length,2);
  const m=session({site,dx:89});
  a.equal(m.strike().applied,6);
  m.step();a.deepEqual(m.events,["warn"]);
  m.near(103,87);
  m.step(1.38);a.deepEqual(m.events,["warn","open"]);
  a.ok(m.actor().splash>2.45);
  m.near(80,38);const hit=m.strike(20);
  a.equal(hit.applied,32);a.equal(hit.remaining,56);
  const final=m.strike(65);
  a.equal(final.kind,"octopus");a.equal(final.killed,true);
  a.equal(m.strike()?.kind==="octopus",false);
 }
}
const fresh=session({at:88});fresh.step(5);a.deepEqual(fresh.events,[]);
const sky=session();sky.p.flying=true;sky.step(3);a.deepEqual(sky.events,[]);a.equal(sky.strike(),null);
const early=session({dx:85});early.step();early.p.inv=1.2;early.step(1.4);a.deepEqual(early.events,["warn","open"]);
const los=session({dx:65});a.notEqual(los.strike(22,{lineBlocked:()=>true})?.kind,"octopus");a.notEqual(los.strike(22,{facing:0})?.kind,"octopus");
const lane=session({dx:80}),p=lane.actor();w.WildCoast={...C,blocked:(x,y,pad)=>C.blocked(x,y,pad)||(Math.abs(y-p.y)<30&&x>=p.x+90&&x<=p.x+110)};
lane.step();a.ok(lane.actor().tell>0&&lane.actor().armLength<100);
lane.near(126,0);lane.step(1.4);a.deepEqual(lane.events,["warn","open"]);delete w.WildCoast;w.WildCoast=C;
const art=session();art.step();const a0=art.actor(),ops=[];
const ctx=new Proxy({fill(){ops.push("f");},stroke(){ops.push("s");},setLineDash(v){if(v.length)ops.push("dash");}},{get:(o,k)=>o[k]??(()=>{})});
const project=(x,y,z)=>({x:x-a0.x+125,y:y-a0.y+140-(z||0)*.7});
M.effects(ctx,{project,vw:500,vh:400});a.ok(ops.includes("dash"));
M.draw2D(ctx,(x,y)=>Math.hypot(x-a0.x,y-a0.y)<200);a.ok(ops.filter(x=>x==="f").length>20);
art.step(1.40);const list=[];
M.geometry(art.actor(),(x,y,z,rx,ry,rz,color)=>list.push({x,y,z,rx,ry,rz,color}),()=>{});
a.ok(list.length>=37);
a.ok(list.some(p=>Math.hypot(p.x-a0.x,p.y-a0.y)>160));
const game=src("game.js");a.match(game,/const push=kind==="octopus"\?-Math\.min/);a.match(game,/sea\.kind==="octopus"\?18:12/);
a.match(game,/octopus:"岩礁ダコ"/);a.match(src("index.html"),/marine\.js\?rev=.*reef-octopus1/);
console.log("PASS: 42 reef encounters in all coastal eras, real telegraph lane and clipping, sideways counterplay, invulnerability/air/young world safety, exposed damage and harvest path, 2D and geometry visuals");
