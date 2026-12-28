/* Only the first-start tutorial's own resume marker. Never touches game progress. */
(function(root){
 'use strict';
 const key='tails-demo-v371-start-guide-progress-v1';
 function restore(storage,rows){
  try{
   const saved=storage.getItem(key);
   const i=rows.findIndex(row=>row[0]===saved);
   return i>=0?i:0;
  }catch{return 0;}
 }
 function remember(storage,rows,step){
  const id=rows[step]?.[0];if(typeof id!=='string'||!id)return;
  try{if(storage.getItem(key)!==id)storage.setItem(key,id);}catch{}
 }
 function complete(storage,seenKey){
  // Only clear the resume marker if completion itself has persisted.
  try{storage.setItem(seenKey,'seen');if(storage.getItem(seenKey)==='seen')storage.removeItem(key);}catch{}
 }
 const api={key,restore,remember,complete};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.TailsFirstGuideProgress=api;
})(typeof window==='undefined'?null:window);
