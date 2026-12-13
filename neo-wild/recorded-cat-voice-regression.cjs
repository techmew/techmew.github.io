"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=x=>fs.readFileSync(path.join(__dirname,x),"utf8"),window={};
new Function("window",read("recorded-cat-voice.js"))(window);
const source=read("audio.js"),begin=source.indexOf("function recordedCatBuffer("),end=source.indexOf("// Cache bounded PCM",begin);
assert(begin>=0&&end>begin);
const LOCAL_RECORDED_VOICES={wolf:"wolf-howl.ogg",crow:"crow-caw.mp3"};
const voiceBuffers=Object.create(null),ac={createBuffer:(channels,n,sr)=>{const data=new Float32Array(n);return {duration:n/sr,sampleRate:sr,getChannelData:()=>data}}};
const api=new Function("window","voiceBuffers","atob","ensure","enabled","voiceType",source.slice(begin,end)+";return {recordedCatBuffer,preloadAnimal};")(window,voiceBuffers,atob,()=>ac,true,x=>x==="strayCat"?"cat":x);
assert(api.preloadAnimal("strayCat"));
const b=api.recordedCatBuffer(ac);assert(b&&b.duration>.9&&b.duration<1.1);assert.equal(b.sampleRate,22050);assert.equal(api.recordedCatBuffer(ac),b);
const pcm=b.getChannelData(0);assert(pcm.every(Number.isFinite));assert(Math.max(...pcm)>.2);assert(Math.min(...pcm)<-.2);
const st=source.indexOf("function playAnimal("),en=source.indexOf("const RECORDINGS=",st);
let played=[],fetches=0,synth=0;
const gain={gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){}};
const context={currentTime:10,createBufferSource:()=>({playbackRate:{},connect(){},start(...args){played.push({buffer:this.buffer,rate:this.playbackRate.value,args})}}),createGain:()=>gain};
const play=new Function("context","recordedCatBuffer","synthAnimalVoice","preloadAnimal",`
 let activeVoice=null,lastAmbientVoice=-100,lastNPCVoice=-100;
 const voicePlayedAt={},voiceVariants={},LOCAL_RECORDED_VOICES={},voiceRate=function(type,kind,variant){
 const n=Math.max(0,Math.floor(variant||0));
 if(type==="cat"){
  const rates=kind==="hurt"?[1.25,1.42,1.18]:kind==="special"?[1.08,1.30]:[1,1.30,1.10,1.36];
  return rates[n%rates.length];
 }
 const rates=kind==="hurt"?[1.08,1.16]:kind==="special"?[.96,1.03]:[1,.96,1.06];
 return rates[n%rates.length];
},voiceBuffers={},ANIMAL_VOCALS={},localCalls={cat:[540,.48,"mew",true,.85]},enabled=true,levels={voice:50,master:50},deathFade=false,scene={mode:"play"},sfxBus={},routes={voice:{}},unlock=()=>true,voiceType=x=>x==="strayCat"?"cat":x,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),stopAnimalVoice=()=>{activeVoice=null},voiceSegment=(b,rate,limit)=>({offset:0,seconds:Math.min(b.duration/rate,limit),normalize:1});
 ${source.slice(st,en)}
 return playAnimal;`)(context,()=>b,()=>{synth++;return null},()=>{fetches++});
assert(play("cat",{kind:"attack",player:true}));assert.equal(played[0].buffer,b);assert(played[0].args[2]>.9);
assert(!play("cat",{kind:"attack",player:true}));context.currentTime=12.5;
assert(play("cat",{kind:"hurt",player:true}));assert.equal(played[1].rate,1.25);
context.currentTime=15;assert(play("strayCat",{kind:"attack",player:true}));assert.equal(played[2].buffer,b);assert.equal(played[2].rate,1.30);
assert.equal(fetches,0);assert.equal(synth,0);
console.log("PASS real cat PCM, immediate first attack, full meow, hurt pitch, alias, cooldown, zero fetch/synth");
