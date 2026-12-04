// تقدّم المتعلم: نتائج الاختبارات والأسئلة الخاطئة للمراجعة. يُحفظ على الجهاز فقط.
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'aqeedah_progress_v1';
export const PASS_SCORE = 0.7;

export interface LessonResult {
  bestScore: number; // 0..1
  attempts: number;
  passedAt?: string;
  lastAt: string;
}

interface ProgressState {
  results: Record<string, LessonResult>;
  mistakes: string[]; // معرّفات أسئلة أُخطئ فيها، تُعرض في المراجعة
  readLessons: string[]; // الدروس التي أتمّ قراءتها
  lastLessonId?: string;
}

interface ProgressContextType extends ProgressState {
  loaded: boolean;
  storageError: string | null;
  recordQuiz: (lessonId: string, score: number, wrongIds: string[], rightIds: string[]) => void;
  setLastLesson: (lessonId: string) => void;
  answerReview: (questionId: string, correct: boolean) => void;
  isRead: (lessonId: string) => boolean;
  setRead: (lessonId: string, read: boolean) => void;
  isPassed: (lessonId: string) => boolean;
  resetProgress: () => void;
}

const EMPTY: ProgressState = { results: {}, mistakes: [], readLessons: [] };
const ProgressContext = createContext<ProgressContextType | null>(null);

/** يقبل البيانات المحفوظة فقط إذا كان شكلها صحيحاً؛ وإلا يرمي خطأ. */
function parseSaved(raw: string): ProgressState {
  const data = JSON.parse(raw);
  const ok =
    data && typeof data === 'object' &&
    data.results && typeof data.results === 'object' && !Array.isArray(data.results) &&
    Array.isArray(data.mistakes) && data.mistakes.every((m: unknown) => typeof m === 'string');
  if (!ok) throw new Error('saved progress has an unexpected shape');
  const readLessons = Array.isArray(data.readLessons) ? data.readLessons.filter((x: unknown) => typeof x === 'string') : [];
  return { results: data.results, mistakes: data.mistakes, readLessons, lastLessonId: data.lastLessonId };
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProgressState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  // لا يُكتب شيء قبل قراءة ناجحة، حتى لا يمسح خطأُ قراءةٍ مؤقت التقدّمَ المحفوظ
  const [writable, setWritable] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const dirty = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(async (raw) => {
        if (!raw) return setWritable(true);
        try {
          setState(parseSaved(raw));
          setWritable(true);
        } catch (e) {
          // نحفظ نسخة من البيانات التالفة ثم نبدأ من جديد
          await AsyncStorage.setItem(`${STORAGE_KEY}_corrupt_${Date.now()}`, raw);
          setStorageError('تعذّر قراءة تقدّمك المحفوظ، فبدأنا سجلاً جديداً واحتفظنا بنسخة من القديم.');
          setWritable(true);
        }
      })
      .catch(() => setStorageError('تعذّر الوصول إلى التخزين؛ لن يُحفظ تقدّمك في هذه الجلسة.'))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!writable || !dirty.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      .then(() => setStorageError((e) => (e?.startsWith('لم يُحفظ') ? null : e)))
      .catch(() => setStorageError('لم يُحفظ تقدّمك — تحقّق من مساحة التخزين.'));
  }, [state, writable]);

  const update = useCallback((fn: (s: ProgressState) => ProgressState) => {
    dirty.current = true;
    setState(fn);
  }, []);

  const recordQuiz = useCallback(
    (lessonId: string, score: number, wrongIds: string[], rightIds: string[]) =>
      update((s) => {
        const now = new Date().toISOString();
        const prev = s.results[lessonId];
        const passed = score >= PASS_SCORE;
        const result: LessonResult = {
          bestScore: Math.max(prev?.bestScore ?? 0, score),
          attempts: (prev?.attempts ?? 0) + 1,
          passedAt: prev?.passedAt ?? (passed ? now : undefined),
          lastAt: now,
        };
        const mistakes = new Set(s.mistakes);
        wrongIds.forEach((id) => mistakes.add(id));
        rightIds.forEach((id) => mistakes.delete(id));
        return { ...s, results: { ...s.results, [lessonId]: result }, mistakes: [...mistakes] };
      }),
    [update],
  );

  const setLastLesson = useCallback(
    (lessonId: string) => update((s) => (s.lastLessonId === lessonId ? s : { ...s, lastLessonId: lessonId })),
    [update],
  );

  /** إجابة في شاشة المراجعة: الصواب يُخرج السؤال، والخطأ يؤخّره إلى آخر القائمة. */
  const answerReview = useCallback(
    (questionId: string, correct: boolean) =>
      update((s) => {
        const rest = s.mistakes.filter((id) => id !== questionId);
        return { ...s, mistakes: correct ? rest : [...rest, questionId] };
      }),
    [update],
  );

  const setRead = useCallback(
    (lessonId: string, read: boolean) =>
      update((s) => {
        const rest = s.readLessons.filter((id) => id !== lessonId);
        return { ...s, readLessons: read ? [...rest, lessonId] : rest };
      }),
    [update],
  );
  const isRead = useCallback((lessonId: string) => state.readLessons.includes(lessonId), [state.readLessons]);

  const isPassed = useCallback((lessonId: string) => !!state.results[lessonId]?.passedAt, [state.results]);
  const resetProgress = useCallback(() => update(() => EMPTY), [update]);

  return (
    <ProgressContext.Provider value={{ ...state, loaded, storageError, recordQuiz, setLastLesson, answerReview, isRead, setRead, isPassed, resetProgress }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
