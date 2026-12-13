"use strict";
// Run with a pre-change webgl3d.js to compare all terrain draw instructions:
// node district-decoration-cache-regression.cjs /path/to/before.js
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {createHash}=require("node:crypto");
const current=fs.readFileSync(require("node:path").join(__dirname,"webgl3d.js"),"utf8");
const positions=[[600,1260],[2080,1150],[3420,1850],[5120,1860],[7230,1820],[1300,4000],[4020,4180],[7000,5200],[11420,4300]];
const views=positions.map(([x,y],i)=>[x,y,390,780,.81,i%2?.20:-.20,i%2?-.29:.29,.61]);
views.push([4020,4180,1366,768,1,0,0,1],[4210,4230,390,780,.81,.20,-.29,.61]);
function bench(source){
 let count=0,draw=[];
 const rec=k=>(...args)=>draw.push([k,args]);
 const env={TAU:Math.PI*2,window:{},detailNoise:n=>{count++;const x=Math.sin(n*127.1+37.19)*43758.5453;return x-Math.floor(x);},
 color:c=>c,quad:rec("quad"),pyramid:rec("pyramid"),box:rec("box"),materialBox:rec("materialBox"),
 withDetail:(_,fn)=>fn(),world:{w:14320,h:8150},roadsX:[530,1410,2320,3270,4120,5810,6800],roadsY:[465,1170,1890,3230,4230,5700]};
 const start=source.includes("let districtDecorationCache=")?source.indexOf("let districtDecorationCache="):source.indexOf("function terrain(");
 vm.createContext(env);vm.runInContext(source.slice(start,source.indexOf("let failed=false,frames=0;")),env);
 return views.map(([x,y,w,h,a,b,c,d],i)=>{
  count=0;draw=[];
  env.vis=(u,v,margin)=>{
   const sx=w/2+a*(u-x)+c*(v-y),sy=h/2+b*(u-x)+d*(v-y);
   margin+=150;
   return sx>-margin&&sx<w+margin&&sy>-margin&&sy<h+margin;
  };
  // Changed footprints and roads verify that rejection decisions are not cached.
  env.buildings=i%2?[{x:x-100,y:y-120,w:350,h:180}]:[];
  env.yRoads=i===views.length-1?[...env.roadsY,4450]:env.roadsY;
  vm.runInContext("terrain(world,roadsX,yRoads,vis,buildings);",env);
  return [count,draw.length,createHash("sha256").update(JSON.stringify(draw)).digest("hex")];
 });
}
const actual=bench(current);
if(process.argv[2]){
 const before=bench(fs.readFileSync(process.argv[2],"utf8"));
 assert.deepEqual(actual.map(x=>x.slice(1)),before.map(x=>x.slice(1)));
 assert.ok(actual.every(([n],i)=>n<before[i][0]));
 console.log(JSON.stringify({before,actual}));
}else{
 const expected=[
  [313, "876415478b6756c511b723321bcc2b7d51ab6e922011fb199d2ebed60b4cc2f4"],
  [414, "637ab05921b6509f025183a5c396d30008bbd4e5011f60dadde8df12fa0afa3e"],
  [400, "b88fe0581a08626cd6d9e85e97cc0dec534ea4eb3e1abe79c68a66ea35861f03"],
  [356, "ef4f15ae2c3d9c955d2511f30329be111cfc015700cf53d67dfae9cd63a534a8"],
  [338, "845884af5c6e43bcfb3d224ebd5847a8fc365eddd6cd41d33241fc5b0bc35e83"],
  [356, "e387ae2b33a0f738b0b3895105813b42cb85cefb207b5661281973083897df41"],
  [293, "d48840c6ba8ab135fb4b52689f98fcd758446e0bf119a976af7f79950297df2b"],
  [240, "4b092b147c7bd4abda2eb6562e06316db0e96fcbc23da20e607bf38cce6f0d1e"],
  [48, "83107c23364e6693e50457e4b17c7203297f76716b094edac9491b08067bba5a"],
  [239, "4ddea455d9ef6f0306795eaec53dff04206dff0cf7581071dd1875d974d84bbd"],
  [357, "b23a1e35b7156c91af0f7c6690ed7fe6097b6b6480c927343330af59a9ffa2f0"]
 ];
 assert.deepEqual(actual.map(x=>x.slice(1)),expected);
 assert.ok(actual[0][0]>actual[8][0]+350,"initial cache population is not repeated during travel");
 console.log("District decoration terrain: identical shape/color/order in "+views.length+" views");
}
