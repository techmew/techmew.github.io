'use strict';
// Build Windows x64 from the official, checksum-verified Electron ZIP on
// Windows, Linux or macOS. Never download or execute a runtime here.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const {ASSETS}=require('./policy.cjs');
const pkg=require('./package.json');
const runtimeName='electron-v'+pkg.devDependencies.electron+'-win32-x64.zip';
function checksumFor(text,name=runtimeName){
 const rows=text.split(/\r?\n/).map(l=>/^([a-f0-9]{64})[ \t]+\*?(.+)$/i.exec(l)).filter(m=>m&&m[2]===name);
 if(rows.length!==1)throw Error('Expected exactly one official checksum for '+name);
 return rows[0][1].toLowerCase();
}
function validatePE(bytes){
 if(!bytes||bytes.length<64||bytes[0]!==0x4d||bytes[1]!==0x5a)return false;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),offset=v.getUint32(0x3c,true);
 return offset>=64&&offset<=bytes.length-26&&v.getUint32(offset,true)===0x4550&&v.getUint16(offset+4,true)===0x8664&&v.getUint16(offset+24,true)===0x20b;
}
function argsFor(argv,platform){
 if(argv.length===0&&platform==='win32')return {installed:true};
 if(argv.length===2&&argv.every(v=>typeof v==='string'&&v.length>0))return {archive:argv[0],checksums:argv[1]};
 throw Error('Usage: node build-win.cjs <official Windows x64 Electron ZIP> <official SHASUMS256.txt> (Windows only: no arguments uses installed Electron)');
}
const hashFile=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function powershell(command,env){
 cp.execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',command],{stdio:'inherit',env:{...process.env,...env}});
}
function extract(archive,destination){
 if(process.platform==='win32')powershell('$ErrorActionPreference=\'Stop\'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory($env:SF_ZIP,$env:SF_STAGE)',{SF_ZIP:archive,SF_STAGE:destination});
 else cp.execFileSync('unzip',['-q',archive,'-d',destination],{stdio:'inherit'});
}
function compress(parent,name,zip){
 if(process.platform==='win32')powershell('$ErrorActionPreference=\'Stop\'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory($env:SF_STAGE,$env:SF_ZIP,[System.IO.Compression.CompressionLevel]::Optimal,$true)',{SF_STAGE:path.join(parent,name),SF_ZIP:zip});
 else cp.execFileSync('zip',['-q','-r',zip,name],{cwd:parent,stdio:'inherit'});
}
function fileList(root,relative=''){
 return fs.readdirSync(path.join(root,relative),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(e=>{
  const rel=relative?relative+'/'+e.name:e.name;
  if(e.isSymbolicLink())throw Error('Unexpected symbolic link: '+rel);
  if(e.isDirectory())return fileList(root,rel);
  if(!e.isFile())throw Error('Unexpected file type: '+rel);
  return [rel];
 });
}
function run(argv=process.argv.slice(2)){
 const options=argsFor(argv,process.platform);
 const out=path.join(__dirname,'dist'),name='STAR-FIGHTER-win-x64-'+pkg.version;
 const target=path.join(out,name),zip=target+'.zip';
 if([target,zip,zip+'.sha256'].some(p=>fs.existsSync(p)))throw Error('Output already exists. Move it away before rebuilding.');
 fs.mkdirSync(out,{recursive:true});
 const temp=fs.mkdtempSync(path.join(out,'.stage-')),staged=path.join(temp,name),verified=path.join(temp,'verify');
 const stagedZip=path.join(temp,name+'.zip');
 let sourceHash=null;
 try{
  if(options.installed){
   if(process.arch!=='x64')throw Error('Installed runtime build requires Windows x64');
   fs.cpSync(path.join(__dirname,'node_modules','electron','dist'),staged,{recursive:true,errorOnExist:true});
  }else{
   const archive=path.resolve(options.archive),checksums=path.resolve(options.checksums);
   if(path.basename(archive)!==runtimeName)throw Error('Expected '+runtimeName);
   sourceHash=hashFile(archive);
   if(sourceHash!==checksumFor(fs.readFileSync(checksums,'utf8')))throw Error('Official runtime SHA-256 mismatch');
   fs.mkdirSync(staged);
   extract(archive,staged);
  }
  const version=fs.readFileSync(path.join(staged,'version'),'utf8').trim().replace(/^v/,'');
  if(version!==pkg.devDependencies.electron)throw Error('Electron version mismatch: '+version);
  if(!validatePE(fs.readFileSync(path.join(staged,'electron.exe'))))throw Error('Runtime is not Windows x64 PE32+');
  for(const file of ['LICENSE','LICENSES.chromium.html','resources/default_app.asar'])if(!fs.statSync(path.join(staged,file)).isFile())throw Error('Missing runtime asset '+file);
  fs.renameSync(path.join(staged,'electron.exe'),path.join(staged,'STAR-FIGHTER.exe'));
  const resources=path.join(staged,'resources');
  fs.rmSync(path.join(resources,'default_app.asar'),{force:true});
  const app=path.join(resources,'app'),game=path.join(app,'game');
  fs.mkdirSync(game,{recursive:true});
  for(const file of Object.keys(ASSETS))fs.copyFileSync(path.join(__dirname,'..',file),path.join(game,file));
  for(const file of ['main.cjs','policy.cjs'])fs.copyFileSync(path.join(__dirname,file),path.join(app,file));
  fs.writeFileSync(path.join(app,'package.json'),JSON.stringify({name:pkg.name,productName:pkg.productName,version:pkg.version,main:pkg.main},null,2));
  fs.copyFileSync(path.join(__dirname,'PLAYER_README.txt'),path.join(staged,'README.txt'));
  const hashes=Object.fromEntries(fileList(staged).map(file=>[file,hashFile(path.join(staged,file))]));
  const manifest={format:1,gameVersion:pkg.version,electronVersion:version,platform:'win32-x64',officialArchiveSHA256:sourceHash,files:hashes};
  fs.writeFileSync(path.join(staged,'BUILD-MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n');
  compress(temp,name,stagedZip);
  fs.mkdirSync(verified);
  extract(stagedZip,verified);
  const extracted=path.join(verified,name);
  const actual=fileList(extracted);
  if(actual.length!==Object.keys(hashes).length+1||!actual.includes('BUILD-MANIFEST.json'))throw Error('ZIP file list mismatch');
  for(const [file,hash] of Object.entries(hashes))if(hashFile(path.join(extracted,file))!==hash)throw Error('ZIP extracted file mismatch: '+file);
  if(hashFile(path.join(extracted,'BUILD-MANIFEST.json'))!==hashFile(path.join(staged,'BUILD-MANIFEST.json')))throw Error('ZIP manifest mismatch');
  const hash=hashFile(stagedZip);
  fs.renameSync(staged,target);fs.renameSync(stagedZip,zip);
  fs.writeFileSync(zip+'.sha256',hash+'  '+path.basename(zip)+'\n',{flag:'wx'});
  console.log(zip+'\nSHA-256 '+hash+'\nVerified files: '+Object.keys(hashes).length);
 }finally{fs.rmSync(temp,{recursive:true,force:true})}
}
module.exports={checksumFor,validatePE,argsFor,runtimeName,run};
if(require.main===module)run();
