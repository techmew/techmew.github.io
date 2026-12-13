/* Inland routes from two exposed beaches. No new collision or AI rules. */
(function(root){"use strict";
const ROUTES=[
 {x:1480,side:1,ja:"西浜の防風柵",en:"West beach windbreak"},
 {x:12640,side:-1,ja:"東浜の防風柵",en:"East beach windbreak"}
];
const wet=(c,p)=>c.depth(p.x,p.y)>0;
let found=0,owner=null,active=null;
const storm=w=>w==="WIND"||w==="THUNDER";
const eligible=p=>p?.hp>0&&!p.flying&&p.type!=="carp"&&(p.groundZ||0)<13&&(p.jumpHeight||0)<16&&!p._ufoAbducting&&!p._ufoAbducted&&!root.WildTornado?.captured(p);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const points=(c,s)=>[{x:s.x,y:c.shore(s.x)-35},{x:s.x+126*s.side,y:c.shore(s.x+126*s.side)-127},{x:s.x+198*s.side,y:c.shore(s.x+198*s.side)-217}];
const restore=state=>{found=Number.isInteger(state?.found)&&state.found>=0&&state.found<=3?state.found:0;owner=null;active=null;};
const snapshot=()=>({found});
function screenRoute(p,weather){
 const c=root.WildCoast;if(!c||!p||!storm(weather)||!eligible(p)||p.y<c.START-130)return null;
 const i=active?.owner===p?active.i:ROUTES.findIndex(s=>Math.abs(s.x-p.x)<570);
 if(i<0)return null;
 return {i,p:points(c,ROUTES[i]),progress:active?.owner===p?active.step:0};
}
function tick(p,elapsed,weather,api={}){
 if(p!==owner){owner=p;active=null;}
 const c=root.WildCoast;
 if(!c||!eligible(p)||!storm(weather)||api.disabled||!Number.isFinite(elapsed)){active=null;return;}
 if(active&&(elapsed-active.since>60||Math.abs(ROUTES[active.i].x-p.x)>720)){active=null;}
 if(!active){
  const i=ROUTES.findIndex(s=>Math.abs(s.x-p.x)<110&&dist(p,points(c,s)[0])<88&&!wet(c,p));
  if(i>=0){
   active={owner:p,i,step:1,since:elapsed};
   api.notice?.(api.en?"Follow the amber posts inland":"琥珀色の杭をたどって内陸へ","start");
  }
  return;
 }
 const route=ROUTES[active.i],path=points(c,route),q=path[active.step];
 if(wet(c,p)||dist(p,q)>(active.step===1?65:76)||api.lineBlocked?.(p,q))return;
 if(active.step===1){
  active.step=2;
  api.notice?.(api.en?"Windbreak ahead":"この先に防風柵","next");return;
 }
 const i=active.i,first=(found&(1<<i))===0;found|=1<<i;active=null;
 api.notice?.(api.en?route.en+" reached":route.ja+"に到達","finish");
 if(first)api.reward?.();
}
function cover(p,g){
 const c=root.WildCoast;if(!c||!g||!eligible(p)||p.y<c.START-160||wet(c,p))return false;
 for(const route of ROUTES){
  const x=route.x+198*route.side;if(Math.abs(p.x-x)>122)continue;
  const a=points(c,route)[2],dx=p.x-a.x,dy=p.y-a.y;
  // Sheltered on the lee side of a finite east/west wall, not an immunity circle.
  if(Math.abs(g.y)<.38||Math.abs(dy)>84||Math.abs(dx)>108||g.y*dy<0)continue;
  if(Math.abs(dx-dy*g.x/g.y)<=86)return true;
 }
 return false;
}
function draw(ctx,p,{project,width,height,elapsed,weather,en=false}){
 const c=root.WildCoast;if(!c||!p||p.y<c.START-180||width<170||height<120)return;
 const route=screenRoute(p,weather),i=route?.i??ROUTES.findIndex(s=>Math.abs(s.x-p.x)<640);if(i<0)return;
 const name=ROUTES[i],finish=points(c,name)[2],color="#ffce83";
 const onScreen=a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>-60&&a.x<width+60&&a.y>-45&&a.y<height+55;
 const post=(x,y,z)=>project(x,y,z);
 if(dist(p,finish)<530){
  const a=post(finish.x-85,finish.y,0),b=post(finish.x+85,finish.y,0),u=post(finish.x-85,finish.y,33),v=post(finish.x+85,finish.y,33);
  if([a,b,u,v].every(Boolean)&&(onScreen(a)||onScreen(b))){
   ctx.save();ctx.fillStyle="#484b4a";ctx.strokeStyle="#cbaa80";ctx.lineWidth=1.3;
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(v.x,v.y);ctx.lineTo(u.x,u.y);ctx.closePath();ctx.fill();ctx.stroke();
   for(const f of [.2,.4,.6,.8]){ctx.beginPath();ctx.moveTo(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f);ctx.lineTo(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f);ctx.stroke();}
   ctx.restore();
  }
 }
 if(!route)return;
 const q=route.p[route.progress],a=post(q.x,q.y,7);
 if(!onScreen(a)||dist(p,q)>650)return;
 ctx.save();ctx.fillStyle=color;ctx.strokeStyle="#231e23";ctx.lineWidth=3;ctx.font="700 12px sans-serif";ctx.textAlign="center";
 const caption=route.progress===2?(en?name.en:name.ja):(en?"Storm route · inland":"暴風時の避難路");
 const bob=2*Math.sin(elapsed*3);ctx.beginPath();ctx.moveTo(a.x,a.y+bob);ctx.lineTo(a.x-7,a.y-10+bob);ctx.lineTo(a.x+7,a.y-10+bob);ctx.closePath();ctx.stroke();ctx.fill();
 ctx.strokeText(caption,a.x,a.y-16+bob,157);ctx.fillText(caption,a.x,a.y-16+bob,157);ctx.restore();
}
function map(ctx,X,Y,p,weather,span=2100){
 const r=screenRoute(p,weather);if(!r)return;
 const q=r.p[r.progress];if(Math.abs(q.x-p.x)>span||Math.abs(q.y-p.y)>span)return;
 ctx.save();ctx.strokeStyle="#ffc878";ctx.lineWidth=1.7;ctx.setLineDash([4,3]);ctx.beginPath();
 r.p.forEach((z,i)=>i?ctx.lineTo(X(z.x),Y(z.y)):ctx.moveTo(X(z.x),Y(z.y)));ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.arc(X(q.x),Y(q.y),span<1300?4:6,0,Math.PI*2);ctx.stroke();ctx.restore();
}
root.WildShoreWindbreak=Object.freeze({ROUTES,points,restore,snapshot,tick,cover,draw,map});
})(typeof window!=="undefined"?window:globalThis);
