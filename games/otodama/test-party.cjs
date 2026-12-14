const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');const read=name=>{const m={exports:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/'+name,'utf8'),{module:m});return m.exports};const D=read('combat-director-v135.js'),B=read('boss-roster-v150.js');
const html=fs.readFileSync(__dirname+'/index.html','utf8'),src=html.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(src);
const a={seed:42,stats:[52,52,52,52,52],voice:{rhythm:45,stable:65}},b={...a,seed:333};
const profiles=[{style:4,power:52},{style:4,power:52}],opts={profiles,stage:1};
let count={quiet:0,even:0,counter:0,balance:0,beat:0,held:0,rush:0};
for(let seed=1;seed<200;seed++){
 for(const id of Object.keys(count)){
  const kind=['quiet','beat','held','even'].includes(id)?id:null;
  const ev=D.simulate(a,b,{...opts,seed,plan:kind?'balance':id,voiceStyles:[kind]}).events;
  count[id]+=ev.filter((e,i)=>id==='quiet'||id==='even'?e.atk===1&&e.dodge:id==='beat'?e.atk===0&&e.kind==='combo':id==='held'?e.atk===0&&e.kind==='beam':id==='rush'?i<6&&e.atk===0:e.atk===1&&e.counter).length;
 }
}
assert.ok(count.quiet>count.even*1.6);assert.ok(count.counter>count.balance*1.8);assert.ok(count.beat>1100);assert.ok(count.held>400);
const high=new Set();
const extra=src.slice(src.indexOf('const PARTY_PLANS='),src.indexOf("let partyCompared=null;"));
const api=vm.runInNewContext(extra+'\n({partyVoiceKey,partyBoss})',{});
assert.equal(api.partyVoiceKey({voice:{breath:90,rhythm:30}}),'quiet');
assert.equal(api.partyVoiceKey({voice:{rhythm:90}}),'beat');
assert.equal(api.partyVoiceKey({voice:{stable:80,res:70}}),'held');
assert.equal(api.partyBoss({stageBoss:B.stage(1)}),null);
for(let n=5;n<=100;n+=5){
 const stageBoss=B.stage(n),foe={...b,stageBoss},boss=api.partyBoss(foe);
 high.add(boss.rule);
 let seen=false;for(let seed=0;seed<10;seed++){
  const r=D.simulate(a,foe,{...opts,stage:n,seed,boss});
  seen||=r.events.some(e=>e.bossBeat);
  for(const e of r.events)assert.ok(e.hp.every((hp,i)=>hp>=0&&hp<=r.max[i]));
 }
 assert.ok(seen,'distinct boss behavior never fires for stage '+n);
}
assert.equal(high.size,5);
assert.match(src,/m\.interactive&&!m\.live&&m\.mode!=='VOICE LAB'[\s\S]{0,220}updateCharacterProgress/);
assert.match(src,/m\.mode!=='VOICE LAB'&&m\.mode!=='B CUP'&&win&&/);
assert.match(src,/partyCardCanvas[\s\S]+?'image\/png'/);
assert.match(src,/opts\.face[\s\S]+?face==='dud'/);
console.log('PARTY PASS: 1,393 bouts; balanced voice samples, strategy impact, 20 bosses, no lab XP, local PNG card',count);
