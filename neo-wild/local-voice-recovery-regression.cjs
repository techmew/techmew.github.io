"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"audio.js"),"utf8");
const begin=source.indexOf("function preloadAnimal("),end=source.indexOf("// Cache bounded PCM",begin);
const segmentStart=source.indexOf("const voiceStats="),segmentEnd=source.indexOf("function stopAnimalVoice(",segmentStart);
assert(begin>=0&&end>begin&&segmentStart>=0&&segmentEnd>segmentStart);
let calls=[],failures={ "wolf-howl.ogg":2,"crow-caw.mp3":1 },silentCrow=true;
const ctx={currentTime:0,decodeAudioData:async bytes=>{
 const data=new Float32Array(8000);
 if(bytes==="crow-caw.mp3"&&silentCrow){silentCrow=false;}
 else for(let i=100;i<7000;i++)data[i]=Math.sin(i*.1)*.2;
 return {duration:1,sampleRate:8000,getChannelData:()=>data};
}};
const fetchMock=async url=>{
 calls.push(url);const name=url.split("/").pop();
 if(failures[name]>0){failures[name]--;throw Error("offline");}
 return {ok:true,arrayBuffer:async()=>name};
};
const api=new Function("ctx","fetch",`
 const enabled=true,started=true,ensure=()=>ctx,voiceType=x=>x;
 const LOCAL_RECORDED_VOICES={wolf:"wolf-howl.ogg",crow:"crow-caw.mp3"},ANIMAL_VOCALS={fox:["fox-01",1]},VOCAL_SOURCE="https://sfxmint.com/dl/";
 const voiceBuffers={},voiceLoads={},voiceFailures=new Set(),localVoiceRetryAt={},localVoiceAttempts={};
 const recordedCatBuffer=()=>null;
 ${source.slice(begin,end)}
 ${source.slice(segmentStart,segmentEnd)}
 return {preloadAnimal,retryLocalVoices,voiceBuffers,voiceLoads,localVoiceRetryAt,localVoiceAttempts};`)(ctx,fetchMock);
async function settle(){await Promise.all(Object.values(api.voiceLoads));}
(async()=>{
 api.retryLocalVoices();api.retryLocalVoices();await settle();
 assert.equal(calls.length,2);assert.equal(api.localVoiceRetryAt["wolf-howl.ogg"],2);
 ctx.currentTime=1.9;api.retryLocalVoices();await settle();assert.equal(calls.length,2);
 ctx.currentTime=2;api.retryLocalVoices();await settle();assert.equal(calls.length,4);
 assert.equal(api.localVoiceRetryAt["wolf-howl.ogg"],6);
 assert.equal(api.localVoiceRetryAt["crow-caw.mp3"],6); // silent decoded data rejected
 ctx.currentTime=6;api.retryLocalVoices();await settle();assert.equal(calls.length,6);
 assert(api.voiceBuffers["wolf-howl.ogg"]);assert(api.voiceBuffers["crow-caw.mp3"]);
 assert.equal(api.localVoiceAttempts["wolf-howl.ogg"],undefined);
 ctx.currentTime=60;api.retryLocalVoices();await settle();assert.equal(calls.length,6);
 assert(calls.every(url=>url.startsWith("./voices/")));
 assert(source.includes("if(recorded)return false;"));assert(source.includes('carp:[0,0,"silent"'));assert(source.includes('rabbit:[0,0,"silent"'));
 console.log("PASS local voice retry, duplicate suppression, invalid PCM recovery, no remote retry, recorded-only policy");
})().catch(err=>{console.error(err);process.exitCode=1;});
