(function(root){
 'use strict';
 const SCALE=4096,STEP=1/60,CAP=10800,N=5;
 function make(challenge){
  if(typeof challenge?.ruleset!=='string'||!Array.isArray(challenge.chapters)||challenge.chapters.length!==N||
   !challenge.chapters.every(s=>Number.isInteger(s?.formation)&&s.formation>=0&&s.formation<4&&Number.isInteger(s.canVariant)&&s.canVariant>=0&&s.canVariant<6)) throw Error('Ranked challenge unavailable');
  const seeds=challenge.chapters.map(({formation,canVariant})=>({formation,canVariant}));
  let logs=[],chapter=0,ticks=0,tapAt=-4,closed=false,stageLog=[];
  const bound=x=>Math.max(-1,Math.min(1,Number.isFinite(x)?x:0));
  return {
   enter(n){if(closed||chapter||n!==logs.length+1||n>N)return null;chapter=n;ticks=0;tapAt=-4;stageLog=[];return {...seeds[n-1]};},
   record(input){
    if(!chapter||closed||ticks>=CAP)return null;
    let x=bound(input?.x),y=bound(input?.y);const digital=!!input?.digital,run=!!input?.run,sneak=!run&&digital&&!!input?.sneak;
    const len=Math.hypot(x,y);if(!digital&&len>1){x/=len;y/=len;}
    const ix=Math.round(x*SCALE),iy=Math.round(y*SCALE),flags=(digital?4:0)+(run?1:0)+(sneak?2:0);
    const last=stageLog.at(-1);
    if(last?.length===4&&last[1]===ix&&last[2]===iy&&last[3]===flags)last[0]++;
    else stageLog.push([1,ix,iy,flags]);
    ticks++;
    // The client applies the exact quantized values sent for authoritative replay.
    return {x:ix/SCALE,y:iy/SCALE,digital,run,sneak};
   },
   action(legalTap){
    if(!chapter||closed||ticks-tapAt<4||typeof legalTap!=='function'||!legalTap())return false;
    stageLog.push([0]);tapAt=ticks;return true;
   },
   finish(won){
    if(!chapter||closed)return false;
    if(won!==true||ticks===0){closed=true;logs=[];chapter=0;stageLog=[];return false;}
    logs.push(stageLog);chapter=0;stageLog=[];return true;
   },
   submission(){return !closed&&logs.length===N?{ruleset:challenge.ruleset,logs:logs.map(a=>a.map(p=>p.slice()))}:null;}
  };
 }
 const api={make,STEP};if(typeof module==='object'&&module.exports)module.exports=api;else root.RankedRecorder=api;
})(typeof globalThis==='object'?globalThis:this);
