// المنهج: المستويات والوحدات والمصادر. محتوى الدروس نفسها في data/lessons/
import { Book, Level, Unit } from './types';

export const BOOKS: Book[] = [
  { id: 'usool-thalatha', title: 'ثلاثة الأصول وأدلتها', author: 'محمد بن عبد الوهاب', level: 'foundation', shamelaId: 239 },
  { id: 'usool-uthaymeen', title: 'شرح ثلاثة الأصول', author: 'محمد بن صالح العثيمين', level: 'foundation', shamelaId: 11257 },
  { id: 'usool-fawzan', title: 'شرح ثلاثة الأصول', author: 'صالح الفوزان', level: 'foundation', shamelaId: 8600 },
  { id: 'qawaid-arba', title: 'القواعد الأربع', author: 'محمد بن عبد الوهاب', level: 'foundation', shamelaId: 239 },
  { id: 'qawaid-fawzan', title: 'شرح القواعد الأربع', author: 'صالح الفوزان', level: 'foundation', shamelaId: 11252 },
  { id: 'nawaqid', title: 'نواقض الإسلام', author: 'محمد بن عبد الوهاب (بعرض الشيخ ابن باز)', level: 'foundation', shamelaId: 30869 },
  { id: 'aalam-sunna', title: 'أعلام السنة المنشورة', author: 'حافظ الحكمي', level: 'foundation', shamelaId: 30821 },
  { id: 'kitab-tawheed', title: 'كتاب التوحيد', author: 'محمد بن عبد الوهاب', level: 'intermediate', shamelaId: 11334 },
  { id: 'fath-majeed', title: 'فتح المجيد شرح كتاب التوحيد', author: 'عبد الرحمن بن حسن آل الشيخ', level: 'intermediate', shamelaId: 2386 },
  { id: 'qawl-mufeed', title: 'القول المفيد على كتاب التوحيد', author: 'محمد بن صالح العثيمين', level: 'intermediate', shamelaId: 7339 },
  { id: 'wasitiyya', title: 'العقيدة الواسطية', author: 'ابن تيمية', level: 'intermediate', shamelaId: 22665 },
  { id: 'wasitiyya-uthaymeen', title: 'شرح العقيدة الواسطية', author: 'محمد بن صالح العثيمين', level: 'intermediate', shamelaId: 11250 },
  { id: 'lumah', title: 'لمعة الاعتقاد', author: 'ابن قدامة المقدسي', level: 'intermediate', shamelaId: 30855 },
  { id: 'lumah-uthaymeen', title: 'تعليق مختصر على لمعة الاعتقاد', author: 'محمد بن صالح العثيمين', level: 'intermediate', shamelaId: 11366 },
  { id: 'tahawiyya-sharh', title: 'شرح العقيدة الطحاوية', author: 'ابن أبي العز الحنفي', level: 'advanced', shamelaId: 8352 },
  { id: 'maarij', title: 'معارج القبول بشرح سلم الوصول', author: 'حافظ الحكمي', level: 'advanced', shamelaId: 20854 },
  { id: 'ashqar', title: 'سلسلة العقيدة في ضوء الكتاب والسنة', author: 'عمر سليمان الأشقر', level: 'advanced' },
];

export const LEVELS: Level[] = [
  {
    id: 'foundation', order: 1, title: 'المستوى التأسيسي', icon: 'leaf', color: '#0E5E3A', tint: '#EAF5EE',
    goal: 'ضبط أصول الإيمان ومفاهيم التوحيد الأساسية بأسلوب ميسّر',
    unitIds: ['f1-usool', 'f2-qawaid', 'f3-tawheed-types', 'f4-nawaqid', 'f5-arkan'],
  },
  {
    id: 'intermediate', order: 2, title: 'المستوى المتوسط', icon: 'book', color: '#1F6F8B', tint: '#E7F1F6',
    goal: 'التوسع في الأدلة، وفهم الأسماء والصفات والقدر وحقيقة الإيمان',
    unitIds: ['i1-tawheed-book', 'i2-asma-sifat', 'i3-qadar', 'i4-iman', 'i5-sahaba', 'i6-bidah'],
  },
  {
    id: 'advanced', order: 3, title: 'المستوى المتقدم', icon: 'library', color: '#7A4E2D', tint: '#F7EFE6',
    goal: 'دراسة النصوص المطوّلة والتأصيل العقدي والقدرة على الرد العلمي',
    unitIds: ['a1-sifat-uluww', 'a2-qada-qadar', 'a3-shafaa', 'a4-barzakh-akhira', 'a5-istidlal'],
  },
];

export const UNITS: Unit[] = [
  // التأسيسي
  { id: 'f1-usool', levelId: 'foundation', order: 1, title: 'ثلاثة الأصول', description: 'المسائل الأربع، ومعرفة الرب والدين والنبي ﷺ', lessonIds: ['f1-01', 'f1-02', 'f1-03', 'f1-04', 'f1-05', 'f1-06', 'f1-07'] },
  { id: 'f2-qawaid', levelId: 'foundation', order: 2, title: 'القواعد الأربع', description: 'التفريق بين توحيد الربوبية والألوهية', lessonIds: ['f2-01', 'f2-02'] },
  { id: 'f3-tawheed-types', levelId: 'foundation', order: 3, title: 'معنى التوحيد وأقسامه', description: 'الربوبية والألوهية والأسماء والصفات', lessonIds: ['f3-01', 'f3-02', 'f3-03', 'f3-04'] },
  { id: 'f4-nawaqid', levelId: 'foundation', order: 4, title: 'نواقض الإسلام', description: 'ما يُخرج من الملة إجمالاً', lessonIds: ['f4-01', 'f4-02'] },
  { id: 'f5-arkan', levelId: 'foundation', order: 5, title: 'أركان الإيمان الستة', description: 'عرض موجز لكل ركن من أعلام السنة المنشورة', lessonIds: ['f5-01', 'f5-02', 'f5-03', 'f5-04', 'f5-05', 'f5-06'] },
  // المتوسط
  { id: 'i1-tawheed-book', levelId: 'intermediate', order: 1, title: 'أبواب كتاب التوحيد', description: 'دراسة الأبواب مع فتح المجيد والقول المفيد', lessonIds: [] },
  { id: 'i2-asma-sifat', levelId: 'intermediate', order: 2, title: 'قواعد الأسماء والصفات', description: 'من الواسطية ولمعة الاعتقاد', lessonIds: ['i2-01', 'i2-02', 'i2-03', 'i2-04'] },
  { id: 'i3-qadar', levelId: 'intermediate', order: 3, title: 'مراتب القدر الأربع', description: 'العلم والكتابة والمشيئة والخلق', lessonIds: ['i3-01'] },
  { id: 'i4-iman', levelId: 'intermediate', order: 4, title: 'حقيقة الإيمان', description: 'قول وعمل يزيد وينقص', lessonIds: ['i4-01'] },
  { id: 'i5-sahaba', levelId: 'intermediate', order: 5, title: 'حقوق النبي ﷺ والصحابة', description: 'محبته وطاعته، وفضل الصحابة', lessonIds: ['i5-01', 'i5-02'] },
  { id: 'i6-bidah', levelId: 'intermediate', order: 6, title: 'البدعة وضوابطها', description: 'الاتباع وحدّ البدعة', lessonIds: ['i6-01'] },
  // المتقدم
  { id: 'a1-sifat-uluww', levelId: 'advanced', order: 1, title: 'مسائل الصفات والعلو', description: 'من شرح الطحاوية ومعارج القبول', lessonIds: [] },
  { id: 'a2-qada-qadar', levelId: 'advanced', order: 2, title: 'مسائل القضاء والقدر', description: 'تفصيل وردود', lessonIds: [] },
  { id: 'a3-shafaa', levelId: 'advanced', order: 3, title: 'الشفاعة', description: 'أنواعها وشروطها', lessonIds: [] },
  { id: 'a4-barzakh-akhira', levelId: 'advanced', order: 4, title: 'البرزخ واليوم الآخر', description: 'من سلسلة الأشقر وشرح الطحاوية', lessonIds: [] },
  { id: 'a5-istidlal', levelId: 'advanced', order: 5, title: 'مناهج الاستدلال', description: 'مصادر التلقي عند أهل السنة', lessonIds: [] },
];
