/* WILD RECLAIM -- original adaptive soundtrack, local ambience and optional animal samples.
 * Runs locally with Web Audio and works offline after the script is cached.
 */
(()=>{"use strict";

// Species-specific sound design. Samples are CC0 generated effects, not field recordings.
// Never use another species' recording as a substitute; rare/quiet species have no ambient calls.
const ANIMAL_VOCALS=Object.freeze({
 dog:["animal-dog-bark-25",1],fox:["fox-01",1],
 wolf:["wolf-growl-01",1],deer:["deer-call-01",1],boar:["boar-grunt-02",1],
 crow:["crow-caw-01",1],macaque:["monkey-chatter-01",1],
 blackBear:["bear-growl-01",.97],lion:["lion-roar-02",1],tiger:["short-tiger-roar-01",1],
 elephant:["elephant-trumpet-01",1],hippo:["hippo-04",1],zebra:["zebra-02",1],
 hyena:["hyena-laugh-10",1],hedgehog:["hedgehog-07",1],
 crocodile:["crocodile-01",1],snake:["snake-hiss-03",1]
});
// [fundamental Hz, seconds, contour, ambient eligibility, relative loudness]
// These are stylized fallback cues, not claims of verified zoological recordings.
const localCalls=Object.freeze({
 cat:[540,.48,"mew",true,.85],dog:[180,.27,"bark",true,.9],fox:[690,.34,"yelp",true,.65],
 wolf:[185,.95,"howl",true,.85],deer:[690,.58,"whistle",true,.55],boar:[95,.40,"grunt",true,.8],
 crow:[330,.45,"caw",true,.72],pigeon:[235,.64,"coo",true,.60],
 macaque:[660,.42,"chatter",true,.65],blackBear:[86,.55,"growl",false,.85],
 serow:[300,.38,"bleat",false,.48],manul:[240,.35,"growl",false,.62],
 tibetanFox:[510,.31,"yelp",false,.55],lion:[62,.86,"roar",false,.9],tiger:[86,.72,"roar",false,.88],
 cheetah:[1120,.22,"chirp",true,.55],elephant:[320,.73,"trumpet",false,.78],
 hippo:[67,.68,"grunt",false,.8],gorilla:[83,.45,"grunt",false,.7],zebra:[270,.48,"bray",true,.65],
 hyena:[430,.54,"chatter",true,.65],wildDog:[880,.25,"chirp",true,.52],
 hedgehog:[225,.18,"snuffle",false,.45],armadillo:[125,.21,"snuffle",false,.42],
 otter:[900,.25,"chirp",true,.55],carp:[0,0,"silent",false,0],
 tanuki:[310,.28,"yelp",false,.55],badger:[115,.32,"growl",false,.55],
 shoebill:[780,.40,"clatter",false,.58],giraffe:[82,.35,"snuffle",false,.42],
 crocodile:[65,.55,"growl",false,.75],penguin:[370,.54,"bray",true,.60],rhino:[95,.39,"snuffle",false,.65],
 frog:[165,.28,"croak",true,.52],giantTreeFrog:[260,.37,"croak",true,.58],pacmanFrog:[102,.30,"croak",false,.55],
 snake:[2200,.29,"hiss",false,.5],venomSnake:[2700,.32,"hiss",false,.55],
 giantAnaconda:[1500,.46,"hiss",false,.66],giantLizard:[1800,.32,"hiss",false,.55],
 mountainGoat:[410,.48,"bleat",true,.60],chimpanzee:[480,.49,"chatter",true,.68],
 blackPanther:[78,.64,"roar",false,.82],giantMoose:[120,.72,"grunt",false,.68],
 giantBuffalo:[83,.55,"grunt",false,.7],giantEagle:[1450,.38,"whistle",false,.6],
 rat:[1600,.13,"chirp",false,.35],rabbit:[0,0,"silent",false,0],weasel:[1250,.21,"chatter",false,.45],
 worldEnd:[48,.72,"roar",false,.75]
});
const voiceAlias=Object.freeze({strayCat:"cat",wildFox:"fox",alpha:"wolf",oneEyedWolf:"wolf",albinoWolf:"wolf",
 whiteTiger:"tiger",oldBear:"blackBear",giantBoar:"boar",giantLion:"lion",giantHyena:"hyena",
 giantElephant:"elephant",giantHippo:"hippo",giantGorilla:"gorilla",giantCrocodile:"crocodile",
 giantSnake:"snake",raccoonDog:"tanuki"});
const VOCAL_SOURCE="https://sfxmint.com/dl/";
const voiceBuffers=Object.create(null),voiceLoads=Object.create(null),voiceFailures=new Set(),synthBuffers=Object.create(null);
const voicePlayedAt=Object.create(null),voiceVariants=Object.create(null);
// Local recording failures can be temporary (offline, cache eviction, decode error).
const localVoiceRetryAt=Object.create(null),localVoiceAttempts=Object.create(null);
const LOCAL_RECORDED_VOICES=Object.freeze({wolf:"wolf-howl.ogg",crow:"crow-caw.mp3",frog:"frog-common.wav",pigeon:"pigeon-rocka.mp3"});
function voiceRate(type,kind,variant){
 const n=Math.max(0,Math.floor(variant||0));
 if(type==="cat"){
  const rates=kind==="hurt"?[1.25,1.42,1.18]:kind==="special"?[1.08,1.30]:[1,1.30,1.10,1.36];
  return rates[n%rates.length];
 }
 const rates=kind==="hurt"?[1.08,1.16]:kind==="special"?[.96,1.03]:[1,.96,1.06];
 return rates[n%rates.length];
}
let activeVoice=null,lastAmbientVoice=-100,lastNPCVoice=-100;
const voiceType=type=>Object.hasOwn(voiceAlias,type)?voiceAlias[type]:type;
// Decode the bundled mono PCM immediately, even on the first attack and offline.
function recordedCatBuffer(ac,type="cat"){
 const key=type==="dog"?"recorded-dog-cc-by-sa":"recorded-cat-cc0";
 if(voiceBuffers[key])return voiceBuffers[key];
 const wav=type==="dog"?window.WildRecordedDogWav:window.WildRecordedCatWav;
 if(!ac||typeof wav!=="string")return null;
 try{
  const raw=atob(wav),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),v=new DataView(bytes.buffer);
  const tag=i=>String.fromCharCode(...bytes.subarray(i,i+4));
  if(tag(0)!=="RIFF"||tag(8)!=="WAVE")return null;
  let sr=0,start=0,count=0;
  for(let i=12;i+8<=bytes.length;){
   const kind=tag(i),len=v.getUint32(i+4,true),pos=i+8;
   if(pos+len>bytes.length)return null;
   if(kind==="fmt "){if(len<16||v.getUint16(pos,true)!==1||v.getUint16(pos+2,true)!==1||v.getUint16(pos+14,true)!==16)return null;sr=v.getUint32(pos+4,true);}
   if(kind==="data"){start=pos;count=Math.floor(len/2);}
   i=pos+len+(len%2);
  }
  if(sr<8000||sr>48000||!count||count>sr*3)return null;
  const buffer=ac.createBuffer(1,count,sr),out=buffer.getChannelData(0);
  for(let i=0;i<count;i++)out[i]=v.getInt16(start+i*2,true)/32768;
  voiceBuffers[key]=buffer;return buffer;
 }catch(_){return null;}
}
function preloadAnimal(type){
 type=voiceType(type);
 if(type==="cat"||type==="dog")return !!recordedCatBuffer(enabled?ensure():null,type);
 const local=LOCAL_RECORDED_VOICES[type],file=local||ANIMAL_VOCALS[type]?.[0];
 if(!enabled||!file||voiceBuffers[file]||voiceLoads[file]||(!local&&voiceFailures.has(file))||(!local&&Object.keys(voiceLoads).length>=2))return false;
 // The local recordings may still be served from cache while offline.
 // Remote effects must not consume a request or poison their retry state.
 if(!local&&typeof navigator!=="undefined"&&navigator.onLine===false)return false;
 const ac=ensure();if(!ac||!started)return false;
 if(ac.currentTime<(localVoiceRetryAt[file]??0))return false;
 const url=local?"./voices/"+local:VOCAL_SOURCE+file+".mp3";
 voiceLoads[file]=Promise.resolve()
  .then(()=>{
   const opts={mode:"cors",credentials:"omit"};
   if(typeof AbortSignal!=="undefined"&&typeof AbortSignal.timeout==="function")opts.signal=AbortSignal.timeout(10000);
   return fetch(url,opts);
  })
  .then(response=>{
   if(!response.ok){
    // Missing remote assets cannot be fixed by repeatedly requesting them.
    if(!local&&(response.status===404||response.status===410))voiceFailures.add(file);
    throw Error("animal vocal HTTP "+response.status);
   }
   return response.arrayBuffer();
  })
  .then(bytes=>ac.decodeAudioData(bytes))
  .then(buffer=>{
   if(!buffer||!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>30||!voiceSegment(buffer,1,1))throw Error("invalid animal vocal");
   voiceBuffers[file]=buffer;delete localVoiceRetryAt[file];delete localVoiceAttempts[file];return buffer;
  })
  .catch(()=>{
   if(local||!voiceFailures.has(file)){
    const attempts=Math.min(5,(localVoiceAttempts[file]||0)+1);
    localVoiceAttempts[file]=attempts;
    // Remote effects only retry on a future explicit call, never from the
    // local recovery loop. The synthesized same-species cue remains available.
    localVoiceRetryAt[file]=ac.currentTime+Math.min(local?30:120,(local?2:15)*2**(attempts-1));
   }
   return null;
  })
  .finally(()=>{delete voiceLoads[file]});
 return true;
}
function retryLocalVoices(){
 // Only the same-species bundled recordings are retried automatically.
 // No third-party requests are launched by this recovery loop.
 for(const type of Object.keys(LOCAL_RECORDED_VOICES))preloadAnimal(type);
}
// Cache bounded PCM cues. Noise-dominant hisses, bill clicks and grunts avoid
// the old uniform sawtooth/electronic pitch sweep across unrelated animals.
function synthAnimalVoice(type,hurt=false){
 const key=type+(hurt?":hurt":"");
 if(synthBuffers[key])return synthBuffers[key];
 const profile=localCalls[type];if(!profile||profile[2]==="silent")return null;
 const [fundamental,duration,style]=profile,sr=22050;
 const base=fundamental*(hurt?1.16:1),length=duration*(hurt?.76:1),n=Math.ceil(sr*length);
 const b=context.createBuffer(1,n,sr),out=b.getChannelData(0);
 let phase=0,low=0,mid=0;
 const noiseOnly=["hiss","snuffle","clatter"].includes(style);
 // Use a private deterministic stream: creating a voice must not advance music RNG.
 let voiceSeed=2166136261;
 for(const c of key)voiceSeed=Math.imul(voiceSeed^c.charCodeAt(0),16777619)>>>0;
 let flutter=0;
 for(let i=0;i<n;i++){
  voiceSeed=(Math.imul(voiceSeed,1664525)+1013904223)>>>0;
  const t=i/sr,u=i/n,noise=voiceSeed/4294967296*2-1;
  low=.975*low+.025*noise;mid=.72*mid+.28*noise;flutter=.997*flutter+.003*noise;
  let contour=1,env=Math.min(1,t/.023)*Math.min(1,(length-t)/.045),v=0;
  switch(style){
   case "chirp":contour=.85+.65*Math.sin(Math.PI*u)+.045*Math.sin(t*89);env*=Math.sin(Math.PI*u);break;
   case "mew":contour=hurt?1.18+.52*Math.sin(Math.PI*u)-.36*u:.68+.56*Math.sin(Math.PI*u)-.12*u;env*=.65+.35*Math.sin(Math.PI*u);break;
   case "howl":contour=.92+.24*Math.sin(Math.PI*u);break;
   case "whistle":contour=.80+.46*Math.sin(Math.PI*u);break;
   case "bark":case "yelp":contour=1.45-.55*u;env*=Math.exp(-2.2*u);break;
   case "coo":contour=1+.06*Math.sin(t*23);env*=.3+.7*Math.sin(Math.PI*u*2.5)**2;break;
   // Separate temporal shapes for animals that previously shared a single pulse.
   // Stylized cues only; replace with verified recordings when available.
   case "caw":
    env*=Math.pow(Math.sin(Math.PI*u),.55)*(.84+.16*Math.sin(t*31));
    contour=1.13-.37*u+.045*Math.sin(t*33);break;
   case "chatter":{
    const pulses=type==="hyena"?4.5:type==="macaque"?5.5:type==="chimpanzee"?3.5:2.5;
    const pulse=Math.sin(Math.PI*u*pulses);
    env*=.12+.88*pulse*pulse;
    contour=(type==="hyena"?1.32-.50*u:1.10-.20*u)+.12*Math.sin(Math.PI*u*pulses*2);break;
   }
   case "croak":
    env*=(.28+.72*Math.sin(Math.PI*u)**2)*(.55+.45*Math.sin(t*54)**2);
    contour=1.04-.16*u+.045*Math.sin(t*67);break;
   case "bray":
    if(type==="zebra"){
     env*=.13+.87*Math.sin(Math.PI*u*2)**2;
     contour=(u<.5?1.22-.52*u:.80+.34*(u-.5))+.08*Math.sin(t*31);
    }else{
     env*=.18+.82*Math.sin(Math.PI*u*3)**2;
     contour=1.08-.22*u+.13*Math.sin(t*37);
    }break;
   case "bleat":contour=1+.13*Math.sin(t*42)-.12*u;break;
   case "trumpet":contour=.8+.5*Math.sin(Math.PI*u);break;
   case "growl":
    contour=1.06-.24*u+.10*Math.sin(t*38);env*=.72+.28*Math.sin(t*22)**2;break;
   case "roar":
    contour=.83+.40*Math.sin(Math.PI*u)-.12*u;
    env*=Math.pow(Math.sin(Math.PI*u),.5)*(.78+.22*Math.sin(t*29)**2);break;
   case "grunt":
    contour=1.16-.40*u+.065*Math.sin(t*41);
    env*=Math.exp(-1.8*u)*(.70+.30*Math.sin(t*26)**2);break;
   case "hiss":v=(noise-mid)*.65;break;
   case "snuffle":v=mid*.7+low*1.8;env*=Math.exp(-2*u);break;
   case "clatter":{const q=(t*15)%1;v=(noise-mid)*Math.exp(-q*22)*.82+Math.sin(t*base*6.283)*Math.exp(-q*28)*.22;break;}
  }
  if(!noiseOnly){
   const rough=["growl","roar","grunt","caw","croak","bark","bray","trumpet","yelp","chatter"].includes(style);
   phase+=2*Math.PI*base*contour*(1+flutter*(rough?.60:.25))/sr;
   const breath=rough?.18:.035;
   const texture=rough?(.84+.16*Math.sin(t*37+Math.sin(t*13)*1.8)):1;
   v=(Math.sin(phase)*.44+Math.sin(phase*2)*(rough?.24:.12)+Math.sin(phase*3)*(rough?.14:.06)+Math.sin(phase*4)*(rough?.08:.015))*texture+mid*breath+low*(rough?.63:.06);
   if(style==="mew"){v+=Math.sin(phase*2)*.20+Math.sin(phase*3)*.12+Math.sin(phase*4)*.045;v*=.88+.12*Math.sin(t*42);}
  }
  out[i]=clamp(v*env,-.85,.85);
 }
 synthBuffers[key]=b;return b;
}
// Voice priorities: a player injury must not be swallowed by an enemy or ambient call.
const voiceStats=new WeakMap();
function voiceSegment(buffer,rate,limit){
 if(!buffer||!Number.isFinite(rate)||rate<=0||!Number.isFinite(limit)||limit<=0)return null;
 let info=voiceStats.get(buffer);
 if(!info){
  // Inspect every channel: a quiet left channel must not hide a valid right
  // channel, and normalization must use the loudest actual channel.
  const sr=buffer.sampleRate,duration=buffer.duration,channels=buffer.numberOfChannels??1;
  if(!Number.isFinite(sr)||sr<8000||sr>192000||!Number.isFinite(duration)||duration<=0||duration>30||!Number.isInteger(channels)||channels<1||channels>8)return null;
  const data=[];let peak=0,length=0;
  for(let ch=0;ch<channels;ch++){
   let samples;try{samples=buffer.getChannelData(ch)}catch(_){return null;}
   if(!samples||!samples.length||samples.length>sr*30||(ch>0&&samples.length!==length))return null;
   length=samples.length;data.push(samples);
   for(let i=0;i<length;i++){
    const v=Math.abs(samples[i]);if(!Number.isFinite(v))return null;
    if(v>peak)peak=v;
   }
  }
  if(peak<.008)return null;
  const threshold=Math.max(.008,peak*.045);let first=length,last=-1;
  for(const samples of data){
   let lo=0,hi=length-1;
   while(lo<length&&Math.abs(samples[lo])<threshold)lo++;
   if(lo===length)continue;
   while(hi>lo&&Math.abs(samples[hi])<threshold)hi--;
   first=Math.min(first,lo);last=Math.max(last,hi);
  }
  if(last<first)return null;
  const offset=Math.max(0,first/sr-.025),end=Math.min(duration,last/sr+.035);
  if(end<=offset)return null;
  info={offset,end,peak};voiceStats.set(buffer,info);
 }
 const seconds=Math.min((info.end-info.offset)/rate,limit);
 return seconds>.045?{offset:info.offset,seconds,normalize:Math.min(2.5,.86/info.peak)}:null;
}
function stopAnimalVoice(now,fade=.035){
 const v=activeVoice;if(!v)return;
 activeVoice=null;
 try{v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(.0001,now,.008);v.src.stop(now+fade);}catch(_){}
}
function playAnimal(type,options={}){
 type=voiceType(type);
 const p=localCalls[type],kind=options.ultimate?"special":options.kind||"attack",player=options.player===true;
 if(!p||p[2]==="silent"||!enabled||levels.voice<=0||levels.master<=0||deathFade)return false;
 if(kind==="ambient"&&(!p[3]||scene.mode!=="play"||scene.danger||scene.indoors||scene.weather==="THUNDER"))return false;
 if(scene.mode!=="play"||!unlock()||!context||!sfxBus)return false;
 const now=context.currentTime,hurt=kind==="hurt",ambient=kind==="ambient",special=kind==="special";
 const priority=player?(hurt?5:special?4:3):ambient?0:hurt?1:2;
 const key=(player?"player:":"npc:")+type+":"+kind;
 const interval=player?(hurt?1.45:special?3.8:2.1):ambient?32:hurt?5:8;
 if(now-(voicePlayedAt[key]??-100)<interval)return false;
 // Across different attack types and species, avoid rapid successive player
 // calls. A genuine injury can interrupt an attack immediately, but repeated
 // injuries (even after changing avatars) still share the injury cooldown.
 if(player&&kind!=="hurt"&&now-(voicePlayedAt["player:last"]??-100)<.85)return false;
 if(player&&hurt&&now-(voicePlayedAt["player:lastHurt"]??-100)<1.45)return false;
 if(!player&&now-lastNPCVoice<(ambient?8:3.8))return false;
 if(ambient&&now-lastAmbientVoice<22)return false;
 if(activeVoice&&activeVoice.until>now&&priority<=activeVoice.priority)return false;
 const level=clamp(Number.isFinite(options.level)?options.level:1,0,1);
 if(level<.06)return false;
 // Keep the actual species sample for attacks. Injury uses the same species'
 // short, raised-pitch distress contour instead of another animal's sound.
 const sample=ANIMAL_VOCALS[type],recordedCat=type==="cat",pcm=recordedCat||type==="dog";
 const local=LOCAL_RECORDED_VOICES[type],recorded=pcm||!!local;
 const variation=voiceVariants[key]||0;
 let buffer=pcm?recordedCatBuffer(context,type):voiceBuffers[local||sample?.[0]];
 let rate=voiceRate(type,kind,variation)*(recorded?1:sample?.[1]||1);
 // Never replace these real species recordings with an electronic imitation.
 if(!buffer){preloadAnimal(type);if(recorded)return false;buffer=synthAnimalVoice(type,hurt);rate=1;}
 let segment=buffer&&voiceSegment(buffer,rate,pcm?1.25:local?(type==="wolf"||type==="frog"?2.2:1.15):hurt?.60:special?1.35:ambient?1.10:1.0);
 if(!segment&&!recorded){buffer=synthAnimalVoice(type,hurt);rate=1;segment=buffer&&voiceSegment(buffer,rate,hurt?.60:1.0);}
 if(!segment)return false;
 const {offset,seconds,normalize}=segment;
 try{
  const src=context.createBufferSource(),gain=context.createGain();
  src.buffer=buffer;src.playbackRate.value=rate;
  const interrupted=!!activeVoice&&activeVoice.until>now;
  if(interrupted)stopAnimalVoice(now);
  const at=now+(interrupted?.035:0);
  // Player voices are clearly audible at the unchanged default 50% mixer.
  const loudness=recordedCat&&player?(hurt?.66:.60):player?(hurt?.56:special?.51:.46):ambient?.12:hurt?.22:.26;
  const peak=Math.min(.80,loudness*Math.max(player?.75:.45,p[4])*level*normalize);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.linearRampToValueAtTime(peak,at+Math.min(.018,seconds*.18));
  gain.gain.setValueAtTime(peak,at+seconds*(recorded?.90:.78));
  gain.gain.linearRampToValueAtTime(.0001,at+seconds);
  src.connect(gain);gain.connect(routes.voice);src.start(at,offset,seconds*rate);
  const v={src,gain,priority,until:at+seconds,player,hurt};activeVoice=v;
  src.onended=()=>{if(activeVoice===v)activeVoice=null;try{src.disconnect();gain.disconnect()}catch(_){}};
  voicePlayedAt[key]=now;voiceVariants[key]=variation+1;
  if(player){voicePlayedAt["player:last"]=now;if(hurt)voicePlayedAt["player:lastHurt"]=now;}
  if(!player)lastNPCVoice=now;
  if(ambient)lastAmbientVoice=now;
  return true;
 }catch(_){return false;}
}

const RECORDINGS={carefree:"Carefree",feather:"Feather Waltz",heroic:"Heroic Age",bossa:"Bossa Antigua"};
const TRACKS=[
 {id:"carefree",name:"明るい｜Carefree"},
 {id:"feather",name:"静か｜Feather Waltz"},
 {id:"heroic",name:"激しい・軽快な管弦楽｜Heroic Age"},
 {id:"bossa",name:"ジャズ｜Bossa Antigua"},
 {id:"default",name:"初期設定｜環境連動"}
];
const TRACK_STORAGE_KEY="wild-reclaim-bgm-choice-v1";
function loadMusicChoice(){
 try{
  const id=localStorage.getItem(TRACK_STORAGE_KEY);
  if(!id)return "carefree";
  if(TRACKS.some(track=>track.id===id))return id;
  if(id==="silent")localStorage.setItem("wild-reclaim-bgm-volume-v1","0");
  localStorage.setItem(TRACK_STORAGE_KEY,"default");return "default";
 }catch(_){return "carefree"}
}
let musicChoice=loadMusicChoice();
const MUSIC_LEVEL_KEY="wild-reclaim-bgm-volume-v1";
const channels=["master","music","ambience","weather","sfx","voice","steps","ufo","ui"];
const levels={},channelNodes={};
function levelKey(channel){return channel==="music"?MUSIC_LEVEL_KEY:"wild-reclaim-volume-"+channel}
for(const channel of channels){
 let value=50;
 try{
  const saved=localStorage.getItem(levelKey(channel));
  if(saved!==null&&saved.trim()!==""&&Number.isFinite(+saved)&&+saved>=0&&+saved<=100)value=+saved;
 }catch(_){}
 levels[channel]=value;channelNodes[channel]=[];
}
function mixerInput(channel,destination){
 const node=context.createGain();node.gain.value=levels[channel]/100;
 node.connect(destination);channelNodes[channel].push(node);return node;
}
function getVolume(channel){return levels[channel]}
function setVolume(channel,value){
 if(!channels.includes(channel)||!Number.isFinite(Number(value)))return getVolume(channel);
 const level=Math.round(clamp(Number(value),0,100));levels[channel]=level;
 try{localStorage.setItem(levelKey(channel),String(level))}catch(_){}
 for(const node of channelNodes[channel])node.gain.setTargetAtTime(level/100,context.currentTime,.035);
 if(level===0&&(channel==="voice"||channel==="master")&&context)stopAnimalVoice(context.currentTime);
 return level;
}
const getMusicVolume=()=>getVolume("music"),setMusicVolume=value=>setVolume("music",value);
let routes={},recording=null,recordingGain=null,recordingId="",recordingMode="",playAttempt=0;
let context=null,master=null,musicBus=null,atmosBus=null,sfxBus=null,loopSources={},loopGains={},effectBuffers={};
let enabled=true,started=false,scene={weather:"CLEAR",area:0,danger:false,mode:"menu"},lastAmbient=-1,deathFade=false;
let lastCallAt=-100,lastThemeChange=-100,musicFocus=null,nextWildlifeAt=18;
let rngState=1289431;
function rand(){rngState=(Math.imul(rngState,1664525)+1013904223)>>>0;return rngState/4294967296;}
function clamp(v,a,b){return Math.min(b,Math.max(a,v))}
function ensure(){
 if(context)return context;
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 try{
  context=new C({latencyHint:"interactive"});
  master=context.createGain();master.gain.value=enabled?.82:0;master.connect(mixerInput("master",context.destination));
  musicBus=context.createGain();musicBus.gain.value=.73;musicFocus=context.createGain();musicBus.connect(mixerInput("music",musicFocus));musicFocus.connect(master);
  atmosBus=context.createGain();atmosBus.gain.value=.23;atmosBus.connect(musicFocus);
  sfxBus=context.createGain();sfxBus.gain.value=.48;sfxBus.connect(master);
  for(const id of ["sfx","weather","steps","ufo","ui","ambience"])routes[id]=mixerInput(id,sfxBus);
  const voiceBus=context.createGain();voiceBus.gain.value=.78;voiceBus.connect(master);routes.voice=mixerInput("voice",voiceBus);
  for(const id of ["weather","ambience","ufo"])routes[id+"Bed"]=mixerInput(id,atmosBus);
  return context;
 }catch(_){context=null;return null}
}
const COMPOSITIONS={
 rush:{
  bpm:82,roots:[48,43,46,41,48,44,43,46],minor:true,
  scale:[0,2,3,5,7,8,10,12],
  motifs:[
   [0,-1,-1,2,3,-1,2,-1,4,-1,3,-1,2,-1,-1,-1],
   [-1,4,-1,3,2,-1,0,-1,-1,2,3,-1,4,-1,-1,-1],
   [0,-1,2,-1,4,-1,5,-1,3,-1,-1,2,0,-1,-1,-1]
  ],lead:"keys",bass:.14,leadLevel:.17,pad:.12,drum:.015
 },
 wild:{
  bpm:92,roots:[53,48,50,46,53,55,50,48],minor:false,
  scale:[0,2,4,5,7,9,11,12],
  motifs:[
   [0,-1,2,-1,4,-1,-1,3,2,-1,-1,-1,4,-1,2,-1],
   [4,-1,3,-1,2,-1,0,-1,-1,-1,1,2,-1,3,-1,-1],
   [-1,-1,4,-1,5,-1,3,-1,2,-1,-1,0,-1,-1,-1,-1]
  ],lead:"wood",bass:.12,leadLevel:.16,pad:.13,drum:0
 },
 night:{
  bpm:103,roots:[45,43,41,40,45,48,43,40],minor:true,
  scale:[0,2,3,5,7,8,10,12],
  motifs:[
   [0,-1,-1,-1,2,-1,3,-1,-1,-1,2,-1,0,-1,-1,-1],
   [-1,-1,4,-1,3,-1,-1,2,-1,-1,1,-1,2,-1,-1,-1],
   [0,-1,2,-1,-1,-1,3,-1,4,-1,-1,2,-1,-1,-1,-1]
  ],lead:"strings",bass:.17,leadLevel:.11,pad:.10,drum:.035
 },
 dawn:{
  bpm:76,roots:[48,53,45,43,48,50,53,55],minor:false,
  scale:[0,2,4,5,7,9,11,12],
  motifs:[
   [0,-1,-1,-1,2,-1,4,-1,-1,-1,3,-1,2,-1,-1,-1],
   [-1,-1,4,-1,5,-1,-1,-1,3,-1,2,-1,-1,0,-1,-1],
   [2,-1,-1,4,-1,-1,5,-1,-1,4,-1,3,2,-1,-1,-1]
  ],lead:"keys",bass:.11,leadLevel:.15,pad:.18,drum:0
 }
};
function pitch(midi){return 440*Math.pow(2,(midi-69)/12)}
let composer=null;
function composerVoice(bus,midi,when,duration,kind,volume){
 if(!context||!bus||volume<=0)return;
 const osc=context.createOscillator(),gain=context.createGain(),filter=context.createBiquadFilter();
 const freq=pitch(midi),start=Math.max(when,context.currentTime),end=start+Math.max(.16,duration);
 osc.type=kind==="strings"?"sawtooth":kind==="wood"?"triangle":kind==="bass"?"sine":"triangle";
 osc.frequency.setValueAtTime(freq,start);
 filter.type="lowpass";
 filter.frequency.value=kind==="strings"?680:kind==="bass"?520:kind==="wood"?1650:1250;
 filter.Q.value=.7;
 if(kind==="keys"||kind==="wood"){
  filter.frequency.setValueAtTime(kind==="keys"?2500:1850,start);
  filter.frequency.exponentialRampToValueAtTime(kind==="keys"?590:780,start+duration*.65);
 }
 if(kind==="strings"){
  osc.detune.setValueAtTime(-6,start);
  osc.detune.linearRampToValueAtTime(2,start+duration*.42);
 }
 const attack=kind==="strings"?.24:kind==="pad"?.40:kind==="bass"?.035:.022;
 gain.gain.setValueAtTime(.00001,start);
 gain.gain.linearRampToValueAtTime(Math.max(.0001,volume),start+Math.min(attack,duration*.35));
 gain.gain.exponentialRampToValueAtTime(.0001,end);
 osc.connect(filter);filter.connect(gain);gain.connect(bus);
 osc.start(start);osc.stop(end+.03);
 osc.onended=()=>{try{osc.disconnect();filter.disconnect();gain.disconnect()}catch(_){}};
}
function composerPercussion(bus,when,kind,amount){
 if(!context||!bus||amount<=0)return;
 const osc=context.createOscillator(),gain=context.createGain(),start=Math.max(when,context.currentTime);
 osc.type="sine";
 osc.frequency.setValueAtTime(kind==="low"?90:185,start);
 osc.frequency.exponentialRampToValueAtTime(kind==="low"?43:90,start+.15);
 gain.gain.setValueAtTime(Math.max(.0001,amount),start);
 gain.gain.exponentialRampToValueAtTime(.0001,start+.18);
 osc.connect(gain);gain.connect(bus);osc.start(start);osc.stop(start+.20);
 osc.onended=()=>{try{osc.disconnect();gain.disconnect()}catch(_){}};
}
function composerStep(c,when){
 const p=COMPOSITIONS[c.id],step=c.step++,bar=Math.floor(step/8),
  beat=step%8,section=Math.floor(bar/8)%6,phrase=Math.floor(bar/2);
 const root=p.roots[bar%p.roots.length];
 const main=section===1||section===2||section===4;
 const subdued=section===0?.47:section===3?.30:section===5?.52:section===4?1.0:.76;
 const variation=Math.floor(bar/48)%4;
 const chord=[0,p.minor?3:4,7];
 const beatSecs=60/p.bpm;
 if(beat===0){
  // Harmonic space between notes prevents the exhausting constant 8th-note loop.
  if(bar%2===0||section===4){
   const padVolume=p.pad*subdued*(section===4?1.1:.85);
   chord.forEach((interval,index)=>{
    composerVoice(c.bus,root+12+interval+((section===4&&index===2)?12:0),
      when,beatSecs*(section===3?5.6:6.7),"strings",padVolume*(index===1?.75:1));
   });
  }
  if(section!==3||bar%2===0)composerVoice(c.bus,root-12,when,beatSecs*2.25,"bass",p.bass*subdued);
 }
 if(beat===4&&section!==0&&section!==3){
  composerVoice(c.bus,root-5,when,beatSecs*1.3,"bass",p.bass*.47*subdued);
 }
 const motif=p.motifs[(phrase+Math.floor(bar/8)+variation)%p.motifs.length];
 const degree=motif[step%16];
 if(degree>=0&&section!==3&&(!(!main&&Math.random()<.40))&&
    !(bar%16===15&&beat>=4)){
  // Variations stay in the song's scale, avoiding harsh chromatic surprises.
  let noteIndex=Math.max(0,Math.min(7,degree));
  if(Math.random()<.10&&main)noteIndex=clamp(noteIndex+(Math.random()<.5?1:-1),0,7);
  const melody=root+24+p.scale[noteIndex]+(section===4?12:0);
  const accent=(beat===0||beat===4)?1:.75;
  composerVoice(c.bus,melody,when,beatSecs*(p.lead==="strings"?1.8:1.25),
    p.lead,p.leadLevel*subdued*accent*(.80+Math.random()*.33));
 }
 // Sparse restrained heartbeat on the hunting cue, not relentless dance drums.
 if(p.drum&&section!==3&&section!==0&&(beat===0||beat===4)){
  composerPercussion(c.bus,when,"low",p.drum*subdued);
 }
}
function composerTick(c){
 if(!context||composer!==c||!enabled||deathFade||context.state==="suspended"||scene.mode==="guide")return;
 const now=context.currentTime;
 if(c.nextAt<now-.45)c.nextAt=now+.04; // Browser background throttling.
 const eighth=30/COMPOSITIONS[c.id].bpm;
 let scheduled=0;
 while(c.nextAt<=now+.34&&scheduled++<5){
  composerStep(c,c.nextAt);
  c.nextAt+=eighth;
 }
}
function stopComposer(){
 if(!composer)return;
 const old=composer;composer=null;
 clearInterval(old.timer);
 if(context){
  const t=context.currentTime;
  old.bus.gain.cancelScheduledValues(t);
  old.bus.gain.setTargetAtTime(0,t,.11);
  // Let the end of scheduled notes ring out before disconnecting the old bus.
  setTimeout(()=>{try{old.bus.disconnect()}catch(_){}},1800);
 }else try{old.bus.disconnect()}catch(_){}
}
function ensureExtraTrack(id){
 if(!COMPOSITIONS[id]||!started||!context||!musicBus)return false;
 if(composer?.id===id)return true;
 stopComposer();
 const bus=context.createGain();bus.gain.value=0;bus.connect(musicBus);
 const c={id,bus,step:musicChoice==="default"&&id==="night"?64:0,nextAt:context.currentTime+.08,timer:null};
 composer=c;
 c.timer=setInterval(()=>composerTick(c),95);
 composerTick(c);
 return true;
}
function composerMix(mode){
 if(!composer||!context)return;
 const target=(musicChoice==="default"||musicChoice===composer.id)?
   (mode==="guide"||mode==="dying"?0:mode==="pause"?.36:mode!=="play"?.12:.82):0;
 composer.bus.gain.setTargetAtTime(target,context.currentTime,.19);
}
function startAtmos(){
 const sr=16000,noise=context.createBuffer(1,sr*2,sr),data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=rand()*2-1;
 for(const [name,kind,hz,pulse,depth] of [
  ["wind","lowpass",510,.13,.38],["leaves","bandpass",2750,.27,.63],
  ["rain","highpass",1350,.41,.12],["water","bandpass",880,.63,.29],
  ["fire","highpass",2400,3.1,.64]
 ]){
  const src=context.createBufferSource(),filter=context.createBiquadFilter();
  const gain=context.createGain(),swirl=context.createGain(),rate=context.createOscillator(),mod=context.createGain();
  src.buffer=noise;src.loop=true;src.playbackRate.value=name==="leaves"?1.21:name==="water"?.84:1;
  filter.type=kind;filter.frequency.value=hz;filter.Q.value=.64;
  rate.frequency.value=pulse;mod.gain.value=depth;swirl.gain.value=1-depth*.45;
  rate.connect(mod);mod.connect(swirl.gain);src.connect(filter);filter.connect(swirl);
  swirl.connect(gain);gain.connect(name==="rain"?routes.weatherBed:routes.ambienceBed);gain.gain.value=0;
  rate.start();src.start(0,rand()*1.9);loopGains[name]=gain;loopSources[name]=src;
 }
 const motor=context.createOscillator(),wobble=context.createOscillator(),depth=context.createGain(),gain=context.createGain();
 motor.type="triangle";motor.frequency.value=102;wobble.frequency.value=3.3;depth.gain.value=5;
 wobble.connect(depth);depth.connect(motor.frequency);motor.connect(gain);gain.connect(routes.ufoBed);
 gain.gain.value=0;motor.start();wobble.start();loopGains.ufo=gain;loopSources.ufo=motor;
}
function sample(name){
 const sr=22050;
 const lengths={taiko:.36,warning:.21,warp:.56,beam:.37,evade:.19,perfect:.40,firePop:.12,quake:1.1,ghost:.8,stepSnow:.18,step:.11,stepHard:.14,stepWater:.19,bite:.27,rake:.18,tapStrike:.13,wing:.33,jump:.27,attack:.24,impact:.38,howl:1.35,thunder:2.6,collect:.18,menu:.13,damage:.38,snarl:.65,rustle:.36,land:.24,death:1.4,level:.70};
 const duration=lengths[name]||.22,len=Math.ceil(sr*duration),buf=context.createBuffer(1,len,sr),a=buf.getChannelData(0);
 let low=0,mid=0;
 for(let i=0;i<len;i++){
  const t=i/sr,u=i/len,n=rand()*2-1;
  low=.968*low+.032*n;mid=.62*mid+.38*n;
  const env=Math.pow(Math.max(0,1-u),name==="thunder"?.9:2.5);
  let v=0;
  switch(name){
   case "taiko":v=.62*Math.sin(6.283*(88*t+.88*(1-Math.exp(-24*t))))*Math.exp(-8*t)+.26*mid*Math.exp(-44*t);break;
   case "warp":v=(Math.sin(6.283*(520-400*u)*t)+.31*Math.sin(6.283*(820-560*u)*t))*.27*Math.sin(Math.PI*u)+mid*.12;break;
   case "beam":v=(Math.sin(6.283*(280+170*u)*t)+.24*Math.sin(6.283*840*t))*(.15+.14*Math.sin(t*39)**2);break;
   case "warning":v=.29*Math.sin(6.283*(232+82*u)*t)+.24*mid*Math.exp(-t*22);break;
   case "evade":v=(n-mid)*.44*Math.sin(Math.PI*u)**2+low*.35;break;
   case "perfect":v=.30*Math.sin(6.283*780*t)+.19*Math.sin(6.283*1170*t)*Math.min(1,t*25)+(n-mid)*.18*Math.exp(-t*45);break;
   case "firePop":v=(n-mid)*.8*Math.exp(-u*28)+mid*.18;break;
   case "ghost":v=.19*(Math.sin(6.283*(241-58*u)*t)+Math.sin(6.283*(252-65*u)*t))*Math.sin(Math.PI*u);break;
   case "quake":v=low*2.7+mid*.15*Math.cos(t*21)**8+Math.sin(6.283*72*t)*.16;break;
   case "stepSnow":v=(mid*.66+(n-mid)*.19)*(.28+.72*Math.sin(15*u)**2);break;
   case "step":v=mid*.36+low*.38+Math.sin(2*Math.PI*(93-40*u)*t)*.13;break;
   case "stepWater":v=(n-mid)*.37*Math.exp(-u*12)+mid*.4+Math.sin(2*Math.PI*(185+220*u)*t)*.12;break;
   case "stepHard":v=mid*.55+low*.16+Math.sin(2*Math.PI*(130-70*u)*t)*.13;break;
   case "bite":v=mid*.57+low*.19+Math.sin(2*Math.PI*(280-180*u)*t)*.18;break;
   case "rake":v=(n-mid)*.35*(.38+.62*Math.cos(u*9)**2)+low*.12;break;
   case "tapStrike":v=mid*.42*Math.exp(-u*8)+Math.sin(2*Math.PI*(650-300*u)*t)*.26;break;
   case "wing":v=mid*.26*Math.sin(u*Math.PI*4)**2+low*.3;break;
   case "jump":v=low*.32+mid*.12+Math.sin(2*Math.PI*(122-64*u)*t)*.055;break;
   case "attack":v=mid*.62+low*.23+Math.sin(2*Math.PI*(170-90*u)*t)*.1;break;
   case "impact":v=low*.62+mid*.23+Math.sin(2*Math.PI*(110-75*u)*t)*.31;break;
   case "howl":v=(Math.sin(2*Math.PI*(165+90*Math.sin(u*Math.PI))*t)+.33*Math.sin(2*Math.PI*(330+180*Math.sin(u*Math.PI))*t)+mid*.07)*Math.sin(u*Math.PI)*.65;break;
   case "snarl":v=mid*.28+low*.30+Math.sin(2*Math.PI*(85+40*Math.sin(t*16))*t)*.3;break;
   case "thunder":{
    const roll=Math.exp(-2.1*Math.abs(t-.43))+.64*Math.exp(-3*Math.abs(t-1.22));
    v=(n-mid)*.83*Math.exp(-t*48)+mid*.38*Math.exp(-t*9)+roll*(low*2.6+.19*Math.sin(6.283*(76-9*t)*t));break;
   }
   case "menu":v=Math.sin(2*Math.PI*480*t)*.17*Math.exp(-t*22)+mid*.09;break;
   case "collect":v=(Math.sin(2*Math.PI*610*t)+.7*Math.sin(2*Math.PI*915*t)*Math.min(1,t*26))*.18;break;
   case "damage":v=low*.47+mid*.33+Math.sin(2*Math.PI*(130-75*u)*t)*.19;break;
   case "land":v=mid*.45+low*.4;break;
   case "rustle":v=mid*.25+low*.40;break;
   case "level":v=Math.sin(2*Math.PI*(220+220*u)*t)*.18+Math.sin(2*Math.PI*(330+110*u)*t)*.09;break;
   case "death":v=low*.28+Math.sin(2*Math.PI*(130-82*u)*t)*.22;break;
   default:v=mid*.30+low*.20;
  }
  a[i]=clamp(v*env*Math.min(1,i/32),-1,1);
 }
 return buf;
}
function unlock(){
 const ac=ensure();if(!ac||!enabled)return false;
 if(ac.state==="suspended")ac.resume().catch(()=>{});
 if(started)return true;
 try{
  startAtmos();started=true;
  // Local recordings are small and need no third-party network access.
  for(const type of ["cat","dog",...Object.keys(LOCAL_RECORDED_VOICES)])preloadAnimal(type);
  update(scene);
  return true;
 }catch(e){console.warn("WILD RECLAIM audio init:",e);return false}
}
function getMusicChoice(){return musicChoice}
function setMusicChoice(id){
 if(!TRACKS.some(track=>track.id===id))return false;
 musicChoice=id;
 try{localStorage.setItem(TRACK_STORAGE_KEY,id)}catch(_){}
 lastThemeChange=-100;
 if(enabled)unlock();
 if(recordingMode==="blocked")recordingMode="";
 if(started&&enabled)update(scene);
 return true;
}
function stopRecording(){
 if(!recordingId)return;
 ++playAttempt;recording.pause();recording.removeAttribute("src");recording.load();
 recordingId="";recordingMode="";
}
function requestPlayback(){
 const attempt=++playAttempt;
 recording.play().catch(err=>{
  if(attempt!==playAttempt||err.name==="AbortError")return;
  recordingMode="blocked";
  const status=document.getElementById("pause-bgm-status");
  if(status)status.textContent="曲を再生できませんでした。曲を選び直して再試聴できます。";
 });
}
function syncRecording(id,mode){
 if(!recording){
  recording=new Audio();recording.loop=true;recording.preload="none";
  recordingGain=context.createGain();recordingGain.gain.value=0;
  context.createMediaElementSource(recording).connect(recordingGain);recordingGain.connect(musicBus);
 }
 const changed=id!==recordingId;
 if(changed){recordingId=id;recording.src="./music/"+id+".mp3";recordingMode="";}
 if(mode===recordingMode||recordingMode==="blocked")return;
 recordingMode=mode;
 const quiet=mode==="guide"||mode==="dying"||mode==="over";
 recordingGain.gain.setTargetAtTime(quiet?0:mode==="play"?.90:mode==="pause"?.78:.38,context.currentTime,.11);
 if(quiet){++playAttempt;recording.pause();}else if(changed||recording.paused)requestPlayback();
}
function update(conditions){
 const previous=scene;scene=conditions||scene;
 if(!started||!context||!enabled)return;
 if(scene.mode!=="play"&&scene.mode!=="dying"&&activeVoice)stopAnimalVoice(context.currentTime);
 const area=Number(scene.area||0),danger=!!scene.danger,storm=scene.weather==="THUNDER",rain=scene.weather==="RAIN"||storm;
 const forest=area===5||area===2||area===4,clock=context.currentTime;
 const paused=scene.mode&&scene.mode!=="play";
 if(!paused&&scene.mode==="play")retryLocalVoices();
 if(!paused){
  if(scene.ufoNear>.05&&scene.ufoStage!==previous.ufoStage&&["warp-in","depart"].includes(scene.ufoStage))play("warp",{volume:.28*scene.ufoNear});
  if(scene.ufoLock&&!previous.ufoLock)play("beam",{volume:.28});
  if(scene.quake&&!previous.quake)play("quake",{volume:.3});
 }
 const outdoors=scene.indoors?.24:1;
 const canopy=scene.trees??(forest?.7:.06);
 const gust=scene.weather==="WIND"||storm;
 const targets={
  wind:(gust?.42:scene.weather==="SNOW"?.22:.095)*outdoors,
  leaves:canopy*(gust?.31:.15)*outdoors,
  rain:(storm?.27:rain?.19:0)*outdoors,
  water:clamp(Number(scene.waterNear)||0,0,1)*.34,
  fire:(scene.fire||0)*.17,ufo:(scene.ufoNear||0)*.14
 };
 const theme=musicChoice!=="default"?musicChoice:danger||scene.ufoLock?"night":forest||canopy>.6?"wild":rain?"rush":"dawn";
 if(RECORDINGS[theme]){
  stopComposer();syncRecording(theme,scene.mode||"play");
 }else{
  stopRecording();
  if(!composer||theme!==composer.id&&(musicChoice!=="default"||clock-lastThemeChange>5||theme==="night")){
   ensureExtraTrack(theme);lastThemeChange=clock;
  }
  composerMix(scene.mode||"play");
 }
 loopSources.ufo.frequency.setTargetAtTime(scene.ufoLock?169:94,clock,.18);
 for(const [name,value] of Object.entries(targets))loopGains[name].gain.setTargetAtTime(paused?0:value,clock,name==="ufo"?.17:.6);
 if(!paused&&clock-lastAmbient>6){
  lastAmbient=clock+rand()*4;
  if(scene.fire>.15)play("firePop",{volume:.14*scene.fire});
 }
 if(!paused&&!danger&&!storm&&!scene.indoors&&scene.wildlife&&clock>=nextWildlifeAt){
  nextWildlifeAt=clock+24+rand()*20;
  playAnimal(scene.wildlife.type,{kind:"ambient",level:scene.wildlife.level});
 }
}
const activeEffects=new Set(),effectTime=Object.create(null);
const important=new Set(["thunder","beam","warp","perfect","warning","damage","death","quake"]);
function play(name,options={}){
 if(!enabled||!unlock())return;
 try{
  const now=context.currentTime,priority=important.has(name);
  if((name==="howl"||name==="snarl")&&activeVoice&&activeVoice.until>now)return;
  if(now-(effectTime[name]??-100)<(priority?.09:.055)||activeEffects.size>=(priority?12:8))return;
  effectTime[name]=now;
  const buf=effectBuffers[name]||(effectBuffers[name]=sample(name));
  const source=context.createBufferSource(),gain=context.createGain();
  source.buffer=buf;source.playbackRate.value=options.rate||(.95+rand()*.10);
  // Preserve music and weather beds. Foreground effects are subdued; jump in
  // particular is a quiet low thump. Never let call-site volume override caps.
  const step=name==="step"||name==="stepHard"||name==="stepWater"||name==="stepSnow";
  const quietCap={
   jump:.07,land:.08,attack:.13,bite:.12,rake:.12,tapStrike:.12,impact:.12,
   howl:.18,snarl:.16,damage:.24,thunder:.62,death:.24,perfect:.34,beam:.32,warp:.30,quake:.32
  }[name]??.17;
  const asked=options.volume===undefined?.14:options.volume;
  gain.gain.value=step?Math.min(asked,.055):Math.min(asked,quietCap);
  const channel=step?"steps":name==="menu"?"ui":name==="thunder"||name==="quake"?"weather":
   name==="warp"||name==="beam"?"ufo":name==="firePop"||name==="rustle"?"ambience":
   name==="howl"||name==="snarl"?"voice":"sfx";
  if(priority&&!deathFade&&levels[channel]>0){
   musicFocus.gain.cancelScheduledValues(now);
   musicFocus.gain.setTargetAtTime(.55,now,.025);
   musicFocus.gain.setTargetAtTime(1,now+.20,.22);
  }
  const pan=Number.isFinite(options.pan)&&typeof context.createStereoPanner==="function"?context.createStereoPanner():null;
  source.connect(gain);
  if(pan){pan.pan.value=Math.max(-1,Math.min(1,options.pan));gain.connect(pan);pan.connect(routes[channel]);}else gain.connect(routes[channel]);
  source.start();activeEffects.add(source);
  source.onended=()=>{activeEffects.delete(source);try{source.disconnect();gain.disconnect();pan?.disconnect()}catch(_){}};

 }catch(_){}
}
function fadeForDeath(){
 if(deathFade)return;
 deathFade=true;
 if(!context||!started)return;
 const t=context.currentTime;
 // Leave the final breath audible, then let the city and wildlife fall silent.
 musicBus?.gain.cancelScheduledValues(t);
 atmosBus?.gain.cancelScheduledValues(t);
 sfxBus?.gain.cancelScheduledValues(t);
 musicBus?.gain.setTargetAtTime(0,t+.48,.28);
 atmosBus?.gain.setTargetAtTime(.012,t+.58,.34);
 sfxBus?.gain.setTargetAtTime(.09,t+.82,.24);
 // After the fall, silence even residual effects before the result.
 // resetDeathFade cancels both ramps when the player retries.
 sfxBus?.gain.setTargetAtTime(.015,t+1.65,.18);
}
function resetDeathFade(){
 if(context)stopAnimalVoice(context.currentTime);
 for(const key of Object.keys(voicePlayedAt))delete voicePlayedAt[key];
 lastNPCVoice=-100;lastAmbientVoice=-100;
 if(!deathFade)return;
 deathFade=false;
 if(!context||!started)return;
 const t=context.currentTime;
 // Cancel future death ramps as well: an immediate retry must not become mute.
 musicBus?.gain.cancelScheduledValues(t);
 atmosBus?.gain.cancelScheduledValues(t);
 sfxBus?.gain.cancelScheduledValues(t);
 musicBus?.gain.setTargetAtTime(.73,t,.14);
 atmosBus?.gain.setTargetAtTime(.23,t,.14);
 sfxBus?.gain.setTargetAtTime(.48,t,.14);
}
function setEnabled(on){
 enabled=!!on;
 if(!enabled&&recordingId){++playAttempt;recording.pause();recordingMode="";}
 if(!enabled&&context)stopAnimalVoice(context.currentTime);
 if(!enabled&&context&&master)master.gain.setTargetAtTime(0,context.currentTime,.1);
 if(enabled){unlock();if(context&&master)master.gain.setTargetAtTime(.82,context.currentTime,.18);update(scene)}
 return enabled;
}
window.WildAudio={unlock,update,play,playAnimal,preloadAnimal,setEnabled,setMusicChoice,getMusicChoice,setMusicVolume,getMusicVolume,setVolume,getVolume,
 tracks:TRACKS.map(t=>({...t})),fadeForDeath,resetDeathFade,get active(){return started},get enabled(){return enabled},
 get soundtrack(){return TRACKS.find(t=>t.id===musicChoice)?.name||TRACKS[0].name}};
})();