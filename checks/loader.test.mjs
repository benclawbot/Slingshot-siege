import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {runInNewContext} from 'node:vm';

const root=new URL('../',import.meta.url);
const file=name=>readFileSync(new URL(name,root));
const script=file('index.html').toString().split('<script>')[1].split('</script>')[0];

test('real loader: corrupt, stalled and missing parts retry independently; manual retry retains verified bytes',async()=>{
 const fetched=new Map(),parts=new Map(),timeouts=[];
 const elements={retry:{hidden:true},progress:{},status:{}};
 let output='';
 async function fetch(path,{signal}){
  const n=(fetched.get(path)||0)+1;
  fetched.set(path,n);
  const data=file(path);
  parts.set(path,data);
  if(path.endsWith('06.txt')&&n===1){
   const copy=Buffer.from(data);
   copy[5]^=1;
   return {ok:true,arrayBuffer:async()=>copy};
  }
  if(path.endsWith('11.txt')&&n===1){
   return {ok:true,arrayBuffer:()=>new Promise((_,reject)=>{
    signal.addEventListener('abort',()=>reject(new Error('timeout')),{once:true});
   })};
  }
  if(path.endsWith('14.txt')&&n<=3)return {ok:false,status:503};
  return {ok:true,arrayBuffer:async()=>data};
 }
 const document={getElementById:k=>elements[k],open(){},write:html=>{output=html},close(){}};
 function schedule(fn,ms){
  timeouts.push(ms);
  // Fast-forward the production timeout/retry delays without real network calls.
  return setTimeout(fn,ms===15000?25:1);
 }
 await runInNewContext(script,{document,AbortController,fetch,TextDecoder,crypto:webcrypto,setTimeout:schedule,clearTimeout});
 assert.equal(output,'');assert.equal(elements.progress.value,18);
 assert.equal(elements.retry.hidden,false);
 assert.equal(fetched.size,19);
 assert.equal(fetched.get('game-parts/part-14.txt'),3);
 assert.equal(timeouts.filter(v=>v===15000).length,23);
 await Promise.all([elements.retry.onclick(),elements.retry.onclick()]);
 assert.equal(elements.progress.value,19);
 assert.equal(elements.retry.hidden,true);
 assert.equal(output,Buffer.concat([...parts.keys()].sort().map(p=>parts.get(p))).toString());
 for(const [path,n] of fetched){
  assert.equal(n,path.endsWith('14.txt')?4:/-(06|11)\.txt$/.test(path)?2:1,path);
 }
});
