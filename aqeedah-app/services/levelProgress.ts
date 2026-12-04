// حساب نسب القراءة — منطق بحت بلا واجهة. الدروس كلها مفتوحة؛ التقدّم هنا بمعنى «قرأته».
import { getReadyLessonsOfUnit, getUnitsOfLevel } from '../data';

type IsRead = (lessonId: string) => boolean;

export function levelCompletion(levelId: string, isRead: IsRead) {
  const lessons = getUnitsOfLevel(levelId).flatMap((u) => getReadyLessonsOfUnit(u.id));
  const done = lessons.filter((l) => isRead(l.id)).length;
  return { done, total: lessons.length, ratio: lessons.length ? done / lessons.length : 0 };
}
