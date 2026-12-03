// حساب نسب الإنجاز وفتح الدروس — منطق بحت بلا واجهة
import { getReadyLessonsOfUnit, getUnitsOfLevel, getAllReadyLessonsInOrder } from '../data';
import { Lesson } from '../data/types';

type IsPassed = (lessonId: string) => boolean;

export function levelCompletion(levelId: string, isPassed: IsPassed) {
  const lessons = getUnitsOfLevel(levelId).flatMap((u) => getReadyLessonsOfUnit(u.id));
  const done = lessons.filter((l) => isPassed(l.id)).length;
  return { done, total: lessons.length, ratio: lessons.length ? done / lessons.length : 0 };
}

/**
 * الدرس مفتوح إذا كان أول درس جاهز في المنهج، أو اجتاز المتعلم الدرس الذي قبله.
 * التدرّج إلزامي حتى لا يقفز المبتدئ إلى مسائل المستوى المتقدم.
 */
export function isLessonUnlocked(lessonId: string, isPassed: IsPassed): boolean {
  const all = getAllReadyLessonsInOrder();
  const i = all.findIndex((l) => l.id === lessonId);
  if (i <= 0) return i === 0;
  return isPassed(all[i - 1].id);
}

/** أول درس لم يُجتز بعد — لزر «تابع التعلّم». */
export function nextLessonToStudy(isPassed: IsPassed): Lesson | undefined {
  return getAllReadyLessonsInOrder().find((l) => !isPassed(l.id));
}
