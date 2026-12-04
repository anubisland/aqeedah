// أنواع بيانات المحتوى: المستوى ← الوحدة ← الدرس ← العناصر ← الأدلة ← الأسئلة

export type LevelId = 'foundation' | 'intermediate' | 'advanced';

export type ReviewStatus = 'draft' | 'reviewed' | 'approved';

export interface Book {
  id: string;
  title: string;
  author: string;
  level: LevelId;
  shamelaId?: number;
}

export interface SourceRef {
  bookId: string;
  ref?: string; // الموضع: باب، فصل، رقم سؤال
  page?: number; // رقم صفحة الشاملة
}

export type Evidence =
  | { id: string; kind: 'quran'; surah: number; surahName: string; ayahFrom: number; ayahTo?: number; text: string }
  | { id: string; kind: 'hadith'; text: string; collection: string; number?: number; grade?: string; narrator?: string }
  | { id: string; kind: 'athar' | 'ijma'; text: string; attribution: string; source?: string };

export type LessonBlock =
  | { type: 'matn'; bookId: string; text: string }
  | { type: 'explanation'; text: string; basedOn?: string[] }
  | { type: 'definition'; term: string; lughawi?: string; istilahi: string }
  | { type: 'evidence'; evidenceId: string; note?: string }
  | { type: 'note'; kind: 'tanbih' | 'faida' | 'shubha'; text: string }
  | { type: 'summary'; points: string[]; title?: string }; // title مثل «مسائل الباب» حين تكون من كلام المصنف

export type Question =
  | { id: string; type: 'mcq'; prompt: string; options: string[]; answer: number; explanation?: string; evidenceId?: string; source?: SourceRef }
  | { id: string; type: 'true_false'; prompt: string; answer: boolean; explanation?: string; evidenceId?: string; source?: SourceRef };

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  title: string;
  estimatedMinutes: number;
  objectives: string[];
  sources: SourceRef[];
  blocks: LessonBlock[];
  questions: Question[];
  review: { status: ReviewStatus; reviewer?: string; date?: string };
}

export interface Unit {
  id: string;
  levelId: LevelId;
  order: number;
  title: string;
  description: string;
  lessonIds: string[]; // الدروس المخطّطة (قد لا يكون محتواها جاهزاً بعد)
  plannedTitles?: Record<string, string>; // عناوين الدروس التي لم تُكتب بعد
}

export interface Level {
  id: LevelId;
  order: number;
  title: string;
  goal: string;
  color: string;
  tint: string; // خلفية هادئة لبطاقات المستوى في الوضع النهاري
  icon: string;
  unitIds: string[];
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  source?: SourceRef;
}
