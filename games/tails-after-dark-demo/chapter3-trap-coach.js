/* Chapter 3 first-field trap help. Read-only, uses the actual action resolver. */
(function(root){
 'use strict';
 const COPY={
  pick:['罠のそばで右ボタンを短く押すと、くわえます。','Tap Action beside the trap to pick it up.'],
  drop:['設置できる床です。右ボタンを短く押すと罠を置けます。','This is a valid floor. Tap Action to set the trap.'],
  blocked:['ここには罠を置けません。別の床へ移動しましょう。','You cannot set a trap here. Move to another floor tile.'],
  placed:['設置完了。怪異が踏むと作動します。足止めの間に逃げましょう。','Trap set. It triggers when a creature steps on it. Use the chance to get away.']
 };
 function create(){
  return function update(w,F,opts={}){
   if(!w||w.number!==3||w.searchRun||w.lab||w.labTest||w.debug||w.phase!=='play'||w.grab||w.hop||w.hidden||opts.suppressed)return '';
   const tap=F.tapKind(w),preview=F.trapControlPreview(w);
   let kind='';
   if(tap==='trapPick'&&preview?.action==='trapPick')kind='pick';
   else if(tap==='trapDrop'&&preview?.action==='trapDrop')kind='drop';
   else if(tap==='trapBlocked'&&w.carryTrap)kind='blocked';
   // lastTrapDrop is emitted only by successful portableAct, not a gesture.
   else if(!w.carryTrap&&w.lastTrapDrop&&w.seconds>=w.lastTrapDrop.until-.72-1e-8&&w.seconds<w.lastTrapDrop.until+2.28&&(!tap||tap==='can'))kind='placed';
   return kind?COPY[kind][opts.en?1:0]:'';
  };
 }
 const api={create};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.TailsChapter3TrapCoach=api;
})(typeof window==='undefined'?null:window);
