// اختبار ما بعد الدرس: سؤال تلو سؤال، ثم النتيجة والدرس التالي
import React, { useState } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { PASS_SCORE, useProgress } from '../../context/ProgressContext';
import { getLesson, getNextLesson } from '../../data';
import { QuestionView, correctIndex } from '../../components/QuestionView';
import { ScreenHeader, Card, PrimaryButton, ProgressBar, textStyles } from '../../components/ui';
import { Spacing } from '../../constants/theme';

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { recordQuiz } = useProgress();
  const lesson = getLesson(id);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => lesson?.questions.map(() => null) ?? []);
  const [finished, setFinished] = useState(false);

  if (!lesson) return <ScreenHeader title="الاختبار غير موجود" back />;
  const qs = lesson.questions;
  const q = qs[index];

  const finish = () => {
    const right = qs.filter((qq, i) => answers[i] === correctIndex(qq));
    const wrong = qs.filter((qq, i) => answers[i] !== correctIndex(qq));
    recordQuiz(lesson.id, right.length / qs.length, wrong.map((x) => x.id), right.map((x) => x.id));
    setFinished(true);
  };

  if (finished) {
    const score = qs.filter((qq, i) => answers[i] === correctIndex(qq)).length / qs.length;
    const passed = score >= PASS_SCORE;
    const next = getNextLesson(lesson.id);
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScreenHeader title="نتيجة الاختبار" subtitle={lesson.title} back />
        <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
          <Card>
            <Text style={[textStyles.title, { color: passed ? colors.success : colors.error, fontSize: 30, textAlign: 'center' }]}>
              {Math.round(score * 100)}٪
            </Text>
            <Text style={[textStyles.body, { color: colors.text, textAlign: 'center' }]}>
              {passed ? 'أحسنت! اجتزت الدرس، وفتح لك الدرس التالي.' : `تحتاج ${Math.round(PASS_SCORE * 100)}٪ للاجتياز. راجع الدرس وأعد المحاولة.`}
            </Text>
          </Card>
          {passed && next && <PrimaryButton label={`الدرس التالي: ${next.title}`} onPress={() => router.replace(`/lesson/${next.id}`)} />}
          {!passed && <PrimaryButton label="مراجعة الدرس" onPress={() => router.replace(`/lesson/${lesson.id}`)} />}
          <PrimaryButton label="الرئيسية" color={colors.textLight} onPress={() => router.replace('/')} />
        </ScrollView>
      </View>
    );
  }

  const chosen = answers[index];
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={`السؤال ${index + 1} من ${qs.length}`} subtitle={lesson.title} back />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        <ProgressBar value={(index + (chosen !== null ? 1 : 0)) / qs.length} />
        <View style={{ height: Spacing.lg }} />
        <QuestionView key={q.id} q={q} chosen={chosen} onChoose={(i) => setAnswers((a) => a.map((v, k) => (k === index ? i : v)))} />
        {chosen !== null && (
          <PrimaryButton
            label={index + 1 < qs.length ? 'التالي' : 'عرض النتيجة'}
            onPress={() => (index + 1 < qs.length ? setIndex(index + 1) : finish())}
          />
        )}
      </ScrollView>
    </View>
  );
}
