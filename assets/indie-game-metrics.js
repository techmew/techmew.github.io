(()=>{
 'use strict';
 const el=document.currentScript, game=el?.dataset.game;if(!game||!window.fetch||!window.crypto?.randomUUID)return;
 let tab,opt,source;
 const qs=new URLSearchParams(location.search),key='himaneko-game-count';
 try{
  if(qs.get('metrics')==='off')localStorage.setItem(key,'off');
  if(qs.get('metrics')==='on')localStorage.removeItem(key);
  opt=localStorage.getItem(key);
 }catch{opt=qs.get('metrics')==='off'?'off':'';}
 if(opt==='off'||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
 const sources={twitter:'x',x:'x',reddit:'reddit',youtube:'youtube',tiktok:'tiktok',booth:'booth',itch:'itch',blog:'blog',search:'search',direct:'direct'};
 const from=()=>{
  const raw=String(qs.get('utm_source')||'').trim().toLowerCase();if(Object.hasOwn(sources,raw))return sources[raw];
  try{const h=new URL(document.referrer).hostname.toLowerCase();if(h==='techmew.github.io')return null;
   if(/(^|\.)(x\.com|twitter\.com|t\.co)$/.test(h))return 'x';
   if(/(^|\.)(reddit\.com|redd\.it)$/.test(h))return 'reddit';
   if(/(^|\.)(youtube\.com|youtu\.be)$/.test(h))return 'youtube';
   if(/(^|\.)tiktok\.com$/.test(h))return 'tiktok';
   if(/(^|\.)booth\.pm$/.test(h))return 'booth';
   if(/(^|\.)itch\.io$/.test(h))return 'itch';
   if(/hatena(?:blog|diary)\./.test(h))return 'blog';
   if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(h))return 'search';
   return 'other';
  }catch{return null;}
 };
 try{
  tab=sessionStorage.getItem(key+':tab')||crypto.randomUUID();sessionStorage.setItem(key+':tab',tab);
  source=from()||sessionStorage.getItem(key+':source')||'direct';sessionStorage.setItem(key+':source',source);
 }catch{tab=crypto.randomUUID();source=from()||'direct';}
 const sent=new Set();
 const track=(event,stage=0)=>{
  if(!['view','start','checkpoint','clear','store_click'].includes(event)||!Number.isInteger(stage)||stage<0||stage>99)return;
  const lang=(qs.get('lang')==='en'||/\/en\.html$/.test(location.pathname)||document.documentElement.lang==='en')?'en':'ja';
  const id=[lang,stage,event].join(':');if(sent.has(id))return;sent.add(id);
  fetch('https://tails-demo-metrics.magneticpanel1.chatgpt.site/count',{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({game,lang,source,stage,event,session:tab})}).then(r=>{if(!r.ok)sent.delete(id);},()=>sent.delete(id));
 };
 window.HimanekoGameCount=Object.freeze({track});
 const init=()=>{track('view');document.addEventListener('click',e=>{
  const a=e.target?.closest?.('a[href]');if(!a)return;
  try{const u=new URL(a.href,location.href);
   if(u.hostname==='himanekogames.booth.pm'&&u.pathname.startsWith('/items/'))track('store_click',1);
   if(u.hostname==='himanekogames.itch.io'&&u.pathname!=='/')track('store_click',2);
  }catch{}
 },{capture:true,passive:true});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
