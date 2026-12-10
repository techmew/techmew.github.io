/* Real static mountain geometry, projected with mobile and desktop-shaped views.
 * These are CPU height-sample counts, not measured native FPS. */
"use strict";
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const {createHash}=require("node:crypto");
const read=name=>fs.readFileSync(require("node:path").join(__dirname,name),"utf8");
const extract=source=>source.slice(source.indexOf("function mountainTerrain("),source.indexOf("function terrain("));
const seed={window:{}};
vm.runInNewContext(read("mountain.js"),seed);
vm.runInNewContext(read("east-expedition.js"),seed);
const mountain=seed.window.WildMountain;
const views=[
 ["city",2800,1810,390,780,1,0,0,1],
 ["woodland",8620,1800,390,780,.78,.22,-.31,.59],
 ["woodland-shift",8915,1810,390,780,.78,.22,-.31,.59],
 ["pass",10700,2720,780,390,.81,-.18,.27,.63],
 ["meadow",11120,4425,390,780,.68,.24,-.31,.53],
 ["summit",12630,3520,390,780,.75,.16,-.23,.54],
 ["cave",13335,3810,1366,768,.78,-.21,.25,.66],
 ["coast",10020,6400,390,780,.88,.15,-.25,.54]
];
const versions=[read("webgl3d.js")];
if(process.argv[2])versions.unshift(fs.readFileSync(process.argv[2],"utf8"));
function render(src,[name,x,y,w,h,a,b,c,d]){
 let count=0;const out=[];
 const vis=(u,v,margin)=>{
  const mx=w/2+a*(u-x)+c*(v-y),my=h/2+b*(u-x)+d*(v-y);
  margin+=150;
  return mx>-margin&&mx<w+margin&&my>-margin&&my<h+margin;
 };
 const rec=type=>(...args)=>out.push([type,args]);
 const env={window:{...seed.window,WildMountain:{...mountain,height:(u,v)=>{count++;return mountain.height(u,v)}}},vis,
  quad:rec("quad"),box:rec("box"),ellipsoid:rec("ellipsoid"),pyramid:rec("pyramid"),color:c=>c,
  clamp:(v,lo,hi)=>Math.max(lo,Math.min(hi,v))};
 vm.runInNewContext(extract(src)+"\nmountainTerrain(vis);",env);
 return [name,count,createHash("sha256").update(JSON.stringify(out)).digest("hex"),out.length];
}
const actual=views.map(v=>render(versions.at(-1),v));
if(versions.length===2) {
 const before=views.map(v=>render(versions[0],v));
 for(let i=0;i<views.length;i++){
  assert.deepEqual(actual[i].slice(2),before[i].slice(2));
  assert.ok(actual[i][1]<before[i][1]);
 }
 console.log(JSON.stringify({before,actual}));
} else {
 const baseline=[
  ["city",0,"4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945",0],
  ["woodland",263,"152d2eef3015447b91df85000559140491f05dedcfce728f06bedc03fc735aa9",740],
  ["woodland-shift",345,"cbd478847093dd912d271d476425c50d5c5cad5daccba7066bbf3e4a9c762cd5",1012],
  ["pass",479,"e1c3fbec868187757345efa664714491dd833a55f185092f8e242791d36a98b4",886],
  ["meadow",544,"be6901737efe82fa3f3c3e2aca5c899ab73b0884d09a16d33592a026ebb6e7aa",1148],
  ["summit",456,"f796a1a842d195d02da7327381af0c88b76db3d4b5f98e40e7aef3fec2455f08",833],
  ["cave",430,"d02d0bf8f4e6fb4b3ff47fd7a1b044ddab4229d1ead227432585b45029830e76",807],
  ["coast",56,"bf5358bbc7fd48897b80358381319bde914d1f30f880d68d700213928a62afd6",37]
 ]; // Geometry verified against b6b26f6.
 assert.deepEqual(actual,baseline);
 console.log("Static mountain grid: 8 matched geometry snapshots and sample budgets");
}
