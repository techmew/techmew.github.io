const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const W={};vm.createContext(W);
for(const f of ["coast.js","marine.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,f),"utf8"),W);
const C=W.WildCoast,A=W.WildMarine,P={x:1750,y:C.shore(1750)-17,hp:500,r:16};
const crab=()=>A.state().find(a=>a.kind==="crab"&&a.homeX===1750);
const set=(x,y)=>{P.x=x;P.y=y;};
let t=130,hits=[],warn=0;
function frame(){t+=.03;A.tick(.03,{P,elapsed:t,onWarn:a=>{if(a.id===crab().id)warn++;},onHit:(a,d)=>{if(a.id===crab().id)hits.push(d);}});}
function setup(){set(1810,C.shore(1750)-17);A.reset(P);warn=0;hits=[];}
const strike=(damage=12)=>{const a=crab();return A.strikePlayerTarget(P,t,{facing:Math.atan2(a.y-P.y,a.x-P.x),reach:30,arc:1,damage});};
function trigger(){frame();assert.equal(warn,1);assert(crab().tell>.7);while(crab().tell>0)frame();}
setup();const a=crab();set(a.x-36,a.y);assert.equal(strike().remaining,62,"ordinary rear hit unchanged");
setup();trigger();assert.deepEqual(hits,[18],"original hit occurs exactly once");
set(crab().x-36,crab().y);assert.equal(strike().remaining,62,"impact frame is not a counter");
for(let i=0;i<9;i++)frame();
assert.equal(strike().remaining,44,"rear counter gains 50%");
set(crab().x+36,crab().y);assert.equal(strike().remaining,32,"front unchanged");
set(crab().x,crab().y-24);assert.equal(strike().remaining,20,"side unchanged");
assert.deepEqual(hits,[18],"no prolonged damage during recovery");
for(let i=0;i<45;i++)frame();set(crab().x-36,crab().y);
assert.equal(strike().remaining,8,"bonus expires");
setup();frame();set(crab().x-52,crab().y);while(crab().tell>0)frame();assert.deepEqual(hits,[],"step behind before snap safely");
for(let i=0;i<9;i++)frame();
const strokes=[];const ctx=new Proxy({stroke(){strokes.push(this.strokeStyle);}}, {get:(obj,k)=>obj[k]??(()=>{})});
A.effects(ctx,{project:(x,y)=>({x:x-P.x+150,y:y-P.y+150}),vw:300,vh:300});
assert(strokes.includes("#ffde90"),"visible rear recovery marker");
assert.equal(strike(54).killed,true,"the bonus can defeat a crab normally");
assert.equal(strike(),null,"defeated crab cannot be hit again");
console.log("crab flank: wind-up, single snap, rear cue/bonus, direction, expiry, evade and kill OK");
