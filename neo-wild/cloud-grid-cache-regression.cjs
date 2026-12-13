"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync(__dirname+"/season-clouds.js","utf8");
let sinCount=0,frame,gradients=0;
const math=Object.create(Math);math.sin=(x)=>{sinCount++;return Math.sin(x);};
const context=new Proxy({createRadialGradient(){gradients++;return {addColorStop(){}};}},{get:(o,k)=>o[k]??(()=>{})});
const main={after(){},style:{},width:800,height:650,clientWidth:800,clientHeight:650};
const window={};
const env={window,Math:math,innerWidth:800,innerHeight:650,requestAnimationFrame:f=>{frame=f;},
 document:{getElementById(id){return id==="app"?{}:id==="scene"?main:id==="day-label"?{textContent:"DAY 100 · 14:00",after(){}}:null;},
 createElement:()=>({style:{},setAttribute(){},getContext:()=>context})}};
vm.runInNewContext(src,env);
let oldCalls=0,newCalls=0,patches=0;
function baseline(elapsed,weather,o){
 const overcast=weather==="THUNDER"?.98:weather==="RAIN"?.96:
  weather==="CLOUDY"?.87:weather==="FOG"?.72:weather==="WIND"?.55:.36;
 const hash=(x,y)=>{oldCalls++;const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
 const cx=o.cam.x+o.vw*.5,cy=o.cam.y+o.vh*.5;
 const driftX=elapsed*7.8,driftY=elapsed*2.5,step=390;
 const gx=Math.floor((cx+driftX)/step),gy=Math.floor((cy+driftY)/step),out=[];
 for(let row=gy-3;row<=gy+3;row++)for(let col=gx-3;col<=gx+3;col++){
  const n=hash(col*1.32+8,row*2.71+4);
  if(n>overcast)continue;
  const x=col*step+hash(col*2.3,row)*140-driftX,y=row*step+hash(col,row*1.83)*130-driftY;
  if(Math.abs(x-cx)>o.vw*1.2+310||Math.abs(y-cy)>o.vh*1.25+310)continue;
  out.push({x,y,r:92+hash(col*1.7,row*1.9)*78});
  if(out.length>=14)return out;
 }
 return out;
}
const kinds=["CLEAR","RAIN","FOG","WIND","THUNDER","CLOUDY","SNOW"];
for(let i=0;i<252;i++){
 const group=Math.floor(i/28),f=i%28,elapsed=group*17.8+f/30;
 const scene={vw:group%2?390:1366,vh:group%2?780:768,cam:{x:(group%3-1)*680+f*3,y:group*260+f*.7}};
 const w=kinds[(group+Math.floor(f/4))%kinds.length];
 const expected=baseline(elapsed,w,scene);sinCount=0;
 const current=window.WildSeasonClouds.cloudPatches(elapsed,w,scene);
 assert.equal(JSON.stringify(current),JSON.stringify(expected),"same positions/radii/order at "+i);
 newCalls+=sinCount;patches+=current.length;
}
assert.ok(patches>500&&newCalls<oldCalls*.20,JSON.stringify({oldCalls,newCalls,patches}));
const measured=[oldCalls,newCalls];
const view={vw:800,vh:650,cam:{x:117,y:311},VIEW:{a:1,b:0,c:0,d:1},elapsed:0,weather:"CLEAR"};
while(view.elapsed<150&&!baseline(view.elapsed,view.weather,view).some(p=>{
 const x=p.x-68-view.cam.x,y=p.y+56-view.cam.y;
 return x>-170&&x<970&&y>-160&&y<810;
}))view.elapsed++;
assert.ok(view.elapsed<150);
window.WildSeasonClouds.capture2D({...view,lightProfile:{brightness:.15,hour:3}});
sinCount=0;frame(40);assert.equal(gradients,0);assert.equal(sinCount,0);
window.WildSeasonClouds.capture2D({...view,lightProfile:{brightness:1.16,hour:14}});
frame(80);assert.ok(gradients>0&&sinCount>0);
sinCount=0;frame(120);assert.equal(sinCount,0,"same grid does not resample");
console.log("252 poses, exact cloud patch lists; sine calls",measured[0],"→",measured[1]);
