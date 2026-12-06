"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const s=fs.readFileSync(__dirname+"/audio.js","utf8");new Function(s);
const bytes=fs.readFileSync(__dirname+"/voices/pigeon-rocka.mp3");
assert.equal(bytes.length,15404);
assert.equal(crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),"9a8078bef25a4be58650e8b321b9096bd1aa28e2");
assert.equal(bytes.subarray(0,3).toString("ascii"),"ID3");
const map=new Function(s.slice(s.indexOf("const LOCAL_RECORDED_VOICES="),s.indexOf("function voiceRate("))+";return LOCAL_RECORDED_VOICES")();
assert.equal(map.pigeon,"pigeon-rocka.mp3");
assert.equal(Object.values(map).filter(v=>v===map.pigeon).length,1);
assert(!s.includes('pigeon:["pigeon-coo-01"'));
const start=s.indexOf("function playAnimal("),end=s.indexOf("const RECORDINGS=",start);
const calls=[],buf={duration:1};
const gain={gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){}};
const ctx={currentTime:0,createBufferSource:()=>({playbackRate:{},connect(){},start(...args){calls.push({buffer:this.buffer,rate:this.playbackRate.value,args})}}),createGain:()=>gain};
const api=new Function("context","buf","calls",`
 let activeVoice=null,lastAmbientVoice=-100,lastNPCVoice=-100;
 let loads=0,synth=0;
 const voicePlayedAt={},voiceVariants={},voiceBuffers={},LOCAL_RECORDED_VOICES={pigeon:"pigeon-rocka.mp3"},ANIMAL_VOCALS={},localCalls={pigeon:[235,.64,"coo",true,.60],carp:[0,0,"silent",false,0]},enabled=true,levels={voice:50,master:50},deathFade=false,scene={mode:"play"},sfxBus={},routes={voice:{}},unlock=()=>true,voiceType=x=>x,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),voiceRate=()=>1,stopAnimalVoice=()=>{activeVoice=null},voiceSegment=(b,rate,limit)=>({offset:0,seconds:Math.min(b.duration/rate,limit),normalize:1}),preloadAnimal=()=>{loads++},synthAnimalVoice=()=>{synth++};
 ${s.slice(start,end)}
 return {playAnimal,voiceBuffers,stats:()=>[loads,synth]};`)(ctx,buf,calls);
assert(!api.playAnimal("pigeon",{player:true}));assert.equal(api.stats()[0],1);assert.equal(api.stats()[1],0);
api.voiceBuffers["pigeon-rocka.mp3"]=buf;
assert(api.playAnimal("pigeon",{player:true}));assert.equal(calls[0].buffer,buf);
assert(!api.playAnimal("pigeon",{player:true}));
ctx.currentTime=3;assert(api.playAnimal("pigeon",{player:true,kind:"hurt"}));
ctx.currentTime=6;assert(!api.playAnimal("carp",{player:true}));assert.equal(api.stats()[1],0);
console.log("PASS pigeon asset hash, local mapping, recorded-only playback, cooldown and silence");
