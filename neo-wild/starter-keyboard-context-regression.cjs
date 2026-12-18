const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=fs.readFileSync(__dirname+'/game.js','utf8');
const take=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)+1));
const src=take('function starterKeyboardReady(','function starterFoodFirst(')+'\n'+take('function keyDown(', 'document.addEventListener("keydown",keyDown);');
function press(o={}){
 const a={ground:true,water:false,deposit:false,kit:{x:45,y:0},block:false,bone:false,cache:false,...o},actions=[];
 vm.runInNewContext(src+';keyDown({key:"e",preventDefault(){}});',{
   mode:"play",P:{x:0,y:0},keys:new Set(),isControlBlocked:()=>false,starterGrounded:()=>a.ground,
   starterDepositReady:()=>a.deposit,waterBlocksLand:()=>a.water,
   firstGearDrop:()=>a.kit,dist:(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),lineBlocked:()=>a.block,
   nearestGrowthBone:()=>a.bone,nearestWeaponScrap:()=>a.cache,
   contextAction:(long)=>actions.push(long?"long":"context"),act:k=>actions.push(k)
 });return actions;
}
assert.deepEqual(press(),["context"]);
assert.deepEqual(press({kit:null,deposit:true}),["context"]);
assert.deepEqual(press({kit:{x:62,y:0}}),["context"]);
for(const o of [{kit:null},{kit:{x:63,y:0}},{kit:{x:45,y:0,closedCrate:true}},{block:true},{ground:false},{water:true},{kit:null,deposit:true,water:true}])
 assert.deepEqual(press(o),["eat"]);
assert.deepEqual(press({kit:null,bone:true}),["context"]);
assert.deepEqual(press({kit:null,cache:true}),["context"]);
console.log("PASS E: ready first kit and deposit use short Action; distant, blocked, closed/absent, airborne and water preserve food; older bone/east bindings unchanged.");
