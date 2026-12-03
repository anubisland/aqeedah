// يتحقق من سلامة ملفات الدروس: الأدلة المشار إليها موجودة، والإجابات ضمن الخيارات، ولا تكرار في المعرّفات.
// التشغيل: npm run validate
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
const evidence = JSON.parse(fs.readFileSync(path.join(dataDir, 'evidence.json'), 'utf8'));
const evidenceIds = new Set(evidence.map((e) => e.id));
const curriculum = fs.readFileSync(path.join(dataDir, 'curriculum.ts'), 'utf8');
const bookIds = new Set([...curriculum.matchAll(/\{ id: '([^']+)', title:/g)].map((m) => m[1]));
const indexTs = fs.readFileSync(path.join(dataDir, 'index.ts'), 'utf8');

const errors = [];
const seen = new Set();
const lessonsDir = path.join(dataDir, 'lessons');

for (const file of fs.readdirSync(lessonsDir).filter((f) => f.endsWith('.json'))) {
  const where = `lessons/${file}`;
  const lesson = JSON.parse(fs.readFileSync(path.join(lessonsDir, file), 'utf8'));
  const err = (msg) => errors.push(`${where}: ${msg}`);

  if (`${lesson.id}.json` !== file) err(`id «${lesson.id}» لا يطابق اسم الملف`);
  if (!curriculum.includes(`'${lesson.id}'`)) err(`الدرس غير مدرج في lessonIds لأي وحدة`);
  if (!indexTs.includes(`./lessons/${lesson.id}.json`)) err('الدرس غير مستورد في data/index.ts');
  if (!lesson.questions?.length) err('لا توجد أسئلة');

  for (const s of lesson.sources ?? []) if (!bookIds.has(s.bookId)) err(`مصدر مجهول ${s.bookId}`);
  for (const b of lesson.blocks ?? []) {
    if (b.type === 'evidence' && !evidenceIds.has(b.evidenceId)) err(`دليل غير موجود ${b.evidenceId}`);
    if (b.type === 'matn' && !bookIds.has(b.bookId)) err(`كتاب مجهول ${b.bookId}`);
  }
  for (const q of lesson.questions ?? []) {
    if (seen.has(q.id)) err(`معرّف سؤال مكرر ${q.id}`);
    seen.add(q.id);
    if (q.evidenceId && !evidenceIds.has(q.evidenceId)) err(`${q.id}: دليل غير موجود ${q.evidenceId}`);
    if (q.type === 'mcq' && !(q.answer >= 0 && q.answer < q.options.length)) err(`${q.id}: رقم الإجابة خارج الخيارات`);
    if (q.type === 'true_false' && typeof q.answer !== 'boolean') err(`${q.id}: إجابة صواب/خطأ يجب أن تكون true أو false`);
  }
}

if (errors.length) {
  console.error(`✗ ${errors.length} خطأ:\n` + errors.join('\n'));
  process.exit(1);
}
console.log(`✓ المحتوى سليم (${seen.size} سؤالاً)`);
