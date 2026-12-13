"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/marine.js","utf8");
const coast=fs.readFileSync(__dirname+"/coast.js","utf8");
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function nearest(o,a,b){
 const dx=b.x-a.x,dy=b.y-a.y;
 const t=Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/(dx*dx+dy*dy)));
 return dist(o,{x:a.x+t*dx,y:a.y+t*dy});
}
function whale(type){
 const W=vm.createContext({});vm.runInContext(coast,W);vm.runInContext(source,W);
 const M=W.WildMarine,C=W.WildCoast,P={x:1800,y:7660,hp:100,r:16,type};
 let t=130;
 const tick=()=>M.tick(.025,{P,elapsed:t+=.025});
 const w=()=>M.state().find(a=>a.id===8);
 M.reset(P);
 for(let i=0;i<950&&!w().breachTell;i++){P.x=w().x+75;P.y=w().y;tick();}
 const danger=w();assert(danger.breachTell);
 P.x=danger.x;P.y=danger.y+150;
 const start={...P};
 const g=M.shoreReturn(P);assert(g?.avoid,"the fixed splash circle triggers the existing shore guide");
 const pts=[P,...(g.via?[g.via]:[]),g.landing];
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts.slice(i-1,i+1);
  assert(nearest(danger,a,b)>=123,"route crossed the splash radius and its margin");
  for(let j=1;j<=30;j++)assert(C.depth(a.x+(b.x-a.x)*j/30,a.y+(b.y-a.y)*j/30)>0);
 }
 const widths=[];const ctx=new Proxy({stroke(){widths.push(this.lineWidth)}},{get:(o,k)=>o[k]??(()=>{})});
 M.drawMap(ctx,x=>x,y=>y,P);assert(widths.includes(2.4));
 M.effects(ctx,{project:(x,y)=>({x:x-P.x+250,y:y-P.y+250}),vw:500,vh:500});assert(widths.includes(2.8));
 assert.deepEqual(P,start,"route never modifies player or saved state");
 for(let i=0;i<130&&w().breachTell;i++)tick();
 assert(!M.shoreReturn(P)?.avoid,"same-position route recovers after impact");
}
for(const type of ["cat","dog"])whale(type);
function shark(){
 const W={WildCoast:{START:6000,END:8100,WIDTH:14000,WADE_LIMIT:.35,stage:()=>0,piers:[],props:[],
  shore:()=>6750,depth:(_,y)=>y>6750?1:0,area:(_,y)=>y>6750?"ocean":"beach",blocked:()=>false}};
 new Function("window",source)(W);
 const M=W.WildMarine,P={x:850,y:7200,hp:100,r:16,type:"cat"};
 M.reset(P);
 assert(M.shoreReturn(P)&&!M.shoreReturn(P).avoid,"idle marine life does not divert the route");
 let elapsed=121;
 M.tick(.03,{P,elapsed});
 assert(M.state().find(a=>a.id===0).tell>0);
 const g=M.shoreReturn(P);
 assert(g?.avoid&&g.via,"player already in the bite lane is guided sideways first");
 assert(g.via.y>=P.y||Math.abs(g.via.x-P.x)>100);
 for(let i=0;i<40;i++)M.tick(.03,{P,elapsed:elapsed+=.03});
 assert(!M.shoreReturn(P)?.avoid,"no lingering reroute after the charge");
}
shark();
console.log("Return route: live whale and shark telegraphs, outward exit, map/scene and immediate reset");
