// نقطة الوصول الوحيدة إلى المحتوى
import { BOOKS, LEVELS, UNITS } from './curriculum';
import { Book, Evidence, Lesson, Level, LevelId, Unit } from './types';
import evidenceData from './evidence.json';
import f1_01 from './lessons/f1-01.json';
import f1_02 from './lessons/f1-02.json';
import f1_03 from './lessons/f1-03.json';
import f1_04 from './lessons/f1-04.json';
import f1_05 from './lessons/f1-05.json';
import f1_06 from './lessons/f1-06.json';
import f1_07 from './lessons/f1-07.json';
import f2_01 from './lessons/f2-01.json';
import f2_02 from './lessons/f2-02.json';
import f3_01 from './lessons/f3-01.json';
import f3_02 from './lessons/f3-02.json';
import f3_03 from './lessons/f3-03.json';
import f3_04 from './lessons/f3-04.json';
import f4_01 from './lessons/f4-01.json';
import f4_02 from './lessons/f4-02.json';
import f5_01 from './lessons/f5-01.json';
import f5_02 from './lessons/f5-02.json';
import f5_03 from './lessons/f5-03.json';
import f5_04 from './lessons/f5-04.json';
import f5_05 from './lessons/f5-05.json';
import f5_06 from './lessons/f5-06.json';

import i2_01 from './lessons/i2-01.json';
import i2_02 from './lessons/i2-02.json';
import i2_03 from './lessons/i2-03.json';
import i2_04 from './lessons/i2-04.json';
import i3_01 from './lessons/i3-01.json';
import i4_01 from './lessons/i4-01.json';
import i5_01 from './lessons/i5-01.json';
import i5_02 from './lessons/i5-02.json';
import i6_01 from './lessons/i6-01.json';

import i1_00 from './lessons/i1-00.json';
import i1_01 from './lessons/i1-01.json';
import i1_02 from './lessons/i1-02.json';
import i1_03 from './lessons/i1-03.json';
import i1_04 from './lessons/i1-04.json';
import i1_05 from './lessons/i1-05.json';
import i1_06 from './lessons/i1-06.json';
import i1_07 from './lessons/i1-07.json';
import i1_08 from './lessons/i1-08.json';
import i1_09 from './lessons/i1-09.json';
import i1_10 from './lessons/i1-10.json';
import i1_11 from './lessons/i1-11.json';

// أضف كل درس جديد هنا بعد إنشاء ملفه
const LESSONS = [f1_01, f1_02, f1_03, f1_04, f1_05, f1_06, f1_07, f2_01, f2_02, f3_01, f3_02, f3_03, f3_04, f4_01, f4_02, f5_01, f5_02, f5_03, f5_04, f5_05, f5_06, i1_00, i1_01, i1_02, i1_03, i1_04, i1_05, i1_06, i1_07, i1_08, i1_09, i1_10, i1_11, i2_01, i2_02, i2_03, i2_04, i3_01, i4_01, i5_01, i5_02, i6_01] as unknown as Lesson[];

const lessonMap = new Map(LESSONS.map((l) => [l.id, l]));
const evidenceMap = new Map((evidenceData as Evidence[]).map((e) => [e.id, e]));
const bookMap = new Map(BOOKS.map((b) => [b.id, b]));

export const getLevels = (): Level[] => LEVELS;
export const getLevel = (id: LevelId | string) => LEVELS.find((l) => l.id === id);
export const getUnit = (id: string) => UNITS.find((u) => u.id === id);
export const getUnitsOfLevel = (levelId: string): Unit[] =>
  UNITS.filter((u) => u.levelId === levelId).sort((a, b) => a.order - b.order);
export const getLesson = (id: string) => lessonMap.get(id);
export const isLessonReady = (id: string) => lessonMap.has(id);
export const getEvidence = (id: string) => evidenceMap.get(id);
export const getBook = (id: string): Book | undefined => bookMap.get(id);
export const getBooks = () => BOOKS;

/** المستوى الذي ينتمي إليه الدرس — لتلوين صفحته بلون مستواه. */
export const getLevelOfLesson = (lessonId: string): Level | undefined => {
  const unit = getUnit(lessonMap.get(lessonId)?.unitId ?? '');
  return unit && getLevel(unit.levelId);
};

/** الدروس الجاهزة في وحدة، مرتبة. */
export const getReadyLessonsOfUnit = (unitId: string): Lesson[] =>
  (getUnit(unitId)?.lessonIds ?? []).map((id) => lessonMap.get(id)).filter((l): l is Lesson => !!l);

/** كل الدروس الجاهزة بترتيب المنهج. */
export const getAllReadyLessonsInOrder = (): Lesson[] =>
  LEVELS.flatMap((lv) => getUnitsOfLevel(lv.id).flatMap((u) => getReadyLessonsOfUnit(u.id)));

/** الدرس التالي في ترتيب المنهج بعد درس معيّن. */
export function getNextLesson(lessonId: string): Lesson | undefined {
  const all = getAllReadyLessonsInOrder();
  const i = all.findIndex((l) => l.id === lessonId);
  return i >= 0 ? all[i + 1] : undefined;
}
