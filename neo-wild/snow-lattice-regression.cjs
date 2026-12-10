// Run: node neo-wild/snow-lattice-regression.cjs
"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),{createHash}=require("node:crypto");
const src=fs.readFileSync(__dirname+"/webgl3d.js","utf8");new Function(src);
const a=src.indexOf("  const snow=clamp(o.snowpack||0,0,1);"),b=src.indexOf("  // Lightweight water wakes",a);
const harness=(code,config)=>{
 const counts={noise:0,triangles:0,uploads:0,frames:0},result=[];
 const gl={ARRAY_BUFFER:1,STATIC_DRAW:2,bindBuffer(){},bufferData(){counts.uploads++}};
 const env={o:{snowpack:config.snow,waterAt:(x,y)=>config.water&&x>12300+(config.movingWater?counts.frames*12:0)&&x<12600?.2:0,disasterEvents:[]},window:{WildMountain:{height:(x,y)=>Math.sin(x*.01)*10+Math.cos(y*.02)*5,snowCover:(x,y)=>config.alpine?Math.max(0,Math.min(1,(x-11800)/1400)):0}},vw:380,vh:780,dpr:config.dpr,cam:{x:12200,y:3350},VIEW:{a:.75,b:.16,c:-.23,d:.54},WORLD:{w:13500,h:6000},elapsed:0,gl,snowBuffer:{},snowCacheKey:"",snowBuild:null,snowCount:0,snowRebuilds:0,meshData:new Float32Array(300000),meshLength:36,detailScope:0,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),detailNoise:v=>{counts.noise++;const n=Math.sin(v*1.23)*2457.83;return n-Math.floor(n)},color:()=>[1,1,1],isVisible:()=>true};
 env.meshData[0]=371;env.triangle=(...args)=>{counts.triangles++;result.push(args);env.meshLength+=36;};
 const step=new Function("env","with(env){"+code+"}");
 do{step(env);env.elapsed+=1/60;counts.frames++;if(counts.frames>200)throw Error("snow build did not finish");}while(env.snowBuild!==null);
 if(env.meshLength!==36||env.meshData[0]!==371||env.detailScope!==0)throw Error("dynamic mesh contaminated");
 return {counts,result,snowCount:env.snowCount};
};

// Each digest covers every vertex and tint in submission order.
const scenes=[
 [{snow:.66,alpine:true,water:true,dpr:2},6962,13,6444,4254,"996f2fd9133e8146ff28c8b958e8ededc69c09a61b9cf2cd5ad205db1d7f0983"],
 [{snow:1,alpine:false,water:false,dpr:2},7392,13,6444,4254,"a1bd73a9f5aeaa5f1198eb96acba749797b16989ce8b1526ee8909f633a614c8"],
 [{snow:0,alpine:true,water:true,dpr:1},4130,12,5092,3492,"a390b548a920c474f3d03ffd7709dd12103cbed6467c91163ee37cdfe09a706f"],
 [{snow:.15,alpine:false,water:false,dpr:1},246,15,6964,4438,"f3a4cb5ce309a96528c8481f163939e20f7cb990300b6e2a54758397d1c87c7b"],
 [{snow:.66,alpine:true,water:true,dpr:2,movingWater:true},7244,13,6444,4254,"501cf1fc8c82b2fee65a9805d16ae21901cd2303821f7e3f6abe74fb6a40c596"]
];
for(const [config,triangles,frames,before,maxNoise,expectedSha] of scenes){
 const {counts,result}=harness(src.slice(a,b),config);
 assert.equal(counts.triangles,triangles);
 assert.equal(counts.frames,frames);
 assert.equal(counts.uploads,1);
 assert(counts.noise<=maxNoise&&counts.noise<before);
 assert(result.every(t=>t.slice(0,3).every(p=>p.every(Number.isFinite))));
 // Math.sin/cos may differ by a last bit across different JS engines/CPUs.
 // Stored JS/V8 baseline is normalized below for portable CI comparisons.
 const quantized=result.map(t=>t.map(p=>p.map(v=>Math.round(v*1e8))));
 const sha=createHash("sha256").update(JSON.stringify(quantized)).digest("hex");
 assert.equal(sha,expectedSha);
}
console.log("PASS bounded snow lattice reuse, stable vertices, and moving water",scenes.length,"scenes");
