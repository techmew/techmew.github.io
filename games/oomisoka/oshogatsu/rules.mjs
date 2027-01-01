export const events=[
 {id:'greeting',name:'新年の挨拶',en:'New Year greetings',hour:8,action:'家族に挨拶する',actionEn:'Greet the family',target:'family0',normal:'父「明けましておめでとう。今年もよろしくな」',normalEn:'Dad: Happy New Year! Let’s have a good year.',pool:['eye','extra','clockTilt']},
 {id:'food',name:'おせち料理',en:'New Year feast',hour:9,action:'おせちを開ける',actionEn:'Open the osechi box',target:'osechi',normal:'黒豆、伊達巻、かまぼこ、栗きんとん。母のおせちだ。',normalEn:'Black beans, rolled omelette, fish cake and chestnuts. Mum made osechi.',pool:['foodEye','blackFood','floatMochi','thirdMochi']},
 {id:'money',name:'お年玉',en:'New Year gift',hour:10,action:'お年玉の袋を開ける',actionEn:'Open the gift envelope',target:'envelope',normal:'お年玉には千円札が三枚。父からのプレゼントだ。',normalEn:'Three 1,000-yen notes, a gift from Dad.',pool:['zeroMoney','extra','floatMochi']},
 {id:'card',name:'年賀状',en:'New Year cards',hour:12,action:'年賀状を読む',actionEn:'Read the card',target:'postcard',normal:'「明けましておめでとうございます。今年もよろしくお願いします」',normalEn:'Happy New Year. Best wishes for the year ahead.',pool:['repeatCard','clockTilt','windowFace']},
 {id:'play',name:'福笑い',en:'Fukuwarai',hour:14,action:'福笑いを完成させる',actionEn:'Finish the face puzzle',target:'fukuwarai',normal:'目と口を並べたら、姉が笑った。',normalEn:'My sister laughs when I finish the face.',pool:['mouthWrong','eye','tvLoop']},
 {id:'shrine',name:'初詣',en:'Shrine visit',hour:16,action:'おみくじを引く',actionEn:'Draw a fortune',target:'omikuji',normal:'中吉。願い事：焦らず進めば叶う。',normalEn:'Moderate luck. Take your time and your wish will come true.',pool:['fortuneLoop','fortuneBlank','toriiEye']},
 {id:'night',name:'正月の夜',en:'New Year evening',hour:19,action:'家族とテレビを見る',actionEn:'Watch TV with the family',target:'tv',normal:'新春番組。姉が笑い、母がお茶を入れてくれた。',normalEn:'A New Year TV show. My sister laughs and Mum brings tea.',pool:['tvLoop','extra','windowFace','clockTilt']},
];
export const anomalies={
 eye:{target:'family0',label:'父の片目が赤く光る',en:'Dad’s eye glows red',pts:10},
 extra:{target:'extra',label:'家族が一人増える',en:'An extra family member',pts:15},
 clockTilt:{target:'clock',label:'時計が上下逆さ',en:'Clock upside down',pts:15},
 foodEye:{target:'osechi',label:'おせちに目玉',en:'An eye in the feast',pts:10},
 blackFood:{target:'osechi',label:'料理がすべて真っ黒',en:'All the food turns black',pts:10},
 floatMochi:{target:'kagami',label:'鏡餅のみかんが浮く',en:'Orange floats above the rice cakes',pts:15},
 thirdMochi:{target:'kagami',label:'上の餅が大きすぎる',en:'Top rice cake becomes oversized',pts:20},
 zeroMoney:{target:'envelope',label:'お年玉が0円',en:'The gift is zero yen',pts:15,read:['袋を開けると、すべての札に「0円」と書いてある。','Every note in the envelope says ¥0.']},
 repeatCard:{target:'postcard',label:'同じ正月を繰り返す年賀状',en:'A card about repeating New Year',pts:20,read:['「今年も、何度目でも、同じ1月1日を迎えましょう。」','Let us welcome the same January 1st, no matter how many times.']},
 mouthWrong:{target:'fukuwarai',label:'福笑いの口が額に移る',en:'The puzzle’s mouth moves to its forehead',pts:15,read:['目隠しを外す。口が勝手に額へ移っている。','I take off the blindfold. Its mouth has moved to its forehead.']},
 tvLoop:{target:'tv',label:'テレビの日付が1月1日を繰り返す',en:'The TV repeats January 1st',pts:20},
 windowFace:{target:'window',label:'窓の外に知らない顔',en:'An unfamiliar face outside',pts:25},
 fortuneLoop:{target:'omikuji',label:'おみくじが同じ日を予言',en:'Fortune predicts the same day again',pts:25,read:['「明日：1月1日。明後日：1月1日。いつまでも1月1日。」','Tomorrow: January 1st. The day after: January 1st. Forever January 1st.']},
 fortuneBlank:{target:'omikuji',label:'おみくじが真っ白',en:'The fortune is completely blank',pts:20,read:['白紙だ。裏側にも文字が一つもない。','It is blank. Not a single character on either side.']},
 toriiEye:{target:'torii',label:'鳥居に目が現れる',en:'An eye appears on the shrine gate',pts:15},
};
export function makeDeck(days,seed=Date.now()){
 let x=seed>>>0;const rand=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
 const seen=new Set(),out=[];
 for(let day=1;day<=days;day++)for(let i=0;i<events.length;i++){
   const e=events[i],normal=rand()<(day===1?.28:day===2?.22:.14);let ids=[];
   if(!normal){const pool=e.pool.slice().sort((a,b)=> (Number(seen.has(a))-Number(seen.has(b))) || (rand()-.5));const count=day===3&&rand()<.53?2:day===2&&rand()<.30?2:1;for(const id of pool){if(!ids.some(a=>anomalies[a].target===anomalies[id].target)){ids.push(id);seen.add(id)}if(ids.length>=count)break}}
   out.push({event:e,day,ids});
 }
 return out;
}
export function judge(ids,selected){
 let expected=new Set(ids.map(id=>anomalies[id].target)),actual=new Set(selected);
 let missed=ids.filter(id=>!actual.has(anomalies[id].target)),wrong=[...actual].filter(t=>!expected.has(t));
 return {ok:!missed.length&&!wrong.length,missed,wrong,points:!missed.length&&!wrong.length?(ids.length?ids.reduce((n,id)=>n+anomalies[id].pts,0)+5:5):0}
}
