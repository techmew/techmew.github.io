const fs=require("node:fs"),assert=require("node:assert/strict");
const w={};for(const f of ["coast.js","shore-windbreak.js","severe-weather.js"])new Function("window",fs.readFileSync(__dirname+"/"+f,"utf8"))(w);
const C=w.WildCoast,R=w.WildShoreWindbreak,S=w.WildSevereWeather;
let drawn=0;
const ctx=new Proxy({stroke(){drawn++;}},{get:(o,k)=>o[k]??(()=>{})});
for(let yr=0;yr<=100;yr+=5){
 C.setYear(yr);R.restore(null);
 for(const [i,r] of R.ROUTES.entries()){
  const [a,b,c]=R.points(C,r);
  for(const [z1,z2] of [[a,b],[b,c]])for(let j=0;j<=20;j++){
   const t=j/20,x=z1.x+(z2.x-z1.x)*t,y=z1.y+(z2.y-z1.y)*t;
   assert.equal(C.depth(x,y),0);assert.equal(C.blocked(x,y,25),false);
  }
  let count=0,events=[];const opt={reward:()=>count++,notice:(msg,s)=>events.push(s)};
  const p={...a,type:i?"dog":"cat",hp:100,r:16};
  R.tick(p,120,"RAIN",opt);assert.equal(events.length,0);
  Object.assign(p,c);R.tick(p,121,"WIND",opt);assert.equal(count,0);
  Object.assign(p,a);R.tick(p,122,"WIND",opt);Object.assign(p,c);R.tick(p,123,"WIND",opt);
  assert.equal(count,0);Object.assign(p,b);R.tick(p,124,"WIND",opt);
  Object.assign(p,c);R.tick(p,125,"WIND",opt);assert.equal(count,1);
  assert.deepEqual(events,["start","next","finish"]);
  for(const [j,point] of [a,b,c].entries()){Object.assign(p,point);R.tick(p,140+j,"THUNDER",opt);}
  assert.equal(count,1);
  const g=S.gust(3.9,"WIND",Math.PI/2),down={...c,y:c.y+42,type:"dog",hp:100,r:16};
  function gustMoved(q){let dy=0;S.tick(.03,{P:q,elapsed:3.9,weather:"WIND",windDirection:Math.PI/2,insideShelter:()=>false,cover:R.cover,move:(o,x,y)=>{dy+=y}});return dy;}
  assert.ok(gustMoved(down)<gustMoved({...down,x:down.x+210})*.24);
  assert.equal(R.cover({...down,y:c.y-42},g),false);
  assert.equal(R.cover({...down,flying:true},g),false);assert.equal(R.cover(down,{x:1,y:0}),false);
  drawn=0;R.draw(ctx,p,{project:(x,y,z)=>({x:x-c.x+210,y:y-c.y+210-z}),width:420,height:420,elapsed:5,weather:"WIND"});assert.ok(drawn>=5);
  drawn=0;R.map(ctx,x=>x,y=>y,p,"THUNDER");assert.equal(drawn,2);
 }
 assert.deepEqual(R.snapshot(),{found:3});
}
R.restore({found:999});assert.deepEqual(R.snapshot(),{found:0});
R.restore({found:2});assert.deepEqual(R.snapshot(),{found:2});
const [a,b,c]=R.points(C,R.ROUTES[0]),p={...a,type:"cat",hp:100};
let count=0;const opt={reward:()=>count++};
R.tick(p,20,"WIND",opt);Object.assign(p,b);R.tick(p,21,"WIND",opt);const other={...p,...c};R.tick(other,22,"WIND",opt);assert.equal(count,0);
R.restore({found:0});Object.assign(p,a);R.tick(p,90,"THUNDER",opt);Object.assign(p,b);R.tick(p,151,"THUNDER",opt);Object.assign(p,c);R.tick(p,152,"THUNDER",opt);assert.equal(count,0);
const source=fs.readFileSync(__dirname+"/game.js","utf8"),index=fs.readFileSync(__dirname+"/index.html","utf8");
for(const needle of ["shoreWindbreak:window.WildShoreWindbreak?.snapshot()","restore(snapshot.shoreWindbreak)","WildShoreWindbreak?.cover(o,g)","WildShoreWindbreak?.map(bm","WildShoreWindbreak?.map(mc","WildShoreWindbreak?.draw(ctx"])assert.ok(source.includes(needle),needle);
assert.match(index,/shore-windbreak\.js\?rev=shore-windbreak1/);
console.log("PASS 21 eras, real gust reduction, fair weather exclusion, dry open paths, ordered + unique rewards, player isolation, save compatibility and shared renderer");
