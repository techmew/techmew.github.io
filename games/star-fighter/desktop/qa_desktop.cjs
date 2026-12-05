'use strict';
const {ASSETS,ENTRY,CSP,assetFor,isEntry,isShareIntent}=require('./policy.cjs');
const {checksumFor,validatePE,argsFor,runtimeName}=require('./build-win.cjs');
function run(){
 let checks=0;
 function ok(value,message){checks++;if(!value)throw Error(message)}
 for(const name of Object.keys(ASSETS)){ok(assetFor('starfighter://game/'+name)===name,'asset '+name);ok(assetFor('starfighter://game/'+name+'?v=1')===name,'cache query '+name)}
 for(const url of ['https://game/index.html','starfighter://evil/index.html','starfighter://game:123/index.html','starfighter://user@game/index.html','starfighter://game/secret.txt','starfighter://game/node_modules/electron/index.js','starfighter://game/%2e%2e%2fmain.cjs','starfighter://game/main.cjs','file:///C:/Windows/win.ini','starfighter://game/__proto__','starfighter://game/../index.html','starfighter://game/index.html\n'])ok(assetFor(url)===null,'reject '+url);
 ok(isEntry(ENTRY),'entry allowed');ok(!isEntry('starfighter://game/game.js'),'script not navigable');
 ok(isShareIntent('https://twitter.com/intent/tweet?text=hello'),'X share');
 ok(isShareIntent('https://x.com/intent/tweet?text='+encodeURIComponent('宇宙 #STAR FIGHTER')),'X alternate host');
 for(const url of ['http://twitter.com/intent/tweet?text=a','https://twitter.com.evil.example/intent/tweet?text=a','https://twitter.com/other?text=a','https://twitter.com/intent/tweet','https://user@twitter.com/intent/tweet?text=a','file:///test','javascript:alert(1)','https://x.com/intent/tweet?text=a&redirect=evil','https://x.com/intent/tweet?text=a\n'])ok(!isShareIntent(url),'external reject '+url);
 ok(CSP.includes("connect-src 'none'")&&CSP.includes("object-src 'none'"),'deny network and plugins');
 const sha='a'.repeat(64),other='b'.repeat(64),line=sha+'  '+runtimeName;
 ok(checksumFor(other+'  other.zip\r\n'+line+'\r\n')===sha,'exact official checksum');
 ok(checksumFor(sha.toUpperCase()+' *'+runtimeName)===sha,'binary checksum format');
 for(const bad of ['',line+'\n'+line,sha+'  other.zip',sha+'  '+runtimeName+'.exe']){
  let rejected=false;try{checksumFor(bad)}catch(_){rejected=true}ok(rejected,'ambiguous or missing checksum rejected');
 }
 const pe=new Uint8Array(128),v=new DataView(pe.buffer);
 pe[0]=0x4d;pe[1]=0x5a;v.setUint32(0x3c,64,true);v.setUint32(64,0x4550,true);v.setUint16(68,0x8664,true);v.setUint16(88,0x20b,true);
 ok(validatePE(pe),'Windows x64 PE32+ accepted');
 v.setUint16(68,0x14c,true);ok(!validatePE(pe),'x86 rejected');
 v.setUint16(68,0xaa64,true);ok(!validatePE(pe),'ARM64 rejected');
 v.setUint16(68,0x8664,true);v.setUint16(88,0x10b,true);ok(!validatePE(pe),'32 bit format rejected');
 v.setUint16(88,0x20b,true);v.setUint32(0x3c,0xffffffff,true);ok(!validatePE(pe),'out-of-range PE header rejected');
 ok(!validatePE(new Uint8Array(4)),'truncated runtime rejected');
 ok(argsFor([], 'win32').installed,'Windows installed runtime mode');
 ok(argsFor(['official.zip','SHASUMS256.txt'],'linux').archive==='official.zip','Linux cross-build archive mode');
 ok(argsFor(['official.zip','SHASUMS256.txt'],'darwin').checksums==='SHASUMS256.txt','macOS cross-build archive mode');
 for(const [args,os] of [[[],'linux'],[['one'],'win32'],[['one','two','three'],'linux']]){
  let rejected=false;try{argsFor(args,os)}catch(_){rejected=true}ok(rejected,'invalid builder arguments rejected');
 }
 return checks;
}
module.exports={run};
if(require.main===module)console.log('Desktop policy: '+run()+' checks passed');
