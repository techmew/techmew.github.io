'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {keyFrom,issue,verify,createServer}=require('./server.cjs');
test('Render generated base64 and existing hex key formats',()=>{
 const raw=crypto.randomBytes(32);
 assert.deepEqual(keyFrom(raw.toString('base64')),raw);
 assert.deepEqual(keyFrom(raw.toString('hex')),raw);
 for(const bad of ['','placeholder','A'.repeat(44),'A'.repeat(43)+'==',raw.toString('base64')+' '])assert.throws(()=>keyFrom(bad));
});
test('buyer code and protected game assets',async()=>{
 const key=crypto.randomBytes(32),revoked=new Set(),code=issue(key);
 assert(verify(key,code,revoked));assert(!verify(key,code.slice(0,-1)+(code.endsWith('A')?'B':'A'),revoked));assert(!verify(key,'SF1.fake',revoked));
 const port=await new Promise(resolve=>{const s=require('node:net').createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p))})});
 const origin='http://127.0.0.1:'+port,adminKey=crypto.randomBytes(32).toString('hex'),server=createServer({key,origin,revoked,test:true,adminKey});
 await new Promise(r=>server.listen(port,'127.0.0.1',r));
 const request=(p,opts={})=>fetch(origin+p,{redirect:'manual',...opts});
 try{
  const entry=await request('/');assert.equal(entry.status,200);assert.equal(entry.headers.get('referrer-policy'),'same-origin');
  assert.equal((await request('/play/index.html')).status,303);
  assert.equal((await request('/play/game.js')).status,401);
  const script=await request('/buyer-start.js');assert.equal(script.status,200);const js=await script.text();new Function(js);assert.match(js,/history.replaceState/);
  let submitted=0,cleared=0;const input={value:'',form:{requestSubmit(){submitted++}}};new Function('location','history','document',js)({hash:'#access='+code,pathname:'/',search:''},{replaceState(){cleared++}},{getElementById(){return input}});assert.equal(input.value,code);assert.equal(submitted,1);assert.equal(cleared,1);
  assert.equal((await request('/play/desktop/main.cjs')).status,404);
  const login=(v,site=origin)=>request('/unlock',{method:'POST',headers:{origin:site,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code:v})});
  assert.equal((await login(code,'https://other.example')).status,403);
  assert.equal((await login(code,'null')).status,403);
  assert.equal((await login('invalid')).status,401);
  const ok=await login(code);assert.equal(ok.status,303);assert.equal(ok.headers.get('location'),'/play/index.html?scoreattack=1');
  const cookie=ok.headers.get('set-cookie').split(';')[0];assert(ok.headers.get('set-cookie').includes('HttpOnly'));
  const seller=(password,site=origin,action='individual')=>request('/seller',{method:'POST',headers:{origin:site,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({password,action})});
  const sellerPage=await request('/seller');assert.equal(sellerPage.status,200);assert.equal(sellerPage.headers.get('referrer-policy'),'same-origin');
  assert.equal((await seller(adminKey,'null')).status,403);
  assert.equal((await seller(adminKey,'https://other.example')).status,403);
  assert.equal((await seller('invalid')).status,401);
  const issued=await seller(adminKey);assert.equal(issued.status,200);
  const match=(await issued.text()).match(/SF1\.[A-Za-z0-9_-]{24}\.[A-Za-z0-9_-]{43}/);
  assert(match&&verify(key,match[0],revoked));assert.notEqual(match[0],code);
  assert.equal((await seller('invalid',origin,'bundle')).status,401);
  const bundle=await seller(adminKey,origin,'bundle');assert.equal(bundle.status,200);assert.match(bundle.headers.get('content-disposition'),/STAR-FIGHTER\.html/);assert.match(bundle.headers.get('content-type'),/text\/html/);assert.equal(bundle.headers.get('cache-control'),'private, no-store');const file=await bundle.text();const shared=file.match(/SF1\.[A-Za-z0-9_-]{24}\.[A-Za-z0-9_-]{43}/);assert(shared&&verify(key,shared[0],revoked));assert(file.includes(origin+'/#access='+shared[0]));assert.match(file,/ゲーム開始 \/ PLAY/);assert.match(file,/<details>/);assert.match(file,/v1\.0\.0/);assert.match(file,/PC &amp; MOBILE BROWSER EDITION/);assert.doesNotMatch(file,/PAID TRIAL|有料トライアル/);assert.match(file,/ゲームパッド対応/);assert.match(file,/Gamepad support/);assert.match(file,/左スティック/);assert.match(file,/START/);assert.match(file,/全機種の動作保証はありません/);assert.doesNotMatch(file,/<script|<form|<iframe/i);assert(!file.includes(adminKey));const fallback=await seller(adminKey,origin,'bundle_txt');assert.match(fallback.headers.get('content-disposition'),/STAR-FIGHTER\.txt/);assert.match(await fallback.text(),/SF1\./);assert.equal((await login(shared[0])).status,303);
  const game=await request('/play/index.html',{headers:{cookie}});assert.equal(game.status,200);assert.match(await game.text(),/STAR FIGHTER/);assert.equal(game.headers.get('cache-control'),'private, no-store');
  for(const name of Object.keys(require('../desktop/policy.cjs').ASSETS)){const r=await request('/play/'+name,{headers:{cookie}});assert.equal(r.status,200,name)}
  assert.equal((await request('/play/game.js',{headers:{cookie:cookie+'x'}})).status,401);
  const account=await request('/?account=1',{headers:{cookie}});assert.equal(account.status,200);assert.match(await account.text(),/action="\/logout"/);
  const logout=await request('/logout',{method:'POST',headers:{cookie,origin}});assert.equal(logout.status,303);assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
  revoked.add(code.split('.')[1]);assert.equal((await request('/play/game.js',{headers:{cookie}})).status,401);
  assert.equal((await login(code)).status,401);
 }finally{await new Promise(r=>server.close(r))}
});
