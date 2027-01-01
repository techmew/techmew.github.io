import {voiceManifest} from './family-voice-manifest.mjs?v=R14'
import {authoredScenes} from './family-authored-r14.mjs?v=R14';
// Original bilingual dialogue; coherent topic plus seven independently varied turns.
// 12 * 8^7 = 25,165,824 possible complete exchanges, not that many prerecorded utterances.
const topics=[
 ['お雑煮','おぞうに','ozoni (New Year rice-cake soup)','おもちは ゆっくり たべようね','Take your time with the rice cakes.'],
 ['おせち','おせち','osechi (New Year dishes)','どれから たべようか まようね','It’s hard to choose what to eat first.'],
 ['初詣','はつもうで','the shrine visit','あたたかい かっこうで いこうね','Let’s dress warmly when we head out.'],
 ['お年玉','おとしだま','the New Year money envelopes','たいせつに しまっておこうね','Let’s put them somewhere safe.'],
 ['年賀状','ねんがじょう','the New Year cards','ひとこと かいてあると うれしいね','A little handwritten note feels special.'],
 ['冬休み','ふゆやすみ','the winter break','きょうは すこし のんびり しよう','Let’s take it easy today.'],
 ['テレビの正月番組','てれびの しょうがつばんぐみ','the New Year TV programmes','どんな ばんぐみが あるかな','I wonder what programmes are on.'],
 ['家族写真','かぞくしゃしん','the family photo','あとから みると おもいでになるね','It will be a nice memory to revisit.'],
 ['親戚への挨拶','しんせきへの あいさつ','greeting our relatives','みんな げんきだと いいね','I hope everyone is doing well.'],
 ['今年の目標','ことしの もくひょう','this year’s goals','すこしずつ つづけられると いいね','It would be nice to keep going little by little.'],
 ['こたつ','こたつ','the kotatsu','ここから うごきたく なくなるね','It makes you want to stay here all day.'],
 ['正月の遊び','しょうがつの あそび','our New Year games','みんなで あそぶと たのしいね','It is fun to play together.']
];
const slots=[
 {who:'mother',variants:[
 ['ねえ、{topic}のことなんだけど。','ねえ、{kana}の ことなんだけど。','Hey, about {en}.'],['そうそう、{topic}も気になるね。','そうそう、{kana}も きになるね。','Oh, I was thinking about {en}, too.'],['今日は{topic}の話もしようか。','きょうは {kana}の はなしも しようか。','Shall we talk about {en} today?'],['今年も{topic}の季節だね。','ことしも {kana}の きせつだね。','It’s that time of year for {en} again.'],['みんな、{topic}はどうする？','みんな、{kana}は どうする？','What does everyone think about {en}?'],['あ、{topic}のこと覚えてる？','あ、{kana}の こと おぼえてる？','Oh, remember {en}?'],['お正月といえば、{topic}だね。','おしょうがつと いえば、{kana}だね。','When I think of New Year, I think of {en}.'],['ちょっと{topic}の話をしようよ。','ちょっと {kana}の はなしを しようよ。','Let’s talk a little about {en}.']]},
 {who:'father',variants:[['そうだな。{reply}。','そうだな。{reply}。','Right. {engreply}'],['うん、{reply}。','うん、{reply}。','Mm. {engreply}'],['いいね。{reply}。','いいね。{reply}。','Sounds good. {engreply}'],['そうだね。{reply}。','そうだね。{reply}。','That’s true. {engreply}'],['それも正月らしいな。{reply}。','それも しょうがつらしいな。{reply}。','That feels like New Year. {engreply}'],['うちはゆっくりでいいよ。{reply}。','うちは ゆっくりで いいよ。{reply}。','No rush for us. {engreply}'],['みんなで考えよう。{reply}。','みんなで かんがえよう。{reply}。','Let’s decide together. {engreply}'],['忘れずにいたいな。{reply}。','わすれずに いたいな。{reply}。','I’d like to remember. {engreply}']]},
 {who:'sister',variants:[['去年もこんな話したよね。','きょねんも こんな はなし したよね。','We talked about that last year, too.'],['なんか、お正月って感じがする。','なんか、おしょうがつって かんじがする。','It really feels like New Year.'],['私も楽しみにしてたんだ。','わたしも たのしみに してたんだ。','I was looking forward to it.'],['いいなあ。こういう時間、好き。','いいなあ。こういう じかん、すき。','I like moments like this.'],['今年もみんな一緒だね。','ことしも みんな いっしょだね。','We’re all together again this year.'],['朝からこういう話するの久しぶり。','あさから こういう はなし するの ひさしぶり。','It has been a while since we talked like this in the morning.'],['あはは、なんか懐かしい。','あはは、なんか なつかしい。','Ah, that brings back memories.'],['ちゃんと覚えとこうね。','ちゃんと おぼえとこうね。','Let’s make sure we remember.']]},
 {who:'brother',variants:[['僕もそう思う。','ぼくも そう おもう。','I think so, too.'],['あとで一緒にね。','あとで いっしょにね。','Let’s do that together later, okay?'],['うん、楽しみ。','うん、たのしみ。','Yeah, I’m excited.'],['今年は何かいいことあるかな。','ことしは なにか いいこと あるかな。','I wonder if something good will happen this year.'],['みんなでいると楽しいね。','みんなで いると たのしいね。','It’s fun when we’re all here.'],['僕も忘れないようにする。','ぼくも わすれないように する。','I’ll try not to forget, either.'],['そういえば、外は寒そうだね。','そういえば、そとは さむそうだね。','It looks cold outside, doesn’t it?'],['今日は時間がいっぱいあるね。','きょうは じかんが いっぱい あるね。','We’ve got lots of time today.']]},
 {who:'mother',variants:[['急がなくていいよ。','いそがなくて いいよ。','Take your time.'],['みんな元気ならそれでいいね。','みんな げんきなら それでいいね。','As long as everyone is well, I’m happy.'],['あったかいお茶もあるよ。','あったかい おちゃも あるよ。','There is warm tea, too.'],['こうして話せるのが嬉しいよ。','こうして はなせるのが うれしいよ。','I’m happy we can talk like this.'],['今日は家族でのんびりね。','きょうは かぞくで のんびりね。','Let’s have a relaxed family day.'],['無理しないで楽しもうね。','むりしないで たのしもうね。','Have fun, but don’t wear yourself out.'],['それ、いい考えだね。','それ、いい かんがえだね。','That’s a nice idea.'],['今年も良い年にしようね。','ことしも よい としに しようね。','Let’s make it a good year.']]},
 {who:'father',variants:[['ああ、そうしよう。','ああ、そうしよう。','Yes, let’s do that.'],['みんなの顔が見られてよかった。','みんなの かおが みられて よかった。','It’s nice to see everyone’s faces.'],['一年なんてあっという間だな。','いちねんなんて あっというまだな。','A year really goes by fast.'],['今日はゆっくりしよう。','きょうは ゆっくり しよう。','Let’s take it easy today.'],['平和なお正月が一番だな。','へいわな おしょうがつが いちばんだな。','A peaceful New Year is the best.'],['いい一年になるといいな。','いい いちねんに なると いいな。','Here’s hoping for a good year.'],['寒いから体を冷やすなよ。','さむいから からだを ひやすなよ。','Keep warm. It’s cold outside.'],['うん、みんなで過ごそう。','うん、みんなで すごそう。','Yes, let’s spend it together.']]},
 {who:'sister',variants:[['あけましておめでとう、改めてね。','あけまして おめでとう、あらためてね。','Happy New Year, once again.'],['じゃあ、今年もよろしくね。','じゃあ、ことしも よろしくね。','Here’s to another year together.'],['うん、いい年にしよう。','うん、いい としに しよう。','Yeah, let’s make it a good year.'],['こういうの、ずっと覚えていたいな。','こういうの、ずっと おぼえていたいな。','I want to remember moments like this.'],['あ、後で私の話も聞いてね。','あ、あとで わたしの はなしも きいてね。','Oh, listen to my story later, okay?'],['もうちょっとここにいよう。','もうちょっと ここに いよう。','Let’s stay here a little longer.'],['みんな笑ってると安心するね。','みんな わらってると あんしんするね。','Seeing everyone smile puts me at ease.'],['お茶、もう少し飲もうかな。','おちゃ、もうすこし のもうかな。','I think I’ll have a little more tea.']]}
];
const names={mother:['母','Mother'],father:['父','Father'],sister:['姉','Sister'],brother:['僕','Me']};
export const dialogueCount=topics.length*slots.reduce((a,s)=>a*s.variants.length,1);
export function buildExchange(index){
 let value=((Number(index)%dialogueCount)+dialogueCount)%dialogueCount|0;const topic=topics[value%topics.length];value=Math.floor(value/topics.length);
 const fill=text=>text.replaceAll('{topic}',topic[0]).replaceAll('{kana}',topic[1]).replaceAll('{en}',topic[2]).replaceAll('{reply}',topic[3]).replaceAll('{engreply}',topic[4]);
 return slots.map(slot=>{const variant=slot.variants[value%slot.variants.length];value=Math.floor(value/slot.variants.length);return {speaker:slot.who,name:names[slot.who],ja:fill(variant[0]),kana:fill(variant[1]),en:fill(variant[2])}});
}

export const authoredDialogueCount=authoredScenes.length;
export function createDialoguePicker(random=Math.random){
 let used=new Set(),last=-1,oldLast=-1,cycle=0;
 return {choose(day,phase){
  const indices=authoredScenes.map((x,i)=>i).filter(i=>authoredScenes[i].phase===phase);
  const exact=indices.filter(i=>authoredScenes[i].day===day);
  // Only correct day and place; reset local pool after all authored topics have played.
  let pool=exact.filter(i=>!used.has(i)&&i!==last);
  if(!pool.length && phase!=='shrine' && exact.length && cycle%4===0){
   let i=Math.floor(random()*dialogueCount);if(i===oldLast)i=(i+1)%dialogueCount;oldLast=i;cycle++;return {topic:'legacy-'+i,exchange:buildExchange(i),authored:false};
  }
  if(!pool.length){for(const i of exact)used.delete(i);pool=exact.filter(i=>i!==last)}
  if(!pool.length)pool=authoredScenes.map((x,i)=>i).filter(i=>i!==last);
  const i=pool[Math.floor(random()*pool.length)];used.add(i);last=i;cycle++;return {topic:authoredScenes[i].topic,exchange:authoredScenes[i].lines,authored:true};
 },reset(){used.clear();last=-1;oldLast=-1;cycle=0}};
}

// Four baked speaker recordings, matching Oomisoka's existing family cast.
// Never fall back to a single operating-system voice if playback is unavailable.
export function createFamilyAudio({element,getLanguage}){
 const music=new Audio('./newyear-original.mp3');music.loop=true;music.volume=.18;music.preload='auto';
 const voices=new Map(),buffers=new Map();let ctx=null,source=null,timer,active=false,muted=false,exchange=[],line=0,token=0,currentDay=1,currentPhase='morning';const picker=createDialoguePicker();
 const Context=window.AudioContext||window.webkitAudioContext;
 const clips=voiceManifest.lines;
 function context(){if(!Context)return null;try{if(!ctx)ctx=new Context();if(ctx.state==='suspended')ctx.resume().catch(()=>{});return ctx}catch{return null}}
 function interrupt(){token++;clearTimeout(timer);if(source){try{source.stop()}catch{}try{source.disconnect()}catch{}source=null}}
 function pack(role){
  if(!voices.has(role)){if(voices.size>=8)voices.delete(voices.keys().next().value);const p=fetch('./'+voiceManifest.packs[role].file+'?v=R14').then(r=>{if(!r.ok)throw Error('Voice load '+r.status);return r.arrayBuffer()}).then(b=>{if(b.byteLength!==voiceManifest.packs[role].bytes)throw Error('Voice data mismatch');return b});voices.set(role,p);p.catch(()=>{if(voices.get(role)===p)voices.delete(role)})}
  return voices.get(role);
 }
 function preload(){for(const s of exchange.slice(line,line+2)){const a=clips[s.speaker+'|'+s.kana];if(a)pack(a[4]||s.speaker).catch(()=>{})}}
 function schedule(id,ms){if(id===token&&active&&!document.hidden)timer=setTimeout(tick,ms)}
 async function play(lineData,id){
  const row=clips[lineData.speaker+'|'+lineData.kana],fallback=Math.max(3700,lineData.kana.length*150+650);
  if(!row||muted||!Context){schedule(id,fallback);return}
  const c=context();if(!c){schedule(id,fallback);return}
  try{
   const key=lineData.speaker+'|'+lineData.kana;let buffer=buffers.get(key);
   if(!buffer){const data=await Promise.race([pack(row[4]||lineData.speaker),new Promise((_,reject)=>setTimeout(()=>reject(Error('Voice load timeout')),12000))]);if(id!==token||!active||muted)return;buffer=await c.decodeAudioData(data.slice(row[0],row[0]+row[1]));if(buffers.size>=24)buffers.delete(buffers.keys().next().value);buffers.set(key,buffer)}
   if(id!==token||!active||muted||document.hidden)return;
   if(c.state!=='running'){schedule(id,fallback);return}
   const clip=c.createBufferSource(),gain=c.createGain();clip.buffer=buffer;gain.gain.value=.85;clip.connect(gain);gain.connect(c.destination);source=clip;
   clip.onended=()=>{try{clip.disconnect();gain.disconnect()}catch{}if(source===clip){source=null;schedule(id,420)}};
   clip.start();
  }catch(e){if(id===token)schedule(id,fallback)}
 }
 function tick(){if(!active||document.hidden)return;interrupt();const id=token;
  if(!exchange.length||line>=exchange.length){const next=picker.choose(currentDay,currentPhase);exchange=next.exchange;line=0;if(getLanguage()!=='en')preload()}
  const s=exchange[line++],eng=getLanguage()==='en';element.textContent=s.name[eng?1:0]+(eng?': ':'：')+(eng?s.en:s.ja);element.hidden=false;
  if(eng||muted){schedule(id,Math.max(3700,(eng?s.en.length*83:s.kana.length*163)+1050));return}preload();play(s,id);
 }
 function activate(outside=false,round=null){const day=Math.max(1,Math.min(3,Number(round?.day)||1));const phase=outside?'shrine':(round?.phase==='evening'||Number(round?.hour)>=18?'evening':'morning');if(day!==currentDay||phase!==currentPhase){interrupt();exchange=[];line=0;active=false;currentDay=day;currentPhase=phase}if(outside)music.pause();else if(!muted)music.play().catch(()=>{});if(!muted&&getLanguage()!=='en')context();if(active)return;active=true;tick()}
 function pause(stopMusic=false){active=false;interrupt();element.hidden=true;if(stopMusic)music.pause()}
 function toggle(){muted=!muted;music.muted=muted;if(muted){interrupt();if(active)tick()}else if(active){if(currentPhase!=='shrine')music.play().catch(()=>{});if(getLanguage()!=='en'){context();preload()}tick()}return muted}
 function stop(){pause(true);music.currentTime=0;exchange=[];line=0;picker.reset()}
 document.addEventListener('pointerdown',()=>{if(active&&!muted&&getLanguage()!=='en')context()},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){interrupt();music.pause()}else if(active){if(!muted&&currentPhase!=='shrine')music.play().catch(()=>{});tick()}});
 window.addEventListener('pagehide',stop);
 return {activate,pause,stop,toggle,get muted(){return muted}};
}
