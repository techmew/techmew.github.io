"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const source=fs.readFileSync(path.join(__dirname,"ufo-events.js"),"utf8");
function load(){
 const window={};new Function("window","localStorage",source)(window,storage);return window.WildUFO;
}
let ufo=load();
const p={x:320,y:300,hp:100,maxHp:100,r:15,dir:0,hidden:true};
const world={P:p,mobs:[],elapsed:7200,mode:"play",WORLD:{w:15000,h:8000},lineBlocked:()=>false};
function setup(formation){
 const e=ufo.summon(320,350,formation,100);e.stage="scan";e.localArrival=true;return e;
}
function aim(e){
 e.x=320;e.y=350;
 for(const [i,w] of (e.wingmen||[]).entries()){w.x=360+i*30;w.y=310;w.trackingPlayer=false;w.playerBeam=0;}
}
function throwAt(e,lock=null,blocked=false){
 aim(e);if(lock){lock.trackingPlayer=true;lock.playerBeam=.6;}
 assert(ufo.throwBone(p,()=>blocked));ufo.tick(.55,world);
}
let e=setup(false);throwAt(e,null,true);assert.equal(e.hull,undefined);
throwAt(e);assert.equal(e.hull,3);assert.equal(e.beam,0);
ufo=load();e=ufo.active;assert.equal(e.hull,3);
for(let i=0;i<3;i++)throwAt(e);
assert.equal(ufo.active,null);assert.equal(ufo.history().at(-1).kind,"単独UFO撃墜");
e=setup(true);const escort=e.wingmen[1];
for(let i=0;i<3;i++)throwAt(e,escort);
assert(!e.wingmen.includes(escort));assert.equal(e.hull,undefined);assert.equal(ufo.history().at(-1).kind,"子機撃墜");
for(let i=0;i<6;i++){aim(e);e.beam=.5;assert(ufo.throwBone(p,()=>false));ufo.tick(.55,world);}
assert.equal(ufo.active,null);assert.equal(ufo.history().at(-1).kind,"母船撃墜");
const ally={x:321,y:300,hp:100,companion:true},near={x:350,y:300,hp:100},far={x:410,y:300,hp:100};
world.mobs=[ally,far,near];world.elapsed=0;
let groundHits=0,feedback=0;
world.onBoneEnemyHit=(m,shot)=>{assert.equal(shot.owner,p);m.hp-=15;groundHits++;return 15;};
world.onBoneImpact=()=>feedback++;
assert(ufo.throwBone(p,()=>false,world.mobs));ufo.tick(.55,world);
assert.equal(near.hp,85);assert.equal(far.hp,100);assert.equal(ally.hp,100);
ufo.tick(.55,world);assert.equal(groundHits,1);assert.equal(feedback,1);
assert(ufo.throwBone(p,()=>false,world.mobs));near.hp=0;ufo.tick(.55,world);
assert.equal(groundHits,2);assert.equal(far.hp,85);
near.hp=100;far.hp=100;near.x=280;p.dir=0;
assert(ufo.throwBone(p,()=>true,world.mobs));world.lineBlocked=()=>true;
ufo.tick(.04,world);assert.equal(near.hp,100);
near.x=240;near.y=355; // Enemy flees behind the player and changes direction mid-flight.
for(let i=0;i<15;i++)ufo.tick(.04,world);
assert.equal(near.hp,85);assert.equal(groundHits,3);assert.equal(far.hp,100);
world.lineBlocked=()=>false;near.hp=100;near.x=350;near.y=300;
world.elapsed=7200;e=setup(false);aim(e);
assert(ufo.throwBone(p,()=>false,world.mobs));ufo.tick(.55,world);
assert.equal(e.hull,3);assert.equal(near.hp,100);assert.equal(groundHits,3);
console.log("PASS clear sight, beam priority, saved hull, 3/4/6-hit UFO destruction, nearest ground target, single hit, retarget on death, moving rear target, ground arc over blocked LOS, UFO priority");
