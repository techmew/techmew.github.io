"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs");
const s=fs.readFileSync(__dirname+"/audio.js","utf8");
new Function(s);
const slice=(a,b)=>{const x=s.indexOf(a),y=s.indexOf(b,x);assert(x>=0&&y>x);return s.slice(x,y)};
const profiles=slice("const localCalls=","const voiceAlias=");
const synth=slice("function synthAnimalVoice(","// Voice priorities:");
const segment=slice("const voiceStats=","function stopAnimalVoice(");
function make(){
 const context={createBuffer:(channels,n,sampleRate)=>{
  const data=new Float32Array(n);
  return {duration:n/sampleRate,sampleRate,numberOfChannels:channels,getChannelData:()=>data};
 }};
 return new Function("context",profiles+"\nconst synthBuffers={};const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));const rand=()=>{throw Error('shared RNG consumed')};\n"+synth+segment+"\nreturn {localCalls,synthAnimalVoice,voiceSegment};")(context);
}
const a=make(),b=make();let checked=0;
for(const [type,profile] of Object.entries(a.localCalls)){
 for(const hurt of [false,true]){
  const out=a.synthAnimalVoice(type,hurt);
  if(profile[2]==="silent"){assert.equal(out,null);continue}
  assert(out);assert.equal(out,a.synthAnimalVoice(type,hurt));
  const pcm=out.getChannelData(0);
  assert(pcm.every(Number.isFinite));assert(pcm.every(v=>Math.abs(v)<=.851));
  assert(a.voiceSegment(out,1,2));assert.equal(pcm[0],0);
  const other=b.synthAnimalVoice(type,hurt).getChannelData(0);
  assert(pcm.every((v,i)=>v===other[i]));checked++;
 }
}
const energy=type=>{
 const d=a.synthAnimalVoice(type).getChannelData(0),bins=[];
 for(let j=0;j<12;j++){let q=0;const lo=Math.floor(j*d.length/12),hi=Math.floor((j+1)*d.length/12);for(let i=lo;i<hi;i++)q+=d[i]*d[i];bins.push(Math.sqrt(q/(hi-lo)))}
 const peak=Math.max(...bins);return bins.map(v=>v/peak);
};
for(const [x,y] of [["hyena","macaque"],["macaque","chimpanzee"],["zebra","penguin"],["lion","boar"],["manul","lion"]]){
 const p=energy(x),q=energy(y);
 assert(p.reduce((sum,v,i)=>sum+Math.abs(v-q[i]),0)>.4);
}
assert(s.includes('if(recorded)return false;'));
assert(s.includes('wolf:"wolf-howl.ogg",crow:"crow-caw.mp3",frog:"frog-common.wav",pigeon:"pigeon-rocka.mp3"'));
console.log("PASS",checked,"PCM profiles, deterministic independent RNG, cache, silence, species envelope differences");
