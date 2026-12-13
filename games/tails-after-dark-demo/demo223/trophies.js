(function(root){
 'use strict';
 const KEY='tails-demo-trophies-v1';
 const numbered=Array.from({length:5},(_,i)=>i<12
 ?['clear'+(i+1),'第'+(i+1)+'章 クリア','Chapter '+(i+1)+' cleared','子猫を連れて帰る。','Bring the kitten home.']
 :['clear'+(i+1),'エクストラ第'+(i-11)+'夜 クリア','Extra Night '+(i-11)+' cleared','水たまりの向こうから帰る。','Come home from beyond the puddle.']);
 const catalog=Object.freeze([...numbered,...[["clean","雨音にまぎれて","Under Cover of Rain","子猫をくわえてから一度も見つからずに帰る。","Get home without being seen after picking up the kitten."],["bare","缶は道に置いてきた","Leave the Can","第3章以降で缶を投げずに帰る。","Clear Chapter 3 or later without throwing a can."],["cover","あと一歩で見つかる","Close Call","帰り道で怪異の追跡を振り切る。","Lose a monster that was chasing you on the way home."],["double","二度も逃げ切った","Shake Them Twice","1回の帰り道で追跡を2回振り切る。","Break a chase twice on a single return trip."],["trip","足止め成功","Stopped Short","帰り道で見える範囲の敵を罠にかける。","Catch a visible enemy in a trap on the way home."],["two","ふたつの足止め","Double Stop","1回の帰り道で別々の敵2体を罠にかける。","Trap two different enemies on one return trip."],["again","もう一度、路地へ","One More Try","一度以上やられた面をクリアする。","Clear a stage after at least one defeat."],["unbroken","今度はすんなり","A Clean Run","やられずに1面クリアする。","Clear a stage without a defeat."],["pace","寄り道しない足","No Time to Linger","面ごとの目標タイム以内でクリアする。","Clear a stage within its target time."],["perfect","千点のしっぽ","Thousand-Point Tail","1面で1,000点以上を取る。","Score at least 1,000 on one stage."],["three900","帰り道の名人","Safe Passage","異なる3面で900点以上を取る。","Score 900 or more on three different stages."],["better","前より上手に","Better This Time","同じ面の自己ベストを更新する。","Improve an existing personal best."],["firstfive","小さな足あと","Little Pawprints","本編第1〜5章すべてをクリアする。","Clear all five opening chapters."],["forty","草むらの見張り番","Hidden in Grass","帰りに一度でも草むらに入ってクリアする。","Hide in grass on the way home, then clear."],["pipe","土管に息をひそめて","Looking Out from a Pipe","帰りに土管に隠れてクリアする。","Hide in a pipe on the way home, then clear."],["jump","ひとっ飛び","Still Got All Four Paws","帰りに足場を飛び移ってクリアする。","Jump a gap on the way home, then clear."],["near","危ない近道","Take the Shortcut","第5章の戸止めを使ってクリアする。","Use the shortcut latch in Chapter 5, then clear."],["silentline","音のない水路","Under the Sound of Water","第2章のポンプ音で子猫の声を隠してクリアする。","Use the pump to cover a kitten cry in Chapter 2 and clear."]]].map(Object.freeze));
 const allowed=new Set(catalog.map(x=>x[0]));
 function read(storage){try{const a=JSON.parse(storage.getItem(KEY));return new Set(Array.isArray(a)?a.filter(x=>allowed.has(x)):[]);}catch{return new Set();}}
 function cleared(p={}){
   const main=Math.max(0,Math.min(5,Math.floor(Number(p.cleared)||0)));
   const extra=new Set(Array.isArray(p.secretCleared)?p.secretCleared.filter(x=>Number.isInteger(x)&&x>=13&&x<=24):[]);
   return new Set([...Array.from({length:main},(_,i)=>i+1),...extra]);
 }
 function conditions(p,record={},w=null){
   const ids=[],stages=cleared(p),all=[...stages],m=w?.scoreAttempt,r=w?.scoreSummary?.result;
   const add=(ok,id)=>{if(ok)ids.push(id);};
   for(const i of all.sort((a,b)=>a-b))ids.push('clear'+i);
   add([1,2,3,4,5].every(n=>stages.has(n)),'firstfive');add(all.filter(i=>i<=12).length===6||all.filter(i=>i<=12).length>6,'half');
   add(all.filter(i=>i<=12).length===12,'main');add(all.filter(i=>i>=13).length===12,'extra');
   add(stages.size===24,'all');
   if(!r||!m||w.phase!=='won'||w.debug||w.debugSafe||w.searchRun||w.lab||w.labTest)return ids;
   add(!m.returnSeen,'clean');add(w.number>=3&&!m.canSeen,'bare');add(m.escapes>=1,'cover');add(m.escapes>=2,'double');
   add(m.traps.size>0,'trip');add(m.traps.size>=2,'two');add(r.deaths>=1,'again');add(r.deaths===0,'unbroken');
   add(r.speed>=200,'pace');add(r.points>=1000,'perfect');add(r.points>=850&&w.number>=13,'night850');
   add(Object.values(record).filter(v=>Number.isInteger(v?.points)&&v.points>=900).length>=3,'three900');
   add(w.scoreSummary.isBest&&w.scoreSummary.hadBest,'better');
   add(m.grass,'forty');add(m.pipe,'pipe');add(m.hop,'jump');add(w.grabRecoil?.manual||m.grab,'arms');
   add(w.number===5&&w.stageAidSpent,'near');add(m.pump,'silentline');
   return ids;
 }
 function award(storage,p,record={},w=null){
   const collected=read(storage),newIds=conditions(p,record,w).filter(x=>!collected.has(x));
   if(!newIds.length)return {got:[],collected};
   for(const id of newIds)collected.add(id);
   try{storage.setItem(KEY,JSON.stringify([...collected]));}catch{return {got:[],collected:read(storage)};}
   return {got:newIds,collected};
 }
 const api={catalog,key:KEY,read,cleared,conditions,award};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TailsTrophies=api;
})(typeof globalThis!=='undefined'?globalThis:this);
