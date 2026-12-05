'use strict';
const {ASSETS,ENTRY,CSP,assetFor,isEntry,isShareIntent}=require('./policy.cjs');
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
 return checks;
}
module.exports={run};
if(require.main===module)console.log('Desktop policy: '+run()+' checks passed');
