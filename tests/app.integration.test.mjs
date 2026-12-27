import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
const root=new URL('../',import.meta.url);
const training=JSON.parse(await fs.readFile(new URL('data/reasoning.json',root),'utf8'));
const holdout=JSON.parse(await fs.readFile(new URL('data/readiness.json',root),'utf8'));
const legacy=JSON.parse(await fs.readFile(new URL('data/reasoning-v1.json',root),'utf8'));
const realFetch=globalThis.fetch,realSetTimeout=globalThis.setTimeout;
test('local HTTP + app event integration: upgrade, practice, reflection, transfer, independent assessment and timer',async()=>{
 const server=spawn(process.execPath,['scripts/serve.mjs','--port','0'],{cwd:root,stdio:['ignore','pipe','pipe'],env:{...process.env,ITQAN_AI_ENDPOINT:'',ITQAN_AI_MODEL:'',ITQAN_AI_API_KEY:''}});
 // Read actual ephemeral port using the server startup output; server reports address below.
 let port;
 try{
  port=await new Promise((resolve,reject)=>{const timeout=realSetTimeout(()=>reject(Error('server startup timeout')),5000);server.stdout.on('data',d=>{const match=d.toString().match(/127\.0\.0\.1:(\d+)/);if(match&&Number(match[1])){clearTimeout(timeout);resolve(Number(match[1]));}});server.on('error',reject);server.once('exit',code=>{clearTimeout(timeout);reject(Error('server exited '+code));});});
  const base='http://127.0.0.1:'+port+'/';
  for(const path of ['','study.html','sitemap.xml','src/app.mjs','src/core.mjs','src/reflection.mjs','src/style.css','data/reasoning.json','data/readiness.json','data/reasoning-v1.json'])assert.equal((await realFetch(base+path)).status,200,path);
  assert.equal((await realFetch(base+'.env')).status,403);
  assert.equal((await realFetch(base+'scripts/serve.mjs')).status,403);
  assert.deepEqual(await(await realFetch(base+'api/reflection/status')).json(),{available:false});
  const store=new Map(),events={},nodes=new Map(),downloads=[];
  const saved={version:1,attempts:[{bankId:legacy.id,questionId:legacy.questions[0].id,correct:true,confidence:'sure',at:Date.now()}],sessions:[],settings:{time:'20:00',minutes:15,enabled:false},customBank:null,active:null};
  store.set('itqan.v1',JSON.stringify(saved));
  const node=s=>{if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',fields:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},removeAttribute(){},scrollIntoView(){},click(){}});return nodes.get(s)};
  const documentStub=()=>({querySelector:node,querySelectorAll:()=>[],addEventListener:(name,fn)=>{events[name]=fn},createElement:()=>({click(){downloads.push({name:this.download,url:this.href})}})});
  const old={document:globalThis.document,window:globalThis.window,localStorage:globalThis.localStorage,FormData:globalThis.FormData,confirm:globalThis.confirm,fetch:globalThis.fetch,setTimeout:globalThis.setTimeout,setInterval:globalThis.setInterval,clearInterval:globalThis.clearInterval,now:Date.now,random:Math.random};
  globalThis.document=documentStub();globalThis.window={scrollTo(){}};
  globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
  globalThis.FormData=class{constructor(f){this.values=f.fields||{}}get(k){const v=this.values[k];return Array.isArray(v)?v[0]??null:v??null}getAll(k){const v=this.values[k];return Array.isArray(v)?v:v===undefined?[]:[v]}};
  globalThis.confirm=()=>true;let now=Date.now();Date.now=()=>now;Math.random=()=>.5;
  let counter=0;globalThis.setInterval=()=>++counter;globalThis.clearInterval=()=>{};globalThis.setTimeout=(fn,ms,...a)=>ms===6000?0:realSetTimeout(fn,ms,...a);
  globalThis.fetch=(u,...args)=>realFetch(new URL(u,base),...args);
  const getState=()=>JSON.parse(store.get('itqan.v1'));
  const submit=(id,fields={})=>{node('#'+id).fields=fields;events.submit({preventDefault(){},target:{id,fields}});};
  const click=dataset=>events.click({target:{closest:()=>({dataset})}});
  let imports=0;
  async function reload(){globalThis.document=documentStub();nodes.clear();await import(new URL('src/app.mjs?integration='+ ++imports,root));for(let i=0;i<200;i++){if(node('#main').innerHTML)break;await new Promise(r=>realSetTimeout(r,10));}assert.ok(node('#main').innerHTML);assert.doesNotMatch(node('#main').innerHTML,/تعذّر فتح مساحة التعلّم/);}
  const practiceAnswer=(correct,confidence)=>{const q=training.questions.find(q=>q.id===getState().active.current);submit('answer-form',{answer:String(correct?q.answer:(q.answer+1)%q.options.length),confidence});assert.equal(getState().active.answers.at(-1).correct,correct);assert.match(node('#main').innerHTML,/answer-explanation/);return q;};
  try{
   await reload();assert.match(node('#main').innerHTML,/قيد التقييم/);await click({view:'bank'});assert.match(node('#main').innerHTML,/32 سؤالاً/);await click({action:'legacy-bank'});assert.match(node('#main').innerHTML,/24 سؤالاً/);await click({action:'default-bank'});assert.match(node('#main').innerHTML,/32 سؤالاً/);
   await click({view:'learn'});submit('start-form',{mode:'diagnostic',duration:'15',count:'4',timing:'practice'});const q1=practiceAnswer(true,'guess');assert.match(node('#main').innerHTML,/ثقتك لم تكن عالية/);await click({action:'next'});practiceAnswer(false,'sure');await click({action:'next'});practiceAnswer(true,'sure');await click({action:'next'});practiceAnswer(true,'unsure');await click({action:'next'});assert.equal(getState().active.phase,'reflection');
   submit('reflection-form',{});assert.match(node('#reflection-error').textContent,/اكتب ملاحظتك/);
   const note='أخلط بين الارتباط والسببية؛ أحتاج أمثلة.';
   node('#reflection-form').fields={note};await click({action:'suggest-local'});assert.ok(getState().active.focusDraft.includes('evidence'));assert.match(node('#main').innerHTML,/اقتراح محلي/);
   await reload();assert.match(node('#main').innerHTML,/أخلط بين الارتباط والسببية/);
   submit('reflection-form',{note,focus:['evidence']});assert.equal(getState().sessions[0].accuracy,75);assert.ok(getState().sessions[0].focus.includes(q1.topic));
   await click({view:'home'});assert.match(node('#main').innerHTML,/75%/);assert.match(node('#main').innerHTML,/قيد التقييم/);
   await click({view:'learn'});submit('start-form',{mode:'focused',duration:'15',count:'4',timing:'timed'});assert.ok(getState().active.focus.includes('evidence'));now=getState().active.deadline+1000;await reload();assert.equal(getState().active.timedOut,true);submit('reflection-form',{noNote:'on'});
   const before=getState().attempts.length;
   await click({view:'learn'});submit('readiness-form',{duration:'15'});assert.equal(getState().active.kind,'readiness');assert.equal(getState().active.total,12);
   for(let i=0;i<12;i++){const st=getState(),q=holdout.questions.find(q=>q.id===st.active.current);assert.ok(q);assert.doesNotMatch(node('#main').innerHTML,/answer-explanation/);submit('answer-form',{answer:String(i<9?q.answer:(q.answer+1)%q.options.length),confidence:'sure'});}
   assert.equal(getState().active.phase,'reflection');assert.match(node('#main').innerHTML,/75<small>%/);assert.match(node('#main').innerHTML,/المحاولة الأولى/);assert.equal(getState().attempts.length,before);submit('reflection-form',{noNote:'on'});assert.equal(getState().sessions.at(-1).kind,'readiness');assert.equal(getState().sessions.at(-1).accuracy,75);
   await click({view:'learn'});submit('readiness-form',{duration:'1'});assert.equal(getState().active.repeated,true);now=getState().active.deadline+1;await reload();assert.match(node('#main').innerHTML,/تُحتسب كتدريب فقط/);submit('reflection-form',{noNote:'on'});assert.equal(getState().sessions.at(-1).accuracy,0);assert.equal(getState().attempts.length,before);
   await click({view:'schedule'});submit('schedule-form',{time:'21:15',minutes:'25',enabled:'on'});await click({action:'calendar'});assert.equal(downloads.at(-1).name,'itqan-daily-study.ics');assert.match(await(await realFetch(downloads.at(-1).url)).text(),/DURATION:PT25M/);
   assert.ok(getState().attempts.some(a=>a.bankId===legacy.id));
  }finally{Date.now=old.now;Math.random=old.random;for(const [k,v] of Object.entries(old))if(!['now','random'].includes(k))globalThis[k]=v;}
 }finally{server.kill();}
});
