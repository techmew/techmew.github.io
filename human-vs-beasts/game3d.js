/* BEAST BREAKER 3D — fully modeled, live WebGL racing. Three.js r148 (MIT). */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const loader=$('loader'),loadStatus=$('loadStatus');
const fail=msg=>{loadStatus.textContent=msg;loader.querySelector('.spinner').style.display='none'};
if(!window.THREE){fail('3Dエンジンを読み込めませんでした。通信とブラウザのWebGL対応を確認してください。');return}
const T=THREE, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t;
const mobile=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||innerWidth<800;
const racer=(id,name,sub,kph,acc,kind,coat,tier,profile='steady',group='現生動物')=>({id,name,sub,kph,acc,kind,coat,tier,profile,group});
const animals=[
 racer('dog','イヌ','走りの基本を学ぶ',35,4.5,'dog',0xc28a58,1),
 racer('cat','ネコ','軽い体で素早く加速',48,5.8,'cat',0xc7a47b,1),
 racer('fox','アカギツネ','鋭い加速と小さな体',50,6,'fox',0xc76e37,2),
 racer('dodo','ドードー','太い脚で駆ける絶滅鳥',41,5.2,'dodo',0x817f77,2,'heavy','絶滅動物'),
 racer('rabbit','ノウサギ','跳躍を繰り返す',65,7,'rabbit',0xb99d76,2,'hopper'),
 racer('greyhound','グレイハウンド','流線型の競走犬',70,7.3,'greyhound',0xa69588,3,'sprinter'),
 racer('zebra','シマウマ','長い脚と力強い加速',60,5.8,'zebra',0xe8e6df,3),
 racer('wildboar','巨大イノシシ','低い姿勢から突進する',73,6.5,'boar',0x75563c,4,'heavy','現生動物'),
 racer('ostrich','ダチョウ','二本脚の高速走行',70,6.2,'ostrich',0x272931,4,'sprinter'),
 racer('kangaroo','アカカンガルー','大きな跳躍で進む',70,6.2,'kangaroo',0xb77651,4,'hopper'),
 racer('moa','ジャイアントモア','巨大な絶滅鳥',78,6.5,'moa',0x706a58,5,'hopper','絶滅動物'),
 racer('horse','クォーターホース','強い加速と長いストライド',71,7,'horse',0x9e6240,5,'sprinter'),
 racer('wolf','オオカミ','群れを離れた長距離走者',79,7.2,'wolf',0x797977,6),
 racer('giantsloth','巨大ナマケモノ','長い前脚で力強く駆ける',83,5.1,'giantsloth',0x80705c,6,'heavy','絶滅動物'),
 racer('lion','ライオン','大型肉食獣の猛ダッシュ',80,7.7,'lion',0xd49c54,7,'sprinter'),
 racer('deer','アカシカ','跳ねるような軽い走り',86,7.6,'deer',0xaa8055,7,'hopper'),
 racer('smilodon','スミロドン','鋭い牙を持つ絶滅肉食獣',87,8.4,'smilodon',0xb69c75,8,'sprinter','絶滅動物'),
 racer('gazelle','スプリングボック','加速と跳躍を両立',88,8.4,'gazelle',0xbf956d,8,'hopper'),
 racer('pronghorn','プロングホーン','長い距離を高速で走る',88,8.7,'pronghorn',0xbc9b75,8,'sprinter'),
 racer('tiger','トラ','大きな体と高い瞬発力',91,8.4,'tiger',0xc68d52,9,'sprinter'),
 racer('unicorn','ユニコーン','角を持つ伝説の馬',96,8.5,'unicorn',0xe1dbd3,9,'sprinter','架空生物'),
 racer('cheetah','チーター','最高速度に優れた現生動物',103.5,11,'cheetah',0xe3ae65,10,'sprinter'),
 racer('gorilla','ゴリラ','大きな腕で地面を蹴る',99,5.8,'gorilla',0x393a36,11,'heavy'),
 racer('elephant','アフリカゾウ','巨体から生まれる力強い加速',101,5.4,'elephant',0x777e7b,11,'heavy'),
 racer('hippo','カバ','重い体で突進する',105,6,'hippo',0x71655f,12,'heavy'),
 racer('rhino','サイ','一直線の突進力',109,6.3,'rhino',0x777975,12,'heavy'),
 racer('mammoth','マンモス','長い牙と巨体を持つ絶滅動物',112,5.6,'mammoth',0x7d5d45,13,'heavy','絶滅動物'),
 racer('woollyrhino','ケナガサイ','毛皮に覆われた巨大なサイ',115,6.2,'woollyrhino',0x726153,13,'heavy','絶滅動物'),
 racer('direwolf','ダイアウルフ','大きな体の絶滅したイヌ科',120,8.5,'direwolf',0x66635d,14,'sprinter','絶滅動物'),
 racer('terrorbird','フォルスラコス','巨大なくちばしの恐鳥',121,8.2,'terrorbird',0x8e8070,14,'hopper','絶滅動物'),
 racer('cavebear','ホラアナグマ','重量級の絶滅したクマ',123,6.7,'cavebear',0x5b493f,15,'heavy','絶滅動物'),
 racer('triceratops','トリケラトプス','三本の角を持つ恐竜',127,6.6,'triceratops',0x6b7b60,15,'heavy','恐竜'),
 racer('stegosaurus','ステゴサウルス','背中に大きな骨板を持つ恐竜',129,6.4,'stegosaurus',0x627b66,16,'heavy','恐竜'),
 racer('ankylosaurus','アンキロサウルス','全身を鎧で覆われた恐竜',131,6.4,'ankylosaurus',0x667767,16,'heavy','恐竜'),
 racer('parasaurolophus','パラサウロロフス','長い頭の突起を持つ恐竜',136,8.1,'parasaurolophus',0x728d79,17,'steady','恐竜'),
 racer('gallimimus','ガリミムス','細い脚で高速疾走する恐竜',140,10.4,'gallimimus',0xa69c79,18,'sprinter','恐竜'),
 racer('velociraptor','ヴェロキラプトル','小型の素早い肉食恐竜',144,11,'velociraptor',0x8a8b73,18,'sprinter','恐竜'),
 racer('deinonychus','デイノニクス','長い尾でバランスを取る恐竜',148,11.2,'deinonychus',0x647e72,19,'sprinter','恐竜'),
 racer('carnotaurus','カルノタウルス','頭に角を持つ大型肉食恐竜',152,9.8,'carnotaurus',0x986e5b,19,'sprinter','恐竜'),
 racer('trex','ティラノサウルス','巨体で加速する肉食恐竜',158,9.4,'trex',0x77826d,20,'heavy','恐竜'),
 racer('spinosaurus','スピノサウルス','背中の帆が特徴の大型恐竜',162,9.6,'spinosaurus',0x597780,20,'heavy','恐竜'),
 racer('pegasus','ペガサス','助走から翼を広げて滑空する天馬',167,11.5,'pegasus',0xe0d9cd,21,'sprinter','架空生物'),
 racer('cerberus','ケルベロス','三つの頭を持つ魔獣',173,11.4,'cerberus',0x39323d,21,'sprinter','架空生物'),
 racer('griffin','グリフォン','ワシの翼と獣の体を持つ',179,11.6,'griffin',0xa88754,22,'sprinter','架空生物'),
 racer('minotaur','ミノタウロス','牛の頭を持つ二足歩行の怪物',186,10.5,'minotaur',0x5e524d,22,'heavy','架空生物'),
 racer('dragon','ドラゴン','巨大な翼と角を持つ生物',192,12.0,'dragon',0x7c4b50,23,'late','架空生物'),
 racer('golem','ゴーレム','岩の体で地面を踏み鳴らす',198,9.2,'golem',0x777e80,24,'heavy','架空生物'),
 racer('giantrobot','巨大ロボット','機械の脚で加速する',208,12.4,'giantrobot',0x7b9aaa,24,'late','架空生物'),
 racer('alien','宇宙生物','地球とは違う走り方をする',216,15.2,'alien',0x70a79b,25,'late','架空生物'),
 racer('kaiju','巨大怪獣','全ての相手を超える最後の一戦',224,11.8,'kaiju',0x656377,26,'late','架空生物'),
 // Preserve the first 50 rivals and their save IDs; special kaiju are bonus challenges.
 racer('spinetitan','スパインタイタン','27mの巨体と岩の背甲を持つ二足怪獣',81,5.5,'spinetitan',0x425b5f,23,'heavy','怪獣'),
 racer('velka','ヴェルカ','13mの軽量な疾走型二足怪獣',94,9.2,'velka',0x7a6555,24,'sprinter','怪獣'),
 racer('dorogan','ドロガン','20mの重甲四足怪獣',68,4.6,'dorogan',0x666c58,24,'heavy','怪獣'),
 racer('giraffe','キリン','長い首を大きく振りながら疾走する',56,5.6,'giraffe',0xd7a35f,6,'steady','現生動物')
];
// Fictional kaiju heights and per-foot strides (metres); not zoological measurements.
const KAIJU_SPECS={spinetitan:{heightM:27,strideM:9,form:'biped'},velka:{heightM:13,strideM:5.2,form:'biped'},dorogan:{heightM:20,strideM:7,form:'quad'}};
// Full standing-model heights in metres. Living species are representative adults;
// extinct sizes are approximate reconstructions; fantasy heights are game design.
// Measurement is the entire modeled silhouette (including horns/crest), not shoulder height.
const SPECIES_HEIGHT_M={
 dog:0.78,
 cat:1.04,
 fox:0.55,
 dodo:1,
 rabbit:0.5,
 greyhound:0.98,
 zebra:2.25,
 boar:1.35,
 ostrich:2.6,
 kangaroo:1.8,
 moa:3,
 horse:2.28,
 wolf:1.05,
 giantsloth:4,
 lion:1.38,
 deer:2.22,
 smilodon:1.42,
 gazelle:1.26,
 pronghorn:1.5,
 tiger:1.34,
 unicorn:2.37,
 cheetah:1.06,
 gorilla:1.76,
 elephant:3.7,
 hippo:1.75,
 rhino:2.12,
 mammoth:3.95,
 woollyrhino:2.32,
 direwolf:1.15,
 terrorbird:2.65,
 cavebear:2.1,
 triceratops:3.02,
 stegosaurus:4.05,
 ankylosaurus:1.95,
 parasaurolophus:4.4,
 gallimimus:2.45,
 velociraptor:0.65,
 deinonychus:1.4,
 carnotaurus:3.38,
 trex:4.65,
 spinosaurus:4.75,
 pegasus:2.38,
 cerberus:1.95,
 griffin:2.52,
 minotaur:3.2,
 dragon:6.4,
 golem:4.3,
 giantrobot:7.8,
 alien:2.35,
 kaiju:10,
 spinetitan:27,
 velka:13,
 dorogan:20,
 giraffe:5.2
};
const palettes={skin:['#ffe0c7','#eec09b','#c88d62','#975f45','#633c2d','#f3c99c','#c49574','#ab7858','#dfac7d','#6b4936'],hair:['#202029','#432c23','#9f6337','#d8bd75','#8a484b','#bebdc2','#1e5581','#a649a7','#74371d','#d4d3cb'],shirt:['#a9b5ae','#ffffff','#1a2c47','#ef645a','#3a9ede','#9c69e2','#e5aa49','#1f7d72','#dc88a9','#b6bdc4','#343038','#f3ca77'],pants:['#14283e','#f1f3ee','#193b4f','#3f454d','#953d4e','#41553f','#8e735a','#253364','#74748b'],shoes:['#f7f8f0','#e9b14e','#252a2f','#63d7e6','#ef6a66','#a77beb','#9bb59f','#cfd3d7'],irisTone:['#443020','#67513a','#2a4d62','#477164','#8f897d','#282b30','#8b6b4e','#627e94','#a5ab97','#425d56'],sole:['#e6e4dd','#282f32','#808a8e','#d4c1a4','#c38e72','#546973','#a3a69d','#a36956']};

const avatarGroups=[
 {id:'face',label:'輪郭・肌',items:[
 ['顔の幅','face','range',1,10],['顔の長さ','faceLength','range',0,100],['顔の奥行き','faceDepth','range',0,100],
 ['頭の大きさ','headSize','range',0,100],['あごの幅','chinWidth','range',0,100],['あごの長さ','chinLength','range',0,100],
 ['頬骨の幅','cheekbone','range',0,100],['頬の丸み','cheekFull','range',0,100],['額の高さ','forehead','range',0,100],
 ['耳の大きさ','earSize','range',0,100],['耳の角度','earAngle','range',0,100],['肌の色','skin','palette','skin'],
 ['そばかす','freckles','range',0,100]]},
 {id:'brows',label:'眉',items:[
 ['眉の形','brow','range',1,10],['眉の太さ','browThick','range',0,100],['眉の長さ','browLength','range',0,100],
 ['眉の間隔','browGap','range',0,100],['眉の高さ','browHeight','range',0,100],['眉尻の角度','browAngle','range',0,100],['眉のカーブ','browCurve','range',0,100]]},
 {id:'eyes',label:'目',items:[
 ['目の大きさ','eyes','range',1,10],['目の横幅','eyeWidth','range',0,100],['目の縦幅','eyeHeight','range',0,100],
 ['目の間隔','eyeGap','range',0,100],['目尻の角度','eyeTilt','range',0,100],['瞳の大きさ','irisSize','range',0,100],
 ['瞳の色','irisTone','palette','irisTone'],['まぶた','eyelid','range',0,100],['まつげ','lash','range',0,100]]},
 {id:'nose',label:'鼻',items:[
 ['鼻の大きさ','nose','range',1,10],['鼻筋の高さ','noseBridge','range',0,100],['鼻の横幅','noseWidth','range',0,100],
 ['鼻の長さ','noseLength','range',0,100],['鼻先の形','noseTip','range',0,100],['小鼻の幅','nostril','range',0,100]]},
 {id:'mouth',label:'口',items:[
 ['口の大きさ','mouth','range',1,10],['口の横幅','mouthWidth','range',0,100],['上唇の厚み','upperLip','range',0,100],
 ['下唇の厚み','lowerLip','range',0,100],['口角の上がり','smile','range',0,100],['口の高さ','mouthHeight','range',0,100]]},
 {id:'hair',label:'髪',items:[
 ['髪型','hairStyle','range',0,9],['髪の長さ','hairLength','range',0,100],['髪のボリューム','hairVolume','range',0,100],
 ['前髪の長さ','bangs','range',0,100],['分け目','part','range',0,100],['髪の色','hair','palette','hair']]},
 {id:'body',label:'体格',items:[
 ['筋肉量','build','range',1,10],['全体の体型','body','range',1,10],['身長','height','range',1,10],
 ['肩幅','shoulderWidth','range',0,100],['胴の幅','waistWidth','range',0,100],['胸の厚み','chestDepth','range',0,100],
 ['お腹周り','belly','range',0,100],['腰幅','hipWidth','range',0,100],['腕の太さ','armBulk','range',0,100],
 ['腕の長さ','armLength','range',0,100],['脚の長さ','legLength','range',0,100],
 ['太ももの太さ','legBulk','range',0,100],['ふくらはぎ','calfBulk','range',0,100],['姿勢','posture','range',0,100]]},
 {id:'clothes',label:'服装',items:[
 ['トップスの色','shirt','palette','shirt'],['服の形','shirtStyle','range',0,9],
 ['袖の長さ','sleeveLength','range',0,100],['襟の開き','neckline','range',0,100],['服の柄','topPattern','range',0,9],
 ['ボトムスの色','pants','palette','pants'],['ズボンの丈','pantsLength','range',0,100],
 ['靴の色','shoes','palette','shoes'],['靴底の色','sole','palette','sole'],
 ['靴の大きさ','shoeSize','range',0,100],['アクセサリー','accessory','range',0,9],
 ['リストバンド','wristband','range',0,100]]}
];
const categories=avatarGroups.flatMap(group=>group.items.map(item=>[...item,group.id]));
const defaultAvatar={
 face:5,brow:3,eyes:4,nose:3,mouth:3,hairStyle:3,skin:2,hair:0,
 build:4,body:5,height:5,shirt:0,shirtStyle:0,pants:0,shoes:1,accessory:0,
 faceLength:50,faceDepth:50,headSize:50,chinWidth:50,chinLength:50,cheekbone:50,cheekFull:50,forehead:50,earSize:50,earAngle:50,freckles:0,
 browThick:50,browLength:50,browGap:50,browHeight:50,browAngle:50,browCurve:50,
 eyeWidth:50,eyeHeight:50,eyeGap:50,eyeTilt:50,irisSize:50,irisTone:0,eyelid:50,lash:15,
 noseBridge:50,noseWidth:50,noseLength:50,noseTip:50,nostril:50,
 mouthWidth:50,upperLip:50,lowerLip:50,smile:50,mouthHeight:50,
 hairLength:40,hairVolume:50,bangs:50,part:50,
 shoulderWidth:50,waistWidth:50,chestDepth:50,belly:50,hipWidth:50,armBulk:50,armLength:50,legLength:50,legBulk:50,calfBulk:50,posture:50,
 sleeveLength:45,neckline:50,topPattern:0,pantsLength:65,sole:0,shoeSize:50,wristband:0
};
// Each milestone unlocks a persistent, independently selectable full-body motion.
const MOTION_BOOK={
 speed:['もも上げ暴走','大開脚ラン','片足ケンケン','カエル跳び','うさぎ連続ジャンプ','自転車こぎ走り','脚プロペラ','足裏高速シャッフル','横向きゴロゴロ','人間タイヤ'],
 power:['胸を張ってドスドス','地面踏み抜き','腕ぐるぐるダッシュ','左右パンチ走り','相撲すり足','ロケット前傾','両腕大車輪','ゴリラ突進','上半身置き去り','全身バネ走り'],
 stamina:['鼻息ラン','ほっぺ風船','胸アコーディオン','大あくび走り','両手頭の後ろ','居眠り走り','寝そべりバタ足','正座スライド','仰向け自転車','横寝ゴロゴロ'],
 technique:['腕風車','猛烈腰振り競歩','カニ走り','後ろ向き爆走','四足歩行','ゴリラ走り','逆立ち走り','ブリッジ走り','上半身ねじねじ','全身車輪']
};
function validMotionChoice(value,stats){
 if(value==='auto'||value==='normal')return value;
 if(typeof value!=='string')return 'auto';
 const m=/^(speed|power|stamina|technique):(5|10|15|20|25|30|35|40|45|50)$/.exec(value);
 return m&&Number(stats?.[m[1]])>=Number(m[2])?value:'auto';
}
const MOTION_CHANNELS=['speed','power','stamina','technique'];
const MOTION_PARTS={speed:'脚・足運び',power:'腕・上半身',stamina:'呼吸・表情',technique:'体勢・全身フォーム'};
function normalizeMotionLoadout(value,stats,legacy='auto'){
 const old=validMotionChoice(legacy,stats),out={};
 for(const k of MOTION_CHANNELS){
  const v=value&&typeof value==='object'&&!Array.isArray(value)?value[k]:undefined;
  if(v==='normal'||v==='auto'||(typeof v==='string'&&v.startsWith(k+':')&&validMotionChoice(v,stats)===v))out[k]=v;
  else if(v!==undefined)out[k]='auto';
  else out[k]=old==='auto'?'auto':old.startsWith(k+':')?old:'normal';
 }
 return out;
}
function runningBuild(loadout,stats){
 const chosen=normalizeMotionLoadout(loadout,stats), levels=MOTION_CHANNELS.map(k=>Math.max(1,Math.min(50,Number(stats[k])||1)));
 const tiers=MOTION_CHANNELS.map((k,i)=>chosen[k]==='normal'?0:chosen[k]==='auto'?Math.floor(levels[i]/5):Number(chosen[k].split(':')[1])/5);
 // Each unlocked motion trades one attribute for another; tier is not a power ranking.
 const profiles=[[0,0,0,0],[.07,-.03,.01,.02],[-.03,.09,-.02,.02],[.02,-.04,.10,.01],[.04,.01,-.04,.08],[-.05,.12,-.03,.04],[.09,-.06,.03,-.02],[.01,.04,.07,-.03],[-.02,.02,-.01,.11],[.06,.06,-.08,.01],[.03,-.02,.04,.05]];
 const out=[1,1,1,1],sum=levels.reduce((a,b)=>a+b,0);
 for(let i=0;i<4;i++){
  const t=tiers[i],p=profiles[t], mastery=t?Math.min(1,(levels[i]-t*5)/20):0;
  for(let j=0;j<4;j++)out[(j+i)%4]+=p[j]*(1+mastery*.35);
  const share=levels[i]/sum;
  out[i]+=.12*(share-.25);
  const next=(i+1)%4, u=tiers[next];
  if(t&&u){
   const match=(t+2*u+i)%5;
   const balance=1-Math.abs(levels[i]-levels[next])/49;
   const synergy=match===0?.065:match===1?.035:match===4?-.045:-.01;
   out[i]+=synergy*(.65+.35*balance);
   out[next]+=synergy*.65;
  }
 }
 return {speed:clamp(out[0],.82,1.24),accel:clamp(out[1],.80,1.28),endurance:clamp(out[2],.80,1.28),control:clamp(out[3],.85,1.20)};
}
function runningBuildLabel(){
 const b=runningBuild(save.motionLoadout,save.stats);
 return [['速度',b.speed],['加速',b.accel],['持久',b.endurance],['操作',b.control]].map(([k,v])=>k+' '+(v>=1?'+':'')+Math.round((v-1)*100)+'%').join(' ／ ');
}
function motionLoadoutActive(loadout){return MOTION_CHANNELS.some(k=>loadout[k]!=='normal');}
const defaultSave={motionLoadout:{speed:'auto',power:'auto',stamina:'auto',technique:'auto'},motionChoice:'auto',money:170,stats:{speed:2,power:1,stamina:1,technique:1},best:null,won:[],chosen:0,avatar:defaultAvatar,races:0,runnerName:'ランナー',bestByBeast:{},encountered:[]};
// Recover malformed/partial saves without losing valid career progress.
const plainObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const finiteSaveNumber=(v,fallback,min=0,max=1e9)=>typeof v==='number'&&Number.isFinite(v)?clamp(v,min,max):fallback;
function restoreCareer(v){
 if(!plainObject(v))return JSON.parse(JSON.stringify(defaultSave));
 const stats=plainObject(v.stats)?v.stats:{},avatar=plainObject(v.avatar)?v.avatar:{};
 const restored={...defaultSave,...v};
 restored.stats=Object.fromEntries(Object.entries(defaultSave.stats).map(([k,n])=>[k,Math.floor(finiteSaveNumber(stats[k],n,1,50))]));
 restored.avatar=Object.fromEntries(Object.entries(defaultAvatar).map(([k,n])=>[k,finiteSaveNumber(avatar[k],n,0,100)]));
 restored.money=finiteSaveNumber(v.money,defaultSave.money,0,1e9);
 restored.races=finiteSaveNumber(v.races,0,0,1e7);
 restored.chosen=Math.floor(finiteSaveNumber(v.chosen,0,0,animals.length-1));
 restored.best=typeof v.best==='number'&&Number.isFinite(v.best)&&v.best>0?v.best:null;
 restored.won=Array.isArray(v.won)?[...new Set(v.won.filter(id=>typeof id==='string'&&animals.some(a=>a.id===id)))]:[];
 restored.bestByBeast=plainObject(v.bestByBeast)?Object.fromEntries(Object.entries(v.bestByBeast).filter(([id,time])=>animals.some(a=>a.id===id)&&typeof time==='number'&&Number.isFinite(time)&&time>0)):{};
 restored.encountered=Array.isArray(v.encountered)?[...new Set(v.encountered.filter(id=>animals.some(a=>a.id===id)))]:[];
 restored.motionChoice=validMotionChoice(v.motionChoice,restored.stats);
 restored.motionLoadout=normalizeMotionLoadout(v.motionLoadout,restored.stats,restored.motionChoice);
 restored.runnerName=typeof v.runnerName==='string'?v.runnerName.slice(0,40):defaultSave.runnerName;
 return restored;
}
let save=(()=>{try{return restoreCareer(JSON.parse(localStorage.getItem('animal100m_v4')))}catch(e){return restoreCareer(null)}})();
let debugMode=false;
// Debug runs operate on a temporary in-memory save and never rewrite the real career.
const store=()=>{if(debugMode)return;try{localStorage.setItem('animal100m_v4',JSON.stringify(save))}catch(e){}};

const originalBeastIds=['dog','cat','fox','rabbit','zebra','greyhound','ostrich','kangaroo','horse','lion','gazelle','pronghorn','cheetah'];
// Normalize progression on every load, including older saves missing unlockedStage.
function normalizeCareerProgress(career){
 const regular=animals.slice(0,50);
 const isBonus=i=>animals[i]?.id==='giraffe'||animals[i]?.group==='怪獣';
 const indexFor=id=>animals.findIndex(a=>a.id===id);
 if(career.rosterVersion!==2){
  const originalStage=Math.max(0,Math.min(originalBeastIds.length-1,Math.floor(Number(career.chosen)||0)));
  const oldChoice=originalBeastIds[originalStage],chosenNew=indexFor(oldChoice);
  const reachedOld=originalBeastIds.reduce((furthest,id,i)=>career.won.includes(id)?Math.max(furthest,i+1):furthest,0);
  const reachedNew=indexFor(originalBeastIds[Math.min(reachedOld,originalBeastIds.length-1)]);
  career.chosen=Math.max(0,career.won.includes('cheetah')&&oldChoice==='cheetah'?Math.min(49,chosenNew+1):chosenNew);
  career.unlockedStage=Math.max(0,career.chosen,reachedNew);
  career.rosterVersion=2;
 }
 career.chosen=Math.max(0,Math.min(animals.length-1,Math.floor(Number(career.chosen)||0)));
 const wonStage=regular.reduce((stage,animal,i)=>!isBonus(i)&&career.won.includes(animal.id)?Math.max(stage,Math.min(49,i+1)):stage,0);
 career.unlockedStage=Math.max(wonStage,Math.max(0,Math.min(49,Math.floor(Number(career.unlockedStage)||0))));
 // Bonus selection never unlocks the regular campaign.
 if(!isBonus(career.chosen)&&career.chosen>career.unlockedStage)career.chosen=career.unlockedStage;
 return career;
}
normalizeCareerProgress(save);store();

const training=[{id:'speed',name:'脚力・最高速度',desc:'最高速度とトップスピード維持を強化',gain:'+4.2km/h'}, {id:'power',name:'爆発力・加速',desc:'スタートからの加速、踏み込み効率を強化',gain:'加速 +8%'},{id:'stamina',name:'心肺・持久力',desc:'連打で消費する体力を軽減',gain:'持久力 +8%'},{id:'technique',name:'走法・フォーム',desc:'連打効率とコンボ蓄積を強化',gain:'効率 +7%'}];
const mat=(color,roughness=.86,metalness=.01)=>new T.MeshStandardMaterial({color,roughness,metalness});
const m={track:mat(0x944b42),trackDark:mat(0x894039),line:mat(0xf8ead7),grass:mat(0x38594c),grass2:mat(0x29473d),dark:mat(0x122336),wall:mat(0x243748),seat:mat(0x304554),seat2:mat(0x253843),steel:mat(0xbccad5,.4,.7),gold:mat(0xffd36a,.35,.4),white:mat(0xf4f5eb),black:mat(0x191e25),eye:mat(0xf9faf7),lens:mat(0x263449),nose:mat(0x332c29),paint:mat(0x8baec1),shoe:mat(0x252c3b),red:mat(0xd94d4e)};
const scene=new T.Scene();scene.background=new T.Color(0x516577);scene.fog=new T.FogExp2(0x677789,.0048);

const skyGradient=new T.ShaderMaterial({
 depthWrite:false,side:T.BackSide,
 vertexShader:'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec3 p; void main(){float y=clamp(normalize(p).y*0.5+0.5,0.0,1.0); vec3 low=vec3(0.34,0.42,0.48); vec3 high=vec3(0.17,0.25,0.33); vec3 col=mix(low,high,smoothstep(0.26,0.89,y));gl_FragColor=vec4(col,1.0);}'
});
const skyDome=new T.Mesh(new T.SphereGeometry(270,32,20),skyGradient);skyDome.position.set(0,0,45);skyDome.frustumCulled=false;scene.add(skyDome);
const camera=new T.PerspectiveCamera(52,1,.1,420);
let renderer;
try {renderer=new T.WebGLRenderer({canvas:$('world'),antialias:!mobile,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.35:1.85));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.78;}catch(err){fail('WebGL 3Dの起動に失敗しました。WebGL対応ブラウザで開いてください。');return}
const hemi=new T.HemisphereLight(0xb8c9cf,0x42362e,1.02);scene.add(hemi);
const sun=new T.DirectionalLight(0xe9d6bd,1.45);sun.position.set(-26,60,24);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);sun.shadow.camera.left=-34;sun.shadow.camera.right=34;sun.shadow.camera.top=32;sun.shadow.camera.bottom=-32;sun.shadow.camera.near=5;sun.shadow.camera.far=150;sun.shadow.bias=-.00018;sun.shadow.normalBias=.035;sun.target.position.set(0,0,14);scene.add(sun,sun.target);
const fill=new T.DirectionalLight(0xa4c2d1,.38);fill.position.set(20,15,65);scene.add(fill);
// Subtle cool rim light separates the silhouettes without a second shadow pass.
const rim=new T.DirectionalLight(0xd3e4ef,.22);rim.position.set(12,13,-18);scene.add(rim,rim.target);
const ground=new T.Mesh(new T.PlaneGeometry(480,540),m.grass);ground.rotation.x=-Math.PI/2;ground.position.set(0,-.075,55);ground.receiveShadow=true;scene.add(ground);
const box=(parent,w,h,d,mt,x=0,y=0,z=0,cast=false)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),mt);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o};
const sphereCache=new Map(),sharedModelGeometries=new Set();
function sphereGeometry(detail){
 const n=Math.max(7,Math.min(40,Math.round(detail)));
 let geometry=sphereCache.get(n);
 if(!geometry){
  geometry=new T.SphereGeometry(1,n,Math.max(7,Math.floor(n*.7)));
  sphereCache.set(n,geometry);sharedModelGeometries.add(geometry);
 }
 return geometry;
}
const ball=(parent,mt,x,y,z,sx,sy,sz,detail=22)=>{
 const o=new T.Mesh(sphereGeometry(detail),mt);
 o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;
 parent.add(o);return o;
};
const conical=(parent,mt,x,y,z,r1,r2,h,segments=10)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,segments),mt);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o};
const tube=(parent,from,to,r,mt,r2)=>{const a=new T.Vector3(...from),b=new T.Vector3(...to);const d=new T.Vector3().subVectors(b,a);const o=new T.Mesh(new T.CylinderGeometry(r2??r,r,d.length(),9),mt);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.castShadow=true;parent.add(o);return o};
function textTexture(text,background='#152a3b',foreground='#ffffff',wide=512,high=128){const cv=document.createElement('canvas');cv.width=wide;cv.height=high;const c=cv.getContext('2d');c.fillStyle=background;c.fillRect(0,0,wide,high);c.strokeStyle='#d9e3df40';c.lineWidth=8;c.strokeRect(4,4,wide-8,high-8);c.fillStyle=foreground;c.font='900 '+Math.floor(high*.42)+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,wide/2,high/2,wide-22);const tx=new T.CanvasTexture(cv);tx.anisotropy=renderer.capabilities.getMaxAnisotropy?Math.min(4,renderer.capabilities.getMaxAnisotropy()):1;return tx}
function placard(parent,text,x,y,z,w=5,h=1.1,rot=0,bg='#152a3b',fg='#ffffff'){const t=textTexture(text,bg,fg,512,128);const me=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));me.position.set(x,y,z);me.rotation.y=rot;parent.add(me);return me}
function makeMaterialGrain(material,repeatX,repeatY,contrast=12){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
 const g=canvas.getContext('2d'),data=g.createImageData(256,256);
 let seed=547921;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<data.data.length;i+=4){const v=Math.round(234+(next()-.5)*contrast*2);data.data[i]=v;data.data[i+1]=v;data.data[i+2]=v;data.data[i+3]=255}
 g.putImageData(data,0,0);
 const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=4;t.encoding=T.sRGBEncoding;
 material.map=t;material.roughness=.98;material.needsUpdate=true;return t;
}
makeMaterialGrain(m.track,4,24,20);makeMaterialGrain(m.trackDark,4,23,17);
makeMaterialGrain(m.grass,35,48,28);
const furMaterialTexture=makeMaterialGrain(mat(0xffffff),3,3,10);
function buildStadium(){
 box(scene,23,.12,128,m.track,0,.03,44);
 box(scene,20,.1,118,m.trackDark,0,.035,48);
 for(let i=0;i<=6;i++){const x=-9.6+i*3.2;box(scene,.085,.055,122,m.line,x,.1,44);}
 for(let z=0;z<=100;z+=5){for(let x of [-8,-4.8,-1.6,1.6,4.8,8]){if(z>0&&z<100&&z%10===0)box(scene,.11,.028,.7,m.white,x,.115,z)} }
 box(scene,19.2,.075,.5,m.white,0,.125,0);box(scene,19.2,.075,.7,m.white,0,.13,100);
 // Start-line lane numbers painted into the surface
  for(let lane=0;lane<6;lane++){
   const numberTexture=textTexture(String(lane+1),'#8b463c','#f5e8da',128,128);
   const number=new T.Mesh(new T.PlaneGeometry(1.55,1.55),new T.MeshBasicMaterial({map:numberTexture,transparent:false,depthWrite:true,side:T.DoubleSide}));
   number.rotation.x=-Math.PI/2;number.position.set(-8+lane*3.2,.153,-3.2);scene.add(number);
  }
  // large chequered finish mark
 for(let k=0;k<12;k++){box(scene,1.6,.081,.5,k%2===0?m.black:m.white,-8.8+k*1.6,.16,100)}
 for(let z=0;z<=100;z+=10){for(let side of [-1,1]){box(scene,.8,.12,1.5,m.white,side*11.6,.1,z);const p=conical(scene,m.steel,side*11.6,.45,z,.05,.08,.8);p.castShadow=false;placard(scene,String(z)+'m',side*11.6,.98,z,1.7,.47,side===1?Math.PI/2:-Math.PI/2,'#21343b','#e1e6e3')}}
 // finish arch and mid-track details
 for(let side of [-1,1]){box(scene,.53,6.6,.55,m.steel,side*10.1,3.35,100,true);box(scene,1.2,.35,1.3,m.dark,side*10.1,5.96,100)}
 box(scene,21,1.15,.7,m.dark,0,6.45,100,true);placard(scene,'GOAL  /  100m',0,6.47,99.59,14,1,0,'#23363f','#e9efe7');
 for(let side of [-1,1]){
  // tiered modern grandstand
  box(scene,24,1.5,163,m.dark,side*28,.15,44);
  for(let row=0;row<7;row++){
   const x=side*(15+row*2.85),y=.7+row*.61;
   box(scene,2.9,.33,156,row%2?m.seat:m.seat2,x,y,44);
   box(scene,.2,.7,156,m.steel,side*(16.3+row*2.85),y+.35,44);
  }
  for(let z=-25;z<=111;z+=24){const p=side*13.2;box(scene,.45,7,.5,m.steel,p,3.5,z,true);box(scene,3,.15,.25,m.steel,p,7,z);for(let xx=-1;xx<=1;xx++)ball(scene,mat(0xffefbb,.3),p+xx*.85,6.93,z,.2,.2,.16,8)}
  for(let z=-15;z<=110;z+=30){const ps=side*12.7;placard(scene,'100m RACE',ps,2.7,z,5.5,1,side===1?Math.PI/2:-Math.PI/2,'#13263c','#dbe5df')}
 }
 // multi-colour 3D crowd (instancing for performance)
 const count=mobile?340:930;const geo=new T.SphereGeometry(.21,7,5);const inst=new T.InstancedMesh(geo,mat(0xe3d5c8,.9),count);const dummy=new T.Object3D();const col=new T.Color();const colors=[0xe9b9a0,0xeadeda,0x98b9ce,0xdbda62,0xe28a6b,0x9fb66f,0x5e779c,0xdeb786,0xc1a9cb];
 for(let i=0;i<count;i++){const side=i%2?1:-1,row=(Math.floor(i/2)%7),z=-27+((i*19.13)%148),x=side*(15+row*2.85);dummy.position.set(x,.92+row*.61,z);dummy.scale.set(1,1,1);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);col.setHex(colors[(i*37)%colors.length]);inst.setColorAt(i,col)}inst.instanceMatrix.needsUpdate=true;scene.add(inst);
  const bodyGeo=new T.CylinderGeometry(.18,.27,.44,7),people=new T.InstancedMesh(bodyGeo,mat(0xb9b6ae,.96),count);
  for(let i=0;i<count;i++){const side=i%2?1:-1,row=(Math.floor(i/2)%7),z=-27+((i*19.13)%148),x=side*(15+row*2.85);dummy.position.set(x,.59+row*.61,z);dummy.scale.set(1,1,1);dummy.updateMatrix();people.setMatrixAt(i,dummy.matrix);col.setHex(colors[(i*31+3)%colors.length]);people.setColorAt(i,col)}
  people.instanceMatrix.needsUpdate=true;scene.add(people);
 for(let z=-36;z<=126;z+=26){for(let x of [-53,53]){conical(scene,m.steel,x,8,z,.16,.23,16);box(scene,4.5,.34,1.6,m.steel,x,16,z);for(let k=-1;k<=1;k++)ball(scene,m.white,x+k*1.3,15.8,z+.65,.5,.15,.1,9)}}
 // background skyline, scenery, and flagpoles
 const building=[0x54728a,0x3e657d,0x7894a5,0x567c90];for(let i=0;i<34;i++){const z=-100+i*11,x=(i%2?1:-1)*(67+(i*7%25)),h=6+(i*23%23);box(scene,6+(i%5)*2,h,6,mat(building[i%4]),x,h/2-.05,z)}
 const trunk=mat(0x6a5b42),leaf=mat(0x275c4b);for(let i=0;i<46;i++){const x=(i%2?1:-1)*(54+i%6*3),z=-80+(i*11.37)%230;conical(scene,trunk,x,2.5,z,.15,.27,5);ball(scene,leaf,x,5.4,z,2.2,3,2.2,9)}
 // shadows are available even when no texture files are fetched
}
buildStadium();
// Soft contact shadows use one tiny procedural texture, with no external assets.
function contactShadowPixels(size){
 const data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const d=Math.hypot((x+.5-size/2)/(size/2),(y+.5-size/2)/(size/2)),i=(y*size+x)*4;
  data[i]=data[i+1]=data[i+2]=255;
  data[i+3]=Math.round(255*Math.pow(Math.max(0,1-d*d),2.4));
 }
 return data;
}
const contactShadowTexture=new T.DataTexture(contactShadowPixels(48),48,48,T.RGBAFormat);
contactShadowTexture.minFilter=T.LinearFilter;contactShadowTexture.magFilter=T.LinearFilter;contactShadowTexture.needsUpdate=true;
function lineShadow(parent,scale=1){
 const shadow=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:contactShadowTexture,color:0x09141b,transparent:true,opacity:.36,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(scale*1.28,.65*scale,1);shadow.position.y=.115;shadow.userData.contactShadow=true;parent.add(shadow);return shadow
}
const humanX=-1.6,animalX=1.6;
// Cosmetic training rewards: no race physics or save-format change.
function humanComedyPose(stats,t,time,L,R,burst){
 const lv=k=>clamp(Number(stats[k])||1,1,50),s=lv('speed'),p=lv('power'),h=lv('stamina'),f=lv('technique');
 const v=(s-1)/49,b=(p-1)/49,c=(h-1)/49,phase=t*(1+v*1.7)*(burst?1.3:1),spin=t*(1+v*3)*(burst?1.3:1),w=Math.sin(phase),pulse=Math.max(L,R);
 const q={kind:'run',rx:0,ry:0,rz:0,tx:-.14-b*.22*pulse,ty:0,tz:(L-R)*.07,drop:0,hx:0,hy:0,hz:0,cheek:1,chest:1,yawn:0,legs:[],arms:[]};
 for(let i=0;i<2;i++){
  const d=i===0?-1:1,foot=i===0?L:R,opp=i===0?R:L,a=phase+i*Math.PI;
  let hip=foot*(.65+1.8*v),knee=foot*(.65+.7*v),spread=d*.18*v;
  if(s>=20){hip+=Math.sin(a)*(.35+v*.65);spread+=d*.65*foot;}
  if(s>=30){hip=spin*(s>=50?1.65:s>=40?1.3:1)+i*Math.PI+foot*.3;knee=.3+.9*Math.abs(Math.sin(a));}
  let arm=-opp*(.6+1.5*b),elbow=-.32-opp*.55,az=d*(.1+.2*b);
  if(p>=20)az+=d*Math.sin(a)*b*.7;
  if(p>=40){arm=spin*.8+i*Math.PI;elbow=-.25-.55*Math.abs(w);}
  q.legs.push([hip,knee,spread]);q.arms.push([arm,elbow,az]);
 }
 if(p>=10)q.drop=-b*.12*pulse;
 if(p>=30)q.tx-=b*.25*pulse;
 if(p>=50){q.tx+=.75*pulse;q.hx=-.5*pulse;q.hz=(L-R)*.28;}
 if(h>=10)q.chest=1+c*.16*(1+Math.sin(t*.8));
 if(h>=20)q.cheek=1+c*(.85+.65*Math.sin(t*.7));
 if(h>=30)q.chest=1+c*(.23+.32*Math.sin(t*.9));
 if(h>=40)q.yawn=Math.pow(Math.max(0,Math.sin(time*1.8)),8);
 if(h>=50){q.hx=.30+.15*Math.sin(t*.25);q.yawn=.25+.25*Math.pow(Math.max(0,Math.sin(time)),6);}
 const limbs=(list,fn)=>list.forEach((a,i)=>fn(a,i,i===0?-1:1,Math.sin(phase+i*Math.PI)));
 if(f>=5&&f<10){q.kind='windmill';limbs(q.arms,(a,i)=>a[0]=spin+i*Math.PI);}
 if(f>=10&&f<15){q.kind='racewalk';q.ty=w*.55;q.tz=w*.5;limbs(q.legs,(a,i,d,z)=>{a[0]+=z*.65;a[2]+=d*.32;});}
 if(f>=15&&f<20){q.kind='crab';q.ry=Math.PI*.5;q.drop-=.24;limbs(q.legs,(a,i,d,z)=>{a[0]=.45+.5*(i===0?L:R);a[1]=.75;a[2]=d*(.45+.48*z);});limbs(q.arms,(a,i,d)=>{a[0]=-.65;a[1]=-1.35;a[2]=d*1.05;});}
 if(f>=20&&f<25){q.kind='backward';q.ry=Math.PI;q.hy=.55*Math.sin(time*2);}
 if(f>=25&&f<30){q.kind='quadruped';q.rx=Math.PI*.48;limbs(q.legs,(a,i,d,z)=>{a[0]=-1+z*(.8+v);a[1]=.85;});limbs(q.arms,(a,i,d,z)=>{a[0]=1.05+z*(.85+b);a[1]=-.45;});}
 if(f>=30&&f<35){q.kind='gorilla';q.tx=.95;q.drop=-.35;limbs(q.legs,(a,i,d,z)=>{a[0]=-.3+z*(.9+v);a[1]=.65;});limbs(q.arms,(a,i,d,z)=>{a[0]=z*(1.1+b);a[1]=-.14;a[2]=d*.22;});}
 if(f>=35&&f<40){q.kind='handstand';q.rz=Math.PI;limbs(q.legs,(a,i,d,z)=>{a[0]=z*(.35+v*.35);a[1]=.35;a[2]=d*.28;});limbs(q.arms,(a,i,d,z)=>{a[0]=Math.PI+z*(.42+b*.3);a[1]=-.1;a[2]=d*.13;});}
 if(f>=40&&f<45){q.kind='bridge';q.rx=-1.25;q.tx=-1.1;limbs(q.legs,(a,i,d,z)=>{a[0]=1+z*.55;a[1]=1.3;});limbs(q.arms,(a,i,d,z)=>{a[0]=-2.15+z*.45;a[1]=-.4;});}
 if(f>=45&&f<50){q.kind='twist';q.ty=spin*.75;q.tz=w*.18;}
 if(f>=50){q.kind='wheel';q.rx=spin*.72;q.tx=.78;limbs(q.legs,(a,i,d,z)=>{a[0]=-1.65+.35*z;a[1]=1.8;});limbs(q.arms,(a,i,d)=>{a[0]=-1.25;a[1]=-1.8;a[2]=d*.18;});}
 if(h>=50&&p<40&&['run','windmill','racewalk','backward','twist'].includes(q.kind))limbs(q.arms,(a,i,d)=>{a[0]=-2.75;a[1]=-1.65;a[2]=d*.75;});
 if(s>=50&&p>=50&&h>=50&&f>=50){
  const n=Math.floor(Math.max(0,time)/2.2)%5;q.rx=q.ry=q.rz=q.tx=q.ty=q.tz=q.drop=0;
  if(n===0){q.kind='max-reclining';q.rx=-Math.PI*.5;limbs(q.legs,(a,i)=>{a[0]=spin+i*Math.PI;a[1]=.7;});limbs(q.arms,a=>{a[0]=-2.65;a[1]=-1.65;});}
  if(n===1){q.kind='max-kneeling';q.drop=-.64;limbs(q.legs,a=>{a[0]=-.05;a[1]=2.55;});limbs(q.arms,(a,i,d,z)=>{a[0]=-.72+.12*z;a[1]=-1.25;});q.tz=w*.14;}
  if(n===2){q.kind='max-wheel';q.rx=spin*.82;q.tx=.88;limbs(q.legs,a=>{a[0]=-1.75;a[1]=2.15;});limbs(q.arms,a=>{a[0]=-1.45;a[1]=-1.85;});}
  if(n===3){q.kind='max-wave';q.ry=Math.PI*.5;limbs(q.legs,(a,i)=>{a[0]=spin+i*Math.PI;a[1]=.55;});q.arms[0]=[-2.8,-.65+w*.55,-.65];q.arms[1]=[-.35,-1.1,.12];q.hy=.4;}
  if(n===4){q.kind='max-footclap';q.rz=Math.PI;limbs(q.legs,(a,i,d)=>{a[0]=.15;a[1]=.25;a[2]=d*(.1+.85*Math.abs(w));});limbs(q.arms,(a,i,d,z)=>{a[0]=Math.PI+z*.62;a[1]=-.16;});}
 }
 return q;
}
// A selected motion is cosmetic: hop height is on the model only, never race physics.
function selectedMotionPose(choice,stats,t,time,L,R,burst){
 const picked=validMotionChoice(choice,stats);
 if(picked==='auto')return humanComedyPose(stats,t,time,L,R,burst);
 const base={speed:1,power:1,stamina:1,technique:1};
 if(picked==='normal')return humanComedyPose(base,t,time,L,R,burst);
 const [group,raw]=picked.split(':'),n=Number(raw)/5;
 if(group==='technique')return humanComedyPose({...base,technique:n*5},t,time,L,R,burst);
 const q=humanComedyPose(base,t,time,L,R,burst),a=t*(1.15+n*.18)*(burst?1.28:1),w=Math.sin(a),hop=Math.max(0,Math.sin(a)),pulse=Math.max(L,R);
 q.kind=picked;q.lift=0;
 const legs=fn=>q.legs.forEach((g,i)=>fn(g,i,i===0?-1:1,Math.sin(a+i*Math.PI)));
 const arms=fn=>q.arms.forEach((g,i)=>fn(g,i,i===0?-1:1,Math.sin(a+i*Math.PI)));
 const tuck=()=>{legs(g=>{g[0]=-1.65;g[1]=2.1;});arms(g=>{g[0]=-1.45;g[1]=-1.8;});};
 if(group==='speed'){
  switch(n){
   case 1:legs((g,i,d,z)=>{g[0]=1.65*Math.max(0,z)+.25*(i===0?L:R);g[1]=1.5*Math.max(0,z);});arms((g,i,d,z)=>g[0]=-1.1*z);break;
   case 2:legs((g,i,d,z)=>{g[0]=1.65*z;g[1]=.22;g[2]=d*(.32+.48*Math.abs(z));});q.tx=-.3;break;
   case 3:legs((g,i)=>{g[0]=i===0?.12:-1.45;g[1]=i===0?.24+.45*hop:1.8;});q.lift=.30*hop;q.tz=.23*w;arms((g,i,d)=>g[2]=d*.85);break;
   case 4:legs((g,i,d)=>{g[0]=.85+hop*1.05;g[1]=1.8-hop;g[2]=d*.68;});arms((g,i,d)=>{g[0]=-1.35*hop;g[2]=d*.50;});q.drop=-.45*(1-hop);q.lift=.48*hop;break;
   case 5:legs((g,i,d)=>{g[0]=.5+hop;g[1]=1.2;g[2]=d*.1;});arms(g=>{g[0]=-1.1;g[1]=-1.5;});q.lift=.60*hop;q.tx=-.38;break;
   case 6:legs((g,i,d,z)=>{g[0]=a+i*Math.PI;g[1]=.85+.65*z;});arms(g=>{g[0]=-1.25;g[1]=-.4;});q.drop=-.24;q.tx=.25;break;
   case 7:legs((g,i)=>{g[0]=a*2+i*Math.PI;g[1]=.1;g[2]=0;});arms((g,i,d)=>g[2]=d*.65);break;
   case 8:legs((g,i,d,z)=>{g[0]=.25+.38*z;g[1]=.22;g[2]=d*(.42+.22*z);});q.ty=w*.52;q.tz=w*.3;break;
   case 9:q.rz=Math.PI/2;q.rx=a*1.25;legs(g=>{g[0]=.04;g[1]=.04;});arms(g=>{g[0]=-2.9;g[1]=-.1;});break;
   case 10:q.rx=a*1.7;q.tx=.85;tuck();break;
  }
 }
 if(group==='power'){
  switch(n){
   case 1:q.tx=.38;q.chest=1.35;legs((g,i,d,z)=>{g[0]=.65+z*.7;g[1]=.45;});arms((g,i,d)=>g[2]=d*.65);break;
   case 2:q.drop=-.55*hop;legs((g,i,d,z)=>{g[0]=.2+1.2*Math.max(0,z);g[1]=1.25*Math.max(0,z);});q.tx=.28*hop;break;
   case 3:arms((g,i)=>{g[0]=a+i*Math.PI;g[1]=-.12;});q.tz=w*.24;break;
   case 4:arms((g,i,d,z)=>{g[0]=-1.6-.9*z;g[1]=-.65+.55*z;g[2]=d*.15;});q.ty=.65*w;break;
   case 5:q.drop=-.65;legs((g,i,d,z)=>{g[0]=.65+.35*z;g[1]=1.2;g[2]=d*.85;});arms((g,i,d)=>{g[0]=-.55;g[1]=-1.3;g[2]=d*.7;});break;
   case 6:q.tx=1.15;arms(g=>{g[0]=1.3;g[1]=-.12;});legs((g,i,d,z)=>{g[0]=1.25*z;g[1]=.75;});break;
   case 7:arms((g,i,d)=>{g[0]=a*2+i*Math.PI;g[1]=-.05;g[2]=d*.65;});q.tz=.4*w;break;
   case 8:q.tx=1.05;q.drop=-.45;arms((g,i,d,z)=>{g[0]=1.25*z;g[1]=-.1;g[2]=d*.35;});legs((g,i,d,z)=>{g[0]=.6*z;g[1]=.7;});break;
   case 9:q.tx=-.95*pulse-.25;q.hx=-.7*pulse;arms((g,i,d,z)=>{g[0]=1.6*z;g[1]=-.4;});legs((g,i)=>g[0]=a+i*Math.PI);break;
   case 10:q.lift=.70*hop;q.drop=-.65*(1-hop);q.tx=.55*w;legs(g=>{g[0]=1.2*(1-hop);g[1]=1.8*(1-hop);});arms((g,i,d)=>{g[0]=-2.7*hop;g[2]=d*.45;});break;
  }
 }
 if(group==='stamina'){
  switch(n){
   case 1:q.chest=1.12+.22*hop;q.hx=.35*w;break;
   case 2:q.cheek=1.45+.9*hop;q.hx=.12;break;
   case 3:q.chest=1.05+.65*hop;q.cheek=1.2+.35*hop;q.tx=.25*w;break;
   case 4:q.yawn=.35+.65*hop;q.hx=-.55*hop;arms((g,i,d)=>{g[0]=-1.7*hop;g[1]=-1.5;g[2]=d*.4;});break;
   case 5:arms((g,i,d)=>{g[0]=-2.75;g[1]=-1.65;g[2]=d*.75;});q.tx=-.25;break;
   case 6:q.hx=.55+.25*w;q.tz=.35*w;q.yawn=.4;arms((g,i,d)=>{g[0]=-2.8;g[1]=-1.65;g[2]=d*.75;});break;
   case 7:q.rx=-Math.PI/2;legs((g,i,d,z)=>{g[0]=.9*z;g[1]=.6;});arms(g=>{g[0]=-2.5;g[1]=-1.5;});break;
   case 8:q.drop=-.75;legs(g=>{g[0]=.15;g[1]=2.7;});arms((g,i,d,z)=>{g[0]=-.7+.25*z;g[1]=-1.3;});q.tz=.2*w;break;
   case 9:q.rx=-Math.PI/2;legs((g,i,d,z)=>{g[0]=a+i*Math.PI;g[1]=.75+.65*z;});arms(g=>{g[0]=-2.7;g[1]=-1.6;});break;
   case 10:q.rz=Math.PI/2;q.rx=a*.85;legs(g=>{g[0]=.55;g[1]=1.0;});arms(g=>{g[0]=-1.2;g[1]=-1.4;});q.hx=.3;break;
  }
 }
 return q;
}
// Mix independent layers relative to the same neutral pose. Each channel owns
// its primary body part; secondary gestures remain visible at reduced strength.
function combinedMotionPose(loadout,stats,t,time,L,R,burst){
 const chosen=normalizeMotionLoadout(loadout,stats),baseStats={speed:1,power:1,stamina:1,technique:1};
 if(MOTION_CHANNELS.every(k=>chosen[k]==='auto'))return humanComedyPose(stats,t,time,L,R,burst);
 const base=humanComedyPose(baseStats,t,time,L,R,burst),q=humanComedyPose(baseStats,t,time,L,R,burst);
 const layers=MOTION_CHANNELS.map(k=>{
  const lv=Math.min(50,Math.floor((Number(stats[k])||1)/5)*5);
  const id=chosen[k]==='auto'?(lv>=5?k+':'+lv:'normal'):chosen[k];
  return {k,id,p:selectedMotionPose(id,stats,t,time,L,R,burst)};
 }).filter(x=>x.id!=='normal');
 if(!layers.length)return q;
 if(layers.length===1)return layers[0].p;
 q.kind='combined';q.lift=0;
 const owner={legs:'speed',arms:'power',hx:'stamina',hy:'stamina',hz:'stamina',cheek:'stamina',chest:'stamina',yawn:'stamina',rx:'technique',ry:'technique',rz:'technique',tx:'technique',ty:'technique',tz:'technique',drop:'technique'};
 const wrapAngle=v=>Math.atan2(Math.sin(v),Math.cos(v));
 for(const key of ['rx','ry','rz','tx','ty','tz','drop','hx','hy','hz','cheek','chest','yawn']){
  for(const {k,p} of layers){
   const delta=p[key]-base[key];
   // Preserve whole-body rolling/handstands from any channel.
   const weight=owner[key]===k?1:['rx','ry','rz'].includes(key)?1:.55;
   q[key]+=delta*weight;
  }
 }
 for(const limb of ['legs','arms'])for(let i=0;i<2;i++)for(let j=0;j<3;j++){
  for(const {k,p} of layers){
   const d=p[limb][i][j]-base[limb][i][j];
   q[limb][i][j]+=owner[limb]===k?d:(j===0?wrapAngle(d):d)*.32;
  }
 }
 for(const {p} of layers)q.lift=Math.max(q.lift,p.lift||0);
 q.drop=clamp(q.drop,-1.25,.5);q.cheek=clamp(q.cheek,.8,3);q.chest=clamp(q.chest,.8,2);q.yawn=clamp(q.yawn,0,1);
 for(const g of q.legs){g[1]=clamp(g[1],-.25,2.9);g[2]=clamp(g[2],-1.45,1.45);}
 for(const g of q.arms){g[1]=clamp(g[1],-2.8,.45);g[2]=clamp(g[2],-1.65,1.65);}
 return q;
}
function makeRawHuman(a){
 const morph=k=>clamp((Number(a[k]??defaultAvatar[k]??50)-50)/50,-1,1);
 const root=new T.Group(),skeleton=new T.Group();root.add(skeleton);
 const skin=mat(palettes.skin[a.skin%palettes.skin.length]),hair=mat(palettes.hair[a.hair%palettes.hair.length]),shirt=mat(palettes.shirt[a.shirt%palettes.shirt.length],.72),pants=mat(palettes.pants[a.pants%palettes.pants.length]),shoes=mat(palettes.shoes[a.shoes%palettes.shoes.length],.6),white=mat(0xecf1ea), iris=mat(palettes.irisTone[a.irisTone??0]||palettes.irisTone[0],.32),dark=mat(0x312721),lipMat=mat(new T.Color(palettes.skin[a.skin%palettes.skin.length]).multiplyScalar(.70),.92),soleMat=mat(palettes.sole[a.sole??0]||palettes.sole[0],.9);
 const bulky=.83+(a.build/10)*.45,wide=.89+(a.body/10)*.29;const height=.88+(a.height/10)*.26;const legRatio=1+.15*morph('legLength'),baseTorsoY=1.05*legRatio,shoulderWidth=1+.28*morph('shoulderWidth'),hipWidth=1+.25*morph('hipWidth'),armLength=1+.16*morph('armLength'),armBulk=1+.29*morph('armBulk'),thighBulk=1+.30*morph('legBulk'),calfBulk=1+.25*morph('calfBulk');
 skeleton.scale.set(wide*.91,height*1.03,wide*.91);const torso=new T.Group();torso.position.set(0,baseTorsoY,0);skeleton.add(torso);
 ball(torso,pants,0,-.01,-.04,.30*bulky*hipWidth,.235,.225);
 const chest=ball(torso,shirt,0,.39,-.02,.345*bulky*shoulderWidth,.40,.235*(1+.25*morph('chestDepth')));chest.scale.x*=wide;
 const jerseyOutline=[new T.Vector2(.245,.03),new T.Vector2(.264,.15),new T.Vector2(.275,.33),new T.Vector2(.31*shoulderWidth,.52),new T.Vector2(.30*shoulderWidth,.72),new T.Vector2(.16,.82)];
 const jersey=new T.Mesh(new T.LatheGeometry(jerseyOutline,24),shirt);jersey.scale.x=bulky*wide;jersey.scale.z=1+.20*morph('chestDepth');jersey.receiveShadow=true;jersey.castShadow=true;torso.add(jersey);ball(torso,shirt,0,.15,0,.255*(1+.33*morph('waistWidth')),.25,.20*(1+.25*morph('belly')));
 ball(torso,skin,0,.89,.06,.118,.155,.112);ball(torso,shirt,0,.77,.06,.15+.035*morph('neckline'),.043,.15); // neck
 // Narrow contrasting shoulder and side seams make the jersey read as technical sportswear.
 const jerseyTrim=mat(new T.Color(palettes.shirt[a.shirt%palettes.shirt.length]).multiplyScalar(.70),.92);
 for(const side of [-1,1]){
  tube(torso,[side*.237,.72,.103],[side*.287,.45,.193],.009,jerseyTrim,.009);
  tube(torso,[side*.278,.39,.180],[side*.222,.06,.137],.008,jerseyTrim,.008);
 }
 // decorative shirt panels / collar
 if(a.shirtStyle%3===0){ball(torso,white,0,.62,.22,.14,.10,.04)}
 if(a.shirtStyle%3===1){box(torso,.06,.65,.022,white,0,.35,.245)}
 if(a.shirtStyle%3===2){box(torso,.48,.095,.04,white,0,.3,.244)}if(a.shirtStyle>=4){for(let s of [-1,1])box(torso,.035,.46,.024,white,s*.25,.34,.20,true)}
 if(a.topPattern>0){for(let i=0;i<Math.min(5,a.topPattern);i++)box(torso,.23,.025,.025,a.topPattern%2?white:dark,0,.15+i*.10,.255,true)}
 // shoulder joints and articulated arms
 const arms=[],legs=[],cheeks=[];
 for(const side of [-1,1]){
  const sh=new T.Group();sh.position.set(side*.42*bulky*shoulderWidth,.72,-.01);sh.scale.set(armBulk,armLength,armBulk);torso.add(sh);
  ball(sh,shirt,0,-.1,0,.158,.185,.165);
  conical(sh,a.shirtStyle>5||a.sleeveLength>65?shirt:skin,0,-.34,.01,.145,.105,.50,18);if(a.sleeveLength>20)ball(sh,shirt,0,-.18-a.sleeveLength*.0015,0,.155,.08+a.sleeveLength*.0015,.155);
  const elbow=new T.Group();elbow.position.y=-.58;sh.add(elbow);
  conical(elbow,skin,0,-.23,.035,.120,.078,.47,16);
  ball(elbow,skin,0,-.5,.06,.083,.113,.078);
  for(let finger=0;finger<3;finger++)ball(elbow,skin,(finger-1)*.040,-.594+(finger===1?-.014:0),.111,.020,.052,.028,14);
  ball(elbow,skin,side*.076,-.46,.116,.032,.059,.041,16);if(a.wristband>20)ball(elbow,shirt,0,-.39,.03,.14,.02+a.wristband*.00035,.12);arms.push({sh,elbow,side});
  const hip=new T.Group();hip.position.set(side*.2*wide*hipWidth,1.06*legRatio,0);hip.scale.y=legRatio;skeleton.add(hip);
  conical(hip,a.pantsLength>30?pants:skin,0,-.27,0,.169*bulky*thighBulk,.117*bulky*thighBulk,.57,20);
  const knee=new T.Group();knee.position.y=-.52;hip.add(knee);ball(knee,a.pantsLength>65?pants:skin,0,-.015,.012,.126*calfBulk,.112,.126,18);
  conical(knee,a.pantsLength>65?pants:skin,0,-.235,.015,.139*calfBulk,.075*calfBulk,.46,20);
  ball(knee,shoes,0,-.49,.115,.136*(1+.20*morph('shoeSize')),.104,.235*(1+.20*morph('shoeSize')));ball(knee,shoes,0,-.525,.31,.132*(1+.20*morph('shoeSize')),.071,.143*(1+.20*morph('shoeSize')));
  box(knee,.265,.043,.35,soleMat,0,-.566,.193);
   const lace=mat(0xd6d8cf,.87);
   for(let k=0;k<3;k++){
    const z=.16+k*.067;
    tube(knee,[-.061,-.417,z],[.061,-.417,z+.013],.007,lace,.007);
   }
   ball(knee,soleMat,0,-.58,.39,.123,.022,.042,14);
  legs.push({hip,knee,side});
 }
 const head=new T.Group();head.position.set(0,1.08+.025*morph('forehead'),.065);head.scale.setScalar(.88*(1+.20*morph('headSize')));torso.add(head);
 const hscale=.95+a.face*.013,faceW=.268*hscale,faceH=.352*(1+.17*morph('faceLength')),faceZ=.275*(1+.17*morph('faceDepth'));const headProfile=[[-.34,.042],[-.27,.17],[-.20,.235],[-.11,.282],[.02,faceW],[.15,faceW*.97],[.26,faceW*.88],[.32,faceW*.60],[.345,.018]].map(([y,r])=>new T.Vector2(r,y*faceH/.34));
 const headShape=new T.Mesh(new T.LatheGeometry(headProfile,32),skin);headShape.position.y=.13;headShape.scale.z=faceZ/faceW;headShape.castShadow=true;headShape.receiveShadow=true;head.add(headShape);ball(head,skin,0,.345+.03*morph('forehead'),-.015,faceW*.92,.095+.038*morph('forehead'),faceZ*.91,24);
 for(let s of [-1,1]){const ear=ball(head,skin,s*(faceW*1.04),.13,0,.06+.021*morph('earSize'),.094+.029*morph('earSize'),.058,20);ear.rotation.z=s*(.1+.35*morph('earAngle'));}
 // chin, cheekbones, eyes in +Z facing direction
 ball(head,skin,0,-.074-.030*morph('chinLength'),.103,.142+.034*morph('chinWidth'),.084+.019*morph('chinLength'),.138);for(let s of [-1,1])ball(head,skin,s*(faceW*.64),.042,faceZ*.43,.061+.016*morph('cheekbone'),.067+.015*morph('cheekFull'),.079,22);
 for(const side of [-1,1]){
  const eyeX=side*(.115+a.eyes*.002+.03*morph('eyeGap')),eyeY=.22+.020*morph('eyeHeight'),eyeZ=faceZ*.91;
  const ew=(.037+a.eyes*.0017)*(1+.25*morph('eyeWidth')),eh=(.018+a.eyes*.00085)*(1+.25*morph('eyeHeight'));const e=ball(head,white,eyeX,eyeY,eyeZ,ew,eh,.011,24);e.rotation.z=side*morph('eyeTilt')*.20;ball(head,skin,eyeX,eyeY+eh*.95+.007*morph('eyelid'),eyeZ+.008,ew*1.12,.012+.007*morph('eyelid'),.014,20);
  ball(head,iris,eyeX,eyeY,eyeZ+.012,.014+.004*morph('irisSize'),.016+.006*morph('irisSize'),.006,24);ball(head,dark,eyeX,eyeY,eyeZ+.018,.006,.009,.004,16);ball(head,white,eyeX-.005,eyeY+.006,eyeZ+.023,.003,.003,.002,12);
  const brow=ball(head,hair,eyeX+side*.016*morph('browGap'),.296+(a.brow-5)*.006+.026*morph('browHeight'),faceZ*.95,.08*(1+.30*morph('browLength')),.014+a.brow*.001+.008*morph('browThick'),.018,20);brow.rotation.z=side*((a.brow-5)*-.03+.30*morph('browAngle')+.15*morph('browCurve'));
  cheeks.push(ball(head,skin,side*.145,.086,faceZ*.47,.057,.052,.046));if(a.lash>20)for(let j=0;j<3;j++)ball(head,hair,eyeX+(j-1)*.025,eyeY+.035,eyeZ+.020,.005,.010+a.lash*.0002,.006,12);if(a.freckles>10)for(let j=0;j<Math.floor(a.freckles/12);j++)ball(head,dark,side*(.14+j*.011),.04+(j%3)*.018,faceZ*.83,.004,.004,.006,10);
 }
 ball(head,skin,0,.09,faceZ*.91+.006*morph('noseBridge'),(.030+a.nose*.002)*(1+.23*morph('noseWidth')),.067+.018*morph('noseLength'),.042+.011*morph('noseBridge'),24);ball(head,skin,0,.018,faceZ+.028+.012*morph('noseTip'),.044+.014*morph('noseTip'),.029,.035,22);for(let s of [-1,1])ball(head,lipMat,s*(.035+.008*morph('nostril')),.000,faceZ+.041,.009+.004*morph('nostril'),.005,.004,14);
 const mouthY=-.049+.026*morph('mouthHeight'),mouthW=(.051+a.mouth*.0027)*(1+.25*morph('mouthWidth'));ball(head,lipMat,0,mouthY+.009,faceZ*.94,mouthW,.011+.010*morph('upperLip'),.012,20);const lowerLip=ball(head,lipMat,0,mouthY-.010,faceZ*.95,mouthW*.96,.013+.010*morph('lowerLip'),.012,20);const yawnMouth=ball(head,dark,0,mouthY-.025,faceZ*.965,mouthW*.72,.045,.011,16);yawnMouth.visible=false;for(let s of [-1,1])ball(head,dark,s*mouthW,mouthY+.015*morph('smile'),faceZ*.93,.006,.005,.007,12);
 const style=a.hairStyle%10;const hairGroup=new T.Group();head.add(hairGroup);hairGroup.position.set(.055*morph('part'),-.023*morph('bangs'),0);hairGroup.scale.set(1+.22*morph('hairVolume'),1+.26*morph('hairLength'),1+.16*morph('hairVolume'));
 const hairCap=ball(hairGroup,hair,0,.365,-.034,.282,.11,.273);
 // Continuous temple/occipital volume avoids the isolated clump-like helmet look.
 for(const side of [-1,1]){
  const temple=ball(hairGroup,hair,side*.226,.29,-.055,.066,.14,.15,22);
  temple.rotation.z=side*.15;
 }
 const sideSweep=style=>style===0||style===3||style===7||style===8;
 if(sideSweep(a.hairStyle%10)){
  for(let i=0;i<5;i++){
   const strand=ball(hairGroup,hair,-.19+i*.085,.435-(i%2)*.02,.11,.077,.073,.13,18);
   strand.rotation.z=-.28;strand.rotation.y=.22;
  }
 }
 if(style===0)hairCap.scale.y=.62;
 else if(style===1){for(let i=0;i<8;i++){const ang=i*Math.PI*2/8;ball(hairGroup,hair,Math.cos(ang)*.22,.44,Math.sin(ang)*.20,.09,.10,.11,10)}}
 else if(style===2){for(let i=0;i<9;i++){ball(hairGroup,hair,Math.sin(i*2.3)*.22,.38+(i%3)*.055,Math.cos(i*2.3)*.2,.095,.105,.10,9)}}
 else if(style===3){for(let i=0;i<7;i++){const lock=ball(hairGroup,hair,(i-3)*.072,.433+Math.sin(i)*.025,.12,.056,.10,.105,20);lock.rotation.z=-.15+Math.sin(i)*.1}}
 else if(style===4){ball(hairGroup,hair,0,.48,-.27,.15,.21,.2);ball(hairGroup,hair,0,.26,-.33,.12,.26,.16)}
 else if(style===5){for(let i=0;i<11;i++){const ang=i*2.399;ball(hairGroup,hair,Math.cos(ang)*.22,.46+Math.sin(i)*.05,Math.sin(ang)*.21,.11,.14,.12,9)}}
 else if(style===6){for(let i=0;i<5;i++)ball(hairGroup,hair,0,.52+i*.085,-.05,.07*(1-i*.10),.12,.11,9)}
 else if(style===7){ball(hairGroup,hair,-.13,.41,.13,.18,.13,.14);ball(hairGroup,hair,.18,.49,.04,.19,.16,.19)}
 else if(style===8){for(let i=0;i<7;i++){const lock=ball(hairGroup,hair,(i-3)*.072,.46,.075,.062,.125,.092,18);lock.rotation.z=(i-3)*-.06}}
 else {ball(hairGroup,hair,0,.29,-.22,.30,.37,.12);ball(hairGroup,hair,-.17,.23,.19,.09,.26,.10);ball(hairGroup,hair,.17,.23,.19,.09,.26,.10)}
 if(a.hairLength>30){for(let side of [-1,1]){const lock=ball(hairGroup,hair,side*.245,.11-(a.hairLength-30)*.0035,-.035,.067,.12+a.hairLength*.0022,.094,18);lock.rotation.z=side*.05}}
 if(a.bangs>15){for(let j=0;j<6;j++){const x=(j-2.5)*.071+.035*morph('part');const fringe=ball(hairGroup,hair,x,.342-.053*morph('bangs'),.208,.045,.061+.060*morph('bangs'),.067,20);fringe.rotation.z=.18*morph('part')-.10}}
  if(a.accessory===1||a.accessory===6){const glassMat=mat(0x202c3a,.2,.5);for(const side of [-1,1])ball(head,glassMat,side*.115,.22,.30,.095,.055,.014)}
 if(a.accessory===2||a.accessory===7){const cap=ball(head,mat(0x142739),0,.47,0,.32,.105,.31);ball(head,mat(0x1a3453),0,.45,.25,.28,.026,.17)}
 if(a.accessory===3||a.accessory===8){box(torso,.075,.30,.03,m.gold,0,.22,.275)}
 if(a.accessory===4){ball(head,mat(0xd9b769,.3,.8),-.31,.12,0,.04,.07,.034);ball(head,mat(0xd9b769,.3,.8),.31,.12,0,.04,.07,.034)}
 if(a.accessory===5||a.accessory===9){ball(torso,m.gold,0,.46,.268,.08,.08,.023)}
 lineShadow(root,.5);
 const chestBase=chest.scale.clone(),cheekBases=cheeks.map(c=>c.scale.clone()),point=new T.Vector3();
 const supports=[[head,0,.46,0],[head,0,-.2,.12],[torso,0,.12,-.2],[torso,0,.72,.22]];
 for(const v of legs)supports.push([v.knee,0,-.58,.15],[v.knee,0,-.55,.4],[v.hip,0,-.27,0]);
 for(const v of arms)supports.push([v.elbow,0,-.63,.09],[v.sh,0,-.25,0]);
 let comedyActive=false;
 function resetComedy(){
  if(!comedyActive)return;comedyActive=false;skeleton.rotation.set(0,0,0);skeleton.position.y=0;torso.rotation.set(0,0,0);torso.position.y=baseTorsoY;head.rotation.set(0,0,0);
  for(const v of legs){v.hip.rotation.set(0,0,0);v.knee.rotation.set(0,0,0);}for(const v of arms){v.sh.rotation.set(0,0,0);v.elbow.rotation.set(0,0,0);}
  chest.scale.copy(chestBase);cheeks.forEach((v,i)=>v.scale.copy(cheekBases[i]));lowerLip.position.y=mouthY-.01;yawnMouth.visible=false;
 }
 function applyComedy(stats,t,time,taps,burst,choice='auto'){
  const pulse=side=>{const age=time-taps[side];return age>=0&&age<.28?Math.sin(Math.PI*age/.28):0};
  const c=typeof choice==='object'?combinedMotionPose(choice,stats,t,time,pulse('L'),pulse('R'),burst):selectedMotionPose(choice,stats,t,time,pulse('L'),pulse('R'),burst);comedyActive=true;
  skeleton.rotation.set(c.rx,c.ry,c.rz);torso.rotation.set(c.tx+morph('posture')*.06,c.ty,c.tz);torso.position.y=baseTorsoY+c.drop*.3;
  head.rotation.set(c.hx-c.tx*.22,c.hy,c.hz-c.tz*.4);
  chest.scale.copy(chestBase);chest.scale.y*=c.chest;chest.scale.z*=1+(c.chest-1)*.55;
  cheeks.forEach((v,i)=>{v.scale.copy(cheekBases[i]);v.scale.x*=c.cheek;v.scale.z*=c.cheek;});
  lowerLip.position.y=mouthY-.01-c.yawn*.045;yawnMouth.visible=c.yawn>.04;yawnMouth.scale.y=.045*Math.max(.05,c.yawn);
  legs.forEach((v,i)=>{const g=c.legs[i];v.hip.rotation.set(g[0],0,g[2]);v.knee.rotation.x=g[1];});
  arms.forEach((v,i)=>{const g=c.arms[i];v.sh.rotation.set(g[0],0,g[2]);v.elbow.rotation.x=g[1];});
  if(c.kind!=='run'||stats.speed>=20){let floor=Infinity;for(const [node,x,y,z] of supports){point.set(x,y,z);node.localToWorld(point);floor=Math.min(floor,point.y);}if(Number.isFinite(floor))skeleton.position.y=clamp((root.position.y-floor+(c.lift||0))/Math.max(.001,root.scale.y),-3.5,3.5);}
 }
 return {root,skeleton,torso,head,arms,legs,resetComedy,applyComedy,animate(t,speed,stamina=1,legTaps=null,raceTime=0,dt=.016){
 const moving=speed>.13,intensity=moving?clamp(speed/9,.15,1.25):0;
 torso.rotation.y=0;
 const pulse=side=>{if(!moving||!legTaps)return 0;const age=raceTime-legTaps[side];return age>=0&&age<.28?Math.sin(Math.PI*age/.28):0};
 const left=pulse('L'),right=pulse('R'),total=Math.max(left,right);
 const blend=1-Math.exp(-Math.max(.001,dt)*18);
 const smooth=(current,target)=>current+(target-current)*blend;
 torso.rotation.x=smooth(torso.rotation.x,moving?-(.10+.075*intensity)+morph('posture')*.06:morph('posture')*.06);
 torso.rotation.z=smooth(torso.rotation.z,(left-right)*.035);
 torso.position.y=smooth(torso.position.y,baseTorsoY+total*.045*intensity);
 head.rotation.x=smooth(head.rotation.x,-torso.rotation.x*.55);
 head.rotation.z=smooth(head.rotation.z,-torso.rotation.z*.4);
 legs.forEach((v,i)=>{
  const foot=i===0?left:right;
  v.hip.rotation.x=smooth(v.hip.rotation.x,foot*(.51+.31*intensity));
  v.knee.rotation.x=smooth(v.knee.rotation.x,foot*(.54+.32*intensity));
 });
 arms.forEach((v,i)=>{
  const opposite=i===0?right:left;
  v.sh.rotation.x=smooth(v.sh.rotation.x,opposite*(-.30-.38*intensity));
  v.sh.rotation.z=smooth(v.sh.rotation.z,v.side*.10);
  v.elbow.rotation.x=smooth(v.elbow.rotation.x,-.28-opposite*.35);
 });
 }};
}

// Normalize geometry to a shared world scale, then seat feet on the track.
// The holder is separate from the animated body: animation can reset body.position.y
// without losing the calibrated ground offset. Track shadows remain in the root.
function normalizeSubjectHeight(rig,model,heightM){
 if(!(heightM>0)&&heightM!==0)throw Error('Missing physical height');
 rig.root.updateMatrixWorld(true);
 const bbox=new T.Box3().setFromObject(model);
 const measured=bbox.max.y-bbox.min.y;
 if(!(measured>.04)||!Number.isFinite(measured))throw Error('Invalid 3D model bounds');
 const rootScale=rig.root.scale.y;
 const holder=new T.Group();
 rig.root.add(holder);
 // Prefer the lowest articulated foot over decorative tails, manes and body ornaments.
 // The standing sole is measured before the race animation; this prevents the
 // whole quadruped being lifted when an accessory hangs below its hooves.
 let soleY=Infinity;
 if(Array.isArray(rig.legs)&&rig.legs.length){
  for(const leg of rig.legs){
   const foot=leg.knee||leg.hip;
   if(!foot)continue;
   foot.updateWorldMatrix(true,true);
   const footBounds=new T.Box3().setFromObject(foot);
   if(Number.isFinite(footBounds.min.y))soleY=Math.min(soleY,footBounds.min.y);
  }
 }
 // Ground contact is determined by the articulated feet even when a long tail,
 // wing or decorative geometry extends far below the soles. Comparing the foot
 // to the overall bounds made some quadrupeds hover over the track.
 const groundY=Number.isFinite(soleY)?soleY:bbox.min.y;
 holder.position.y=-groundY/Math.max(.0001,rootScale);
 holder.add(model);
 rig.root.scale.multiplyScalar(heightM/measured);
 // Make the new world-space bounds immediately valid for camera and podium setup.
 rig.root.updateMatrixWorld(true);
 rig.root.userData.worldHeightM=heightM;
 return rig;
}

function makeHuman(a){
 const rig=makeRawHuman(a);
 // Avatar height (1..10) maps to an adult stature while retaining all 73 sliders.
 const value=clamp(Number(a.height)||5,1,10);
 return normalizeSubjectHeight(rig,rig.skeleton,1.70+(value-5)*.045);
}
const animalPatternCache=new Map();
function animalPatternTexture(kind){
 if(animalPatternCache.has(kind))return animalPatternCache.get(kind);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const c=canvas.getContext('2d');
 c.fillStyle='#fff';c.fillRect(0,0,512,512);c.fillStyle='#282522';
 if(kind==='zebra'){
  for(let i=-1;i<15;i++){
   c.beginPath();for(let x=0;x<=512;x+=4){const y=i*37+9*Math.sin(x*Math.PI/256+i*.8)+4*Math.sin(x*Math.PI/64+i);if(!x)c.moveTo(x,y);else c.lineTo(x,y);}
   for(let x=512;x>=0;x-=4){const y=i*37+9*Math.sin(x*Math.PI/256+i*.8)+4*Math.sin(x*Math.PI/64+i)+13+5*Math.cos(x*Math.PI/128+i);c.lineTo(x,y);}c.closePath();c.fill();
  }
 }else{
  let seed=261;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<200;i++){const x=rand()*512,y=rand()*512,w=3+rand()*6,h=4+rand()*7;for(const dx of [-512,0,512]){c.beginPath();c.ellipse(x+dx,y,w,h,rand()*Math.PI,0,Math.PI*2);c.fill();}}
 }
 const tex=new T.CanvasTexture(canvas);tex.wrapS=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;animalPatternCache.set(kind,tex);return tex;
}
function makeBeast(data){
 const k=data.kind;const root=new T.Group(),bodyGroup=new T.Group();root.add(bodyGroup);const coat=mat(data.coat,.98),highlight=mat(new T.Color(data.coat).multiplyScalar(1.10),.94),shade=mat(new T.Color(data.coat).multiplyScalar(.72),.96),nose=mat(0x2c2727),pale=mat(k==='zebra'?0xece8e2:0xf0dac3),white=mat(0xffffff),eyes=mat(0x18191c,.28);coat.map=furMaterialTexture;coat.needsUpdate=true;let legs=[],tail,arms=[],rabbitEars=[];
 const isHorse=['horse','zebra','gazelle','pronghorn'].includes(k),large=['horse','zebra','lion'].includes(k),catlike=['lion','cheetah','cat'].includes(k),biped=['ostrich','kangaroo'].includes(k);
 let sizes={bodyW:.4,bodyH:.35,bodyL:.78,hipY:.89,headY:1.17,leg:.42,scale:1};
 if(k==='greyhound'){sizes={bodyW:.31,bodyH:.30,bodyL:.89,hipY:1.02,headY:1.32,leg:.54,scale:1}}
 if(isHorse){sizes={bodyW:.42,bodyH:.48,bodyL:.99,hipY:1.53,headY:2.05,leg:.73,scale:1}}
 if(k==='lion'){sizes={bodyW:.52,bodyH:.45,bodyL:.92,hipY:1.06,headY:1.49,leg:.51,scale:1}}
 if(k==='cheetah'){sizes={bodyW:.32,bodyH:.29,bodyL:.96,hipY:1.02,headY:1.3,leg:.54,scale:1}}
 if(k==='rabbit'){sizes={bodyW:.27,bodyH:.30,bodyL:.57,hipY:.65,headY:.82,leg:.32,scale:1}}
 if(k==='cat'){sizes={bodyW:.25,bodyH:.27,bodyL:.72,hipY:.67,headY:.89,leg:.32,scale:1}}
 if(k==='ostrich'){sizes={bodyW:.40,bodyH:.52,bodyL:.71,hipY:1.38,headY:2.62,leg:.78,scale:1}}
 if(k==='kangaroo'){sizes={bodyW:.38,bodyH:.52,bodyL:.49,hipY:1.24,headY:2.14,leg:.64,scale:1}}
 if(k==='fox'){sizes.bodyW=.29;sizes.bodyH=.30;sizes.bodyL=.73;sizes.headY=1.12}
 const S=sizes;
 // The early roster uses the same continuous anatomical mesh technology as the dinosaurs.
 const athletic=['greyhound','cheetah','gazelle','pronghorn'].includes(k);
 const torsoSections=[[-1,0,.025,.035],[-.82,-.015,.70,.69],[-.45,.035,.91,.92],[-.10,.025,athletic?.73:.94,athletic?.68:.94],[.28,.05,1,1],[.68,.07,.83,.85],[.94,.10,.34,.40],[1,.10,.035,.045]];
 const torso=anatomyLoft(bodyGroup,coat,torsoSections.map(([z,y,w,h])=>[z*S.bodyL,S.hipY+y*S.bodyH,w*S.bodyW,h*S.bodyH]),32);
 if(!biped)for(const side of [-1,1]){
  // Scapula and pelvis blend into the body, rather than looking like balls on sticks.
  ball(bodyGroup,coat,side*S.bodyW*.49,S.hipY-.08,S.bodyL*.59,S.bodyW*.52,S.bodyH*.81,S.bodyL*.30,22);
  ball(bodyGroup,coat,side*S.bodyW*.48,S.hipY-.075,-S.bodyL*.60,S.bodyW*.53,S.bodyH*(k==='rabbit'?1.02:.77),S.bodyL*.31,22);
 }
 const bellyMat=mat(new T.Color(data.coat).lerp(new T.Color(0xe6d7bb),k==='fox'||k==='cat'?.57:.20),.98);
 if(['fox','cat','rabbit','gazelle','pronghorn','cheetah','dog'].includes(k))
  anatomyLoft(bodyGroup,bellyMat,[[-S.bodyL*.72,S.hipY-S.bodyH*.40,.01,.02],[-S.bodyL*.40,S.hipY-S.bodyH*.48,S.bodyW*.61,S.bodyH*.38],[0,S.hipY-S.bodyH*.49,S.bodyW*.64,S.bodyH*.38],[S.bodyL*.43,S.hipY-S.bodyH*.50,S.bodyW*.63,S.bodyH*.42],[S.bodyL*.70,S.hipY-S.bodyH*.27,.02,.03]],24);
 if(k==='lion'){ball(bodyGroup,shade,0,S.headY-.11,S.bodyL*.91,.56,.65,.48);for(let i=0;i<10;i++){const th=i*Math.PI*2/10;ball(bodyGroup,shade,Math.cos(th)*.42,S.headY-.06+Math.sin(th)*.46,S.bodyL*.9,.18,.2,.19)}}
 // Markings use the body UVs, not protruding geometry.
 if(k==='zebra'||k==='cheetah'){
  const tex=animalPatternTexture(k);
  coat.map=tex;coat.color.setHex(k==='zebra'?0xe9e6dc:0xd9a357);coat.needsUpdate=true;
 }
 if(k==='kangaroo'||k==='ostrich'){
  if(k==='ostrich'){
   const skin=mat(0x9b8c7f,.91);
   const pts=[[0,S.hipY+.10,.35],[0,1.76,.54],[0,2.09,.60],[0,2.39,.69]];
   for(let i=0;i<pts.length-1;i++){tube(bodyGroup,pts[i],pts[i+1],.13-i*.026,skin,.105-i*.026);ball(bodyGroup,skin,...pts[i+1],.105-i*.026,.10,.105-i*.026,16);}
   ball(bodyGroup,skin,0,2.39,.69,.125,.14,.16,20);
   ball(bodyGroup,mat(0x8e8070,.93),0,2.34,.86,.11,.045,.16,16);
   for(const side of [-1,1])for(let i=0;i<7;i++){const feather=ball(bodyGroup,pale,side*(.30+i*.018),S.hipY+.03-i*.027,-.08-i*.073,.10,.065,.31,12);feather.rotation.x=-.25;}
  }
  else{ball(bodyGroup,coat,0,S.hipY+.35,.28,.36,.75,.29);ball(bodyGroup,highlight,0,S.hipY+.62,.35,.22,.33,.15);tube(bodyGroup,[0,1.69,.31],[0,2.05,.49],.11,coat);ball(bodyGroup,coat,0,2.18,.57,.22,.26,.23);for(let side of [-1,1]){tube(bodyGroup,[side*.12,2.32,.55],[side*.16,2.68,.57],.047,coat,.028);ball(bodyGroup,shade,side*.16,2.68,.57,.06,.11,.05)}}
  const headZ=k==='ostrich'?.69:.57,headY=k==='ostrich'?2.39:2.18;
  for(let side of [-1,1])ball(bodyGroup,eyes,side*.14,headY+.04,headZ+.15,.045,.052,.04);
  for(let side of [-1,1]){
   const bird=k==='ostrich',hip=new T.Group();hip.position.set(side*(bird?.18:.25),bird?1.19:1.24,bird?-.04:-.05);bodyGroup.add(hip);
   ball(hip,coat,0,-.25,-.08,bird?.115:.23,bird?.37:.42,bird?.14:.28,20);
   const knee=new T.Group();knee.position.set(0,bird?-.59:-.54,-.12);hip.add(knee);
   const footY=bird?-.67:-.54,footW=bird?.07:.115,footL=bird?.20:.32;
   tube(knee,[0,0,0],[0,footY,.18],bird?.060:.090,bird?mat(0x928274,.96):coat,bird?.043:.065);
   ball(knee,bird?mat(0x77695d,.96):shade,0,footY,.22,footW,.055,footL,16);
   addGroundedDigits(knee,nose,0,footY,.22,footW,.055,footL,bird?2:3,.19);
   legs.push({hip,knee,side});
  }
  if(k==='kangaroo'){
    const tailPivot=new T.Group();tailPivot.position.set(0,.96,-.42);bodyGroup.add(tailPivot);
    tube(tailPivot,[0,0,0],[0,-.53,-.92],.17,shade,.24);
    tube(tailPivot,[0,-.53,-.92],[0,-.81,-1.47],.11,shade,.15);
    tail=tailPivot;
    for(const side of [-1,1]){
     const arm=new T.Group();arm.position.set(side*.31,1.59,.22);bodyGroup.add(arm);
     tube(arm,[0,0,0],[side*.13,-.38,.35],.11,coat,.085);
     const glove=mat(0xb51d30,.48),cuff=mat(0xeee4d8,.82);
      ball(arm,cuff,side*.13,-.34,.31,.119,.12,.115,12);
      ball(arm,glove,side*.16,-.43,.49,.19,.19,.22,16);
      ball(arm,glove,side*.07,-.39,.56,.092,.12,.13,12);
     arms.push({sh:arm,side});
    }
   }
 }else{
  const neck=ball(bodyGroup,coat,0,S.headY-.16,S.bodyL*.79,S.bodyW*.57,isHorse?.47:.28,isHorse?.37:.35);
  const shortFace=k==='cat'||k==='rabbit',headZ=S.bodyL+(shortFace?.20:.32),headW=isHorse?.21:k==='greyhound'||k==='fox'?.18:k==='lion'?.30:shortFace?.19:.23;
  const headH=isHorse?.32:k==='lion'?.29:shortFace?.20:.23;
  const muzzleZ=headZ+(shortFace?.17:isHorse?.49:k==='greyhound'||k==='fox'?.42:.32);
  const muzzleW=shortFace?.11:isHorse?.145:k==='greyhound'||k==='fox'?.095:.16;
  const muzzleY=S.headY-(shortFace?.06:isHorse?.22:.10);
  anatomyLoft(bodyGroup,coat,[[headZ-.29,S.headY,.035,.045],[headZ-.16,S.headY,headW*.86,headH*.87],[headZ,S.headY,headW,headH],[headZ+(muzzleZ-headZ)*.44,S.headY-.045,headW*.71,headH*.65],[muzzleZ,muzzleY,muzzleW,headH*.40],[muzzleZ+.055,muzzleY,muzzleW*.72,headH*.29],[muzzleZ+.07,muzzleY,.012,.012]],28);
  ball(bodyGroup,nose,0,muzzleY+.01,muzzleZ+.064,shortFace?.046:muzzleW*.78,shortFace?.029:.047,.030,14);
  if(shortFace||k==='fox'){
   for(const side of [-1,1])ball(bodyGroup,bellyMat,side*muzzleW*.43,muzzleY-.05,muzzleZ+.025,muzzleW*.60,.055,.06,16);
  }
  if(k==='cat'||k==='lion'||k==='fox')for(const side of [-1,1])for(let i=0;i<3;i++){
   const yy=muzzleY-.045+i*.018;tube(bodyGroup,[side*muzzleW*.75,yy,muzzleZ+.025],[side*(muzzleW+.15),yy+(i-1)*.033,muzzleZ-.05],.0022,white,.001);
  }
  // cheeks, eyes and ears
  for(let side of [-1,1]){
   const eyeX=headW*.79,eyeZ=headZ+(shortFace?.13:.17);
   ball(bodyGroup,eyes,side*eyeX,S.headY+.055,eyeZ,.043,.047,.032,12);
   ball(bodyGroup,white,side*(eyeX+.009),S.headY+.070,eyeZ+.024,.011,.012,.009,7);
   const earX=side*headW*.68,earY=S.headY+(k==='rabbit'?.39:k==='cat'?.23:.23),earZ=headZ-.09;
   const ear=new T.Group();ear.position.set(earX,S.headY+headH*.75,earZ);bodyGroup.add(ear);
   const pointed=k==='cat'||k==='fox'||isHorse;
   const eh=k==='rabbit'?.62:k==='fox'?.31:k==='cat'?.23:isHorse?.24:k==='dog'?.24:.13;
   const ew=k==='rabbit'?.077:k==='lion'||k==='cheetah'?.10:.088;
   if(pointed){
    const geo=new T.ConeGeometry(ew,eh,4);geo.translate(0,eh*.43,0);const outer=new T.Mesh(geo,coat);outer.rotation.y=Math.PI/4;ear.add(outer);
    if(!isHorse){const inner=new T.Mesh(new T.ConeGeometry(ew*.48,eh*.64,3),mat(0xb18b80,.97));inner.position.set(0,eh*.40,ew*.48);inner.rotation.y=Math.PI;ear.add(inner);}
   }else{
    ball(ear,coat,0,eh*.38,0,ew,eh*.59,.048,18);
    if(k==='rabbit')ball(ear,mat(0xb38c80,.96),0,eh*.40,.040,ew*.53,eh*.46,.014,14);
   }
   ear.rotation.z=side*(k==='dog'?.95:k==='rabbit'?.13:.21);
   if(k==='rabbit')rabbitEars.push(ear);
  }
  if(k==='rabbit')ball(bodyGroup,highlight,0,S.hipY-.02,-S.bodyL*.94,.13,.13,.15,12);
  if(k==='gazelle'||k==='pronghorn'){for(let s of [-1,1]){tube(bodyGroup,[s*.17,S.headY+.34,S.bodyL+.2],[s*.30,S.headY+.83,S.bodyL+.16],.05,shade,.02);tube(bodyGroup,[s*.30,S.headY+.83,S.bodyL+.16],[s*.44,S.headY+1.1,S.bodyL+.14],.028,shade,.014);if(k==='pronghorn')tube(bodyGroup,[s*.27,S.headY+.65,S.bodyL+.2],[s*.11,S.headY+.82,S.bodyL+.28],.03,shade,.015)}}
  if(k==='horse'||k==='zebra'){for(let i=0;i<7;i++)ball(bodyGroup,shade,0,S.headY+.34-i*.085,S.bodyL-.07+i*.08,.08,.11,.10,9)}
  if(k==='cheetah'){for(let s of [-1,1]){tube(bodyGroup,[s*.22,S.headY+.04,S.bodyL+.68],[s*.22,S.headY-.22,S.bodyL+.80],.023,shade)}}
  const lg=isHorse?.70:S.leg;
  for(let front of [-1,1])for(let side of [-1,1]){
   const hip=new T.Group();hip.position.set(side*S.bodyW*.8,S.hipY-.20,front*S.bodyL*.70);bodyGroup.add(hip);
   const hind=front<0,upper=isHorse?.15:k==='rabbit'&&hind?.18:large?.16:.105,lower=isHorse?.066:large?.085:.061;
   const kneeZ=hind?-lg*.18:lg*.10;
   const thigh=ball(hip,coat,0,-lg*.28,kneeZ*.44,upper,lg*.49,upper*(hind?1.33:1.02),20);thigh.rotation.x=hind?-.24:.15;
   tube(hip,[0,-lg*.22,kneeZ*.35],[0,-lg*.90,kneeZ],lower*1.15,coat,upper*.82);
   const knee=new T.Group();knee.position.set(0,-lg*.90,kneeZ);hip.add(knee);
   ball(knee,coat,0,0,0,lower*1.13,lower*1.15,lower*1.1,14);
   tube(knee,[0,0,0],[0,-lg*.73,.065],lower*1.04,coat,lower*.73);
   const footW=isHorse?.105:k==='rabbit'&&hind?.12:large?.125:.10,footH=isHorse?.10:.065,footL=isHorse?.13:k==='rabbit'&&hind?.23:.145;
   ball(knee,isHorse?m.black:shade,0,-lg*.75,.09,footW,footH,footL,14);
   // Cat claws are retracted in a neutral pose; other canids have tiny attached nails.
   if(!isHorse&&['dog','fox','greyhound','lion','cheetah'].includes(k)&&!catlike)addGroundedDigits(knee,nose,0,-lg*.75,.09,footW,footH,footL,4,.16);
   legs.push({hip,knee,side,front});
  }
  const tailGroup=new T.Group();tailGroup.position.set(0,S.hipY+.07,-S.bodyL*.83);bodyGroup.add(tailGroup);
  const tailLen=({rabbit:.18,fox:1.03,cat:1.02,cheetah:1.15,greyhound:.86,dog:.73,horse:.92,zebra:.85,lion:.99,gazelle:.30,pronghorn:.24}[k]||.78);
  const thick=k==='fox'?.17:isHorse?.085:k==='rabbit'?.11:.065;
  anatomyLoft(tailGroup,coat,[[-tailLen,-(k==='cat'?.04:.27),.006,.006],[-tailLen*.80,-.22,thick*.43,thick*.47],[-tailLen*.51,-.16,thick*.86,thick*.91],[-tailLen*.23,-.07,thick,thick],[0,0,thick*.76,thick*.76],[.07,0,thick*.69,thick*.69]],20);
  if(k==='fox'||k==='lion'||k==='zebra')ball(tailGroup,k==='fox'?bellyMat:shade,0,-.23,-tailLen*.86,thick*.58,thick*.70,tailLen*.13,14);
  tail=tailGroup;
 }
 bodyGroup.scale.setScalar(k==='rabbit'?.94:1);
 lineShadow(root,large?.8:.6);
 return {root,bodyGroup,legs,arms,tail,rabbitEars,animate(t,speed){
  const effort=clamp(speed/13,0,1.35),moving=effort>.025;
  const hopper=k==='rabbit'||k==='kangaroo',gallop=['cat','cheetah','greyhound','dog','fox','lion'].includes(k);
  const heavy=['horse','zebra'].includes(k);
  const cadence=hopper?1.15:gallop?1.28:heavy?.88:1;
  const phase=t*cadence,s=Math.sin(phase);
  // Contact-aware animation: quadrupeds never receive a permanent floating
  // offset. Only the airborne half of a true hop lifts the torso.
  const lift=hopper?Math.pow(Math.max(0,s),1.5)*.18:
    gallop?Math.max(0,Math.sin(phase*2))*.043:
    heavy?Math.max(0,Math.sin(phase*2))*.016:Math.max(0,Math.sin(phase*2))*.028;
  bodyGroup.position.y=lift*effort;
  bodyGroup.rotation.x=(hopper?s*.07:gallop?s*.032:s*.012)*effort;
  legs.forEach((v,i)=>{
   const front=(v.front||1)>0,side=v.side||((i%2)?1:-1);
   // Diagonal trot for horses/zebras, paired hind-leg thrust for hoppers,
   // bounding front/hind phases for cats and sprinters.
   const offset=hopper?(front?Math.PI:0):
     gallop?(front?Math.PI*.72:0)+(side>0?.16:-.16):
     (front===(side>0)?0:Math.PI);
   const step=Math.sin(phase+offset);
   v.hip.rotation.x=step*(hopper?.86:gallop?.76:heavy?.53:.62)*effort;
   v.knee.rotation.x=Math.max(0,-step)*(hopper?1.03:gallop?.96:heavy?.47:.7)*effort;
  });
  // Keep the lowest articulated paw/hoof on the track for non-jumping
  // quadrupeds. Measure in world space, then convert the correction into
  // body-local coordinates; do not use tails or other decorations as feet.
  // Hoppers retain their deliberate airborne phase.
  if(!hopper && moving && legs.length===4 && legs.every(leg=>leg.knee)){
   bodyGroup.updateMatrixWorld(true);
   let lowest=Infinity;
   for(const leg of legs){
    const bounds=new T.Box3().setFromObject(leg.knee);
    if(Number.isFinite(bounds.min.y))lowest=Math.min(lowest,bounds.min.y);
   }
   if(Number.isFinite(lowest)){
    const rootY=root.getWorldPosition(new T.Vector3()).y;
    const scaleY=Math.max(.001,root.getWorldScale(new T.Vector3()).y);
    const soleHeight=(lowest-rootY)/scaleY;
    // A small tolerance preserves natural gallop suspension while preventing
    // obvious hovering. Never accumulate offsets between animation frames.
    const tolerance=heavy?.012:gallop?.035:.020;
    const correction=clamp(soleHeight-tolerance,-.15,.15);
    bodyGroup.position.y-=correction*.85;
   }
  }
  if(tail){tail.rotation.y=Math.sin(phase*1.2)*.19*effort;tail.rotation.x=Math.sin(phase*.9)*.12*effort}
 }};
}


function makeOriginalKaiju(data){
 const cfg=KAIJU_SPECS[data.kind];
 if(!cfg)throw Error('Unknown original kaiju');
 const root=new T.Group(),bodyGroup=new T.Group();root.add(bodyGroup);
 const coat=mat(data.coat,.93),shade=mat(new T.Color(data.coat).multiplyScalar(.67),.91);
 const plate=mat(data.kind==='spinetitan'?0x869496:data.kind==='velka'?0xb7a37a:0x49534b,.8);
 const eyes=mat(0xe3b979,.5),claws=mat(0x343a37,.89);
 const legs=[],arms=[];let tail=null;
 const b=(p,m,x,y,z,w,h,d)=>ball(p,m,x,y,z,w,h,d,16);
 const spike=(p,m,x,y,z,h,w=.19)=>{const o=new T.Mesh(new T.ConeGeometry(w,h,6),m);o.position.set(x,y+h*.3,z);o.rotation.x=-.34;o.castShadow=true;p.add(o)};
 function leg(side,z,hipY,front=false){
  const hip=new T.Group();hip.position.set(side*.65,hipY,z);bodyGroup.add(hip);
  b(hip,coat,0,-.33,0,.29,.47,.33);
  const knee=new T.Group();knee.position.set(0,-.72,.10);hip.add(knee);
  b(knee,shade,0,-.37,0,.23,.46,.28);
  b(knee,plate,0,-.74,.27,.32,.14,.48);
  for(const x of [-.15,0,.15])b(knee,claws,x,-.74,.51,.07,.07,.14);
  legs.push({hip,knee,side,front:front?1:-1});
 }
 if(cfg.form==='quad'){
  b(bodyGroup,coat,0,1.68,0,1.00,.76,1.68);
  b(bodyGroup,shade,0,1.71,1.01,.82,.55,.88);
  b(bodyGroup,coat,0,2.28,1.64,.75,.53,.73);
  b(bodyGroup,plate,0,2.07,2.20,.49,.12,.53);
  for(const side of [-1,1]){
   leg(side,-1.03,1.46,false);leg(side,1.06,1.46,true);
   b(bodyGroup,eyes,side*.51,2.43,2.25,.10,.08,.06);
   spike(bodyGroup,plate,side*.55,2.45,1.67,.55,.22);
  }
  for(let i=0;i<7;i++)spike(bodyGroup,plate,0,2.28,-1.34+i*.41,.33+i*.018,.28);
 }else{
  const swift=data.kind==='velka',width=swift?.55:.84;
  b(bodyGroup,coat,0,1.79,swift?.18:0,width,swift?.82:1.04,swift?.54:.73);
  b(bodyGroup,shade,0,1.17,.04,width*.80,.34,.48);
  b(bodyGroup,coat,0,2.84,swift?.60:.22,swift?.40:.56,.48,.48);
  b(bodyGroup,plate,0,2.63,swift?1.06:.69,swift?.29:.42,.14,.43);
  b(bodyGroup,claws,0,2.59,swift?1.36:1.00,.30,.07,.14);
  for(const side of [-1,1]){
   leg(side,-.16,1.46,false);
   b(bodyGroup,eyes,side*(swift?.28:.40),2.95,swift?.90:.59,.075,.06,.06);
   const arm=new T.Group();arm.position.set(side*(swift?.52:.77),2.26,.30);bodyGroup.add(arm);
   b(arm,coat,0,-.32,.12,.18,.43,.23);b(arm,shade,0,-.65,.22,.16,.19,.19);
   arms.push({sh:arm,side});
   if(swift)spike(bodyGroup,plate,side*.37,3.02,.34,.33,.15);
  }
  for(let i=0;i<(swift?5:8);i++)spike(bodyGroup,plate,0,1.24+i*.22,swift?-.49:-.66,swift?.30:.54,swift?.16:.29);
 }
 const tailRoot=new T.Group();tailRoot.position.set(0,cfg.form==='quad'?1.51:1.24,cfg.form==='quad'?-1.51:-.71);
 bodyGroup.add(tailRoot);
 tube(tailRoot,[0,0,0],[0,-.22,-1.08],.34,coat,.26);
 tube(tailRoot,[0,-.22,-1.08],[0,-.55,-2.18],.25,shade,.08);
 for(let i=0;i<5;i++)spike(tailRoot,plate,0,-.07-i*.095,-.40-i*.31,.24,.13);
 tail=tailRoot;
 // Fit the 3D bounding box to the explicitly fictional height in game-world metres.
 root.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(root);
 const h=Math.max(.1,bb.max.y-bb.min.y);root.scale.setScalar(cfg.heightM/h);
 root.userData.worldHeightM=cfg.heightM;
 lineShadow(root,.85);
 return withSpeciesLocomotion(data,{root,bodyGroup,legs,arms,tail,animate:()=>{}});
}

function makeGiraffe(data){
 const root=new T.Group(),bodyGroup=new T.Group(),legs=[],arms=[];root.add(bodyGroup);
 const coat=mat(data.coat,.93),spot=mat(0x80502f,.95),dark=mat(0x433226,.93),cream=mat(0xe8c58d,.9),eye=mat(0x161312,.32);
 const b=(p,m,x,y,z,w,h,d,n=14)=>ball(p,m,x,y,z,w,h,d,n);
 b(bodyGroup,coat,0,2.52,0,.46,.47,1.03,22);
 b(bodyGroup,coat,0,2.65,.59,.40,.53,.48,18);
 for(let i=0;i<18;i++){
  const z=-.87+(i%9)*.213,theta=(i<9?1:-1)*(1.0+(i%3)*.32),r=Math.sqrt(Math.max(.12,1-(z/1.04)**2));
  b(bodyGroup,spot,Math.sin(theta)*.45*r,2.52+Math.cos(theta)*.46*r,z,.045,.125,.125,9);
 }
 const neck=new T.Group();neck.position.set(0,2.71,.61);bodyGroup.add(neck);
 tube(neck,[0,0,0],[0,1.88,.48],.20,coat,.31);
 for(let i=0;i<10;i++)for(const side of [-1,1]){
  const t=(i+.5)/10;
  b(neck,spot,side*(.30-.10*t),1.88*t,.48*t+(i%2?.045:-.045),.032,.079,.087,9);
 }
 for(let i=0;i<10;i++)b(neck,dark,0,.15+i*.168,-.23+i*.048,.065,.11,.065,9);
 b(neck,coat,0,1.98,.55,.22,.25,.34,18);
 b(neck,cream,0,1.88,.83,.20,.16,.25,16);
 b(neck,dark,0,1.91,1.02,.14,.075,.065,12);
 for(const side of [-1,1]){
  b(neck,eye,side*.18,2.02,.71,.048,.052,.051,12);
  const ear=b(neck,coat,side*.27,2.12,.46,.17,.075,.115,12);ear.rotation.z=side*.38;
  tube(neck,[side*.10,2.13,.54],[side*.12,2.34,.52],.044,coat,.055);
  b(neck,dark,side*.12,2.34,.52,.065,.065,.062,10);
 }
 for(const front of [-1,1])for(const side of [-1,1]){
  const hip=new T.Group();hip.position.set(side*.30,2.40,front*.69);bodyGroup.add(hip);
  tube(hip,[0,0,0],[0,-1.06,.04],.11,coat,.17);
  b(hip,spot,side*.095,-.46,0,.037,.16,.09,9);
  const knee=new T.Group();knee.position.set(0,-1.06,.04);hip.add(knee);
  tube(knee,[0,0,0],[0,-1.13,.04],.066,coat,.096);
  b(knee,dark,0,-1.16,.105,.105,.10,.15,12);
  legs.push({hip,knee,side,front});
 }
 const tail=new T.Group();tail.position.set(0,2.58,-.92);bodyGroup.add(tail);
 tube(tail,[0,0,0],[0,-.74,-.35],.035,coat,.059);
 b(tail,dark,0,-.78,-.37,.07,.13,.065,10);
 lineShadow(root,.85);
 return withSpeciesLocomotion(data,{root,bodyGroup,legs,arms,tail,neck,animate(){}});
}
// Smooth, continuous anatomical lofts: elliptical cross sections along the spine.
function anatomyLoft(parent,material,sections,detail=24){
 const p=[],idx=[],uv=[],rings=sections.length;
 for(let i=0;i<rings;i++){
  const [z,y,rx,ry]=sections[i];
  for(let j=0;j<=detail;j++){const th=j*Math.PI*2/detail;
   p.push(Math.cos(th)*Math.max(.001,rx),y+Math.sin(th)*Math.max(.001,ry),z);
   uv.push(j/detail,i/(rings-1));
   if(i<rings-1&&j<detail){const a=i*(detail+1)+j,b=a+detail+1;idx.push(a,a+1,b,a+1,b+1,b);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 // Weld normals at the longitudinal seam without changing UVs.
 const n=g.attributes.normal;for(let i=0;i<rings;i++){const a=i*(detail+1),b=a+detail;const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z);}
 const mesh=new T.Mesh(g,material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function anatomicalPlate(parent,material,x,y,z,width,height,depth){
 // Rounded, tapered bony plate, with a thick embedded base.
 const shape=new T.Shape();shape.moveTo(-width*.54,0);shape.quadraticCurveTo(-width*.7,height*.37,-width*.27,height*.78);shape.quadraticCurveTo(0,height*1.15,width*.18,height*.83);shape.quadraticCurveTo(width*.58,height*.52,width*.49,0);shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:depth*.23,bevelSize:depth*.23,bevelSegments:2,steps:1,curveSegments:7});
 const mesh=new T.Mesh(geo,material);mesh.position.set(x,y,z);mesh.rotation.y=Math.PI/2;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function buildUnscaledBeast(data){
 if(data.kind==='giraffe')return makeGiraffe(data);
 if(KAIJU_SPECS[data.kind])return makeOriginalKaiju(data);
 // The original thirteen racers retain their existing models; the other thirty-seven use specialized anatomy.
 if(data.kind==='boar')return withSpeciesLocomotion(data,makeWildBoar(data));
 if(originalBeastIds.includes(data.id))return withSpeciesLocomotion(data,finishAnimalModel(data,makeBeast(data)));
 const k=data.kind,root=new T.Group(),bodyGroup=new T.Group();root.add(bodyGroup);
 const inorganic=['golem','giantrobot'].includes(k);
 const coat=mat(data.coat,inorganic?.64:.96,inorganic?.13:0);
 const shade=mat(new T.Color(data.coat).multiplyScalar(.68),inorganic?.7:.97);
 const light=mat(new T.Color(data.coat).multiplyScalar(1.28),.91);
 const eye=mat(inorganic?0xa5eff1:0x191b20,.35),white=mat(0xe2e2d9,.85);
 const tusk=mat(0xe7d8b4,.53),horn=mat(0x625b4b,.79),mouth=mat(0x302b29,.9);
 const armor=mat(new T.Color(data.coat).multiplyScalar(.86),.74,.04);
 const gold=mat(0xbca164,.55,.15);
 const wingmat=mat(new T.Color(data.coat).multiplyScalar(.91),.85);
 const legs=[],arms=[];let tail=null,wings=[],decor=[],trunk=null,extraHeads=[];
 const dinoArmored=['triceratops','stegosaurus','ankylosaurus'].includes(k);
 const theropod=['parasaurolophus','gallimimus','velociraptor','deinonychus','carnotaurus','trex','spinosaurus'].includes(k);
 const bird=['dodo','moa','terrorbird'].includes(k);
 const humanoid=['gorilla','giantsloth','minotaur','golem','giantrobot','alien','kaiju'].includes(k);
 const quad=!theropod&&!bird&&!humanoid;
 const supersize=['mammoth','elephant','triceratops','stegosaurus','ankylosaurus','dragon','kaiju','giantrobot','golem','spinosaurus','trex'].includes(k);
 const sizeScale=({dodo:.86,moa:1.12,terrorbird:1.14,boar:1.04,wolf:.99,direwolf:1.16,deer:1.08,tiger:1.16,smilodon:1.12,gorilla:1.18,giantsloth:1.18,elephant:1.48,hippo:1.18,rhino:1.24,mammoth:1.58,woollyrhino:1.40,cavebear:1.38,triceratops:1.44,stegosaurus:1.44,ankylosaurus:1.35,parasaurolophus:1.45,gallimimus:1.08,velociraptor:.85,deinonychus:1.05,carnotaurus:1.42,trex:1.70,spinosaurus:1.72,unicorn:1.05,pegasus:1.16,cerberus:1.18,griffin:1.20,minotaur:1.32,dragon:1.68,golem:1.44,giantrobot:1.52,alien:1.24,kaiju:1.78})[k]||1;
 root.scale.setScalar(sizeScale);
 const b=(parent,mt,x,y,z,sx,sy,sz,n=16)=>ball(parent,mt,x,y,z,sx,sy,sz,n);
 const t=(parent,p1,p2,r,mt,r2)=>tube(parent,p1,p2,r,mt,r2??r*.75);
 const cone=(parent,mt,x,y,z,r1,r2,h)=>conical(parent,mt,x,y,z,r1,r2,h,10);
 function spike(parent,mt,x,y,z,h,angle=0,r=.12){
  const s=new T.Mesh(new T.ConeGeometry(r,h,8),mt);
  s.position.set(x,y+h*.34,z);s.rotation.x=angle;s.castShadow=true;parent.add(s);return s;
 }
 function leafWing(parent,side,x,y,z,large=false){
  const wing=new T.Group();wing.position.set(side*x,y,z);parent.add(wing);
  for(let i=0;i<5;i++){
   const feather=b(wing,wingmat,side*(.18+i*.19),-.02+i*.02,-.07-i*.065,
        .15+(large?.05:0),.043,.48+i*.10,12);
   feather.rotation.y=side*(.13+i*.055);feather.rotation.z=side*(.23+i*.09);
  }
  t(wing,[0,0,0],[side*(large?1.20:.95),.27,-.42],.09,shade,.045);
  wings.push({wing,side});return wing;
 }
 function eyesPair(parent,xx,yy,zz,width=.05){
  for(const side of [-1,1]){
   b(parent,eye,side*xx,yy,zz,width,width*.92,.031,12);
   if(inorganic)b(parent,white,side*xx,yy,zz+.034,width*.25,width*.25,.008,10);
  }
 }
 function horns(parent,x,y,z,h,r=.065){
  for(const side of [-1,1]){
   const sp=spike(parent,horn,side*x,y,z,h,side*.38,r);
   sp.rotation.z=-side*.35;
  }
 }
 function animalHead(parent,z,y,w=.27,h=.28,front=.35){
  b(parent,coat,0,y,z,w,h,front);
  b(parent,light,0,y-.12,z+front*.62,w*.70,h*.46,front*.48);
  eyesPair(parent,w*.78,y+.06,z+front*.66,Math.max(.034,w*.18));
  b(parent,mouth,0,y-.19,z+front*.96,w*.29,.041,.045);
 }
 function limb(upper,lower,z,side,x,thin=.16,heel=.16,hipY=1.03){
  const joint=new T.Group();joint.position.set(side*x,hipY,z);bodyGroup.add(joint);
  if(inorganic){
    box(joint,thin*2.1,upper*1.05,thin*2.2,armor,0,-upper*.48,0,true);
  }else b(joint,coat,0,-upper*.40,0,thin,upper*.54,thin*.97,15);
  const knee=new T.Group();knee.position.y=-upper*.83;joint.add(knee);
  if(inorganic)box(knee,thin*1.55,lower*.93,thin*1.8,shade,0,-lower*.45,0,true);
  else b(knee,coat,0,-lower*.38,.025,thin*.74,lower*.48,thin*.75,15);
  const hoofed=['deer','unicorn','pegasus','rhino','woollyrhino','hippo'].includes(k);
  const footW=thin*(hoofed?.78:1.01),footH=hoofed?.105:.095;
  b(knee,inorganic?armor:shade,0,-lower*.81,.16,footW,footH,heel,14);
  if(!inorganic&&(theropod||bird||['wolf','direwolf','cavebear','dragon','griffin'].includes(k))){
   const count=k==='gallimimus'?3:bird?3:theropod?3:4;
   addGroundedDigits(knee,horn,0,-lower*.81,.16,footW,footH,heel,count,theropod||bird?.42:.18);
  }
  if(['velociraptor','deinonychus'].includes(k)){
   const x=side*footW*.34,y=-lower*.81,z=.16+heel*.64;
   tube(knee,[x,y,z],[x,y+footH*.42,z+heel*.30],footH*.32,horn,footH*.23);
   tube(knee,[x,y+footH*.42,z+heel*.30],[x,y+footH*.02,z+heel*.60],footH*.23,horn,footH*.055);
  }
  legs.push({hip:joint,knee,side,front:z>0?1:-1});
 }
 if(quad){
  const massive=['elephant','hippo','rhino','mammoth','woollyrhino','cavebear','dragon','triceratops','stegosaurus','ankylosaurus'].includes(k);
  const runnerHorse=['deer','unicorn','pegasus'].includes(k);
  const broad=({elephant:.77,mammoth:.82,hippo:.83,rhino:.66,woollyrhino:.71,cavebear:.60,ankylosaurus:.81,stegosaurus:.56,triceratops:.65,tiger:.39,wolf:.32,direwolf:.38,smilodon:.46}[k]|| (massive?.68:runnerHorse?.40:.46));
  const length=({elephant:1.38,mammoth:1.36,hippo:1.25,rhino:1.30,woollyrhino:1.28,stegosaurus:1.40,ankylosaurus:1.37,tiger:1.09,wolf:.98,direwolf:1.03,smilodon:.96}[k]|| (massive?1.18:runnerHorse?1.04:.87));
  const hipY=massive?1.34:runnerHorse?1.20:1.06;
  const bh=({elephant:.70,mammoth:.76,hippo:.67,rhino:.61,woollyrhino:.65,cavebear:.61,stegosaurus:.62,ankylosaurus:.46,tiger:.38,wolf:.32,direwolf:.37}[k]|| (massive?.57:runnerHorse?.42:.37));
  anatomyLoft(bodyGroup,coat,[[-length,hipY,.02,.04],[-length*.82,hipY,broad*.65,bh*.64],[-length*.44,hipY,broad*.90,bh*.88],[0,hipY,broad,bh],[length*.45,hipY+.035,broad*.90,bh*.94],[length*.80,hipY+.08,broad*.65,bh*.68],[length,hipY+.10,.07,.10]]);
  b(bodyGroup,coat,0,hipY+.05,length*.37,broad*.69,bh*.70,.36,20);
  if(['hippo','rhino','woollyrhino','boar','mammoth','elephant'].includes(k)){
   b(bodyGroup,coat,0,hipY+.02,length*.48,broad*.91,bh*.89,.48,20);
  }
  const neckY=massive?1.57:runnerHorse?1.60:1.31;
  b(bodyGroup,coat,0,neckY-.19,length*.72,broad*.58,.36,.34,18);
  const headY=massive?1.58:runnerHorse?1.79:1.42;
  const faceW=['mammoth','elephant','hippo'].includes(k)?broad*.60:runnerHorse?.23:.30;
  animalHead(bodyGroup,length+.38,headY,faceW,massive?.35:.28,runnerHorse?.47:.34);
  if(!dinoArmored)for(let side of [-1,1]){
   const elephant=k==='elephant',mammoth=k==='mammoth',hippo=k==='hippo';
   const ear=b(bodyGroup,coat,side*(faceW+(elephant?.18:mammoth?.055:.065)),headY+(elephant?-.02:.23),length+.26,elephant?.39:mammoth?.14:hippo?.078:massive?.15:.105,elephant?.62:mammoth?.20:hippo?.09:massive?.17:.17,elephant?.065:.075,18);
   ear.rotation.z=side*(elephant?.30:.25);ear.rotation.y=side*.18;
  }
  if(runnerHorse||['rhino','woollyrhino','triceratops'].includes(k)){
   for(let side of [-1,1]){const legGap=runnerHorse?.78:.82;limb(.69,.55,side*length*.74,1, broad*.63,runnerHorse?.115:.20,.24,hipY-.17);limb(.69,.55,side*length*.74,-1,broad*.63,runnerHorse?.115:.20,.24,hipY-.17)}
  }else{
   for(let front of [-1,1])for(let side of [-1,1]){
    const thick=massive?.225:.16,top=massive?.65:.51,low=massive?.58:.49;
    limb(top,low,front*length*.72,side,broad*.70,thick,massive?.26:.21,hipY-.10);
   }
  }
  if(['elephant','mammoth'].includes(k)){
   // Curved trunk and paired tusks distinguish the elephant and mammoth in silhouette.
   const z=length+.72,y=headY-.12;
   trunk=new T.Group();trunk.position.set(0,y,z);bodyGroup.add(trunk);
   // Smooth curved trunk instead of three disconnected-looking cylinders.
   const points=[[0,0,0],[0,-.23,.17],[0,-.52,.24],[0,-.82,.33],[0,-1.04,.53]];
   for(let i=0;i<points.length-1;i++){const a=points[i],q=points[i+1],ra=.16-i*.022,rb=ra-.022;t(trunk,a,q,ra,coat,rb);b(trunk,coat,...q,rb,rb,rb,14);}
   for(const side of [-1,1])b(trunk,mouth,side*.036,-1.04,.581,.022,.026,.012,10);
   for(let side of [-1,1]){
    t(bodyGroup,[side*.20,headY-.18,length+.64],[side*.38,headY-.30,length+1.04],.095,tusk,.066);
    t(bodyGroup,[side*.38,headY-.30,length+1.04],[side*.43,headY+.04,length+1.23],.066,tusk,.012);
   }
   if(k==='mammoth'){
    coat.map=furMaterialTexture;coat.needsUpdate=true;
    b(bodyGroup,coat,0,hipY+bh*.53,length*.35,broad*.80,bh*.66,length*.49,22);
    b(bodyGroup,coat,0,headY+.29,length+.35,.38,.25,.25,20);
   }
  }
  if(['rhino','woollyrhino'].includes(k)){
   spike(bodyGroup,tusk,0,headY+.11,length+.78,.55,-.55,.16);
   spike(bodyGroup,tusk,0,headY+.28,length+.60,.28,-.45,.10);
   if(k==='woollyrhino'){coat.map=furMaterialTexture;coat.needsUpdate=true;b(bodyGroup,coat,0,hipY+bh*.50,length*.32,broad*.72,bh*.61,length*.48,20);}
  }
  if(k==='hippo'){
   b(bodyGroup,coat,0,headY-.16,length+.78,.45,.29,.40,22);
   b(bodyGroup,shade,0,headY-.34,length+.85,.43,.12,.34,18);
   for(const side of [-1,1]){b(bodyGroup,coat,side*.21,headY+.18,length+.54,.13,.12,.15,16);b(bodyGroup,eye,side*.23,headY+.21,length+.66,.038,.033,.028,12);b(bodyGroup,mouth,side*.22,headY+.005,length+1.04,.055,.033,.042,12);}
  }
  if(k==='boar'){for(let side of [-1,1]){spike(bodyGroup,tusk,side*.21,headY-.28,length+.74,.25,-.28,.08);spike(bodyGroup,shade,side*.23,headY+.27,length+.25,.28,0,.11)}}
  if(k==='smilodon'){for(let side of [-1,1]){const tooth=cone(bodyGroup,tusk,side*.145,headY-.30,length+.70,.015,.075,.36);tooth.rotation.z=Math.PI}}
  if(k==='wolf'||k==='direwolf'||k==='cerberus'){for(let side of [-1,1])spike(bodyGroup,shade,side*.17,headY+.29,length+.31,.27,0,.09)}
  if(k==='tiger'){for(let i=0;i<16;i++){const z=-.70+i*.095;const s=i%2?1:-1;const stripe=b(bodyGroup,shade,s*broad*.82,hipY+.11+(i%3)*.11,z,.073,.15,.085,9);stripe.rotation.z=s*.3}}
  if(k==='deer'){for(let side of [-1,1]){const x=side*.20,z=length+.32;
   t(bodyGroup,[x,headY+.26,z],[side*.39,headY+.73,z-.06],.05,horn,.03);
   for(let h=0;h<3;h++)t(bodyGroup,[side*(.29+h*.04),headY+.40+h*.12,z-.05],[side*(.43+h*.09),headY+.55+h*.18,z-.18],.028,horn,.014);
  }}
  if(k==='unicorn')spike(bodyGroup,tusk,0,headY+.32,length+.46,.60,-.16,.065);
  if(k==='cerberus')for(let side of [-1,1]){
   const group=new T.Group();group.position.set(side*.45,.12,length-.05);bodyGroup.add(group);extraHeads.push({group,side});
   animalHead(group,.72,headY,.27,.23,.35);spike(group,shade,side*.12,headY+.25,.76,.23,0,.09);
  }
  if(k==='unicorn'||k==='pegasus'||k==='griffin'||k==='dragon'){
   for(let side of [-1,1]){
    const wing=leafWing(bodyGroup,side,broad*.86,hipY+.32,-.22,k==='dragon');
    if(k==='pegasus'||k==='unicorn')wing.scale.set(1.75,1.4,1.35);
   }
  }
  if(k==='griffin'){
   b(bodyGroup,light,0,headY+.28,length+.28,.31,.26,.27);
   spike(bodyGroup,gold,0,headY-.12,length+.85,.26,-1.3,.12);
   for(let side of [-1,1])spike(bodyGroup,light,side*.17,headY+.45,length+.24,.18,0,.07);
  }
  if(k==='dragon'){
   horns(bodyGroup,.20,headY+.35,length+.35,.38);
   for(let i=0;i<8;i++)spike(bodyGroup,shade,0,hipY+bh*.80,-length+i*.27,.24,0,.15);
  }
  if(dinoArmored){
   if(k==='triceratops'){
    b(bodyGroup,armor,0,headY+.12,length+.15,.48,.45,.20);
    for(let side of [-1,1])spike(bodyGroup,tusk,side*.26,headY+.31,length+.57,.62,-.38,.12);
    spike(bodyGroup,tusk,0,headY-.10,length+.85,.25,-.55,.11);
   }
   if(k==='stegosaurus')for(let i=0;i<11;i++){
    const u=i/10,zz=-length*.82+u*length*1.62,h=.19+Math.sin(Math.PI*u)*.56;
    anatomicalPlate(bodyGroup,i%2?shade:armor,i%2?.13:-.13,hipY+bh*Math.sqrt(Math.max(.1,1-(zz/length)**2))-.10,zz,.22+Math.sin(Math.PI*u)*.16,h,.075);
   }
   if(k==='ankylosaurus'){
    for(let i=0;i<24;i++)spike(bodyGroup,armor,(i%2?1:-1)*(broad*.62),hipY+bh*.75,-length+(i%12)*(length/5.5),.14,0,.12);
    b(bodyGroup,armor,0,hipY+bh*.75,0,broad*.87,bh*.55,length*.84);
   }
  }
  if(['cavebear','boar','direwolf','smilodon','dragon','ankylosaurus','stegosaurus'].includes(k)){
   const tg=new T.Group();tg.position.set(0,hipY,-length*.85);bodyGroup.add(tg);
   t(tg,[0,0,0],[0,-.15,-.58],.10,coat,.08);
   t(tg,[0,-.15,-.58],[0,-.32,-1.04],.075,shade,.033);
   if(k==='ankylosaurus')b(tg,armor,0,-.35,-1.08,.34,.22,.30,12);
   if(k==='stegosaurus')for(const side of [-1,1])for(let i=0;i<2;i++)t(tg,[side*.035,-.24-i*.07,-.77-i*.20],[side*(.31-i*.06),-.08-i*.06,-.92-i*.20],.072,horn,.005);
   if(k==='dragon')for(let i=0;i<4;i++)spike(tg,horn,0,-.13,-.35-i*.2,.22,.8,.075);
   tail=tg;
  }
 }else if(theropod||bird){
  const small=['dodo','velociraptor','deinonychus'].includes(k);
  const longNeck=['moa','gallimimus','parasaurolophus','terrorbird'].includes(k);
  const big=['carnotaurus','trex','spinosaurus'].includes(k);
  const bodyY=bird?.99:(big?1.70:1.32),bodyW=bird?(k==='dodo'?.46:.38):(big?.56:.35);
  const bodyL=bird?(k==='dodo'?.63:.69):({spinosaurus:1.27,trex:1.10,carnotaurus:1.07,gallimimus:.83,velociraptor:.64,deinonychus:.81,parasaurolophus:1.07}[k]||.78);
  const bodyH=bird?(k==='dodo'?.57:.40):(big?.51:.36);
  anatomyLoft(bodyGroup,coat,[
   [-bodyL,bodyY-.02,.01,.01],[-bodyL*.82,bodyY,bodyW*.65,bodyH*.63],[-bodyL*.42,bodyY,bodyW*.94,bodyH*.94],
   [0,bodyY,bodyW,bodyH],[bodyL*.42,bodyY+.04,bodyW*.83,bodyH*.88],[bodyL*.76,bodyY+.12,bodyW*.54,bodyH*.58],[bodyL,bodyY+.18,.06,.08]]);
  if(!bird)for(const side of [-1,1])b(bodyGroup,coat,side*bodyW*.48,bodyY-.20,-bodyL*.25,bodyW*.48,bodyH*.72,bodyL*.40,20);
  const neckTop=longNeck?bodyY+.72:bodyY+.40;
  if(longNeck){
   t(bodyGroup,[0,bodyY+.10,bodyL*.55],[0,neckTop,bodyL*.82],.16,coat,.095);
   b(bodyGroup,coat,0,neckTop,bodyL*.95,.20,.24,.26);
  }else{
   b(bodyGroup,coat,0,bodyY+.30,bodyL*.68,bodyW*.63,.33,.43);
  }
  const hy=longNeck?neckTop+.10:bodyY+.37;
  const hz=longNeck?bodyL+0.53:bodyL+.66;
  if(bird){
   b(bodyGroup,coat,0,hy,hz,.22,.23,.29,20);
   eyesPair(bodyGroup,.17,hy+.065,hz+.15,.037);
   const beak=b(bodyGroup,k==='terrorbird'?horn:gold,0,hy-.07,hz+.40,k==='terrorbird'?.20:.15,.095,k==='terrorbird'?.46:.31);
   beak.rotation.x=.11;
   for(let side of [-1,1])b(bodyGroup,shade,side*bodyW,bodyY+.14,.13,.20,.24,.29,12);
  }else{
   const duck=k==='parasaurolophus'||k==='gallimimus',spino=k==='spinosaurus',rex=k==='trex',carno=k==='carnotaurus';
   const w=rex?.36:spino?.22:carno?.29:duck?.17:.20,hh=rex?.34:carno?.29:spino?.20:duck?.17:.21;
   const len=spino?.95:rex?.69:carno?.39:duck?.44:.48;
   // Continuous skull, broad rear cranium and tapered rostrum.
   anatomyLoft(bodyGroup,coat,[[hz-.34,hy,.04,.06],[hz-.23,hy,w*.76,hh*.72],[hz,hy,w,hh],[hz+len*.38,hy-.035,w*.79,hh*.70],[hz+len*.79,hy-.07,w*.55,hh*.42],[hz+len,hy-.08,.035,.035]]);
   anatomyLoft(bodyGroup,duck?horn:shade,[[hz-.19,hy-hh*.56,.03,.02],[hz,hy-hh*.70,w*.80,hh*.32],[hz+len*.38,hy-hh*.66,w*.68,hh*.21],[hz+len*.85,hy-hh*.48,w*.40,hh*.15],[hz+len,hy-hh*.40,.03,.025]],20);
   for(const side of [-1,1]){
    b(bodyGroup,shade,side*w*.77,hy+hh*.40,hz+.035,w*.28,hh*.20,.13,14);
    b(bodyGroup,eye,side*w*.91,hy+hh*.23,hz+.065,.037,.038,.041,12);
    b(bodyGroup,mouth,side*w*.49,hy-.035,hz+len*.75,.024,.022,.038,10);
    if(!duck)for(let i=0;i<6;i++){
     const q=(i+1)/8,xx=side*w*(.72-.36*q),zz=hz+len*q,yy=hy-hh*(.55-.14*q);
     tube(bodyGroup,[xx,yy,zz],[xx,yy-hh*.20,zz+.012],.016,tusk,.003);
    }
   }
  }
  for(let side of [-1,1]){
   const legY=bird?bodyY-.29:bodyY-.35;
   limb(bird?.53:big?.84:.67,bird?.51:big?.77:.64,-bodyL*.26,side,bodyW*.68,big?.22:.15,.24,legY);
  }
  if(!bird){
   for(let side of [-1,1]){const arm=new T.Group();arm.position.set(side*bodyW*.65,hy-.22,bodyL*.62);bodyGroup.add(arm);
    b(arm,coat,0,-.12,.12,.085,.22,.10);
    b(arm,shade,0,-.36,.23,.075,.18,.085);
    for(let i=0;i<2;i++)spike(arm,horn,side*(i?.06:-.06),-.55,.27,.12,-.7,.025);
    arms.push({sh:arm,side});
   }
   const tg=new T.Group();tg.position.set(0,bodyY-.05,-bodyL*.64);bodyGroup.add(tg);
   const tailL=({trex:2.10,spinosaurus:2.25,carnotaurus:1.96,velociraptor:1.65,deinonychus:1.85,gallimimus:1.65,parasaurolophus:1.82}[k]||1.75);
   anatomyLoft(tg,coat,[[-tailL,-.19,.009,.009],[-tailL*.80,-.12,bodyW*.10,bodyW*.14],[-tailL*.52,-.06,bodyW*.24,bodyW*(k==='spinosaurus'?.51:.30)],[-tailL*.25,-.025,bodyW*.40,bodyW*(k==='spinosaurus'?.63:.47)],[0,0,bodyW*.62,bodyW*.67],[.16,0,bodyW*.50,bodyW*.48]],20);
   tail=tg;
  }
  if(k==='parasaurolophus')t(bodyGroup,[0,hy+.1,hz-.05],[0,hy+.72,hz-.47],.09,shade,.025);
  if(k==='carnotaurus')horns(bodyGroup,.22,hy+.23,hz+.12,.28);
  if(k==='spinosaurus'){
   const verts=[],indices=[];
   for(let i=0;i<=24;i++){
    const u=i/24,z=-bodyL*.81+u*bodyL*1.52,base=bodyY+.26,top=base+.14+Math.pow(Math.sin(u*Math.PI),.83)*1.04;
    verts.push(0,base,z,0,top,z);
    if(i<24){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
    if(i%3===0)t(bodyGroup,[0,base-.06,z],[0,top-.015,z],.025,shade,.009);
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
   const membrane=new T.Mesh(geo,new T.MeshStandardMaterial({color:new T.Color(data.coat).multiplyScalar(.75),roughness:.94,side:T.DoubleSide}));membrane.castShadow=true;bodyGroup.add(membrane);
  }
  if(k==='gallimimus'||k==='velociraptor'||k==='deinonychus')for(let side of [-1,1]){
   b(bodyGroup,shade,side*bodyW*.85,bodyY+.24,-.15,.13,.10,.32);
   if(k!=='gallimimus')for(let j=0;j<5;j++)b(bodyGroup,light,side*(bodyW*.78),bodyY+.13,-.45+j*.15,.03,.06,.08,10);
  }
 }else if(humanoid){
  const stone=k==='golem',robot=k==='giantrobot',slender=k==='alien',beastlike=k==='kaiju';
  const ape=k==='gorilla',sloth=k==='giantsloth';
  const shoulder=ape?.78:sloth?.65:slender?.34:beastlike?.70:.53;
  const bodyY=1.65;
  if(stone||robot)box(bodyGroup,shoulder*2.0,1.0,.56,coat,0,bodyY+.02,0,true);
  else b(bodyGroup,coat,0,bodyY,0,shoulder,ape?.78:sloth?.84:.73,ape?.53:sloth?.57:.38,24);
  if(ape||sloth){coat.map=furMaterialTexture;coat.needsUpdate=true;
   b(bodyGroup,shade,0,2.09,-.15,shoulder*.94,.43,.47,20);
   b(bodyGroup,ape?mat(0x353535,.96):shade,0,1.72,.39,shoulder*.72,.51,.22,20);
   for(const side of [-1,1]){b(bodyGroup,coat,side*shoulder*.77,2.05,0,.30,.38,.36,18);if(ape)b(bodyGroup,shade,side*.29,1.94,.53,.32,.26,.13,18);}
   for(let i=0;i<20;i++){const a=i*2.39996;b(bodyGroup,i%4?coat:shade,Math.sin(a)*shoulder*.84,1.22+(i%8)*.13,-.38+Math.cos(a)*.12,sloth?.15:.11,sloth?.24:.13,.12,9);}
  }
  b(bodyGroup,shade,0,1.10,.06,shoulder*.82,.35,.31);
  if(sloth)b(bodyGroup,light,0,1.65,.46,.36,.43,.13);
  for(let side of [-1,1]){
   limb(.63,.56,.05,side,shoulder*.56,stone?.25:slender?.10:.20,.25,1.05);
   const arm=new T.Group();arm.position.set(side*shoulder,2.11,.05);bodyGroup.add(arm);
   if(stone||robot)box(arm,.30,.65,.32,shade,0,-.37,.04,true);
   else if(ape||sloth){
    b(arm,coat,0,-.34,0,ape?.30:.22,.43,.27,20);
    b(arm,coat,0,-.85,.09,ape?.24:.19,.48,.23,18);
    for(let i=0;i<5;i++)b(arm,shade,side*.14,-.40-i*.15,-.09,.10,sloth?.20:.11,.10,8);
   }else b(arm,coat,0,-.40,0,stone?.24:.18,humanoid?.49:.45,.19);
   const hand=b(arm,stone||robot?armor:shade,0,ape||sloth?-1.24:-.90,.16,ape?.25:stone?.25:.21,.23,.19);
   if(ape||sloth)for(let i=0;i<4;i++){const x=(i-1.5)*.10;b(arm,shade,x,-1.37,.25,.065,.105,.10,12);if(sloth&&i<3)t(arm,[x,-1.39,.28],[x,-1.59,.47],.045,tusk,.008);}
   arms.push({sh:arm,side});
  }
  const headY=ape?2.54:sloth?2.52:slender?2.75:2.64,headW=ape?.39:sloth?.34:slender?.40:k==='kaiju'?.40:.32;
  if(robot||stone)box(bodyGroup,.58,.55,.50,shade,0,headY,.13,true);
  else b(bodyGroup,coat,0,headY,.12,headW,slender?.38:.30,slender?.27:.32);
  if(slender){
   for(let side of [-1,1])b(bodyGroup,eye,side*.175,headY+.02,.38,.125,.20,.06,18);
   for(let side of [-1,1])t(bodyGroup,[side*.13,headY+.34,.03],[side*.27,headY+.58,.04],.027,shade,.012);
  }else{
   eyesPair(bodyGroup,headW*.62,headY+.065,.40,stone?.053:.047);
   b(bodyGroup,light,0,headY-.14,.38,headW*.63,.115,.11);
  }
  if(k==='minotaur'){horns(bodyGroup,.28,headY+.18,.09,.43);b(bodyGroup,mouth,0,headY-.23,.48,.20,.11,.13)}
  if(ape||sloth){
   const face=mat(ape?0x302a28:0x93785d,.95),noseM=mat(ape?0x181719:0x4b382b,.87);
   b(bodyGroup,face,0,headY-.02,.35,headW*.90,.28,.20,20);
   b(bodyGroup,face,0,headY-.18,.49,ape?.27:.22,.16,.22,18);
   b(bodyGroup,noseM,0,headY-.09,.66,ape?.15:.115,.09,.075,14);
   for(const side of [-1,1]){
    b(bodyGroup,shade,side*.19,headY+.13,.48,.17,.065,.115,14);
    b(bodyGroup,eye,side*.16,headY+.045,.515,.042,.038,.041,12);
    b(bodyGroup,noseM,side*.065,headY-.10,.71,.039,.029,.024,10);
    if(ape)b(bodyGroup,face,side*.36,headY-.015,.12,.075,.11,.07,12);
   }
   b(bodyGroup,mouth,0,headY-.27,.64,.16,.024,.032,12);
   if(ape)b(bodyGroup,coat,0,headY+.24,.02,.24,.19,.23,16);
  }
  if(stone)for(let i=0;i<10;i++){
   const x=(i%2?1:-1)*(shoulder*.65),y=1.05+(i%5)*.31;
   box(bodyGroup,.23,.28,.21,armor,x,y,.24,true);
  }
  if(robot){
   box(bodyGroup,.47,.26,.08,mtRobotLight(),0,1.80,.335);
   for(let i=-1;i<=1;i++)b(bodyGroup,eye,i*.11,1.8,.38,.036,.045,.020,12);
   for(let side of [-1,1])box(bodyGroup,.13,.32,.13,armor,side*.51,2.29,.02,true);
  }
  if(k==='kaiju'){
   for(let i=0;i<8;i++)spike(bodyGroup,shade,0,1.04+i*.25,-.30,.31+i*.025,-.18,.14);
   const tg=new T.Group();tg.position.set(0,1.04,-.25);bodyGroup.add(tg);
   t(tg,[0,0,0],[0,-.35,-.9],.27,coat,.18);
   t(tg,[0,-.35,-.9],[0,-.54,-1.65],.18,shade,.04);
   tail=tg;
  }
 }
 // Distinct run cycles: heavy creatures swing slowly; nimble creatures gallop or hop.
 lineShadow(root,supersize?1.15:.65);
 function animate(time,speed){
  const effort=clamp(speed/15,0,1.9);
  const hop=bird||theropod||k==='deer'||k==='pegasus';
  bodyGroup.position.y=effort*(hop?Math.abs(Math.sin(time))*.10:Math.sin(time*2)*.035);
  bodyGroup.rotation.z=effort*Math.sin(time)*.019;
  for(const [i,part] of legs.entries()){
   const alternate=i%2===0?0:Math.PI;
   const front=part.front<0?Math.PI*.53:0;
   const phase=time+(quad?alternate+front:alternate);
   const swing=Math.sin(phase);
   part.hip.rotation.x=swing*effort*(quad?.54:.68);
   part.knee.rotation.x=Math.max(0,-swing)*effort*.76;
  }
  for(const [i,part] of arms.entries()){
   part.sh.rotation.x=Math.sin(time+i*Math.PI)*effort*.50;
  }
  if(tail){tail.rotation.y=Math.sin(time*.67)*.11*effort;tail.rotation.x=Math.sin(time*.55)*.07*effort}
  for(const wing of wings)wing.wing.rotation.z=-wing.side*(.08+.15*Math.sin(time*.76)*effort);
 }
 function mtRobotLight(){return mat(0x80bdb4,.25,.3)}
 return withSpeciesLocomotion(data,finishAnimalModel(data,{root,bodyGroup,legs,arms,tail,wings,trunk,extraHeads,animate}));
}


function makeExtendedBeast(data){
 const rig=buildUnscaledBeast(data);
 // Also reseat the metre-sized kaiju: their original meshes extended below ground.
 const heightM=SPECIES_HEIGHT_M[data.kind];
 return normalizeSubjectHeight(rig,rig.bodyGroup,heightM);
}

// Surface details belong to the original anatomical meshes and joints.
// The previous generic decoration pass used fixed coordinates unrelated to
// the species' dimensions, producing detached toes, ears, manes and wings.
function finishAnimalModel(data,rig){return rig;}

// Continuous curved digit, attached directly to its actual foot joint.
function addGroundedDigits(parent,material,footX,footY,footZ,width,height,length,count,reach=.30){
 for(let i=0;i<count;i++){
  const x=footX+((i+.5)/count-.5)*width*1.28;
  const z=footZ+length*.62;
  tube(parent,[x,footY,z],[x,footY-height*.20,footZ+length*(1+reach)],Math.min(width/count*.36,height*.38),material,Math.min(width/count*.12,height*.13));
 }
}
function makeWildBoar(data){
 const root=new T.Group(),body=new T.Group();root.add(body);root.scale.setScalar(1.16);
 const coat=mat(0x73543f,.98),dark=mat(0x41352f,.99),muzzle=mat(0x967a67,.97),nose=mat(0xaf9382,.94),
 eyeMat=mat(0x211d1a,.25),tusk=mat(0xefe2c2,.5),hoof=mat(0x2c2925,.95),pink=mat(0x996f5e,.93);
 coat.map=furMaterialTexture;coat.needsUpdate=true;
 const B=(p,m,x,y,z,sx,sy,sz,d=18)=>ball(p,m,x,y,z,sx,sy,sz,d);
 const curved=(points,r,material)=>{
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const o=new T.Mesh(new T.TubeGeometry(path,12,r,7,false),material);o.castShadow=true;body.add(o);return o;
 };
 const legs=[];
 // Deep shoulders, wedge-shaped head, narrow rear.
 B(body,coat,0,1.08,-.11,.48,.45,.93,24);
 B(body,coat,0,1.26,.42,.52,.53,.57,24);
 B(body,coat,0,1.06,.77,.39,.36,.38,22);
 B(body,coat,0,1.08,1.03,.35,.33,.43,24);
 const bridge=B(body,muzzle,0,.94,1.35,.278,.21,.34,22);bridge.rotation.x=-.16;
 B(body,nose,0,.86,1.64,.29,.20,.085,24);
 for(let side of [-1,1]){
  B(body,eyeMat,side*.31,1.26,1.20,.039,.038,.023,12);
  B(body,pink,side*.31,1.27,1.23,.012,.012,.009,8);
  B(body,eyeMat,side*.138,.885,1.727,.070,.057,.021,12);
  // Boar ears are flat triangles; there are no horns.
  const ear=new T.Mesh(new T.ConeGeometry(.156,.30,3),coat);
  ear.position.set(side*.35,1.55,.80);ear.rotation.z=side*.51;ear.rotation.x=-.22;ear.castShadow=true;body.add(ear);
  const inset=B(body,pink,side*.36,1.55,.9,.045,.115,.025,10);inset.rotation.z=side*.44;
  // The characteristic curved UPWARD lower tusks on the outside of the cheeks.
  curved([[side*.26,.80,1.38],[side*.38,.86,1.54],[side*.42,1.045,1.67]],.059,tusk);
  B(body,tusk,side*.42,1.045,1.67,.026,.050,.025,10);
 }
 // Short thick legs with black split hooves.
 for(let front of [-1,1])for(let side of [-1,1]){
  const hip=new T.Group();hip.position.set(side*.335,.82,front*.65);body.add(hip);
  B(hip,coat,0,-.18,0,.20,.27,.21);
  const knee=new T.Group();knee.position.y=-.39;hip.add(knee);
  B(knee,coat,0,-.16,.03,.14,.23,.15);
  B(knee,hoof,0,-.37,.09,.153,.09,.22);
  for(let toe of [-1,1])B(knee,hoof,toe*.071,-.428,.23,.060,.063,.10,10);
  legs.push({hip,knee,front,side});
 }
 // Dark rigid bristles follow the back instead of cartoon horns.
 for(let i=0;i<52;i++){
  const z=.51-(i%13)*.114,x=(Math.floor(i/13)-1.5)*.107;
  const y=1.68-.14*Math.max(0,Math.abs(z+.15));
  const mesh=new T.Mesh(new T.ConeGeometry(.013,.13+(i%4)*.020,5),i%4===0?coat:dark);
  mesh.position.set(x,y,z);mesh.rotation.x=-.34;mesh.rotation.z=x*.5;body.add(mesh);
 }
 curved([[0,1.09,-.97],[0,1.07,-1.19],[.10,1.13,-1.35],[.18,1.23,-1.43]],.033,coat);
 B(body,dark,.18,1.23,-1.44,.06,.09,.08,10);
 lineShadow(root,.8);
 return {root,bodyGroup:body,legs,tail:null,animate(time,speed){
  const eff=clamp(speed/13,0,1.8);
  body.position.y=eff*Math.sin(time*2)*.026;
  body.rotation.x=Math.sin(time)*.011*eff;
  for(let i=0;i<legs.length;i++){
   const l=legs[i],phase=time+(i<2?0:Math.PI)+(i%2?Math.PI*.45:0),w=Math.sin(phase);
   l.hip.rotation.x=w*.54*eff;l.knee.rotation.x=Math.max(0,-w)*.55*eff;
  }
 }};
}


// Individual biomechanical gaits for every race competitor.
// Contemporary animals use observed locomotor families; prehistoric/fantasy gaits are stylized hypotheses.
const GAIT_MAP={
 dog:'canter',cat:'flexGallop',fox:'canter',dodo:'birdRun',rabbit:'bound',greyhound:'flexGallop',
 zebra:'horseGallop',boar:'heavyTrot',ostrich:'birdRun',kangaroo:'kangarooHop',moa:'birdRun',
 giraffe:'horseGallop',horse:'horseGallop',wolf:'canter',giantsloth:'heavyBiped',lion:'flexGallop',
 deer:'pronk',smilodon:'flexGallop',gazelle:'pronk',pronghorn:'horseGallop',tiger:'flexGallop',
 unicorn:'skyGallop',cheetah:'flexGallop',gorilla:'knuckleRun',elephant:'heavyTrot',
 hippo:'heavyTrot',rhino:'heavyTrot',mammoth:'heavyTrot',woollyrhino:'heavyTrot',
 direwolf:'canter',terrorbird:'birdRun',cavebear:'heavyTrot',
 triceratops:'heavyTrot',stegosaurus:'heavyTrot',ankylosaurus:'heavyTrot',
 parasaurolophus:'birdRun',gallimimus:'birdRun',velociraptor:'birdRun',
 deinonychus:'birdRun',carnotaurus:'birdRun',trex:'birdRun',spinosaurus:'birdRun',
 spinetitan:'giantBiped',velka:'giantBiped',dorogan:'giantQuad',
 pegasus:'wingFlight',cerberus:'canter',griffin:'canter',
 minotaur:'heavyBiped',dragon:'heavyTrot',golem:'heavyBiped',
 giantrobot:'mechanicalRun',alien:'springRun',kaiju:'heavyBiped'
};
const GAIT_LABELS={
 kangarooHop:'両後脚で跳躍',bound:'前後の脚をそろえて跳躍',pronk:'4本脚で跳ねる',
 birdRun:'二足で交互に疾走',horseGallop:'四足のギャロップ',flexGallop:'背中をしならせた疾走',
 canter:'四足で駆ける',heavyTrot:'重量級の踏み込み',heavyBiped:'重い二足歩行',
 knuckleRun:'腕で体を支える走り',mechanicalRun:'機械の脚で走る',springRun:'軽い跳躍走',
 giantBiped:'巨体の二足踏み込み',giantQuad:'巨体の四足踏み込み',skyGallop:'離陸・空中疾走・飛び去り',wingFlight:'助走・羽ばたき飛行・着地'
};
function animalGaitRate(kind,speed){
 // Contact phase advances by ground distance / species stride length.
 if(KAIJU_SPECS[kind]){const spec=KAIJU_SPECS[kind];return (spec.form==='quad'?Math.PI/2:Math.PI)*Math.max(0,speed)/spec.strideM;}
 if(kind==='pegasus'||kind==='unicorn')return 2.7+clamp(speed,0,38)*.10;
 const gait=GAIT_MAP[kind]||'canter';
 const clamped=clamp(speed,0,45);
 const stride={
  kangarooHop:1.58,bound:1.75,pronk:1.6,birdRun:2.7,
  horseGallop:2.04,flexGallop:2.18,canter:2.10,
  heavyTrot:1.38,heavyBiped:1.28,knuckleRun:1.58,
  mechanicalRun:1.61,springRun:2.23
 }[gait]||2.0;
 return (1.65+clamped*0.28)*stride;
}

// Species-specific performance accents run ON TOP of anatomically distinct gaits.
// Every one of the 53 models gets its own 3D action, not a shared randomized wobble.
// These are stylized character performances, not claims about real animal biology.
const RIVAL_TEMPERAMENT={"greyhound":"race","cheetah":"race","gallimimus":"race","unicorn":"race","pegasus":"race","giantrobot":"race","rabbit":"flee","gazelle":"flee","pronghorn":"flee","dodo":"flee","moa":"flee","deer":"flee","dog":"play","giantsloth":"bluff","giraffe":"bluff","parasaurolophus":"bluff","cat":"guard","zebra":"guard","horse":"guard","gorilla":"guard","elephant":"guard","mammoth":"guard","ostrich":"guard","stegosaurus":"guard","ankylosaurus":"guard","boar":"charge","rhino":"charge","woollyrhino":"charge","triceratops":"charge","carnotaurus":"charge","minotaur":"charge","kaiju":"charge","dorogan":"charge","fox":"ambush","lion":"ambush","tiger":"ambush","smilodon":"ambush","velociraptor":"ambush","deinonychus":"ambush","griffin":"ambush","wolf":"hunt","direwolf":"hunt","hippo":"hunt","terrorbird":"hunt","cavebear":"hunt","trex":"hunt","spinosaurus":"hunt","cerberus":"hunt","kangaroo":"hunt","dragon":"ranged","alien":"ranged","spinetitan":"ranged","velka":"ranged","golem":"ranged"};
const MEME_ATTACKS={"zebra":["kick",3,0.23,0.12,1.9],"ostrich":["peck",4,0.18,0.07,2.2],"wolf":["bite",3,0.26,0.09,1.8],"lion":["pounce",1,0.4,0.13,2.3],"smilodon":["bite",1,0.4,0.13,2.2],"tiger":["swipe",1,0.4,0.13,2.1],"gorilla":["slap",4,0.22,0.1,2.2],"elephant":["trunk",1,0.37,0.16,2.8],"hippo":["clamp",2,0.4,0.17,2.6],"rhino":["horn",1,0.46,0.17,2.6],"terrorbird":["peck",4,0.19,0.09,2.4],"cavebear":["swipe",3,0.27,0.12,2.4],"triceratops":["horn",1,0.46,0.18,2.8],"stegosaurus":["tail",3,0.26,0.11,2.8],"ankylosaurus":["shock",1,0.38,0.15,3],"velociraptor":["pounce",1,0.4,0.13,2],"deinonychus":["kick",1,0.4,0.13,2.2],"trex":["gulp",2,0.38,0.19,3],"cerberus":["bite",3,0.22,0.1,2.5],"griffin":["grab",1,0.4,0.13,2.6],"minotaur":["throw",1,0.46,0.16,2.5],"dragon":["flame",2,0.38,0.13,3.7],"alien":["ufo",2,0.4,0.09,3.2],"kaiju":["stomp",1,0.46,0.16,3.6],"spinetitan":["beam",2,0.44,0.13,4.2],"dorogan":["burrow",1,0.46,0.16,3.8],"cat":["catSwipe",5,0.15,0.055,1.6],"fox":["bite",1,0.4,0.13,1.8],"boar":["horn",1,0.46,0.16,2.2],"horse":["kick",1,0.25,0.11,2.2],"mammoth":["trunk",1,0.41,0.15,3],"woollyrhino":["ram",1,0.46,0.16,2.5],"direwolf":["pack",3,0.27,0.09,2.2],"carnotaurus":["horn",1,0.46,0.16,2.5],"spinosaurus":["clamp",2,0.41,0.15,3],"golem":["shock",1,0.48,0.15,3.5],"velka":["whirl",3,0.25,0.1,3.2]};
function memeAttackPose(kind,rig){
 const spec=MEME_ATTACKS[kind],e=rig.memeElapsed??-1;if(!spec||e<.24)return;
 const [type,count,interval]=spec,beat=(e-.24)/interval,index=Math.floor(beat);
 if(index>=count)return;
 const p=Math.sin(Math.PI*(beat-index)),body=rig.bodyGroup,tail=rig.tail;
 const side=rig.memeSide||-1;
 if(type==='tug'||type==='bite'||type==='clamp'||type==='gulp'||type==='pack'){
  body.rotation.y+=side*.62*p;body.rotation.x+=.20*p;
  if(rig.jaw)rig.jaw.rotation.x=.58*p;
  if(type==='tug'||type==='clamp')body.rotation.z+=side*.18*Math.sin(beat*Math.PI*2);
  if(kind==='cerberus')for(const h of rig.extraHeads||[])h.group.rotation.y=side*.62*p;
 }
 else if(type==='catSwipe'||type==='trip'||type==='lowkick'||type==='dropkick'){
  const limbs=(rig.legs||[]).filter(l=>type==='catSwipe'||type==='trip'?l.front>0:type==='lowkick'||l.front<0||rig.legs.length===2);
  for(const [i,l] of limbs.entries())if(i%2===index%2||type==='dropkick'){l.hip.rotation.x-=1.2*p;l.knee.rotation.x+=.45*p;}
  body.rotation.y+=side*.50*p;
  if(type==='dropkick'){body.position.y+=.58*p/Math.max(.01,rig.root.scale.y);body.rotation.x-=.38*p;}
 }
 else if(type==='hug'||type==='throw'||type==='hammer'||type==='rocketPunch'){
  for(const [i,a] of (rig.arms||[]).entries())if(a.sh){a.sh.rotation.x-=1.35*p*(type==='hug'||i%2===index%2?1:.3);}
  body.rotation.y+=side*.50*p;body.rotation.x+=type==='hammer'?.35*p:-.15*p;
 }
 else if(type==='stomp'){body.position.y+=.27*p/Math.max(.01,rig.root.scale.y);for(const l of rig.legs||[])if(l.side===side){l.hip.rotation.x-=.60*p;l.knee.rotation.x+=.32*p;}}
 else if(type==='gust'||type==='grab'){for(const w of rig.wings||[])w.wing.rotation.z+=w.side*1.05*p;body.rotation.y+=side*.35*p;if(type==='grab')body.position.y+=.34*p/Math.max(.01,rig.root.scale.y);}
 else if(type==='burrow'){body.position.y-=.45*p/Math.max(.01,rig.root.scale.y);body.rotation.x+=.30*p;}
 else if(type==='whirl'||type==='ram'){body.rotation.y+=side*.75*p;body.rotation.z+=side*.19*p;}
 else if(type==='ufo'||type==='magic'||type==='sonic'){body.rotation.y+=side*.40*p;body.rotation.x-=.22*p;for(const a of rig.arms||[])if(a.sh)a.sh.rotation.x-=.6*p;}
 else if(type==='neck'&&rig.neck){rig.neck.rotation.z=-side*1.12*p;rig.neck.rotation.x=.32*p;}
 else if(type==='trunk'&&rig.trunk){rig.trunk.rotation.z=-side*1.5*p;rig.trunk.rotation.x=-.40*p;}
 else if(type==='tail'||type==='shock'){if(tail){tail.rotation.y=side*1.38*p;tail.rotation.x=.48*p;}body.rotation.z+=side*.14*p;}
 else if(type==='kick'){for(const leg of rig.legs||[])if(leg.front<0||kind==='deinonychus'){leg.hip.rotation.x+=1.0*p;leg.knee.rotation.x-=.65*p;}body.rotation.y+=side*.55*p;}
 else if(type==='slap'||type==='swipe'){const arms=rig.arms||[],limbs=arms.length?arms.map(x=>x.sh):(rig.legs||[]).filter(x=>x.front>0).map(x=>x.hip);for(const [i,l] of limbs.entries())if(l){l.rotation.x-=1.05*p*(i%2===index%2?1:.35);}body.rotation.y+=side*.40*p;}
 else if(type==='pounce'){body.position.y+=.36*p/Math.max(.01,rig.root.scale.y);body.rotation.x-=.40*p;body.rotation.y+=side*.32*p;}
 else if(type==='peck'){body.rotation.x+=.57*p;body.rotation.y+=side*.30*p;}
 else if(type==='pull'){body.rotation.z+=side*.35*p;for(const a of rig.arms||[])if(a.sh)a.sh.rotation.x-=.8*p;}
 else {body.rotation.x-=.28*p;body.rotation.y+=side*.48*p;if(kind==='cerberus')for(const h of rig.extraHeads||[])h.group.rotation.y=side*.52*p;}
}
function speciesMotion(kind,rig,phase,effort){
 const body=rig.bodyGroup,legs=rig.legs||[],arms=rig.arms||[],tail=rig.tail,wings=rig.wings||[];
 // Exaggerate every species-specific signature without altering race physics.
  const a=Math.min(1.85,effort*1.48),s=Math.sin(phase),c=Math.cos(phase);
 const f=Math.sin(phase*2.3),g=Math.cos(phase*1.3),q=Math.sin(phase*.43);
 const yaw=(n)=>{body.rotation.y+=n*a};
 const roll=(n)=>{body.rotation.z+=n*a};
 const pitch=(n)=>{body.rotation.x+=n*a};
 const bounce=(n)=>{body.position.y+=Math.max(0,n)*a*1.24};
 const tailWag=(n)=>{if(tail)tail.rotation.y+=n*a};
 const tailPitch=(n)=>{if(tail)tail.rotation.x+=n*a};
 const armSwing=(n)=>{for(const [i,p] of arms.entries())if(p.sh)p.sh.rotation.x+=(i%2?-1:1)*n*a};
 const wingFlap=(n)=>{for(const p of wings)p.wing.rotation.z+=p.side*n*a};
 switch(kind){
  case 'dog':          roll(.10*f);if(tail){tail.rotation.z=phase*4.5;tail.rotation.y=.83*Math.sin(phase*5.8)*Math.min(1,a);}break; // happy tail & excited zig
  case 'cat': pitch(-.31*c);body.scale.z*=1-.24*Math.max(0,s);body.scale.y*=1+.32*Math.max(0,s);tailWag(.74*f);if(tail)tail.rotation.x=-.85;roll(.23*Math.sin(phase*.65));yaw(.42*Math.sin(phase*.65));break;
  case 'fox': pitch(.54*Math.sin(phase*.55));tailWag(.55*g);bounce(.28*Math.max(0,Math.sin(phase*.55)));break;
  case 'dodo': roll(.39*s);pitch(.29*f);bounce(.18*(1+f));wingFlap(.95*f);break;
  case 'rabbit': pitch(.34*c);bounce(.23*Math.max(0,s));legs.forEach(p=>{if(p.front<0)p.knee.rotation.x+=.50*a*Math.max(0,s)});break;
  case 'greyhound': pitch(-.12*s);body.scale.z*=1+.38*c;body.scale.y*=1-.14*c;tailWag(.22*g);break;
  case 'zebra': yaw(.15*f);pitch(-.28*Math.max(0,c));for(const leg of legs)if(leg.front<0){leg.hip.rotation.x+=.85*Math.max(0,f)*a;leg.knee.rotation.x-=.42*Math.max(0,f)*a;}tailWag(.52*f);break;
  case 'boar': pitch(-.30*Math.abs(s));roll(.16*f);tailWag(.30*s);break;
  case 'ostrich': pitch(.48*Math.max(0,f));roll(.18*g);bounce(.12*(1+c));break;
  case 'kangaroo': pitch(.18*s);tailPitch(-.55*c);tailWag(.23*g);break;
  case 'giraffe': if(rig.neck){rig.neck.rotation.x=.48*Math.sin(phase*.85)*Math.min(1,a);rig.neck.rotation.z=.42*Math.sin(phase*.55)*Math.min(1,a);}tailWag(.40*f);break;
  case 'moa': pitch(.27*c);bounce(.55*Math.max(0,s));roll(.16*Math.sin(phase*.8));break;
  case 'horse': pitch(-.47*Math.max(0,Math.sin(phase*.45)));for(const leg of legs)if(leg.front>0)leg.hip.rotation.x-=.5*Math.max(0,Math.sin(phase*.45))*a;tailWag(.35*f);break;
  case 'wolf': pitch(-.23*(1+c));body.scale.z*=1+.14*s;tailWag(.33*q);break;
  case 'giantsloth': roll(.24*g);pitch(.22*s);armSwing(.82*Math.sin(phase*1.5));break;
  case 'lion': pitch(-.30*Math.max(0,s));bounce(.30*Math.max(0,c));tailWag(.48*q);break;
  case 'deer': bounce(.34*Math.max(0,s));pitch(.25*c);yaw(.13*c);break;
  case 'smilodon': pitch(-.39*Math.max(0,c));bounce(.25*Math.max(0,s));tailPitch(.26*s);break;
  case 'gazelle': bounce(.62*Math.pow(Math.max(0,s),1.5));pitch(.10*c);break;
  case 'pronghorn': yaw(.43*Math.sin(phase*.93));roll(.18*f);tailWag(.19*s);break;
  case 'tiger': roll(.20*Math.sin(phase*1.7));pitch(-.23*s);tailWag(.50*Math.sin(phase*.72));break;
  case 'unicorn': pitch(-.31*Math.max(0,c));roll(.17*Math.sin(phase*.72));yaw(.11*Math.sin(phase*.49));tailWag(.47*Math.sin(phase*.82));break; // proud head toss
  case 'cheetah': body.scale.z*=1+.48*s;body.scale.y*=1-.15*s;pitch(.18*c);tailWag(.44*g);break;
  case 'gorilla': roll(.21*s);pitch(.18*Math.max(0,c));for(const [i,p] of arms.entries())if(p.sh)p.sh.rotation.x-=.75*Math.max(0,Math.sin(phase*2+i*Math.PI));break;
  case 'elephant': roll(.09*g);if(rig.trunk){rig.trunk.rotation.z=.85*Math.sin(phase*.95);rig.trunk.rotation.x=.32*c;}tailWag(.28*q);break;
  case 'hippo': roll(.26*Math.sin(phase*1.37));bounce(.10*(1+f));pitch(.22*s);break;
  case 'rhino': pitch(-.36*Math.max(0,s));yaw(.19*f);break;
  case 'mammoth': roll(.12*g);if(rig.trunk){rig.trunk.rotation.z=1.03*Math.sin(phase*.7);rig.trunk.rotation.x=.42*c;}pitch(.13*s);break;
  case 'woollyrhino': pitch(-.22*Math.abs(c));roll(.19*f);body.scale.x*=1+.13*Math.abs(f);break;
  case 'direwolf': pitch(-.15*c);body.scale.z*=1+.17*s;tailWag(.48*Math.sin(phase*1.32));break;
  case 'terrorbird': pitch(.56*Math.max(0,f));roll(.13*f);bounce(.10*(1+c));break;
  case 'cavebear': roll(.25*Math.sin(phase*.77));pitch(-.35*Math.max(0,s));for(const p of legs)if(p.front>0)p.hip.rotation.x+=.48*Math.max(0,s)*a;break;
  case 'triceratops': pitch(-.40*Math.max(0,s));roll(.09*Math.sin(phase*.84));tailWag(.19*q);break;
  case 'stegosaurus': roll(.14*g);tailWag(1.05*Math.sin(phase*.83));pitch(.08*f);break;
  case 'ankylosaurus': tailWag(1.20*Math.sin(phase*.63));tailPitch(.56*Math.max(0,c));roll(.16*Math.sin(phase*.63));break;
  case 'parasaurolophus': yaw(.26*Math.sin(phase*.95));pitch(.26*s);tailWag(.20*c);break;
  case 'gallimimus': roll(.23*f);pitch(.27*c);for(const leg of legs)leg.hip.rotation.x+=.32*Math.sin(phase*2.3+(leg.side===1?Math.PI:0))*a;armSwing(.55*f);break;
  case 'velociraptor': yaw(.33*Math.sin(phase*1.1));bounce(.34*Math.max(0,s));tailWag(-.43*s);break;
  case 'deinonychus': pitch(.24*c);armSwing(.61*Math.sin(phase*1.7));bounce(.28*Math.max(0,s));tailWag(.40*Math.sin(phase*.98));break;
  case 'carnotaurus': roll(.12*f);pitch(-.24*Math.max(0,s));armSwing(.96*Math.sin(phase*4));break;
  case 'trex': pitch(-.34*Math.max(0,c));armSwing(1.05*Math.sin(phase*3));tailWag(.28*g);break;
  case 'spinosaurus': roll(.22*Math.sin(phase*.62));pitch(.30*s);tailWag(.54*Math.sin(phase*.57));break;
  case 'pegasus': wingFlap(-.64*Math.sin(phase*.58));pitch(-.20*Math.max(0,s));tailWag(.25*q);break;
  case 'cerberus': yaw(.27*Math.sin(phase*.84));for(const h of rig.extraHeads||[]){h.group.rotation.y=h.side*.35+.48*Math.sin(phase*1.7+h.side);h.group.rotation.x=.19*Math.sin(phase*2.2+h.side);}tailWag(.44*f);break;
  case 'griffin': wingFlap(-.88*Math.sin(phase*.90));bounce(.46*Math.max(0,s));pitch(.40*c);break;
  case 'minotaur': yaw(.19*f);pitch(-.38*Math.max(0,s));armSwing(.55*Math.sin(phase*1.61));break;
  case 'dragon': wingFlap(-.95*Math.sin(phase*.68));bounce(.46*Math.max(0,s));tailWag(.68*Math.sin(phase*.42));break;
  case 'golem': roll(.23*Math.sign(s)*Math.abs(s));bounce(.17*(1+f));armSwing(.45*c);break;
  case 'giantrobot': pitch(.24*Math.sin(phase*1.15));roll(.15*Math.sign(f));armSwing(.80*Math.sign(s));break;
  case 'alien': body.scale.x*=1+.30*Math.sin(phase*1.7);body.scale.y*=1+.23*Math.sin(phase*.81);yaw(.32*f);bounce(.16*Math.max(0,s));break;
  case 'kaiju': roll(.15*Math.sin(phase*.42));pitch(-.23*Math.max(0,s));tailWag(.34*Math.sin(phase*.41));break;
  case 'spinetitan': roll(.16*Math.sin(phase*.34));pitch(.22*Math.sin(phase*.49));tailWag(.21*f);break;
  case 'velka': yaw(.34*Math.sin(phase*1.47));pitch(-.23*s);tailWag(.61*Math.sin(phase*1.34));break;
  case 'dorogan': roll(.14*Math.sin(phase*.36));pitch(.27*c);tailWag(.25*Math.sin(phase*.42));break;
  default:throw Error('Missing 3D signature motion for '+kind);
 }
 memeAttackPose(kind,rig);
 const b=rig.temperamentPose;if(b&&b.amount>0){
  const p=b.amount,side=b.side;
  if(b.mode==='flee'){body.rotation.y-=side*.28*p;body.rotation.x-=.15*p;}
  else if(b.mode==='play'){if(tail)tail.rotation.y+=1.05*Math.sin(phase*4)*p;body.rotation.y+=side*.22*p;}
  else if(b.mode==='bluff'){body.rotation.y+=side*.36*p;if(kind==='giraffe'&&rig.neck)rig.neck.rotation.z=-side*.65*p;else if(kind==='giantsloth'){for(const a of arms)if(a.sh)a.sh.rotation.x-=.80*p;}}
 }
 rig.signatureMotion=kind;
}

function withSpeciesLocomotion(data,rig){
 const kind=data.kind,gait=GAIT_MAP[kind]||'canter';
 const body=rig.bodyGroup,legs=rig.legs||[],arms=rig.arms||[],tail=rig.tail,wings=rig.wings||[],rabbitEars=rig.rabbitEars||[];
 const original=rig.animate,scaleX=body.scale.x,scaleY=body.scale.y,scaleZ=body.scale.z;
 let lastImpact=null;
 rig.gait=gait;rig.gaitLabel=GAIT_LABELS[gait]||'走行';
 rig.animate=function(phase,speed,distance=0){
  // Preserve native wing articulation and accessories before overriding the common leg cycle.
  if(original)original(phase,speed);
  const moving=speed>.18,effort=moving?clamp(speed/11,.18,1.50):0;
  if(!moving){
   body.position.y=0;body.rotation.x=0;body.rotation.y=0;body.rotation.z=0;
   body.scale.x=scaleX;body.scale.y=scaleY;body.scale.z=scaleZ;
   for(const leg of legs){leg.hip.rotation.x=0;leg.knee.rotation.x=0}
   for(const arm of arms)if(arm.sh)arm.sh.rotation.x=0;
   for(const ear of rabbitEars)ear.rotation.x=0;
   if(tail){tail.rotation.x=0;tail.rotation.y=0;tail.rotation.z=0;}
   if(rig.neck){rig.neck.rotation.x=0;rig.neck.rotation.z=0;}
   if(rig.trunk)rig.trunk.rotation.set(0,0,0);
   for(const h of rig.extraHeads||[])h.group.rotation.set(0,0,0);
   if(kind==='kangaroo')for(const arm of arms){if(arm.sh){arm.sh.rotation.y=0;arm.sh.scale.setScalar(1);}}
   lastImpact=null;
   return false;
  }
  const s=Math.sin(phase),cos=Math.cos(phase);
  const lift=Math.pow(Math.max(0,s),1.20);
  const brace=Math.pow(Math.max(0,-s),1.35);
  const isKangaroo=gait==='kangarooHop';
  const isBound=gait==='bound';
  const isPronk=gait==='pronk';
  const biped=['birdRun','heavyBiped','knuckleRun','mechanicalRun','springRun'].includes(gait);
  body.position.y=0;body.rotation.x=0;body.rotation.y=0;body.rotation.z=0;body.scale.x=scaleX;body.scale.y=scaleY;body.scale.z=scaleZ;
  if(isKangaroo){
   // True macropod cycle: paired hind-leg push, ballistic aerial tuck, and
   // two-foot landing. Vertical travel is measured in world metres, not rig units.
   const jump=Math.pow(Math.max(0,Math.sin(phase*.5)),1.45);
   const stance=1-jump,worldScale=Math.max(.0001,rig.root.scale.y);
   const clearance=(1.02*jump*Math.min(1.3,effort)+.012*stance)/worldScale;
   body.position.y=clearance;
   body.rotation.x=(.22*Math.cos(phase*.5)-.12*jump)*effort;
   body.scale.z=scaleZ*(1+.105*Math.cos(phase)*effort);
   for(const leg of legs){
    // Both rear feet are synchronized, unlike a generic alternating run.
    const hind=leg.front<0||legs.length<=2;
    leg.hip.rotation.x=(hind?-.36-1.02*jump+.34*stance:-.20-.36*jump)*effort;
    leg.knee.rotation.x=(hind?.17+1.28*jump:.14+.42*jump)*effort;
   }
   for(const arm of arms)if(arm.sh){
     const elapsed=rig.boxingElapsed??-1;
     const beat=(elapsed-.25)/.18, index=Math.floor(beat), local=beat-index;
     const active=elapsed>=.25&&index>=0&&index<8;
     const strike=active&&arm.side===(index%2===0?-1:1)?Math.sin(Math.PI*local):0;
     const guard=elapsed>=0?.55:0;
     arm.sh.rotation.x=(-.18-.28*jump)*effort-guard-1.05*strike;
     arm.sh.rotation.y=(rig.boxingSide||-1)*1.48*strike;
     arm.sh.scale.setScalar(1+.23*strike);
     if(active)body.rotation.y=(rig.boxingSide||-1)*.25+.13*Math.sin(beat*Math.PI);
    }
   if(tail){
    tail.rotation.x=(.38*stance-.52*jump+.12*Math.cos(phase*.5))*effort;
    tail.rotation.y=.18*Math.sin(phase*.25)*effort;
   }
  }else if(isBound){
   // Rabbit: physically visible airborne phase, paired hind-foot push and
   // forward-reaching forefeet, then crouched ground contact.
   const jump=Math.pow(Math.max(0,Math.sin(phase)),1.06);
   const compression=Math.pow(Math.max(0,-Math.sin(phase)),.85);
   const worldScale=Math.max(.0001,rig.root.scale.y);
   body.position.y=.76*jump*Math.min(1.22,effort)/worldScale;
   body.rotation.x=(-.29*Math.cos(phase)+.10*compression)*Math.min(1.1,effort);
   body.scale.z=scaleZ*(1+.18*jump-.11*compression);
   body.scale.y=scaleY*(1-.11*compression);
   for(const leg of legs){
    const hind=leg.front<0||legs.length===2;
    leg.hip.rotation.x=(hind?(-.45-1.05*jump+.42*compression):(.26+.75*jump-.28*compression))*effort;
    leg.knee.rotation.x=(hind?(.35+1.14*jump):(.10+.62*jump))*effort;
   }
   for(const [i,ear] of rabbitEars.entries()){
    ear.rotation.x=(-.42*jump+.23*compression)*effort;
    ear.rotation.z=(i%2?1:-1)*(.12+.075*compression);
   }
   if(tail)tail.rotation.x=(.22*Math.cos(phase)-.19*jump)*effort;
  }else if(isPronk){
   // Deer and gazelles move with synchronized suspended leaps, not a flat trot.
   const worldScale=Math.max(.0001,rig.root.scale.y);
   body.position.y=.31*lift*Math.min(1.2,effort)/worldScale;
   body.rotation.x=.068*cos*effort;
   for(const leg of legs){leg.hip.rotation.x=(-.20-.49*lift)*effort;leg.knee.rotation.x=(.16+.64*lift)*effort}
   if(tail)tail.rotation.y=.12*s*effort;
  }else if(gait==='skyGallop'){
    // Unicorn takes off into an exaggerated suspended aerial gallop.
    // Only the visual pose flies; the official 100m distance is unchanged.
    const up=clamp((distance-8)/22,0,1);
    const flight=up*up*(3-2*up);
    rig.flight=flight;
    const scale=Math.max(.0001,rig.root.scale.y);
    const spring=Math.pow(Math.max(0,Math.sin(phase*.53)),1.5);
    const climb=(5.8+Math.max(0,Math.min(distance,100)-30)*.055)*flight;
    body.position.y=(climb+1.05*spring*(1-flight*.52))/scale;
    body.rotation.x=(-.19*flight+.16*Math.cos(phase*.53))*Math.min(1.1,effort);
    body.rotation.z=.17*Math.sin(phase*.31)*flight;
    body.rotation.y=.12*Math.sin(phase*.39)*flight;
    body.scale.z=scaleZ*(1+.11*Math.cos(phase*.53)*Math.min(1.1,effort));
    for(const leg of legs){
     const lead=leg.front>0,step=Math.sin(phase*.80+(lead?1.5:0)+(leg.side>0?.28:0));
     leg.hip.rotation.x=(step*.58-(lead?.16:.38)*flight)*effort;
     leg.knee.rotation.x=(.14+Math.max(0,-step)*.64+flight*.25)*effort;
    }
    for(const {wing,side} of wings){
     const flap=Math.sin(phase*.92);
     wing.rotation.z=-side*(.17+flight*(.30+.78*flap));
     wing.rotation.x=flight*.12*Math.sin(phase*.92-.9);
     wing.rotation.y=side*(.08+.09*Math.cos(phase*.92))*flight;
    }
    if(tail){tail.rotation.y=.36*Math.sin(phase*.56)*effort;tail.rotation.x=.18*Math.cos(phase*.53)*effort}
   }else if(gait==='wingFlight'){
   // Pegasus takes off after the approach and NEVER lands within the race.
   // Keep flapping beyond 100m while the animal recedes over the horizon.
   const up=clamp((distance-7)/14,0,1);
   const flight=up*up*(3-2*up);
   rig.flight=flight;
   const heightScale=Math.max(.0001,rig.root.scale.y);
   const bob=.35*Math.sin(phase*1.2)*flight;
   // Steady climb from takeoff to 100m, rather than skimming a metre above the track.
   const climb=(6.5+Math.max(0,Math.min(100,distance)-21)*.11)*flight;
   body.position.y=(climb+bob)/heightScale;
   body.rotation.x=(-.10*flight+.025*cos)*effort;
   body.rotation.z=.025*Math.sin(phase*.6)*flight;
   for(const [i,leg] of legs.entries()){
    const beat=Math.sin(phase+(leg.front>0?Math.PI*.72:0)+(leg.side>0?.34:0));
    leg.hip.rotation.x=mix(beat*.61,-.31+(leg.front>0?.24:0),flight)*effort;
    leg.knee.rotation.x=mix(Math.max(0,-beat)*.7,.68,flight)*effort;
   }
   for(const wing of wings){
    const flap=Math.sin(phase*.92);
    wing.wing.rotation.z=-wing.side*(.17+flight*(.30+.78*flap));
    wing.wing.rotation.x=flight*.12*Math.sin(phase*.92-.9);
    wing.wing.rotation.y=wing.side*(.08+.09*Math.cos(phase*.92))*flight;
   }
   if(tail){tail.rotation.x=.08*Math.sin(phase*.5);tail.rotation.y=.14*Math.sin(phase*.48)}
  }else if(gait==='flexGallop'){
   // Cheetahs/felines and racing greyhounds stretch and gather the spine at speed.
   body.position.y=(.13*Math.max(0,Math.sin(phase*2))-.015*brace)*effort/Math.max(.0001,rig.root.scale.y);
   body.scale.z=scaleZ*(1+.10*Math.sin(phase)*effort);
   body.rotation.x=.085*cos*effort;
   for(const leg of legs){
    const hind=leg.front<0||legs.length===2;
    const wave=Math.sin(phase+(hind?0:Math.PI*.78)+(leg.side===1?.28:0));
    leg.hip.rotation.x=(.63*wave+(hind?.14:-.05))*effort;
    leg.knee.rotation.x=(Math.max(0,-wave)*.83)*effort;
   }
   if(tail)tail.rotation.y=.17*Math.sin(phase*.55)*effort;
  }else if(gait==='horseGallop'||gait==='canter'){
   const gallop=gait==='horseGallop';
   body.position.y=(gallop?.11:.055)*Math.max(0,Math.sin(phase*2))*Math.min(1.15,effort)/Math.max(.0001,rig.root.scale.y);
   body.rotation.x=(gallop?.048:.038)*cos*effort;
   for(const leg of legs){
    const front=leg.front>0,side=leg.side||1;
    const offset=front?(side===1?1.82:2.35):(side===1?.36:0);
    const step=Math.sin(phase+offset);
    leg.hip.rotation.x=(gallop?.66:.57)*step*effort;
    leg.knee.rotation.x=Math.max(0,-step)*(.66+.12*(gallop?1:0))*effort;
   }
   if(tail){tail.rotation.y=.14*Math.sin(phase*.7)*effort;tail.rotation.x=.035*cos*effort}
  }else if(gait==='heavyTrot'){
   // Mammoths/elephants and other massive animals stay grounded, with deliberate weight transfer.
   body.position.y=.012*Math.abs(Math.sin(phase*2))*Math.min(1,effort);
   body.rotation.z=.031*Math.sin(phase)*Math.min(1,effort);
   body.rotation.x=.015*cos*effort;
   for(const leg of legs){
    const right=leg.side===1,front=leg.front>0;
    const diag=(right!==front)?Math.PI:0;
    const wave=Math.sin(phase+diag);
    leg.hip.rotation.x=.37*wave*effort;
    leg.knee.rotation.x=.42*Math.max(0,-wave)*effort;
   }
   if(tail)tail.rotation.y=.07*s*effort;
  }else if(gait==='giantBiped'||gait==='giantQuad'){
   const quad=gait==='giantQuad',load=Math.min(1,effort);
   body.position.y=.016*Math.abs(cos)*load;
   body.rotation.z=(quad?.02:.035)*s*load;
   body.rotation.x=.015*cos*load;
   for(const [i,leg] of legs.entries()){
    const w=Math.sin(phase+(quad?(leg.front>0?Math.PI:0)+(leg.side>0?Math.PI:0):i*Math.PI));
    leg.hip.rotation.x=w*(quad?.27:.39)*load;
    leg.knee.rotation.x=Math.max(0,-w)*(quad?.27:.39)*load;
   }
   for(const [i,arm] of arms.entries())if(arm.sh)arm.sh.rotation.x=-.17*Math.sin(phase+i*Math.PI)*load;
   if(tail){tail.rotation.y=.075*Math.sin(phase*.5)*load;tail.rotation.x=.035*cos*load}
  }else if(gait==='knuckleRun'){
   // Gorillas travel with bent knees and long weight-bearing forearms.
   body.position.y=.012*Math.abs(s)*effort;
   body.rotation.x=-.24*Math.min(1,effort);
   body.rotation.z=.045*s*effort;
   for(const [i,leg] of legs.entries()){
    const w=Math.sin(phase+i*Math.PI);
    leg.hip.rotation.x=w*.46*effort;
    leg.knee.rotation.x=Math.max(0,-w)*.55*effort;
   }
   for(const [i,arm] of arms.entries()){
    const w=Math.sin(phase+i*Math.PI);
    if(arm.sh)arm.sh.rotation.x=(.28+w*.58)*effort;
   }
  }else if(biped){
   const heavy=gait==='heavyBiped'||gait==='mechanicalRun';
   const stride=heavy?.40:.66;
   body.position.y=(gait==='springRun'?.24*lift*effort:(heavy?.013:.035)*Math.abs(Math.cos(phase))*effort)/Math.max(.0001,rig.root.scale.y);
   body.rotation.x=(gait==='springRun'?.10:.040)*cos*effort;
   body.rotation.z=.035*s*effort;
   for(const [i,leg] of legs.entries()){
    const w=Math.sin(phase+i*Math.PI);
    leg.hip.rotation.x=w*stride*effort;
    leg.knee.rotation.x=Math.max(0,-w)*(heavy?.49:.73)*effort;
   }
   for(const [i,arm] of arms.entries())if(arm.sh)arm.sh.rotation.x=-.46*Math.sin(phase+i*Math.PI)*effort;
   if(tail){tail.rotation.y=.13*s*effort;tail.rotation.x=-.045*cos*effort}
  }
  speciesMotion(kind,rig,phase,effort);
  // Stabilize articulated hooves for equids and other four-legged ungulates. Static
  // normalization alone cannot compensate for the articulated knee/hip swing.
  // Sample only the four hoof assemblies, not tails, manes or other ornaments.
  // Throttle the expensive bounds sampling on low-end Android GPUs.
  if(['horse','zebra','gazelle','pronghorn','deer','giraffe'].includes(kind)&&legs.length>=4&&rig.root.visible){
   const contact=rig.userDataHoofContact||(rig.userDataHoofContact={lastPhase:-999,offset:0});
   if(phase-contact.lastPhase>.18||phase<contact.lastPhase){
    contact.lastPhase=phase;
    // The gait pose is reset at the start of every frame. Sample before
    // adding the correction to avoid feedback from the previous contact.
    rig.root.updateMatrixWorld(true);
    let minSole=Infinity;
    for(const leg of legs){
     const hoof=leg.knee||leg.hip;
     if(!hoof)continue;
     const b=new T.Box3().setFromObject(hoof);
     if(Number.isFinite(b.min.y))minSole=Math.min(minSole,b.min.y);
    }
    if(Number.isFinite(minSole)){
     // World-space correction, limited to prevent snapping and ground penetration.
     const desired=clamp((rig.root.position.y-minSole)/Math.max(.001,rig.root.getWorldScale(new T.Vector3()).y),-.14,.14);
     contact.offset=clamp(contact.offset*.45+desired*.55,-.14,.14);
    }
   }
   body.position.y+=contact.offset;
  }
  // A landing event is generated from foot/ground contact, not from arbitrary distance.
  const beats=isKangaroo||isBound||isPronk?1:gait==='heavyTrot'||gait==='giantBiped'?2:gait==='giantQuad'?4:biped?2:4;
  const shift=isKangaroo?0:isBound||isPronk?Math.PI:0;
  const impactIndex=Math.floor((phase+shift)*beats/(Math.PI*2));
  if(lastImpact===null){lastImpact=impactIndex;return false}
  const landed=impactIndex>lastImpact;lastImpact=impactIndex;
  if(isKangaroo)return landed&&body.position.y<.04;
  if(isBound||isPronk)return landed&&body.position.y<.06;
  return (gait==='wingFlight'||gait==='skyGallop')&&rig.flight>.35?false:landed;
 };
 return rig;
}

// 3D player and opponent are rebuilt on customization / opponent changes.
let human=makeHuman(save.avatar);human.root.position.set(humanX,.13,0);scene.add(human.root);
let opponent=makeExtendedBeast(animals[clamp(save.chosen,0,animals.length-1)]);opponent.root.position.set(animalX,.13,0);scene.add(opponent.root);
const sharedMaterials=new Set(Object.values(m));
function disposeModel(root){
 root.traverse(o=>{if(!o.isMesh)return;if(o.geometry?.dispose&&!sharedModelGeometries.has(o.geometry))o.geometry.dispose();
 const ms=Array.isArray(o.material)?o.material:[o.material];
 for(const material of ms){if(material&&!sharedMaterials.has(material)&&material.dispose)material.dispose()}
 });
}
let humanRebuildScheduled=false,humanRebuildRevision=0,humanRebuildQueued=false;
function flushHumanRebuild(){
 if(!humanRebuildScheduled)return false;
 // Keep the pending flag until the replacement is successfully attached.
 // A failed preview must be retried before the next race starts.
 ++humanRebuildRevision;humanRebuildQueued=false;
 const next=makeHuman(save.avatar);
 next.root.position.set(humanX,.13,0);
 scene.add(next.root);
 humanRebuildScheduled=false;
 const old=human.root;human=next;scene.remove(old);disposeModel(old);
 return true;
}
function refreshHuman(){
 if(humanRebuildScheduled&&humanRebuildQueued)return;
 humanRebuildScheduled=true;humanRebuildQueued=true;
 const revision=++humanRebuildRevision;
 setTimeout(()=>requestAnimationFrame(()=>{
  if(revision!==humanRebuildRevision)return;
  humanRebuildQueued=false;
  if(!humanRebuildScheduled||mode==='race')return;
  try{flushHumanRebuild()}catch(error){console.warn('Avatar preview rebuild failed',error)}
 }),45);
}
let loadedOpponentIndex=save.chosen;
function refreshOpponent(){
 // Construct the replacement before disposing the active opponent.
 // A failed model allocation must not leave a missing rival or stale race rig.
 const index=save.chosen;
 try{
  const replacement=makeExtendedBeast(animals[index]);
  replacement.root.position.set(animalX,.13,0);
  scene.add(replacement.root);
  const old=opponent.root;
  opponent=replacement;loadedOpponentIndex=index;
  scene.remove(old);disposeModel(old);
 }catch(error){
  console.warn('Opponent model preparation failed',error);
  return false;
 }
 refreshMenu();return true;
}
// Subtle footstep puffs, with pooled 3D meshes.
const dust=[],dustMat=new T.MeshBasicMaterial({color:0xcdb8a3,transparent:true,opacity:.22,depthWrite:false});for(let i=0;i<38;i++){const p=new T.Mesh(sphereGeometry(8),dustMat.clone());p.visible=false;scene.add(p);dust.push({mesh:p,life:0,max:1})}let dustCursor=0;
 // Race scuffs are faint track-level motion marks; unlike neon speed lines they remain grounded.
 const scuffs=[],scuffGeo=new T.PlaneGeometry(.07,.48);
 for(let i=0;i<18;i++){
  const mesh=new T.Mesh(scuffGeo,new T.MeshBasicMaterial({color:0xe3d5c1,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
  mesh.rotation.x=-Math.PI/2;mesh.visible=false;scene.add(mesh);scuffs.push({mesh,life:0,max:.30});
 }
 let scuffCursor=0;
 function markFootfall(x,z,speed,side){
  if(speed<2)return;
  const puff=scuffs[scuffCursor++%scuffs.length];
  puff.life=puff.max=.19+Math.random()*.11;
  puff.mesh.visible=true;
  puff.mesh.position.set(x+(side==='L'?.19:-.19),.166,z-.40);
  puff.mesh.scale.set(.72+Math.random()*.3,.6+Math.min(.9,speed/15),1);
  puff.mesh.material.opacity=.13;
 }
function kickDust(x,z,speed){if(speed<2)return;const p=dust[dustCursor++%dust.length];p.life=.4+Math.random()*.2;p.max=p.life;p.mesh.visible=true;p.mesh.position.set(x+Math.random()*.4-.2,.13,z-0.5);p.mesh.scale.set(.2,.09,.33);p.mesh.material.opacity=.23}
// Fixed-size particle pool: no per-frame geometry or material allocations.
const memeFx=[],memeFxGeo=sphereGeometry(7);
for(let i=0;i<32;i++){
 const mesh=new T.Mesh(memeFxGeo,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,color:0xffffff}));
 mesh.visible=false;scene.add(mesh);memeFx.push({mesh,life:0,max:1,vx:0,vy:0,vz:0,expand:0});
}
let memeFxCursor=0;
const MEME_FX_COLORS={magic:0xffe3a1,gust:0xdce9ed,sonic:0xc3c9d5,ufo:0xa9eac7,rocketPunch:0xe6ae72,whirl:0xe0d7cc,pack:0x9c9b93,stomp:0xcbb18d,flame:0xff9c50,beam:0x8bc3f0,pull:0x96d5ac,shock:0xd2bd99,steam:0xe5e3de,snow:0xc4dcf1,fur:0x9d7b56,rocket:0xe6ae72,wind:0xd4e2df,stone:0x8d8b83,afterimage:0xadb7ba,call:0xe4d0ad,burrow:0xa68a69};
function emitMemeFx(type,x,z,tx=x,tz=z){
 const colors=MEME_FX_COLORS,color=colors[type]||0xe2d1b1;
 const projectile=['flame','beam','pull','magic','sonic','gust','ufo','rocketPunch'].includes(type),ground=['shock','burrow','stone','stomp','lowkick','trip'].includes(type);
 for(let i=0;i<(projectile?6:4);i++){
  const p=memeFx[memeFxCursor++%memeFx.length],m=p.mesh;
  p.life=p.max=projectile?.32:.38+Math.random()*.15;
  m.visible=true;m.material.color.setHex(color);m.material.opacity=.45;
  m.position.set(x+(Math.random()-.5)*.45,ground?.19:type==='snow'?1.5:1.1,z+(Math.random()-.5)*.45);
  m.scale.setScalar(projectile?.18:.12+Math.random()*.13);
  p.vx=projectile?(tx-x)*3+(Math.random()-.5): (Math.random()-.5)*3.2;
  p.vz=projectile?(tz-z)*3+(Math.random()-.5): (Math.random()-.5)*3;
  p.vy=ground?.08:type==='snow'?.25:.65+Math.random();
  p.expand=ground?3.5:1.3;
 }
}
// Low-cost hit effects: reusable geometry and materials, no render-time mesh creation.
const hitFxPool=[],hitFxGeos={ring:new T.TorusGeometry(1,.035,5,36),slash:new T.TorusGeometry(1,.045,5,24,Math.PI*.72),spark:new T.SphereGeometry(1,7,5),ray:new T.CylinderGeometry(.018,.018,1,6)};
for(const [kind,geo] of Object.entries(hitFxGeos))for(let i=0;i<(kind==='spark'?24:kind==='ring'?8:kind==='slash'?8:4);i++){
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,blending:kind==='spark'||kind==='ray'?T.AdditiveBlending:T.NormalBlending}));mesh.visible=false;mesh.renderOrder=4;scene.add(mesh);hitFxPool.push({kind,mesh,life:0,max:1,vx:0,vy:0,vz:0,growth:0});
}
function resetHitFx(){for(const p of hitFxPool){p.life=0;p.mesh.visible=false;}}
function hitFx(kind,color,x,y,z,life,sx,sy,sz,rx=0,ry=0,rz=0,vx=0,vy=0,vz=0,growth=0){
 let p=hitFxPool.find(q=>q.kind===kind&&q.life<=0);if(!p)p=hitFxPool.filter(q=>q.kind===kind).reduce((a,b)=>a.life<b.life?a:b);
 Object.assign(p,{life,max:life,vx,vy,vz,growth});const m=p.mesh;m.visible=true;m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.set(sx,sy,sz);m.material.color.setHex(color);m.material.opacity=.85;return m;
}
function drawHitImpact(r,type,category){
 const side=r.hitMotion?.side||1;
 const ground=category==='crush',fire=category==='burn',energy=category==='lift'||type==='beam',claw=['catSwipe','swipe','bite','pounce','pack','peck'].includes(type);
 // Anchor impacts to the current customized rig rather than an arbitrary
 // world height. The player can have a different height or body posture.
 const hitNode=category==='limp'?(human.legs[side>0?0:1]?.knee||human.torso):type==='peck'?human.head:human.torso;
 const point=hitNode.getWorldPosition(new T.Vector3());
 const x=ground?r.lateral:point.x,z=ground?r.humanD:point.z,y=ground?.20:Math.max(.24,point.y+(category==='limp'?-.06:.17));
 const color=fire?0xff9c45:energy?0x8ee5fa:ground?0xdcc7a4:claw?0xe6eef2:0xffdb9c;
 if(ground){
  for(let i=0;i<2;i++)hitFx('ring',color,x,.19+i*.025,z,.52-i*.1,.38+i*.24,.38+i*.24,.38+i*.24,-Math.PI/2,0,0,0,0,0,3.8);
 }else if(claw){
  for(let i=0;i<3;i++)hitFx('slash',color,x+side*.10,y+(i-1)*.20,z+.02,.26,.52,.52,.40,0,side*.72,side*(.45+i*.18),side*.75,.15,0,.8);
 }else{
  hitFx('ring',color,x,y,z,.28,.35,.35,.35,0,side*Math.PI/2,0,0,.1,0,3.1);
  if(energy)hitFx('ring',0xc4f5ff,x,.25,z,.55,.57,.57,.57,-Math.PI/2,0,0,0,1.2,0,.5);
 }
 for(let i=0;i<(mobile?7:11);i++){const a=i*2.39996,rad=1.5+(i%4)*.65;
  hitFx('spark',i%3===0?0xfff2d9:color,x,y,z,.22+(i%4)*.05,.026,.034,.060,0,a,0,Math.cos(a)*rad,ground?.45+(i%3)*.26:.6+(i%4)*.38,Math.sin(a)*rad,-1.2);
 }
 if(fire)for(let i=0;i<5;i++)hitFx('spark',i%2?0xe76a36:0xffbf64,x+(i-2)*.11,.65+i*.13,z,.55,.095,.17,.095,0,0,0,side*.28,.9+i*.12,0,1.2);
 if(energy&&type==='beam'){const a=new T.Vector3(r.enemyLateral,1.3,r.enemyD),b=new T.Vector3(x,y,z),dir=b.clone().sub(a);if(dir.length()>.05){const m=hitFx('ray',0xa9f4ff,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,.15,3,dir.length(),3);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());}}
}
function updateHitEffects(dt){
 for(const p of hitFxPool)if(p.life>0){p.life=Math.max(0,p.life-dt);const m=p.mesh;m.visible=p.life>0&&mode==='race'&&race?.phase==='running';m.material.opacity=.85*Math.pow(p.life/p.max,.68);m.position.x+=p.vx*dt;m.position.y+=p.vy*dt;m.position.z+=p.vz*dt;m.scale.multiplyScalar(Math.max(.2,1+p.growth*dt));}
}
const clock=new T.Clock();let mode='menu',race=null,camSpin=0,cameraTarget=new T.Vector3(0,1.5,3),camPos=new T.Vector3(-5.8,3.1,9.2),sceneTime=0,sfx=true,lastHUD=0,raceName='';
let ceremonyStage=null;
const initResize=()=>{
 const w=window.innerWidth,h=window.innerHeight;camera.aspect=w/h;camera.fov=w<h?59:52;camera.updateProjectionMatrix();
 if(ceremonyStage){
  const slot=$('result3DWindow'),cw=Math.max(300,slot.clientWidth||340),ch=Math.max(169,slot.clientHeight||192);
  ceremonyStage.camera.aspect=cw/ch;ceremonyStage.camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.4,devicePixelRatio||1));renderer.setSize(cw,ch,false);
 }else renderer.setSize(w,h,false);
};addEventListener('resize',initResize);initResize();

let audioCtx,noiseBuffer,ambient=null,lastRivalImpact=-1;
function audioSystem(){
 if(!sfx)return null;
 try{
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  if(!noiseBuffer){
   const rate=audioCtx.sampleRate;
   noiseBuffer=audioCtx.createBuffer(1,Math.max(1,rate*2),rate);
   const samples=noiseBuffer.getChannelData(0);let seed=615031;
   for(let i=0;i<samples.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    samples[i]=(seed/2147483648-1)*.82;
   }
  }
  return audioCtx;
 }catch(err){return null}
}
function soundTone(frequency,length=.12,type='sine',volume=.04,delay=0,toFreq=0){
 const ctx=audioSystem();if(!ctx)return;
 const start=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(Math.max(20,frequency),start);
 if(toFreq>0)osc.frequency.exponentialRampToValueAtTime(Math.max(20,toFreq),start+length);
 gain.gain.setValueAtTime(.0001,start);
 gain.gain.exponentialRampToValueAtTime(Math.max(.0003,volume),start+.008);
 gain.gain.exponentialRampToValueAtTime(.0001,start+length);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+length+.025);
}
function soundNoise(duration=.13,volume=.07,low=140,high=1600,delay=0,pan=0){
 const ctx=audioSystem();if(!ctx)return;
 const start=ctx.currentTime+delay;
 const source=ctx.createBufferSource();source.buffer=noiseBuffer;source.loop=false;
 const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=Math.max(20,low);
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.max(low+20,high);
 const gain=ctx.createGain();
 gain.gain.setValueAtTime(.0001,start);
 gain.gain.exponentialRampToValueAtTime(Math.max(.0003,volume),start+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
 source.connect(hp);hp.connect(lp);lp.connect(gain);
 if(typeof ctx.createStereoPanner==='function'){
  const stereo=ctx.createStereoPanner();stereo.pan.value=clamp(pan,-1,1);
  gain.connect(stereo);stereo.connect(ctx.destination);
 }else gain.connect(ctx.destination);
 source.start(start,Math.random()*1.2,duration+.018);
 source.stop(start+duration+.020);
}
function beep(freq=450,dur=.1,type='sine',gain=.04){
 soundTone(freq,dur,type,Math.min(.065,gain*.68));
}
function footstep(speed=5,side='L'){
 if(!sfx)return;
 const power=clamp(speed/15,.22,1),pan=side==='L'?-0.18:.18;
 soundNoise(.09,.047+.025*power,155,1200,0,pan);
 soundTone(112+power*31,.105,'sine',.033+.018*power,0,51+power*15);
}
function animalFootstep(kind,speed){
 if(!sfx)return;
 const giant=['boar','elephant','mammoth','rhino','woollyrhino','hippo','trex','spinosaurus','triceratops','dragon','golem','giantrobot','kaiju','spinetitan','velka','dorogan'].includes(kind);
 const heavy=['lion','tiger','gorilla','horse','carnotaurus','cavebear','minotaur'].includes(kind);
 const power=clamp(speed/24,.34,1);
 const vol=giant?.14:heavy?.085:.055;
 soundNoise(giant?.24:heavy?.16:.105,vol*(.60+.4*power),giant?45:110,giant?620:1300,0,.18);
 soundTone(giant?48:heavy?68:104,giant?.28:.13,'sine',giant?.082:heavy?.052:.032,0,giant?32:heavy?44:70);
 if(giant&&navigator.vibrate&&mode==='race'&&race?.enemyD-race?.humanD<15)navigator.vibrate(6);
}

/* Recorded wildlife calls; Wikimedia Commons source files are credited in the game.
   Fictional and extinct creatures continue to use original synthesized voices. */
const recordedVoices={
 boar:{file:'Boar.Grwls(1).ogg',begin:.15,length:2.4},
 cat:{file:'Meow.ogg',begin:0,length:.9},
 dog:{file:'Dog.ogg',begin:1.0,length:2.2},
 greyhound:{file:'Dog.ogg',begin:1.0,length:2.2},
 lion:{file:'Lion_raring-sound1TamilNadu178.ogg',begin:0,length:2.5},
 wolf:{file:'Wolf_howls.ogg',begin:.3,length:2.8},
 horse:{file:'Wiehern.ogg',begin:0,length:2.3},
 elephant:{file:'Elephant_voice_-_trumpeting.ogg',begin:0,length:1.4}
};
const loadedCalls={};
function prefetchVoice(kind){
 const entry=recordedVoices[kind];
 if(!entry||loadedCalls[entry.file])return;
 const url='https://commons.wikimedia.org/wiki/Special:Redirect/file/'+encodeURIComponent(entry.file);
 try{
  const media=new Audio(url);
  media.preload='auto';media.volume=.12;
  loadedCalls[entry.file]=media;
  media.load();
 }catch(err){console.warn('Voice preload',err)}
}
let voiceStopTimer=null;
function playRecordedVoice(kind){
 const data=recordedVoices[kind];if(!data)return false;
 prefetchVoice(kind);
 const player=loadedCalls[data.file];
 if(!player||player.readyState<2)return false;
 try{
  if(voiceStopTimer){clearTimeout(voiceStopTimer);voiceStopTimer=null}
  player.pause();player.currentTime=Math.min(data.begin,Math.max(0,(player.duration||9)-1));
  player.volume=.22;
  const activeRace=race;const promise=player.play();if(promise?.catch)promise.catch(e=>{if(sfx&&race===activeRace&&mode==='race'&&race?.phase==='running')synthesizeCreatureCall(kind);});
  voiceStopTimer=setTimeout(()=>{player.pause();voiceStopTimer=null},data.length*1000);
  return true;
 }catch(err){console.warn('Recorded voice',err);return false}
}

function animalCall(kind){
 if(!sfx)return;
 if(playRecordedVoice(kind))return;
 synthesizeCreatureCall(kind);
}
// Distinct original synthetic calls, including quiet species and fictional creatures.
const CREATURE_VOICES={"dog":["bark",155],"cat":["meow",530],"fox":["yip",630],"dodo":["cluck",270],"rabbit":["squeak",860],"greyhound":["bark",205],"zebra":["whinny",420],"boar":["grunt",112],"ostrich":["boom",92],"kangaroo":["grunt",210],"moa":["boom",73],"horse":["whinny",340],"wolf":["howl",270],"giantsloth":["grunt",80],"lion":["roar",99],"deer":["bleat",350],"smilodon":["roar",87],"gazelle":["bleat",480],"pronghorn":["snort",255],"tiger":["roar",115],"unicorn":["whinny",510],"cheetah":["chirp",720],"gorilla":["hoot",135],"elephant":["trumpet",310],"hippo":["grunt",65],"rhino":["snort",100],"mammoth":["trumpet",180],"woollyrhino":["snort",75],"direwolf":["howl",170],"terrorbird":["screech",410],"cavebear":["roar",76],"triceratops":["boom",81],"stegosaurus":["grunt",95],"ankylosaurus":["snort",67],"parasaurolophus":["horn",155],"gallimimus":["chirp",550],"velociraptor":["screech",690],"deinonychus":["screech",490],"carnotaurus":["roar",140],"trex":["roar",59],"spinosaurus":["roar",82],"pegasus":["whinny",390],"cerberus":["bark",105],"griffin":["screech",750],"minotaur":["grunt",105],"dragon":["roar",72],"golem":["rumble",49],"giantrobot":["robot",190],"alien":["alien",440],"kaiju":["roar",48],"spinetitan":["rumble",53],"velka":["screech",240],"dorogan":["rumble",43],"giraffe":["hum",125]};
function synthesizeCreatureCall(kind){
 if(!sfx)return;
 const [style,f]=CREATURE_VOICES[kind]||['grunt',130];
 const tone=(hz,len,type='triangle',v=.036,at=0,to=hz)=>soundTone(hz,len,type,Math.min(.047,v),at,to);
 const noise=(len,v,lo,hi,at=0)=>soundNoise(len,Math.min(.043,v),lo,hi,at);
 switch(style){
 case 'bark':for(let i=0;i<3;i++){const at=i*.19;noise(.12,.033,180,1350,at);tone(f*1.4,.14,'sawtooth',.040,at,f*.65);tone(f*2.9,.09,'triangle',.024,at,f*1.2);}break;
 case 'meow':tone(f*.72,.42,'triangle',.043,0,f*1.25);tone(f*1.2,.38,'sine',.027,.25,f*.65);noise(.22,.012,600,2100,.25);break;
 case 'yip':case 'chirp':for(let i=0;i<3;i++){tone(f,.13,'sine',.038,i*.16,f*(i===2?.65:1.5));tone(f*.63,.10,'triangle',.022,i*.16,f);}break;
 case 'squeak':tone(f,.17,'sine',.036,0,f*1.4);tone(f*1.15,.13,'triangle',.024,.17,f*.65);break;
 case 'cluck':for(let i=0;i<4;i++){tone(f,.10,'triangle',.038,i*.12,f*.65);noise(.07,.023,300,1600,i*.12);}break;
 case 'whinny':tone(f,.48,'triangle',.046,0,f*1.75);for(let i=0;i<4;i++)tone(f*(1.1-i*.12),.14,'sawtooth',.027,.37+i*.13,f*.6);break;
 case 'howl':tone(f*.65,.38,'triangle',.036,0,f);tone(f,.83,'sine',.042,.30,f*.82);tone(f*2,.76,'triangle',.019,.32,f*1.6);break;
 case 'bleat':for(let i=0;i<3;i++)tone(f*(1-i*.07),.19,'triangle',.04,i*.14,f*.72);break;
 case 'grunt':case 'snort':for(let i=0;i<2;i++){noise(.23,.04,50,850,i*.25);tone(f,.24,'sawtooth',.033,i*.25,f*.65);}break;
 case 'boom':tone(f,.68,'sine',.047,0,f*.69);tone(f*2,.45,'triangle',.026,.07,f);break;
 case 'roar':noise(.57,.043,65,1350);tone(f*1.4,.63,'sawtooth',.046,0,f*.70);tone(f*2.1,.47,'triangle',.033,.08,f);break;
 case 'hoot':for(let i=0;i<3;i++){tone(f,.22,'triangle',.040,i*.23,f*1.4);noise(.12,.023,75,700,i*.23);}break;
 case 'trumpet':tone(f,.48,'sawtooth',.046,0,f*1.8);tone(f*2,.39,'triangle',.03,.05,f*1.2);tone(f*1.3,.35,'sawtooth',.038,.4,f*.72);break;
 case 'screech':tone(f*.8,.27,'sawtooth',.038,0,f*1.7);tone(f*1.6,.36,'triangle',.037,.22,f*.7);noise(.30,.03,400,2500,.12);break;
 case 'horn':tone(f,.62,'triangle',.046,0,f*.95);tone(f*2,.60,'sawtooth',.023,0,f*1.9);break;
 case 'rumble':noise(.7,.043,30,350);tone(f,.70,'sawtooth',.041,0,f*.70);break;
 case 'robot':for(let i=0;i<3;i++)tone(f*(1+i*.38),.15,'square',.025,i*.17,f*1.4);break;
 case 'alien':tone(f,.34,'sine',.035,0,f*2.1);tone(f*1.7,.35,'triangle',.028,.29,f*.52);break;
 case 'hum':tone(f,.65,'triangle',.039,0,f*.90);tone(f*2,.52,'sine',.022,.06,f*1.8);break;
 }
}
function rivalVocal(r,kind,force=false){
 if(!sfx||r.phase!=='running')return;
 if(r.time<(r.nextVoiceAt??.55))return;
 animalCall(kind);r.nextVoiceAt=r.time+(force?2.3:2.8);
}

function effect(name){
 if(!sfx)return;
 if(name==='start'){
  // Clean, original 3-2-1-GO cue: three short countdown pips resolve into one long higher chime.
  soundTone(1046.5,.68,'triangle',.080,0,1318.5);
  soundTone(1568,.57,'sine',.028,.035,1568);
 }else if(name==='burst'){
  soundNoise(.83,.078,420,5500);
  soundTone(170,.61,'sawtooth',.052,0,410);
  soundTone(95,.42,'sine',.058,0,56);
  navigator.vibrate?.([22,15,34]);
 }else if(name==='victory'){
  [392,493.88,587.33,783.99].forEach((f,i)=>soundTone(f,.25+(i===3?.26:0),'triangle',.041,i*.13));
  soundNoise(.48,.028,1700,6800,.20);
 }else if(name==='defeat'){
  soundTone(294,.32,'triangle',.041,0,234);
  soundTone(196,.47,'sine',.041,.19,144);
 }else if(name==='count'){
  soundTone(740,.115,'triangle',.072,0,740);
  soundTone(1110,.100,'sine',.017,0,1110);
 }else if(name==='ready'){
  soundTone(740,.10,'triangle',.026,0,950);
 }else if(name==='jump'){
  soundNoise(.16,.045,390,2200);
  soundTone(300,.20,'sine',.038,0,480);
 }else if(name==='bump'){
  soundNoise(.20,.11,75,1050);
  soundTone(88,.23,'sine',.068,0,45);
 }
}
function startAmbience(){
 if(!sfx||ambient)return;const ctx=audioSystem();if(!ctx)return;
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 src.buffer=noiseBuffer;src.loop=true;filter.type='bandpass';filter.frequency.value=570;filter.Q.value=.38;
 gain.gain.setValueAtTime(.0001,ctx.currentTime);
 gain.gain.linearRampToValueAtTime(.005,ctx.currentTime+.6);
 src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start();
 ambient={src,gain}; 
}
function stopAmbience(){
 if(!ambient)return;
 const {src,gain}=ambient;ambient=null;
 try{const ctx=audioCtx;gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(.0001,ctx.currentTime,.10);src.stop(ctx.currentTime+.42)}catch(e){}
}
function showScreen(mo){if(mo!=='race'){resetHitFx();human.skeleton.rotation.set(0,0,0);human.skeleton.position.y=0;human.root.position.y=.13;}if(mo!=='beasts')releaseCatalogPreview();if(mo!=='race'){if(ceremonyStage)endCeremonyStage();clearResultSession();stopAmbience();if(voiceStopTimer){clearTimeout(voiceStopTimer);voiceStopTimer=null}for(const player of Object.values(loadedCalls))if(!player.paused)player.pause()}mode=mo;document.body.classList.remove('menu-mode','race-mode','custom-mode','train-mode','beasts-mode');document.body.classList.add(mo+'-mode');['menu','custom','train','beasts'].forEach(x=>$(x+'Screen').classList.toggle('active',x===mo));$('bottomNav').classList.toggle('gone',mo==='race');document.querySelectorAll('[data-screen]').forEach(b=>b.classList.toggle('active',b.dataset.screen===mo));$('raceHUD').style.display=mo==='race'?'flex':'none';$('raceControls').style.display=mo==='race'?'block':'none';$('resultOverlay').style.display='none';if(mo!=='race'){$('countdown').style.display='none';human.root.position.z=0;opponent.root.position.z=0;human.root.position.x=humanX;opponent.root.position.x=animalX;human.root.rotation.y=0;opponent.root.rotation.y=0;$('raceMsg').style.display='none';$('raceBanner').textContent='';}else {$('raceBanner').textContent='100m走'}if(mo==='train'){motionPreviewStart=sceneTime;renderTraining();const screen=$('trainScreen');screen.classList.remove('train-preview-only');const preview=screen.querySelector('.panelHead button[aria-expanded]');if(preview){preview.textContent='3D確認';preview.setAttribute('aria-expanded','false');}}if(mo==='custom'){$('customScreen').classList.remove('previewOnly');studioShowFull=false;camSpin=0;renderCustom();}if(mo==='beasts')renderBeasts();refreshMenu()}
const cost=(id)=>{const level=save.stats[id]||1;return Math.round(40+12*(level-1)+2.6*Math.pow(level-1,2))};
const unlocked=(i)=>!!animals[i]&&(animals[i].id==='giraffe'||animals[i].group==='怪獣'||i===0||i<=save.unlockedStage||save.won.includes(animals[i-1].id));
// Opponent-specific race briefing uses the same pace profiles as the physics.
// Show the actual personal best for this opponent, not the global best.
function rivalRaceBrief(a){
 const gait=GAIT_MAP[a.kind]||'canter';
 if(a.kind==='pegasus'||gait==='wingFlight')return '空中の相手は接触で止められません。交互タップと終盤スパートを重視';
 if(a.profile==='heavy'||gait==='giantQuad'||gait==='heavyTrot')return '重量級は出足が遅く終盤に伸びます。序盤にリードを確保';
 if(a.profile==='sprinter'||gait==='flexGallop')return '序盤から加速する短距離型。左右交互で素早く最高速へ';
 if(a.profile==='hopper'||gait==='kangarooHop'||gait==='bound')return '跳躍のリズムで速度が変化。接触のタイミングに注意';
 if(a.profile==='late')return '後半加速型。前半のリードとスパート温存が重要';
 if(gait==='birdRun'||gait==='giantBiped')return '二足走行で安定したペース。交互タップで走路を維持';
 return '交互タップで加速、左連打で接近、右連打はコース外に注意';
}
function refreshMenu(){let x=animals[save.chosen]||animals[0];if(mode!=='race')prefetchVoice(x.kind);$('bestDisplay').textContent=save.best==null?'--':save.best.toFixed(2)+'秒';$('winDisplay').textContent=save.won.length+' / '+animals.length;$('raceCount').textContent=save.races||0;$('coinDisplay').textContent=Math.floor(save.money).toLocaleString();$('nextName').textContent=x.name;$('nextSub').textContent=x.group+' / '+(GAIT_LABELS[GAIT_MAP[x.kind]]||'走行')+' / '+x.sub;$('nextSpeed').textContent='ゲーム内 '+x.kph+' km/h';$('nextBar').style.width=Math.min(100,x.kph/230*100).toFixed(1)+'%';const win=save.won.includes(x.id);const pb=Number(save.bestByBeast?.[x.id]);const pbText=Number.isFinite(pb)&&pb>0?' / 対戦自己ベスト '+pb.toFixed(2)+'秒':'';$('nextDescription').textContent='第'+(save.chosen+1)+' / '+animals.length+'戦 ・ '+(win?'勝利済み':'勝つと次を解放')+pbText+'。攻略: '+rivalRaceBrief(x);$('startBtn').textContent='▶ '+x.name+'と100m走'}
// Looping three-slot motion picker. Only unlocked rewards are selectable.
function availableChannelMotions(k,stats){
 return [{id:'auto',name:'自動',detail:'レベル連動'},{id:'normal',name:'通常',detail:'基本動作'},...MOTION_BOOK[k].map((name,i)=>({id:k+':'+(i+1)*5,name,detail:'Lv.'+(i+1)*5})).filter(x=>validMotionChoice(x.id,stats)===x.id)];
}
function motionWrap(index,length){return ((index%length)+length)%length}
let motionPreviewStart=0;
function installTrainingLayout(){
 if(document.getElementById('trainingCompactStyle'))return;
 const style=document.createElement('style');style.id='trainingCompactStyle';style.textContent=`
 #trainScreen .panel{gap:7px;padding:12px;background:rgba(18,29,35,.97);width:clamp(330px,43vw,490px)}
 #trainScreen .panelHead .eyebrow,#trainScreen .panel>.hint{display:none}
 #trainScreen .panelHead h2{font-size:21px;margin:0;letter-spacing:0}
 #trainScreen .panelHead{gap:6px;flex-wrap:wrap}
 #trainScreen .panelHead button{min-height:44px;padding:8px 12px;font-size:12px}
 #trainScreen #trainList{gap:7px;padding:0 2px 4px 0}
 #trainScreen .trainitem{padding:9px 10px;background:#21343d;border:1px solid #77929b50;border-radius:12px;flex-shrink:0}
 #trainScreen .trainstat{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}
 #trainScreen .trainstat strong{font-size:15px;color:#f3f6f6}
 #trainScreen .trainlv{font-size:19px;font-weight:900;color:#deebae;font-variant-numeric:tabular-nums;white-space:nowrap}
 #trainScreen .trainlv small{font-size:11px;font-weight:600;color:#bdc8c8}
 #trainScreen .trainupgrade{min-height:44px;min-width:100px;padding:5px 10px;font-size:13px;line-height:1.2;box-shadow:none;background:#dce9ad;color:#1c2b24;white-space:nowrap}
 #trainScreen .trainupgrade span{display:block;font-size:11px;font-weight:650;margin-top:2px}
 #trainScreen .trainupgrade:disabled{background:#45545a;color:#d0d8da;opacity:1}
 #trainScreen .trainLine{margin:5px 0;height:4px}
 #trainScreen .trainmeta{display:flex;justify-content:space-between;gap:6px;font-size:11px;color:#d3dfe1;line-height:1.4}
 #trainScreen .trainmotionlabel{font-size:12px;font-weight:800;color:#f0f3ee;margin:6px 0 3px}
 #trainScreen [data-channel-wheel]{display:grid;grid-template-columns:46px minmax(0,1fr) 46px;gap:5px;align-items:stretch;touch-action:pan-y;user-select:none}
 #trainScreen [data-step]{min-height:46px;padding:0;font-size:24px;line-height:1;color:#fff;background:#405861;border:1px solid #9db4bd55;box-shadow:none;border-radius:9px;touch-action:manipulation}
 #trainScreen [data-channel-select]{box-sizing:border-box;width:100%;min-width:0;min-height:46px;color:#f5f7f6;background:#12252e;border:1px solid #88a2a9;border-radius:9px;padding:5px 6px;font-size:14px;font-weight:800;touch-action:manipulation}
 #trainScreen [data-channel-select] option{color:#f5f7f6;background:#12252e}
 #trainScreen .trainhelp{font-size:11px;color:#d0dedf;padding:3px 2px;line-height:1.4}
 #trainScreen.train-preview-only #trainList{display:none}
 #trainScreen.train-preview-only .panel{top:auto;height:auto;min-height:0;bottom:calc(env(safe-area-inset-bottom) + 70px)}
 @media(max-width:680px) and (orientation:portrait){
 #trainScreen .panel{left:7px;right:7px;width:auto;top:calc(env(safe-area-inset-top) + 51px);bottom:calc(env(safe-area-inset-bottom) + 66px);height:auto;max-height:none;padding:10px 8px}
 #trainScreen.train-preview-only .panel{top:auto;height:auto}
 }
 @media(orientation:landscape) and (max-height:540px){#trainScreen .panel{width:clamp(300px,48vw,440px);top:52px;bottom:8px}#trainScreen.train-preview-only .panel{top:auto;bottom:8px}}
 `;
 document.head.appendChild(style);
 const screen=$('trainScreen'),head=screen.querySelector('.panelHead'),back=head.querySelector('[data-back]');
 const title=head.querySelector('h2');if(title)title.textContent='育成・走り方';
 const preview=document.createElement('button');preview.type='button';preview.className='btn secondary';preview.textContent='3D確認';preview.setAttribute('aria-expanded','false');
 preview.addEventListener('click',()=>{const on=screen.classList.toggle('train-preview-only');preview.textContent=on?'育成に戻る':'3D確認';preview.setAttribute('aria-expanded',String(on));});
 head.insertBefore(preview,back);
}
function renderTraining(){
 installTrainingLayout();
 const el=$('trainList'),scroll=el.scrollTop;
 save.motionLoadout=normalizeMotionLoadout(save.motionLoadout,save.stats,save.motionChoice);
 const names={speed:'脚力',power:'爆発力',stamina:'持久力',technique:'フォーム'};
 const cards=training.map(item=>{
  const id=item.id,level=save.stats[id]||1,need=cost(id),max=level>=50,can=save.money>=need&&!max,next=Math.min(50,(Math.floor(level/5)+1)*5);
  const opts=availableChannelMotions(id,save.stats);
  const choices=opts.map(x=>`<option value="${x.id}" ${save.motionLoadout[id]===x.id?'selected':''}>${x.id==='auto'?'自動（レベル連動）':x.id==='normal'?'通常':x.detail+' '+x.name}</option>`).join('');
  return `<section class="trainitem"><header><div class="trainstat"><strong>${names[id]}</strong><span class="trainlv"><small>Lv.</small>${level}</span></div><button type="button" class="trainupgrade" data-train="${id}" ${can?'':'disabled'}>${max?'MAX':can?'＋ 強化':'資金不足'}${max?'':'<span>'+need.toLocaleString()+' G</span>'}</button></header><div class="trainLine"><i style="width:${Math.min(100,level*2)}%"></i></div><div class="trainmeta"><span>${item.gain}</span><span>${max?'全10種解放':'次の解放 Lv.'+next}</span></div><div class="trainmotionlabel">走り方（${MOTION_PARTS[id]}）</div><div data-channel-wheel="${id}" role="group" aria-label="${names[id]}の走り方"><button type="button" data-step="-1" aria-label="前の走り方">‹</button><select data-channel-select aria-label="${names[id]}の走り方">${choices}</select><button type="button" data-step="1" aria-label="次の走り方">›</button></div></section>`;
 }).join('');
 el.innerHTML='<div class="trainhelp">左右の矢印で切替・中央タップで一覧。4項目を同時装備し、自動保存。組み合わせと育成比率で性能が変化。</div><div class="trainhelp" id="runningBuildSummary">'+runningBuildLabel()+'</div>'+cards;el.scrollTop=scroll;
 el.querySelectorAll('[data-channel-wheel]').forEach(wheel=>{
  const k=wheel.dataset.channelWheel,options=availableChannelMotions(k,save.stats),select=wheel.querySelector('[data-channel-select]');
  let index=Math.max(0,options.findIndex(x=>x.id===save.motionLoadout[k]));
  function equip(i){index=motionWrap(i,options.length);const id=options[index].id;if(save.motionLoadout[k]!==id){save.motionLoadout[k]=id;save.motionChoice='auto';motionPreviewStart=sceneTime;store();}select.value=id;const summary=$('runningBuildSummary');if(summary)summary.textContent=runningBuildLabel();}
  wheel.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>equip(index+Number(b.dataset.step))));
  select.addEventListener('change',()=>{const i=options.findIndex(x=>x.id===select.value);if(i>=0)equip(i);else select.value=options[index].id;});
  // A native list opens immediately on the centre; arrow buttons loop without scrolling the page.
  wheel.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<Math.abs(e.deltaY)&&!e.shiftKey)return;e.preventDefault();equip(index+Math.sign(e.deltaX||e.deltaY));},{passive:false});
 });
 el.querySelectorAll('[data-train]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.train,n=cost(id);if(save.money<n||save.stats[id]>=50)return;save.money-=n;save.stats[id]++;if(save.stats[id]%5===0){motionPreviewStart=sceneTime;}store();beep(670,.09,'triangle',.055);renderTraining();refreshMenu();}));
}

// Catalog uses the race's actual 3D model factory, but never changes the race opponent.
let catalogIndex=-1,catalogAngle=.68,catalogPitch=.12,catalogDirty=true,catalogLastFrame=0,catalogRig=null,catalogRigIndex=-1,catalogStage=null,catalogTarget=null,catalogPointer=null;
function catalogKnown(i){
 const a=animals[i];return !!a&&(i===0||save.won.includes(a.id)||Object.prototype.hasOwnProperty.call(save.bestByBeast||{},a.id)||(save.encountered||[]).includes(a.id));
}
function rememberEncounter(i){
 const a=animals[i];if(!a)return;
 if(!Array.isArray(save.encountered))save.encountered=[];
 if(!save.encountered.includes(a.id)){save.encountered.push(a.id);store();}
}
function releaseCatalogPreview(){
 if(catalogRig){catalogRig.root.removeFromParent();disposeModel(catalogRig.root);catalogRig=null;}
 catalogRigIndex=-1;catalogDirty=true;catalogPointer=null;
 if(catalogTarget){catalogTarget.dispose();catalogTarget=null;}
}
function catalogScene(){
 if(!catalogStage){
  const stage=new T.Scene();stage.background=new T.Color(0x263b48);
  stage.add(new T.HemisphereLight(0xd8e2eb,0x51473d,.85));
  const key=new T.DirectionalLight(0xffe8d1,1.10);key.position.set(4,7,5);stage.add(key);
  const rimLight=new T.DirectionalLight(0xb9dbff,.48);rimLight.position.set(-4,3,-4);stage.add(rimLight);
  catalogStage={scene:stage,camera:new T.PerspectiveCamera(38,1,.01,1000),mask:new T.MeshBasicMaterial({color:0x101b25})};
 }
 return catalogStage;
}
function catalogPixels(rig,canvas,angle,known){
 const stage=catalogScene(),w=canvas.width,h=canvas.height,cam=stage.camera;
 if(!catalogTarget){catalogTarget=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false});}
 else if(catalogTarget.width!==w||catalogTarget.height!==h)catalogTarget.setSize(w,h);
 catalogTarget.texture.encoding=T.sRGBEncoding;
 const prior={target:renderer.getRenderTarget(),viewport:renderer.getViewport(new T.Vector4()),scissor:renderer.getScissor(new T.Vector4()),test:renderer.getScissorTest(),shadow:renderer.shadowMap.enabled,auto:renderer.autoClear,clear:renderer.getClearColor(new T.Color()),alpha:renderer.getClearAlpha()};
 try{
  stage.scene.add(rig.root);rig.root.position.set(0,0,0);rig.root.traverse(o=>{if(o.userData.contactShadow)o.visible=false;});rig.root.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(rig.bodyGroup),sphere=bounds.getBoundingSphere(new T.Sphere());
  if(!Number.isFinite(sphere.radius)||sphere.radius<=0)throw Error('Invalid catalog model bounds');
  cam.aspect=w/h;
  const vf=cam.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*cam.aspect);
  const dist=sphere.radius/Math.sin(Math.min(vf,hf))*1.12;
  cam.near=Math.max(.001,dist-sphere.radius*1.4);cam.far=dist+sphere.radius*4+2;
  // Full spherical orbit, including overhead and underside, with a stable up vector at both poles.
  const cp=Math.cos(catalogPitch),sp=Math.sin(catalogPitch),sy=Math.sin(angle),cy=Math.cos(angle);
  cam.position.copy(sphere.center).add(new T.Vector3(sy*cp*dist,sp*dist,cy*cp*dist));
  cam.up.set(-sy*sp,cp,-cy*sp);
  cam.lookAt(sphere.center);cam.updateProjectionMatrix();
  stage.scene.overrideMaterial=known?null:stage.mask;
  renderer.shadowMap.enabled=false;renderer.autoClear=true;
  renderer.setRenderTarget(catalogTarget);renderer.setScissorTest(false);renderer.render(stage.scene,cam);
  const gl=renderer.getContext();if(gl.isContextLost?.())throw Error('Catalog context lost');
  for(let n=0;n<8&&gl.getError()!==gl.NO_ERROR;n++){}
  const pixels=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(catalogTarget,0,0,w,h,pixels);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Catalog readback failed');
  // Reject cleared pixels instead of painting a grey/white canvas over a
  // previously rendered animal. The next gesture can retry the selected rig.
  let lo=255,hi=0,opaque=0;
  for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]<240)continue;opaque++;const l=(pixels[i]*3+pixels[i+1]*6+pixels[i+2])/10;lo=Math.min(lo,l);hi=Math.max(hi,l);}
  if(opaque<w*h*.95||hi-lo<5)throw Error('Catalog framebuffer blank');
  const ctx=podiumCanvas2D(canvas),im=ctx.createImageData(w,h),stride=w*4;
  for(let y=0;y<h;y++)im.data.set(pixels.subarray((h-1-y)*stride,(h-y)*stride),y*stride);
  ctx.putImageData(im,0,0);
 }finally{
  stage.scene.remove(rig.root);stage.scene.overrideMaterial=null;
  renderer.setRenderTarget(prior.target);renderer.setViewport(prior.viewport);renderer.setScissor(prior.scissor);renderer.setScissorTest(prior.test);
  renderer.shadowMap.enabled=prior.shadow;renderer.autoClear=prior.auto;renderer.setClearColor(prior.clear,prior.alpha);
 }
}
function installCatalogUI(){
 const panel=$('beastsScreen').querySelector('.panel');if(panel.dataset.catalog==='1')return;
 panel.dataset.catalog='1';
 const credits=panel.querySelector('.audioCredit')?.outerHTML||'';
 panel.innerHTML='<header class="catalogHead"><div><h2>動物図鑑</h2><small id="catalogCount"></small></div><button class="btn secondary" id="catalogDone">完了</button></header><section class="catalogViewer"><div id="catalogStage"><canvas id="catalogCanvas" width="480" height="320" aria-label="動物の3Dモデル。上下左右にドラッグして回転"></canvas><b id="catalogMystery" hidden>？</b><span id="catalogStatus" role="status"></span></div><div class="catalogInfo"><div><strong id="catalogName"></strong><small id="catalogDetail"></small></div><button id="catalogChallenge" class="btn">挑戦する</button></div></section><section class="catalogCollection"><div class="catalogFilters"><select id="beastTypeFilter" aria-label="種類で絞り込み"><option value="all">すべて</option></select><input id="beastSearch" type="search" placeholder="発見済みを検索" aria-label="発見済みの動物を検索"></div><div id="animalList" class="scroll catalogGrid"></div>'+credits+'</section>';
 for(const group of new Set(animals.map(a=>a.group))){const o=document.createElement('option');o.value=group;o.textContent=group;$('beastTypeFilter').appendChild(o);}
 $('catalogDone').onclick=()=>showScreen('menu');
 $('beastTypeFilter').onchange=renderBeasts;$('beastSearch').oninput=renderBeasts;
 const stage=$('catalogStage');
 stage.addEventListener('pointerdown',e=>{if(catalogPointer!==null||!catalogKnown(catalogIndex))return;catalogPointer={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture?.(e.pointerId);});
 stage.addEventListener('pointermove',e=>{
  if(!catalogPointer||catalogPointer.id!==e.pointerId)return;
  const tau=Math.PI*2;
  catalogAngle=(catalogAngle+(e.clientX-catalogPointer.x)*.012)%tau;
  catalogPitch=(catalogPitch+(e.clientY-catalogPointer.y)*.012)%tau;
  catalogPointer.x=e.clientX;catalogPointer.y=e.clientY;catalogDirty=true;
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{if(catalogPointer?.id===e.pointerId)catalogPointer=null;});
 $('catalogChallenge').onclick=()=>{if(!unlocked(catalogIndex))return;save.chosen=catalogIndex;store();refreshOpponent();showScreen('menu');startRace();};
 const style=document.createElement('style');style.textContent=`
 body.beasts-mode #world{visibility:hidden}
 body.beasts-mode #shade{display:none}
 body.beasts-mode #beastsScreen .panel{position:absolute!important;left:8px!important;right:8px!important;top:calc(env(safe-area-inset-top) + 62px)!important;bottom:calc(env(safe-area-inset-bottom) + 72px)!important;width:auto!important;height:auto!important;max-height:none!important;min-height:0!important;padding:10px!important;display:grid!important;grid-template-rows:auto minmax(0,1.12fr) minmax(0,1fr);gap:8px!important;background:#101e29;backdrop-filter:none;pointer-events:auto}
 .catalogHead,.catalogInfo,.catalogFilters{display:flex;align-items:center;gap:8px;justify-content:space-between;min-width:0}
 .catalogHead h2{font-size:20px;margin:0!important}.catalogHead small,.catalogInfo small{display:block;color:#b7c9d5;font-size:10px;line-height:1.4}
 .catalogHead .btn,.catalogInfo .btn{padding:8px 11px;font-size:12px;white-space:nowrap;flex-shrink:0}
 .catalogViewer,.catalogCollection{display:flex;flex-direction:column;min-height:0;min-width:0;gap:5px}
 #catalogStage{position:relative;flex:1;min-height:0;background:#263b48;border-radius:12px;overflow:hidden;touch-action:none;cursor:grab}
 #catalogCanvas{display:block;width:100%;height:100%;object-fit:contain}
 #catalogMystery{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:42px;color:#fff;text-shadow:0 2px 5px #000;pointer-events:none}
 #catalogMystery[hidden]{display:none}#catalogStatus{position:absolute;bottom:4px;left:6px;color:#fff;font-size:10px;pointer-events:none}
 .catalogInfo>div{min-width:0}.catalogInfo strong{display:block;font-size:15px;line-height:1.15}.catalogInfo small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 .catalogFilters>*{width:50%;min-width:0;background:#213441;color:#fff;border:1px solid #506574;border-radius:8px;padding:6px;font-size:11px}
 #animalList.catalogGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:44px;align-content:start;gap:6px;overflow-y:auto;min-height:0;flex:1 1 0;touch-action:pan-y;padding:0 2px 4px 0}
 .catalogTile{display:flex;align-items:center;justify-content:center;min-width:0;min-height:44px;height:44px;background:#1b303f;border:1px solid #3b5263;border-radius:8px;padding:4px 8px;text-align:center;color:#edf4f7;touch-action:pan-y;font-size:12px;line-height:1.2;overflow-wrap:anywhere}
 .catalogTile.selected{border:2px solid #c5e9a1;background:#314b45}.catalogTile.unknown{color:#9eafbd}
 .catalogCollection .audioCredit{font-size:9px;max-height:55px;overflow:auto;margin:0}.catalogCollection .audioCredit summary{font-size:10px}
 @media(orientation:landscape){body.beasts-mode #beastsScreen .panel{grid-template-columns:1fr 1fr;grid-template-rows:auto minmax(0,1fr);bottom:calc(env(safe-area-inset-bottom) + 54px)!important}.catalogHead{grid-column:1/-1}.catalogViewer,.catalogCollection{min-height:0}#animalList.catalogGrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 `;document.head.appendChild(style);
}
function catalogSelect(i){
 if(!animals[i])return;
 if(catalogIndex!==i){releaseCatalogPreview();catalogIndex=i;catalogAngle=.68;catalogPitch=.12;catalogPointer=null;}
 const a=animals[i],known=catalogKnown(i),pb=save.bestByBeast?.[a.id];
 $('catalogName').textContent=known?a.name:'？？？';
 $('catalogMystery').hidden=known;
 $('catalogDetail').textContent=known?(a.group+' ・ '+a.kph+' km/h'+(Number.isFinite(pb)?' ・ '+pb.toFixed(2)+'秒':'')):(unlocked(i)?'未遭遇・挑戦可能':'未遭遇・未解放');
 const btn=$('catalogChallenge');btn.disabled=!unlocked(i);btn.textContent=unlocked(i)?'挑戦する':'未解放';
 $('catalogStatus').textContent='';catalogDirty=true;
 if(!known||catalogRigIndex!==i){const canvas=$('catalogCanvas');canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);}
 $('animalList').querySelectorAll('[data-catalog]').forEach(b=>{const selected=Number(b.dataset.catalog)===i;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});
}
function renderBeasts(){
 installCatalogUI();
 const el=$('animalList'),scroll=el.scrollTop,filter=$('beastTypeFilter').value||'all',query=$('beastSearch').value.trim().toLowerCase();
 const filtered=animals.map((a,i)=>({a,i})).filter(({a,i})=>(filter==='all'||a.group===filter)&&(!query||(catalogKnown(i)&&a.name.toLowerCase().includes(query))));
 $('catalogCount').textContent='発見 '+animals.filter((a,i)=>catalogKnown(i)).length+' / '+animals.length+' 種類';
 el.replaceChildren();
 for(const {a,i} of filtered){
  const known=catalogKnown(i),b=document.createElement('button');b.type='button';b.className='catalogTile';b.dataset.catalog=String(i);
  b.textContent=known?a.name:'？？？';b.classList.toggle('unknown',!known);
  b.onclick=()=>catalogSelect(i);el.appendChild(b);
 }
 if(!filtered.length){el.textContent='該当する動物はありません。';releaseCatalogPreview();catalogIndex=-1;catalogDirty=false;$('catalogName').textContent='該当なし';$('catalogDetail').textContent='';$('catalogChallenge').disabled=true;$('catalogMystery').hidden=true;const canvas=$('catalogCanvas');canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);}
 else if(!filtered.some(x=>x.i===catalogIndex))catalogSelect(filtered.find(x=>x.i===save.chosen)?.i??filtered[0].i);
 else catalogSelect(catalogIndex);
 el.scrollTop=scroll;
}
function renderCatalogFrame(){
 if(!catalogDirty||!animals[catalogIndex])return;
 const now=performance.now();if(now-catalogLastFrame<45)return;catalogLastFrame=now;
 catalogDirty=false;
 if(!catalogKnown(catalogIndex)){
  releaseCatalogPreview();catalogDirty=false;
  const canvas=$('catalogCanvas');canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
  return;
 }
 try{
  if(!catalogRig||catalogRigIndex!==catalogIndex){const pointer=catalogPointer;releaseCatalogPreview();catalogPointer=pointer;catalogRig=makeExtendedBeast(animals[catalogIndex]);catalogRigIndex=catalogIndex;catalogDirty=false;}
  catalogPixels(catalogRig,$('catalogCanvas'),catalogAngle,true);$('catalogStatus').textContent='';
 }catch(e){$('catalogStatus').textContent='3D表示失敗・回転で再試行';console.warn('Catalog preview',e);}
}

const studioFaceTabs=new Set(['face','brows','eyes','nose','mouth','hair']);
let customTab='face',studioShowFull=false;
function syncStudioZoomButton(){
 const focused=studioFaceTabs.has(customTab),full=studioShowFull||!focused;
 const button=$('previewAvatar');
 button.textContent=focused?(full?'部位を拡大':'全身を見る'):'全身表示中';
 button.disabled=!focused;
 const label=$('studioFocusLabel');
 if(label)label.textContent=full?'全身プレビュー':(avatarGroups.find(g=>g.id===customTab)?.label||'顔')+'・アップ';
}
function renderCustom(){
 const el=$('customList'),tabs=$('avatarTabs');
 el.replaceChildren();tabs.replaceChildren();
 for(const group of avatarGroups){
  const b=document.createElement('button');b.type='button';b.textContent=group.label;b.classList.toggle('active',customTab===group.id);
  b.setAttribute('role','tab');b.setAttribute('aria-selected',customTab===group.id?'true':'false');
  b.addEventListener('click',()=>{if(customTab===group.id)return;customTab=group.id;studioShowFull=false;renderCustom();el.scrollTop=0;});
  tabs.appendChild(b);
 }
 const selected=avatarGroups.find(g=>g.id===customTab)||avatarGroups[0];
 if(customTab==='face'){
  const name=document.createElement('label');name.className='formrow';
  const label=document.createElement('span');label.textContent='ランナー名';
  const input=document.createElement('input');input.type='text';input.id='runnerName';input.maxLength=16;
  input.value=save.runnerName||'ランナー';input.autocomplete='off';
  input.addEventListener('input',()=>{save.runnerName=input.value.slice(0,16)||'ランナー';store()});
  name.append(label,input);el.appendChild(name);
 }
 for(const [label,key,kind,min,max] of selected.items){
  const row=document.createElement('label');row.className='formrow';
  const caption=document.createElement('span');caption.textContent=label;row.appendChild(caption);
  if(kind==='range'){
   const slider=document.createElement('input');slider.type='range';slider.min=min;slider.max=max;slider.step=1;
   slider.value=clamp(Number(save.avatar[key]??defaultAvatar[key]??50),min,max);
   slider.setAttribute('aria-label',label);
   const val=document.createElement('span');val.className='val';val.textContent=slider.value;
   slider.addEventListener('input',()=>{save.avatar[key]=Number(slider.value);val.textContent=slider.value;refreshHuman();store()});
   row.append(slider,val);
  }else{
   const select=document.createElement('select');select.setAttribute('aria-label',label);
   const colors=palettes[min];
   for(let j=0;j<colors.length;j++){
    const option=document.createElement('option');option.value=j;option.textContent='色 '+(j+1);select.appendChild(option);
   }
   select.value=clamp(Number(save.avatar[key]??defaultAvatar[key]??0),0,colors.length-1);
   const sample=document.createElement('span');sample.className='colorPreview';
   sample.style.backgroundColor=colors[Number(select.value)];
   select.addEventListener('change',()=>{save.avatar[key]=Number(select.value);sample.style.backgroundColor=colors[Number(select.value)];refreshHuman();store()});
   row.append(select,sample);
  }
  el.appendChild(row);
 }
 const help=document.createElement('p');help.className='hint';help.textContent='スライダーを動かすと3Dモデルに反映されます。画面上の人物をなぞると向きを変えられます。';el.appendChild(help);
 $('avatarCount').textContent='編集項目 '+categories.length+'個 / '+selected.label+' '+selected.items.length+'個';
 syncStudioZoomButton();
}
$('previewAvatar')?.addEventListener('click',()=>{if(!studioFaceTabs.has(customTab))return;studioShowFull=!studioShowFull;syncStudioZoomButton();});
$('randomAvatar')?.addEventListener('click',()=>{
 for(const [label,key,kind,min,max] of categories){
  save.avatar[key]=kind==='range'?min+Math.floor(Math.random()*(max-min+1)):Math.floor(Math.random()*palettes[min].length);
 }
 refreshHuman();renderCustom();store();
});
$('resetAvatar')?.addEventListener('click',()=>{save.avatar={...defaultAvatar};refreshHuman();renderCustom();store()});
$('saveAvatarSlot')?.addEventListener('click',()=>{
 const slot=Number($('avatarSlot').value);
 save.avatarPresets=save.avatarPresets||[null,null,null];
 save.avatarPresets[slot]={name:save.runnerName,avatar:{...save.avatar}};
 store();$('avatarCount').textContent='キャラ'+(slot+1)+'に保存しました';
});
$('loadAvatarSlot')?.addEventListener('click',()=>{
 const slot=Number($('avatarSlot').value),preset=save.avatarPresets?.[slot];
 if(!preset){$('avatarCount').textContent='キャラ'+(slot+1)+'には保存データがありません';return}
 save.avatar={...defaultAvatar,...preset.avatar};save.runnerName=preset.name||'ランナー';
 refreshHuman();renderCustom();store();$('avatarCount').textContent='キャラ'+(slot+1)+'を呼び出しました';
});
// Tap race physics — speed is in metres per second, distances in metres.
function startRace(){if(mode==='race')return;if(loadedOpponentIndex!==save.chosen&&!refreshOpponent()){showNotice('対戦相手の読み込みに失敗しました。再試行してください。',3);return;}try{flushHumanRebuild()}catch(error){console.warn('Race avatar preparation failed',error);humanRebuildScheduled=true;return;}resetHitFx();human.skeleton.rotation.set(0,0,0);human.skeleton.position.y=0;rememberEncounter(save.chosen);opponent.root.visible=true;opponent.root.position.y=.13;opponent.boxingElapsed=-1;opponent.memeElapsed=-1;opponent.temperamentPose=null;human.root.position.y=.13;human.torso.rotation.y=0;stopAmbience();prefetchVoice(animals[save.chosen].kind);audioSystem();raceName=animals[save.chosen].name;humanGait=0;beastGait=0;race={avatar:{...save.avatar},build:runningBuild(save.motionLoadout,save.stats),opponentIndex:save.chosen,time:0,phase:'countdown',count:3.3,lastCount:4,humanD:0,enemyD:0,humanV:0,enemyV:0,combo:0,lastFoot:'',lastTap:-999,lastRatingAt:-999,drive:0,taps:0,legTaps:{L:-999,R:-999},lastAlternate:-999,sideStreak:0,lateral:humanX,lateralTarget:humanX,lateralVelocity:0,enemyLateral:animalX,offTrack:false,bumpCooldown:0,enemyStumble:0,stamina:1,burstCharge:0,burstLeft:0,burstUsed:false,hFinish:null,eFinish:null,lastStep:-1,lastRivalStep:-1,lastRivalImpact:-1,lastRivalCall:-99,rivalStridePhase:0};showScreen('race');race.time=0;$('countdown').textContent='3';$('countdown').style.display='flex';$('raceBanner').textContent='第'+(save.chosen+1)+'戦 / '+raceName;$('enemyLabel').textContent='対戦相手 / '+raceName;$('burstBtn').disabled=true;$('burstBtn').classList.remove('ready');updateHud(true);}
function tap(side,overlapping=false){
 if(!race||race.phase!=='running'||race.hFinish!==null)return;
 const r=race,now=r.time,elapsed=now-r.lastTap;
 // Fast legitimate alternating strides must not be discarded by the
 // same-side anti-macro limiter. Still reject simultaneous duplicate events
 // and keep rejected presses from modifying combo, steering or burst charge.
 // A fresh first press after a pause is never throttled.
 const alternatingInput=!!r.lastFoot&&side!==r.lastFoot&&!overlapping;
 const minTapGap=alternatingInput?.035:.065;
 if(Number.isFinite(r.lastAcceptedTap)&&now-r.lastAcceptedTap<minTapGap)return;
 r.lastAcceptedTap=now;
 if(recoverFromHit(r,side))return;
 const hadFoot=!!r.lastFoot;
 // Alternation is always valid, even for very fast taps. Timing only adjusts a bonus.
 const alternate=hadFoot&&side!==r.lastFoot&&!overlapping;
 const fresh=!hadFoot||elapsed>1.15;
 r.taps++;r.legTaps[side]=now;
 r.sideStreak=alternate?0:Math.min(12,(r.sideStreak||0)+1);
 const direction=side==='L'?1:-1;
 const sideways=alternate?.072:.32+Math.min(.34,r.sideStreak*.052);
 // Same-side mashing steers strongly. Alternating feet gently straighten the
 // runner toward their own lane, so a single mistake does not strand them off
 // track for the remainder of the race.
 if(alternate){
  const laneCenter=humanX;
  const recovery=clamp(.095+Math.abs(r.lateralTarget-laneCenter)*.085,.095,.40);
  const centered=r.lateralTarget+(laneCenter-r.lateralTarget)*recovery;
  r.lateralTarget=clamp(centered+direction*.026,-6.25,3.10);
 }else{
  r.lateralTarget=clamp(r.lateralTarget+direction*sideways,-6.25,3.10);
 }
 if(alternate){
  r.combo=fresh?1:Math.min(99,r.combo+1);
  const tempoBonus=clamp((.55-elapsed)/.55,0,1);
  r.drive=clamp(r.drive+(.095+save.stats.technique*.003+tempoBonus*.022)*(r.build?.control||1),0,1.3);
  r.burstCharge=clamp(r.burstCharge+5.4+Math.min(3.5,r.combo*.26)+tempoBonus*1.0+save.stats.technique*.12,0,100);
  r.lastAlternate=now;
 }else if(overlapping){
  // Overlapping fingers are suboptimal, but never invalidate otherwise rapid tapping.
  r.combo=0;r.drive=clamp(r.drive*.965+.006,0,1.1);r.humanV*=.985;
  r.burstCharge=clamp(r.burstCharge+.45,0,100);
 }else if(fresh){
  r.combo=0;r.drive=clamp(r.drive+.070,0,1.1);
  r.burstCharge=clamp(r.burstCharge+1.8,0,100);
 }else{
  // Single-side mashing still runs, but is capped below alternating strides.
  r.combo=0;
  r.drive=clamp(r.drive*.997+.088/(1+.11*r.sideStreak),0,.84);
  r.humanV*=.988; // Small but noticeable stumble; rapid tapping still works.
  r.burstCharge=clamp(r.burstCharge+1.25,0,100);
 }
 r.lastFoot=side;r.lastTap=now;
 if(!overlapping)showTapRating(r,side,alternate&&elapsed<=.45?'JUST!':'GOOD!');
 footstep(Math.max(2.5,r.humanV),side);
 if(r.humanV>2){kickDust(r.lateral+(side==='L'?.18:-.18),r.humanD,r.humanV);markFootfall(r.lateral,r.humanD,r.humanV,side);const p=save.stats.power;if(p>=10)kickDust(r.lateral,r.humanD,r.humanV);if(p>=30&&now-(r.lastHumanFx??-1)>.15){r.lastHumanFx=now;emitMemeFx(p>=50?'shock':'stomp',r.lateral,r.humanD);}}
 const btn=$(side==='L'?'leftTap':'rightTap');btn.classList.add('hit');
 setTimeout(()=>btn.classList.remove('hit'),75);
 if(r.combo>0&&r.combo%12===0)effect('ready');
 if(navigator.vibrate&&r.combo>0&&r.combo%4===0)navigator.vibrate(9);
}
// Brief feedback follows the runner's projected feet, not the HUD or touch buttons.
function showTapRating(r,side,label){
 const layer=$('footFeedback');
 if(!layer||r.time-(r.lastRatingAt??-999)<.105)return;
 r.lastRatingAt=r.time;
 const target=new T.Vector3(r.lateral+(side==='L'?-0.16:.16),.17,r.humanD+.06);
 camera.updateMatrixWorld();
 target.project(camera);
 const controlY=$('raceControls').getBoundingClientRect().top;
 const rawX=(target.x+1)*.5*innerWidth;
 const rawY=(1-target.y)*.5*innerHeight;
 const hop=(r.taps%5)-2;
 const x=clamp(rawX+hop*16+(side==='L'?-13:13),innerWidth*.12,innerWidth*.88);
 const y=clamp(rawY-24+(r.taps%3-1)*19,innerHeight*.36,Math.max(innerHeight*.37,Math.min(innerHeight*.78,controlY-34)));
 const mark=document.createElement('span');
 mark.className='stepRating '+(label==='JUST!'?'just':'good');
 mark.textContent=label;mark.style.left=x+'px';mark.style.top=y+'px';
 mark.style.setProperty('--twist',(-18+(r.taps%4)*7)+'deg');
 layer.append(mark);
 while(layer.childElementCount>4)layer.firstElementChild.remove();
 setTimeout(()=>mark.remove(),620);
}
function activateBurst(){if(!race||race.phase!=='running'||(race.hitMotion&&race.hitMotion.pace<.5)||race.burstCharge<99||race.burstLeft>0||race.hFinish!==null)return;race.burstCharge=0;race.burstLeft=2.8;race.burstUsed=true;effect('burst');showNotice('スパート中',1.2);$('burstBtn').disabled=true;$('burstBtn').classList.remove('ready')}
function showNotice(s,seconds){$('raceMsg').textContent=s;$('raceMsg').style.display='block';noticeTime=seconds}let noticeTime=0;

let racePicture=null,resultText='',lastResultWon=false;
let raceShareBlob=null,raceShareCanvas=null,manualXSharePrepared=false;
// Result operations belong to a single race, not to persistent DOM buttons.
// A native share sheet may remain pending after the player starts another race.
let resultOperation=null;
function resetResultOperations(){
 resultOperation=null;
 for(const id of ['downloadRace','shareRace','recaptureRace']){
  const button=$(id);if(button)button.disabled=false;
 }
 const share=$('shareRace'),recapture=$('recaptureRace');
 if(share)share.textContent='写真と結果をXで共有';
 if(recapture)recapture.textContent='3D写真を再撮影';
}
function beginResultOperation(id){
 if(mode!=='race'||race?.phase!=='results'||resultOperation)return null;
 const token={race,id};resultOperation=token;
 for(const key of ['downloadRace','shareRace','recaptureRace']){
  const button=$(key);if(button)button.disabled=true;
 }
 return token;
}
function resultOperationCurrent(token){
 return !!token&&resultOperation===token&&race===token.race&&mode==='race'&&race?.phase==='results';
}
function finishResultOperation(token){
 if(resultOperation!==token)return;
 resultOperation=null;
 for(const id of ['downloadRace','shareRace','recaptureRace']){
  const button=$(id);if(button)button.disabled=false;
 }
 const recapture=$('recaptureRace');if(recapture)recapture.textContent='3D写真を再撮影';
}
function clearResultSession(){
 resetResultOperations();
 racePicture=null;raceShareCanvas=null;raceShareBlob=null;manualXSharePrepared=false;
 releasePodiumPreview();
}
function cacheRaceSharePhoto(canvas){
 raceShareCanvas=canvas;raceShareBlob=null;manualXSharePrepared=false;
 const button=$('shareRace');if(button)button.textContent='写真と結果をXで共有';
 if(!canvas||typeof canvas.toBlob!=='function')return;
 try{
  canvas.toBlob(blob=>{
   // Encode before the tap: awaiting toBlob can expire Android share activation.
   if(racePicture===canvas&&raceShareCanvas===canvas&&blob&&blob.size>=2048&&blob.type.startsWith('image/'))
    raceShareBlob=blob;
  },'image/png');
 }catch(err){console.warn('Podium photo share cache unavailable',err)}
}
let podiumPreviewURL=null,podiumPreviewToken=0;
// Display the validated real-3D framebuffer directly when Android cannot decode
// a data URL or Blob URL. This is a canvas copy of the actual 3D photograph,
// never a synthetic 2D illustration, and does not require GPU work to remain visible.
function showCapturedPodiumCanvas(source){
 const view=$('result3DWindow');
 if(!view||!source||!source.width||!source.height)return false;
 // A failed stage rebuild may leave no ceremonyStage, but the previous verified photo remains valid.
 if(mobile&&source===racePicture){
  clearCapturedPodiumCanvas();source.dataset.podiumSnapshot='1';source.setAttribute('aria-label','3D表彰台の撮影画像');
  source.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;pointer-events:none';
  view.appendChild(source);$('resultPhoto').hidden=true;view.hidden=false;return true;
 }
 // Android WebView can fail a full-size 2D allocation even when the original
 // GPU portrait is valid. Retry with progressively smaller *3D pixel copies*.
 // The full-resolution racePicture remains untouched for download and sharing.
 for(const scale of [1,.5,.25]){
  let snapshot=null;
  try{
   const w=Math.max(1,Math.round(source.width*scale));
   const h=Math.max(1,Math.round(source.height*scale));
   snapshot=document.createElement('canvas');
   snapshot.width=w;snapshot.height=h;
   snapshot.dataset.podiumSnapshot='1';
   snapshot.setAttribute('aria-label','3D表彰台の撮影画像');
   snapshot.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;pointer-events:none';
   // Android WebView can throw on optional getContext attributes; use the
 // shared fallback for the visible copy and both pixel-verification canvases.
 const ctx=podiumCanvas2D(snapshot);
   if(!ctx)throw Error('Podium snapshot context unavailable');
   ctx.drawImage(source,0,0,w,h);
   const probe=document.createElement('canvas');
   probe.width=96;probe.height=54;
   const probeCtx=podiumCanvas2D(probe);
   if(!probeCtx)throw Error('Podium snapshot verification unavailable');
   probeCtx.drawImage(snapshot,0,0,96,54);
   const rgba=probeCtx.getImageData(0,0,96,54).data;
   const halves=[{low:255,high:0,opaque:0},{low:255,high:0,opaque:0}];
   let low=255,high=0,opaque=0;
   for(let y=0;y<54;y++)for(let x=0;x<96;x++){
    const i=(y*96+x)*4;
    if(rgba[i+3]<240)continue;
    opaque++;
    const l=(rgba[i]*3+rgba[i+1]*6+rgba[i+2])/10;
    low=Math.min(low,l);high=Math.max(high,l);
    const half=halves[x<48?0:1];
    half.opaque++;half.low=Math.min(half.low,l);half.high=Math.max(half.high,l);
   }
   // A valid podium may contain similarly bright but differently coloured
   // subjects (white runner, pale animal, blue track). Luminance-only checks
   // reject these real 3D captures on some Android GPUs.
   let minR=255,maxR=0,minG=255,maxG=0,minB=255,maxB=0;
   for(let p=0;p<rgba.length;p+=4){
    if(rgba[p+3]<240)continue;
    minR=Math.min(minR,rgba[p]);maxR=Math.max(maxR,rgba[p]);
    minG=Math.min(minG,rgba[p+1]);maxG=Math.max(maxG,rgba[p+1]);
    minB=Math.min(minB,rgba[p+2]);maxB=Math.max(maxB,rgba[p+2]);
   }
   const colourRange=Math.max(maxR-minR,maxG-minG,maxB-minB);
   if(opaque<4665||Math.max(high-low,colourRange)<45||
      halves.some(h=>h.opaque<2200))
    throw Error('Blank or partially copied podium snapshot');
   clearCapturedPodiumCanvas();
   view.appendChild(snapshot);
   $('resultPhoto').hidden=true;
   view.hidden=false;
   return true;
  }catch(err){
   snapshot?.remove();
   console.warn('Podium snapshot copy failed at scale '+scale,err);
  }
 }
 // The original racePicture contains GPU pixels already validated by
 // capturePodiumFromGPU/podiumPixelsValid. On memory-limited Android WebViews
 // allocating a SECOND canvas or reading its pixels can fail even when the
 // original portrait is intact. Display that original canvas directly instead
 // of leaving the result blank. It remains the same real 3D race photograph.
 if(source===racePicture&&ceremonyStage?.photoCaptured){
  // The validated 3D photo remains the share/save source even if a second
  // canvas allocation fails on Android. Never clear or resize its pixels.
  clearCapturedPodiumCanvas();
  source.dataset.podiumSnapshot='1';
  source.setAttribute('aria-label','3D表彰台の撮影画像');
  source.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;pointer-events:none';
  view.appendChild(source);
  $('resultPhoto').hidden=true;
  view.hidden=false;
  return true;
 }
 // Never cover the live WebGL stage with an unverified blank canvas.
 clearCapturedPodiumCanvas();
 return false;
}
function clearCapturedPodiumCanvas(){
 const view=$('result3DWindow');
 view?.querySelector('canvas[data-podium-snapshot]')?.remove();
}
function releasePodiumPreview(){
 podiumPreviewToken++;
 clearCapturedPodiumCanvas();
 if(podiumPreviewURL){URL.revokeObjectURL(podiumPreviewURL);podiumPreviewURL=null}
 $('resultPhoto').removeAttribute('src');
}
// Android WebView may support asynchronous canvas encoding but reject toDataURL.
// Keep the live 3D stage visible until an actual encoded photo is ready.
async function showAsyncPodiumPreview(canvas){
 const token=++podiumPreviewToken;
 // Some Android WebViews omit canvas.toBlob or fail its encoder even when
 // the actual GPU portrait has been validated. Display the verified 3D
 // canvas directly rather than treating an encoder failure as a blank photo.
 const showCanvasWithoutEncoder=()=>{
  if(token!==podiumPreviewToken||!ceremonyStage||racePicture!==canvas)return false;
  if(!showCapturedPodiumCanvas(canvas))return false;
  $('resultPhoto').hidden=true;
  $('result3DWindow').hidden=false;
  $('shareHelp').textContent='3D表彰台写真を保存・共有できます。';
  return true;
 };
 if(typeof canvas.toBlob!=='function')return showCanvasWithoutEncoder();
 let blob=null;
 for(const format of ['image/jpeg','image/png']){
  if(token!==podiumPreviewToken||!ceremonyStage||racePicture!==canvas)return false;
  try{
   blob=await new Promise(resolve=>{
    let settled=false;
    const done=b=>{if(settled)return;settled=true;clearTimeout(timer);resolve(b)};
    const timer=setTimeout(()=>done(null),1600);
    try{canvas.toBlob(done,format,format==='image/jpeg'?.88:undefined)}catch(e){done(null)}
   });
  }catch(e){blob=null}
  if(blob&&blob.size>2048&&blob.type.startsWith('image/'))break;
  blob=null;
 }
 if(!blob)return showCanvasWithoutEncoder();
 if(token!==podiumPreviewToken||!ceremonyStage||racePicture!==canvas)return false;
 let url;
 try{url=URL.createObjectURL(blob)}catch(error){
  console.warn('Podium preview URL unavailable',error);
  return showCanvasWithoutEncoder();
 }
 const image=$('resultPhoto');
 try{
  // Decode into a detached image first. A timed-out DOM image must not
  // retain event handlers that can fire during a later race's photo preview.
  await new Promise((resolve,reject)=>{
   const probe=new Image();
   let settled=false;
   const finish=(error)=>{
    if(settled)return;
    settled=true;clearTimeout(timeout);
    probe.onload=null;probe.onerror=null;
    if(error)reject(error);else resolve();
   };
   const timeout=setTimeout(()=>finish(Error('Podium preview image timed out')),1800);
   probe.onload=()=>{
    if(!probe.naturalWidth||!probe.naturalHeight){finish(Error('Empty podium preview'));return}
    try{
     // Decoding success is not proof that Android encoded the WebGL scene.
     // Sample the actual encoded image before it can replace the live 3D stage.
     const check=document.createElement('canvas');
     check.width=96;check.height=54;
     const context=podiumCanvas2D(check);
     if(!context)throw Error('Podium encoded image verification unavailable');
     context.drawImage(probe,0,0,96,54);
     const pixels=context.getImageData(0,0,96,54).data;
     let min=255,max=0,opaque=0;
     const halves=[{min:255,max:0,count:0},{min:255,max:0,count:0}];
     for(let y=0;y<54;y++)for(let x=0;x<96;x++){
      const p=(y*96+x)*4;
      if(pixels[p+3]<240)continue;
      const lum=(pixels[p]*3+pixels[p+1]*6+pixels[p+2])/10;
      min=Math.min(min,lum);max=Math.max(max,lum);opaque++;
      const h=halves[x<48?0:1];h.min=Math.min(h.min,lum);h.max=Math.max(h.max,lum);h.count++;
     }
     // Match the direct-canvas verifier: bright subjects can differ in hue
     // without a large luminance range. Reject uniform or partial frames,
     // but do not discard a real 3D portrait solely for pale lighting.
     let minR=255,maxR=0,minG=255,maxG=0,minB=255,maxB=0;
     for(let p=0;p<pixels.length;p+=4){
      if(pixels[p+3]<240)continue;
      minR=Math.min(minR,pixels[p]);maxR=Math.max(maxR,pixels[p]);
      minG=Math.min(minG,pixels[p+1]);maxG=Math.max(maxG,pixels[p+1]);
      minB=Math.min(minB,pixels[p+2]);maxB=Math.max(maxB,pixels[p+2]);
     }
     const colourRange=Math.max(maxR-minR,maxG-minG,maxB-minB);
     if(opaque<4665||Math.max(max-min,colourRange)<45||
        halves.some(h=>h.count<2200))
      throw Error('Blank or incomplete encoded 3D podium image');
     finish(null);
    }catch(error){finish(error)}
   };
   probe.onerror=()=>finish(Error('Podium preview decode failed'));
   probe.src=url;
   // Do not short-circuit on cached/synchronous image loads: only onload
   // performs the pixel validation that rejects blank Android captures.
   // A synchronous complete state still delivers onload for a new Image.
  });
  if(token!==podiumPreviewToken||!ceremonyStage||racePicture!==canvas){
   URL.revokeObjectURL(url);return false;
  }
  // The visible image also needs its own successful decode. Keep the live 3D
  // and captured canvas visible until the actual DOM image is ready.
  await new Promise((resolve,reject)=>{
   let settled=false;
   const finish=(error)=>{
    if(settled)return;
    settled=true;clearTimeout(timeout);
    image.onload=null;image.onerror=null;
    if(error)reject(error);else resolve();
   };
   const timeout=setTimeout(()=>finish(Error('Visible podium image timed out')),1800);
   image.onload=()=>finish(image.naturalWidth&&image.naturalHeight?null:Error('Empty visible podium image'));
   image.onerror=()=>finish(Error('Visible podium image failed'));
   image.src=url;
   if(image.complete&&image.naturalWidth&&image.naturalHeight)finish(null);
  });
  if(token!==podiumPreviewToken||!ceremonyStage||racePicture!==canvas){URL.revokeObjectURL(url);return false}
  if(podiumPreviewURL)URL.revokeObjectURL(podiumPreviewURL);
  podiumPreviewURL=url;
  // Android WebView may decode an image successfully but paint a blank
  // composited layer after the WebGL canvas is hidden. Keep the verified
  // pixel snapshot on screen instead of switching to the decoded <img>.
  // Save/share still use the original 3D canvas (racePicture).
  if(mobile){
   image.hidden=true;
   $('result3DWindow').hidden=false;
   // A decoded Blob is not proof that Android actually copied visible pixels.
   // Keep the real 3D scene visible and report failure to the retry caller.
   if(!showCapturedPodiumCanvas(canvas)){
    if(podiumPreviewURL===url)podiumPreviewURL=null;
    URL.revokeObjectURL(url);
    image.removeAttribute('src');
    $('shareHelp').textContent='写真の表示を確認できません。3D表示を維持しています。再撮影してください。';
    return false;
   }
  }else{
   image.hidden=false;$('result3DWindow').hidden=true;
   clearCapturedPodiumCanvas();
  }
  $('shareHelp').textContent='3D表彰台写真を保存・共有できます。';
  return true;
 }catch(e){
  // Decoder failures are common in Android WebView. Do not let a failed
  // encoded preview replace or obscure the already validated 3D framebuffer.
  URL.revokeObjectURL(url);
  if(podiumPreviewURL===url)podiumPreviewURL=null;
  if(token===podiumPreviewToken){
   image.removeAttribute('src');image.hidden=true;
   const restored=showCapturedPodiumCanvas(canvas);
   $('result3DWindow').hidden=false;
   $('shareHelp').textContent=restored
    ?'3D表彰台を表示中です。写真は保存・共有できます。'
    :'写真の表示を確認できません。3D表示を維持しています。再撮影してください。';
  }
  console.warn('Podium encoded preview failed; retaining real 3D capture',e);
  return false;
 }
 finally{
  // An older asynchronous preview must not erase the callbacks of a newer
  // capture, otherwise Android can remain stuck on a blank result surface.
  if(token===podiumPreviewToken){image.onload=null;image.onerror=null}
 }
}

let podiumRetryFrame=0,podiumRetryAttempts=0;

function fitPodiumCamera(stage,aspect){
 if(!stage?.fitBounds||!stage.camera)return;
 const b=stage.fitBounds,cam=stage.camera;
 // Fit the ACTUAL 3D character bounds, not the decorative stadium. Validate
 // every bounding-box corner in camera space so portrait WebViews never crop
 // the runner, the animal, or a winner's medal.
 const a=Math.max(.35,Math.min(3.5,Number(aspect)||16/9));
 cam.aspect=a;
 // Reset clipping before iterative fitting; a prior portrait fit can otherwise
 // classify valid corners as clipped and repeatedly push the camera away.
 cam.near=.03;cam.far=Math.max(160,Math.hypot(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)*24+100);
 const halfFov=cam.fov*Math.PI/360;
 const halfHeight=Math.max(1.16,(b.max.y-b.min.y)*.5*1.18);
 const halfWidth=Math.max(2.62,(b.max.x-b.min.x)*.5*1.16);
 const depth=(b.max.z-b.min.z)*.5;
 const distance=Math.max(4.75,halfHeight/Math.tan(halfFov),
  halfWidth/(Math.tan(halfFov)*a))+depth+.75;
 const x=(b.min.x+b.max.x)*.5,y=(b.min.y+b.max.y)*.5,z=(b.min.z+b.max.z)*.5;
 cam.position.set(x,y+Math.min(.65,distance*.035),z+distance);
 cam.lookAt(x,y,z);
 cam.updateProjectionMatrix();
 // Perspective camera bounds differ in portrait, and the subjects may extend
 // toward the camera. Iteratively increase distance until all 8 corners fit.
 const corners=[];
 for(const px of [b.min.x,b.max.x])for(const py of [b.min.y,b.max.y])for(const pz of [b.min.z,b.max.z])
  corners.push(new T.Vector3(px,py,pz));
 for(let iteration=0;iteration<9;iteration++){
  cam.updateMatrixWorld(true);
  let overshoot=1;
  for(const point of corners){
   const projected=point.clone().project(cam);
   if(!Number.isFinite(projected.x)||!Number.isFinite(projected.y)||projected.z>1){
    overshoot=Math.max(overshoot,1.5);continue;
   }
   overshoot=Math.max(overshoot,Math.abs(projected.x)/.89,Math.abs(projected.y)/.82);
  }
  if(overshoot<=1.001)break;
  cam.position.z=z+(cam.position.z-z)*Math.min(2,Math.max(1.12,overshoot*1.08));
  cam.lookAt(x,y,z);
 }
 // The old fixed far plane clipped enormous fantasy creatures after the
 // camera backed away to fit them. Compute clipping planes from the actual
 // projected depth of both 3D subjects, preserving the medal and anatomy.
 cam.updateMatrixWorld(true);
 let nearDepth=Infinity,farDepth=0;
 for(const point of corners){
  const view=point.clone().applyMatrix4(cam.matrixWorldInverse);
  const depth=-view.z;
  if(Number.isFinite(depth)&&depth>0){
   nearDepth=Math.min(nearDepth,depth);
   farDepth=Math.max(farDepth,depth);
  }
 }
 if(Number.isFinite(nearDepth)&&farDepth>0){
  cam.near=Math.max(.03,Math.min(.5,nearDepth*.45));
  cam.far=Math.max(160,farDepth*1.6+15);
  cam.updateProjectionMatrix();
 }
}

function buildPodiumPhoto(){
 const sc=new T.Scene();
 sc.background=new T.Color(0x657783);
 // No distance fog on the awards portrait: it previously washed out the
 // real 3D models when the camera moved back to fit larger opponents.
 sc.fog=null;
 sc.add(new T.HemisphereLight(0xe7eced,0x50605c,1.75));
 const sunlight=new T.DirectionalLight(0xffebd5,2.0);
 sunlight.position.set(-5,11,8);sunlight.castShadow=true;
 sunlight.shadow.mapSize.set(1024,1024);
 sunlight.shadow.camera.left=-10;sunlight.shadow.camera.right=10;
 sunlight.shadow.camera.top=10;sunlight.shadow.camera.bottom=-10;
 sunlight.shadow.camera.near=1;sunlight.shadow.camera.far=27;
 sc.add(sunlight,sunlight.target);
 const fill=new T.DirectionalLight(0xa9c9dd,.65);fill.position.set(7,4,5);sc.add(fill);
 const mtBase=mat(0x34454f,.83),mtSilver=mat(0xa9b6bd,.47,.42),mtGold=mat(0xd8b46c,.34,.56);
 const mtDark=mat(0x263d46,.9),mtGrass=mat(0x4d6959,.99);
 const ground=new T.Mesh(new T.PlaneGeometry(130,100),mtGrass);
 ground.rotation.x=-Math.PI/2;ground.position.y=-.095;ground.receiveShadow=true;sc.add(ground);
 box(sc,12,.16,7,mtBase,0,-.025,0);
 // Subtle stadium seating in the background, behind the winner.
 for(let level=0;level<5;level++){
  box(sc,35,.48,1.4,level%2?mat(0x3b505f):mat(0x485e6a),
      0,.30+level*.47,-7.5-level*.56);
 }
 const seatRows=mobile?110:200;
 const spectatorMat=mat(0xb7b7ac,.96);
 const spectators=new T.InstancedMesh(new T.SphereGeometry(.13,7,5),spectatorMat,seatRows);
 const dummy=new T.Object3D(),col=new T.Color();
 const shirtColors=[0xaabbc1,0x727f85,0xc3aa87,0x6a8a82,0x9c9da1,0xb68d7b];
 for(let i=0;i<seatRows;i++){
  const row=i%5,slot=Math.floor(i/5);
  dummy.position.set(-11+slot*.57,.79+row*.47,-6.67-row*.56);
  dummy.scale.set(1,1,1);dummy.updateMatrix();
  spectators.setMatrixAt(i,dummy.matrix);
  spectators.setColorAt(i,col.setHex(shirtColors[(i*19)%shirtColors.length]));
 }
 spectators.instanceMatrix.needsUpdate=true;sc.add(spectators);
 for(const x of [-5.5,5.5]){
  box(sc,.10,5,.10,mtSilver,x,2.5,-2);
  box(sc,1.7,.10,.08,mtGold,x,4.9,-2);
  placard(sc,'100m',x,4.35,-1.96,1.5,.55,0,'#2e4651','#e7e6d9');
 }
 // Solid elevated awards podium with clearly readable 1st/2nd place markings.
 box(sc,2.28,1.17,1.68,mtSilver,0,.59,.30,true);
 box(sc,2.28,.095,1.71,mtGold,0,1.20,.30,true);
 box(sc,1.84,.68,1.50,mtSilver,-2.48,.34,.25,true);
 box(sc,1.84,.07,1.54,mtGold,-2.48,.705,.25,true);
 box(sc,1.84,.39,1.50,mtSilver,2.48,.195,.25,true);
 box(sc,1.84,.07,1.54,mtGold,2.48,.415,.25,true);
 placard(sc,'1',0,.65,1.158,1.08,.75,0,'#657987','#fff2d0');
 placard(sc,'2',-2.48,.34,1.035,.72,.46,0,'#60717b','#ffffff');
 placard(sc,'3',2.48,.21,1.035,.72,.32,0,'#60717b','#ffffff');
 // Bind the podium to the completed race, not the next unlocked selection.
 const finishedOpponent=race&&Number.isInteger(race.opponentIndex)?race.opponentIndex:save.chosen;
 const beast=animals[Math.max(0,Math.min(animals.length-1,finishedOpponent))];
 const athlete=makeHuman(race?.avatar||save.avatar),rival=makeExtendedBeast(beast);
 const winningHuman=lastResultWon;
 // Preserve the customized avatar's normalized height. setScalar() erased the
 // height slider and shrank the actual player to 0.90–1.16 world metres.
 // KEEP the exact rigs and dimensions from the playable race. The previous
 // fixed 2.35/2.95m podium target enlarged cats to 3m and shrank 27m kaiju
 // to 3m, destroying every species' physical identity.
 // Athlete customization and real animal scale are preserved at 1:1.
 athlete.root.updateMatrixWorld(true);
 rival.root.updateMatrixWorld(true);
 const naturalBox=new T.Box3().setFromObject(rival.bodyGroup);
 const naturalHeight=naturalBox.max.y-naturalBox.min.y;
 if(!Number.isFinite(naturalHeight)||naturalHeight<=.01)throw Error('Invalid 3D podium opponent height');
 const expectedHeight=SPECIES_HEIGHT_M[beast.kind];
 if(Number.isFinite(expectedHeight)&&Math.abs(naturalHeight-expectedHeight)>.15)
  console.warn('Podium species height differs from reference:',beast.kind,naturalHeight,expectedHeight);
 function seatOnStep(rig,x,platformHeight,z){
  // makeHuman/makeExtendedBeast return rigs; only rig.root is a THREE.Object3D.
  // Reading rig.position used to throw and abort every podium render.
  const model=rig.root;
  model.position.set(x,0,z);
  model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model);
  if(!Number.isFinite(bounds.min.y))throw Error('Podium model bounds unavailable');
  model.position.y=platformHeight-bounds.min.y+.035;
  model.updateMatrixWorld(true);
 }
 athlete.root.rotation.y=0;
 rival.root.rotation.y=0;
 athlete.animate(0,0);
 rival.animate(0,0);
 if(winningHuman){
  athlete.arms.forEach(part=>{
   part.sh.rotation.x=-.28;
   part.sh.rotation.z=part.side*2.05;
   part.elbow.rotation.x=-.56;
  });
  athlete.torso.rotation.z=0;
  athlete.head.rotation.x=0;
 }else{
  athlete.arms.forEach(part=>{part.sh.rotation.x=0;part.sh.rotation.z=part.side*.10;part.elbow.rotation.x=-.3;});
 }
 // Scale only the freshly constructed photo rigs; gameplay dimensions remain unchanged.
 function fitPortraitRig(rig,maxWidth,minHeight,maxHeight,maxDepth){
  const shadows=[];rig.root.traverse(node=>{if(node.userData.contactShadow)shadows.push(node);});
  for(const node of shadows){node.removeFromParent();disposeModel(node);}
  rig.root.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(rig.root),v=b.getSize(new T.Vector3());
  if(!v.toArray().every(Number.isFinite)||v.y<=.001)throw Error('Invalid portrait rig size');
  const factor=Math.min(Math.max(minHeight,Math.min(maxHeight,v.y))/v.y,maxWidth/Math.max(.001,v.x),maxDepth/Math.max(.001,v.z));
  rig.root.scale.multiplyScalar(factor);rig.root.updateMatrixWorld(true);
  return factor;
 }
 const athletePhotoScale=fitPortraitRig(athlete,1.78,1.65,2.12,2.1);
 const rivalPhotoScale=fitPortraitRig(rival,1.70,1.24,2.75,3.15);
 seatOnStep(athlete,winningHuman?0:-2.48,winningHuman?1.27:.75,.28);
 seatOnStep(rival,winningHuman?-2.48:0,winningHuman?.75:1.27,.10);
 sc.add(athlete.root,rival.root);
 const chain=mat(0xdcc683,.42,.56),gold=mat(0xe4bc5d,.25,.75);
 const green=mat(0x668368,.94),bright=mat(0xf6e8bb,.62);
 function winnerNecklace(attach,scale=1,neckY=.75,frontZ=.37){
  const grp=new T.Group();grp.scale.setScalar(scale);attach.add(grp);
  tube(grp,[-.19,neckY,frontZ-.055],[0,neckY-.28,frontZ+.02],.023,chain,.021);
  tube(grp,[.19,neckY,frontZ-.055],[0,neckY-.28,frontZ+.02],.023,chain,.021);
  for(let i=0;i<12;i++){
   const side=i<6?-1:1,k=i%6,t=k/5;
   const x=side*(.19*(1-t));
   const y=neckY-.28*t;
   const leaf=ball(grp,green,x,y,frontZ-.038+t*.07,.036,.020,.023,10);
   leaf.rotation.z=side*(.5+t*.45);
  }
  const medal=new T.Mesh(new T.CylinderGeometry(.13,.13,.034,36),gold);
  medal.rotation.x=Math.PI/2;medal.position.set(0,neckY-.32,frontZ+.08);
  medal.castShadow=true;grp.add(medal);
  const ring=new T.Mesh(new T.TorusGeometry(.107,.012,8,30),chain);
  ring.position.set(0,neckY-.32,frontZ+.101);grp.add(ring);
  ball(grp,bright,0,neckY-.32,frontZ+.103,.036,.036,.014,16);
 }
 if(winningHuman){
  winnerNecklace(athlete.torso,.95,.78,.36);
 }else{
  // The medal remains proportional to each species rather than growing
  // three metres high on a 37cm cat or vanishing on a giant creature.
  rival.root.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(rival.bodyGroup),size=new T.Vector3();
  bounds.getSize(size);
  const rootScale=Math.max(.0001,rival.root.scale.x);
  const pendantWorld=Math.min(.62,Math.max(.075,size.y*.23));
  const neckMount=new T.Group();
  neckMount.position.set(0,(bounds.min.y+size.y*.74-rival.root.position.y)/rootScale,
   (bounds.max.z-size.z*.18-rival.root.position.z)/rootScale);
  rival.root.add(neckMount);
  winnerNecklace(neckMount,pendantWorld/rootScale,.32,.16);
 }
 // Restrained celebratory confetti, always behind the central character.
 const confettiMaterials=[mat(0xe4c485,.6,.22),mat(0xe5e9e2,.72,.1),mat(0x8faeb3,.7,.2)];
 for(let i=0;i<48;i++){
  const x=-5.5+(i*2.39996323%1+1)%1*11;
  const y=1.7+(i*1.61803399%1)*3.0;
  const z=-1.6-(i%5)*.45;
  const mesh=box(sc,.052,.13,.012,confettiMaterials[i%3],x,y,z);
  mesh.rotation.z=i*.68;
 }
 // Frame the actual customized runner and opponent, including tall or wide beasts.
 // Fixed-distance framing cropped large dinosaurs and made small rivals hard to see.
 const subjects=new T.Box3().setFromObject(athlete.root);
 subjects.union(new T.Box3().setFromObject(rival.root));
 // Keep the medal and both subjects inside the podium light's shadow frustum.
 // The former fixed 20x20 shadow box clipped giant dinosaurs and mammoths,
 // while wasting most shadow resolution on small animals.
 const center=subjects.getCenter(new T.Vector3());
 const extent=subjects.getSize(new T.Vector3());
 const shadowSpan=Math.max(6,Math.min(110,Math.max(extent.x,extent.y,extent.z)*1.35+3));
 sunlight.target.position.copy(center);
 sunlight.position.copy(center).add(new T.Vector3(-shadowSpan*.45,shadowSpan*.85,shadowSpan*.55));
 sunlight.shadow.camera.left=-shadowSpan;
 sunlight.shadow.camera.right=shadowSpan;
 sunlight.shadow.camera.top=shadowSpan;
 sunlight.shadow.camera.bottom=-shadowSpan;
 sunlight.shadow.camera.near=.1;
 sunlight.shadow.camera.far=shadowSpan*3.5;
 sunlight.shadow.camera.updateProjectionMatrix();
 sunlight.target.updateMatrixWorld(true);
 const cam=new T.PerspectiveCamera(39,16/9,.1,160);
 // Portrait Android previews must refit after changing the camera aspect.
 const stage={scene:sc,camera:cam,fitBounds:{min:subjects.min.clone(),max:subjects.max.clone()},portraitScales:[athletePhotoScale,rivalPhotoScale]};
 // A genuinely broken model must not turn the entire result screen grey.
 if(!subjects.min.toArray().every(Number.isFinite)||!subjects.max.toArray().every(Number.isFinite))
  throw Error('Invalid podium subject bounds');
 fitPodiumCamera(stage,16/9);
 return stage;
}

// Guaranteed result image: attempt live Three.js podium capture first.
// If WebGL capture is blocked on Android, draw a local podium scene on 2D canvas.

function endCeremonyStage(){
 releasePodiumPreview();
 if(!ceremonyStage)return;
 const old=ceremonyStage;ceremonyStage=null;
 try{
  const canvas=renderer.domElement,shade=$('shade');
  shade.parentNode.insertBefore(canvas,shade);
  canvas.removeAttribute('style');
  const protectedMaps=new Set([furMaterialTexture,contactShadowTexture,...animalPatternCache.values()]);
  const maps=new Set();old.scene.traverse(o=>{if(o.isMesh)for(const material of (Array.isArray(o.material)?o.material:[o.material]))if(material?.map?.isCanvasTexture&&!protectedMaps.has(material.map)&&!sharedMaterials.has(material))maps.add(material.map);});
  for(const rig of [human,opponent])rig.root.traverse(o=>{if(o.isMesh)for(const material of (Array.isArray(o.material)?o.material:[o.material]))maps.delete(material?.map);});
  for(const map of maps)map.dispose();
  // LightShadow owns GPU render targets separately from mesh materials.
  old.scene.traverse(o=>{if(o.isLight&&o.shadow){try{if(typeof o.shadow.dispose==='function')o.shadow.dispose();else{o.shadow.map?.dispose();o.shadow.mapPass?.dispose();}}catch(error){console.warn('Podium shadow release',error)}}});
  disposeModel(old.scene);
 }catch(e){console.warn('3D podium release',e)}
 $('result3DWindow').hidden=true;$('resultPhoto').hidden=true;
 racePicture=null;raceShareBlob=null;raceShareCanvas=null;manualXSharePrepared=false;const shareButton=$('shareRace');if(shareButton)shareButton.textContent='写真と結果をXで共有';podiumRetryAttempts=0;podiumRetryFrame=0;renderer.setRenderTarget(null);renderer.setScissorTest(false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.35:1.85));initResize();
}
// Some Android WebViews throw (rather than return null) for optional 2D
// context attributes. Retry with progressively simpler options so a working
// canvas can still receive the real 3D GPU screenshot.
function podiumCanvas2D(canvas){
 for(const options of [{alpha:false,willReadFrequently:true},{alpha:false},undefined]){
  try{const context=canvas.getContext('2d',options);if(context)return context}
  catch(error){console.warn('Podium 2D context option unsupported',error)}
 }
 return null;
}
// Three.js setViewport/setScissor accept logical pixels on the default framebuffer.
function podiumPhysicalViewport(x,y,w,h){
 const ratio=renderer.getPixelRatio()||1;
 renderer.setViewport(x/ratio,y/ratio,w/ratio,h/ratio);
}
function podiumPhysicalScissor(x,y,w,h){
 const ratio=renderer.getPixelRatio()||1;
 renderer.setScissor(x/ratio,y/ratio,w/ratio,h/ratio);
}
// Some mobile drivers report NO_ERROR but return a cleared full-frame read.
 // Sample both halves before deciding whether to retry the same target in strips.
function podiumReadbackHasContent(pixels,w,h){
 if(!pixels||pixels.length!==w*h*4||w<2||h<1)return false;
 const halves=[{n:0,opaque:0,min:255,max:0},{n:0,opaque:0,min:255,max:0}];
 const step=Math.max(1,Math.floor(Math.min(w,h)/48));
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
  const p=(y*w+x)*4,b=halves[x<w/2?0:1];b.n++;
  if(pixels[p+3]<245)continue;
  b.opaque++;
  const l=(pixels[p]*3+pixels[p+1]*6+pixels[p+2])/10;
  b.min=Math.min(b.min,l);b.max=Math.max(b.max,l);
 }
 return halves.every(b=>b.n>0&&b.opaque>=b.n*.95)&&Math.max(...halves.map(b=>b.max))-Math.min(...halves.map(b=>b.min))>=12;
}
function capturePodiumFromGPU(ctx,w,h,lowMemory=false){
 // A fresh offscreen framebuffer is essential on Android: the visible WebGL
 // drawing buffer may already have been discarded by the compositor.
 const target=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false,format:T.RGBAFormat,type:T.UnsignedByteType});
 // Render-target viewport is in physical pixels, unlike renderer.setViewport
 // which multiplies by devicePixelRatio on the default framebuffer.
 target.viewport.set(0,0,w,h);
 target.scissor.set(0,0,w,h);
 target.scissorTest=false;
 const previousTarget=renderer.getRenderTarget();
 const previousClearColor=new T.Color();
 renderer.getClearColor(previousClearColor);
 const previousClearAlpha=renderer.getClearAlpha();
 const previousAutoClear=renderer.autoClear;
 const previousShadows=renderer.shadowMap.enabled;
 // Editor mode uses a clipped viewport. Preserve and reset it explicitly for
 // offscreen podium capture, including captures started before the next frame.
 const previousViewport=renderer.getViewport(new T.Vector4());
 const previousScissor=renderer.getScissor(new T.Vector4());
 const previousScissorTest=renderer.getScissorTest();
 try{
  // Do not set the global viewport here: binding the target applies its
  // own physical-pixel viewport without a second DPR multiplication.
  renderer.setScissorTest(false);
  // Android GPUs can fail allocating a depth texture plus a shadow atlas
  // simultaneously. Retry with a flat-lit REAL 3D scene before giving up.
  if(lowMemory)renderer.shadowMap.enabled=false;
  // Force current world transforms before the offscreen pass. On some
  // Android WebViews the awards stage was rebuilt between animation frames,
  // leaving stale matrices and a background-only photograph.
  ceremonyStage.scene.updateMatrixWorld(true);
  ceremonyStage.camera.updateMatrixWorld(true);
  renderer.setRenderTarget(target);
  // Three.js initializes the render target lazily. Inspect the actual bound
  // target after rendering, not a stale/default framebuffer before allocation.
  renderer.autoClear=true;
  renderer.setClearColor(0x657783,1);
  renderer.clear(true,true,true);
  renderer.render(ceremonyStage.scene,ceremonyStage.camera);
  // Rebind the real capture target: rendering may change GL bindings.
  // Android drivers can report a complete default framebuffer even when
  // the offscreen depth/color attachments are incomplete.
  renderer.setRenderTarget(target);
  // Do not check the currently bound framebuffer here: WebGLRenderer may
  // bind its own framebuffer during render, especially on Android WebView.
  // readRenderTargetPixels below binds the requested target explicitly;
  // its GL error and nonblank-pixel checks validate the actual photograph.
  // Force the offscreen draw to complete before Android WebView readback.
  // Some tile-based mobile GPUs otherwise return the cleared target while
  // the live podium still renders correctly. Keep this inside the capture
  // path so the race animation never pays for a blocking GPU flush.
  const captureGL=renderer.getContext();
  if(captureGL.isContextLost?.())throw Error('Podium WebGL context lost');
  captureGL.finish();
  // Three.js may restore or switch framebuffer bindings during render.
  // Checking the *current* GL framebuffer here can inspect the default
  // framebuffer instead of this render target, rejecting a valid 3D frame.
  // readRenderTargetPixels explicitly binds the target before reading it.
  const gl=renderer.getContext();
  // Clear errors left by the preview pass before this independent readback.
  // A stale GL error is not proof that the newly rendered podium failed.
  for(let n=0;n<8&&gl.getError()!==gl.NO_ERROR;n++){}
  const pixels=new Uint8Array(w*h*4);
  // WebGL readPixels is synchronous. Check the target framebuffer after
  // Three.js binds it, rather than sampling the default Android framebuffer.
  // A partial/unsupported target must not be accepted as a saved photograph.
  // Android tile GPUs can reject a large read even when the real 3D podium
  // rendered correctly. Retry bounded strips from the SAME render target.
  let readError=gl.NO_ERROR,wholeReadOK=false;
  try{
   renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
   readError=gl.getError();
   wholeReadOK=readError===gl.NO_ERROR;
  }catch(error){console.warn('Full podium readback unavailable; trying strips',error)}
  if(wholeReadOK&&!podiumReadbackHasContent(pixels,w,h))wholeReadOK=false;
  if(!wholeReadOK){
   for(let n=0;n<8&&gl.getError()!==gl.NO_ERROR;n++){}
   const stripRows=Math.max(1,Math.min(h,Math.floor(65536/Math.max(1,w*4))));
   for(let y=0;y<h;y+=stripRows){
    const rows=Math.min(stripRows,h-y);
    const part=new Uint8Array(w*rows*4);
    renderer.readRenderTargetPixels(target,0,y,w,rows,part);
    readError=gl.getError();
    if(readError!==gl.NO_ERROR)throw Error('Podium strip readback error '+readError+' at '+y);
    pixels.set(part,y*w*4);
   }
  }
  // Reject cleared / partial readback before copying or encoding it.
  // A coloured runner or animal can have almost uniform luminance. Reject
  // truly blank GPU readbacks using RGB range as well as brightness, matching
  // the subsequent canvas/encoded-photo validators on Android.
  let opaque=0,low=255,high=0;
  let minR=255,maxR=0,minG=255,maxG=0,minB=255,maxB=0;
  const halfOpaque=[0,0];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;
   if(pixels[i+3]<245)continue;
   opaque++;halfOpaque[x<w/2?0:1]++;
   const red=pixels[i],green=pixels[i+1],blue=pixels[i+2];
   const light=(red*3+green*6+blue)/10;
   low=Math.min(low,light);high=Math.max(high,light);
   minR=Math.min(minR,red);maxR=Math.max(maxR,red);
   minG=Math.min(minG,green);maxG=Math.max(maxG,green);
   minB=Math.min(minB,blue);maxB=Math.max(maxB,blue);
  }
  const colourRange=Math.max(maxR-minR,maxG-minG,maxB-minB);
  if(opaque<w*h*.95||Math.max(high-low,colourRange)<45||
     halfOpaque.some(n=>n<w*h*.45))
   throw Error('Incomplete or uniform podium GPU readback');
  // A stadium-only frame can pass whole-frame contrast checks even when the
  // actual runner and opponent are outside the camera. Validate the portrait
  // before committing the pixels to the final result canvas.
  // Validate the real GPU portrait in the final canvas rather than allocating
  // a second full-resolution RGBA canvas. Android WebView often fails when
  // GPU readback, the result canvas and a duplicate validation canvas coexist.
  // A failed validation is cleared by the caller before any fallback is shown.
  // Flip bottom-up GPU rows in place. Avoid a second full-frame RGBA
  // allocation while Android still holds the framebuffer and readback.
  const stride=w*4,swapRow=new Uint8Array(stride);
  for(let y=0,half=Math.floor(h/2);y<half;y++){
   const top=y*stride,bottom=(h-1-y)*stride;
   swapRow.set(pixels.subarray(top,top+stride));
   pixels.copyWithin(top,bottom,bottom+stride);
   pixels.set(swapRow,bottom);
  }
  // ImageData shares the readback buffer: no extra full-frame copy.
  // Validate the already-read GPU bytes before allocating ImageData or touching
  // the destination canvas. getImageData() here doubled peak RAM on Android
  // and could fail even when the actual 3D framebuffer was valid.
  if(!podiumPixelsValid(null,w,h,pixels))throw Error('Podium subjects not visible in GPU readback');
  // Older Android WebViews may expose CanvasRenderingContext2D but lack the
  // global ImageData constructor. Reuse the GPU readback in modern browsers;
  // fall back to the context's own ImageData allocation only when necessary.
  const clamped=new Uint8ClampedArray(pixels.buffer);
  let frame;
  if(typeof ImageData==='function'){
    try{frame=new ImageData(clamped,w,h)}
    catch(error){console.warn('Podium ImageData constructor unavailable; using canvas allocation',error)}
   }
   if(!frame){frame=ctx.createImageData(w,h);frame.data.set(clamped)}
  ctx.putImageData(frame,0,0);
  return;

 }finally{
  renderer.setRenderTarget(previousTarget);
  renderer.setViewport(previousViewport);
  renderer.setScissor(previousScissor);
  renderer.setScissorTest(previousScissorTest);
  renderer.setClearColor(previousClearColor,previousClearAlpha);
  renderer.autoClear=previousAutoClear;
  renderer.shadowMap.enabled=previousShadows;
  target.dispose();
 }
}
// Reject cleared/blank frames before applying result text: otherwise a
// screenshot with only the footer appears to have captured successfully.
// Validate actual subjects, not merely a varied stadium background.
// A bright sky and dark stands alone must never count as a successful portrait.
function podiumPixelsValid(ctx,w,h,rgbaPixels=null){
 // The offscreen GPU path supplies vertically corrected raw RGBA pixels.
 // Other capture paths continue to validate their existing 2D canvas.
 const data=rgbaPixels||ctx.getImageData(0,0,w,h).data;
 const pixelIndex=(x,y)=>(Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x)))*4;
 const luminance=(x,y)=>{
  const p=pixelIndex(x,y);
  return (data[p]*3+data[p+1]*6+data[p+2])/10;
 };
 // A bright white runner against a blue/green rival can have similar
 // luminance. Include per-channel contrast to avoid rejecting real 3D photos.
 const colourEdge=(x,y,nx,ny)=>{
  const a=pixelIndex(x,y),b=pixelIndex(nx,ny);
  return Math.max(Math.abs(data[a]-data[b]),Math.abs(data[a+1]-data[b+1]),Math.abs(data[a+2]-data[b+2]));
 };
 // Low-memory Android captures can contain valid subjects without both
 // near-white and near-black pixels. Check RGB range plus subject-region edges.
 let total=0,min=255,max=0,minR=255,maxR=0,minG=255,maxG=0,minB=255,maxB=0;
 let sampled=0;
 const step=Math.max(2,Math.floor(Math.min(w,h)/45));
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
  const p=(y*w+x)*4;
  sampled++;
  if(data[p+3]<245)continue;
  const l=luminance(x,y);total++;
  min=Math.min(min,l);max=Math.max(max,l);
  minR=Math.min(minR,data[p]);maxR=Math.max(maxR,data[p]);
  minG=Math.min(minG,data[p+1]);maxG=Math.max(maxG,data[p+1]);
  minB=Math.min(minB,data[p+2]);maxB=Math.max(maxB,data[p+2]);
 }
 const colourRange=Math.max(maxR-minR,maxG-minG,maxB-minB);
 if(!(total>100&&total>=sampled*.95&&Math.max(max-min,colourRange)>45))return false;
 // Compare local contrast in the two expected character positions.
 // Large 3D models and podiums must create edges across these regions.
 // The left and center crops exclude the decorative stadium stands.
 // Scan the complete foreground region at a resolution-independent grid.
 // The previous seven fixed columns could miss thin runners, tall dinosaurs,
 // and off-centre rivals even when both 3D models were clearly rendered.
 // Ignore the lower caption strip and upper spectator stands.
 // Check BOTH subjects independently. A textured stadium or one visible
 // runner used to pass the combined edge test, producing an empty opponent
 // in the saved photo. Keep the scan proportional to the output resolution.
 // The camera fits both small runners and enormous beasts dynamically.
 // Overlapping foreground regions avoid rejecting valid real-3D photos when
 // both models project close to the centre of a narrow Android viewport.
 const dx=Math.max(2,Math.round(w*.012)),dy=Math.max(2,Math.round(h*.020));
 const regions=[[.08,.61],[.39,.92]];
 let totalSamples=0,totalEdges=0;
 for(const [left,right] of regions){
  let strongEdges=0,edgeSum=0,samples=0;
  for(let y=Math.round(h*.12);y<Math.round(h*.86);y+=dy){
   for(let x=Math.round(w*left);x<Math.round(w*right);x+=dx){
    const l=luminance(x,y);
    const edge=Math.max(Math.abs(l-luminance(x+dx,y)),
                        Math.abs(l-luminance(x,y+dy)),
                        colourEdge(x,y,x+dx,y),colourEdge(x,y,x,y+dy));
    if(edge>24)strongEdges++;
    edgeSum+=edge;samples++;
   }
  }
  if(samples<35||strongEdges<Math.max(5,samples*.012)||edgeSum/samples<=3)return false;
  totalSamples+=samples;totalEdges+=strongEdges;
 }
 return totalSamples>80&&totalEdges>=Math.max(12,totalSamples*.018);
}
function captureCeremonyPhoto(){
 if(!ceremonyStage)return false;
 // Retry at progressively smaller 16:9 resolutions on memory-constrained GPUs.
// A failed full-size framebuffer should not cause three identical failed attempts.
 let success=false;
 // Query the actual GPU rather than assuming every Android WebView can
 // allocate the same render target. The photo remains a genuine 3D capture.
 // WebGL capability queries can throw while Android is restoring its context.
 // Do not let that exception abort the result screen or its retry scheduler.
 let maxTexture=2048,maxRenderbuffer=2048;
 try{
  const gl=renderer.getContext();
  if(!gl||gl.isContextLost?.()){
   console.warn('Podium photo deferred: WebGL context lost');
   return false;
  }
  // Broken Android WebViews sometimes return zero, NaN or implausible limits.
  // Never allocate an oversized framebuffer based on an invalid capability.
  const safeLimit=value=>Number.isFinite(value)&&value>=64?Math.floor(value):512;
  maxTexture=safeLimit(gl.getParameter(gl.MAX_TEXTURE_SIZE));
  maxRenderbuffer=safeLimit(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
 }catch(error){
  // Some Android WebViews reject capability queries even with a usable
  // WebGL context. Attempt a conservative real-3D framebuffer instead of
  // abandoning every capture path before the first render.
  console.warn('Podium GPU limits unavailable; trying conservative 3D capture',error);
  maxTexture=512;
  maxRenderbuffer=512;
 }
 // A 16:9 target must fit BOTH the texture width and framebuffer height.
 // Preserve the full-size portrait where possible; avoid impossible GPU sizes.
 // The colour and depth attachments share the same width and height.
 // Both must fit their reported GPU limits; never round a tiny limit up
 // to an allocation that the device has already reported as unsupported.
 const maxWidth=Math.floor(Math.min(maxTexture,maxRenderbuffer,
  maxTexture*16/9,maxRenderbuffer*16/9)/16)*16;
 if(maxWidth<64){
  console.warn('Podium GPU limits too small for a verified 3D photograph');
  return false;
 }
 const widths=(mobile?[640,512,384,256]:[960,768,576,384])
  .filter(width=>width<=maxWidth);
 // Never allocate a fallback larger than the reported GPU limit.
 if(!widths.length)widths.push(Math.floor(maxWidth/16)*16);
 const w=widths[Math.min(podiumRetryAttempts,widths.length-1)],h=Math.round(w*9/16);
 const photo=document.createElement('canvas');photo.width=w;photo.height=h;
 try{
  const ctx=podiumCanvas2D(photo);
  if(!ctx)throw Error('Canvas 2D context unavailable');
  // Prefer the explicit GPU framebuffer: mobile WebGL canvases may clear
  // their default drawing buffer before drawImage reads it.
  fitPodiumCamera(ceremonyStage,w/h);
  let captured=false;
  try{
   // capturePodiumFromGPU validates the real 3D portrait before returning.
   // Avoid a second full-frame getImageData readback on memory-limited Android.
   capturePodiumFromGPU(ctx,w,h);
   captured=true;
  }catch(e){console.warn('Offscreen podium capture unavailable',e)}
  // Preserve portrait detail on Android: retry the SAME resolution without
  // the expensive shadow atlas before degrading to a smaller photograph.
  // This remains a genuine 3D render of the customized runner and rival.
  if(!captured){
   try{
    fitPodiumCamera(ceremonyStage,w/h);
    capturePodiumFromGPU(ctx,w,h,true);
    captured=true;
   }catch(e){console.warn('Shadow-free full-size 3D podium capture unavailable',e)}
  }
  // Independent GPU fallback: progressively smaller real-3D framebuffers.
  // Reuse ONE small validation canvas rather than allocating a new canvas on
  // each retry. Android WebViews may reject 384px FBOs but accept 256px.
  if(!captured){
   const reduced=document.createElement('canvas');
   const reducedCtx=podiumCanvas2D(reduced);
   if(reducedCtx){
    const sizes=[Math.min(w,384),Math.min(w,256)];
    for(const reducedW of [...new Set(sizes)]){
     const reducedH=Math.round(reducedW*9/16);
     try{
      reduced.width=reducedW;reduced.height=reducedH;
      fitPodiumCamera(ceremonyStage,reducedW/reducedH);
      // The reduced real-3D GPU frame has already passed portrait validation.
      capturePodiumFromGPU(reducedCtx,reducedW,reducedH,true);
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(reduced,0,0,w,h);
      captured=true;
      break;
     }catch(e){console.warn('Low-memory 3D podium capture unavailable at '+reducedW+'px',e)}
    }
   }
  }
  if(!captured){
   // A failed readback may have left partial pixels in the output canvas.
   // Clear them before trying the live framebuffer, so a failed fallback
   // cannot accidentally pass validation with remnants of the GPU attempt.
   ctx.clearRect(0,0,w,h);
   // Preserve the active WebGL drawing buffer on Android. Resizing the
   // renderer here reallocates the default framebuffer and can leave a
   // permanently grey podium or lose the WebGL context on memory-limited
   // devices. Draw a fresh frame at the existing preview resolution and
   // downsample its pixels into the photo canvas instead.
   // A failed offscreen capture can leave editor scissor/viewport state active.
   // The live fallback must render into the entire default framebuffer, not
   // the stale editor rectangle, or the resulting photograph can be blank.
   // The default-buffer fallback must not leak its centered capture viewport
   // into the live ceremony or the next race. Restore even when readPixels,
   // canvas copying, or validation throws on Android WebView.
   const savedViewport=renderer.getViewport(new T.Vector4());
   const savedScissor=renderer.getScissor(new T.Vector4());
   const savedScissorTest=renderer.getScissorTest();
   const savedTarget=renderer.getRenderTarget();
   const savedAutoClear=renderer.autoClear;
   try{
   renderer.setRenderTarget(null);
   renderer.setScissorTest(false);
   const liveBuffer=renderer.getDrawingBufferSize(new T.Vector2());
   podiumPhysicalViewport(0,0,liveBuffer.x,liveBuffer.y);
   const live=renderer.domElement;
   if(!live.width||!live.height)throw Error('Podium preview framebuffer unavailable');
   const liveAspect=live.width/live.height;
   const photoAspect=w/h;
   // Render the actual 3D portrait into a centered 16:9 viewport. Fitting
   // the camera to the full phone screen and cropping afterwards can cut
   // off the opponent or avatar on tall Android devices.
   const portraitW=Math.max(1,Math.floor(Math.min(liveBuffer.x,liveBuffer.y*photoAspect)));
   const portraitH=Math.max(1,Math.floor(Math.min(liveBuffer.y,liveBuffer.x/photoAspect)));
   const portraitX=Math.floor((liveBuffer.x-portraitW)/2);
   const portraitY=Math.floor((liveBuffer.y-portraitH)/2);
   fitPodiumCamera(ceremonyStage,portraitW/portraitH);
   podiumPhysicalScissor(0,0,liveBuffer.x,liveBuffer.y);
   renderer.autoClear=true;
   renderer.clear(true,true,true);
   podiumPhysicalViewport(portraitX,portraitY,portraitW,portraitH);
   ceremonyStage.scene.updateMatrixWorld(true);
   ceremonyStage.camera.updateMatrixWorld(true);
   renderer.render(ceremonyStage.scene,ceremonyStage.camera);
   // Read the live WebGL framebuffer synchronously before Android WebView's
   // compositor can discard it. This is a third independent real-3D capture
   // path when both offscreen GPU render targets are unavailable.
   try{
    const gl=renderer.getContext();
    if(gl.isContextLost?.())throw Error('WebGL context lost');
    const pw=gl.drawingBufferWidth,ph=gl.drawingBufferHeight;
    if(pw>0&&ph>0){
     // Read only the centered 16:9 portrait region, bounded to a mobile-safe
     // framebuffer allocation. WebGL readPixels uses bottom-left coordinates.
     const aspect=w/h;
     // Read the entire 16:9 podium in bounded strips; do not crop out the
     // runner or rival on high-density Android WebView drawing buffers.
     const cropW=Math.max(1,Math.floor(Math.min(pw,ph*aspect)));
     const cropH=Math.max(1,Math.floor(Math.min(ph,pw/aspect)));
     if(cropW<16||cropH<9)throw Error('Default framebuffer too small');
     const rx=Math.floor((pw-cropW)/2),ry=Math.floor((ph-cropH)/2);
     // Keep strip allocations bounded even on high-DPI Android displays.
     // Use the shared context fallback: WebView can THROW for 2D options.
     // Capture at native GPU resolution, then downsample into the final
     // real-3D photograph without ever allocating a full-size duplicate.
     const stripH=Math.max(1,Math.min(cropH,Math.floor((mobile?640*360:960*540)/cropW)));
     const scan=document.createElement('canvas');scan.width=cropW;scan.height=stripH;
     const scanCtx=podiumCanvas2D(scan);
     if(!scanCtx)throw Error('Readback canvas unavailable');
     const raw=new Uint8Array(cropW*stripH*4);
     const stride=cropW*4,swap=new Uint8Array(stride);
     gl.finish();
     for(let n=0;n<8&&gl.getError()!==gl.NO_ERROR;n++){}
     for(let y=0;y<cropH;y+=stripH){
      const rows=Math.min(stripH,cropH-y);
      gl.readPixels(rx,ry+y,cropW,rows,gl.RGBA,gl.UNSIGNED_BYTE,raw.subarray(0,rows*stride));
      if(gl.getError()!==gl.NO_ERROR)throw Error('Default framebuffer strip readback failed');
      for(let row=0,half=Math.floor(rows/2);row<half;row++){
       const top=row*stride,bottom=(rows-1-row)*stride;
       swap.set(raw.subarray(top,top+stride));
       raw.copyWithin(top,bottom,bottom+stride);
       raw.set(swap,bottom);
      }
      // Some WebViews reject createImageData after a GPU memory warning.
      // A failed strip must not leave partially copied pixels classified as
      // a valid photo; the outer catch clears them before the next fallback.
      // Android WebView may reject createImageData while the WebGL readback
      // itself is valid. Try the independent ImageData constructor before
      // abandoning the real 3D framebuffer and showing a blank portrait.
      let frame;
      try{
       frame=scanCtx.createImageData(cropW,rows);
       frame.data.set(raw.subarray(0,rows*stride));
      }catch(imageDataError){
       if(typeof ImageData!=='function')throw imageDataError;
       frame=new ImageData(new Uint8ClampedArray(raw.subarray(0,rows*stride)),cropW,rows);
      }
      scanCtx.putImageData(frame,0,0);
      // GPU rows run bottom-up. Place each flipped strip at its correct
      // vertical location, preserving the entire podium and both models.
      const destTop=h*(cropH-y-rows)/cropH;
      const destBottom=h*(cropH-y)/cropH;
      ctx.drawImage(scan,0,0,cropW,rows,0,destTop,w,destBottom-destTop);
     }
     captured=podiumPixelsValid(ctx,w,h);
    }
   }catch(readErr){console.warn('Default WebGL readback unavailable',readErr)}
   if(!captured){
    ctx.clearRect(0,0,w,h);
    const cropW=liveAspect>photoAspect?live.height*photoAspect:live.width;
    const cropH=liveAspect<photoAspect?live.width/photoAspect:live.height;
    const sx=(live.width-cropW)*.5,sy=(live.height-cropH)*.5;
    ctx.drawImage(live,sx,sy,cropW,cropH,0,0,w,h);
    captured=podiumPixelsValid(ctx,w,h);
   }
   }finally{
    renderer.setRenderTarget(savedTarget);
    renderer.setViewport(savedViewport);
    renderer.setScissor(savedScissor);
    renderer.setScissorTest(savedScissorTest);
    renderer.autoClear=savedAutoClear;
   }
  }
  if(!captured)throw Error('Podium framebuffer is empty or uniform');
  // Only a snapshot of the actual game models is used. No illustrated substitute.
  // Low-memory Android capture may be only 256x144. A fixed 84px footer
  // obscured most of the actual 3D subjects, making valid photos look blank.
  // Scale the caption and its safe margins with the real framebuffer size.
  const photoScale=Math.min(1,w/640,h/360);
  const footerH=Math.round(62*photoScale);
  const start=h-footerH,gradient=ctx.createLinearGradient(0,start,0,h);
  gradient.addColorStop(0,'rgba(8,20,25,0)');gradient.addColorStop(.22,'rgba(8,20,25,.82)');gradient.addColorStop(1,'rgba(8,20,25,.96)');
  ctx.fillStyle=gradient;ctx.fillRect(0,start,w,footerH);
  const margin=Math.round(24*photoScale);
  ctx.fillStyle='#fff9ee';ctx.textAlign='left';
  ctx.font='600 '+Math.max(8,Math.round(19*photoScale))+'px system-ui,sans-serif';
  ctx.fillText('動物と100m走 / '+raceName,margin,start+Math.round(20*photoScale),w-margin*2);
  ctx.font='800 '+Math.max(12,Math.round(30*photoScale))+'px system-ui,sans-serif';
  ctx.fillText(resultText,margin,start+Math.round(43*photoScale),w-margin*2);
  ctx.textAlign='right';ctx.fillStyle='#ccd7d4';
  ctx.font='500 '+Math.max(7,Math.round(13*photoScale))+'px sans-serif';
  ctx.fillText('techmew.github.io/human-vs-beasts/',w-Math.round(20*photoScale),h-Math.round(8*photoScale),w-margin*2);
  // A valid WebGL readback is already held in the canvas. Android WebView
  // may block synchronous toDataURL even though asynchronous toBlob works.
  // Keep the captured pixels for Save/Share instead of discarding them.
  racePicture=photo;
  cacheRaceSharePhoto(photo);
  ceremonyStage.photoCaptured=true;
  // Show the validated pixels immediately, without waiting for Android's
  // potentially unreliable image decoder. Keep the real WebGL scene underneath.
  try{showCapturedPodiumCanvas(photo)}catch(err){console.warn('Canvas podium preview unavailable',err)}
  success=true;
  // Android WebView can freeze or lose the GPU context when encoding the
  // full photograph synchronously. The real 3D snapshot is already visible
  // in a canvas and pre-encoding for Share runs independently. Use toBlob
  // for the preview on mobile; never block the race result screen on toDataURL.
  if(mobile){
   $('shareHelp').textContent='3D表彰台写真を保存・共有できます。';
   return true;
  }
  let src='';
  for(const format of ['image/jpeg','image/png']){
   try{
    const candidate=format==='image/jpeg'?photo.toDataURL(format,.88):photo.toDataURL(format);
    if(candidate.startsWith('data:'+format+';base64,')&&candidate.length>2000){src=candidate;break}
   }catch(exportErr){console.warn('Podium preview encoding unavailable',format,exportErr)}
  }
  if(src){
   // Data URL encoding can succeed while Android WebView fails to decode the
   // resulting image. Keep live 3D visible until the image actually loads.
   const token=++podiumPreviewToken;
   const image=$('resultPhoto');
   const probe=new Image();
   // A successful detached Image decode does not prove the visible DOM
   // <img> decoded: Android WebView can evict the data URL between the two.
   // Keep the actual 3D WebGL scene visible until the displayed image loads.
   let settled=false;
   const fallback=()=>{
    if(settled||token!==podiumPreviewToken||!ceremonyStage||racePicture!==photo)return;
    settled=true;clearTimeout(previewTimer);
    image.onload=null;image.onerror=null;image.removeAttribute('src');
    image.hidden=true;$('result3DWindow').hidden=false;
    $('shareHelp').textContent='3D表彰台を表示中です。写真は保存・共有できます。';
    void showAsyncPodiumPreview(photo);
   };
   const previewTimer=setTimeout(fallback,2400);
   probe.onload=()=>{
    if(settled||token!==podiumPreviewToken||!ceremonyStage||racePicture!==photo){clearTimeout(previewTimer);return}
    image.onload=()=>{
     if(settled||token!==podiumPreviewToken||!ceremonyStage||racePicture!==photo)return;
     if(!image.naturalWidth||!image.naturalHeight){fallback();return}
     settled=true;clearTimeout(previewTimer);
     image.onload=null;image.onerror=null;
     if(mobile){
      // Android may decode an IMG but composite it as grey. Keep verified 3D pixels.
      image.hidden=true;$('result3DWindow').hidden=false;
      showCapturedPodiumCanvas(photo);
     }else{
      image.hidden=false;$('result3DWindow').hidden=true;
      clearCapturedPodiumCanvas();
     }
     $('shareHelp').textContent='3D表彰台写真を保存・共有できます。';
    };
    image.onerror=fallback;
    image.src=src;
    // Cached data URLs may complete synchronously without firing onload.
    if(image.complete&&image.naturalWidth&&image.naturalHeight)image.onload();
   };
   probe.onerror=fallback;
   probe.src=src;
   image.hidden=true;$('result3DWindow').hidden=false;
   $('shareHelp').textContent='3D表彰台写真を確認中。保存・共有は利用できます。';
  }else{
   // Preserve the actual 3D podium as the preview; never substitute 2D art.
   // The valid photo canvas remains available to the async save/share path.
   $('resultPhoto').hidden=true;$('result3DWindow').hidden=false;
   $('shareHelp').textContent='3D表彰台写真を準備中。保存・共有も利用できます。';
   void showAsyncPodiumPreview(photo);
  }
 }catch(err){
  console.warn('3D image capture blocked; show live 3D podium instead',err);
  // A failed retry must not erase a previously validated photograph.
  // This is especially important after Android restores a lost GPU context.
  if(racePicture&&racePicture.width>0&&racePicture.height>0){
   ceremonyStage.photoCaptured=true;
   try{showCapturedPodiumCanvas(racePicture)}
   catch(previewError){console.warn('Saved 3D podium preview unavailable',previewError)}
   $('shareHelp').textContent='撮影済みの3D写真を保存・共有できます。';
  }else{
   racePicture=null;
   releasePodiumPreview();
   $('resultPhoto').hidden=true;$('result3DWindow').hidden=false;
   ceremonyStage.photoCaptured=false;
   $('shareHelp').textContent='3D表彰台を表示中。写真を再取得しています。';
  }
 }finally{
  if(ceremonyStage){
   // Restore the live 3D preview only while it is visible. After an encoded
   // photo is displayed, reallocating a hidden WebGL buffer on Android is
   // unnecessary and may lose the context before the next race.
   const view=$('result3DWindow');
   if(!view.hidden){
    const pw=Math.max(320,view.clientWidth||340),ph=Math.max(180,view.clientHeight||192);
    renderer.setRenderTarget(null);
    // Reallocating the WebGL drawing buffer after every capture can evict
    // Android's context, even when the preview dimensions did not change.
    // Only resize when the CSS dimensions or pixel ratio actually differ.
    const desiredRatio=Math.min(1.4,devicePixelRatio||1);
    const currentSize=renderer.getSize(new T.Vector2());
    if(Math.abs(renderer.getPixelRatio()-desiredRatio)>.001)
     renderer.setPixelRatio(desiredRatio);
    if(Math.abs(currentSize.x-pw)>1||Math.abs(currentSize.y-ph)>1)
     renderer.setSize(pw,ph,false);
    // A failed default-framebuffer readback leaves the centered 16:9
    // viewport active. Reset all clipping state before presenting the live
    // podium, otherwise Android may show a narrow/grey partial frame.
    renderer.setScissorTest(false);
    podiumPhysicalViewport(0,0,renderer.domElement.width,renderer.domElement.height);
    podiumPhysicalScissor(0,0,renderer.domElement.width,renderer.domElement.height);
    fitPodiumCamera(ceremonyStage,pw/ph);
    if(!success){
     renderer.clear(true,true,true);
     renderer.render(ceremonyStage.scene,ceremonyStage.camera);
    }
   }
  }
 }
 return success;
}
function makeRacePhoto(){
 // Release the previous ceremony before showing the new preview. Releasing
 // it hides both result surfaces; doing that after unhiding the preview left
 // Android with an invisible live 3D fallback whenever capture failed.
 if(ceremonyStage)endCeremonyStage();
 racePicture=null;releasePodiumPreview();podiumRetryAttempts=0;podiumRetryFrame=0;
 const preview=$('result3DWindow');preview.hidden=false;
 $('resultPhoto').hidden=true;
 try{
  // Build the podium before transferring the live WebGL canvas; a failed
  // model construction must never leave the gameplay canvas detached.
  try{
   ceremonyStage=buildPodiumPhoto();
  }catch(primaryError){
   // Keep a genuine 3D portrait even if decorative podium construction fails.
   // Clone the live customized runner and selected opponent, never use 2D art.
   console.warn('Full podium unavailable; using minimal 3D portrait',primaryError);
   const sc=new T.Scene();sc.background=new T.Color(0x657783);
   sc.add(new T.HemisphereLight(0xffffff,0x556677,2.0));
   const light=new T.DirectionalLight(0xffe8ce,2.1);light.position.set(-4,9,8);sc.add(light);
   // A failed decorative stage must still produce a genuine, recognizable
   // 3D podium portrait, with both real race rigs and a winner's medal.
   // Object3D.clone() shares mesh geometry and materials with the live race.
   // The result stage is disposed on retry; deep-copy GPU resources here so
   // disposing a fallback podium cannot corrupt the next race or avatar editor.
   function isolatedPodiumClone(source){
    const copy=source.clone(true);
    copy.traverse(node=>{
     if(!node.isMesh)return;
     if(node.geometry)node.geometry=node.geometry.clone();
     if(Array.isArray(node.material))node.material=node.material.map(m=>m?.clone?.()||m);
     else if(node.material?.clone)node.material=node.material.clone();
     // Material maps may be shared safely: disposeModel never disposes maps.
    });
    return copy;
   }
   const runner=isolatedPodiumClone(human.root),beast=isolatedPodiumClone(opponent.root);
   const winner=lastResultWon?runner:beast;
   const floorMat=new T.MeshStandardMaterial({color:0x34454f,roughness:.82});
   const goldMat=new T.MeshStandardMaterial({color:0xd9b46b,metalness:.52,roughness:.34});
   const ground=new T.Mesh(new T.PlaneGeometry(40,32),floorMat);
   ground.rotation.x=-Math.PI/2;ground.position.y=-.06;sc.add(ground);
   const steps=[{x:0,y:1.12,width:2.15},{x:-2.4,y:.67,width:1.9}];
   for(const step of steps){
    const block=new T.Mesh(new T.BoxGeometry(step.width,step.y,1.65),floorMat);
    block.position.set(step.x,step.y/2,.1);sc.add(block);
    const cap=new T.Mesh(new T.BoxGeometry(step.width,.08,1.7),goldMat);
    cap.position.set(step.x,step.y+.04,.1);sc.add(cap);
   }
   function placeFallbackModel(model,x,top){
    model.position.set(x,0,.1);model.rotation.set(0,0,0);
    model.visible=true;model.updateMatrixWorld(true);
    let box=new T.Box3().setFromObject(model);
    if(box.isEmpty()||!box.min.toArray().concat(box.max.toArray()).every(Number.isFinite))throw primaryError;
    // Fit the fallback portrait too: a giant rival must not hide the runner.
    const size=box.getSize(new T.Vector3());
    if(size.y<=.001)throw primaryError;
    const factor=Math.min(Math.max(1.24,Math.min(2.75,size.y))/size.y,1.70/Math.max(.001,size.x),3.15/Math.max(.001,size.z));
    model.scale.multiplyScalar(factor);model.updateMatrixWorld(true);
    box=new T.Box3().setFromObject(model);
    // Center asymmetric silhouettes on their own podium step.
    model.position.x+=x-(box.min.x+box.max.x)/2;
    model.position.y=top+.08-box.min.y;
    model.updateMatrixWorld(true);
   }
   placeFallbackModel(runner,lastResultWon?0:-2.4,lastResultWon?1.12:.67);
   placeFallbackModel(beast,lastResultWon?-2.4:0,lastResultWon?.67:1.12);
   sc.add(runner,beast);
   // Position the 3D medal in world coordinates, scaled to the actual
   // winner's anatomy; never replace the character with flat artwork.
   const winnerBounds=new T.Box3().setFromObject(winner);
   const size=new T.Vector3();winnerBounds.getSize(size);
   const medalSize=Math.max(.065,Math.min(.28,size.y*.14));
   const medal=new T.Mesh(new T.CylinderGeometry(medalSize,medalSize,.035,28),goldMat);
   medal.rotation.x=Math.PI/2;
   medal.position.set((winnerBounds.min.x+winnerBounds.max.x)/2,
     winnerBounds.min.y+size.y*.70,winnerBounds.max.z+.045);
   sc.add(medal);
   const ribbonMat=new T.MeshStandardMaterial({color:0x4d846f,roughness:.8});
   for(const side of [-1,1]){
    const ribbon=new T.Mesh(new T.BoxGeometry(medalSize*.15,medalSize*1.7,.018),ribbonMat);
    ribbon.position.set(medal.position.x+side*medalSize*.34,
      medal.position.y+medalSize*.8,medal.position.z-.025);
    ribbon.rotation.z=side*.33;sc.add(ribbon);
   }
   const bounds=new T.Box3().setFromObject(runner);
   bounds.union(new T.Box3().setFromObject(beast));
   bounds.union(new T.Box3().setFromObject(medal));
   if(bounds.isEmpty())throw primaryError;
   const camera=new T.PerspectiveCamera(39,16/9,.1,400);
   ceremonyStage={scene:sc,camera,fitBounds:{min:bounds.min.clone(),max:bounds.max.clone()}};
  }
  ceremonyStage.photoCaptured=false;
  const canvas=renderer.domElement;preview.appendChild(canvas);
  canvas.style.position='relative';canvas.style.inset='auto';canvas.style.width='100%';canvas.style.height='100%';
  const w=Math.max(320,preview.clientWidth||340),h=Math.max(180,preview.clientHeight||192);
  fitPodiumCamera(ceremonyStage,w/h);
  renderer.setRenderTarget(null);renderer.setScissorTest(false);
  renderer.setPixelRatio(Math.min(1.4,devicePixelRatio||1));renderer.setSize(w,h,false);
  renderer.setViewport(0,0,w,h);renderer.autoClear=true;
  renderer.render(ceremonyStage.scene,ceremonyStage.camera);
  // Show the live 3D podium before GPU capture on Android.
  // frame() captures after two rendered frames.
 }catch(err){
  console.warn('Could not create 3D podium',err);
  $('shareHelp').textContent='3D表彰台の描画に失敗しました。再試行してください。';
  if(ceremonyStage)endCeremonyStage();
  // A failed model build must not leave an empty grey result window visible.
  $('result3DWindow').hidden=true;
  $('resultPhoto').hidden=true;
  const canvas=renderer.domElement,shade=$('shade');
  if(shade?.parentNode&&canvas.parentNode!==shade.parentNode)shade.parentNode.insertBefore(canvas,shade);
  canvas.removeAttribute('style');
  initResize();
 }
}


// Race distance and finish time remain locked at 100m. The visual Pegasus
// travels farther, climbs and vanishes without changing awards or save state.
function isSkyRunner(kind){return kind==='pegasus'||kind==='unicorn'}
function unicornSkySpark(r){
 if(r.unicornSparkUntil)return;
 r.unicornSparkUntil=performance.now()+850;
 const point=opponent.bodyGroup.getWorldPosition(new T.Vector3()).project(camera);
 const rect=renderer.domElement.getBoundingClientRect();
 const x=Number.isFinite(point.x)?clamp((point.x+1)/2,.12,.88):.5;
 const y=Number.isFinite(point.y)?clamp((1-point.y)/2,.12,.78):.2;
 const node=document.createElement('div');
 node.textContent='✦';node.setAttribute('aria-hidden','true');
 Object.assign(node.style,{position:'fixed',left:(rect.left+rect.width*x)+'px',top:(rect.top+rect.height*y)+'px',fontSize:'42px',lineHeight:'1',color:'#fff9df',textShadow:'0 0 8px #fff,0 0 20px #ffd879',pointerEvents:'none',zIndex:'1000',transform:'translate(-50%,-50%)'});
 document.body.appendChild(node);
 if(node.animate)node.animate([
  {opacity:0,transform:'translate(-50%,-50%) scale(.25)'},
  {opacity:1,transform:'translate(-50%,-50%) scale(1.25)',offset:.3},
  {opacity:0,transform:'translate(-50%,-50%) scale(.15)'}
 ],{duration:850,easing:'ease-out',fill:'forwards'});
 setTimeout(()=>node.remove(),850);
 soundTone(1568,.28,'sine',.025);soundTone(2349,.45,'sine',.018,.09);
}
function advancePegasusFlight(dt){
 const r=race;
 if(!r||!isSkyRunner(animals[r.opponentIndex]?.kind)||(r.phase!=='pegasusExit'&&r.eFinish===null))return;
 const step=Math.min(.065,Math.max(0,dt));
 if(r.unicornSparkUntil){
  opponent.root.visible=false;
  if(r.phase==='pegasusExit'&&performance.now()>=r.unicornSparkUntil){r.pegasusExitDone=true;finishRace();}
  return;
 }
 if(r.pegasusBeyond==null)r.pegasusBeyond=r.enemyD;
 if(r.pegasusCruiseTime==null)r.pegasusCruiseTime=0;
 r.pegasusCruiseTime+=step;
 const speed=Math.min(108,Math.max(22,r.pegasusCruiseSpeed||22)+r.pegasusCruiseTime*17);
 r.pegasusFlightSpeed=speed;
 r.pegasusBeyond+=speed*step;
 // Hold a low, visible departure first; then rise progressively after
 // the finish. Avoid the previous immediate 65m climb in three seconds.
 const t=Math.max(0,r.pegasusCruiseTime-1.6);
 const height=Math.min(165,1.4*Math.min(r.pegasusCruiseTime,1.6)+2.2*t*t+0.65*t*t*t);
 opponent.root.position.set(r.enemyLateral,.13+height,r.pegasusBeyond);
 opponent.root.visible=r.pegasusBeyond<520;
 if(!opponent.root.visible&&animals[r.opponentIndex]?.kind==='unicorn'){unicornSkySpark(r);return;}
 if(r.phase==='pegasusExit'){
  r.pegasusExitWait=(r.pegasusExitWait||0)+step;
  if(!opponent.root.visible||r.pegasusExitWait>=(animals[r.opponentIndex]?.kind==='unicorn'?5.8:8.5)){
   // A missing render frame cannot trap the player in the farewell sequence.
   opponent.root.visible=false;
   if(animals[r.opponentIndex]?.kind==='unicorn'){unicornSkySpark(r);return;}
   r.pegasusExitDone=true;
   finishRace();
  }
 }
}

function raceRecordFeedback(completed,time,previous,enemy){
 if(!completed||!Number.isFinite(time))return '';
 const parts=[];
 if(!Number.isFinite(previous)||previous<=0)parts.push('初記録');
 else if(time<previous)parts.push('対戦自己ベスト更新 '+(previous-time).toFixed(2)+'秒短縮');
 else parts.push('対戦自己ベスト '+previous.toFixed(2)+'秒（今回 +'+(time-previous).toFixed(2)+'秒）');
 if(Number.isFinite(enemy))parts.push(Math.abs(time-enemy)<.005?'ほぼ同着':(time<enemy?'勝差 ':'負差 ')+Math.abs(time-enemy).toFixed(2)+'秒');
 return parts.join(' / ');
}
function finishRace(){
 const r=race;if(!r||r.phase==='results')return;
 const opponentIndex=Number.isInteger(r.opponentIndex)&&r.opponentIndex>=0&&r.opponentIndex<animals.length?r.opponentIndex:save.chosen;
 const opponent=animals[opponentIndex];
 // Pegasus must visibly continue flying beyond the finish before the result UI
 // switches WebGL over to the podium. The official race time is already fixed.
 if(isSkyRunner(opponent.kind)&&!r.pegasusExitDone&&((r.pegasusBeyond??r.enemyD)<520||(r.unicornSparkUntil||0)>performance.now())){
  if(r.phase!=='pegasusExit'){
   r.phase='pegasusExit';r.pegasusExitWait=0;r.pegasusBeyond=r.pegasusBeyond??r.enemyD;
   r.pegasusCruiseTime=r.pegasusCruiseTime||0;r.pegasusCruiseSpeed=Math.max(22,r.pegasusCruiseSpeed||r.enemyV||22);
   r.humanV=0;r.drive=0;
   $('countdown').style.display='none';$('raceControls').style.display='none';$('raceHUD').style.display='none';
   $('raceMsg').style.display='none';noticeTime=0;
  }
  return;
 }
 r.phase='results';clearResultSession();resetHitFx();human.skeleton.rotation.set(0,0,0);human.skeleton.position.y=0;human.root.position.y=.13;$('countdown').style.display='none';$('raceControls').style.display='none';$('raceHUD').style.display='none';
 const completed=Number.isFinite(r.hFinish);
 // An opponent still running has eFinish=null; numeric comparison with null
 // incorrectly treated it as zero and marked a first-place human as defeated.
 const won=completed&&(!Number.isFinite(r.eFinish)||r.hFinish<r.eFinish);
 const previousBest=save.bestByBeast[opponent.id];
 const recordFeedback=raceRecordFeedback(completed,r.hFinish,previousBest,r.eFinish);
 save.races=(save.races||0)+1;
 if(completed){save.best=save.best==null?r.hFinish:Math.min(save.best,r.hFinish);const key=opponent.id;save.bestByBeast[key]=Number.isFinite(previousBest)&&previousBest>0?Math.min(previousBest,r.hFinish):r.hFinish}
 const reward=Math.max(15,Math.round((won?190:completed?65:30)+opponent.tier*(won?68:completed?13:0)+(completed?Math.max(0,18-r.hFinish)*4:0)));
 save.money+=reward;
 // Bonus monster wins must not unlock all 50 regular rivals.
 const bonusChallenge=opponent.group==='怪獣'||opponent.id==='giraffe';
 const atLast=!bonusChallenge&&opponentIndex>=49;
 if(won){
  if(!save.won.includes(opponent.id))save.won.push(opponent.id);
  if(!bonusChallenge){
   save.unlockedStage=Math.max(save.unlockedStage,Math.min(49,opponentIndex+1));
   if(!atLast)save.chosen=Math.max(save.chosen,opponentIndex+1);
  }
 }
 store();
 $('resultEyebrow').textContent='100m走の結果';
 $('resultTitle').textContent=won?'勝ち':completed?'負け':'未完走';
 $('resultTitle').style.color=won?'#d7e4d2':'#e5c2aa';
 $('resultTime').textContent=completed?r.hFinish.toFixed(2)+'秒':'未完走';
 $('resultEnemy').textContent=Number.isFinite(r.eFinish)?r.eFinish.toFixed(2)+'秒':'ゴール前に終了';
 $('resultMoney').textContent='+'+reward+' G';
 $('resultMsg').textContent=won?(bonusChallenge?'追加対戦に勝利しました。通常50種の進行は変わりません。':'勝ちました。'+(atLast?'通常50種との対戦を終えました。':'次の動物に挑戦できます。')):completed?'負けました。育成してから再挑戦できます。':'35秒以内にゴールできませんでした。タップして走ってください。';
 if(recordFeedback)$('resultMsg').textContent+=' '+recordFeedback;
 lastResultWon=won;resultText=(completed?r.hFinish.toFixed(2)+'秒':'未完走')+'  /  '+(won?'勝ち':completed?'負け':'未完走');
 $('resultOverlay').style.display='flex';
 stopAmbience();if(voiceStopTimer){clearTimeout(voiceStopTimer);voiceStopTimer=null}for(const player of Object.values(loadedCalls))if(!player.paused)player.pause();makeRacePhoto();refreshMenu();effect(won?'victory':'defeat');
}

// Each opponent gets a repeatable, species-specific pace rhythm rather than
// sharing one generic acceleration curve. Variation averages to zero so
// progression, records and the official 100m distance remain comparable.
function rivalStridePace(kind,phase,distance){
 const gait=GAIT_MAP[kind]||'canter';
 const rhythm={
  kangarooHop:[.095,1.30],bound:[.075,1.75],pronk:[.068,1.50],
  birdRun:[.042,2.10],horseGallop:[.048,1.38],
  flexGallop:[.055,1.62],canter:[.035,1.44],
  heavyTrot:[.028,.85],heavyBiped:[.043,.94],
  giantBiped:[.038,.68],giantQuad:[.022,.62],
  knuckleRun:[.047,1.22],mechanicalRun:[.050,1.05],
  springRun:[.10,1.92],wingFlight:[.068,1.08]
 }[gait]||[.035,1.2];
 // Stable species-specific offset: no random per-frame acceleration.
 let hash=0;for(let i=0;i<kind.length;i++)hash=(hash*31+kind.charCodeAt(i))%997;
 const offset=hash/997*Math.PI*2;
 const wave=Math.sin(phase*rhythm[1]+offset);
 const fatigue=distance>75?.82:1;
 return clamp(1+wave*rhythm[0]*fatigue,.88,1.12);
}

// Advance race physics in bounded steps on low-FPS phones. Previously frames
// longer than 65ms lost elapsed time, slowing both runners and the countdown.
// Pause while the tab is hidden: no unseen opponent progress or lost race time.
// Limit visible-frame catch-up to 250ms to prevent a stalled Android WebView
// from advancing the rival through a large portion of the race at once.
function updateRace(dt){
 if(!race||!Number.isFinite(dt)||dt<=0||document.hidden||race.inputSuspended||webglUnavailable)return;
 // A resumed WebView may deliver one stale animation delta. Discard it
 // completely rather than gifting the rival 250ms while the runner is stopped.
 if(race.skipResumeFrame){race.skipResumeFrame=false;return;}
 let remaining=Math.min(dt,.25);
 while(remaining>0.000001){
  const step=Math.min(remaining,.05);
  updateRaceStep(step);
  remaining-=step;
  if(!race||race.phase==='finished'||race.phase==='results'||race.phase==='pegasusExit')break;
 }
}
// Bounded, autonomous pursuit: leave the lane even if the player stays in theirs.
// Stop pursuing when the target escapes, stops tapping, or reaches the finish.
function rivalPursuit(r,a,dt,normalSpeed){
 const mode=RIVAL_TEMPERAMENT[a.kind],spec=MEME_ATTACKS[a.kind],reach=spec?spec[4]:2.2;
 const gap=r.humanD-r.enemyD,dx=r.lateral-r.enemyLateral,lat=Math.abs(dx),side=dx<0?-1:1;
 const active=r.hFinish===null&&r.eFinish===null&&r.humanV>1&&r.enemyD<96;
 r.pursuitCooldown=Math.max(0,(r.pursuitCooldown||0)-dt);r.temperamentPose=null;
 const moveTo=(target,speed)=>{r.enemyLateral+=clamp(target-r.enemyLateral,-dt*speed,dt*speed);};
 if(mode==='race')return normalSpeed;
 if(mode==='flee'||mode==='play'||mode==='bluff'){
  const close=active&&Math.abs(gap)<(mode==='flee'?3.6:3.0)&&lat<(mode==='play'?4.0:2.4);
  const origin=r.passiveOrigin??r.enemyLateral;r.passiveOrigin=origin;
  if(close){
   r.temperamentPose={mode,side,amount:1};
   if(mode==='flee'){moveTo(clamp(origin-side*1.15,animalX-1,animalX+1.8),5.8);return normalSpeed*1.09;}
   if(mode==='play'){moveTo(clamp(r.lateral-side*1.8,origin-1.5,origin+1.2),2.8);return normalSpeed;}
   return normalSpeed*1.035;
  }
  moveTo(origin,3);return normalSpeed;
 }
 if(r.memeElapsed>=0||r.boxingElapsed>=0){
  r.pursuit=null;
  if(active&&(mode==='hunt'||mode==='ambush')&&Math.abs(gap)<reach+2)return clamp(r.humanV+gap*2.2,Math.max(1.5,normalSpeed*.60),normalSpeed*1.10);
  return mode==='charge'?normalSpeed*1.12:normalSpeed;
 }
 if(mode==='guard'||mode==='ranged')return normalSpeed;
 const hunt=mode==='hunt',ambush=mode==='ambush',charge=mode==='charge';
 const ready=(r.memeCooldown||0)===0&&(r.boxingCooldown||0)===0&&r.pursuitCooldown===0;
 const startGap=hunt?7.0:ambush?4.5:5.5;
 if(!r.pursuit&&active&&r.time>(hunt?.55:ambush?1.1:.85)&&ready&&Math.abs(gap)<startGap&&lat<(charge?4.2:5.0)&&(!ambush||gap>-.7)){
  r.pursuit={origin:r.enemyLateral,age:0,side,target:clamp(r.lateral-side*1.02,r.enemyLateral-3.4,r.enemyLateral+2.5)};
 }
 const p=r.pursuit;if(!p)return normalSpeed;p.age+=dt;
 const duration=hunt?1.65:ambush?.85:1.05;
 if(!active||p.age>duration||Math.abs(gap)>startGap+2||Math.abs(r.lateral-p.origin)>5.8){
  moveTo(p.origin,5);if(Math.abs(p.origin-r.enemyLateral)<.05){r.enemyLateral=p.origin;r.pursuit=null;r.pursuitCooldown=1.4;}return normalSpeed;
 }
 const target=charge?p.target:clamp(r.lateral-p.side*(hunt?.95:1.1),p.origin-3.6,p.origin+2.6);
 moveTo(target,charge?7.0:ambush?6.4:a.kind==='kangaroo'?6.8:4.6);
 if(charge)return normalSpeed*1.12;
 return clamp(r.humanV+gap*(ambush?3.0:2.5),Math.max(1.5,normalSpeed*.55),normalSpeed*(ambush?1.18:1.12));
}
// Hit severity is based on the actual attack, with a bounded recovery time.
const HIT_REACTIONS={
 punch:['light',.22,.87,'パンチ'],slap:['fall',.88,.20,'転倒'],catSwipe:['light',.22,.80,'ひっかき'],swipe:['fall',.76,.34,'転倒'],peck:['light',.24,.78,'つつき'],
 kick:['launch',.72,.26,'吹き飛び'],horn:['launch',.82,.16,'吹き飛び'],ram:['launch',.85,.17,'吹き飛び'],tail:['launch',.72,.28,'吹き飛び'],pounce:['fall',.98,.05,'転倒'],
 bite:['limp',.95,.64,'足を負傷'],pack:['limp',.82,.66,'足を負傷'],trunk:['launch',1.12,.08,'投げ飛ばし'],throw:['launch',1.12,.08,'投げ飛ばし'],
 clamp:['hold',1.02,0,'拘束'],gulp:['hold',1.12,0,'拘束'],grab:['hold',.88,0,'拘束'],ufo:['lift',.98,0,'浮遊'],stomp:['crush',.90,.04,'踏みつけ'],
 shock:['crush',.74,.25,'衝撃'],burrow:['launch',.84,.18,'吹き飛び'],whirl:['launch',.70,.30,'吹き飛び'],flame:['burn',1.20,.63,'炎'],beam:['burn',.90,.55,'光線']
};
function applyRivalHit(r,type,loss,side,shove=0){
 const [category,base,pace,label]=HIT_REACTIONS[type]||['light',.28,.78,'被弾'];
 const heavy=!['light','limp','burn'].includes(category);
 if((r.hitImmunityUntil||0)>r.time&&heavy)return false;
 // Power mitigates raw impact, stamina sustained damage, technique recovery.
 const resistance=clamp(((save.stats.power||1)-1)*.004+((save.stats.stamina||1)-1)*.0015,0,.28);
 const recovery=clamp(1-((save.stats.technique||1)-1)*.006, .70,1);
 const duration=base*recovery,actualLoss=loss*(1-resistance);
 r.humanV*=1-actualLoss;r.drive*=1-actualLoss*.72;
 if(category==='burn')r.stamina=clamp(r.stamina-.035*(1-resistance),.32,1);
 const existing=r.hitMotion;
 if(!existing||existing.category==='light'||existing.category==='limp'||existing.category==='burn'||!heavy){
  if(!existing||!['fall','launch','hold','lift','crush'].includes(existing.category))
   r.hitMotion={type,category,side:side||1,age:0,duration,pace,label,lastRecoveryTap:null,initialDuration:duration};
 }
 if(heavy){r.combo=0;r.humanV*=pace;r.burstLeft=0;r.hitImmunityUntil=r.time+duration+.55;}
 r.lateralTarget=clamp(r.lateralTarget+(side||1)*shove,-5.2,2.5);
 r.bumpCooldown=Math.max(r.bumpCooldown,.28);
 r.memeRecoil=1;drawHitImpact(r,type,category);
 if(heavy)showNotice(label+(category==='launch'?'・着地直前にタップ':category==='hold'||category==='lift'?'・交互連打で脱出':'・左右連打で復帰'),duration);
 else if(!existing||existing.category!==category)showNotice(label,.42);
 kickDust(r.lateral,r.humanD,heavy?10:5);soundNoise(.075,heavy?.042:.028,100,1500);
 return true;
}
function recoverFromHit(r,side){
 const h=r.hitMotion;if(!h)return false;
 const c=h.category;if(['light','limp','burn'].includes(c))return false;
 if(c==='launch'){
  // A correctly timed landing cancels the remaining knockdown.
  if(h.age>=h.duration*.82){r.hitMotion=null;r.drive=Math.max(r.drive,.28);showNotice('着地成功',.48);return false;}
 }else if(c==='hold'||c==='lift'){
  if(h.lastRecoveryTap!==side)h.age=Math.min(h.duration,h.age+.075);
 }else h.age=Math.min(h.duration,h.age+.075);
 h.lastRecoveryTap=side;
 if(h.age>=h.duration){r.hitMotion=null;r.drive=Math.max(r.drive,.18);showNotice('復帰',.38);return false;}
 return true;
}
function updateMemeAttack(r,a,dt,rig){
 const mode=RIVAL_TEMPERAMENT[a.kind],spec=MEME_ATTACKS[a.kind];rig.temperamentPose=r.temperamentPose;if(!spec)return;
 const [type,count,interval,loss,reach]=spec;
 const lead=mode==='charge'?.34:mode==='ranged'?.40:mode==='ambush'?.16:.24,ret=mode==='charge'?.34:.24,total=lead+count*interval+ret;
 r.memeCooldown=Math.max(0,(r.memeCooldown||0)-dt);if(r.memeElapsed==null)r.memeElapsed=-1;
 const raceActive=r.hFinish===null&&r.eFinish===null;
 const active=raceActive&&r.humanV>1;
 const gap=Math.abs(r.humanD-r.enemyD),lat=Math.abs(r.enemyLateral-r.lateral);
 const guard=mode==='guard',ranged=mode==='ranged',charge=mode==='charge';
 const trigger=guard?gap<Math.min(reach,1.65)&&lat<1.48:ranged?gap<reach+.75&&lat<4.5:gap<reach+.45&&lat<Math.min(2.8,1.65+reach*.24);
 if(r.memeElapsed<0&&active&&trigger&&r.memeCooldown===0&&r.time>(ranged?1.2:.35)){
  r.memeElapsed=0;r.memeEntry=r.enemyLateral;r.memeOrigin=r.pursuit?.origin??r.enemyLateral;
  r.memeSide=r.pursuit?.side??(r.lateral<r.enemyLateral?-1:1);r.memeHit=-1;r.pursuit=null;
  r.memeTarget=clamp(r.lateral-r.memeSide*Math.min(1.4,.85+reach*.10),r.memeOrigin-3.6,r.memeOrigin+2.6);
  if(['launch','fall','hold','lift','crush'].includes(HIT_REACTIONS[type]?.[0])){
   // Advance warning is tied to the same lead interval as collision testing.
   showNotice('攻撃注意',lead+interval*.5);
   const y=.20;
   hitFx('ring',0xe5b879,r.lateral,y,r.humanD,lead+interval*.5,.48,.48,.48,-Math.PI/2,0,0,0,0,0,1.2);
  }
 }
 if(r.memeElapsed>=0){
  r.memeElapsed+=dt;const e=r.memeElapsed;
  const env=Math.min(clamp(e/lead,0,1),clamp((total-e)/ret,0,1));
  const target=ranged?r.memeOrigin:guard?clamp(r.memeTarget,r.memeOrigin-.35,r.memeOrigin+.35):charge?r.memeTarget:clamp(r.lateral-r.memeSide*Math.min(1.4,.85+reach*.10),r.memeOrigin-3.6,r.memeOrigin+2.6);
  r.enemyLateral=e<lead?mix(r.memeEntry,target,env):mix(r.memeOrigin,target,env);rig.root.position.x=r.enemyLateral;
  const hit=Math.min(count-1,Math.floor((e-lead-interval*.5)/interval));
  if(hit>=0&&hit>r.memeHit){
   r.memeHit=hit;
   if(ranged)emitMemeFx(type,r.enemyLateral,r.enemyD,r.lateral,r.humanD);
   const hitLat=Math.abs(r.enemyLateral-r.lateral);
   const inRange=ranged?Math.hypot(gap,hitLat)<reach+1.0:gap<reach&&hitLat<Math.min(2.3,1.15+reach*.22);
   if(raceActive&&inRange){
    const shove=charge?.85:guard?.35:ranged?.15:.15;
    applyRivalHit(r,type,loss,r.memeSide,shove);
   }
  }
  if(e>=total||!raceActive){r.enemyLateral=r.memeOrigin;rig.root.position.x=r.enemyLateral;r.memeElapsed=-1;r.memeCooldown=guard?2.5:ranged?3.2:charge?2.8:mode==='ambush'?2.1:1.25;r.pursuitCooldown=.8;}
 }
 rig.memeElapsed=r.memeElapsed<0?-1:r.memeElapsed-lead+.24;rig.memeSide=r.memeSide;
}
function updateRaceStep(dt){const r=race;if(!r)return;if(r.phase==='countdown'){r.count-=dt;const n=Math.ceil(clamp(r.count,0,3));if(n>0){$('countdown').textContent=n;if(n!==r.lastCount){effect('count');r.lastCount=n}}else{$('countdown').textContent='GO!';r.phase='running';r.time=0;showNotice('GO!',.7);effect('start');startAmbience();r.nextVoiceAt=.55;setTimeout(()=>{if(race===r&&r.phase==='running'&&mode==='race')$('countdown').style.display='none'},450)}return}
 if(r.phase!=='running')return;const dtSafe=Math.min(.065,dt,Math.max(0,35-r.time));if(r.hitMotion){r.hitMotion.age+=dtSafe;if(r.hitMotion.age>=r.hitMotion.duration)r.hitMotion=null;}r.time+=dtSafe;r.drive=Math.max(0,r.drive-dtSafe*.15);r.bumpCooldown=Math.max(0,r.bumpCooldown-dtSafe);r.enemyStumble=Math.max(0,r.enemyStumble-dtSafe);if(r.combo>0&&r.time-r.lastTap>1.15)r.combo=0;
 const prevRivalLateral=r.enemyLateral;const prevLateral=r.lateral;const moveFactor=1-Math.exp(-dtSafe*8.4);
 r.lateral+=(r.lateralTarget-r.lateral)*moveFactor;
 r.lateralVelocity=(r.lateral-prevLateral)/Math.max(.005,dtSafe);
 const base=(7.15+(save.stats.speed-1)*1.17+save.stats.technique*.10),maxSpeed=base*(r.build?.speed||1)*(r.burstLeft>0?1.47:1);const sinceTap=r.time-r.lastTap;
 // A runner must be driven by taps: smoothly wind down within 0.38s rather
 // than continuing at full speed for 0.85s after the player's fingers stop.
 const tapMomentum=(r.taps||0)>0?clamp((.38-sinceTap)/.24,0,1):0;
 const hasInput=tapMomentum>0;const tempo=clamp(.18+r.drive*.79,.18,1.10);const fatigued=(.55+.45*r.stamina);const offCourse=r.lateral < -4.85 || r.lateral > 2.1;const hitPace=r.hitMotion?.pace??1;const targetHuman=hasInput?maxSpeed*Math.min(1.07,tempo)*fatigued*(offCourse?.76:1)*tapMomentum*hitPace:0;const accel=(7.8+(save.stats.power-1)*.55)*(r.build?.accel||1)*Math.max(.1,hitPace);
 if(r.hFinish===null){if(hitPace===0){r.humanV=0;}else if(!hasInput){r.humanV=0;r.combo=0;r.lateralTarget=r.lateral;r.sideStreak=0}else if(r.humanV<targetHuman)r.humanV=Math.min(targetHuman,r.humanV+accel*dtSafe);else r.humanV=Math.max(targetHuman,r.humanV-(5.8+22*(1-tapMomentum))*dtSafe);r.humanD+=r.humanV*dtSafe;
 r.stamina=clamp(r.stamina-((r.drive>.50?.012:.001)*(1/(1+save.stats.stamina*.09))+(r.burstLeft>0?.028:0))*dtSafe/(r.build?.endurance||1)+(r.drive<.4?.014:0)*dtSafe,.32,1);if(r.humanD>=100){const before=r.humanD-r.humanV*dtSafe;r.hFinish=r.time-dtSafe+(100-before)/Math.max(.01,r.humanV);r.humanD=100;r.humanV=0;r.combo=0;beep(930,.16,'sine',.05)}}
 // Lock rival physics to the opponent selected at race start; menu/async updates must not swap opponents mid-race.
 const rivalIndex=Number.isInteger(r.opponentIndex)?r.opponentIndex:save.chosen;
 const a=animals[Math.max(0,Math.min(animals.length-1,rivalIndex))],maxB=a.kph/3.6;
 if(r.eFinish===null){
  // Every profile remains a normal 100m race: heavy starters gather momentum,
  // hoppers pulse, sprinters accelerate quickly, and special opponents finish fast.
  const progress=r.enemyD;
  let pace=1,accMult=1;
  if(a.profile==='heavy'){pace=progress<18?.72:progress<52?.94:1.12;accMult=.82}
  else if(a.profile==='sprinter'){pace=progress<16?1.06:progress<76?1.035:.96;accMult=1.13}
  else if(a.profile==='hopper'){pace=(progress<18?.88:1.02);accMult=1.04}
  else if(a.profile==='late'){pace=progress<35?.83:progress<70?1.04:1.23;accMult=1.04}
  else{pace=progress<20?.95:progress>82?1.04:1}
  const stage=rivalIndex;
  const challenge=stage<3?1.15:stage<7?1.58:stage<14?2.25:stage<22?1.95:stage<37?2.10:2.18;
  // Integrate the rival's stride on the fixed physics clock, not the
  // render-frame gait. Android frame drops must not change opponent pace.
  r.rivalStridePhase=(r.rivalStridePhase||0)+dtSafe*animalGaitRate(a.kind,Math.max(1,r.enemyV));
  const stridePace=rivalStridePace(a.kind,r.rivalStridePhase,progress);
  // Hopper push-off used to depend on the visual beastGait clock, which runs
  // once per rendered frame. Use the fixed physics stride phase instead:
  // identical taps and elapsed time now yield identical kangaroo/rabbit pace
  // on both 30 FPS and 60 FPS phones.
  const hopImpulse=a.profile==='hopper'?Math.pow(Math.max(0,Math.sin(r.rivalStridePhase)),2)*.12:0;
  let enemyTarget=maxB*(pace+hopImpulse)*stridePace*(r.enemyStumble>0?.62:1);const acc=a.acc*accMult*challenge;
  // Stay alongside the moving runner during a combo, without stopping either racer.
  enemyTarget=rivalPursuit(r,a,dtSafe,enemyTarget);
  if(r.enemyV<enemyTarget)r.enemyV=Math.min(enemyTarget,r.enemyV+acc*dtSafe);
  else r.enemyV=Math.max(enemyTarget,r.enemyV-acc*1.4*dtSafe);
  r.enemyD+=r.enemyV*dtSafe;
  // Impact effects follow the 3D rig's foot contacts, not distance-only timers.
  rivalVocal(r,a.kind,!!(r.pursuit||r.memeElapsed>=0||r.boxingElapsed>=0));
  if(r.enemyD>=100){const before=r.enemyD-r.enemyV*dtSafe;r.eFinish=r.time-dtSafe+(100-before)/Math.max(.01,r.enemyV);r.enemyD=100;r.enemyV=0}
 }
 r.burstLeft=Math.max(0,r.burstLeft-dtSafe);const ready=r.burstCharge>=99&&r.burstLeft<=0&&(!r.hitMotion||r.hitMotion.pace>=.5);const button=$('burstBtn');if(button.disabled===ready){button.disabled=!ready;button.classList.toggle('ready',ready)}
 // Repeated right input moves toward the outside of the rightmost lane (negative world X).
 // Repeated left input moves toward the rival (positive X) and can shoulder-bump it.
 human.root.position.set(r.lateral,.13,r.humanD);human.root.rotation.y=clamp(-r.lateralVelocity*.045,-.13,.13);
 // Official opponent distance stops at 100m; the post-finish flight is visual only.
 if(!isSkyRunner(a.kind)||r.eFinish===null)opponent.root.position.set(r.enemyLateral,.13,r.enemyD);
 if(offCourse&&!r.offTrack){r.offTrack=true}
 else if(!offCourse)r.offTrack=false;
 // Shoulder contact depends on rival size and mass, not a universal hitbox.
 const rivalHeight=SPECIES_HEIGHT_M[a.kind]||1.5;
 const massive=rivalHeight>=3.1||['elephant','hippo','rhino','mammoth','woollyrhino','gorilla','giantsloth','boar'].includes(a.kind);
 const collisionWidth=clamp(.65+rivalHeight*.12,.75,1.52);
 const collisionDepth=clamp(1.8+rivalHeight*.54,2.1,5.4);
 // Collision immunity must follow the same physics stride as the rival's
 // acceleration. The visual animation clock can lag or pause on Android,
 // otherwise a kangaroo/rabbit is hittable at different times on 30/60 FPS.
 // Only the airborne half of the actual hop is protected; landing is hittable.
 const hopPhase=r.rivalStridePhase||0;
 const airborne=a.profile==='hopper'&&Math.sin(hopPhase)>.55;
 if(a.kind==='kangaroo'){
  const eligible=r.hFinish===null&&r.eFinish===null;
  const near=eligible&&r.humanV>1&&Math.abs(r.humanD-r.enemyD)<2.8&&Math.abs(r.enemyLateral-r.lateral)<2.5;
  r.boxingCooldown=Math.max(0,(r.boxingCooldown||0)-dtSafe);
  r.boxingRecoil=Math.max(0,(r.boxingRecoil||0)-dtSafe*7);
  if(r.boxingElapsed==null)r.boxingElapsed=-1;
  if(r.boxingElapsed<0&&near&&r.boxingCooldown===0){
   r.boxingElapsed=0;r.boxingHitIndex=-1;r.boxingEntry=r.enemyLateral;r.boxingOrigin=r.pursuit?.origin??r.enemyLateral;r.boxingSide=r.pursuit?.side??(r.lateral<r.enemyLateral?-1:1);r.pursuit=null;
  }
  if(r.boxingElapsed>=0){
   r.boxingElapsed+=dtSafe;
   const e=r.boxingElapsed, envelope=Math.min(clamp(e/.25,0,1),clamp((1.90-e)/.21,0,1));
   const target=clamp(r.lateral-(r.boxingSide||-1)*.82,r.boxingOrigin-3.65,r.boxingOrigin+2.8);
   r.enemyLateral=e<.25?mix(r.boxingEntry,target,envelope):mix(r.boxingOrigin,target,envelope);
   opponent.root.position.x=r.enemyLateral;
   // Eight alternating jabs, each with its own contact window.
   const hitIndex=Math.min(7,Math.floor((e-.34)/.18));
   if(hitIndex>=0&&hitIndex>r.boxingHitIndex){
    r.boxingHitIndex=hitIndex;
    if(eligible&&r.humanV>1&&Math.abs(r.humanD-r.enemyD)<1.7&&Math.abs(r.enemyLateral-r.lateral)<1.35){
     r.boxingRecoil=1;applyRivalHit(r,'punch',.06,r.boxingSide||-1,.06);
     r.bumpCooldown=Math.max(r.bumpCooldown,.35);
     soundTone(125,.075,'sine',.028,0,65);
    }
   }
   if(e>=1.90||!eligible){
    r.enemyLateral=r.boxingOrigin;opponent.root.position.x=r.enemyLateral;
    r.boxingElapsed=-1;r.boxingCooldown=.65;r.pursuitCooldown=.65;
   }
  }
  opponent.boxingElapsed=r.boxingElapsed;opponent.boxingSide=r.boxingSide;
 }
 updateMemeAttack(r,a,dtSafe,opponent);
 if(!isSkyRunner(a.kind)||r.eFinish===null){const turn=clamp((r.enemyLateral-prevRivalLateral)/Math.max(.005,dtSafe)*.065,-.34,.34);opponent.root.rotation.y=mix(opponent.root.rotation.y,turn,1-Math.exp(-dtSafe*12));}
 const flying=['pegasus','unicorn','griffin','dragon'].includes(a.kind)&&opponent.flight>.4;
 if(r.bumpCooldown===0&&r.hFinish===null&&r.eFinish===null&&!airborne&&!flying&&!(a.kind==='kangaroo'&&r.boxingElapsed>=0)&&!(r.memeElapsed>=0)&&!r.pursuit
  &&Math.abs(r.lateral-r.enemyLateral)<collisionWidth
  &&Math.abs(r.humanD-r.enemyD)<collisionDepth){
   r.bumpCooldown=massive?1.65:1.2;
   r.enemyStumble=massive?.18:.95;
   r.enemyV*=massive?.97:.69;
   r.humanV*=massive?.72:.94;
   if(massive)r.drive*=.80;
   r.enemyLateral=clamp(r.enemyLateral+(massive?.08:.34),animalX-.4,animalX+1.35);
   kickDust(r.lateral,r.humanD,massive?16:10);
   effect('bump');
  }
 /* Rival dust is generated only by actual animated foot contact in frame(). */
 if(noticeTime>0){noticeTime-=dtSafe;if(noticeTime<=0)$('raceMsg').style.display='none'}
 if(r.hFinish===null&&r.time>=35-1e-9){r.hFinish=Infinity;r.dnf=true;r.humanV=0;r.drive=0;r.combo=0;r.burstLeft=0;}// The player's finish is decisive: do not keep the race running while the rival completes 100m.
 // If the rival finished first, the player can continue until finishing or the 35s limit.
 if(r.hFinish!==null){finishRace();return}lastHUD+=dtSafe;if(lastHUD>.055){lastHUD=0;updateHud()}}
function updateHud(force=false){if(!race)return;const r=race;$('dist').textContent=r.humanD.toFixed(1);$('enemyDist').textContent=r.enemyD.toFixed(1);$('timer').textContent=r.time.toFixed(2);$('speedDisplay').innerHTML=(r.humanV*3.6).toFixed(1)+' <small>km/h</small>';$('comboDisplay').textContent=r.combo>=2?'交互 '+r.combo+'連続':r.taps===0?'READY':r.time-r.lastTap>.7?'—':r.lastFoot==='L'?'L':'R';$('humanProgress').style.width=r.humanD+'%';$('enemyProgress').style.width=r.enemyD+'%';$('staminaBar').style.width=r.stamina*100+'%';$('burstPercent').textContent=Math.round(r.burstCharge);$('burstBar').style.width=r.burstCharge+'%';const diff=r.humanD-r.enemyD;$('diffLabel').textContent=diff>=0?'+'+diff.toFixed(1)+'m':'−'+Math.abs(diff).toFixed(1)+'m';$('diffLabel').style.color=diff>=0?'#dcff62':'#ffb678';$('burstTxt').textContent=r.burstLeft>0?'スパート中':r.burstCharge>=99?'使用できます':'ためる'}
$('beastTypeFilter')?.addEventListener('change',renderBeasts);$('beastSearch')?.addEventListener('input',renderBeasts);

// Developer tools: destructive reset is always confirmed; tests never alter the saved career.
function closeTools(){
 $('resetDialog').hidden=true;
 $('debugDialog').hidden=true;
}
function refreshDebugStatus(){
 const d=$('debugReadout');if(!d)return;
 const render=renderer?.info?.render||{},memory=renderer?.info?.memory||{};
 let context='不明';
 try{context=renderer.getContext().isContextLost?.()?'切断中':'有効'}catch(err){context='取得失敗'}
 const phase=race?.phase||'-';
 const active=race&&animals[race.opponentIndex]?animals[race.opponentIndex].name:animals[save.chosen]?.name;
 const seconds=race&&Number.isFinite(race.time)?race.time.toFixed(2):'-';
 d.textContent='実行: '+(debugMode?'デバッグ（セーブ保存停止）':'通常')+
  '\n3D: '+context+' / draw calls '+(render.calls??0)+' / polygons '+(render.triangles??0)+
  '\ngeometry '+(memory.geometries??0)+' / textures '+(memory.textures??0)+
  '\nモード: '+mode+' / レース状態: '+phase+' / '+active+
  '\nタイム: '+seconds+' 秒 / 人間 '+(race?.humanD?.toFixed(1)??'-')+
  'm / 動物 '+(race?.enemyD?.toFixed(1)??'-')+'m'+
  '\n3D写真: '+(racePicture?'取得済み（'+racePicture.width+'×'+racePicture.height+'）':'未撮影')+
  '\nデバッグで育成・勝利しても元のセーブは変更しません。';
}
$('resetProgress')?.addEventListener('click',()=>{
 closeTools();$('resetDialog').hidden=false;
});
$('resetCancel')?.addEventListener('click',closeTools);
$('resetConfirm')?.addEventListener('click',()=>{
 try{
  localStorage.removeItem('animal100m_v4');
  window.location.reload();
 }catch(err){
  $('resetDialog').querySelector('p').textContent='セーブを消去できませんでした。端末の保存設定を確認してください。';
 }
});
function fillDebugControls(){
 const picker=$('debugAnimal');
 picker.replaceChildren();
 animals.forEach((animal,index)=>{
  const opt=document.createElement('option');
  opt.value=String(index);opt.textContent=(index+1)+'. '+animal.name+'（'+animal.group+'）';
  picker.appendChild(opt);
 });
 picker.value=String(save.chosen);
 $('debugMoney').value=String(save.money);
 for(const [key,id] of [['speed','debugSpeed'],['power','debugPower'],['stamina','debugStamina'],['technique','debugTechnique']])
  $(id).value=String(save.stats[key]||1);
 refreshDebugStatus();
}
function openDebugTools(){
 closeTools();
 fillDebugControls();
 $('debugDialog').hidden=false;
}
$('debugOpen')?.addEventListener('click',openDebugTools);
// Seven taps on the menu title reveal the existing debug console; no onscreen button.
let titleTapCount=0,titleTapStarted=0,titleTapPrevious=0;
$('debugTitleTap')?.addEventListener('click',()=>{
 if(mode!=='menu'||!$('debugDialog').hidden)return;
 const now=Date.now();
 if(now-titleTapStarted>5000||now-titleTapPrevious>1700){
  titleTapCount=0;
  titleTapStarted=now;
 }
 titleTapPrevious=now;
 if(++titleTapCount>=7){
  titleTapCount=0;
  titleTapStarted=0;
  titleTapPrevious=0;
  openDebugTools();
 }
});
$('debugRefresh')?.addEventListener('click',refreshDebugStatus);
$('debugClose')?.addEventListener('click',closeTools);
$('debugExit')?.addEventListener('click',()=>{
 if(debugMode)window.location.reload();
 else closeTools();
});
function startDebugTrial(photoTest=false){
 // Apply values to the in-memory save only. Saved level, unlocked stages,
 // character creation and records remain intact after a normal reload.
 const idx=Number($('debugAnimal').value);
 if(!Number.isInteger(idx)||idx<0||idx>=animals.length)return;
 const numeric=(id,min,max,fallback)=>{
  const val=Number($(id).value);
  return Number.isFinite(val)?Math.round(clamp(val,min,max)):fallback;
 };
 debugMode=true;
 save.chosen=idx;
 save.money=numeric('debugMoney',0,999999,save.money);
 for(const [key,id] of [['speed','debugSpeed'],['power','debugPower'],['stamina','debugStamina'],['technique','debugTechnique']])
  save.stats[key]=numeric(id,1,50,save.stats[key]||1);
 $('debugOpen').textContent='デバッグ中';
 closeTools();
 race=null;
 showScreen('menu');
 refreshOpponent();
 startRace();
 if(photoTest&&race){
  // Isolated, non-persistent finish used to inspect the actual 3D podium,
  // winner necklace, photo save, and native share without replaying a race.
  race.phase='running';
  race.count=0;race.time=3.14;
  race.humanD=100;race.enemyD=100;
  race.hFinish=3.14;race.eFinish=2.95;
  race.humanV=0;race.enemyV=0;race.drive=0;
  race.pegasusExitDone=true;
  finishRace();
 }
}
$('debugRace')?.addEventListener('click',()=>startDebugTrial(false));
$('debugPhoto')?.addEventListener('click',()=>startDebugTrial(true));
// The overlay is a test console, not an always-running heavy profiler.
setInterval(()=>{if(!$('debugDialog').hidden)refreshDebugStatus()},1000);

$('startBtn').addEventListener('click',startRace);$('goCustom').addEventListener('click',()=>showScreen('custom'));
document.querySelectorAll('[data-screen]').forEach(b=>b.addEventListener('click',()=>showScreen(b.dataset.screen)));document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',()=>showScreen('menu')));
const heldFootPointers=new Map();
// A suspended WebView can swallow pointerup. Clear stale fingers so the next
// tap is never misclassified as a simultaneous press after app resume.
function releaseAllFootPointers(){
 heldFootPointers.clear();
 if(race&&race.phase==='running'){
  race.lastFoot='';
  race.sideStreak=0;
  race.combo=0;
  race.drive=0;
  race.lastTap=-999;
  race.lastAcceptedTap=-999;
  race.humanV=0;
  race.lateralTarget=race.lateral;
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){releaseAllFootPointers();if(race){race.skipResumeFrame=true;race.inputSuspended=true;}}
 else if(document.hasFocus()||race?.phase==='results'){if(race){race.inputSuspended=false;race.skipResumeFrame=true;}}
});
window.addEventListener('blur',()=>{releaseAllFootPointers();if(race){race.skipResumeFrame=true;race.inputSuspended=true;}});
window.addEventListener('focus',()=>{if(race&&!document.hidden){race.inputSuspended=false;race.skipResumeFrame=true;}});

for(const [side,id] of [['L','leftTap'],['R','rightTap']]){
 const el=$(id);
 el.addEventListener('pointerdown',e=>{
  e.preventDefault();
  if(heldFootPointers.has(e.pointerId))return;
  // Android WebView may restore visibility without firing window focus.
  // A deliberate new foot press resumes input; it never grants free movement.
  if(race?.inputSuspended&&!document.hidden&&!webglUnavailable){
   race.inputSuspended=false;
   race.skipResumeFrame=true;
   race.lastTap=-999;
   race.lastAcceptedTap=-999;
  }
  const overlap=Array.from(heldFootPointers.values()).some(v=>v!==side);
  heldFootPointers.set(e.pointerId,side);
  try{el.setPointerCapture(e.pointerId)}catch(_){}
  tap(side,overlap);
 });
 const release=e=>heldFootPointers.delete(e.pointerId);
 el.addEventListener('pointerup',release);
 el.addEventListener('pointercancel',release);
 el.addEventListener('lostpointercapture',release);
 el.addEventListener('contextmenu',e=>e.preventDefault());
}
$('burstBtn').addEventListener('pointerdown',e=>{e.preventDefault();activateBurst()});
let swipeStart=null;
$('raceControls').addEventListener('pointerdown',e=>{if(e.target.id==='burstBtn'){swipeStart={x:e.clientX,y:e.clientY,id:e.pointerId}}});
$('raceControls').addEventListener('pointerup',e=>{if(!swipeStart||e.pointerId!==swipeStart.id)return;if(swipeStart.y-e.clientY>38)activateBurst();swipeStart=null});
$('raceControls').addEventListener('pointercancel',()=>swipeStart=null);$('resultHome').addEventListener('click',()=>{race=null;showScreen('menu');refreshOpponent()});$('retryBtn').addEventListener('click',()=>{const replayIndex=race?.opponentIndex;race=null;if(Number.isInteger(replayIndex)&&replayIndex>=0&&replayIndex<animals.length)save.chosen=replayIndex;showScreen('menu');refreshOpponent();startRace()});
const raceUrl='https://techmew.github.io/human-vs-beasts/';
const raceCaption=()=>{
 const me=Number.isFinite(race?.hFinish)?race.hFinish.toFixed(2):null;
 const rival=Number.isFinite(race?.eFinish)?race.eFinish.toFixed(2):null;
 const gap=me!==null&&rival!==null?Math.abs(Number(me)-Number(rival)).toFixed(2):null;
 const tag='#'+raceName.replace(/[^ぁ-んァ-ヶー一-龯A-Za-z0-9]/g,'');
 const hook=lastResultWon
  ?'【'+raceName+'を撃破】人間が100mで勝った！？'
  :gap?'【'+gap+'秒差で敗北】'+raceName+'にあと一歩届かない。'
  :'【'+raceName+'との100m決戦】まだ勝てない。';
 const times=me!==null?'自分'+me+'秒'+(rival!==null?'、相手'+rival+'秒。':'。'):'人間は未完走。';
 return hook+'\n'+times+(lastResultWon?'次は誰に勝てる？':'育成でこの差、ひっくり返せる？')+'\n#ブラウザゲーム '+tag;
};
// Timeout-protected frame wait for Android WebViews and background tabs.
function waitForPodiumFrames(count=2,timeoutMs=900){
 return new Promise(resolve=>{
  let settled=false,frames=0;
  const complete=ok=>{if(settled)return;settled=true;clearTimeout(timer);resolve(ok)};
  const timer=setTimeout(()=>complete(false),timeoutMs);
  const tick=()=>{
   if(settled)return;
   if(++frames>=count)complete(true);
   else requestAnimationFrame(tick);
  };
  try{requestAnimationFrame(tick)}catch(err){complete(false)}
 });
}
async function raceImageBlob(){
 const resultRace=race;
 const current=()=>mode==='race'&&race===resultRace&&race?.phase==='results';
 if(!current())return null;
 // A successfully captured 3D photo lives in a 2D canvas and does NOT
 // require a functioning WebGL context for encoding, download or sharing.
 // Android often loses WebGL when the system share sheet opens.
 if(!racePicture&&webglUnavailable){
  $('shareHelp').textContent='3D描画の復旧待ちです。復旧後に保存・共有を再試行してください。';
  return null;
 }
 if(!racePicture&&!ceremonyStage)makeRacePhoto();
 if(!racePicture&&ceremonyStage){
  podiumRetryAttempts=0;podiumRetryFrame=0;
  for(let attempt=0;attempt<4&&!racePicture&&ceremonyStage;attempt++){
   // A user-initiated Save/Share must attempt a real 3D capture immediately.
   // Android WebView can pause requestAnimationFrame while its share sheet is
   // opening, so awaiting two frames BEFORE the first capture loses the tap.
   // Later retries may wait for a fresh animation frame if the first readback
   // failed; never wait if a valid snapshot has already been captured.
   if(attempt>0){
    const framesReady=await waitForPodiumFrames(2,900);
    if(!framesReady){
     // Android WebView may suspend rAF while a share/download gesture is
     // pending. Do not abandon the user's tap: synchronous GPU capture
     // can still succeed, and captureCeremonyPhoto validates real 3D pixels.
     console.warn('Podium frame wait timed out; trying immediate GPU capture');
    }
   }
   if(!current())return null;
   if(webglUnavailable||!ceremonyStage)break;
   podiumRetryAttempts=attempt;
   try{
    ceremonyStage.scene.updateMatrixWorld(true);
    ceremonyStage.camera.updateMatrixWorld(true);
    renderer.setRenderTarget(null);
    renderer.render(ceremonyStage.scene,ceremonyStage.camera);
    captureCeremonyPhoto();
   }catch(err){console.warn('Manual 3D podium capture failed',err)}
  }
 }
 if(!current()||!racePicture)return null;
 if(raceShareCanvas===racePicture&&raceShareBlob)return raceShareBlob;
 const canvas=racePicture;
 // A captured photo remains exportable after WebGL context loss or stage disposal.
 // Android WebViews may implement JPEG toBlob while PNG toBlob fails.
 // Export the already validated 3D frame; never recapture or substitute artwork.
 // Keep the async operation bounded and reject callbacks from an obsolete race.
 if(typeof canvas.toBlob==='function'){
  for(const format of ['image/png','image/jpeg']){
   if(!current()||canvas!==racePicture)return null;
   try{
    const blob=await new Promise(resolve=>{
     let settled=false;
     const complete=value=>{if(settled)return;settled=true;clearTimeout(timeout);resolve(value)};
     const timeout=setTimeout(()=>complete(null),1400);
     try{canvas.toBlob(complete,format,format==='image/jpeg'?.88:undefined)}
     catch(err){complete(null)}
    });
    if(!current()||canvas!==racePicture)return null;
    if(blob&&blob.size>=2048&&blob.type===format){raceShareCanvas=canvas;raceShareBlob=blob;return blob}
   }catch(err){console.warn('Canvas '+format+' export unavailable',err)}
  }
 }
 // Both asynchronous encoders can be missing or time out. Try synchronous
 // formats against the same validated 3D pixels, with a minimum file size.
 for(const format of ['image/png','image/jpeg']){
  if(!current()||canvas!==racePicture)return null;
  try{
   const data=format==='image/jpeg'?canvas.toDataURL(format,.88):canvas.toDataURL(format);
   const match=/^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(data);
   if(!match||match[1]!==format)continue;
   const bytes=atob(match[2]);
   if(bytes.length<2048)continue;
   const array=new Uint8Array(bytes.length);
   for(let i=0;i<bytes.length;i++)array[i]=bytes.charCodeAt(i);
   const blob=new Blob([array],{type:format});
   if(blob.size>=2048){raceShareCanvas=canvas;raceShareBlob=blob;return blob}
  }catch(err){console.warn('3D result photo '+format+' export failed',err)}
 }
 $('shareHelp').textContent='3D写真の書き出しに失敗しました。再撮影してから保存・共有してください。';
 return null;
}
async function saveRacePhoto(){
 const token=beginResultOperation('downloadRace');
 if(!token)return false;
 const current=()=>resultOperationCurrent(token);
 try{
  const photo=racePicture;
  const blob=await raceImageBlob();
  if(!current())return false;
  if(!blob){$('shareHelp').textContent='3D写真を保存できません。再撮影してからお試しください。';return false}
  // Never save a previous race's asynchronous export after the user retries.
  if(photo&&photo!==racePicture)return false;
  const filename='100m走_'+new Date().toISOString().slice(0,10)+(blob.type==='image/jpeg'?'.jpg':'.png');
  const a=document.createElement('a');
  // Some embedded Android WebViews do not implement the download attribute.
  // Offer the actual captured 3D file to the OS share sheet instead.
  if(mobile&&(!('download' in a))&&navigator.share&&navigator.canShare){
   const file=new File([blob],filename,{type:blob.type});
   if(navigator.canShare({files:[file]})){
    await navigator.share({files:[file],title:'動物と100m走 3D表彰台写真'});
    return true;
   }
  }
  const url=URL.createObjectURL(blob);
  try{
   a.href=url;a.download=filename;
   document.body.appendChild(a);a.click();
   $('shareHelp').textContent='保存が始まらない場合はブラウザで開いて再試行してください。';
   return true;
  }finally{
   a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),45000);
  }
 }catch(err){
  if(!current())return false;
  if(err?.name!=='AbortError')console.warn('3D photo download failed',err);
  $('shareHelp').textContent=err?.name==='AbortError'?'保存をキャンセルしました。':'写真を保存できません。再撮影してからお試しください。';
  return false;
 }finally{finishResultOperation(token)}
}
$('downloadRace')?.addEventListener('click',()=>{void saveRacePhoto()});
// Recover from a blank WebGL result without replaying the entire race.
// Rebuilds the customized human and the opponent from the finished race.
async function recaptureRacePhoto(){
 if(resultOperation||mode!=='race'||race?.phase!=='results')return false;
 if(webglUnavailable){$('shareHelp').textContent='3D描画の復旧待ちです。復旧後に再撮影してください。';return false}
 const token=beginResultOperation('recaptureRace');
 if(!token)return false;
 const isCurrent=()=>resultOperationCurrent(token);
 // A failed recapture must never destroy the previously validated 3D photograph.
 // Keep its actual canvas pixels available for download and X sharing.
 const previousPhoto=racePicture;
 const button=$('recaptureRace');
 button.disabled=true;button.textContent='3D写真を撮影中…';
 try{
  makeRacePhoto();
  if(!ceremonyStage){$('shareHelp').textContent='3Dモデルの作成に失敗しました。';return false}
  const ready=await waitForPodiumFrames(2,900);
  if(!isCurrent())return false;
  if(webglUnavailable||!ceremonyStage){
   $('shareHelp').textContent='3D描画が停止しています。画面復帰後に再撮影してください。';return false;
  }
  // An rAF timeout alone is not a GPU failure on Android WebView.
  // Attempt the validated synchronous 3D capture before reporting failure.
  if(!ready)console.warn('Podium rAF unavailable; attempting direct capture');
  for(let attempt=0;attempt<4&&isCurrent()&&!racePicture&&ceremonyStage;attempt++){
   podiumRetryAttempts=attempt;
   renderer.setRenderTarget(null);
   renderer.render(ceremonyStage.scene,ceremonyStage.camera);
   if(captureCeremonyPhoto())break;
   if(attempt<3&&!await waitForPodiumFrames(2,900))console.warn('Podium frame wait timed out; continuing lower-resolution capture');
  }
  if(!isCurrent())return false;
  if(!racePicture){$('shareHelp').textContent='3D表彰台の撮影に失敗しました。再撮影できます。';return false}
  return true;
 }catch(err){
  console.warn('Manual podium rebuild failed',err);
  if(isCurrent())$('shareHelp').textContent='再撮影に失敗しました。画面復帰後にお試しください。';
  return false;
 }finally{
  if(isCurrent()&&!racePicture&&previousPhoto){
   racePicture=previousPhoto;
   cacheRaceSharePhoto(previousPhoto);
   if(ceremonyStage)ceremonyStage.photoCaptured=true;
   let visible=false;
   try{visible=showCapturedPodiumCanvas(previousPhoto)}catch(err){console.warn('Previous 3D photo preview unavailable',err)}
   // If copying pixels fails on desktop too, mount the verified original.
   if(!visible){
    const view=$('result3DWindow');
    clearCapturedPodiumCanvas();
    previousPhoto.dataset.podiumSnapshot='1';
    previousPhoto.setAttribute('aria-label','3D表彰台の撮影画像');
    previousPhoto.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;pointer-events:none';
    view.appendChild(previousPhoto);view.hidden=false;$('resultPhoto').hidden=true;
   }
   $('shareHelp').textContent='再撮影できませんでした。前の3D写真は保存・共有できます。';
  }
  finishResultOperation(token);
 }
}
$('recaptureRace')?.addEventListener('click',recaptureRacePhoto);
$('shareRace')?.addEventListener('click',async()=>{
 if(mode!=='race'||race?.phase!=='results'||resultOperation)return;
 const button=$('shareRace'),msg=raceCaption()+' '+raceUrl;
 // An X web-intent cannot attach files. Never silently post text-only.
 if(manualXSharePrepared){
  window.location.assign('https://twitter.com/intent/tweet?text='+encodeURIComponent(msg));
  return;
 }
 const token=beginResultOperation('shareRace');
 if(!token)return;
 const current=()=>resultOperationCurrent(token);
 try{
  // Already-encoded image allows native share within the original tap gesture.
  const cachedPhoto=racePicture;
  const cached=raceShareCanvas===cachedPhoto?raceShareBlob:null;
  if(cached&&typeof File==='function'&&navigator.share){
   const type=cached.type==='image/jpeg'?'image/jpeg':'image/png';
   const file=new File([cached],'100m-race-result.'+(type==='image/jpeg'?'jpg':'png'),{type});
   try{
    if(!navigator.canShare||navigator.canShare({files:[file]})){
     await navigator.share({files:[file],title:'動物と100m走',text:msg});
     if(!current())return;
     $('shareHelp').textContent='写真付きで共有できます。Xを選択してください。';
     return;
    }
   }catch(err){
    if(err?.name==='AbortError')return;
    console.warn('Native photo sharing unavailable',err);
   }
  }
  if(!current())return;
  // Reject stale cached photos after an asynchronous native-share failure.
  const blob=(cached&&cachedPhoto===racePicture)?cached:await raceImageBlob();
  if(!current())return;
  if(!blob){
   $('shareHelp').textContent='3D写真がありません。「3D写真を再撮影」で写真を作成してください。画像なしのX投稿画面には移動しません。';
   return;
  }
  // Two-step browser fallback. Save the real 3D image first, then require
  // explicit photo attachment in X before posting; do NOT open text-only X.
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  try{
   link.href=url;
   link.download='100m走_'+new Date().toISOString().slice(0,10)+(blob.type==='image/jpeg'?'.jpg':'.png');
   document.body.appendChild(link);link.click();
  }catch(err){
   $('shareHelp').textContent='このブラウザは写真保存を制限しています。標準ブラウザで再試行してください。';
   return;
  }finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),45000)}
  manualXSharePrepared=true;
  button.textContent='Xを開く（写真を添付）';
  $('shareHelp').textContent='写真の保存を開始しました。保存を確認してからXを開き、画像アイコンで3D写真を添付してください。';
 }catch(err){
  if(current()&&err?.name!=='AbortError')$('shareHelp').textContent='共有に失敗しました。再試行してください。';
 }finally{finishResultOperation(token)}
});
$('audioBtn').addEventListener('click',()=>{sfx=!sfx;$('audioBtn').textContent=sfx?'♪':'×';if(!sfx){stopAmbience();for(const player of Object.values(loadedCalls))player.pause()}else if(mode==='race'&&race?.phase==='running')startAmbience()});$('fullBtn').addEventListener('click',()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{})});
function keyFoot(code){return code==='KeyA'||code==='ArrowLeft'?'L':code==='KeyD'||code==='ArrowRight'?'R':null}
addEventListener('keydown',e=>{
 if(e.target?.tagName==='INPUT')return;
 if(['Space','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 const side=keyFoot(e.code);if(side)tap(side);
 if(e.code==='Space')activateBurst();
 if(e.code==='Escape'&&mode!=='race')showScreen('menu');
});
// Drag the 3D model in studio, with direct pointer interaction.
let dragging=false,pointerStart=0;$('world').addEventListener('pointerdown',e=>{if(mode==='custom'||mode==='beasts'){dragging=true;pointerStart=e.clientX;$('world').setPointerCapture?.(e.pointerId)}});$('world').addEventListener('pointermove',e=>{if(dragging){camSpin+=(e.clientX-pointerStart)*.012;pointerStart=e.clientX}});$('world').addEventListener('pointerup',()=>dragging=false);$('world').addEventListener('pointercancel',()=>dragging=false);
function updateCam(dt){const d=race?.humanD||0;let wantedPos,wantedTarget;
 if(mode==='race'&&race?.phase==='pegasusExit'){
  // Stationary viewpoint behind the finish line; Pegasus shrinks into the sky.
  // Lock the viewpoint at the finish line. Tracking the animal's distance
  // previously kept it almost the same apparent size, defeating the flyaway.
  const finishLine=100;
  wantedPos=new T.Vector3(.2,5.8,finishLine-22);
  // Fixed upward view, rather than chasing the flying subject as it recedes.
  wantedTarget=new T.Vector3(animalX,48,finishLine+180);
  camera.fov=mix(camera.fov,innerWidth<innerHeight?60:51,Math.min(1,dt*2.8));camera.updateProjectionMatrix();
 }else{
 const monster=KAIJU_SPECS[animals[save.chosen]?.kind];
 const speciesHeight=SPECIES_HEIGHT_M[animals[save.chosen]?.kind]||1.7;
 if(mode==='race'&&monster){
  const portrait=innerWidth<innerHeight,side=clamp((race?.lateral??humanX)-humanX,-4,4);
  const back=monster.heightM*(portrait?1.6:1.3);
  wantedPos=new T.Vector3(-3.3+side*.4,monster.heightM*.63,d-back);
  wantedTarget=new T.Vector3(animalX*.5,monster.heightM*.4,d+12);
  camera.fov=mix(camera.fov,portrait?65:58,Math.min(1,dt*2.5));camera.updateProjectionMatrix();
 }
 else if(mode==='race'&&speciesHeight>3.3){
  // Retain a real-size human and a multi-metre animal in view simultaneously.
  const portrait=innerWidth<innerHeight,side=clamp((race?.lateral??humanX)-humanX,-4,4);
  const back=Math.max(portrait?12:10,speciesHeight*(portrait?2.7:2.1));
  wantedPos=new T.Vector3(-.7+side*.6,Math.max(3.1,speciesHeight*.70),d-back);
  wantedTarget=new T.Vector3(.1+side*.3,Math.max(1.45,speciesHeight*.39),d+12);
  camera.fov=mix(camera.fov,portrait?61:54,Math.min(1,dt*2.2));camera.updateProjectionMatrix();
 }
 else if(mode==='race'){const run=race?.humanV||0,portrait=innerWidth<innerHeight;const shake=run>2?Math.min(.052,run*.003):0;const side=clamp((race?.lateral??humanX)-humanX,-4,4);const small=speciesHeight<1.10;const back=portrait?(small?10.7:11.8):(small?7.7:9.2);wantedPos=new T.Vector3(.05+side*.60+Math.sin(sceneTime*12)*shake,portrait?(small?3.15:3.80):3.15,d-back);wantedTarget=new T.Vector3(.04+side*.60,portrait?1.0:1.30,d+(small?8:12));camera.fov=mix(camera.fov,(portrait?(small?60:62):(small?51:53))+(race?.burstLeft>0&&run>0?2:0),Math.min(1,dt*2.2));camera.updateProjectionMatrix()}
 else if(mode==='custom'){
  const portrait=innerWidth<innerHeight;
  const close=studioFaceTabs.has(customTab)&&!studioShowFull;
  const height=human.root.userData.worldHeightM||1.7;
  const focus={face:.85,brows:.93,eyes:.91,nose:.86,mouth:.81,hair:.96};
  // The body is normalized to 1.7m; the old hard-coded Y=2.12 looked above the head.
  const level=height*(close?(focus[customTab]||.85):.52);
  const radius=close?(portrait?1.73:1.35):(portrait?2.7:3.05);
  const angle=camSpin;
  wantedPos=new T.Vector3(humanX+Math.sin(angle)*radius,level+(close?.035:.17),Math.cos(angle)*radius);
  wantedTarget=new T.Vector3(humanX,level,0);
  camera.fov=mix(camera.fov,close?(portrait?65:49):(portrait?67:51),Math.min(1,dt*6));
  camera.updateProjectionMatrix();
 }
 else if(mode==='beasts'){const h=speciesHeight,r=monster?monster.heightM*1.55:clamp(h*2.4,3.2,18);wantedPos=new T.Vector3(animalX+Math.sin(camSpin+sceneTime*.12)*r,Math.max(.85,h*.65),Math.cos(camSpin+sceneTime*.12)*r);wantedTarget=new T.Vector3(animalX,h*.44,0);camera.fov=mix(camera.fov,innerWidth<innerHeight?55:48,Math.min(1,dt*3));camera.updateProjectionMatrix()}
 else if(mode==='train'){wantedPos=new T.Vector3(-2.7,2.45,7);wantedTarget=new T.Vector3(humanX,1.25,0)}
 else if(mode==='menu'&&monster){const b=monster.heightM*1.6;wantedPos=new T.Vector3(-b*.34,monster.heightM*.65,b);wantedTarget=new T.Vector3(animalX,monster.heightM*.42,0);camera.fov=mix(camera.fov,innerWidth<innerHeight?60:53,Math.min(1,dt*3));camera.updateProjectionMatrix()}
 else{const portrait=innerWidth<innerHeight;wantedPos=portrait?new T.Vector3(-4.1,2.95,12.8):new T.Vector3(-5.4,3.08,10.9);wantedTarget=portrait?new T.Vector3(0,1.15,0):new T.Vector3(-2.0,1.12,0);camera.fov=mix(camera.fov,portrait?55:50,Math.min(1,dt*2.5));camera.updateProjectionMatrix()}
 }
 const t=1-Math.exp(-Math.max(.0001,dt)*(mode==='race'?4.0:3.0));camPos.lerp(wantedPos,t);cameraTarget.lerp(wantedTarget,t);camera.position.copy(camPos);camera.lookAt(cameraTarget)}

let renderQuality=renderer.getPixelRatio(),perfFrames=0,perfSeconds=0,perfGate=0;
function adaptQuality(dt){
 perfFrames++;perfSeconds+=dt;
 if(perfSeconds<3)return;
 const fps=perfFrames/Math.max(.01,perfSeconds);
 perfFrames=0;perfSeconds=0;perfGate++;
 if(perfGate<2)return;
 const max=Math.min(devicePixelRatio||1,mobile?1.35:1.85),min=Math.min(max,mobile?.85:1.15);
 let target=renderQuality;
 if(fps<29)target=Math.max(min,renderQuality-.12);
 else if(fps>54)target=Math.min(max,renderQuality+.045);
 // Avoid pixel-ratio oscillation on devices hovering around 30-50 fps.
 if(Math.abs(target-renderQuality)>.015){renderQuality=target;renderer.setPixelRatio(renderQuality);renderer.setSize(innerWidth,innerHeight,false)}
}
// Four bounded screenshot attempts. Wait for genuine render frames before
// readback and reduce output resolution if the first attempt fails.
function renderCeremonyFrame(){
 if(!ceremonyStage||webglUnavailable)return;
 // A temporary context loss is not a failed photograph. The restored
 // event resumes capture without consuming the bounded retry budget.
 // The final image is a validated snapshot of the real 3D models. Rendering
 // the hidden WebGL canvas at 60 fps after its image loads wastes GPU time,
 // drains mobile batteries and can trigger Android context loss.
 // Keep rendering while the async image encoder is still preparing the preview.
 // Stop background WebGL draws after a verified real-3D image or canvas
 // snapshot is visible. Repeated hidden draws can exhaust Android WebView GPU
 // resources and replace the live result with a grey/context-lost frame.
 if(ceremonyStage.photoCaptured){
  const photo=$('resultPhoto'),view=$('result3DWindow');
  const snapshot=view?.querySelector('canvas[data-podium-snapshot]');
  const photoVisible=photo&&!photo.hidden&&photo.naturalWidth>0&&photo.naturalHeight>0;
  const canvasVisible=view&&!view.hidden&&snapshot&&snapshot.width>0&&snapshot.height>0;
  if(photoVisible||canvasVisible)return;
  // Android may evict an IMG or detach the snapshot after returning from Share.
  // Recover already-validated 3D pixels before asking the GPU to recapture.
  if(racePicture?.width>0&&racePicture?.height>0){
   try{if(showCapturedPodiumCanvas(racePicture))return}
   catch(error){console.warn('Podium snapshot restore failed',error)}
  }
  // Without resetting this flag, the capture retry path is never reached
  // and the result remains an empty grey canvas indefinitely.
  ceremonyStage.photoCaptured=false;
  podiumRetryAttempts=0;
  podiumRetryFrame=0;
  $('resultPhoto').hidden=true;
  if(view)view.hidden=false;
  $('shareHelp').textContent='3D表彰台の表示を復旧しています。';
 }
 try{
  renderer.setRenderTarget(null);
  // The character editor leaves a right-side scissor/viewport active. Results
  // return before the normal frame resets it, so the podium can render into
  // only part of the drawing buffer and produce a blank/cropped photograph.
  renderer.setScissorTest(false);
  const podiumBuffer=renderer.getDrawingBufferSize(new T.Vector2());
  podiumPhysicalViewport(0,0,podiumBuffer.x,podiumBuffer.y);
  fitPodiumCamera(ceremonyStage,podiumBuffer.x/Math.max(1,podiumBuffer.y));
  renderer.render(ceremonyStage.scene,ceremonyStage.camera);
  if(ceremonyStage.photoCaptured||podiumRetryAttempts>=4)return;
  podiumRetryFrame++;
  if(podiumRetryFrame<(podiumRetryAttempts===0?2:20))return;
  podiumRetryFrame=0;
  if(!captureCeremonyPhoto()){
   podiumRetryAttempts++;
   if(podiumRetryAttempts>=4)
    $('shareHelp').textContent='3D表彰台は表示中です。写真保存から再撮影できます。';
  }
 }catch(err){
  // A lost WebGL context or repeated renderer exception must not trigger
  // an unbounded render/exception loop on every animation frame.
  if(renderer.getContext().isContextLost?.()){
   webglUnavailable=true;
   podiumRetryFrame=0;
   return;
  }
  podiumRetryAttempts=4;
  podiumRetryFrame=0;
  console.warn('3D podium frame unavailable',err);
  $('shareHelp').textContent='3D表彰台の描画に失敗しました。写真保存から再試行できます。';
 }
}
// Android may discard the GPU context when sharing or switching apps.
// Suspend GPU work until restored and reconstruct the real 3D podium.
let webglUnavailable=false;
renderer.domElement.addEventListener('webglcontextlost',event=>{
 event.preventDefault();
 webglUnavailable=true;
 // A lost GPU context must freeze the race, not accumulate delayed physics.
 raceTimeDebt=0;
 if(mode==='race'&&race?.phase==='results')
  $('shareHelp').textContent='3D描画を復旧しています。復旧後に写真を再撮影できます。';
},false);
renderer.domElement.addEventListener('webglcontextrestored',()=>{
 webglUnavailable=false;
 // Restore a fresh capture budget after GPU resources have been rebuilt.
 // Do not discard an already validated 3D photograph.
 if(!racePicture){podiumRetryAttempts=0;podiumRetryFrame=0;}
 clock.getDelta();
 raceTimeDebt=0;
 if(mode==='race'&&race?.phase==='results'){
  // Preserve a validated photo and its image/canvas preview. Rebuilding
  // the podium here destroyed the photo just as Android returned from Share.
  if(!racePicture)makeRacePhoto();
  else if(ceremonyStage&&!$('result3DWindow').hidden){
   const view=$('result3DWindow');
   const w=Math.max(320,view.clientWidth||340),h=Math.max(180,view.clientHeight||192);
   // Context restoration must not leave the global race renderer at the
   // result-card dimensions. Preserve the full-screen drawing buffer for
   // replay, character editing and future podium captures.
   const previousPixelRatio=renderer.getPixelRatio();
   const previousSize=renderer.getSize(new T.Vector2());
   try{
    renderer.setRenderTarget(null);
    renderer.setScissorTest(false);
    renderer.setPixelRatio(Math.min(1.4,devicePixelRatio||1));
    renderer.setSize(w,h,false);
    const buffer=renderer.getDrawingBufferSize(new T.Vector2());
    podiumPhysicalViewport(0,0,buffer.x,buffer.y);
    fitPodiumCamera(ceremonyStage,w/h);
    renderer.render(ceremonyStage.scene,ceremonyStage.camera);
   }catch(err){
    // Android can report context restoration before all GPU resources are ready.
    // Do not let a failed podium redraw interrupt result-screen recovery.
    console.warn('Podium redraw after context restore deferred',err);
    podiumRetryAttempts=0;
    podiumRetryFrame=0;
    $('shareHelp').textContent='3D描画の復旧待ちです。復旧後に再撮影できます。';
   }finally{
    try{
     renderer.setRenderTarget(null);
     renderer.setPixelRatio(previousPixelRatio);
     renderer.setSize(previousSize.x,previousSize.y,false);
     const buffer=renderer.getDrawingBufferSize(new T.Vector2());
     podiumPhysicalViewport(0,0,buffer.x,buffer.y);
     renderer.setScissorTest(false);
    }catch(err){console.warn('Renderer resize after context restore deferred',err)}
   }
  }
 }else initResize();
},false);
let humanGait=0,beastGait=0;let raceTimeDebt=0;
let beastShowcaseKind='',beastShowcaseDistance=0,beastShowcaseHold=0;
function frame(){requestAnimationFrame(frame);
 // Keep visual animation capped at 65ms, but advance race physics using the
 // actual elapsed frame time in bounded substeps. Low-FPS Android devices
 // must not make the 100m clock and countdown run in slow motion.
 const elapsed=clock.getDelta(),dt=Math.min(.065,Math.max(0,Number.isFinite(elapsed)?elapsed:0));
 // Pause WebGL and post-finish flight when Android WebView is inactive.
 // Consume the stale frame delta without advancing race or animation.
 // Result rendering needs no foot input. Returning from native sharing or
 // an Android WebView without a focus event must not freeze the podium.
 if(document.hidden||(mode==='race'&&race?.inputSuspended&&race.phase!=='results')){
  raceTimeDebt=0;
  return;
 }
 // Preserve race time across dropped Android frames. A capped frame delta used
 // to discard real elapsed time, making low-FPS rivals and countdowns slower.
 // Bound catch-up to prevent a long background-tab pause from ending a race.
 // Never bank hidden-tab or resume time: a stopped player cannot tap while
 // the rival is simulated. Keep the same 250ms ceiling as updateRace().
 const raceActive=mode==='race'&&race?.phase!=='results'&&!webglUnavailable&&!document.hidden&&!race?.inputSuspended;
 if(!raceActive)raceTimeDebt=0;
 else if(race.skipResumeFrame){
  // Consume the resume flag here: updateRace(0) returns before clearing it.
  // Otherwise every subsequent frame has zero physics time forever.
  race.skipResumeFrame=false;
  raceTimeDebt=0;
 }else raceTimeDebt=Math.min(.25,raceTimeDebt+Math.max(0,elapsed));
 const raceDt=raceTimeDebt;
 raceTimeDebt=0;
 sceneTime+=dt;
 if(webglUnavailable)return;
 if(mode==='beasts'){renderCatalogFrame();return;}
 if(mode==='race'&&race?.phase==='results'){renderCeremonyFrame();return}
 if(mode==='race'&&race?.phase==='pegasusExit')advancePegasusFlight(dt);
 else if(mode==='race')updateRace(raceDt);
 if(mode==='race'&&race?.phase==='pegasusExit'&&race.pegasusExitWait===0)advancePegasusFlight(dt);
 if(mode==='race'&&race?.phase==='running'&&race.eFinish!==null&&isSkyRunner(animals[race.opponentIndex]?.kind))advancePegasusFlight(dt);
 if(mode==='race'&&race?.phase==='results'){renderCeremonyFrame();return}
 // Visual animations use actual runner and opponent speeds
 const hspeed=mode==='race'&&race?.phase==='running'&&race.hFinish===null?(race.humanV||0):0;
 const visualSky=mode==='race'&&isSkyRunner(animals[race?.opponentIndex]?.kind)&&(race?.phase==='pegasusExit'||race?.eFinish!==null);
 // Every animal performs its actual signature gait in the collection preview.
// Previously only Pegasus/unicorn moved; 51 other models were frozen.
// A moderate preview speed keeps heavy beasts weighty and small beasts lively.
 const previewKind=animals[save.chosen]?.kind;
 const previewGait=GAIT_MAP[previewKind];
 // Run a complete, looping virtual 100m showcase for each selected animal.
 // This changes only the preview pose, never race progress or saved records.
 if(mode==='beasts'){
  if(previewKind!==beastShowcaseKind){
   beastShowcaseKind=previewKind;beastShowcaseDistance=0;beastShowcaseHold=0;beastGait=0;
  }
  const showcaseSpeed=['heavyTrot','giantBiped','giantQuad'].includes(previewGait)?5.4:
   ['kangarooHop','bound','pronk'].includes(previewGait)?8.2:10;
  if(beastShowcaseHold>0){
   beastShowcaseHold=Math.max(0,beastShowcaseHold-dt);
   if(beastShowcaseHold===0){beastShowcaseDistance=0;beastGait=0}
  }else{
   beastShowcaseDistance+=dt*showcaseSpeed*2.3;
   if(beastShowcaseDistance>=100){beastShowcaseDistance=100;beastShowcaseHold=.65}
  }
 }else if(beastShowcaseKind){
  beastShowcaseKind='';beastShowcaseDistance=0;beastShowcaseHold=0;
 }
 const previewSpeed=mode==='beasts'?(previewGait==='heavyTrot'||previewGait==='giantBiped'||previewGait==='giantQuad'?5.4:previewGait==='kangarooHop'||previewGait==='bound'||previewGait==='pronk'?8.2:previewGait==='mechanicalRun'?6.5:10):0;
 const espeed=visualSky?(race.pegasusFlightSpeed||22):mode==='race'&&race?.phase==='running'&&race.eFinish===null?(race.enemyV||0):previewSpeed;
 if(hspeed>.13)humanGait+=dt*(6.8+clamp(hspeed/8,0,1.7)*4.3);if(espeed>.13)beastGait+=dt*animalGaitRate(animals[Number.isInteger(race?.opponentIndex)?race.opponentIndex:save.chosen].kind,espeed);human.resetComedy();if(mode==='race'){human.skeleton.rotation.set(0,0,0);human.skeleton.position.y=0;}human.animate(humanGait,hspeed,mode==='race'?race.stamina:1,mode==='race'?race.legTaps:null,mode==='race'?race.time:0,dt);if(mode==='race'&&race?.phase==='running'&&hspeed>.13&&race.legTaps&&!race.hitMotion&&motionLoadoutActive(save.motionLoadout))human.applyComedy(save.stats,humanGait,race.time,race.legTaps,race.burstLeft>0,save.motionLoadout);
 if(mode==='train'){const t=Math.max(0,sceneTime-motionPreviewStart),beat=Math.floor(t/.16),taps={L:Math.floor(beat/2)*.32,R:Math.floor((beat-1)/2)*.32+.16};human.animate(t*8,5,1,taps,t,dt);if(motionLoadoutActive(save.motionLoadout))human.applyComedy(save.stats,t*8,t,taps,false,save.motionLoadout);}
 
 if(mode==='race'&&race?.phase==='running'){
 const h=race.hitMotion;
 if(hspeed>.13&&!h&&race.time-(race.lastHumanBreathFx??-1)>.32){race.lastHumanBreathFx=race.time;if(save.stats.stamina>=10)emitMemeFx('steam',race.lateral,race.humanD);if(save.stats.speed>=40)emitMemeFx('afterimage',race.lateral,race.humanD);}
 // Full-body reactions follow the recovery clock, not frame count.
 human.root.position.y=.13;
 if(h){
  const t=clamp(h.age/h.duration,0,1),p=Math.sin(Math.PI*t),side=h.side||-1,c=h.category;
  if(c==='fall'||c==='crush'){
   const down=Math.min(1,t*6,(1-t)*5);
   human.skeleton.rotation.z=side*(c==='fall'?1.18:.25)*down;
   human.skeleton.rotation.x=(c==='crush'?.73:.30)*down;
   human.skeleton.position.y=-.38*down;
   for(const leg of human.legs){leg.hip.rotation.x=.42*down;leg.knee.rotation.x=.65*down;}
  }else if(c==='launch'||c==='lift'){
   human.root.position.y=.13+(c==='lift'?1.12:.85)*p;
   human.skeleton.rotation.z=side*(c==='launch'?1.7:.38)*p;
   human.skeleton.rotation.x=-.48*p;
   for(const arm of human.arms)arm.sh.rotation.z=arm.side*.75*p;
  }else if(c==='hold'){
   human.skeleton.rotation.z=side*.44*p;human.root.position.y=.13+.28*p;
   for(const arm of human.arms)arm.sh.rotation.x=-.78*p;
  }else if(c==='limp'){
   const leg=human.legs[side>0?0:1];if(leg){leg.hip.rotation.x=.38*p;leg.knee.rotation.x=.85*p;}
   human.torso.rotation.z=side*.23*p;
  }else if(c==='burn'){
   human.torso.rotation.x=.28*p;
   if(race.time-(race.lastBurnFx??-1)>.13){race.lastBurnFx=race.time;hitFx('spark',0x9b8580,race.lateral,1.1,race.humanD,.45,.08,.13,.08,0,0,0,0,.85,-.2,1.5);}
  }else{
   human.torso.rotation.z=side*.45*p;human.head.rotation.z=-side*.30*p;
  }
 }

}
 if(mode!=='race'){opponent.memeElapsed=-1;opponent.temperamentPose=null;opponent.boxingElapsed=-1;}
 const hasLanded=opponent.animate(beastGait,espeed,mode==='beasts'?beastShowcaseDistance:visualSky?(race.pegasusBeyond??race.enemyD):race?.enemyD||0);
 if(hasLanded&&mode==='race'&&race?.phase==='running'&&race.eFinish===null&&espeed>2){
  const kind=animals[Number.isInteger(race?.opponentIndex)?race.opponentIndex:save.chosen].kind,gait=GAIT_MAP[kind];
  const gap=['heavyTrot','heavyBiped','mechanicalRun'].includes(gait)?.22:gait==='kangarooHop'||gait==='bound'?.26:.13;
  if(race.time-race.lastRivalImpact>gap){
   race.lastRivalImpact=race.time;animalFootstep(kind,espeed);
   // Emit impact dust on the actual animation landing, not on random frames.
   kickDust(race.enemyLateral,race.enemyD,espeed);
   if(['heavyTrot','heavyBiped','mechanicalRun'].includes(gait))
    kickDust(race.enemyLateral+.36,race.enemyD-.30,espeed);
  }
 }
 if(mode!=='race'){human.root.position.z=0;opponent.root.position.z=0;opponent.root.position.y=.13;opponent.root.visible=true;human.root.rotation.y=(mode==='custom')?Math.sin(sceneTime*.3)*.03:0;
  // A slight turn in the collection makes leg/wing movement readable in 3D,
  // without moving the model out of the selection camera.
  opponent.root.rotation.y=mode==='beasts'?.14*Math.sin(sceneTime*.72):0;
  // A flying showcase must remain within the selection camera's view.
  if(mode==='beasts'&&isSkyRunner(previewKind)&&opponent.flight>.01){
   const lift=Math.min(6.2,opponent.bodyGroup.position.y*opponent.root.scale.y*.48);
   opponent.root.position.y=.13-lift;
  }
 }
 if(mode==='race'&&race?.phase==='running'&&race.eFinish===null){
 const kind=animals[race.opponentIndex]?.kind;
 const fx={boar:'steam',mammoth:'snow',woollyrhino:'fur',direwolf:'afterimage',parasaurolophus:'call',golem:'stone',giantrobot:'rocket',velka:'wind',dorogan:'burrow',pegasus:'wind'}[kind];
 if(fx&&race.time-(race.lastMemeFx??-1)>.30){race.lastMemeFx=race.time;emitMemeFx(fx,race.enemyLateral,race.enemyD);if(fx==='call')soundTone(370,.17,'triangle',.025,0,510);}
}
updateHitEffects(dt);
for(const p of memeFx)if(p.life>0){
 p.life-=dt;const m=p.mesh;m.visible=p.life>0&&mode==='race';
 m.position.x+=p.vx*dt;m.position.y+=p.vy*dt;m.position.z+=p.vz*dt;
 m.scale.multiplyScalar(1+p.expand*dt);m.material.opacity=.45*Math.max(0,p.life/p.max);
}
dust.forEach(x=>{if(x.life>0){x.life-=dt;x.mesh.scale.multiplyScalar(1+dt*1.55);x.mesh.position.y+=dt*.16;x.mesh.material.opacity=Math.max(0,.20*x.life/x.max);if(x.life<=0)x.mesh.visible=false}});
 scuffs.forEach(x=>{if(x.life>0){x.life-=dt;x.mesh.material.opacity=Math.max(0,.13*x.life/x.max);if(x.life<=0)x.mesh.visible=false}});
 adaptQuality(Number.isFinite(elapsed)?Math.max(0,elapsed):dt);updateCam(dt);rim.position.z=(mode==='race'?race.humanD:0)-18;rim.target.position.z=mode==='race'?race.humanD:0;rim.target.updateMatrixWorld();sun.position.z=(mode==='race'?race.humanD:0)+24;sun.target.position.z=mode==='race'?race.humanD:0;sun.target.updateMatrixWorld();
 // A dedicated right-hand WebGL viewport ensures the editor never obscures the avatar.
 // Reset full viewport on every non-studio frame for race, results and screenshots.
 if(mode==='custom'){
  const x=Math.floor(innerWidth*(innerWidth<innerHeight?.53:.44));
  const w=Math.max(1,innerWidth-x);
  renderer.setViewport(x,0,w,innerHeight);
  renderer.setScissor(x,0,w,innerHeight);
  renderer.setScissorTest(true);
  camera.aspect=w/innerHeight;
 }else{
  renderer.setScissorTest(false);
  renderer.setViewport(0,0,innerWidth,innerHeight);
  camera.aspect=innerWidth/innerHeight;
 }
 camera.updateProjectionMatrix();
 renderer.render(scene,camera)
}
// Replace synthetic expression typo guard for minifier-safe runtime.
renderCustom();renderTraining();renderBeasts();refreshMenu();showScreen('menu');requestAnimationFrame(frame);loader.style.display='none';
})();