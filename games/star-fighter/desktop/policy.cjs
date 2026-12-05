'use strict';
const ENTRY='starfighter://game/index.html';
const ASSETS=Object.freeze({
 'index.html':'text/html; charset=utf-8','style.css':'text/css; charset=utf-8',
 'music.js':'text/javascript; charset=utf-8','enemies_plus.js':'text/javascript; charset=utf-8',
 'trophies.js':'text/javascript; charset=utf-8','i18n.js':'text/javascript; charset=utf-8',
 'share-result.js':'text/javascript; charset=utf-8','game.js':'text/javascript; charset=utf-8',
 'fullscreen.js':'text/javascript; charset=utf-8','manifest.webmanifest':'application/manifest+json',
 'icon.svg':'image/svg+xml'
});
const CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; manifest-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
function assetFor(raw){
 if(typeof raw!=='string'||/[\x00-\x20\x7f\\]/.test(raw))return null;
 const match=/^starfighter:\/\/game\/([^?#]*)(?:\?[^#]*)?(?:#.*)?$/.exec(raw);
 const name=match&&(match[1]||'index.html');
 return name&&Object.hasOwn(ASSETS,name)?name:null;
}
function isEntry(raw){return assetFor(raw)==='index.html'}
function isShareIntent(raw){
 return typeof raw==='string'&&raw.length<=12000&&/^https:\/\/(?:twitter\.com|x\.com)\/intent\/tweet\?text=[^&#\s\\]*$/.test(raw)&&!/[\x00-\x1f\x7f]/.test(raw);
}
module.exports={ENTRY,ASSETS,CSP,assetFor,isEntry,isShareIntent};
