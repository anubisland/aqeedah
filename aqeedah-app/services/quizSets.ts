// مجموعات أسئلة «اختبر نفسك»: لدرس، أو لوحدة، أو لمستوى، أو عشوائية، أو للأخطاء.
// المعرّف يأتي من مسار الشاشة: lesson:f1-01 | unit:f1-usool | level:foundation | random | mistakes
import { getAllReadyLessonsInOrder, getLesson, getLevel, getLevelOfLesson, getReadyLessonsOfUnit, getUnit, getUnitsOfLevel } from '../data';
import { Question } from '../data/types';

export const RANDOM_COUNT = 10;

export interface QuizSet {
  title: string;
  questions: Question[];
  color?: string; // لون المستوى إن كانت المجموعة من مستوى واحد
}

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const allQuestions = () => getAllReadyLessonsInOrder().flatMap((l) => l.questions);

export function buildQuizSet(setId: string, mistakes: string[]): QuizSet | undefined {
  const [kind, ref] = setId.split(':');
  switch (kind) {
    case 'lesson': {
      const l = getLesson(ref);
      return l && { title: l.title, questions: l.questions, color: getLevelOfLesson(l.id)?.color };
    }
    case 'unit': {
      const u = getUnit(ref);
      return u && { title: `وحدة: ${u.title}`, questions: getReadyLessonsOfUnit(u.id).flatMap((l) => l.questions), color: getLevel(u.levelId)?.color };
    }
    case 'level': {
      const lv = getLevel(ref);
      const qs = lv ? getUnitsOfLevel(lv.id).flatMap((u) => getReadyLessonsOfUnit(u.id).flatMap((l) => l.questions)) : [];
      return lv && { title: lv.title, questions: shuffle(qs).slice(0, 20), color: lv.color };
    }
    case 'random':
      return { title: 'أسئلة عشوائية', questions: shuffle(allQuestions()).slice(0, RANDOM_COUNT) };
    case 'mistakes': {
      const set = new Set(mistakes);
      return { title: 'مراجعة أخطائي', questions: allQuestions().filter((q) => set.has(q.id)) };
    }
  }
  return undefined;
}

/** الدرس الذي ينتمي إليه سؤال — لربط النتيجة بدرسه عند اختبار الدرس وحده. */
export function lessonOfSet(setId: string): string | undefined {
  const [kind, ref] = setId.split(':');
  return kind === 'lesson' ? ref : undefined;
}
