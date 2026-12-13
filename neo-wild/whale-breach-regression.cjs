const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const W={};vm.createContext(W);
for(const f of ["coast.js","marine.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,f),"utf8"),W);
const C=W.WildCoast,A=W.WildMarine;
function trial(mode){
 const P={x:1800,y:7660,hp:500,r:16}; let t=130;
 const hits=[];
 A.reset(P);
 const whale=()=>A.state().find(a=>a.kind==="whale"&&a.id===8);
 function frame(){
  t+=.025;A.tick(.025,{P,elapsed:t,onHit:(a,d,k)=>{if(a.id===8)hits.push([d,k]);}});
 }
 function aim(dx,dy){const a=whale();P.x=a.x+dx;P.y=a.y+dy;}
 for(let i=0;i<950&&!whale().breachTell;i++){aim(75,0);frame();}
 const w=whale();assert(w.breachTell&&w.breach===0,"warning starts before rise");
 const strokes=[];const ctx=new Proxy({stroke(){strokes.push(this.strokeStyle);}}, {get:(o,k)=>o[k]??(()=>{})});
 const screen={project:(x,y)=>({x:x-P.x+250,y:y-P.y+250}),vw:500,vh:500};
 A.effects(ctx,screen);assert(strokes.includes("#ffc880"),"visible fixed warning ring");
 let reachedApex=false;
 for(let i=0;i<155&&whale().breachTell;i++){
  if(mode==="escape")aim(135,0);
  if(mode==="inside")aim(109,0);
  if(mode==="outside")aim(113,0);
  if(mode==="invulnerable")P.inv=3;
  if(mode==="air")P.jumpHeight=25;
  frame();const a=whale();
  assert.equal(a.x,w.x);assert.equal(a.y,w.y);
  if(a.breachTell)assert.equal(hits.length,0,"do not damage during ascent");
  reachedApex ||=a.breach>.9;
 }
 assert(reachedApex,"jump arc was dropped");
 assert.equal(whale().splash,1.05,"visible water impact even if escaped");
 assert.deepEqual(hits,mode==="stay"||mode==="inside"?[[12,"whale"]]:[]);
 A.effects(ctx,screen);assert(strokes.includes("#e8fbff"),"landing splash visible");
 for(let i=0;i<45;i++){aim(60,0);frame();}
 assert.equal(hits.length,mode==="stay"||mode==="inside"?1:0,"one hit at impact");
}
for(const mode of ["stay","escape","inside","outside","invulnerable","air"])trial(mode);
console.log("Whale breach: early fixed ring then jump and single landing wave; hit radius, evasion, air and invulnerability.");
