export const DAY=86400000;
export function validateBank(bank) {
 const fail=m=>{throw new Error(m)};
 if(!bank || bank.version!==1 || typeof bank.id!=='string'||!bank.id.trim() || typeof bank.title!=='string'||!bank.title.trim()) fail('البنك يحتاج version: 1 وid وtitle.');
 if(!Array.isArray(bank.topics)||!bank.topics.length||bank.topics.length>50) fail('أضف من 1 إلى 50 محوراً.');
 const topics=new Set();
 for(const t of bank.topics){if(!t.id||typeof t.id!=='string'||topics.has(t.id)||typeof t.title!=='string'||!t.title.trim()||!['core','advanced'].includes(t.stage))fail('معرّف المحور مكرر أو حقوله غير صحيحة.');topics.add(t.id);}
 if(!bank.topics.some(t=>t.stage==='core'))fail('أضف محوراً أساسياً واحداً على الأقل.');
 if(!Array.isArray(bank.questions)||bank.questions.length<4||bank.questions.length>2000)fail('البنك يحتاج 4 إلى 2000 سؤال.');
 const ids=new Set();
 for(const q of bank.questions){
  if(typeof q.id!=='string'||!q.id.trim()||ids.has(q.id))fail('معرّف السؤال فارغ أو مكرر.');ids.add(q.id);
  if(!topics.has(q.topic))fail('أحد الأسئلة مرتبط بمحور غير موجود.');
  if(typeof q.prompt!=='string'||!q.prompt.trim()||q.prompt.length>4000)fail('نص السؤال فارغ أو طويل جداً.');
  if(!Array.isArray(q.options)||q.options.length<2||q.options.length>6||q.options.some(x=>typeof x!=='string'||!x.trim()))fail('كل سؤال يحتاج خيارين إلى ستة خيارات.');
  if(!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)fail('رقم الإجابة الصحيحة غير صالح.');
  if(!Array.isArray(q.explanations)||q.explanations.length!==q.options.length||q.explanations.some(x=>typeof x!=='string'||!x.trim()))fail('اشرح سبب صحة أو خطأ كل خيار.');
  if(!Number.isInteger(q.difficulty)||q.difficulty<1||q.difficulty>3)fail('الصعوبة يجب أن تكون 1 أو 2 أو 3.');
  if(!['recall','understand','apply','analyze'].includes(q.skill))fail('مهارة السؤال غير صالحة.');
  if(typeof q.source!=='string'||!q.source.trim()||typeof q.license!=='string'||!q.license.trim())fail('أضف مصدر السؤال وترخيصه.');
  if(!['draft','reviewed'].includes(q.reviewStatus))fail('حالة المراجعة يجب أن تكون draft أو reviewed.');
 }
 for(const t of bank.topics)if(bank.questions.filter(q=>q.topic===t.id).length<2)fail('كل محور يحتاج سؤالين مختلفين على الأقل.');
 return bank;
}
export function topicStats(bank,attempts,now=Date.now()){
 const valid=attempts.filter(a=>a.bankId===bank.id&&a.at<=now);
 return bank.topics.map(t=>{
  const qs=bank.questions.filter(q=>q.topic===t.id), qids=new Set(qs.map(q=>q.id));
  const last=new Map();
  for(const a of [...valid].sort((a,b)=>a.at-b.at)) if(qids.has(a.questionId))last.set(a.questionId,a);
  let sum=0;
  for(const q of qs){const a=last.get(q.id);if(!a?.correct)continue;
   const earlier=valid.some(x=>x.questionId===q.id&&x.correct&&x.at<=a.at-DAY);
   const age=Math.max(0,(now-a.at)/DAY);
   sum+=(a.confidence==='sure'? (earlier?1:.8):a.confidence==='unsure'?.55:.3)*Math.max(.5,1-Math.max(0,age-7)/60);
  }
  const score=Math.floor(100*sum/qs.length);
  const answered=[...last.values()];
  return {...t,score,coverage:Math.round(last.size/qs.length*100),seen:last.size,total:qs.length,errors:answered.filter(a=>!a.correct).length,misconceptions:answered.filter(a=>!a.correct&&a.confidence==='sure').length};
 });
}
export function summary(bank,attempts,now=Date.now()){
 const topics=topicStats(bank,attempts,now),core=topics.filter(t=>t.stage==='core'),advanced=topics.filter(t=>t.stage==='advanced');
 const mean=xs=>xs.length?Math.floor(xs.reduce((s,t)=>s+t.score,0)/xs.length):0;
 const base=mean(core),extra=mean(advanced);
 return {topics,base,extra,level:base===100?100+extra:base,coverage:Math.round(core.reduce((s,t)=>s+t.coverage,0)/core.length),advancedUnlocked:base===100};
}
export function pickQuestion(bank,attempts,seen=[],{stage='core',focus=[],now=Date.now(),rng=Math.random}={}){
 const stats=topicStats(bank,attempts,now),topics=new Map(stats.map(t=>[t.id,t]));
 const candidates=bank.questions.filter(q=>topics.get(q.topic)?.stage===stage&&!seen.includes(q.id));
 const scored=candidates.map(q=>{
  const history=attempts.filter(a=>a.bankId===bank.id&&a.questionId===q.id).sort((a,b)=>b.at-a.at),a=history[0];
  const due=!a||now-a.at>=DAY;
  const weakness=100-topics.get(q.topic).score;
  return {q,score:(focus.includes(q.topic)?180:0)+(a?(a.correct?0:45):60)+(due?35:0)+weakness+(a?.confidence==='sure'&&!a.correct?30:0)-q.difficulty*3+rng()*12};
 });
 return scored.sort((a,b)=>b.score-a.score)[0]?.q??null;
}
export function reviewFocus(sessions,bankId){
 return [...new Set(sessions.filter(s=>s.bankId===bankId).slice(-5).flatMap(s=>s.focus||[]))];
}
export function makeCalendar({time='20:00',minutes=15},now=new Date()){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new Error('وقت غير صحيح');
 if(!Number.isInteger(minutes)||minutes<1||minutes>120)throw new Error('مدة غير صحيحة');
 const d=new Date(now),[h,m]=time.split(':').map(Number);d.setHours(h,m,0,0);if(d<=now)d.setDate(d.getDate()+1);
 const local=x=>`${x.getFullYear()}${String(x.getMonth()+1).padStart(2,'0')}${String(x.getDate()).padStart(2,'0')}T${String(x.getHours()).padStart(2,'0')}${String(x.getMinutes()).padStart(2,'0')}00`;
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Itqan//Daily Study//AR','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:itqan-${now.getTime()}@local`,`DTSTAMP:${now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}`,`DTSTART:${local(d)}`,`DURATION:PT${minutes}M`,'RRULE:FREQ=DAILY','SUMMARY:إتقان — موعد التعلّم','DESCRIPTION:جلسة لفهم أعمق ومراجعة نقاط التعثر.','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:حان وقت التدريب في إتقان','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
export function sessionResult(answers,total){return {correct:answers.filter(a=>a.correct).length,answered:answers.length,total,accuracy:total?Math.round(answers.filter(a=>a.correct).length/total*100):0};}
