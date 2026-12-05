'use strict';
const {app,BrowserWindow,protocol,session,shell,dialog,Menu}=require('electron');
const fs=require('node:fs'),path=require('node:path');
const {ENTRY,ASSETS,CSP,assetFor,isEntry,isShareIntent}=require('./policy.cjs');
protocol.registerSchemesAsPrivileged([{scheme:'starfighter',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
app.setName('STAR FIGHTER');
const profile=path.join(app.getPath('appData'),'STAR FIGHTER');
fs.mkdirSync(profile,{recursive:true});
app.setPath('userData',profile);
let win=null,quitting=false;
const gameRoot=app.isPackaged?path.join(__dirname,'game'):path.resolve(__dirname,'..');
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
  webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,allowRunningInsecureContent:false,devTools:false}});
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
 window.on('closed',()=>{if(win===window)win=null});
 wc.on('render-process-gone',(_event,details)=>{
  if(quitting||details.reason==='clean-exit'||window.isDestroyed())return;
  const choice=dialog.showMessageBoxSync(window,{type:'warning',title:'STAR FIGHTER',message:'Game process stopped. / ゲームが停止しました。',detail:'Restart from the last saved checkpoint. / 最後の保存地点から再開できます。',buttons:['Restart / 再起動','Exit / 終了'],defaultId:0,cancelId:1});
  if(choice===0)window.loadURL(ENTRY).catch(()=>app.quit());else app.quit();
 });
 window.loadURL(ENTRY).catch(error=>{dialog.showErrorBox('STAR FIGHTER',String(error));app.quit()});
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
 }).catch(error=>{dialog.showErrorBox('STAR FIGHTER',String(error));app.quit()});
}
