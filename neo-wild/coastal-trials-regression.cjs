const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),root={};
vm.createContext(root);for(const f of ["coast.js","coastal-trials.js"])vm.runInContext(source(f),root);
const c=root.WildCoast,m=root.WildCoastalTrials,[west,east]=m.COURSES;
const p={x:0,y:6000,r:16,hp:100,type:"cat"},notices=[],finishes=[];
const opt={onNotice:(_msg,kind)=>notices.push(kind),onFinish:(site,first,time)=>finishes.push([site.id,first,time])};
function put(s,i){const [x,y]=s.points[i];Object.assign(p,{x,y:c.shore(x)+y});}
function pass(s,i,t,more={}){put(s,i);m.tick(p,t,{...opt,...more});}
for(let yr=0;yr<=100;yr+=5){
 c.setYear(yr);
 for(const s of m.COURSES){
  let last=null;
  for(let i=0;i<s.points.length;i++){
   put(s,i);assert.ok(c.depth(p.x,p.y)>=.16);assert.ok(c.canPaddle(p.x,p.y));assert.ok(!c.blocked(p.x,p.y,16));
   if(last)for(let u=0;u<=1;u+=.05){const x=last[0]+(p.x-last[0])*u,y=last[1]+(p.y-last[1])*u;assert.ok(c.depth(x,y)>.16);assert.ok(!c.blocked(x,y,16));}
   last=[p.x,p.y];
  }
 }
}
c.setYear(0);m.restore(undefined);
pass(west,0,0,{disabled:true});assert.equal(notices.length,0);
p.flying=true;pass(west,0,1);p.flying=false;assert.equal(notices.length,0);
pass(west,0,2);assert.equal(notices.at(-1),"start");
pass(west,5,4);assert.equal(notices.length,1);
pass(west,1,6,{lineBlocked:()=>true});assert.equal(notices.length,1);
pass(west,1,7);assert.equal(notices.at(-1),"next");
assert.equal(m.hit(p,8,opt),true);assert.equal(m.hit(p,8.6,opt),false);
for(let i=2;i<6;i++)pass(west,i,7+5*i);
assert.deepEqual(finishes,[["west",true,33]]);
assert.equal(m.snapshot().west,33);
for(let i=0;i<6;i++)pass(west,i,45+4*i);
assert.deepEqual(finishes.at(-1),["west",false,20]);
for(let i=0;i<6;i++)pass(west,i,80+5*i);
assert.equal(finishes.length,2);
m.restore({west:20,east:-1,alien:0});assert.equal(m.snapshot().west,20);assert.equal(m.snapshot().east,undefined);assert.equal(m.snapshot().alien,undefined);
p.type="carp";pass(east,0,120);pass(east,0,165);assert.equal(notices.at(-1),"end");
pass(east,0,169);assert.equal(notices.at(-1),"end");
put(east,2);m.tick(p,172,opt);
for(let i=0;i<6;i++)pass(east,i,174+i*5);
assert.deepEqual(finishes.at(-1),["east",true,25]);
let label="";const ctx=new Proxy({fillText:x=>label=x},{get:(o,k)=>o[k]||(()=>{})});
put(east,0);m.render(ctx,p,{project:()=>({x:200,y:100}),width:480,height:300,elapsed:205,english:true});
assert.match(label,/East buoy circuit · 25.0s/);
const game=source("game.js"),index=source("index.html");
for(const k of ["snapshot()","restore(snapshot.coastalTrials)","restore(null)","tick(P,elapsed","hit(P,elapsed","render(ctx,P"])assert.ok(game.includes("WildCoastalTrials?."+k),k);
assert.ok(index.indexOf("./coastal-trials.js")<index.indexOf("./game.js"));
console.log("PASS: both continuous courses in all 21 shoreline eras, wet-only sequential progress, cooldown and timeout, marine hit, replay best and old saves");
