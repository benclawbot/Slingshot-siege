import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';

// Exercise the same checkpoint code and startFloor/endRun wrappers as the
// standalone build. Supply the engine shell, not a second save implementation.
const text=readFileSync(new URL('../game-parts/part-18.txt',import.meta.url),'utf8');
const extension=text.slice(text.indexOf('const SX ='),text.indexOf('/* Siege Conquest'));
const key='siege.exp.checkpoint';
function boot(store,{blocked=false}={}){
 const warnings=[];
 class Game{
  ui={hint:s=>warnings.push(s),pause(){},gold(){},title(){},hud(){},$:()=>({textContent:''})};
  ents=[];
  startFloor(n){this.run.floor=n;}
  endRun(){}
 }
 const game=new Game(),buttons=[];
 function element(tag){
  const el={append(){},setAttribute(){},querySelector:()=>({focus(){}}),remove(){}};
  if(tag==='button')buttons.push(el);
  return el;
 }
 const context={
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{
   if(k===key&&blocked)throw Error('quota');
   store.set(k,v);
  },removeItem:k=>store.delete(k)},
  document:{body:element(),createElement:element},
  FI:{gobbo:{},slime:{},drake:{},ember:{}},Ee:{},Js:{},Ng:{},UI:[{},{},{}],
  crypto:webcrypto,performance,vw:Game,jc:class{},clearInterval,alert:s=>warnings.push(s),game
 };
 // Install only the game reference; the real DOM is covered by browser-smoke.
 const sx=runInNewContext(extension.replace('g=null,modal=null','g=game,modal=null')+'\nSX',context);
 game.run={sxConfigured:true,sxRoutes:[],sxRouteChoice:'treasure',deck:['a'],mods:{power:1},gold:7,shots:0,t0:performance.now()};
 return {game,sx,warnings,buttons};
}

test('two tabs, same floor: restart uses the captured run, never overwrites or removes the other tab',()=>{
 const shared=new Map(),a=boot(shared),b=boot(shared);
 a.game.startFloor(0);
 const original=a.sx.currentCheckpoint();
 a.game.run.deck.push('changed');
 a.game.run.mods.power=42;a.game.run.shots=9;
 b.game.run.gold=500;b.game.startFloor(0);
 assert.notEqual(original.id,b.sx.currentCheckpoint().id);
 const other=shared.get(key);
 a.sx.restartCheckpoint(original);
 assert.equal(a.game.run.sxRunId,original.id);
 assert.equal(a.game.run.shots,0);
 assert.deepEqual([...a.game.run.deck],['a']);
 assert.equal(a.game.run.mods.power,1);
 assert.equal(a.game.run.gold,67,'no second treasure award');
 assert.equal(shared.get(key),other);
 a.game.endRun(false);assert.equal(shared.get(key),other);
 const reloaded=boot(shared);reloaded.sx.resume();
 assert.equal(reloaded.game.run.gold,560);
 assert.equal(reloaded.game.run.sxRunId,b.game.run.sxRunId);
 reloaded.game.endRun(false);assert(!shared.has(key));
});

test('failed save warns, keeps the current checkpoint, and refuses an obsolete confirmation',()=>{
 const shared=new Map(),old=boot(shared),a=boot(shared,{blocked:true});
 old.game.startFloor(0);const previous=shared.get(key);
 a.game.startFloor(0);const local=a.sx.currentCheckpoint();
 assert.equal(local.stored,false);assert.match(a.warnings.at(-1),/NOT SAVED/);
 a.game.run.shots=5;a.sx.restartCheckpoint(local);
 assert.equal(a.game.run.shots,0);assert.equal(a.game.run.sxRunId,local.id);
 a.game.startFloor(1);a.sx.restartCheckpoint(local);
 assert.equal(a.game.run.floor,1);assert.match(a.warnings.at(-1),/changed/);
 assert.equal(shared.get(key),previous);
});

test('legacy saves gain a stable session identity without mutating the original slot',()=>{
 const shared=new Map(),first=boot(shared);first.game.startFloor(1);
 const old=JSON.parse(shared.get(key));delete old.run.sxRunId;old.version=2;
 const raw=JSON.stringify(old);shared.set(key,raw);
 const a=boot(shared);a.sx.resume();const snapshot=a.sx.currentCheckpoint();
 assert.ok(snapshot.id);a.game.run.gold=400;a.sx.restartCheckpoint(snapshot);
 assert.equal(a.game.run.gold,67);assert.equal(a.game.run.floor,1);assert.equal(shared.get(key),raw);
});

test('reload into campaign menu and restore the displayed floor with its original deck',()=>{
 const store=new Map(),initial=boot(store);
 initial.game.startFloor(0);
 initial.game.run.deck.push('second');initial.game.startFloor(1);
 const saved=initial.sx.currentCheckpoint(),newTab=boot(store);
 newTab.sx.menu();
 const resume=newTab.buttons.find(b=>b.textContent.startsWith('RESUME · floor 2 · campaign'));
 assert.ok(resume);resume.onclick();
 assert.equal(newTab.game.run.floor,1);
 assert.equal(newTab.game.run.sxRunId,saved.id);
 assert.deepEqual([...newTab.game.run.deck],['a','second']);
 assert.equal(newTab.game.run.gold,127);
});

test('actual canvas listeners cancel a dragged shot without spending it',()=>{
 const begin=text.indexOf('bindInput(){const A=this.gfx.canvas');
 const end=text.indexOf('togglePause(){',begin);
 assert.ok(begin>=0&&end>begin);
 const handlers={};
 const canvas={
  getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),
  setPointerCapture(){},addEventListener:(name,fn)=>{handlers[name]=fn}
 };
 const player=runInNewContext('new (class {'+text.slice(begin,end)+'})()',{
  II:100,_g:100,Sg:0,fB:10,document:{querySelector:()=>null,addEventListener(){}},addEventListener(){}
 });
 let shots=0;
 Object.assign(player,{gfx:{canvas},sfx:{unlock(){},play(){},has:()=>false},snd(){},
  loaded:{ready:true,type:'gobbo'},state:'aim',rest:{x:20,y:50},pouch:{x:20,y:50},launch(){shots++}});
 player.bindInput();
 const touch=(pointerId,clientX=20)=>({button:0,pointerType:'touch',isPrimary:true,pointerId,clientX,clientY:50});
 for(const type of ['pointercancel','lostpointercapture']){
  handlers.pointerdown(touch(5));handlers.pointermove(touch(5,10));
  assert.equal(player.pouch.x,10);
  handlers[type](touch(4));assert.equal(player.drag.pointerId,5);
  handlers[type](touch(5));handlers.pointerup(touch(5));
  assert.equal(player.drag,null);assert.equal(player.pouch.x,20);assert.equal(shots,0);
 }
 handlers.pointerdown(touch(6));handlers.pointermove(touch(6,10));handlers.pointerup(touch(6));
 assert.equal(shots,1,'valid release after cancellation still works');
});
