(function(root){
 'use strict';
 const bounded=(value,top=Number.MAX_SAFE_INTEGER)=>Math.max(0,Math.min(top,Number.isFinite(Number(value))?Math.floor(Number(value)):0));
 const TARGETS=[30,35,40,38,43,45,45,45,50,55,60,65,65,70,70,75,78,80,80,85,90,92,95,100];
 function inspect(v){
  const n=bounded(v.chapter,24);
  if(!n||!v.cleared||v.practice) return null;
  const runMs=bounded(v.runMs),activeMs=Math.max(runMs,bounded(v.activeMs)),deaths=bounded(v.deaths,9999);
  // Extra time before this grace deadline does not punish a patient player.
  const grace=TARGETS[n-1]*1000, window=Math.max(20000,Math.round(grace*.95));
  // Reward beating par even in early chapters without a trap.
  const lead=Math.floor(Math.max(0,grace-runMs)/100);
  const speed=200+lead-Math.min(200,Math.floor(Math.max(0,runMs-grace)*200/window));
  const unseen=v.returnSeen?0:300;
  const stealth=bounded(v.escapes,2)*95;
  // Each distinct enemy is counted once per return; repeatedly trapping one cannot farm points.
  const trap=bounded(v.trapExits)*55;
  const tactics=unseen+stealth+trap;
  const penalty=Math.min(deaths*30,150);
  return Object.freeze({chapter:n,points:500+tactics+speed-penalty,rescue:500,tactics,speed,penalty,runMs,activeMs,deaths});
 }
 function best(a,b){
  if(!a)return b;if(!b)return a;
  if(a.points!==b.points)return a.points>b.points?a:b;
  if(a.deaths!==b.deaths)return a.deaths<b.deaths?a:b;
  if(a.runMs!==b.runMs)return a.runMs<b.runMs?a:b;
  return a;
 }
 function totals(record,from=1,to=5){
  let points=0,count=0;
  for(let n=from;n<=to;n++){const v=record[n];if(v?.chapter!==n||!Number.isSafeInteger(v.points)||v.points<350)continue;points+=v.points;count++;}
  return {points,count,complete:count===to-from+1};
 }
 const key='tails-demo-scores-v1';
 function read(storage){
  try {const o=JSON.parse(storage.getItem(key));return {pending:o?.pending&&Object.getPrototypeOf(o.pending)===Object.prototype?o.pending:{},best:o?.best&&Object.getPrototypeOf(o.best)===Object.prototype?o.best:{}};}catch{return {pending:{},best:{}};}
 }
 function create(w){
  if(!w||w.debug||w.debugSafe||w.searchRun||w.lab||w.labTest||!Number.isInteger(w.number)||w.number<1||w.number>24)return null;
  return {pursuit:false,returnSeen:false,escapes:0,traps:new Set(),done:false};
 }
 function observe(w,before,dt,visible){
  const m=w?.scoreAttempt;if(!m||m.done||!w.kin||w.phase!=='play')return;
  if(w.awareness==='seen'){m.returnSeen=true;m.pursuit=true;}
  if(m.pursuit&&w.awareness==='clear'&&before!=='clear'){m.escapes++;m.pursuit=false;}
  for(const hit of w.trapImpactCues||[]){
   if((!visible||visible(hit))&&hit.e)m.traps.add(Number.isInteger(hit.e.spawnSlot)?'slot:'+hit.e.spawnSlot:hit.e);
  }
 }
 function settle(w,storage){
  const m=w?.scoreAttempt;if(!m||m.done||!['won','lost'].includes(w.phase))return null;
  m.done=true;
  if(w.debug||w.debugSafe||w.searchRun||w.lab||w.labTest)return null;
  const data=read(storage),n=w.number,current=data.pending[n]||{},runMs=bounded(w.seconds*1000);
  const deaths=bounded(current.deaths,9998),activeMs=bounded(current.activeMs,86400000)+runMs;
  let result=null,isBest=false,hadBest=false;
  if(w.phase==='lost')data.pending[n]={deaths:deaths+1,activeMs};
  else {
   result=inspect({chapter:n,cleared:true,runMs,activeMs,deaths,returnSeen:m.returnSeen,escapes:m.escapes,trapExits:m.traps.size});
   hadBest=!!data.best[n];data.best[n]=best(data.best[n],result);isBest=data.best[n]===result;delete data.pending[n];
  }
  let saved=true;try{storage.setItem(key,JSON.stringify(data));}catch{saved=false;}
  return {result,saved,isBest,hadBest,all:totals(data.best),main:totals(data.best,1,5),extra:{points:0,count:0,max:0,complete:false}};
 }
 const api={inspect,best,totals,create,observe,settle,read,key};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.TailsScore=api;
})(typeof globalThis!=='undefined'?globalThis:this);
