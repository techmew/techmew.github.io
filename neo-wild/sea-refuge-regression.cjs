const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'), root=vm.createContext({});
for(const f of ['coast.js','sea-refuge.js'])vm.runInContext(read(f),root);
const c=root.WildCoast,m=root.WildSeaRefuge;
for(let y=0;y<=100;y+=5){
 c.setYear(y);
 for(const i of [0,1]){
  const a=m.hint(c,i),b=m.getSpot(c,i);
  assert.equal(c.area(a.x,a.y),'beach');assert.ok(c.depth(b.x,b.y)>.9);
  for(let k=0;k<=1;k+=.025){const x=a.x+(b.x-a.x)*k,o=a.y+(b.y-a.y)*k;assert.ok(!c.blocked(x,o,24));}
  for(const k of [-42,0,42])assert.ok(c.canPaddle(b.x+k,b.y+15)&&!c.blocked(b.x+k,b.y+15,25));
 }
}
const p={...m.getSpot(c,0),hp:100,hunger:10,sp:4,maxSp:100,vx:0,vy:0};
const events=[],opt={onRest:(...a)=>events.push(a)};
function stay(t,count=55,extra={}){for(let i=0;i<count;i++)m.tick(p,t+i*.05,.05,{...opt,...extra});}
m.restore();
p.vx=61;stay(0);assert.equal(p.sp,4);p.vx=0;
stay(5,30);m.hit(p,6.50);stay(6.51,25);assert.equal(p.sp,4);
stay(10,55,{threatened:()=>true});assert.equal(p.sp,4);
p.flying=true;stay(15);p.flying=false;assert.equal(p.sp,4);
p.hunger=0;stay(19);p.hunger=10;assert.equal(p.sp,4);
stay(23);assert.equal(p.sp,47);assert.deepEqual(events,[[0,true]]);
stay(30);assert.equal(events.length,1);
const saved=m.snapshot();m.restore(saved,31);stay(33);assert.equal(p.sp,47);
stay(68);assert.equal(p.sp,78);assert.deepEqual(events[1],[0,false]);
Object.assign(p,m.getSpot(c,1));stay(73);assert.equal(p.sp,100);assert.deepEqual(events[2],[1,true]);assert.equal(m.snapshot().found,3);
m.restore({found:99,cooldown:[Infinity,1e10]},80);assert.equal(m.snapshot().found,0);assert.deepEqual(Array.from(m.snapshot().cooldown),[0,122]);
m.restore();Object.assign(p,m.getSpot(c,0));const lines=[];
const ctx=new Proxy({fillText:t=>lines.push(t),ellipse:()=>lines.push('rings')},{get:(o,k)=>o[k]||(()=>{})});
m.draw(ctx,p,{project:()=>({x:120,y:100}),width:400,height:300,elapsed:2,en:true});
assert.ok(lines.includes('Rest in the rings')&&lines.includes('rings'));
m.map(ctx,x=>x/20,y=>y/20,p,550);assert.equal(lines.filter(x=>x==='rings').length,4);
for(const k of ['restore(null','restore(snapshot.seaRefuge','snapshot()','tick(P,elapsed,dt','hit(P,elapsed','map(bm','map(mc','draw(ctx,P'])assert.ok(read('game.js').includes('WildSeaRefuge?.'+k),k);
assert.ok(read('index.html').indexOf('./sea-refuge.js')<read('index.html').indexOf('./game.js'));
console.log('PASS 21 eras, shore markers and playable approach, sustained stillness, damage/danger/movement interruption, per-site stamina and reload cooldown, legacy import, rendering hooks');
