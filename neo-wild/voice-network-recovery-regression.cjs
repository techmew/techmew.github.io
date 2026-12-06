"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const s=fs.readFileSync(__dirname+"/audio.js","utf8");
new Function(s);
async function run(){
 const from=s.indexOf("function preloadAnimal("),to=s.indexOf("// Cache bounded PCM",from);
 assert(from>=0&&to>from);
 const nav={onLine:false},ctx={currentTime:0,decodeAudioData:async()=>({duration:1})};
 const calls=[],failures={fox:2};
 const fetchMock=async (url,opts)=>{
  calls.push({url,opts});
  if(url.includes("fox-01")&&failures.fox-- >0)throw Error("transient");
  if(url.includes("deer-call"))return {ok:false,status:404};
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)};
 };
 const api=new Function("ctx","navigator","fetch","AbortSignal",`
 const enabled=true,started=true,ensure=()=>ctx,voiceType=x=>x;
 const LOCAL_RECORDED_VOICES={wolf:"wolf-howl.ogg"},ANIMAL_VOCALS={fox:["fox-01",1],deer:["deer-call",1]},VOCAL_SOURCE="https://sfxmint.com/dl/";
 const voiceBuffers={},voiceLoads={},voiceFailures=new Set(),localVoiceRetryAt={},localVoiceAttempts={};
 const recordedCatBuffer=()=>null,voiceSegment=()=>true;
 ${s.slice(from,to)}
 return {preloadAnimal,retryLocalVoices,voiceBuffers,voiceLoads,voiceFailures,localVoiceRetryAt};`)(ctx,nav,fetchMock,{timeout:ms=>({ms})});
 const settle=()=>Promise.all(Object.values(api.voiceLoads));
 assert(!api.preloadAnimal("fox"));
 api.retryLocalVoices();await settle();
 assert.equal(calls.length,1);assert(calls[0].url.startsWith("./voices/"));
 nav.onLine=true;assert(api.preloadAnimal("fox"));assert(!api.preloadAnimal("fox"));await settle();
 assert.equal(api.localVoiceRetryAt["fox-01"],15);
 ctx.currentTime=14;assert(!api.preloadAnimal("fox"));
 ctx.currentTime=15;api.retryLocalVoices();await settle();assert.equal(calls.length,2);
 assert(api.preloadAnimal("fox"));await settle();assert.equal(api.localVoiceRetryAt["fox-01"],45);
 ctx.currentTime=45;nav.onLine=false;assert(!api.preloadAnimal("fox"));nav.onLine=true;
 assert(api.preloadAnimal("fox"));await settle();assert(api.voiceBuffers["fox-01"]);
 assert.equal(api.localVoiceRetryAt["fox-01"],undefined);
 assert(api.preloadAnimal("deer"));await settle();ctx.currentTime=1000;
 assert(!api.preloadAnimal("deer"));assert(api.voiceFailures.has("deer-call"));
 assert(calls.every(c=>c.opts.signal.ms===10000));
 assert.equal(calls.length,5);
 console.log("PASS offline/cache, transient remote recovery, cooldown, duplicate suppression, permanent 404, timeout option");
}
module.exports=run;
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
