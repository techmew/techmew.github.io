'use strict';
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {ASSETS,CSP}=require('../desktop/policy.cjs');
const ROOT=path.resolve(__dirname,'..');
const COOKIE='__Host-sf_access';
const CODE=/^SF1\.([A-Za-z0-9_-]{24})\.([A-Za-z0-9_-]{43})$/;
function keyFrom(value){
 if(typeof value==='string'&&/^[a-f0-9]{64}$/i.test(value))return Buffer.from(value,'hex');
 if(typeof value==='string'&&/^[A-Za-z0-9+/]{43}=$/.test(value)){
  const key=Buffer.from(value,'base64');if(key.length===32&&key.toString('base64')===value)return key;
 }
 throw Error('SF_LICENSE_KEY must be 32 random bytes in hex or canonical base64');
}
function issue(key,id=crypto.randomBytes(18).toString('base64url')){
 if(!/^[A-Za-z0-9_-]{24}$/.test(id))throw Error('Invalid ID');
 return 'SF1.'+id+'.'+crypto.createHmac('sha256',key).update('star-fighter-paid-trial-v1:'+id).digest('base64url');
}
function verify(key,code,revoked){
 if(typeof code!=='string')return false;
 const m=CODE.exec(code);if(!m||revoked.has(m[1]))return false;
 const expected=Buffer.from(issue(key,m[1])),actual=Buffer.from(code);
 return expected.length===actual.length&&crypto.timingSafeEqual(expected,actual);
}
function escape(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
// The purchase link carries the code in its fragment, never in HTTP paths or query strings.
const BUYER_START_SCRIPT=`'use strict';
(function(){
 const fragment=location.hash;
 if(!fragment.startsWith('#access='))return;
 const code=fragment.slice(8);
 history.replaceState(null,'',location.pathname+location.search);
 if(!/^SF1\\.[A-Za-z0-9_-]{24}\\.[A-Za-z0-9_-]{43}$/.test(code))return;
 const input=document.getElementById('code');
 if(!input)return;
 input.value=code;
 input.form.requestSubmit();
})();`;
function deliveryFile(origin,code){
 return '\uFEFFSTAR FIGHTER | PC・スマホ共通ブラウザ版 v1.0.0 / PC and mobile browser edition\r\n\r\nご購入ありがとうございます。販売者への連絡は不要です。\r\nThank you for your purchase. No seller contact is needed.\r\n\r\nゲーム開始 / Play:\r\n'+origin+'/#access='+code+'\r\n\r\nリンクが開けない場合 / If the link does not open:\r\n'+origin+'/\r\nアクセスコード / Access code:\r\n'+code+'\r\n\r\nChrome・Edge・Safariなどの対応ブラウザで開いてください。ゲーム用アカウント登録は不要です。\r\nOpen in a compatible browser such as Chrome, Edge or Safari. No game account is required.\r\nアクセス情報の第三者への共有は禁止です。 / Do not share access details.\r\n';
}
function deliveryHtml(origin,code){
 const link=escape(origin+'/#access='+code),home=escape(origin+'/'),safe=escape(code);
 return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; base-uri &apos;none&apos;; form-action &apos;none&apos;"><title>STAR FIGHTER | 購入者専用</title><style>*{box-sizing:border-box}html{color-scheme:dark}body{margin:0;min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#1b3656 0%,#0b1729 45%,#050913 85%);color:#edf6ff;font:16px/1.65 system-ui,sans-serif;padding:clamp(18px,5vw,48px)}main{max-width:560px;margin:auto}header{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #304561;padding:0 0 14px;font-size:11px;font-weight:700;letter-spacing:.13em;color:#9fb8d1}.tag{color:#9ff2ed;border:1px solid #376b78;border-radius:5px;padding:3px 8px}.hero{padding:clamp(32px,8vw,62px) 0 28px}.ship{width:70px;height:48px;position:relative;margin:0 0 20px;background:linear-gradient(90deg,#345878,#b1f7ff,#345878);clip-path:polygon(50% 0,66% 49%,100% 85%,65% 74%,50% 100%,35% 74%,0 85%,34% 49%)}h1{font-size:clamp(34px,9vw,58px);line-height:1.04;letter-spacing:.055em;font-weight:850;margin:0;color:#eafaff}h2{font-size:17px;margin:0 0 10px}.sub{color:#a4bbd3;font-size:13px;letter-spacing:.1em;margin:12px 0}.card{border:1px solid #344b64;background:#101e32;border-radius:15px;padding:22px;margin:14px 0}.play{display:block;text-align:center;text-decoration:none;background:#8be9e4;color:#071821;padding:17px;border-radius:10px;font-weight:800;font-size:19px;margin:18px 0 8px;box-shadow:0 4px 22px #2d81734d}.play:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:4px}small,.muted{color:#b5c8dd;font-size:13px}.center{text-align:center}p{margin:8px 0 12px}a{color:#a2e7f1}.controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0}.controls div{background:#0a1526;border:1px solid #344b64;border-radius:8px;padding:10px}.controls b,.controls span{display:block;font-size:13px;overflow-wrap:anywhere}.controls span{color:#b5c8dd;margin-top:4px}details{border-top:1px solid #33485e;padding-top:15px;margin-top:18px}summary{cursor:pointer;font-weight:700}code{display:block;overflow-wrap:anywhere;padding:12px;background:#080f1d;border:1px solid #33485e;border-radius:7px;margin:12px 0;font-size:13px;user-select:all}footer{color:#9fb1c7;font-size:12px;padding:14px 0;border-top:1px solid #304561;margin-top:22px}</style></head><body><main><header><span>TECHMEW GAMES</span><span class="tag">v1.0.0</span></header><section class="hero"><div class="ship" aria-hidden="true"></div><h1>STAR FIGHTER</h1><p class="sub">PC &amp; MOBILE BROWSER EDITION</p><p>購入者専用・PC／スマホ共通ブラウザ版</p></section><section class="card"><h2>ご購入ありがとうございます。</h2><p>ボタンを押すとゲームが始まります。アカウント登録や販売者への連絡は不要です。</p><p class="muted" lang="en">Thank you for your purchase. Tap below to play. No account or seller contact required.</p><a class="play" href="'+link+'" rel="noreferrer">ゲーム開始 / PLAY →</a><p class="center muted">PC・スマホ共通 · Chrome / Edge / Safari · インターネット接続が必要</p><section aria-label="操作方法"><h2>ゲームパッド対応 / Gamepad support</h2><p>タッチ操作・ゲームパッド・キーボードに対応。ゲームパッドを端末に接続してからゲームを開始してください。</p><p class="muted" lang="en">Touch, gamepad and keyboard controls. Connect your controller before starting.</p><div class="controls"><div><b>左スティック / 十字キー</b><span>移動 / Move</span></div><div><b>A</b><span>強化 / Upgrade</span></div><div><b>B</b><span>NOVA</span></div><div><b>START</b><span>一時停止 / Pause</span></div></div><p class="muted">標準ゲームパッドのボタン表記です。機種・OS・ブラウザにより接続やボタン配置が異なります。全機種の動作保証はありません。</p><p class="muted" lang="en">Standard gamepad mapping. Compatibility and button labels vary by device, OS and browser.</p></section><details><summary>起動できない場合 / Troubleshooting</summary><p>ファイルのプレビューで開けない場合は、下の購入者ページをChrome・Edge・Safariなどの対応ブラウザで開き、アクセスコードをコピーして入力してください。</p><a href="'+home+'" rel="noreferrer">購入者ページ / Buyer access</a><code>'+safe+'</code><p class="muted">初回起動には時間がかかる場合があります。Cookieが消えた場合はこのファイルから再度起動してください。</p></details></section><footer>アクセス情報の第三者への共有は禁止です。<br>Do not share this access file or code.<br>© TECHMEW GAMES</footer></main></body></html>';
}
function page(error=false,support=''){
 return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>STAR FIGHTER | Buyer access</title><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#07111f;color:#e9faff;font:16px system-ui,sans-serif}main{width:min(440px,calc(100% - 48px));padding:28px;border:1px solid #34566b;border-radius:12px;background:#102237}h1{letter-spacing:.08em;font-size:30px;margin:0 0 8px}p{line-height:1.6}label{display:block;margin-top:20px}input,button{box-sizing:border-box;width:100%;font:inherit;padding:14px;border-radius:8px;margin-top:8px}input{border:1px solid #658195;background:#081421;color:#fff}button{border:0;background:#87e3de;color:#07111f;font-weight:700}a{color:#8edfe5}.small{font-size:13px;color:#b4c6d2}.error{color:#ffb3b3}</style></head><body><main><h1>STAR FIGHTER</h1><p>購入者専用ブラウザ版 v1.0.0<br>PC &amp; mobile · Buyer access</p><p class="small">購入後にダウンロードしたアクセスファイルのリンクを開くか、コードを入力してください。<br>Open the link in your purchased access file or enter its code.</p>'+(error?'<p class="error" role="alert">コードが無効です。 / Invalid access code.</p>':'')+'<form method="post" action="/unlock"><label for="code">アクセスコード / Access code</label><input id="code" name="code" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" maxlength="80" required><button type="submit">ゲーム開始 / Play</button></form><p class="small">コードを他人と共有しないでください。 / Do not share your code.</p>'+(support?'<p><a href="'+escape(support)+'" rel="noreferrer">購入・お問い合わせ / Purchase & support</a></p>':'')+'<p><a href="https://techmew.github.io/games/star-fighter/" rel="noreferrer">無料公開版 / Free public game</a></p></main><script src="/buyer-start.js" defer></script></body></html>';
}
function createServer({key,origin,revoked=new Set(),root=ROOT,support='',test=false,adminKey=''}){
 const url=new URL(origin);
 if(url.origin!==origin||url.username||url.password||(!test&&url.protocol!=='https:'))throw Error('SF_PUBLIC_ORIGIN must be an HTTPS origin');
 if(!Buffer.isBuffer(key)||key.length!==32)throw Error('Invalid key');
 if(support){const s=new URL(support);if(s.protocol!=='https:')throw Error('Support URL must be HTTPS')}
 const cookie=test?'sf_test':COOKIE;
 const adminDigest=adminKey?crypto.createHash('sha256').update(adminKey).digest():null;
 if(adminKey&&adminKey.length<32)throw Error('SF_ADMIN_KEY must be a strong secret');
 const adminPage=(result='')=>'<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>STAR FIGHTER 販売管理</title><style>body{background:#07111f;color:#e9faff;font:16px system-ui;margin:24px;max-width:640px}input,button,textarea{font:inherit;box-sizing:border-box;width:100%;padding:12px;margin:8px 0}textarea{height:110px}a{color:#8edfe5}</style></head><body><h1>販売者専用</h1><p>BOOTHのダウンロード商品にPC・スマホ共通の販売用HTMLを1回登録してください。Windows版ZIPは不要です。購入後の個別対応は不要です。</p>'+result+'<form method="post" action="/seller"><label>販売者パスワード<input name="password" type="password" maxlength="128" required autocomplete="current-password"></label><button type="submit" name="action" value="bundle">販売用HTMLをダウンロード（PC・スマホ共通）</button><button type="submit" name="action" value="bundle_txt">予備のTXTをダウンロード</button><button type="submit" name="action" value="individual">個別コードを発行（予備）</button></form><p><a href="/">購入者ページ</a></p></body></html>';
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Robots-Tag':'noindex, nofollow','X-Frame-Options':'DENY','Content-Security-Policy':CSP.replace("frame-src 'none'","frame-src 'none'; frame-ancestors 'none'").replace("form-action 'none'","form-action 'self'")};
 const limits=new Map();let globalCount=0,globalStart=0;
 function limited(req){
  const now=Date.now();if(now-globalStart>60000){globalCount=0;globalStart=now;limits.clear()}
  if(++globalCount>300)return true;
  // Use the direct peer only, not spoofable forwarded headers.
  const ip=req.socket.remoteAddress||'unknown',count=(limits.get(ip)||0)+1;limits.set(ip,count);
  return count>60;
 }
 function send(req,res,status,body,type='text/plain; charset=utf-8',more={}){
  res.writeHead(status,{...headers,'Content-Type':type,...more});res.end(req.method==='HEAD'?undefined:body);
 }
 const redirect=(req,res,to,more={})=>send(req,res,303,'','text/plain; charset=utf-8',{Location:to,...more});
 function authorized(req){
  const value=String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='));
  return !!value&&verify(key,value.slice(cookie.length+1),revoked);
 }
 async function body(req){
  let value='';for await(const chunk of req){value+=chunk;if(Buffer.byteLength(value)>512)throw Error('body too long')}
  return new URLSearchParams(value);
 }
 return http.createServer(async(req,res)=>{
  try{
   const raw=req.url||'/';
   if(!raw.startsWith('/')||raw.startsWith('//')||/[\r\n\\]/.test(raw))return send(req,res,400,'Bad request');
   const u=new URL(raw,origin),p=u.pathname;
   if(p==='/health'&&req.method==='GET')return send(req,res,200,'ok');
   if(p==='/buyer-start.js'&&['GET','HEAD'].includes(req.method))return send(req,res,200,BUYER_START_SCRIPT,'text/javascript; charset=utf-8');
   if(p==='/'&&['GET','HEAD'].includes(req.method)){
    if(authorized(req)&&u.searchParams.get('account')==='1')return send(req,res,200,page(false,support).replace('<form method="post" action="/unlock">','<p><a href="/play/index.html?scoreattack=1">ゲームに戻る / Return to game</a></p><form method="post" action="/logout"><button type="submit">ログアウト / Log out</button></form><form method="post" action="/unlock">'),'text/html; charset=utf-8');
    return authorized(req)?redirect(req,res,'/play/index.html?scoreattack=1'):send(req,res,200,page(false,support),'text/html; charset=utf-8');
   }
   if(p==='/seller'&&adminDigest){
    if(req.method==='GET')return send(req,res,200,adminPage(),'text/html; charset=utf-8');
    if(req.method==='POST'){
     if(req.headers.origin!==origin||!String(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))return send(req,res,403,'同じブラウザでページを開き直してください。 / Reopen the page in your browser.');
     if(limited(req))return send(req,res,429,'Too many attempts. Try again later.','text/plain; charset=utf-8',{'Retry-After':'60'});
     let form;try{form=await body(req)}catch(_){return send(req,res,413,'Invalid form')}
     const digest=crypto.createHash('sha256').update(form.get('password')||'').digest();
     if(!crypto.timingSafeEqual(digest,adminDigest))return send(req,res,401,adminPage('<p role="alert">パスワードが違います。</p>'),'text/html; charset=utf-8');
     const code=issue(key);
     if(form.get('action')==='bundle')return send(req,res,200,deliveryHtml(origin,code),'text/html; charset=utf-8',{'Content-Disposition':'attachment; filename="STAR-FIGHTER.html"','Referrer-Policy':'no-referrer'});
     if(form.get('action')==='bundle_txt')return send(req,res,200,deliveryFile(origin,code),'text/plain; charset=utf-8',{'Content-Disposition':'attachment; filename="STAR-FIGHTER.txt"','Referrer-Policy':'no-referrer'});
     return send(req,res,200,adminPage('<label>購入者に送るコード<textarea readonly>'+escape(code)+'</textarea></label><p>無効化ID：'+escape(code.split('.')[1])+'</p><p>注文番号と無効化IDを販売者が非公開で記録してください。</p>'),'text/html; charset=utf-8');
    }
   }
   if(p==='/unlock'&&req.method==='POST'){
    if(req.headers.origin!==origin||!String(req.headers['content-type']||'').startsWith('application/x-www-form-urlencoded'))return send(req,res,403,'同じブラウザでページを開き直してください。 / Reopen the page in your browser.');
    if(limited(req))return send(req,res,429,'Too many attempts. Try again later.','text/plain; charset=utf-8',{'Retry-After':'60'});
    let form;try{form=await body(req)}catch(_){return send(req,res,413,'Invalid form')}
    const code=(form.get('code')||'').trim();
    if(!verify(key,code,revoked))return send(req,res,401,page(true,support),'text/html; charset=utf-8');
    return redirect(req,res,'/play/index.html?scoreattack=1',{'Set-Cookie':cookie+'='+code+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000'+(test?'':'; Secure')});
   }
   if(p==='/logout'&&req.method==='POST'){
    if(req.headers.origin!==origin)return send(req,res,403,'同じブラウザでページを開き直してください。 / Reopen the page in your browser.');
    return redirect(req,res,'/',{'Set-Cookie':cookie+'=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'+(test?'':'; Secure')});
   }
   if(p.startsWith('/play/')&&['GET','HEAD'].includes(req.method)){
    const name=p.slice(6);
    if(!Object.hasOwn(ASSETS,name)||raw.includes('%'))return send(req,res,404,'Not found');
    if(!authorized(req))return name==='index.html'?redirect(req,res,'/'):send(req,res,401,'Access required');
    const data=await fs.promises.readFile(path.join(root,name));
    return send(req,res,200,data,ASSETS[name]);
   }
   return send(req,res,404,'Not found');
  }catch(_){if(!res.headersSent)send(req,res,500,'Temporarily unavailable');else res.end()}
 });
}
if(require.main===module){
 if(!process.env.SF_LICENSE_KEY||!process.env.SF_ADMIN_KEY){
  http.createServer((req,res)=>{res.writeHead(req.url==='/health'?200:503,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'});res.end(req.url==='/health'?'setup required':'STAR FIGHTER: 開設準備中 / Not yet available');}).listen(Number(process.env.PORT||8080),'0.0.0.0');
 }else{
 const key=keyFrom(process.env.SF_LICENSE_KEY);
 const revoked=new Set(String(process.env.SF_REVOKED_IDS||'').split(',').map(x=>x.trim()).filter(Boolean));
 const server=createServer({key,origin:process.env.SF_PUBLIC_ORIGIN||process.env.RENDER_EXTERNAL_URL,revoked,support:process.env.SF_SUPPORT_URL||'',adminKey:process.env.SF_ADMIN_KEY||''});
 server.requestTimeout=10000;server.headersTimeout=8000;
 server.listen(Number(process.env.PORT||8080),'0.0.0.0',()=>console.log('STAR FIGHTER buyer access started'));
 }
}
module.exports={keyFrom,issue,verify,createServer,deliveryFile,deliveryHtml};
