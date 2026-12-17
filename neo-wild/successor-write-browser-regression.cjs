const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),{spawn}=require("node:child_process"),assert=require("node:assert/strict");
const chrome=process.env.WILD_CHROME||"chromium";
const root=path.resolve(process.env.WILD_ROOT||__dirname);
const wait=n=>new Promise(r=>setTimeout(r,n));
const hook=`
 window.WildLineageFixture={
  setup(){
   if(!P?.squadIndividualId||mode!=="play")throw Error("not playing an owned animal");
   const q=denSites.find(d=>d.z===0);
   P.x=q.x;P.y=q.y;P.groundZ=q.z;
   elapsed=364;day=1+Math.floor(elapsed/85);denLevel=2;denStores={meat:40,berries:25,legacy:5};syncDenStash();
   denMeatLots=normalizeMeatLots([],denStores.meat);
   window.WildTrophies.record("species-lead",{type:"fox"},()=>{});
   const a=window.WildArsenal,items=[];
   for(let i=1;i<500&&items.length<2;i++){const item=a.derive({id:"test-gear-"+i,seed:i});if(item.owner===P.type)items.push(item);}
   if(items.length!==2||!a.write({version:1,items,equipped:{}})||!a.equip(P,items[0].id).ok||!saveSharedDen()||!saveAuto())throw Error("fixture seed save");
   return {parent:P.squadIndividualId,carried:items[0].id,stored:items[1].id,year:Math.floor(elapsed/120),den:denLevel,stores:JSON.stringify(denStores)};
  },
  kill(){P.hp=0;if(!beginDeath())throw Error("beginDeath declined");advanceDeath(3);return mode;},
  mode:()=>mode,
  state:()=>({id:P?.squadIndividualId,hp:P?.hp,den:denLevel,stores:JSON.stringify(denStores),year:Math.floor(elapsed/120),clock:elapsed}),
  snapshot:()=>getAutoSnapshot()
 };
 `;
const server=http.createServer((req,res)=>{
 let file=path.join(root,decodeURIComponent(new URL(req.url,"http://local").pathname));
 if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(404).end();return;}
 if(file===root||file.endsWith("/"))file=path.join(file,"index.html");
 try{const ext=path.extname(file),type={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"}[ext]||"application/octet-stream";let content=fs.readFileSync(path.basename(file)==="game.js"&&process.env.WILD_GAME?process.env.WILD_GAME:file);if(path.basename(file)==="game.js"){const j=content.toString("utf8"),i=j.lastIndexOf("})();");content=j.slice(0,i)+hook+j.slice(i);}res.writeHead(200,{"Content-Type":type,"Cache-Control":"no-store"});res.end(content)}catch{res.writeHead(404).end()}
});
async function run(){
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const port=server.address().port;
 const chromeProfile=fs.mkdtempSync("/tmp/wild-lineage-cdp-");
 const child=spawn(chrome,["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1","--autoplay-policy=no-user-gesture-required","--remote-debugging-port=0","--user-data-dir="+chromeProfile,`http://127.0.0.1:${port}/`],{stdio:"ignore"});
 try{
  let debugPort;
  for(let i=0;i<120;i++){try{debugPort=+fs.readFileSync(path.join(chromeProfile,"DevToolsActivePort"),"utf8").split("\n")[0];break;}catch{}await wait(60);}
  assert.ok(debugPort,"Chromium DevToolsActivePort");
  let tab;
  for(let i=0;i<120;i++){try{tab=(await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).find(q=>q.type==="page");if(tab)break}catch{}await wait(60);}
  assert.ok(tab,"loaded page");
  const ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res,rej)=>{ws.addEventListener("open",res,{once:true});ws.addEventListener("error",rej,{once:true});});
  let id=0;const commands=new Map(),errors=[];
  ws.addEventListener("message", e=>{const m=JSON.parse(e.data);if(m.id&&commands.has(m.id)){const [res,rej]=commands.get(m.id);commands.delete(m.id);m.error?rej(Error(JSON.stringify(m.error))):res(m.result);}
    if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const send=(method,params={})=>new Promise((res,rej)=>{const n=++id;commands.set(n,[res,rej]);ws.send(JSON.stringify({id:n,method,params}));});
  async function runjs(expression){
   const r=await send("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true,userGesture:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
   return r.result.value;
  }
  await send("Runtime.enable");
  const query=`()=>[...document.querySelectorAll("button")].filter(el=>el.offsetParent&&!el.disabled).map(el=>[el.id,el.textContent.trim().slice(0,45),el.getAttribute("data-species")]).slice(0,45)`;
  for(let i=0;i<240;i++){if(await runjs("!!window.WildLineageFixture&&!!document.querySelector('#den-lineage-btn')"))break;await wait(50);}
  if(process.argv.includes("--inspect")){console.log(await runjs("({mode:WildGamepadBridge.getMode(), launch:typeof WildLineageFixture, sq:!!window.WildSquad, url:location.href, rs:document.readyState})"));await runjs("document.querySelector('#squad-open').click()");console.log(await runjs(`(${query})()`),errors.slice(0,8));ws.close();return;}
  // Verifies actual page, then seeds time/den/gear and damage for the succession fixture.
  const result=await runjs(`(async()=>{
   const check=(z,label)=>{if(!z)throw Error(label)};
   const sleep=ms=>new Promise(r=>setTimeout(r,ms));
   check(document.title.includes("WILD"),"title");
   const click=sel=>{const b=document.querySelector(sel);check(b,"button "+sel);b.click()};
   const cat=()=>{const b=[...document.querySelectorAll("button")].find(x=>x.offsetParent&&!x.disabled&&x.textContent.trim().startsWith("猫身軽"));check(b,"Cat picker");b.click()};
   click("#squad-open");cat();await sleep(700);
   if(!document.querySelector("#opening-slides").hidden)click("#opening-skip");
   if(WildLineageFixture.mode()==="guide"||WildLineageFixture.mode()==="milestone"){document.querySelector("#tutorial-close")?.click();}
   await sleep(650);
   const f=WildLineageFixture,seed=f.setup(),s=WildSquad,a=WildArsenal;
   click("#den-inventory-btn");check(f.mode()==="inventory","den opens");
   const denBtn=document.querySelector("#den-lineage-btn");check(!denBtn.disabled,"offered at den Lv2 with slot");
   denBtn.click();
   const heir=s.findHeir(seed.parent);check(heir?.id&&heir.generation===2&&heir.species==="cat","new identifiable heir");
   check(denBtn.disabled&&s.load().members.length===2,"no double spawn");
   check(JSON.stringify(JSON.parse(localStorage.getItem("wild-reclaim-shared-den-v1")).stores)===seed.stores,"raising uses no pantry food");
   const alternate=s.adoptSpecies("dog",2);
   check(alternate?.ok&&alternate.member?.species==="dog","registered existing alternate in test roster");
   click("#den-inventory-close");
   check(f.kill()==="over","death result");
   check(document.querySelector("#retry-btn").textContent==="子に継いで再開","result offers child");
   check(!s.load().members.some(m=>m.id===seed.parent)&&s.load().leaderId===heir.id,"dead permanently excised, saved heir selected");
   check(a.read().vault.items.map(x=>x.id).join()===seed.stored&&!a.read().vault.equipped["individual:"+seed.parent]&&a.alreadyClaimed(seed.carried),"exactly equipped weapon lost");
   const save=Storage.prototype.setItem;
   try{
    Storage.prototype.setItem=function(k,v){if(k==="wild-reclaim-autosave-v2")throw new DOMException("fixture denial","QuotaExceededError");return save.call(this,k,v);};
    click("[data-successor-id='"+alternate.member.id+"']");
   }finally{Storage.prototype.setItem=save;}
   check(f.mode()==="over"&&f.state().id===seed.parent,"failed selection leaves the result view");
   const savedAfterFailure=s.load();
   check(savedAfterFailure.leaderId===heir.id,"failed selection changed the saved successor");
   check(!savedAfterFailure.members.some(m=>m.id===seed.parent)&&savedAfterFailure.members.length===2,"death ledger and members intact");
   check(!localStorage.getItem("wild-reclaim-autosave-v2"),"failed selection must not create a partial autosave");
   click("#retry-btn");
   check(f.mode()==="play"&&f.state().id===heir.id&&f.state().hp>0,"button actually resumes as heir");
   check(f.state().year===seed.year&&f.state().den===seed.den&&f.state().stores===seed.stores,"same world year, den and pantry");
   check(f.snapshot().player.squadIndividualId===heir.id,"actual autosave child");
   check(s.directChoices().some(x=>x.species==="fox"&&x.available),"old unlock remains");
   check(f.kill()==="over"&&s.load().members.length===1,"existing alternate remains after heir dies without child");
   click("[data-successor-id='"+alternate.member.id+"']");
   check(f.mode()==="play"&&f.state().id===alternate.member.id&&f.state().year===seed.year,"alternate can later continue same world");
   check(f.kill()==="over"&&!s.load().members.length,"no living reserve after final death");
   click("#retry-btn");await sleep(300);
   check(f.mode()==="menu","no child goes to title direct picker");cat();await sleep(900);
   check(f.mode()==="play"&&f.state().id!==heir.id&&f.state().id!==seed.parent,"new ID same-world restart");
   check(f.state().year===seed.year&&f.state().den===seed.den&&f.state().stores===seed.stores,"no child keeps same world and stores");
   return {title:document.title,heir:heir.generation,year:seed.year,den:seed.den,pantry:JSON.parse(seed.stores),carryLost:seed.carried,stashKept:seed.stored,third:f.state().id};

  })()`);
  assert.deepEqual(errors,[],"no unhandled browser exceptions");
  console.log("LINEAGE BROWSER PASS",result);ws.close();
 } finally {child.kill();server.close();fs.rmSync(chromeProfile,{recursive:true,force:true});}
}
run().catch(e=>{console.error(e);process.exit(1)});
