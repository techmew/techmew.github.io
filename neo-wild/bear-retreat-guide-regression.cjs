const fs=require("node:fs"),vm=require("node:vm"),a=require("node:assert/strict"),path=require("node:path");
const s=fs.readFileSync(path.join(__dirname,"game.js"),"utf8");
const start=s.indexOf("let bearRetreatGuide=null;"),stop=s.indexOf("function getObjective(){",start);
a.ok(start>=0&&stop>start);
const newP=()=>({type:"cat",level:2,hp:29,maxHp:85,groundZ:0,flying:false,hunger:90,lastCombatAt:50,x:10,y:15});
const bear={type:"oldBear",strongBoss:true,hp:365,x:65,y:17};
const ctx={P:newP(),mode:"play",mobs:[bear],elapsed:50,home:false,wall:false,style:"reach",den:{x:240,y:125},
 bearStyle:()=>ctx.style,atDen:()=>ctx.home,closestDen:()=>ctx.den,lineBlocked:()=>ctx.wall,
 dist:(x,y)=>Math.hypot(x.x-y.x,x.y-y.y),starterText:(ja,en)=>ctx.en?en:ja};
vm.createContext(ctx);vm.runInContext(s.slice(start,stop),ctx);
const read=()=>vm.runInContext("firstBearRetreatGoal()",ctx);
a.equal(read().retreat,true);a.equal(read().label,"老熊から離れ、巣に帰る");
ctx.en=true;ctx.wall=true;ctx.elapsed=55;a.equal(read().label,"Break from the bear · Return to den");
a.equal(read().x,240);ctx.elapsed=70;a.equal(read(),null);
ctx.P=newP();ctx.elapsed=50;a.equal(read(),null);
ctx.wall=false;bear.salvageCacheId="cache";a.equal(read(),null);delete bear.salvageCacheId;
bear.apexHunter=true;a.equal(read(),null);delete bear.apexHunter;
ctx.P.hp=65;a.equal(read(),null);ctx.P.hp=24;ctx.P.hunger=10;a.equal(read(),null);ctx.P.hunger=100;
ctx.P.level=6;a.equal(read(),null);ctx.P.level=2;ctx.style=null;a.equal(read(),null);ctx.style="quick";
a.equal(read().retreat,true);ctx.home=true;a.equal(read(),null);ctx.home=false;
a.equal(read().retreat,true);bear.hp=0;a.equal(read(),null);
console.log("PASS early regular-bear threat only; wall memory, no stale timeout, low health, hunger priority, live gear, no reused actor, den arrival, no defeated/apex/salvage misleading markers");
