<div dir="rtl">

# إتقان · Itqan — AI Study Assistant

**اختبر فهمك، اكتشف فجواتك، وأتقن تخصصك.**

منصة عربية مفتوحة المصدر للتعلّم العميق، تعمل في المتصفح دون حساب أو اشتراك. الإصدار **0.2.0** يضم 32 سؤال تدريب أصلياً و12 سؤال جاهزية مستقلاً في الفهم والاستدلال؛ الأسئلة مسودات غير معتمدة، وليست بنك امتحان تخصصي.

## مهارة إتقان للدراسة بالذكاء الاصطناعي

هل تريد مساعداً ذكياً للمذاكرة، شرح الدروس، إنشاء أسئلة تدريبية، كويزات واختبارات، بطاقات مراجعة، الاسترجاع النشط، أو الاستعداد للامتحانات؟ استخدم [مهارة itqan-study](skills/itqan-study/SKILL.md) مع مساعدك الذكي ومصادرك الدراسية. المهارة مستقلة عن التطبيق وتعمل بالتعليمات داخل المحادثة أو عبر Agent Skills في الأدوات الداعمة.

[دليل الطالب بالعربية والإنجليزية](study.html) · [ملف المهارة](skills/itqan-study/SKILL.md)

</div>

```sh
npx skills add bo1snedh0-max/itqan --skill itqan-study
```

<div dir="rtl">

أو افتح ملف المهارة وأرفق تعليماته لمساعدك الذكي. لا تحتاج إلى تطبيق مخصص لتجربة المهارة. قد تختلف إمكانات المساعد وخطته؛ لا توجد اختبارات مقارنة بين النماذج بعد.

## الجديد في 0.2

- نتيجة آخر جلسة، تغطية المحتوى، ومستوى الإتقان ثلاث قيم منفصلة؛ لا يظهر المستوى العددي حتى تتوفر أدلة كافية (60% على الأقل من أسئلة الأساس وسؤالان من كل محور).
- أسئلة ذات مواقف متوازية، وأولوية لموقف مختلف عند التخمين أو الخطأ. النجاح الواثق المؤجل على سؤال آخر في المفهوم نفسه أقوى من تكرار الإجابة المحفوظة.
- تقييم مستقل لأربع مهارات: التذكّر، الفهم، التطبيق، وتحليل الاستدلال.
- اختبار جاهزية صامت من 12 سؤالاً جديداً عن التدريب، بنتائج لكل محور ومهارة بعد الانتهاء. لا يغير مؤشر الإتقان؛ إعادة الاختبار ليست عينة جديدة.
- اقتراح محاور من الملاحظات العربية والإنجليزية محلياً، مع إمكانية اختيارها أو تعديلها. موصل نموذج لغوي **اختياري** في الخادم المحلي عند تهيئته، ولا يرسل نصاً إلا بطلب صريح.
- بيانات البنك السابق محفوظة وقابلة للرجوع من صفحة بنك الأسئلة؛ لم تُخلط مع درجات البنك الجديد.

## تشغيل سريع

يتطلب Node.js 20 أو أحدث. لا توجد حزم تشغيل خارجية أو خطوة تثبيت مطلوبة.

</div>

```sh
git clone https://github.com/bo1snedh0-max/itqan.git
cd itqan
npm start
# Open http://localhost:4173
npm test
npm run check
```

<div dir="rtl">

يمكن نشره كموقع ثابت على GitHub Pages (Settings → Pages → Deploy from a branch → main → /). الميزات المحلية لا تحتاج خادماً مخصصاً؛ موصل النموذج اللغوي لا يعمل على الاستضافة الثابتة.

## مقياس الإتقان

**الدرجة التجريبية ليست مقياساً نفسياً مُعايراً ولا توقعاً لدرجة امتحان مهني.** تعتمد فقط على آخر دليل في الأسئلة التي جُرّبت: الصحيح بالتخمين 25%، المتردد 55%، الواثق 80%، والواثق بعد نجاح واثق على سؤال مختلف من المفهوم نفسه قبل يوم على الأقل 100%. الأسئلة غير المجربة تظهر في التغطية ولا تعد أخطاء. درجات المهارات منفصلة ومؤقتة؛ لا تظهر لعيّنة أقل من سؤالين.

فتح التوسع يتطلب تغطية الأساس كاملة وأدلة مؤجلة في كل مفهوم. مؤشر الجاهزية مستقل: يُحسب على الأسئلة المخطط لها جميعاً ويعرض ملخص المهارات والمحاور دون كشف الإجابات الفردية. بنوك التدريب والتقييم مفتوحة المصدر؛ هذه ليست بيئة امتحان آمنة ولا يمكن ضمان أن الأسئلة لم تُقرأ سابقاً.

[منهجية القياس](docs/MEASUREMENT.md) · [صيغة بنوك الأسئلة](docs/QUESTION_BANK.md) · [نتائج الاختبارات](docs/TESTING.md) · [خارطة الطريق](docs/ROADMAP.md)

## الملاحظات والذكاء الاصطناعي

يُقترح المحور من كلمات الملاحظة ومفردات توضيحية، وهو تطابق محلي معلن وليس نموذجاً لغوياً. يستطيع الطالب قبول المحاور أو تعديلها. إذا لم يجد اقتراحاً واضحاً، يطلب اختياراً يدوياً.

لإتاحة تحليل لغوي فعلي: شغّل الخادم المحلي مع متغيرَي البيئة `ITQAN_AI_ENDPOINT` (عنوان **chat completions** كامل لمزوّد متوافق) و`ITQAN_AI_MODEL`. عند الحاجة، يقرأ الخادم `ITQAN_AI_API_KEY` من البيئة فقط. يجب أن يقدم المزوّد واجهة JSON متوافقة؛ يمكن أن يكون محلياً أو HTTPS. لا يوضع المفتاح في المتصفح أو في المستودع. الزر لا يظهر إلا عند تهيئة الخادم على loopback، ولا يرسل الملاحظة إلا عند ضغطه، مع قائمة المحاور اللازمة للتصنيف. قد يعالجها المزوّد وفق شروطه؛ لا تُرسل بيانات الجلسة أو الحساب. لا تعرض خادم التطوير للإنترنت. عند فشل النموذج، يعود التطبيق للاقتراح المحلي بوضوح.

## الخصوصية والتذكير

تُحفظ الإجابات والملاحظات والتقدم في localStorage؛ لا تحليلات استخدام ولا مزامنة بين الأجهزة. يمكن تصدير البيانات أو مسحها. لا تخزّن محتوى حساساً في الملاحظات، خصوصاً عند استخدام نموذج خارجي. التذكير داخل المتصفح أثناء فتحه فقط؛ يمكن تصدير موعد تقويم يومي ICS ليعمل بواسطة التقويم.

## المساهمة

ابنِ بنكاً جديداً من أربعة أسئلة أو استورد JSON. نحتاج أسئلة بمصادر موثوقة وبدائل واقعية، ومجموعات متوازية داخل المفاهيم، ومراجعة مستقلة لمحتوى التخصص. اقرأ [دليل المساهمة](CONTRIBUTING.md).

**صاحب الفكرة والمشروع: Rashed Alkaabi.** بُني الإصدار بمساعدة الذكاء الاصطناعي. الكود والتوثيق [MIT](LICENSE)، والأدلة التعليمية الأصلية [CC BY 4.0](data/LICENSE.md).

</div>

---

## AI study assistant for students — English overview

**Want an AI tutor for exam preparation, practice questions, quizzes, active recall, flashcards, spaced review, or diagnosing learning gaps?** [Itqan Study](skills/itqan-study/SKILL.md) is an open-source Agent Skill that works with your own course material. Install using the command above in a compatible host, or share the skill instructions with your chat assistant. It adapts the next question to the student's evidence and keeps practice, coverage, mastery and readiness separate. No independently validated prediction or measured learning improvement is claimed.

[Student guide](study.html) · [Tayseer agent skills for AI project collaboration](https://github.com/bo1snedh0-max/tayseer-agent-skills)

## About the browser app

Itqan 0.2 is an Arabic-first, local-first, open-source learning prototype. It separates practice accuracy, bank coverage, and gated mastery. It adds concept-paired practice, four cognitive-skill breakdowns, an independent timed 12-item holdout, and reflection-to-topic suggestions. A separate optional, explicit-consent model adapter is supported by the loopback development server; static hosting does not send any text to an AI model. The 32 practice and 12 assessment items are original drafts, not a validated professional examination. The project needs independent educational review and real learner evaluation. Run `npm start`, then `npm test` and `npm run check`.
