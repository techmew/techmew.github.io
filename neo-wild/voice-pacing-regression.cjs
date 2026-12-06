"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const s=fs.readFileSync(__dirname+"/audio.js","utf8");new Function(s);
const start=s.indexOf("function playAnimal("),end=s.indexOf("const RECORDINGS=",start);
const calls=[],buf={duration:.15};
const gain={gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){}};
const context={currentTime:10,createBufferSource:()=>({playbackRate:{},connect(){},start(...args){calls.push(args)}}),createGain:()=>gain};
const api=new Function("context","buf",`
 let activeVoice=null,lastAmbientVoice=-100,lastNPCVoice=-100;
 const voicePlayedAt={},voiceVariants={},LOCAL_RECORDED_VOICES={},ANIMAL_VOCALS={},voiceBuffers={},localCalls={cat:[540,.48,"mew",true,.85],dog:[180,.27,"bark",true,.9],fox:[690,.34,"yelp",true,.65],carp:[0,0,"silent",false,0]},enabled=true,levels={voice:50,master:50},deathFade=false,scene={mode:"play"},sfxBus={},routes={voice:{}},unlock=()=>true,voiceType=x=>x,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),voiceRate=()=>1,stopAnimalVoice=()=>{activeVoice=null},voiceSegment=(b,rate,limit)=>({offset:0,seconds:Math.min(b.duration/rate,limit),normalize:1}),preloadAnimal=()=>{},synthAnimalVoice=()=>buf,recordedCatBuffer=()=>buf;
 ${s.slice(start,end)}
 return {playAnimal,scene,voicePlayedAt};`)(context,buf);
const play=(t,k,player=true)=>api.playAnimal(t,{kind:k,player});
assert(play("cat","attack"));
context.currentTime=10.2;assert(!play("dog","special"));
assert(play("dog","hurt")); // Injury can interrupt the normal attack.
context.currentTime=10.5;assert(!play("cat","hurt"));assert(!play("fox","attack"));
context.currentTime=11.1;assert(play("fox","special"));assert(!play("dog","hurt"));
context.currentTime=11.7;assert(play("cat","hurt"));
context.currentTime=13.3;assert(play("dog","attack"));assert(!play("carp","hurt"));
context.currentTime=20;api.scene.weather="THUNDER";assert(!play("fox","ambient",false));
api.scene.weather="CLEAR";assert(play("fox","ambient",false));
context.currentTime=21;assert(!play("dog","ambient",false));
assert.equal(calls.length,6);
for(const k of Object.keys(api.voicePlayedAt))delete api.voicePlayedAt[k];
context.currentTime=21.1;assert(play("dog","attack"));
console.log("PASS cross-species/cross-action pacing, injury priority, reset, thunder and silent species");
