// Independent detection rules for the Oomisoka-style Oshogatsu modes.
// Legacy 7/21 events and their scoring rules are deliberately untouched.
const MODES = Object.freeze({short:27,full:108,blind:10});
const SHORT_COUNTS = Object.freeze([1,1,1,1,2,2,2,3,3]);
const FULL_COUNTS = Object.freeze([1,1,1,1,1,1,2,2,2,2,3,3]);
const BLIND_COUNTS = Object.freeze([0,0,1,1,1,2,2,2]);
function mix(x){x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0}
function random(seed){let x=seed>>>0;return ()=>((x=mix((x+0x9e3779b9)>>>0))/4294967296)}
function shuffle(list,rand){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function eventOf(v){return v.event==='shrine'||v.event==='observe-shrine'||v.target==='torii'||v.target==='omikuji'?'shrine':'observe'}
function entries(catalogue){
  const all=Object.entries(catalogue||{}).map(([id,v])=>{
    if(!v||typeof v.target!=='string'||!v.target.trim()||!Number.isFinite(v.pts)||v.pts<0)throw new Error('Invalid anomaly entry: '+id);
    return {...v,id,event:eventOf(v)};
  });
  if(!all.length)throw new Error('Empty anomaly catalogue');
  return all;
}
export function compatible(a,b){
  if(a.id===b.id||a.target===b.target||zone(a)===zone(b)||eventOf(a)!==eventOf(b)||a.solo||b.solo)return false;
  const ac=a.conflicts||[],bc=b.conflicts||[];
  return !(ac.includes(b.id)||ac.includes(b.target)||bc.includes(a.id)||bc.includes(a.target));
}
function fits(candidate,round,capacity){
  return !(candidate.solo&&capacity!==1)&&round.every(other=>compatible(candidate,other));
}
function pickGroup(all,rand){
  const weights=['observe','shrine'].map(event=>[event,all.filter(v=>v.event===event).length]).filter(([,n])=>n>0);
  let ticket=rand()*weights.reduce((n,[,w])=>n+w,0);
  for(const [event,w] of weights){ticket-=w;if(ticket<0)return event}
  return weights.at(-1)?.[0];
}
function chooseWithin(pool,event,count,rand){
  if(!count)return [];
  const candidates=shuffle(pool.filter(v=>v.event===event),rand);
  // Exact search of at most three entries: randomized start, backtrack rather than
  // accepting a non-valid round when a scarce/conflicting target is picked.
  function find(start,chosen){
    if(chosen.length===count)return chosen;
    for(let i=start;i<candidates.length;i++){
      const v=candidates[i];if(!fits(v,chosen,count))continue;
      const out=find(i+1,[...chosen,v]);if(out)return out;
    }
    return null;
  }
  return find(0,[]);
}
// Fixed three-day pilgrimage. A different shrine each day, never random scene hopping.
export function journeyAt(index,mode){
 const full=mode==='full',blind=mode==='blind';
 let day,step,phase;
 if(blind){const schedule=[[1,'morning'],[1,'shrine'],[1,'evening'],[2,'morning'],[2,'shrine'],[2,'evening'],[3,'morning'],[3,'shrine'],[3,'shrine'],[3,'evening']];[day,phase]=schedule[Math.min(index,9)];step=index;}
 else {const n=full?36:9;day=Math.floor(index/n)+1;step=index%n;phase=step<(full?14:3)?'morning':step<(full?23:6)?'shrine':'evening'}
 return {day,phase,event:phase==='shrine'?'shrine':'observe',hour:phase==='morning'?8:phase==='shrine'?(day===3?16:13):19};
}
function countsFor(mode,seed){
 const rand=random(seed^0x7e39a1b),out=[];
 for(let d=0;d<3;d++){
  // Preserve original totals: short 16 per day (48), full 60 per day (180).
  // 9 fixed shrine rounds/day in full provide 42 slots for 29 shrine anomalies.
  const indoor=shuffle(mode==='short'?[1,1,1,2,3,3]:[...Array(13).fill(1),...Array(9).fill(2),...Array(5).fill(3)],rand);
  const outside=shuffle(mode==='short'?[1,2,2]:[1,1,1,1,1,2,2,2,3],rand),first=mode==='short'?3:14;
  out.push(...indoor.slice(0,first),...outside,...indoor.slice(first));
 }
 return out;
}
function scene(index,mode,event,items){
 const fixed=journeyAt(index,mode);if(event!==fixed.event)throw Error('Journey scene mismatch');
 return {...fixed,ids:items.map(v=>v.id)};
}
// Physical search zones. A round should not stay on the table or same object.
const ZONES={kagami:'front',osechi:'table',fukuwarai:'table',hagoita:'left',postcard:'table',fortune:'sideL',kadomatsuL:'left',daruma:'right',kite:'rear',lion:'right',window:'left',ema:'sideR',shime:'front',envelope:'table',zoni:'table',chopsticks:'table',torii:'gate',giftbox:'rear',vase:'front',scroll:'front',calendar:'front',family0:'left',family1:'front',family2:'right',tv:'right',offering:'path',lantern:'sideL',haiden:'hall'};
const zone=v=>v.zone??ZONES[v.target]??v.target;
const targetCounts=(rounds,byId)=>{const m=new Map();for(const r of rounds)for(const id of r.ids){const t=byId.get(id)?.target;if(t)m.set(t,(m.get(t)||0)+1)}return m};
const zoneCounts=(rounds,byId)=>{const m=new Map();for(const r of rounds)for(const id of r.ids){const v=byId.get(id);if(v)m.set(zone(v),(m.get(zone(v))||0)+1)}return m};
const nearTargets=(rounds,i)=>new Set(rounds.slice(Math.max(0,i-2),i+3).flat().map(v=>v.target));
function chooseDay(pool,event,count,rand,day,opts={}){
 if(!count)return [];
 const blocked=opts.blocked??new Set(),seen=opts.targetCounts??new Map(),zones=opts.zoneCounts??new Map(),recent=opts.recentZones??new Set();
 const ranked=shuffle(pool.filter(v=>v.event===event&&!blocked.has(v.target)),rand).map(v=>({v,k:(seen.get(v.target)||0)*110+(zones.get(zone(v))||0)*3+(recent.has(zone(v))?9:0)+(opts.forceHorror?(v.r10Horror?-150:0):opts.reserveHorror&&v.r10Horror?220:0)+(day===1?v.pts+rand()*9:day===3?-v.pts+rand()*9:Math.abs(v.pts-18)+rand()*9)})).sort((a,b)=>a.k-b.k).map(o=>o.v);
 function find(start,chosen){if(chosen.length===count)return !opts.forceHorror||chosen.some(v=>v.r10Horror)?chosen:null;for(let i=start;i<ranked.length;i++){const v=ranked[i];if(opts.forceHorror&&v.r10Horror&&chosen.some(o=>o.r10Horror))continue;if(fits(v,chosen,count)){const x=find(i+1,[...chosen,v]);if(x)return x}}return null}
 return find(0,[]);
}
function verifyPlan(catalogue,rounds,counts,full){
  if(rounds.length!==counts.length)throw Error('Wrong round count');
  const ids=[];
  const all=entries(catalogue),byId=new Map(all.map(v=>[v.id,v]));
  for(let n=0;n<rounds.length;n++){
    const r=rounds[n],items=r.ids.map(id=>byId.get(id));
    if(items.length!==counts[n]||items.some(v=>!v||v.event!==r.event)||items.some((v,i)=>items.slice(0,i).some(w=>!compatible(v,w))))throw Error('Incompatible round '+n);
    if(n){const recent=new Set(rounds.slice(Math.max(0,n-2),n).flatMap(q=>q.ids.map(id=>byId.get(id).target)));if(items.some(v=>recent.has(v.target)))throw Error('Location cooldown violation '+n);}
    ids.push(...r.ids);
  }
  if(full){if(new Set(ids).size!==all.length)throw Error('Full catalogue coverage incomplete')}
  else if(new Set(ids).size!==ids.length)throw Error('Short repeat');
  return rounds;
}
export function buildShortPlan(catalogue,seed=Date.now()){
  const all=entries(catalogue),counts=countsFor('short',seed);
  if(all.length<counts.reduce((a,b)=>a+b,0))throw Error('Short mode requires at least 48 distinct anomalies');
  for(let retry=0;retry<48;retry++){
    const rand=random(mix(seed^Math.imul(retry+1,0x6d2b79f5))),rounds=[],seen=new Set(),byId=new Map(all.map(v=>[v.id,v]));
    for(let n=0;n<counts.length;n++){
      const pool=all.filter(v=>!seen.has(v.id)),count=counts[n],j=journeyAt(n,'short'),event=j.event;
      const recent=rounds.slice(-2).flatMap(x=>x.ids.map(id=>byId.get(id)));
      const picked=chooseDay(pool,event,count,rand,j.day,{blocked:new Set(recent.map(v=>v.target)),recentZones:new Set(recent.map(zone)),targetCounts:targetCounts(rounds,byId),zoneCounts:zoneCounts(rounds,byId),forceHorror:[4,8,10,13,17,18,20,22,25,26].includes(n),reserveHorror:true});
      if(!picked)break;
      picked.forEach(v=>seen.add(v.id));rounds.push(scene(n,'short',event,picked));
    }
    if(rounds.length===counts.length)return verifyPlan(catalogue,rounds,counts,false);
  }
  throw Error('Unable to allocate 48 different scene-compatible anomalies');
}
export function buildFullPlan(catalogue,seed=Date.now()){
  const all=entries(catalogue),counts=countsFor('full',seed),slots=counts.reduce((a,b)=>a+b,0);
  if(all.length>slots)throw Error('Full mode has only 180 slots');
  for(let retry=0;retry<96;retry++){
    const rand=random(mix(seed^Math.imul(retry+1,0x27c019b5)));
    const rounds=counts.map(()=>[]),targets=new Map();
    for(const v of all){const k=v.event+'|'+v.target;targets.set(k,(targets.get(k)||0)+1)}
    // Reserve every unique anomaly first. Solo and common-target entries are
    // hardest to place; assign those before easy alternatives.
    const pool=shuffle(all,rand).sort((a,b)=>(Number(!!b.solo)-Number(!!a.solo))||((targets.get(b.event+'|'+b.target)||0)-(targets.get(a.event+'|'+a.target)||0))||((b.conflicts||[]).length-(a.conflicts||[]).length));
    let fail=false;
    for(const v of pool){
      const indices=shuffle(rounds.map((_,i)=>i),rand)
        .filter(i=>journeyAt(i,'full').event===v.event&&rounds[i].length<counts[i]&&fits(v,rounds[i],counts[i])&&!nearTargets(rounds,i).has(v.target));
      // Fill partially assigned rounds first, then use narrow empty rounds.
      // This leaves room for other scenes and sparse, conflicting targets.
      indices.sort((a,b)=>{const quality=i=>Math.abs(v.pts-[15,18,22][journeyAt(i,'full').day-1]);const zs=i=>rounds.slice(Math.max(0,i-1),i+2).flat().filter(o=>zone(o)===zone(v)).length;return Number(rounds[b].length>0)-Number(rounds[a].length>0)||((counts[a]-rounds[a].length)-(counts[b]-rounds[b].length))||quality(a)-quality(b)||zs(a)-zs(b)});
      if(!indices.length){fail=true;break}
      rounds[indices[0]].push(v);
    }
    if(fail)continue;
    // Allocate only compatible repeats, never in adjacent rounds. All 150
    // distinct entries already appear at least once before this second pass.
    for(let n=0;n<rounds.length&&!fail;n++){
      const row=rounds[n],count=counts[n];
      while(row.length<count){
        const near=nearTargets(rounds,n);
        const available=all.filter(v=>!near.has(v.target)&&fits(v,row,count));
        if(!available.length){fail=true;break}
        const event=journeyAt(n,'full').event;
        const used=rounds.flat(),v=shuffle(available.filter(v=>v.event===event),rand).sort((a,b)=>used.filter(x=>x.target===a.target).length-used.filter(x=>x.target===b.target).length||Number(!!b.r10Horror)-Number(!!a.r10Horror))[0];
        if(!v){fail=true;break}
        row.push(v);
      }
    }
    if(fail)continue;
    const result=rounds.map((row,n)=>scene(n,'full',row[0].event,row));
    return verifyPlan(catalogue,result,counts,true);
  }
  throw Error('Unable to allocate 180 scene-compatible full mode slots');
}
export function buildBlindRound(catalogue,attempt,seed=Date.now(),seen=[],progress=(attempt-1)%10){
  if(!Number.isInteger(attempt)||attempt<1)throw Error('Attempt must start at 1');
  const all=entries(catalogue),prior=new Set(seen),available=all.filter(v=>!prior.has(v.id));
  const j=journeyAt(progress,'blind'),event=j.event;
  // A fixed journey never reveals whether there are zero, one or two anomalies.
  const block=Math.floor((attempt-1)/BLIND_COUNTS.length);
  const count=shuffle(BLIND_COUNTS,random(mix(seed^Math.imul(block+1,0x3100))))[(attempt-1)%BLIND_COUNTS.length];
  const priorTargets=new Set(all.filter(v=>prior.has(v.id)).map(v=>v.target));
  let items=chooseDay(available,event,count,random(mix(seed^Math.imul(attempt,0x31b1))),j.day,{blocked:priorTargets,forceHorror:count>0&&j.day>=2&&(j.day===3||j.phase==='shrine')});
  if(!items)items=chooseDay(available,event,count,random(mix(seed^Math.imul(attempt,0x31b1))),j.day,{blocked:priorTargets});
  if(!items||items.length!==count)throw Error('Blind allocation failed');
  return scene(progress,'blind',event,items);
}
export const planBlindRound=buildBlindRound;
export function judgeDetection(catalogue,ids,selected){
  const expected=new Map();
  for(const id of ids){
    const v=catalogue[id];
    if(!v||expected.has(v.target))throw new Error('Invalid round ID or duplicate target: '+id);
    expected.set(v.target,id);
  }
  const actual=new Set(selected),missed=[...expected].filter(([target])=>!actual.has(target)).map(([,id])=>id),wrong=[...actual].filter(target=>!expected.has(target)),ok=!missed.length&&!wrong.length;
  const points=ok?5+ids.reduce((sum,id)=>sum+catalogue[id].pts,0):0;
  return {ok,missed,wrong,points};
}
export function initialBlindState(){return {streak:0,failures:0,seen:[],attempt:1,done:false}}
export function advanceBlind(state,round,result){
  if(!state||state.done||!Number.isInteger(state.attempt)||state.attempt<1)throw Error('Blind run has already ended or state is invalid');
  const seen=new Set(state.seen||[]);
  if(round.ids.some(id=>seen.has(id)))throw Error('Blind repeat within current streak');
  if(!result.ok)return {...state,streak:0,failures:(state.failures||0)+1,seen:[],attempt:state.attempt+1,done:false};
  for(const id of round.ids)seen.add(id);
  const streak=(state.streak||0)+1;
  return {...state,streak,seen:[...seen],attempt:state.attempt+1,done:streak>=MODES.blind};
}
export {MODES};
