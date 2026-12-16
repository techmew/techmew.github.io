const a=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync('world-end.js','utf8'),game=fs.readFileSync('game.js','utf8'),web=fs.readFileSync('webgl3d.js','utf8');
const mem=new Map(); let fail=false;
const win={};
new Function('window','localStorage',src)(win,{getItem:k=>mem.get(k)??null,setItem(k,v){if(fail)throw Error('denied');mem.set(k,v)},removeItem:k=>mem.delete(k)});
const api=win.WildWorldEnd;
const make=()=>{
 const player={x:2980,y:2800,r:16,hp:100};
 const ev=[],mobs=[];
 const food=[{kind:'car',key:'p:1:3240:2810',x:3240,y:2810},{kind:'sign',key:'p:2:3300:2810',x:3300,y:2810},{kind:'car',key:'p:3:3360:2810',x:3360,y:2810}, ...Array.from({length:5},(_,i)=>({kind:'building',key:'b:'+(4+i)+':'+(3350+45*i)+':2850',x:3350+45*i,y:2850}))];
 const e={P:player,mobs,WORLD:{w:10100,h:6600},year:100,dt:.05,elapsed:12000,food,onConsume:(f,s)=>ev.push([f.key,api.growth(s)])};
 const step=()=>{e.elapsed+=e.dt;api.tick(e);};
 const seed={version:1,stage:'active',year:100,x:3200,y:2800,hp:3600};
 api.persist(seed);step();
 return {food,e,step,m:mobs[0],ev,seed};
};
function feedLoop(q){q.m.worldEndCooldown=3;q.m.worldEndFeedDelay=0;q.step();a.ok(q.m.worldEndFeeding);for(let i=0;i<64&&q.m.worldEndFeeding;i++)q.step();a.equal(q.m.worldEndFeeding,null);}
{
 const q=make();a.equal(q.m.worldEndForm,0);
 for(let i=0;i<7;i++)feedLoop(q);
 a.deepEqual(q.ev.map(x=>x[1]),[1,1,2,3,3,4,5]);
 a.equal(q.ev.length,new Set(q.ev.map(x=>x[0])).size);
 const saved=api.read(),fresh=api.makeMob(saved);
 a.equal(fresh.worldEndForm,5);a.equal(api.diet(saved).length,7);
 a.ok(api.persist({...q.seed,eaten:['bogus',q.ev[0][0],q.ev[0][0]]}));
 a.deepEqual(api.diet(api.read()),[q.ev[0][0]]);
 a.equal(api.growth(api.read()),1);
 q.m.hp=0;a.equal(api.defeat(q.m,100),true);a.equal(api.read().stage,'defeated');a.equal(api.tick(q.e),false);
}
{
 const q=make();q.m.worldEndCooldown=3;q.m.worldEndFeedDelay=0;q.step();
 const f=q.m.worldEndFeeding;a.ok(f);q.m.hp-=25;q.step();
 a.equal(q.m.worldEndFeeding,null);a.equal(q.m.worldEndOpening,2.4);a.equal(api.diet(api.read()).length,0);
 a.equal(q.ev.length,0);
}
{
 const q=make();q.m.worldEndCooldown=3;q.m.worldEndFeedDelay=0;q.step();fail=true;
 for(let i=0;i<64&&q.m.worldEndFeeding;i++)q.step();
 a.equal(api.diet(api.read()).length,0);a.equal(q.ev.length,0);fail=false;
}
{
 const b1={seed:1,x:10,y:9},b2={seed:2,x:20,y:10},p1={seed:3,x:30,y:9};
 api.persist({version:1,stage:'active',year:100,x:3000,y:2800,hp:3600,eaten:[api.foodKey(b1,true)]});
 const test=new Function('window','B','P','let buildings=[],streetProps=[];'+game.slice(game.indexOf('let endOriginalBuildings='),game.indexOf('function generateWorld(){'))+'endOriginalBuildings=B;endOriginalProps=P;syncWorldEndTerrain(true);const first=[buildings,streetProps];window.WildWorldEnd.reset();syncWorldEndTerrain(true);return [first,[buildings,streetProps]];');
 a.deepEqual(test(win,[b1,b2],[p1]),[[[b2],[p1]],[[b1,b2],[p1]]]);
}
{
 let tris=0,orbs=0;
 const finite=v=>a.ok(Number.isFinite(v));
 const draw=new Function('window','clamp','color','triangle','ellipsoid','TAU','let animalLift=0,actorDetail=null;'+web.slice(web.indexOf('function worldEndMesh'),web.indexOf('function animal(m,player,clock)'))+'return worldEndMesh;')({},(v,l,h)=>Math.min(h,Math.max(l,v)),x=>x,(a,b,c)=>{a.forEach(finite);b.forEach(finite);c.forEach(finite);tris++},(...v)=>{v.slice(0,6).forEach(finite);orbs++},Math.PI*2);
 const complexity=[];
 for(let f=0;f<6;f++){tris=orbs=0;draw({x:700,y:900,r:345,dir:3,worldEndForm:f,worldEndFeeding:f%2?{x:760,y:930}:null},12);complexity.push(tris+orbs);a.ok(tris>=80);a.ok(orbs>=15);a.ok(tris+orbs<3400);}
 a.ok(complexity.every((n,i)=>!i||n>complexity[i-1]));
}
console.log('PASS 6 saved forms; 7 exclusive foods; hit interruption; rejected writes; consumed collisions/render lists + reset; six finite mesh levels');
