/* Chapter 1 contextual instructions. Read-only world state; never changes saves or inputs. */
(function(root){
 'use strict';
 const COPY={
  gate:['格子の前で止まり、右ボタンを短く押すと開きます。物音に注意。','Stop by the grate and tap Action to open it. Watch the noise.'],
  grass:['草むらに入るだけで身を隠せます。怪異が離れるまで待ちましょう。','Walk into grass to hide. Wait for the creature to leave.'],
  grassIn:['草むらに隠れました。怪異が離れるまで待てます。','You are hidden in the grass. Wait for the creature to leave.'],
  pipe:['土管の前で右ボタンを短く押すと隠れます。','Tap Action beside the pipe to hide.'],
  pipeIn:['土管の中です。右ボタンを短く押すと出られます。','You are inside the pipe. Tap Action to leave.']
 };
 // State is tied to a particular in-memory run. No persistent flag: leaving and
 // returning, restarting, or replaying the chapter can display the hint again.
 function create(){
  let world=null,gateSince=null;
  return function update(w,F,opts={}){
   if(world!==w){world=w;gateSince=null;}
   const active=!!w&&w.number===1&&!w.searchRun&&!w.lab&&!w.labTest&&!w.debug&&w.phase==='play'&&!w.grab&&!w.hop&&!opts.suppressed;
   if(!active){gateSince=null;return '';}
   let kind='';
   const tap=F.tapKind(w);
   if(tap==='gate'){
    // It is the actual actionable grate, not a nearby wall or decorative mesh.
    // Moving resets the dwell, including a stick held against an obstacle.
    if(opts.moving||!Number.isFinite(w.seconds))gateSince=null;
    else{
     if(gateSince===null||w.seconds<gateSince)gateSince=w.seconds;
     if(w.seconds-gateSince>=.1-1e-8)kind='gate';
    }
   }else{
    gateSince=null;
    if(w.hidden){
     if(F.coverType(w,F.block(w.p))==='pipe')kind='pipeIn';
    }else if(tap==='hide'){
     const cell=F.possibleCover(w);
     if(cell&&F.coverType(w,cell)==='pipe')kind='pipe';
    }else if(F.inGrass(w)){
     if(F.coverType(w,F.block(w.p))==='grass')kind='grassIn';
    }else{
     // Adjacent traversable grass in the same visible path, before entry.
     const [x,y]=F.block(w.p);
     for(let dy=-1;dy<=1&&!kind;dy++)for(let dx=-1;dx<=1&&!kind;dx++){
      const cell=[x+dx,y+dy];
      if(F.near(w.p,cell)<=1.18&&F.coverType(w,cell)==='grass'&&F.line(w,w.p,cell))kind='grass';
     }
    }
   }
   return kind?COPY[kind][opts.en?1:0]:'';
  };
 }
 const api={create};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.TailsChapter1Coach=api;
})(typeof window==='undefined'?null:window);
