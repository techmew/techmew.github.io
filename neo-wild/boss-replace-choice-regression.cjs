const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const src=fs.readFileSync(process.argv[2]||__dirname+"/boss-roster.js","utf8");
function fixture(locale="ja"){
 const dict=new Map(),events=[],writes=[];let active,blocked=null;
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.events={};this.disabled=false;this.hidden=false;this.value="";}
  append(...nodes){for(const n of nodes){this.children.push(n);n.parent=this;if(this.tag==="select"&&this.children.length===1)this.value=n.value}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes)}
  setAttribute(k,v){this[k]=v}
  get firstChild(){return this.children[0]}
  focus(){active=this}
  addEventListener(event,fn){this.events[event]=fn}
  click(){if(!this.disabled&&!this.hidden)this.events.click?.()}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)}
 }
 const body=new El("body"),flat=(root=body)=>root?[root,...root.children.flatMap(c=>flat(c))]:[];
 const document={body,readyState:"complete",createElement:t=>new El(t),getElementById:i=>flat().find(n=>n.id===i)};
 const window={WildI18n:{locale,translate:t=>locale==="en"?({"老熊":"Old Bear","巨大イノシシ":"Giant Boar","白虎":"White Tiger","大鷲":"Giant Eagle"}[t]||t):t},
 addEventListener:()=>{},dispatchEvent:e=>events.push(e.type)};
 const localStorage={getItem:k=>dict.get(k)??null,setItem:(k,v)=>{if(k===blocked)throw Error("test storage quota");writes.push([k,v]);dict.set(k,v)},removeItem:k=>dict.delete(k)};
 vm.runInNewContext(src,{window,document,localStorage,console,CustomEvent:class{constructor(type,opt){this.type=type;this.detail=opt?.detail}}});
 const a=window.WildBossRoster,click=(text)=>{const b=flat().find(x=>x.tag==="button"&&x.textContent===text);assert.ok(b,text);b.click();return b;};
 const el=(tag)=>flat().find(x=>x.tag===tag);
 const select=id=>{const s=el("select");s.value=id;s.events.change();return s;};
 const read=k=>JSON.parse(localStorage.getItem(k)??"null");
 const ids=()=>Array.from(a.load().members,x=>x.id);
 const fill=()=>{
  for(const [type,sourceId] of [["oldBear","first"],["giantBoar","second"],["whiteTiger","third"]])
   assert.equal(a.recruit({type,sourceId}).ok,true);
  assert.ok(a.select("boss:first").ok);
 };
 const snapshot=()=>[a.KEY,a.RETIRED,a.CLAIMED].map(k=>localStorage.getItem(k));
 return {a,dict,writes,events,el,flat,click,select,active:()=>active,read,ids,fill,snapshot,block:key=>{blocked=key}};
}
const f=fixture(),offer={type:"giantEagle",sourceId:"fourth"};
f.fill();
const initial=f.snapshot();
const choiceBase=f.el("select");
assert.equal(choiceBase,undefined);
assert.equal(f.a.showOffer(offer),true);
if(process.env.BASELINE){
 assert.equal(f.el("select").value,"boss:first");
 f.click("仲間にする");
 assert.deepEqual(f.ids(),["boss:second","boss:third","boss:fourth"]);
 assert.deepEqual(f.read(f.a.RETIRED),["boss:first"]);
 console.log("REPRO: with all three slots full, a single generic Recruit click permanently retires the preselected first boss.");process.exit(0);
}
assert.equal(f.el("select").value,"");
assert.equal(f.click("交代内容を確認").disabled,true);
assert.deepEqual(f.snapshot(),initial);
f.select("boss:second");
f.click("交代内容を確認");
assert.match(f.flat().find(n=>n.role==="status").textContent,/巨大イノシシ.*永久.*大鷲/);
assert.equal(f.active().textContent,"選び直す");
assert.deepEqual(f.snapshot(),initial);
f.click("選び直す");
assert.equal(f.el("select").disabled,false);
assert.deepEqual(f.snapshot(),initial);
f.select("boss:third");f.click("交代内容を確認");
assert.ok(f.a.select("boss:second").ok);
const afterOtherTab=f.snapshot();
f.click("永久離脱させて交代");
assert.deepEqual(f.snapshot(),afterOtherTab);
assert.equal(f.el("select").value,"");
assert.match(f.flat().find(n=>n.role==="alert").textContent,/編成が変わりました/);
f.select("boss:second");f.click("交代内容を確認");
f.block(f.a.KEY);f.click("永久離脱させて交代");
assert.equal(f.a.load().members.length,3);
assert.deepEqual(f.read(f.a.RETIRED),[]); // restoration after failure; roster selection remains intact
assert.equal(f.a.load().activeId,"boss:second");
assert.match(f.flat().find(n=>n.role==="alert").textContent,/quota/);
f.block(null);f.click("永久離脱させて交代");
assert.deepEqual(f.ids(),["boss:first","boss:third","boss:fourth"]);
assert.deepEqual(f.read(f.a.RETIRED),["boss:second"]);
assert.equal(f.a.load().activeId,null);
assert.equal(f.a.pendingOffer(),null);
assert.equal(f.events.at(-1),"wild-boss-offer-closed");
assert.equal(f.a.recruit({type:"giantBoar",sourceId:"second"}).ok,false);
assert.equal(f.a.recruit(offer).ok,false);

const en=fixture("en");
en.fill();en.a.showOffer(offer);
assert.equal(en.click("Review replacement").disabled,true);
en.select("boss:first");en.click("Review replacement");
assert.match(en.flat().find(n=>n.role==="status").textContent,/Old Bear.*permanently.*Giant Eagle/);
en.click("Back to selection");const beforeDecline=en.ids();en.click("Decline");
assert.deepEqual(en.ids(),beforeDecline);assert.equal(en.read(en.a.RETIRED),null);
assert.ok(en.read(en.a.CLAIMED).includes("fourth"));

const free=fixture();
free.a.showOffer(offer);assert.equal(free.el("select"),undefined);free.click("仲間にする");
assert.deepEqual(free.ids(),["boss:fourth"]);assert.equal(free.read(free.a.RETIRED),null);
console.log("PASS full-slot explicit review; cancel, stale revision, failed write, specific permanent retirement, duplicate/revival guard, bilingual UI, and existing free-slot recruit.");
