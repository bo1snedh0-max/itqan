export const DAY=86400000;
export function validateBank(bank) {
 const fail=m=>{throw new Error(m)};
 if(!bank || bank.version!==1 || typeof bank.id!=='string'||!bank.id.trim() || typeof bank.title!=='string'||!bank.title.trim()) fail('البنك يحتاج version: 1 وid وtitle.');
 if(!Array.isArray(bank.topics)||!bank.topics.length||bank.topics.length>50) fail('أضف من 1 إلى 50 محوراً.');
 const topics=new Set();
 for(const t of bank.topics){if(!t.id||typeof t.id!=='string'||topics.has(t.id)||typeof t.title!=='string'||!t.title.trim()||!['core','advanced'].includes(t.stage))fail('معرّف المحور مكرر أو حقوله غير صحيحة.');if(t.keywords!==undefined&&(!Array.isArray(t.keywords)||t.keywords.length>50||t.keywords.some(k=>typeof k!=='string'||!k.trim()||k.length>100)))fail('كلمات المحور غير صالحة.');topics.add(t.id);}
 if(!bank.topics.some(t=>t.stage==='core'))fail('أضف محوراً أساسياً واحداً على الأقل.');
 if(!Array.isArray(bank.questions)||bank.questions.length<4||bank.questions.length>2000)fail('البنك يحتاج 4 إلى 2000 سؤال.');
 const ids=new Set();
 for(const q of bank.questions){
  if(typeof q.id!=='string'||!q.id.trim()||ids.has(q.id))fail('معرّف السؤال فارغ أو مكرر.');ids.add(q.id);
  if(!topics.has(q.topic))fail('أحد الأسئلة مرتبط بمحور غير موجود.');
  if(q.concept!==undefined&&(typeof q.concept!=='string'||!q.concept.trim()||q.concept.length>100))fail('معرّف المفهوم غير صالح.');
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
export const SKILLS=['recall','understand','apply','analyze'];
const concept=q=>q.concept||q.topic;
const latest=(attempts)=>{const last=new Map();for(const a of [...attempts].sort((a,b)=>a.at-b.at))last.set(a.questionId,a);return last;};
function evidence(bank,attempts,now){
 const qs=new Map(bank.questions.map(q=>[q.id,q])),valid=attempts.filter(a=>a.bankId===bank.id&&Number.isFinite(a.at)&&a.at<=now&&qs.has(a.questionId));
 const last=latest(valid),weights=new Map();
 for(const [id,a] of last){
  const q=qs.get(id);if(!a.correct){weights.set(id,0);continue;}
  const transfer=valid.some(x=>{const other=qs.get(x.questionId);return other.id!==q.id&&other.topic===q.topic&&concept(other)===concept(q)&&x.correct&&x.confidence==='sure'&&x.at<=a.at-DAY;});
  const age=Math.max(0,(now-a.at)/DAY);
  weights.set(id,(a.confidence==='sure'?(transfer?1:.8):a.confidence==='unsure'?.55:.25)*Math.max(.5,1-Math.max(0,age-7)/60));
 }
 return {last,weights};
}
function measure(qs,data){
 const attempted=qs.filter(q=>data.last.has(q.id)),answers=attempted.map(q=>data.last.get(q.id)),score=attempted.length?Math.round(100*attempted.reduce((n,q)=>n+(data.weights.get(q.id)||0),0)/attempted.length):null;
 return {score,coverage:qs.length?Math.round(100*attempted.length/qs.length):0,seen:attempted.length,total:qs.length,errors:answers.filter(a=>!a.correct).length,misconceptions:answers.filter(a=>!a.correct&&a.confidence==='sure').length,guesses:answers.filter(a=>a.correct&&a.confidence==='guess').length};
}
export function topicStats(bank,attempts,now=Date.now()){
 const data=evidence(bank,attempts,now);
 return bank.topics.map(t=>({...t,...measure(bank.questions.filter(q=>q.topic===t.id),data)}));
}
export function summary(bank,attempts,now=Date.now()){
 const data=evidence(bank,attempts,now),topics=bank.topics.map(t=>({...t,...measure(bank.questions.filter(q=>q.topic===t.id),data)}));
 const core=topics.filter(t=>t.stage==='core'),advanced=topics.filter(t=>t.stage==='advanced'),coreQs=bank.questions.filter(q=>core.some(t=>t.id===q.topic)),advancedQs=bank.questions.filter(q=>advanced.some(t=>t.id===q.topic));
 const c=measure(coreQs,data),adv=measure(advancedQs,data),ready=c.seen>=Math.ceil(.6*c.total)&&core.every(t=>t.seen>=Math.min(2,t.total));
 // Never award full mastery for incomplete coverage or a rounded-up partial score.
 const maxCore=coreQs.every(q=>data.weights.get(q.id)===1),maxAdvanced=advancedQs.length>0&&advancedQs.every(q=>data.weights.get(q.id)===1);
 const base=c.score===null?0:maxCore?100:Math.min(99,c.score),extra=adv.score===null?0:maxAdvanced?100:Math.min(99,adv.score);
 const advancedUnlocked=maxCore&&advancedQs.length>0,advancedReady=advancedUnlocked&&adv.seen>=Math.ceil(.6*adv.total)&&advanced.every(t=>t.seen>=Math.min(2,t.total));
 const skills=SKILLS.map(id=>({id,...measure(coreQs.filter(q=>q.skill===id),data)}));
 return {topics,skills,level:!ready?null:advancedReady?100+extra:base,base,extra,coverage:c.coverage,seen:c.seen,total:c.total,ready,advancedUnlocked,advancedReady};
}
export function pickQuestion(bank,attempts,seen=[],{stage='core',focus=[],now=Date.now(),rng=Math.random}={}){
 const stats=topicStats(bank,attempts,now),topics=new Map(stats.map(t=>[t.id,t]));
 const last=latest(attempts.filter(a=>a.bankId===bank.id&&Number.isFinite(a.at)&&a.at<=now));
 const candidates=bank.questions.filter(q=>topics.get(q.topic)?.stage===stage&&!seen.includes(q.id));
 const scored=candidates.map(q=>{
  const a=last.get(q.id),due=!a||now-a.at>=DAY,weakness=100-(topics.get(q.topic).score??50);
  const related=bank.questions.filter(other=>other.id!==q.id&&other.topic===q.topic&&concept(other)===concept(q));
  const weakSibling=related.some(other=>{const x=last.get(other.id);return x&&(!x.correct||x.confidence!=='sure')});
  const freshSibling=related.some(other=>!seen.includes(other.id)&&(!last.has(other.id)||now-last.get(other.id).at>=DAY));
  const deferRepeat=a&&(!a.correct||a.confidence!=='sure')&&freshSibling;
  return {q,score:(focus.includes(q.topic)?180:0)+(a?(a.correct?0:45):70)+(due?40:0)+weakness+(weakSibling?85:0)-(deferRepeat?100:0)-(a&&now-a.at<DAY?65:0)-q.difficulty*3+rng()*12};
 });
 return scored.sort((a,b)=>b.score-a.score)[0]?.q??null;
}
// Assessment items are separate from practice and never enter the mastery store.
export function assessmentResult(questions,answers){
 const unique=new Map(answers.map(a=>[a.questionId,a]));
 const result=qs=>{const correct=qs.filter(q=>unique.get(q.id)?.selected===q.answer).length,answered=qs.filter(q=>unique.has(q.id)).length;return {correct,answered,total:qs.length,accuracy:qs.length?Math.round(100*correct/qs.length):null};};
 return {...result(questions),skills:SKILLS.map(id=>({id,...result(questions.filter(q=>q.skill===id))})),topics:[...new Set(questions.map(q=>q.topic))].map(id=>({id,...result(questions.filter(q=>q.topic===id))}))};
}
export function validateAssessment(assessment,bank){
 validateBank(assessment);
 if(assessment.id===bank.id||assessment.forBank!==bank.id)throw new Error('اختبار الجاهزية لا يطابق البنك.');
 const core=bank.topics.filter(t=>t.stage==='core');
 const concepts=new Set(bank.questions.map(q=>q.topic+'|'+concept(q)));
 if(assessment.questions.some(q=>bank.questions.some(p=>p.id===q.id||p.prompt===q.prompt)||!core.some(t=>t.id===q.topic)||!concepts.has(q.topic+'|'+concept(q))))throw new Error('اختبار الجاهزية يحتاج أسئلة مستقلة مرتبطة بمفاهيم الأساس.');
 if(core.some(t=>assessment.questions.filter(q=>q.topic===t.id).length<2)||SKILLS.some(id=>!assessment.questions.some(q=>q.skill===id)))throw new Error('تغطية اختبار الجاهزية غير كافية.');
 return assessment;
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
