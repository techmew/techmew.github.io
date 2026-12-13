"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),read=f=>fs.readFileSync(__dirname+"/"+f,"utf8");
const W={};for(const f of ["coast.js","marine.js"])new Function("window",read(f))(W);
const C=W.WildCoast,M=W.WildMarine;
const grid=(x,era)=>{
 const v=Math.min(13600,Math.max(0,x)),a=Math.floor(v/200)*200,t=(v-a)/200;
 const s=p=>Math.max(6350,6580+96*Math.sin(p/590)+47*Math.sin(p/211)-Math.max(0,era-40)*2.8);
 return s(a)*(1-t)+s(a+200)*t;
};
const TEST_YEARS=[0,10,20,45,75,100,40,0];
for(const era of TEST_YEARS){
 C.setYear(era);
 for(let x=-33;x<=13700;x+=17.3)assert.equal(C.shore(x),grid(x,era));
 const vis=(x,y,r)=>Math.abs(x-1750)<=r+460&&y>=6100&&y-r<7300;
 const before=[],after=[];
 C.eachSurface((p,c,z)=>before.push({p,c,z}),vis);
 assert(before.length>10);
 C.eachSurface((p,c,z)=>after.push({p,c,z}),vis);
 assert.deepEqual(after,before);
 assert.strictEqual(after[0].p,before[0].p,"geometry reused within era");
}
let reads=0;
const original=W.WildCoast;
W.WildCoast={...original,depth(...p){reads++;return C.depth(...p);},blocked(...p){reads++;return C.blocked(...p);}};
W.WildSevereWeather={frameWeather:()=>({weather:"CLEAR",elapsed:20})};
const P={x:2030,y:C.shore(2030)-45,r:16,type:"cat",hp:100};
M.reset(P);let lineCount;
const c=new Proxy({stack:[],save(){this.stack.push(this.strokeStyle);},restore(){this.strokeStyle=this.stack.pop();},lineTo(){if(this.strokeStyle==="#e7faf3"||this.strokeStyle==="#9ddad9")lineCount++;}}, {get:(o,k)=>o[k]??(()=>{})});
const render=(w=1080)=>{
 reads=0;lineCount=0;
 M.effects(c,{project:(x,y)=>({x:x-P.x+540,y:y-P.y+400}),vw:w,vh:810});return [reads,lineCount];
};
const build=render(),warm=render();
assert(build[0]>90&&build[1]>24);
assert(warm[0]<build[0]*.15,"avoid repeated terrain validation");
assert.equal(warm[1],build[1],"same number of visible wave segments");
assert(render(520)[1]<warm[1],"camera clipping remains live");
C.setYear(50);P.y=C.shore(P.x)-45;
const laterBuild=render();assert(laterBuild[0]>90,"era rebuilds geometry");
const laterWarm=render();assert(laterWarm[0]<laterBuild[0]*.2,"new era reuse "+JSON.stringify([laterBuild,laterWarm]));
const resize=read("game.js").split("function resize()")[1].split("\n")[0];
const runResize=new Function("window","canvas","ctx","let coarseDisplay,vw,vh,dpr,mode='play'; function resize()"+resize+";resize();return [dpr,canvas.width,canvas.height];");
const screen=(mobile,dpr)=>({matchMedia:()=>({matches:mobile}),innerWidth:400,innerHeight:800,devicePixelRatio:dpr});
assert.deepEqual(runResize(screen(true,3),{}, {setTransform(){}}),[1.5,600,1200]);
assert.deepEqual(runResize(screen(false,3),{}, {setTransform(){}}),[1.8,720,1440]);
assert.deepEqual(runResize(screen(true,1),{}, {setTransform(){}}),[1,400,800]);
console.log(JSON.stringify({stableTerrainChecks:warm[0],uncachedFrameTerrainChecks:build[0],foamSegments:warm[1],mobileOverlayPixelsBefore:1036800,mobileOverlayPixelsAfter:720000}));
