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
import i6_02 from './lessons/i6-02.json';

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

import i1_12 from './lessons/i1-12.json';
import i1_13 from './lessons/i1-13.json';
import i1_14 from './lessons/i1-14.json';
import i1_15 from './lessons/i1-15.json';
import i1_16 from './lessons/i1-16.json';
import i1_17 from './lessons/i1-17.json';
import i1_18 from './lessons/i1-18.json';
import i1_19 from './lessons/i1-19.json';
import i1_20 from './lessons/i1-20.json';
import i1_21 from './lessons/i1-21.json';
import i1_22 from './lessons/i1-22.json';
import i1_23 from './lessons/i1-23.json';
import i1_24 from './lessons/i1-24.json';
import i1_25 from './lessons/i1-25.json';
import i1_26 from './lessons/i1-26.json';
import i1_27 from './lessons/i1-27.json';
import i1_28 from './lessons/i1-28.json';
import i1_29 from './lessons/i1-29.json';
import i1_30 from './lessons/i1-30.json';

import i1_31 from './lessons/i1-31.json';
import i1_32 from './lessons/i1-32.json';
import i1_33 from './lessons/i1-33.json';
import i1_34 from './lessons/i1-34.json';
import i1_35 from './lessons/i1-35.json';
import i1_36 from './lessons/i1-36.json';
import i1_37 from './lessons/i1-37.json';
import i1_38 from './lessons/i1-38.json';
import i1_39 from './lessons/i1-39.json';
import i1_40 from './lessons/i1-40.json';
import i1_41 from './lessons/i1-41.json';
import i1_42 from './lessons/i1-42.json';
import i1_43 from './lessons/i1-43.json';
import i1_44 from './lessons/i1-44.json';
import i1_45 from './lessons/i1-45.json';
import i1_46 from './lessons/i1-46.json';
import i1_47 from './lessons/i1-47.json';
import i1_48 from './lessons/i1-48.json';
import i1_49 from './lessons/i1-49.json';
import i1_50 from './lessons/i1-50.json';
import i1_51 from './lessons/i1-51.json';
import i1_52 from './lessons/i1-52.json';
import i1_53 from './lessons/i1-53.json';
import i1_54 from './lessons/i1-54.json';
import i1_55 from './lessons/i1-55.json';
import i1_56 from './lessons/i1-56.json';
import i1_57 from './lessons/i1-57.json';
import i1_58 from './lessons/i1-58.json';
import i1_59 from './lessons/i1-59.json';
import i1_60 from './lessons/i1-60.json';
import i1_61 from './lessons/i1-61.json';
import i1_62 from './lessons/i1-62.json';
import i1_63 from './lessons/i1-63.json';
import i1_64 from './lessons/i1-64.json';
import i1_65 from './lessons/i1-65.json';
import i1_66 from './lessons/i1-66.json';

import a1_01 from './lessons/a1-01.json';
import a1_02 from './lessons/a1-02.json';
import a1_03 from './lessons/a1-03.json';
import a2_01 from './lessons/a2-01.json';
import a3_01 from './lessons/a3-01.json';
import a4_01 from './lessons/a4-01.json';
import a4_02 from './lessons/a4-02.json';
import a5_01 from './lessons/a5-01.json';

import a2_02 from './lessons/a2-02.json';
import a4_03 from './lessons/a4-03.json';
import a4_04 from './lessons/a4-04.json';
import a6_01 from './lessons/a6-01.json';
import a6_02 from './lessons/a6-02.json';
import a7_01 from './lessons/a7-01.json';
import a8_01 from './lessons/a8-01.json';
import a8_02 from './lessons/a8-02.json';

import a9_01 from './lessons/a9-01.json';
import a9_02 from './lessons/a9-02.json';
import a9_03 from './lessons/a9-03.json';
import a9_04 from './lessons/a9-04.json';
import a9_05 from './lessons/a9-05.json';
import a9_06 from './lessons/a9-06.json';
import a9_07 from './lessons/a9-07.json';

// أضف كل درس جديد هنا بعد إنشاء ملفه
const LESSONS = [f1_01, f1_02, f1_03, f1_04, f1_05, f1_06, f1_07, f2_01, f2_02, f3_01, f3_02, f3_03, f3_04, f4_01, f4_02, f5_01, f5_02, f5_03, f5_04, f5_05, f5_06, i1_00, i1_01, i1_02, i1_03, i1_04, i1_05, i1_06, i1_07, i1_08, i1_09, i1_10, i1_11, i1_12, i1_13, i1_14, i1_15, i1_16, i1_17, i1_18, i1_19, i1_20, i1_21, i1_22, i1_23, i1_24, i1_25, i1_26, i1_27, i1_28, i1_29, i1_30, i1_31, i1_32, i1_33, i1_34, i1_35, i1_36, i1_37, i1_38, i1_39, i1_40, i1_41, i1_42, i1_43, i1_44, i1_45, i1_46, i1_47, i1_48, i1_49, i1_50, i1_51, i1_52, i1_53, i1_54, i1_55, i1_56, i1_57, i1_58, i1_59, i1_60, i1_61, i1_62, i1_63, i1_64, i1_65, i1_66, i2_01, i2_02, i2_03, i2_04, i3_01, i4_01, i5_01, i5_02, i6_01, i6_02, a1_01, a1_02, a1_03, a2_01, a3_01, a4_01, a4_02, a5_01, a2_02, a4_03, a4_04, a6_01, a6_02, a7_01, a8_01, a8_02, a9_01, a9_02, a9_03, a9_04, a9_05, a9_06, a9_07] as unknown as Lesson[];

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
