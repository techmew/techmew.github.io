(() => {
 'use strict';
 const control=document.getElementById('landing-soft');
 if(!control)return;
 const key='tails-demo-soft-v1';
 try{control.checked=localStorage.getItem(key)==='true';}catch{}
 control.addEventListener('change',()=>{try{localStorage.setItem(key,String(control.checked));}catch{}});
 window.addEventListener('pageshow',()=>{try{control.checked=localStorage.getItem(key)==='true';}catch{}});
})();
