// حساب نسب القراءة — منطق بحت بلا واجهة. الدروس كلها مفتوحة؛ التقدّم هنا بمعنى «قرأته».
import { getReadyLessonsOfUnit, getUnitsOfLevel, getAllReadyLessonsInOrder } from '../data';
import { Lesson } from '../data/types';

type IsRead = (lessonId: string) => boolean;

export function levelCompletion(levelId: string, isRead: IsRead) {
  const lessons = getUnitsOfLevel(levelId).flatMap((u) => getReadyLessonsOfUnit(u.id));
  const done = lessons.filter((l) => isRead(l.id)).length;
  return { done, total: lessons.length, ratio: lessons.length ? done / lessons.length : 0 };
}

/** أول درس لم يُقرأ بعد في ترتيب المنهج — لزر «تابع القراءة». */
export function nextLessonToRead(isRead: IsRead): Lesson | undefined {
  return getAllReadyLessonsInOrder().find((l) => !isRead(l.id));
}
