// اختبار اختياري: لدرس أو وحدة أو مستوى أو أسئلة عشوائية أو للأخطاء. لا يقفل شيئاً.
import React, { useState } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { buildQuizSet, lessonOfSet } from '../../services/quizSets';
import { QuestionView, correctIndex } from '../../components/QuestionView';
import { Screen, ScreenHeader, Card, PrimaryButton, ProgressBar, textStyles } from '../../components/ui';
import { Spacing } from '../../constants/theme';

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const setId = decodeURIComponent(id ?? '');
  const { colors } = useTheme();
  const { mistakes, answerReview } = useProgress();
  // يُبنى مرة واحدة عند فتح الشاشة، حتى لا تتغيّر الأسئلة العشوائية أثناء الحل
  const [set] = useState(() => buildQuizSet(setId, mistakes));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => set?.questions.map(() => null) ?? []);
  const [finished, setFinished] = useState(false);

  if (!set) return <ScreenHeader title="الاختبار غير موجود" back />;
  const qs = set.questions;

  if (qs.length === 0) {
    return (
      <Screen>
        <ScreenHeader title={set.title} back color={set.color} />
        <View style={{ padding: Spacing.lg }}>
          <Card>
            <Text style={[textStyles.body, { color: colors.text }]}>لا توجد أسئلة هنا بعد.</Text>
          </Card>
        </View>
      </Screen>
    );
  }

  const finish = () => {
    qs.forEach((q, i) => answerReview(q.id, answers[i] === correctIndex(q)));
    setFinished(true);
  };

  if (finished) {
    const right = qs.filter((q, i) => answers[i] === correctIndex(q)).length;
    const lessonId = lessonOfSet(setId);
    return (
      <Screen>
        <ScreenHeader title="النتيجة" subtitle={set.title} back color={set.color} />
        <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
          <Card>
            <Text style={[textStyles.title, { color: colors.primary, fontSize: 30, textAlign: 'center' }]}>
              {right} من {qs.length}
            </Text>
            <Text style={[textStyles.body, { color: colors.text, textAlign: 'center' }]}>
              {right === qs.length ? 'أحسنت، أجبت عن الأسئلة كلها إجابة صحيحة.' : 'الأسئلة التي أخطأت فيها حُفظت في «مراجعة أخطائي».'}
            </Text>
          </Card>
          {lessonId && <PrimaryButton label="العودة إلى الدرس" onPress={() => router.replace(`/lesson/${lessonId}`)} />}
          <PrimaryButton label="اختبر نفسك" color={colors.textLight} onPress={() => router.replace('/practice')} />
        </ScrollView>
      </Screen>
    );
  }

  const chosen = answers[index];
  return (
    <Screen>
      <ScreenHeader title={`السؤال ${index + 1} من ${qs.length}`} subtitle={set.title} back color={set.color} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        <ProgressBar value={(index + (chosen !== null ? 1 : 0)) / qs.length} color={set.color} />
        <View style={{ height: Spacing.lg }} />
        <QuestionView key={qs[index].id} q={qs[index]} chosen={chosen} onChoose={(i) => setAnswers((a) => a.map((v, k) => (k === index ? i : v)))} />
        {chosen !== null && (
          <PrimaryButton
            label={index + 1 < qs.length ? 'التالي' : 'عرض النتيجة'}
            onPress={() => (index + 1 < qs.length ? setIndex(index + 1) : finish())}
          />
        )}
      </ScrollView>
    </Screen>
  );
}
