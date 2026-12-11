const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=f=>fs.readFileSync(__dirname+"/"+f,"utf8"),s={};
vm.createContext(s);for(const f of ["coast.js","shore-rescue.js"])vm.runInContext(source(f),s);
const c=s.WildCoast,m=s.WildShoreRescue,[a,b]=m.sites;
const p={hp:100,type:"cat"},events=[],wins=[];
const at=(site,out=site.out)=>Object.assign(p,{x:site.x,y:c.shore(site.x)+out});
const eventsOpts={onNotice:(msg,key)=>events.push([msg,key]),onReward:site=>wins.push(site.id)};
const t=(time,extra={})=>m.tick(p,time,.05,{...eventsOpts,...extra});
for(let yr=0;yr<=100;yr+=5){
 c.setYear(yr);
 for(const site of m.sites){
  for(let out=-30;out<=site.out;out+=7){at(site,out);assert.ok(!c.blocked(p.x,p.y,16));}
  at(site);assert.ok(c.canPaddle(p.x,p.y));assert.ok(p.y<c.END);assert.equal(c.area(p.x,p.y),"ocean");
 }
}
c.setYear(0);m.restore(undefined);at(a);
t(0,{lineBlocked:()=>true});p.flying=true;t(.1);p.flying=false;assert.equal(events.length,0);
t(.2);
assert.equal(events.at(-1)[1],"follow");
m.scare(p,.3,eventsOpts);m.scare(p,.4,eventsOpts);assert.equal(events.filter(e=>e[1]==="panic").length,1);
let label;
const ctx=new Proxy({fillText:x=>{label=x}},{get:(o,k)=>o[k]||(()=>{})});
const draw=time=>m.render(ctx,p,{width:500,height:500,project:()=>({x:200,y:200}),elapsed:time});
draw(.5);assert.equal(label,"海鳥を待とう");draw(3);assert.equal(label,"砂浜へ誘導");
at(a,a.out-250);t(3);assert.equal(events.at(-1)[1],"lost");
function lead(site,start){
 at(site);t(start,{en:true});assert.equal(events.at(-1)[0],"Seabird found! Lead it to dry sand.");
 for(let i=1;i<=400;i++){at(site,Math.max(-35,site.out-i*2.9));t(start+i*.05);}
}
lead(a,5);assert.deepEqual(wins,["westGull"]);
m.restore(["westGull","westGull","invalid"]);assert.deepEqual(Array.from(m.snapshot()),["westGull"]);
at(a);const n=events.length;t(30);assert.equal(events.length,n);
at(b);t(31);p.hp=0;t(32);p.hp=100;
lead(b,33);assert.deepEqual(wins,["westGull","eastGull"]);
assert.deepEqual(Array.from(m.snapshot()),["westGull","eastGull"]);
const game=source("game.js"),index=source("index.html");
for(const hook of ["restore(null)","restore(snapshot.shoreRescue)","snapshot()","tick(P,elapsed,dt","scare(P,elapsed","render(ctx,P"]){
 assert.ok(game.includes("WildShoreRescue?."+hook),hook);
}
assert.ok(index.indexOf("./shore-rescue.js?rev=")>-1&&index.indexOf("./shore-rescue.js?rev=")<index.indexOf("./game.js?rev="));
console.log("PASS: both real shoreline routes all eras; rescue, scare, loss/retry, death, old saves and render");
