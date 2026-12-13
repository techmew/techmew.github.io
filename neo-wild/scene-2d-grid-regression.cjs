"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/game.js","utf8");
const impl=source.slice(source.indexOf("const SCENE_2D_CELL="),source.indexOf("/* Explicit dawn"));
function build(optimized){
 const code=optimized?impl:impl.replace('scene2DNear(WATER_RIBBONS,270,"cx","cy")','WATER_RIBBONS')
  .replace('scene2DNear(scenicProps,145,"x","y")','scenicProps');
 return new Function("scenicProps","WATER_RIBBONS","cityBridges",`
  let VIEW={a:0,b:0,c:0,d:0},VIEW_DET=0,vw=0,vh=0,cam={x:0,y:0},renderedSceneCamera=null,ops,checks;
  const TWO=2*Math.PI, ctx=new Proxy({},{
    get:(_,p)=> (...args)=>ops.push([p,...args]),
    set:(_,p,v)=> (ops.push([p,v]),true)
  });
  function visible(x,y,r){
   checks++;
   const c=renderedSceneCamera||cam,dx=x-c.x-vw/2,dy=y-c.y-vh/2;
   const px=vw/2+VIEW.a*dx+VIEW.c*dy, py=vh/2+VIEW.b*dx+VIEW.d*dy,m=Math.max(100,r*1.9);
   return px>-m&&px<vw+m&&py>-m&&py<vh+m;
  }
  ${code}
  return function(params){
    ({vw,vh,VIEW,VIEW_DET,cam,renderedSceneCamera}=params);ops=[];checks=0;
    drawWater2D();drawScenery2D();return {ops,checks};
  }
 `)(props,water,bridges);
}
const shapes=["barrier","rail","ivy","cage","reeds","forest","factory","dock","wildGrowth","sapling","collapsed"];
const props=[],water=[],bridges=[];
let n=0;
for(let y=-480;y<=7550;y+=130)for(let x=-640;x<=14100;x+=125){
 if((n++*17)%13>1)continue;
 props.push({x:(Math.sin(n)*52)+x,y:(Math.cos(n)*37)+y,kind:shapes[n%shapes.length]});
}
for(let i=0;i<145;i++){
 const x=(i*277)%13500,y=(i*307)%7500;
 water.push({cx:x,cy:y,kind:i%2?"canal":"river",pts:[[x-35,y-25],[x+35,y-25],[x+35,y+25],[x-35,y+25]]});
}
for(let i=0;i<5;i++)bridges.push({x:850+i*1400,y:955+i*425,kind:i%2?"canal":"river",half:72});
function config(vw,vh,centerX,centerY,yaw,zoom,useShake){
 const cs=Math.cos(yaw),sn=Math.sin(yaw),z=zoom/.8;
 const VIEW={a:(.94*cs-.28*sn)*z,c:(-.94*sn-.28*cs)*z,b:(.20*cs+.68*sn)*z,d:(-.20*sn+.68*cs)*z};
 const cam={x:centerX-vw/2,y:centerY-vh/2};
 return {vw,vh,VIEW,VIEW_DET:VIEW.a*VIEW.d-VIEW.b*VIEW.c,cam,renderedSceneCamera:useShake?{x:cam.x-27,y:cam.y+23}:null};
}
const oldRender=build(false),newRender=build(true);let checked=0,after=0,before=0;
for(const [w,h] of [[360,780],[820,400],[1450,840]])for(const Z of [.20,.48,.8,1.6])
 for(const A of [0,.28,1.3,2.37])for(const [x,y] of [[-640,0],[640,639.99],[2670,5300],[7590,3820],[12790,6550],[15000,7600]]){
 const input=config(w,h,x,y,A,Z,(checked%2)===0),old=oldRender(input),now=newRender(input);
 assert.deepEqual(now.ops,old.ops,"draw commands and overdraw differ at "+JSON.stringify(input));
 before+=old.checks;after+=now.checks;checked++;
}
// A newly appended prop refreshes the static index; a degenerate camera uses the exact previous path.
props.push({x:2690,y:5300,kind:"ivy"});
const probe=config(420,740,2670,5300,.2,1.2,true);
assert.deepEqual(newRender(probe).ops,oldRender(probe).ops);
const degenerate={...probe,VIEW_DET:0};
assert.deepEqual(newRender(degenerate),oldRender(degenerate));
assert(after<before*.5,JSON.stringify({before,after}),"should avoid most projections");
console.log(JSON.stringify({cameraFrames:checked,exhaustiveProjectionChecks:before,gridProjectionChecks:after}));
