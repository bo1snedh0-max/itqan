// Development/CI only. Install the pinned Playwright version in the workflow.
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),bank=JSON.parse(await readFile(new URL('data/reasoning.json',root),'utf8')),hold=JSON.parse(await readFile(new URL('data/readiness.json',root),'utf8'));
const server=spawn(process.execPath,['scripts/serve.mjs','--port','0'],{cwd:root,stdio:['ignore','pipe','pipe'],env:{...process.env,ITQAN_AI_ENDPOINT:'',ITQAN_AI_MODEL:''}});
let browser;
try{
 const port=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('server timeout')),8000);server.stdout.on('data',d=>{const m=d.toString().match(/127\.0\.0\.1:(\d+)/);if(m&&Number(m[1])){clearTimeout(timeout);resolve(Number(m[1]));}});server.on('error',reject);});
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1360,height:980}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+port);await page.getByRole('heading',{name:'كل يوم، أقرب للإتقان.'}).waitFor();
 assert.match(await page.locator('#main').innerText(),/قيد التقييم/);
 await page.getByRole('button',{name:'اكتشف مستوى فهمك'}).click();await page.locator('#count').selectOption('4');await page.getByRole('button',{name:'ابدأ الجلسة',exact:true}).click();
 const current=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('itqan.v1')).active.current);
 for(let i=0;i<4;i++){const id=await current(),q=bank.questions.find(q=>q.id===id);assert.ok(q);await page.locator(`input[name=answer][value="${i===1?(q.answer+1)%q.options.length:q.answer}"]`).check();await page.locator(`input[name=confidence][value="${i===0?'guess':'sure'}"]`).check();await page.getByRole('button',{name:'تحقّق من فهمي'}).click();assert.ok(await page.locator('.answer-explanation').count()>0);await page.getByRole('button',{name:i===3?'نتيجتي وملاحظتي':'السؤال التالي',exact:true}).click();}
 await page.locator('#note').fill('أخلط بين الارتباط والسببية');await page.getByRole('button',{name:'اقترح محاور من ملاحظتي'}).click();assert.ok(await page.locator('[name=focus][value=evidence]').isChecked());
 await page.reload();await page.locator('#note').waitFor();assert.equal(await page.locator('#note').inputValue(),'أخلط بين الارتباط والسببية');await page.getByRole('button',{name:'احفظ الجلسة وخطتي القادمة'}).click();await page.getByRole('heading',{name:'هنا يبدأ التحسّن.'}).waitFor();
 await page.locator('button.nav[data-view=home]').click();assert.match(await page.locator('#main').innerText(),/75%/);assert.match(await page.locator('#main').innerText(),/قيد التقييم/);
 await page.locator('button.nav[data-view=learn]').click();await page.getByRole('button',{name:'ابدأ اختبار الجاهزية',exact:true}).click();
 for(let i=0;i<hold.questions.length;i++){const id=await current(),q=hold.questions.find(q=>q.id===id);assert.ok(q);assert.equal(await page.locator('.answer-explanation').count(),0);await page.locator(`input[name=answer][value="${q.answer}"]`).check();await page.locator('input[name=confidence][value=sure]').check();await page.getByRole('button',{name:'سجّل الإجابة وانتقل'}).click();}
 await page.getByRole('heading',{name:'ما الذي بقي غير واضح؟'}).waitFor();assert.equal((await page.locator('.result-number').textContent()).trim(),'100%');assert.match(await page.locator('#main').innerText(),/المحاولة الأولى/);await page.locator('[name=noNote]').check();await page.getByRole('button',{name:'احفظ الجلسة وخطتي القادمة'}).click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('itqan.v1')).attempts.length),4);
 await page.setViewportSize({width:390,height:844});await page.locator('button.nav[data-view=home]').click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile must not overflow');assert.deepEqual(errors,[]);
 console.log('Browser journey passed: practice, reflection, reload, assessment isolation, mobile width, no JS errors.');
}finally{if(browser)await browser.close();server.kill();}
