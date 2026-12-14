const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(src);
const dir={exports:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/combat-director-v135.js','utf8'),{module:dir});
const c=new Map(),saved=new Map(),written=[],fights=[];
const $=(id)=>{if(!c.has(id))c.set(id,{value:'balance',hidden:false,textContent:'',children:[],append(e){this.children.push(e)},replaceChildren(){this.children=[]},focus(){},classList:{add(){},remove(){}}});return c.get(id)};
const gen=seed=>({seed,stats:[77,68,58,37,55],voice:{rhythm:40,stable:40,res:40,breath:40}});
const cr=(seed,name,rarity,voice)=>({...gen(seed),name,rarity,voice,level:41,evolutionVoices:[{focus:'響き'}]});
const loan=cr(9,'貸出','B',{rhythm:40,breath:85});
const roster=[cr(21,'B連打','B',{rhythm:85,breath:45}),cr(22,'B伸ばし','B',{rhythm:30,res:89,stable:90}),cr(23,'B自然','B',{rhythm:51,res:51,stable:50,breath:45}),cr(44,'S+級','S+',{})];
const ctx={window:{OtodamaDirector:dir.exports},document:{createElement:()=>({})},console,$,roster,gen,match:null,displayName:c=>c.name||'',rarityOf:c=>c.rarity,
 partySamples:()=>({quiet:loan}),partyBossBeatText:(b,t)=>b+' '+t,
 localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>{saved.set(k,v);written.push(k)}},
 showBattle(a,b,outcome,mode){ctx.match={a,b,outcome,mode};fights.push(ctx.match)},closeBattle(){ctx.match=null}};
const party=src.slice(src.indexOf('const PARTY_PLANS='),src.indexOf('const PARTY_BOSSES='));
const voice=src.slice(src.indexOf('function partyVoiceKey'),src.indexOf('function partySelectedPlan'));
const cup=src.slice(src.indexOf('const CUP_KEY='),src.indexOf('setInterval(updateRarityClock'));
const api=vm.runInNewContext(party+voice+cup+'\n({cupValidate,cupFighter,cupOutcome,cupStart,cupRender,cupFinish,cupAdvance,getState:()=>cupState})',ctx);
const bad=api.cupValidate({key:'../../s',round:333,losses:-1,trophies:5});
assert.equal(bad.key,'loan');assert.equal(bad.round,3);assert.equal(bad.losses,0);assert.equal(bad.trophies,5);
assert.equal(api.cupFighter('c44'),null);
const plans=['balance','rush','counter'];
for(const fighter of [loan,...roster.slice(0,3)]){
 const matrix=Array.from({length:3},(_,i)=>plans.map(p=>api.cupOutcome(fighter,i,p).outcome.winner));
 console.log(fighter.name,JSON.stringify(matrix));
 for(const round of matrix)assert.ok(round.includes(0),'Every voice category needs a reachable win at each round');
}
api.cupRender();assert.ok(!$('cupPlayer').children.some(i=>i.value==='c44'));
const before=JSON.stringify(roster),best=i=>plans.find(p=>api.cupOutcome(loan,i,p).outcome.winner===0);
api.cupStart('balance');assert.equal(ctx.match.mode,'B CUP');ctx.match.outcome.winner=1;api.cupFinish(ctx.match);
assert.equal(api.getState().round,0);assert.equal(api.getState().losses,1);
for(let i=0;i<3;i++){
 ctx.match=null;api.cupStart(best(i));assert.equal(ctx.match.cupRound,i);
 api.cupFinish(ctx.match);assert.equal(api.getState().round,i+1);
}
assert.equal(api.getState().trophies,1);assert.equal(api.getState().last.tries,1);
assert.equal(JSON.stringify(roster),before);assert.ok(written.every(k=>k==='otodama.b-cup.v1'));
assert.match(src,/m\.mode!=='VOICE LAB'&&m\.mode!=='B CUP'[^\n]*updateCharacterProgress/);
assert.match(src,/match\.mode!=='B CUP'&&match\.mode!=='VOICE LAB'/);
console.log('CUP PASS | B-only filtering, completion, retry, checkpoint, same seed, campaign/online isolation');
