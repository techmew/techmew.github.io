'use strict';
// Windows x64 build machine only. The shipped game needs no Node/npm.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const {ASSETS}=require('./policy.cjs');
const pkg=require('./package.json');
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Build requires Windows x64');
const runtime=path.join(__dirname,'node_modules','electron','dist');
const version=fs.readFileSync(path.join(runtime,'version'),'utf8').trim().replace(/^v/,'');
if(version!==pkg.devDependencies.electron)throw Error('Electron version mismatch: '+version);
const out=path.join(__dirname,'dist');
const name='STAR-FIGHTER-win-x64-'+pkg.version;
const target=path.join(out,name),zip=target+'.zip';
if(fs.existsSync(target)||fs.existsSync(zip)||fs.existsSync(zip+'.sha256'))throw Error('Output already exists. Move it away before rebuilding.');
fs.mkdirSync(out,{recursive:true});
const temp=fs.mkdtempSync(path.join(out,'.stage-'));
const staged=path.join(temp,name);
try{
 fs.cpSync(runtime,staged,{recursive:true,errorOnExist:true});
 fs.renameSync(path.join(staged,'electron.exe'),path.join(staged,'STAR-FIGHTER.exe'));
 const resources=path.join(staged,'resources');
 fs.rmSync(path.join(resources,'default_app.asar'),{force:true});
 const app=path.join(resources,'app'),game=path.join(app,'game');
 fs.mkdirSync(game,{recursive:true});
 for(const file of Object.keys(ASSETS))fs.copyFileSync(path.join(__dirname,'..',file),path.join(game,file));
 for(const file of ['main.cjs','policy.cjs'])fs.copyFileSync(path.join(__dirname,file),path.join(app,file));
 fs.writeFileSync(path.join(app,'package.json'),JSON.stringify({name:pkg.name,productName:pkg.productName,version:pkg.version,main:pkg.main},null,2));
 fs.copyFileSync(path.join(__dirname,'PLAYER_README.txt'),path.join(staged,'README.txt'));
 if(!fs.existsSync(path.join(staged,'LICENSE'))||!fs.existsSync(path.join(staged,'LICENSES.chromium.html')))throw Error('Electron/Chromium notices missing');
 const stagedZip=path.join(temp,name+'.zip');
 cp.execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command','Compress-Archive -LiteralPath $env:SF_STAGE -DestinationPath $env:SF_ZIP -CompressionLevel Optimal'],{stdio:'inherit',env:{...process.env,SF_STAGE:staged,SF_ZIP:stagedZip}});
 const hash=crypto.createHash('sha256').update(fs.readFileSync(stagedZip)).digest('hex');
 fs.renameSync(staged,target);fs.renameSync(stagedZip,zip);
 fs.writeFileSync(zip+'.sha256',hash+'  '+path.basename(zip)+'\n');
 console.log(zip+'\nSHA-256 '+hash);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
