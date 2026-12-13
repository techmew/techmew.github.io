const fs=require("node:fs"),a=require("node:assert/strict"),w={};
for(const f of ["coast.js","port-crossing.js"])new Function("window",fs.readFileSync(__dirname+"/"+f,"utf8"))(w);
const P=w.WildPortCrossing,C=w.WildCoast;
const route=[P.DOCK,P.YARD,{x:6340,y:6205},{x:6110,y:6140},{x:6110,y:6030},{x:6260,y:6010},P.EXIT];
const src=fs.readFileSync(__dirname+"/game.js","utf8"),index=fs.readFileSync(__dirname+"/index.html","utf8");
for(let yr=0;yr<=100;yr+=5){C.setYear(yr);
 for(let i=1;i<route.length;i++)for(let n=0;n<=12;n++){
 const z=route[i-1],q=route[i],p={x:z.x+(q.x-z.x)*n/12,y:z.y+(q.y-z.y)*n/12};
 a.equal(C.depth(p.x,p.y),0);a.equal(C.blocked(p.x,p.y,20),false,JSON.stringify(p));}
 P.restore(null);a.deepEqual(P.snapshot(),{known:false});
 let rewards=[],events=[],moved=0;const p={hp:80,sp:80,r:15,type:"cat",...P.DOCK};
 const opts={finish:(...result)=>rewards.push(result),notice:(m,k)=>events.push(k),move:(p,x,y)=>{moved+=y;p.y+=y;}};
 const at=(q,t)=>{Object.assign(p,q);P.tick(p,t,opts);};
 at(P.EXIT,90);a.equal(rewards.length,0);
 at(P.DOCK,112);at(P.YARD,113);
 const moving=P.loadAt(113);a.equal(moving.moving,true);at(moving,113);a.notEqual(moved,0);a.equal(p.sp,69);
 at(moving,113.18);a.equal(p.sp,69);
 at({x:6110,y:6120},114);at({x:6110,y:6020},115);at(P.EXIT,116);
 a.deepEqual(rewards,[[true,true]]);a.deepEqual(P.snapshot(),{known:true});
 at(P.DOCK,120);at(P.YARD,121);at({x:6340,y:5970},122);at(P.EXIT,123);
 a.deepEqual(rewards,[[true,true],[false,false]]);
 a.ok(events.includes("hit")&&events.includes("approach"));
}
P.restore({known:"true"});a.equal(P.snapshot().known,false);
P.restore({known:true});a.equal(P.snapshot().known,true);
const p={hp:92,sp:62,r:14,type:"dog",...P.DOCK};
P.restore(null);P.tick(p,112,{});Object.assign(p,P.YARD);P.tick({...p},113,{notice(){throw new Error("new player inherited another route");}});
const drawn=[];const ctx=new Proxy({fillRect(){drawn.push('fill');}},{get:(o,k)=>o[k]??(()=>{})});
const l=P.loadAt(1.1);P.draw(ctx,{x:l.x,y:l.y},{project:(x,y,z)=>({x:x-l.x+210,y:y-l.y+210-z}),width:420,height:420,elapsed:1.1});
a.ok(drawn.includes('fill'));
for(const call of ["WildPortCrossing?.restore(snapshot.portCrossing)","WildPortCrossing?.snapshot()","WildPortCrossing?.map(bm","WildPortCrossing?.map(mc","WildPortCrossing?.draw(ctx"])a.ok(src.includes(call),call);
a.match(index,/port-crossing\.js\?rev=port-crossing1/);
console.log("PASS 21 coast eras, dry open port route, swinging cargo impact/cooldown, safe bypass, first reward only, actor/save isolation and 2D/3D hooks");
