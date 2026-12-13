"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"audio.js"),"utf8");
const wav=fs.readFileSync(path.join(__dirname,"voices/frog-common.wav"));
const v=new DataView(wav.buffer,wav.byteOffset,wav.byteLength);
assert.equal(String.fromCharCode(...wav.subarray(0,4)),"RIFF");
assert.equal(String.fromCharCode(...wav.subarray(8,12)),"WAVE");
assert.equal(v.getUint16(20,true),1);assert.equal(v.getUint16(22,true),1);
assert.equal(v.getUint32(24,true),24000);assert.equal(v.getUint16(34,true),16);
assert.equal(v.getUint32(40,true),103200);assert.equal(wav.length,103244);
let peak=0,sum=0;for(let i=44;i<wav.length;i+=2){const x=v.getInt16(i,true)/32768;peak=Math.max(peak,Math.abs(x));sum+=x*x;}
assert(peak>.05&&peak<.99);assert(Math.sqrt(sum/51600)>.01);
const map=new Function(source.slice(source.indexOf("const LOCAL_RECORDED_VOICES="),source.indexOf("function voiceRate("))+";return LOCAL_RECORDED_VOICES;")();
assert.equal(map.frog,"frog-common.wav");assert(!map.giantTreeFrog&&!map.pacmanFrog);
assert(source.includes('type==="wolf"||type==="frog"?2.2:1.15'));
assert(source.includes('["cat","dog",...Object.keys(LOCAL_RECORDED_VOICES)]'));
assert(source.includes("if(recorded)return false;"));
console.log("PASS generic frog local PCM, duration, level, mapping, distinct species, recorded-only route");
