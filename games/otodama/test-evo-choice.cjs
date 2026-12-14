const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(src);
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const m={exports:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/progression-v134.js','utf8'),{module:m});
const GROWTH=m.exports,clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const hash=n=>Math.imul(n^n>>>16,0x45d9f3b)>>>0;
const {specimenAppearance:look,planVoiceLook:plan,validateVoiceLook:guard,compactCreature,restoreCreature,voiceLookContext}=vm.runInNewContext(
 cut('function compactCreature(','function exportSave()')+cut('function specimenMutation(','function specimenProfile(')+';({specimenAppearance,planVoiceLook,validateVoiceLook,compactCreature,restoreCreature,voiceLookContext})',
 {GROWTH,hash,clamp,levelOf:c=>c.level||1,rarityOf:c=>c.rarity||'B',validAudioDNA:()=>null,gen:(seed,voice)=>({...base,seed,voice}),clipData:c=>c.voiceClip});
const v={vol:50,pitch:50,res:50,rhythm:50,stable:50,breath:50};
const base={seed:39,level:10,voice:v,rarity:'B',stats:[50,51,52,53,54],parts:{body:2,family:2,color:3,ears:5,back:6,left:7,right:8,legs:9,crest:10,pattern:11},evolutionVoices:[]};
const clip='data:audio/wav;base64,QUJD';
let cr=base;
const categories=['pitch','rhythm','breath','res'],names=['耳','腕','脚','背びれ'];
for(let j=0;j<9;j++){
 cr={...cr,level:(j+1)*10};
 const k=j%4,voice={...v,[categories[k]]:99},dna={voice,version:1,signature:123+j,features:Array(36).fill(70)};
 const next=GROWTH.applyEvolution(cr,voice,dna,clip,0);
 const off=plan(cr,dna,false),on=plan(cr,dna,true);
 assert.equal(JSON.stringify(look({...next,visualVoice:off})),JSON.stringify(look(cr)),'OFF must keep the old silhouette');
 const visual=voiceLookContext({...next,visualVoice:off});
 assert.equal(visual.level,voiceLookContext(cr).level);assert.equal(visual.evolutionVoices.length,voiceLookContext(cr).evolutionVoices.length);
 assert.equal(on.changed,names[k]);assert.notEqual(JSON.stringify(on.parts),JSON.stringify(off.parts));
 for(const key of ['body','family','color'])assert.equal(look({...next,visualVoice:on})[key],look(cr)[key]);
 assert.equal(next.seed,base.seed);assert.equal(next.evolutionVoices[j].voiceClip,clip);
 cr={...next,visualVoice:j%2?off:on};
 const backup=compactCreature(cr);
 assert.equal(JSON.stringify(restoreCreature(JSON.parse(JSON.stringify(backup))).visualVoice),JSON.stringify(cr.visualVoice));
}
assert.equal(guard({version:1,parts:{ears:999},level:20,voices:1}),null);
assert.equal(cr.evolutionVoices.length,9);
assert.match(src,/if\(\$\('evoLookOn'\)\)\$\('evoLookOn'\).checked=false/);
assert.match(src,/commitEvolutionVoice\(cur,draft\.voice,draft\.dna,draft\.clip,\$\('evoLookOn'\)\?\.checked===true\)/);
console.log('EVO CHOICE PASS | all 9 levels, ON anatomy/OFF exact silhouette, voice unchanged, reload/backup, invalid look ignored');
