# Question bank format v1

The in-app editor creates a four-question, one-core-topic draft bank. For a larger bank, export JSON, edit it, and reimport. Each topic must contain at least two distinct questions; each bank must contain 4–2000 questions. Imports are limited to 2 MB.

Top-level fields: `version: 1`, unique nonempty `id`, nonempty `title`, optional `description`, `topics`, and `questions`.

Topic: `{ "id": "concept-1", "title": "اسم المفهوم", "stage": "core", "keywords": ["مفهوم", "concept"] }`. Optional keywords guide local reflection suggestions. Stage is `core` or `advanced`; at least one core topic is required.

Question example:

```json
{
  "id": "q1",
  "topic": "concept-1",
  "concept": "knowledge-transfer",
  "prompt": "حفظت تعريف مفهوم. أي مهمة تكشف فهماً أعمق؟",
  "options": ["تكرار التعريف", "تطبيقه على مثال جديد وشرح السبب"],
  "answer": 1,
  "explanations": [
    "قد يثبت التذكّر لكنه لا يكفي لإثبات الفهم.",
    "التطبيق الجديد والتبرير يكشفان القدرة على نقل المبدأ."
  ],
  "skill": "apply",
  "difficulty": 2,
  "source": "سؤال أصلي — اذكر مرجعك هنا عند قياس معرفة تخصصية",
  "license": "CC BY 4.0",
  "reviewStatus": "draft"
}
```

`answer` is **zero-based**. Options: 2–6. One nonempty explanation is required for every option. Difficulty: integer 1–3. Skills: `recall`, `understand`, `apply`, `analyze`. Review status: `draft` or `reviewed`. Optional `concept` groups at least two distinct scenario items in the same topic; delayed success on a different item supports transfer. Older banks fall back to topic-level grouping. Use a new bank ID after changing content to keep progress attributable to the actual question version. IDs must be unique within the bank. `validateBank` is authoritative for v1 validation.

Bank imports are rendered as text, not HTML. No external links or scripts in a bank are executed by the app. Source text can include a URL but is deliberately not converted to clickable HTML. Imported review labels are author-supplied claims; expert review is a repository governance process, not enforced by a local JSON field.

To validate another file from the command line:

```sh
node --input-type=module -e "import {readFileSync} from 'node:fs'; import {validateBank} from './src/core.mjs'; validateBank(JSON.parse(readFileSync(process.argv[1], 'utf8'))); console.log('Valid bank');" path/to/bank.json
```
