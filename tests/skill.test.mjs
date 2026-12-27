import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('student skill has discoverable metadata and a clear study workflow',async()=>{
 const skill=await read('skills/itqan-study/SKILL.md');
 const front=skill.match(/^---\nname: ([a-z0-9-]+)\ndescription: ([^\n]+)\n---\n/);
 assert.ok(front);assert.equal(front[1],'itqan-study');assert.ok(front[2].length<=1024);
 for(const term of ['quiz me','ساعدني أذاكر','exam','active recall'])assert.ok(front[2].includes(term),term);
 for(const term of ['before grading','novel transfer','delayed transfer','Coverage','Independent readiness check','without feedback','No account'])assert.ok(skill.includes(term),term);
 assert.match(await read('skills/itqan-study/references/session.md'),/portable session record/i);
});
test('bilingual guide and README point to the real skill and app',async()=>{
 const guide=await read('study.html'), readme=await read('README.md'), index=await read('index.html'), sitemap=await read('sitemap.xml');
 for(const doc of [guide,readme]){assert.ok(doc.includes('npx skills add bo1snedh0-max/itqan --skill itqan-study'));assert.ok(doc.includes('skills/itqan-study/SKILL.md'));assert.match(doc,/exam preparation/i);}
 assert.match(guide,/lang="en"/);assert.match(guide,/lang="ar"/);assert.match(index,/href="\.\/study\.html"/);
 assert.match(sitemap,/https:\/\/bo1snedh0-max.github.io\/itqan\/study.html/);
});
