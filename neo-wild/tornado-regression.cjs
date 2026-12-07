"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const read=n=>fs.readFileSync(__dirname+"/"+n,"utf8");
const src=read("tornado.js"),game=read("game.js"),web=read("webgl3d.js"),html=read("index.html");new Function(src);new Function(game);new Function(web);
const w={};new Function("window",src)(w);const t=w.WildTornado;
const P={x:900,y:900,r:12,hp:100,type:"cat"},m={x:900,y:940,r:12,hp:100,type:"fox"},boss={x:900,y:900,r:100,hp:100,type:"worldEnd"},shelter={x:900,y:900,r:12,hp:100};
const api={P,mobs:[m,boss,shelter],elapsed:0,weather:"WIND",WORLD:{w:4000,h:4000},windDirection:0,move:(o,dx,dy)=>{o.x+=dx;o.y+=dy},insideShelter:o=>o===shelter,cover:()=>false,onCapture:o=>captures.push(o),onLand:(o,damage)=>{lands.push({o,damage});o.hp-=damage}};
const captures=[],lands=[];let max=0,firstDamageAt=-1;
assert(t.force(api));assert(!t.force(api));for(let i=0;i<600;i++){api.elapsed+=.03;t.tick(.03,api);max=Math.max(max,t.lift(P));if(lands.length&&firstDamageAt<0)firstDamageAt=api.elapsed;if(i<80)assert.equal(captures.length,0);}
assert(max>100);assert.equal(captures.filter(o=>o===P).length,1);assert.equal(lands.filter(l=>l.o===P).length,1);assert(firstDamageAt>5);
assert(lands.every(l=>l.damage>=10&&l.damage<=40));assert.equal(t.lift(P),0);assert.equal(boss.hp,100);assert.equal(shelter.hp,100);
t.reset();api.elapsed=20;assert(!t.state());t.tick(.03,api);assert(!t.state());
api.elapsed=5*120+21;t.tick(.03,api);assert(t.state());
let depth=0,draws=0;const c={save(){depth++},restore(){depth--},beginPath(){},closePath(){},moveTo(){},lineTo(){},fill(){draws++},stroke(){draws++},fillRect(){draws++}};
t.draw(c,{project:(x,y,z)=>({x,y:y-z}),vw:4000,vh:4000,elapsed:api.elapsed});assert(draws>0&&draws<=80);assert.equal(depth,0);
t.clear();assert(!t.state());assert(!t.captured(P));assert(game.includes("WildTornado?.tick(")&&game.includes("WildTornado?.captured(m)")&&game.includes("lift2D(tornadoLift)")&&web.includes("WildTornado?.lift(m)"));assert(html.indexOf("tornado.js")<html.indexOf('src="./game.js?'));
console.log("PASS tornado warning, timed attraction/lift/release/one-shot fall, shelter/boss safety, bounded visual, debug, rendering integration");
