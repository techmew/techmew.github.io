const fs=require("node:fs"),a=require("node:assert/strict"),w={};
for(const f of ["coast.js","mountain.js","coastal-typhoon.js"])new Function("window",fs.readFileSync(__dirname+"/"+f,"utf8"))(w);
const C=w.WildCoast,T=w.WildCoastalTyphoon,M=w.WildMountain;
const qc=()=>({x:T.ROAD_X,y:6300,type:"cat",r:16,hp:60,sp:80});
function simulate(p,options={}) {
 let now=205,events=[],reward=0,dx=0,dy=0;
 const opts={weather:"THUNDER",notice:(text,kind)=>events.push([text,kind]),move:(o,x,y)=>{o.x+=x;o.y+=y;dx+=x;dy+=y;},reward:()=>{reward++;return true;},...options};
 return {p,events,opts,get moved(){return [dx,dy];},get reward(){return reward;},get time(){return now;},tick(seconds=.025,against){
  for(let end=now+seconds;now<end-.00001;){const dt=Math.min(.025,end-now);now+=dt;T.tick(p,now,dt,opts);against?.(p,now);}
 }};
}
for(let year=0;year<=100;year+=5){
 C.setYear(year);
 for(let j=0;j<15;j++){
  const path1=[{x:T.ROAD_X,y:6310},T.REFUGE],path2=[{x:9650,y:6280},T.DIVERSION,{x:T.ROAD_X,y:6020},T.REFUGE];
  for(const path of [path1,path2])for(let i=1;i<path.length;i++){
   const [a0,b]=[path[i-1],path[i]],f=j/14,x=a0.x+(b.x-a0.x)*f,y=a0.y+(b.y-a0.y)*f;
   a.equal(C.depth(x,y),0);a.equal(C.blocked(x,y,16),false);a.equal(M.blocked(x,y,16),false,`${year} ${x},${y}`);
  }
 }
 T.restore(null);
 const p=qc(),g=simulate(p);g.tick(.025);a.equal(T.state(g.time).id,"warning");a.equal(g.events[0][1],"warning");
 const press=()=>{p.x=T.ROAD_X;p.y=6330;};
 g.tick(T.WARN+4,press);a.equal(T.state(g.time).id,"front");a.ok(g.moved[0]>20&&g.moved[1]<-18);a.ok(T.multiplier(p,g.time)<.88);
 const life=p.hp;
 g.tick(T.EYE+1-(g.time-205),press);a.equal(T.state(g.time).id,"eye");
 const settled=g.moved;g.tick(.35,press);a.deepEqual(g.moved,settled);
 g.tick(T.RETURN+1-(g.time-205),press);a.equal(T.state(g.time).id,"back");a.ok(g.moved[0]<settled[0]&&g.moved[1]>settled[1]);
 Object.assign(p,T.REFUGE);
 const before=g.moved;g.tick(2.45);a.equal(g.reward,1);a.deepEqual(g.moved,before);a.equal(p.hp,life);a.equal(T.snapshot().known,true);
 g.tick(.8);a.equal(g.reward,1);a.equal(T.multiplier(p,g.time),1);
 a.deepEqual(g.events.filter(([,k])=>["warning","front","eye","back","finish"].includes(k)).map(([,k])=>k),["warning","front","eye","back","finish"]);
}
T.restore({known:"true"});a.equal(T.snapshot().known,false);
T.restore({known:true});const continued=simulate(qc(),{en:true});continued.tick(.025);Object.assign(continued.p,T.REFUGE);continued.tick(9);a.equal(continued.reward,0);a.equal(continued.events[0][0].startsWith("Typhoon"),true);
T.restore(null);let rejected=0;
const rejectedSim=simulate(qc(),{reward:()=>{rejected++;return rejected>1;}});rejectedSim.tick(.025);Object.assign(rejectedSim.p,T.REFUGE);rejectedSim.tick(8);a.equal(rejected,1);a.equal(T.snapshot().known,false);rejectedSim.tick(.8);a.equal(rejected,2);a.equal(T.snapshot().known,true);
T.restore(null);const wet=simulate(qc());wet.tick(.025);wet.tick(6.65);let hitP=false;const hitsBefore=wet.events.filter(([,k])=>k==="hit").length;
wet.tick(3,(p,at)=>{const st=T.state(at),r=st&&T.debrisAt(st,0);if(r)Object.assign(p,r);if(p.sp<80)hitP=true;});
a.ok(hitP);a.ok(wet.events.filter(([,k])=>k==="hit").length-hitsBefore<=2);a.equal(wet.p.hp,60);
for(const actor of [{flying:true},{type:"carp"},{_ufoAbducting:true}]){
 T.restore(null);const f=simulate({...qc(),...actor});f.tick(7);a.equal(f.events.length,0);a.deepEqual(f.moved,[0,0]);
}
T.restore(null);w.WildCatastrophe={state:()=>({kind:"tsunami"})};
const pending=simulate(qc());pending.tick(8);a.equal(pending.events.length,0);delete w.WildCatastrophe;
T.restore(null);w.WildDisaster={floodDepth:()=>.43};const flooded=simulate(qc());flooded.tick(8);a.equal(flooded.events.length,0);delete w.WildDisaster;
T.restore(null);
const draw=simulate(qc());draw.tick(.025);draw.tick(7,(p)=>Object.assign(p,{x:10080,y:6330}));
const track=[];const ctx=new Proxy({fill(){track.push("fill");},stroke(){track.push("s");},strokeText(){track.push("text");}},{get:(o,k)=>o[k]??(()=>{})});
const view={project:(x,y,z)=>({x:x-draw.p.x+225,y:y-draw.p.y+180-z}),width:450,height:360,elapsed:draw.time};
T.draw(ctx,draw.p,view);a.ok(track.includes("fill")&&track.includes("s"));a.ok(track.length<43);
T.map(ctx,x=>x/80,y=>y/80,draw.p,draw.time);a.ok(track.length>3);
const src=fs.readFileSync(__dirname+"/game.js","utf8"),index=fs.readFileSync(__dirname+"/index.html","utf8");
for(const call of ["WildCoastalTyphoon?.tick(", "WildCoastalTyphoon?.restore(snapshot.coastalTyphoon)", "WildCoastalTyphoon?.multiplier(P,elapsed)", "WildCoastalTyphoon?.draw(ctx", "WildCoastalTyphoon?.map(mc","WildCoastalTyphoon?.map(bm"])a.ok(src.includes(call),call);
a.match(index,/coastal-typhoon\.js\?rev=coastal-typhoon1/);
console.log("PASS: 21 coastal eras, two physically open approach routes, warning + real push/surge/eye/reversal, one-time authenticated save rewards, sheltered escape, stamina hit + cooldown, tsunami/flood guards and bounded shared overlays");
