'use strict';
const {app,BrowserWindow,protocol,session,shell,dialog,Menu}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {ENTRY,ASSETS,CSP,assetFor,isEntry,isShareIntent}=require('./policy.cjs');
protocol.registerSchemesAsPrivileged([{scheme:'starfighter',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setName('STAR FIGHTER');
const smoke=process.argv.includes('--sf-smoke-test');
const profile=smoke?fs.mkdtempSync(path.join(os.tmpdir(),'starfighter-smoke-')):path.join(app.getPath('appData'),'STAR FIGHTER');
fs.mkdirSync(profile,{recursive:true});
app.setPath('userData',profile);
let win=null,quitting=false;
const packagedGame=path.join(__dirname,'game');
const gameRoot=fs.existsSync(path.join(packagedGame,'index.html'))?packagedGame:path.resolve(__dirname,'..');
let smokeTimer=null;
const qaDir=smoke&&process.env.SF_QA_DIR?path.resolve(process.env.SF_QA_DIR):null;
if(qaDir)fs.mkdirSync(qaDir,{recursive:true});
function qaLog(message){if(qaDir)try{fs.appendFileSync(path.join(qaDir,'renderer.log'),new Date().toISOString()+' '+String(message)+'\n')}catch(_){}}
function smokeExit(code){qaLog('exit '+code);clearTimeout(smokeTimer);app.exit(code)}
async function qaCapture(wc,name){if(!qaDir)return;const shot=await wc.capturePage();fs.writeFileSync(path.join(qaDir,name+'.png'),shot.toPNG())}
async function smokeRenderer(wc){
 try{
  qaLog('renderer loaded '+wc.getURL());
  await qaCapture(wc,'01-title');
  const result=await wc.executeJavaScript(`(async()=>{
   const el=id=>document.getElementById(id), check=(ok,msg)=>{console.log('SFQA '+msg+' '+Boolean(ok));if(!ok)throw Error(msg)};
   check(location.protocol==='starfighter:','custom origin');
   check(el('game')?.getContext('2d'),'canvas');
   check(el('overlay')?.dataset.state==='title','title initialized');
   check(el('bossRushBtn')&&!el('bossRushBtn').hidden,'boss rush available');
   check(el('scoreAttackBtn')&&!el('scoreAttackBtn').hidden,'score attack available');
   el('lang-en').click();check(el('lang-en').getAttribute('aria-pressed')==='true','English toggle');
   const japanese=/[\u3040-\u30ff\u3400-\u9fff]/;
   const checkEnglish=(scope,label)=>{
    const leaks=[],walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
     const node=walker.currentNode,parent=node.parentElement;
     if(!parent||parent.closest('#lang-ja,[hidden],[inert],script,style')||!japanese.test(node.textContent))continue;
     if(parent.getClientRects().length&&getComputedStyle(parent).visibility!=='hidden')leaks.push(node.textContent.trim());
    }
    console.log('SFQA English '+label+' leaks '+JSON.stringify(leaks));check(leaks.length===0,'English '+label);
   };
   check(document.documentElement.lang==='en','English document language');
   checkEnglish(el('overlay'),'title');
   el('quickHelp').open=true;checkEnglish(el('quickHelp'),'expanded help');el('quickHelp').open=false;
   checkEnglish(document.querySelector('.topline'),'header');
   checkEnglish(el('bossBattlePanel'),'boss menu');

   el('startBtn').click();await new Promise(resolve=>setTimeout(resolve,500));
   check(el('overlay').classList.contains('hidden'),'campaign started');
   checkEnglish(el('hud'),'battle HUD');checkEnglish(el('actionPanel'),'action buttons');
   check(!!localStorage.getItem('star_fighter_checkpoint_v1'),'checkpoint saved');
   el('sidePauseBtn').click();check(el('overlay').dataset.state==='pause','pause initialized');
   checkEnglish(el('overlay'),'pause');
   const checkpoint=localStorage.getItem('star_fighter_checkpoint_v1');
   el('titleReturnBtn').click();
   check(!el('bossBattlePanel').hidden&&el('bossRushBtn')&&!el('bossRandomBtn').disabled,'public boss mode controls');
   check(!el('bossBattleSelect'),'no public boss selector');
   el('bossRushBtn').click();
   await new Promise(resolve=>setTimeout(resolve,500));
   check(el('overlay').classList.contains('hidden')&&el('bossName').textContent.includes('BATTLE CRUISER'),'ordered boss mode starts');
   check(localStorage.getItem('star_fighter_checkpoint_v1')===checkpoint,'boss mode preserves campaign checkpoint');
   check(!!localStorage.getItem('star_fighter_boss_mode_checkpoint_v1'),'boss mode checkpoint saved');
   let frames=0;let active=true;const count=()=>{frames++;if(active)requestAnimationFrame(count)};requestAnimationFrame(count);
   const deadline=Date.now()+22000;
   while(Date.now()<deadline&&!(parseFloat(el('bossBar').style.width)<99.9))await new Promise(resolve=>setTimeout(resolve,250));
   active=false;console.log('SFQA boss HP '+el('bossBar').style.width+' frames '+frames+' hull '+el('durabilityFill').style.width+' visibility '+document.visibilityState);
   check(parseFloat(el('bossBar').style.width)<99.9,'actual player fire reduces boss HP');
   el('sidePauseBtn').click();el('titleReturnBtn').click();
   check(!el('bossBattlePanel').hidden&&!el('bossContinueBtn').disabled,'boss mode continue available');
   el('bossContinueBtn').click();await new Promise(resolve=>setTimeout(resolve,200));
   check(el('overlay').classList.contains('hidden')&&el('bossName').textContent.includes('BATTLE CRUISER'),'boss mode resumes');
   return true;
  })()`);
  await qaCapture(wc,'02-boss-mode');
  smokeExit(result===true?0:1);
 }catch(error){qaLog(error.stack||error);try{await qaCapture(wc,'failure')}catch(_){}console.error('STAR FIGHTER smoke test failed:',error);smokeExit(1)}
}
function response(body,status,type='text/plain; charset=utf-8'){
 return new Response(body,{status,headers:{'Content-Type':type,'Content-Security-Policy':CSP,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});
}
async function serve(req){
 const name=assetFor(req.url);
 if(!name)return response('Not found',404);
 if(req.method!=='GET'&&req.method!=='HEAD')return response('Method not allowed',405);
 try{const bytes=await fs.promises.readFile(path.join(gameRoot,name));return response(req.method==='HEAD'?null:bytes,200,ASSETS[name])}
 catch{return response('Missing game asset',404)}
}
function createWindow(){
 const window=new BrowserWindow({title:'STAR FIGHTER',width:1280,height:800,minWidth:640,minHeight:420,backgroundColor:'#050b19',autoHideMenuBar:true,show:false,
  webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,backgroundThrottling:!smoke,devTools:false}});
 win=window;
 const wc=window.webContents;
 wc.setWindowOpenHandler(({url})=>{
  if(isShareIntent(url))shell.openExternal(url).catch(()=>{});
  return {action:'deny'};
 });
 wc.on('will-navigate',(event,url)=>{if(!isEntry(url))event.preventDefault()});
 wc.on('will-redirect',(event,url)=>{if(!isEntry(url))event.preventDefault()});
 wc.on('will-attach-webview',event=>event.preventDefault());
 window.once('ready-to-show',()=>window.show());
 if(smoke){
  wc.on('console-message',(_event,details,...legacy)=>qaLog(typeof details==='object'?details.message:legacy[0]));
  smokeTimer=setTimeout(()=>smokeExit(2),55000);
  wc.once('did-finish-load',async()=>{window.show();window.focus();await new Promise(resolve=>setTimeout(resolve,350));smokeRenderer(wc)});
  wc.once('did-fail-load',(_event,code,desc)=>{qaLog('load error '+code+' '+desc);smokeExit(1)});
 }
 window.on('closed',()=>{if(win===window)win=null});
 wc.on('render-process-gone',(_event,details)=>{
  if(quitting||details.reason==='clean-exit'||window.isDestroyed())return;
  if(smoke){qaLog('renderer gone '+JSON.stringify(details));smokeExit(1);return}
  const choice=dialog.showMessageBoxSync(window,{type:'warning',title:'STAR FIGHTER',message:'Game process stopped. / ゲームが停止しました。',detail:'Restart from the last saved checkpoint. / 最後の保存地点から再開できます。',buttons:['Restart / 再起動','Exit / 終了'],defaultId:0,cancelId:1});
  if(choice===0)window.loadURL(ENTRY).catch(()=>app.quit());else app.quit();
 });
 window.loadURL(ENTRY).catch(error=>{if(smoke){console.error(error);smokeExit(1);return}dialog.showErrorBox('STAR FIGHTER',String(error));app.quit()});
}
if(!app.requestSingleInstanceLock()){app.quit()}else{
 app.on('second-instance',()=>{if(win&&!win.isDestroyed()){if(win.isMinimized())win.restore();win.focus()}});
 app.on('before-quit',()=>{quitting=true});
 app.on('window-all-closed',()=>app.quit());
 app.whenReady().then(()=>{
  if(process.platform==='win32')app.setAppUserModelId('techmew.star-fighter');
  Menu.setApplicationMenu(null);
  protocol.handle('starfighter',serve);
  const ses=session.defaultSession;
  ses.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(_details,callback)=>callback({cancel:true}));
  ses.setPermissionRequestHandler((contents,permission,callback)=>callback(isEntry(contents?.getURL()||'')&&['clipboard-sanitized-write','fullscreen'].includes(permission)));
  ses.setPermissionCheckHandler((contents,permission,origin)=>isEntry(contents?.getURL()||'')&&['clipboard-sanitized-write','fullscreen'].includes(permission));
  createWindow();
 }).catch(error=>{if(smoke){console.error(error);smokeExit(1);return}dialog.showErrorBox('STAR FIGHTER',String(error));app.quit()});
}
