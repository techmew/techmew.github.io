const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),root=vm.createContext({});
for(const f of ["coast.js","tide-passage.js"])vm.runInContext(source(f),root);
const c=root.WildCoast,m=root.WildTidePassage,p={x:4600,y:0,type:"dog",hp:100,r:24};
const at=(x,d)=>Object.assign(p,{x,y:c.shore(x)+d});
const set=i=>at(...m.route[i]);
for(let year=0;year<=100;year+=5){
 c.setYear(year);
 let prev=null;
 for(let i=0;i<m.route.length;i++){
  set(i);assert.ok(c.depth(p.x,p.y)>=.16&&c.canPaddle(p.x,p.y)&&!c.blocked(p.x,p.y,p.r));
  if(prev)for(let u=0;u<=1;u+=.035){
   const x=prev.x+(p.x-prev.x)*u,y=prev.y+(p.y-prev.y)*u;
   assert.ok(c.depth(x,y)>.16&&!c.blocked(x,y,p.r),[year,i,x,y]);
  }
  prev={...p};
 }
}
c.setYear(0);
assert.deepEqual([0,3.59,3.61,4.99,5.01,6,8.95,9].map(t=>m.phase(t).kind),["slack","slack","warning","warning","ebb","ebb","ebb","slack"]);
const notes=[],pushes=[];let rewards=0;
const opt={move:(p,x,y)=>{p.x+=x;p.y+=y;pushes.push(y);},onNotice:(msg,k)=>notes.push([k,msg]),onReward:()=>rewards++};
const tick=(i,t,o)=>{set(i);m.tick(p,t,.05,{...opt,...o});};
m.restore(undefined);assert.equal(m.snapshot(),false);
tick(0,0,{disabled:true});assert.equal(notes.length,0);
p.flying=true;tick(0,1);p.flying=false;assert.equal(notes.length,0);
tick(0,2);assert.equal(notes.at(-1)[0],"start");
tick(2,3);assert.equal(notes.at(-1)[0],"start");
tick(1,4);assert.equal(notes.at(-1)[0],"shelter");assert.ok(notes.some(x=>x[0]==="warning"));
at(4600,590);let initialY=p.y;m.tick(p,6,.05,{...opt,lineBlocked:()=>true});assert.equal(p.y,initialY);
m.tick(p,6.1,.05,opt);assert.ok(p.y>initialY&&pushes.at(-1)<=4.8+1e-9);assert.equal(notes.at(-1)[0],"pulled");
at(4430,590);initialY=p.y;m.tick(p,7,.05,opt);assert.equal(p.y,initialY);
at(4600,590);initialY=p.y;m.tick(p,10,.05,opt);assert.equal(p.y,initialY);
tick(2,15,{lineBlocked:()=>true});assert.notEqual(notes.at(-1)[0],"far");
tick(2,16);assert.equal(notes.at(-1)[0],"far");
tick(3,28);assert.equal(rewards,1);assert.equal(m.snapshot(),true);
m.restore(m.snapshot());assert.equal(m.snapshot(),true);
p.type="carp";for(let i=0;i<4;i++)tick(i,30+i*4);assert.equal(rewards,1);assert.equal(notes.at(-1)[0],"again");
m.restore({true:true});assert.equal(m.snapshot(),false);
p.type="cat";tick(0,52);at(4300,-10);m.tick(p,53,.05,opt);assert.equal(notes.at(-1)[0],"abort");tick(0,55);
const ctx=new Proxy({fillText:x=>notes.push(["draw",x])},{get:(o,k)=>o[k]||(()=>{})});
m.render(ctx,p,{project:()=>({x:209,y:90}),width:500,height:315,elapsed:58,en:true});
assert.match(notes.at(-1)[1],/Calm eddy · Foam rising/);
let mapCalls=0;
const map=new Proxy({arc:()=>mapCalls++},{get:(o,k)=>o[k]||(()=>{})});
set(0);m.drawMap(map,x=>x/10,y=>y/10,p,700);assert.equal(mapCalls,1);
m.drawMap(map,x=>x/10,y=>y/10,{x:10,y:10},700);assert.equal(mapCalls,1);
for(const k of ["drawMap(bm","drawMap(mc","snapshot()","restore(snapshot.tidePassage)","restore(null)","tick(P,elapsed,dt","render(ctx,P"])assert.ok(source("game.js").includes("WildTidePassage?."+k),k);
assert.ok(source("index.html").indexOf("./tide-passage.js")<source("index.html").indexOf("./game.js"));
console.log("PASS: all 21 coast eras; phase and foam warning; reversible offshore current; sideways shelter; sequential dog/carp/cat survey; old saves and single reward; shared 2D/3D marker");
