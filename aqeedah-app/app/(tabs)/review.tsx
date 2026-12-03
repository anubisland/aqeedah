// المراجعة: إعادة الأسئلة التي أخطأ فيها المتعلم. الصواب يُخرج السؤال، والخطأ يؤخّره.
import React, { useMemo, useState } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getAllReadyLessonsInOrder } from '../../data';
import { Question } from '../../data/types';
import { QuestionView, correctIndex } from '../../components/QuestionView';
import { ScreenHeader, Card, PrimaryButton, textStyles } from '../../components/ui';
import { Spacing } from '../../constants/theme';

export default function ReviewScreen() {
  const { colors } = useTheme();
  const { mistakes, answerReview } = useProgress();
  const [chosen, setChosen] = useState<number | null>(null);

  const byId = useMemo(() => {
    const m = new Map<string, Question>();
    for (const l of getAllReadyLessonsInOrder()) for (const q of l.questions) m.set(q.id, q);
    return m;
  }, []);
  const pending = mistakes.filter((id) => byId.has(id));
  const current = pending.length ? byId.get(pending[0]) : undefined;

  const next = () => {
    if (!current || chosen === null) return;
    answerReview(current.id, chosen === correctIndex(current));
    setChosen(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="المراجعة" subtitle={`${pending.length} سؤال للمراجعة`} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        {!current ? (
          <Card>
            <Text style={[textStyles.body, { color: colors.text }]}>
              لا توجد أسئلة للمراجعة. الأسئلة التي تخطئ فيها في الاختبارات تظهر هنا.
            </Text>
          </Card>
        ) : (
          <>
            <QuestionView key={`${current.id}-${pending.length}`} q={current} chosen={chosen} onChoose={setChosen} />
            {chosen !== null && <PrimaryButton label="التالي" onPress={next} />}
          </>
        )}
      </ScrollView>
    </View>
  );
}
