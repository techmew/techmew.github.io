const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const W={};vm.createContext(W);
for(const f of ["coast.js","marine.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,f),"utf8"),W);
const C=W.WildCoast,A=W.WildMarine;
const actor=(x,y,type="cat",r=16)=>({x,y,type,r,hp:80});
function validate(P,route){
 assert(route,"safe return missing");
 const a=[P,...(route.via?[route.via]:[]),route.landing];
 for(let i=1;i<a.length;i++){
  const [p,q]=a.slice(i-1,i+1),n=Math.ceil(Math.hypot(q.x-p.x,q.y-p.y)/5);
  for(let j=1;j<=n;j++){
   const x=p.x+(q.x-p.x)*j/n,y=p.y+(q.y-p.y)*j/n;
   assert(C.depth(x,y)>0&&!C.blocked(x,y,P.r+6),"guide indicates land or collision");
   assert(!C.piers.some(o=>x>o.x-P.r*.74&&x<o.x+o.w+P.r*.74&&y>o.y-P.r*.74&&y<o.y+o.h+P.r*.74),"guide clips a pier");
  }
 }
 assert.equal(C.area(route.landing.x,route.landing.y-41),"beach","landing reaches walkable shore");
}
for(const era of [0,45,80,100]){
 C.setYear(era);
 for(const type of ["cat","dog"]){
  const x=6783,p=actor(x,C.shore(x)+265,type);
  const g=A.shoreReturn(p);
  validate(p,g);assert(g.landing.x>x,"pull away from the narrow pier edge");
  assert(Math.abs(g.landing.x-6808)<58,"uses existing gap, no wide detour");
  const open=actor(6848,C.shore(6848)+265,type);
  assert.equal(A.shoreReturn(open),null,"no unnecessary guide in open channel");
 }
 const offshore=actor(10915,7320);
 validate(offshore,A.shoreReturn(offshore));
 assert(A.shoreReturn(offshore).via,"eastern boat requires turn");
 const clear=actor(1200,C.shore(1200)+325);
 assert.equal(A.shoreReturn(clear,"RAIN"),null);
 validate(clear,A.shoreReturn(clear,"THUNDER"));
 assert.equal(A.shoreReturn(clear,"RAIN"),null,"no stale storm route");
}
C.setYear(0);
const p=actor(6783,C.shore(6783)+265);
assert.equal(A.shoreReturn({...p,type:"carp"}),null);
assert.equal(A.shoreReturn({...p,flying:true}),null);
assert.equal(A.shoreReturn({...p,_ufoAbducting:true}),null);
const markers=[];const ctx=new Proxy({stroke(){markers.push(this.strokeStyle)}},{get:(o,k)=>o[k]??(()=>{})});
A.drawMap(ctx,x=>x,y=>y,p);assert(markers.includes("#c4fff2"),"reuse standard return line");
A.reset(p);A.effects(ctx,{project:(x,y)=>({x:x-p.x+250,y:y-p.y+250}),vw:500,vh:500});
assert(markers.filter(s=>s==="#c4fff2").length>1,"reuse standard in-world chevrons");
console.log("Port return: real west gap/east hull, route collision, quiet open shore, storms and both overlays (4 eras)");
