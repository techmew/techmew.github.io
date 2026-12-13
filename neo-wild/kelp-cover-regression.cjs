const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function context(cover=true){const vmc=vm.createContext({});for(const f of ['coast.js',...(cover?['kelp-cover.js']:[]),'marine.js'])vm.runInContext(read(f),vmc);return vmc;}
const root=context(),c=root.WildCoast,k=root.WildKelpCover;
for(let y=0;y<=100;y+=5){
 c.setYear(y);
 for(let i=0;i<k.SITES.length;i++){
  const q=k.center(c,i);assert.ok(c.depth(q.x,q.y)>=.60);assert.equal(k.indexAt(q,c),i);
  for(let a=0;a<12;a++){const x=q.x+80*Math.cos(a*Math.PI/6),b=q.y+80*Math.sin(a*Math.PI/6);assert.ok(c.canPaddle(x,b)&&!c.blocked(x,b,25));}
 }
}
c.setYear(0);
const p={...k.center(c,0),speed:170,r:22},events=[];
const move=(n,t,options={})=>{let v=false;for(let i=0;i<n;i++)v=k.tick(p,.025,t+i*.025,{ground:true,onChange:e=>events.push(e),...options});return v;};
assert.equal(move(20,1),false);assert.equal(move(12,1.5),true);assert.deepEqual(events,[true]);
assert.equal(move(1,3,{pace:55}),false);assert.equal(move(31,4,{ground:false}),false);
assert.equal(move(31,6),true);p.x+=145;assert.equal(move(1,8),false);assert.equal(k.sense(720,true),223.2);assert.equal(k.sense(225,true),153);assert.equal(k.sense(720,false),720);
function simulate(cover){
 const vmc=context(cover),c=vmc.WildCoast,m=vmc.WildMarine,x=2460,y=c.shore(x)+360,l=[];
 const p={x,y,hp:100,speed:170,r:22};m.reset(p);
 for(let i=0;i<43;i++)m.tick(.025,{P:p,elapsed:120+i*.025,onKelp:h=>l.push(h)});
 return {p,m,l};
}
const shield=simulate(true),unshield=simulate(false);
assert.equal(shield.m.state().find(a=>a.id===1).hunting,false);assert.equal(unshield.m.state().find(a=>a.id===1).hunting,true);
assert.deepEqual(shield.l,[true]);
shield.p.y+=96;shield.m.tick(.025,{P:shield.p,elapsed:122});assert.equal(shield.m.state().find(a=>a.id===1).hunting,true);
const scene=[],ctx=new Proxy({fillText:t=>scene.push(t),arc:()=>scene.push('marker')},{get:(o,k)=>o[k]||(()=>{})});
Object.assign(p,k.center(c,0));k.draw(ctx,p,{project:()=>({x:140,y:120}),width:300,height:240,elapsed:8,en:true});assert.ok(scene.includes('Kelp bed · slow down'));
k.map(ctx,x=>x/25,y=>y/25,p,800);assert.ok(scene.includes('marker'));
assert.ok(read('index.html').indexOf('./kelp-cover.js')<read('index.html').indexOf('./marine.js'));
assert.ok(read('marine.js').includes('const contact=active||')&&read('marine.js').includes('WildKelpCover?.sense'));
assert.ok(read('game.js').includes('WildKelpCover?.draw(ctx,P')&&read('game.js').includes('WildKelpCover?.map(mc'));
console.log('PASS four beds across 21 eras, staying still and moving, actual shark drops long-range chase and resumes outside; original bite path, 2D/3D and map hooks');
