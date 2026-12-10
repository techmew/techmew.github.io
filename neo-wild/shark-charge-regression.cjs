"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync(__dirname+"/marine.js","utf8");
function test(playerMode){
 let obstruct=false;
 const w={WildCoast:{START:6000,END:8100,WIDTH:14000,WADE_LIMIT:.35,
  shore:()=>6750,stage:()=>0,piers:[],depth:(_,y)=>y>6750?1:0,
  area:(_,y)=>y>6750?"ocean":"beach",
  blocked:(x,y)=>obstruct&&x>=859&&x<=902&&y>7129&&y<7134}};
 new Function("window",source)(w);
 const M=w.WildMarine,P={x:916,y:7100,hp:100,r:16};
 let bites=0,warnings=0;
 const a={P,elapsed:121,onWarn:x=>{if(x.id===0)warnings++;},
  onHit:(x,d,kind)=>{if(x.id===0){assert.equal(kind,"shark");assert.equal(d,22);bites++;}}};
 const step=()=>{a.elapsed+=.03;M.tick(.03,a);};
 M.reset(P);step();
 assert.equal(warnings,1);assert(M.state().find(x=>x.id===0).tell>0);
 const shapes=[];let active=[];
 const ctx=new Proxy({beginPath(){active=[];},moveTo(x,y){active.push([x,y]);},lineTo(x,y){active.push([x,y]);},
  closePath(){},fill(){if(ctx.fillStyle==="rgba(254,121,69,.23)")shapes.push(active.slice());}},{
  get:(obj,key)=>obj[key]??(()=>{})});
 M.effects(ctx,{project:(x,y)=>({x,y}),vw:15000,vh:8500});
 const box=shapes.find(points=>points[0]?.[0]===850&&points[0]?.[1]===7071);
 assert.equal(box.length,4);
 assert(box[1][0]>985&&box[1][0]<995);
 if(playerMode==="dodge")P.y=7200;
 if(playerMode==="obstruction")obstruct=true;
 let stoppedX;
 for(let i=0;i<38;i++){
  const prev=M.state().find(x=>x.id===0);
  step();
  const now=M.state().find(x=>x.id===0);
  if(prev.charge>0&&now.charge===0)stoppedX=now.x;
 }
 assert.equal(bites,playerMode==="stationary"?1:0,playerMode);
 const shark=M.state().find(x=>x.id===0);
 assert(shark.cool>0&&shark.tell===0&&shark.charge===0);
 if(playerMode==="obstruction")assert(stoppedX>=850&&stoppedX<859);
}
for(const mode of ["stationary","dodge","obstruction"])test(mode);
console.log("Shark warning footprint, one-hit rule, sidestep and obstacle cancellation passed.");
