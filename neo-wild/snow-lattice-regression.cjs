// Run: node neo-wild/snow-lattice-regression.cjs
"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const src=fs.readFileSync(__dirname+"/webgl3d.js","utf8");new Function(src);
const a=src.indexOf("  const snow=clamp(o.snowpack||0,0,1);"),b=src.indexOf("  // Lightweight water wakes",a);
const harness=(code,config)=>{
 const counts={noise:0,triangles:0,uploads:0,frames:0},result=[];
 const gl={ARRAY_BUFFER:1,STATIC_DRAW:2,bindBuffer(){},bufferData(){counts.uploads++}};
 const env={o:{snowpack:config.snow,waterAt:(x,y)=>config.water&&x>12300&&x<12600?.2:0,disasterEvents:[]},window:{WildMountain:{height:(x,y)=>Math.sin(x*.01)*10+Math.cos(y*.02)*5,snowCover:(x,y)=>config.alpine?Math.max(0,Math.min(1,(x-11800)/1400)):0}},vw:380,vh:780,dpr:config.dpr,cam:{x:12200,y:3350},VIEW:{a:.75,b:.16,c:-.23,d:.54},WORLD:{w:13500,h:6000},elapsed:0,gl,snowBuffer:{},snowCacheKey:"",snowBuild:null,snowCount:0,snowRebuilds:0,meshData:new Float32Array(300000),meshLength:36,detailScope:0,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),detailNoise:v=>{counts.noise++;const n=Math.sin(v*1.23)*2457.83;return n-Math.floor(n)},color:()=>[1,1,1],isVisible:()=>true};
 env.meshData[0]=371;env.triangle=(...args)=>{counts.triangles++;result.push(args);env.meshLength+=36;};
 const step=new Function("env","with(env){"+code+"}");
 do{step(env);env.elapsed+=1/60;counts.frames++;if(counts.frames>200)throw Error("snow build did not finish");}while(env.snowBuild!==null);
 if(env.meshLength!==36||env.meshData[0]!==371||env.detailScope!==0)throw Error("dynamic mesh contaminated");
 return {counts,result,snowCount:env.snowCount};
};
const baselines=[{"config":{"snow":0.66,"alpine":true,"water":true,"dpr":2},"triangles":6962,"frames":13,"noiseBefore":115896,"noiseAfter":6444},{"config":{"snow":1,"alpine":false,"water":false,"dpr":2},"triangles":7392,"frames":13,"noiseBefore":37160,"noiseAfter":6444},{"config":{"snow":0,"alpine":true,"water":true,"dpr":1},"triangles":4130,"frames":12,"noiseBefore":59176,"noiseAfter":5092},{"config":{"snow":0.15,"alpine":false,"water":false,"dpr":1},"triangles":246,"frames":15,"noiseBefore":78152,"noiseAfter":6964}];
for(const v of baselines){const r=harness(src.slice(a,b),v.config);assert.equal(r.counts.triangles,v.triangles);assert.equal(r.counts.frames,v.frames);assert.equal(r.counts.uploads,1);assert(r.counts.noise<=v.noiseAfter&&r.counts.noise<v.noiseBefore);assert(r.result.every(t=>t.slice(0,3).every(p=>p.every(Number.isFinite))));}
console.log("PASS snow lattice reuse and fan fast paths",baselines.length,"scenes");
