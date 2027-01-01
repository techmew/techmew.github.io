// Fictional in-game omikuji only. Independent of anomaly seeds, scores and endings.
// Integer weights are a game design choice, not a claim about real shrines.
export const shrines=Object.freeze([
 {ja:'朝日神社',en:'Asahi Shrine',descJa:'明るい朱の鳥居と狛犬が迎える、里の神社。',descEn:'A bright village shrine with a vermilion gate and guardian lions.'},
 {ja:'雪杜神社',en:'Yukimori Shrine',descJa:'雪の杉林と石の鳥居、静かな手水舎のある山の神社。',descEn:'A mountain shrine with snow, a stone gate, cedars and a purification basin.'},
 {ja:'深森神社',en:'Fukamori Shrine',descJa:'古木と苔むした石灯籠に囲まれた、森の奥の古い神社。',descEn:'An old shrine deep in the forest, surrounded by mossy stone lanterns.'}
]);
const fortunes=[
 {ja:'大吉',en:'Great blessing',weight:10,text:['思いがけない好機に恵まれる。','努力が報われる。','大切な人と穏やかに過ごせる。','無理せず整えると吉。'],eng:['Unexpected opportunities.','Your efforts bear fruit.','Peaceful time with loved ones.','Take care of your daily rhythm.']},
 {ja:'中吉',en:'Middle blessing',weight:20,text:['少しずつ道が開ける。','焦らず続ければ成果あり。','素直な言葉が縁を結ぶ。','休息を大切に。'],eng:['Progress comes gradually.','Steady work brings results.','Honest words strengthen bonds.','Make time for rest.']},
 {ja:'小吉',en:'Small blessing',weight:20,text:['小さな喜びを見逃さないこと。','準備が実を結ぶ。','身近な人に感謝を。','規則正しい生活が吉。'],eng:['Notice the small joys.','Preparation will pay off.','Thank those close to you.','Keep a steady routine.']},
 {ja:'吉',en:'Blessing',weight:26,text:['いつも通りの一日を大切に。','計画を立てて進めると良い。','聞く姿勢に福あり。','穏やかな日々を。'],eng:['Treasure ordinary days.','Make a plan before acting.','Listening brings good fortune.','Seek peaceful days.']},
 {ja:'末吉',en:'Later blessing',weight:16,text:['急がず、時を待てば良い。','見直しから道が開く。','約束を守れば縁が深まる。','自分をいたわること。'],eng:['Be patient; time will help.','Review your plans.','Keep your promises.','Be kind to yourself.']},
 {ja:'凶',en:'Caution',weight:7,text:['慎重に進む一年。','大きな決断はよく考えて。','思いやりを忘れずに。','疲れたら休むこと。'],eng:['Move carefully this year.','Think before major decisions.','Remain considerate.','Rest when tired.']},
 {ja:'大凶',en:'Strong caution',weight:1,text:['困ったときは人を頼ること。','無理な挑戦は控えよう。','言葉を選んで穏やかに。','休息と備えを忘れずに。'],eng:['Ask for help when needed.','Avoid unnecessary risks.','Choose your words gently.','Rest and prepare.']}
];
export function drawFortune(rng=Math.random){let n=Math.min(99,Math.max(0,Math.floor(rng()*100)));for(const f of fortunes){if(n<f.weight)return f;n-=f.weight}return fortunes.at(-1)}
