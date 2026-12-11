const fs=require("node:fs"),a=require("node:assert/strict"),w={};
const src=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
for(const f of ["coast.js","marine.js"])new Function("window",src(f))(w);
const C=w.WildCoast,M=w.WildMarine;
function arena(x=850,elapsed=151){
 const p={x,y:C.shore(x)-56,r:16,hp:100,type:"dog"},events=[];
 const onWarn=q=>q.kind==="worm"&&events.push("warn"),onHit=(q,n,k)=>k==="worm"&&events.push("hit:"+n),onOpen=q=>q.kind==="worm"&&events.push("open");
 M.reset(p);
 const actor=()=>M.state().find(q=>q.kind==="worm"&&q.homeX===x);
 const tick=(n=1,move)=>{for(let i=0;i<n;i++){move?.(i);elapsed+=.025;M.tick(.025,{P:p,elapsed,onWarn,onHit,onOpen});}};
 const sprint=()=>tick(26,i=>p.x=x+(i%2)*5);
 const strike=(damage=20,xoff=-55)=>{const q=actor();p.x=q.tx+xoff;p.y=q.ty;return M.strikePlayerTarget(p,elapsed,{facing:xoff>0?Math.PI:0,reach:65,arc:1,damage});};
 return {p,events,actor,tick,sprint,strike};
}
for(let yr=0;yr<=100;yr+=5){
 C.setYear(yr);
 for(const x of [850,3300,5500,9730,12400]){
  const w=arena(x);w.sprint();a.deepEqual(w.events,["warn"]);
  const q=w.actor();a.ok(q.tell>.9);const tx=q.tx,ty=q.ty;
  w.p.x=tx-108;w.p.y=ty;w.tick(53);
  a.deepEqual(w.events,["warn","open"],String(yr)+":"+x);a.ok(w.actor().fractured&&w.actor().splash>=2.9);
  a.equal(w.actor().tx,tx,"eruption stays at warned spot");a.equal(w.actor().ty,ty);
  const strike=w.strike();a.equal(strike.kind,"worm");a.equal(strike.applied,35);a.equal(strike.remaining,150);
  w.tick(132);a.equal(w.strike()?.kind==="worm",false,"buried again");
  const h=arena(x);h.sprint();h.p.x=h.actor().tx;h.p.y=h.actor().ty;h.tick(54);
  a.deepEqual(h.events,["warn","hit:36"]);a.ok(!h.actor().fractured);a.equal(h.strike().applied,20);
 }
}
const still=arena();still.tick(80);a.deepEqual(still.events,[]);
const fresh=arena(850,20);fresh.sprint();fresh.tick(80);a.deepEqual(fresh.events,[]);
for(const kind of ["inv","water","sky","distant"]){
 const t=arena();t.sprint();const q=t.actor();t.p.x=q.tx;t.p.y=q.ty;
 if(kind==="inv")t.p.inv=9;
 if(kind==="water")t.p.y=C.shore(t.p.x)+90;
 if(kind==="sky")t.p.flying=true;
 if(kind==="distant")t.p.x+=250;
 t.tick(55);a.deepEqual(t.events,["warn"]);a.equal(t.actor().fractured,false);
}
const vis=arena();vis.sprint();vis.p.x=vis.actor().tx-111;vis.p.y=vis.actor().ty;vis.tick(56);
const ops=[],project=(x,y,z)=>({x:x-vis.p.x+185,y:y-vis.p.y+225-z*.3});
const ctx=new Proxy({stroke(){ops.push(this.strokeStyle);}},{get:(o,k)=>o[k]??(()=>{})});
M.effects(ctx,{project,vw:370,vh:550});a.ok(ops.includes("#ffd88f"));
const ge=[];M.geometry(vis.actor(),(...p)=>ge.push(p),()=>{});
a.ok(ge.some(x=>x[6]==="#fff0b1"),"bright exposed shell core");
const kill=vis.strike(130);a.ok(kill.killed);a.equal(kill.applied,228);
a.ok(src("game.js").includes("サンドウォームの殻が割れた！ 今だ！"));
console.log("PASS 105 dodge/counter and 105 hit routes, scope guards, real damage and visible weak spot.");
