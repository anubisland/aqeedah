// شاشة الدرس: الأهداف ← العناصر ← المصادر ← زر الاختبار
import React, { useEffect } from 'react';
import { ScrollView, View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getBook, getLesson, getUnit } from '../../data';
import { LessonBlockView } from '../../components/LessonBlockView';
import { ScreenHeader, Card, PrimaryButton, textStyles } from '../../components/ui';
import { Spacing } from '../../constants/theme';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { setLastLesson } = useProgress();
  const lesson = getLesson(id);

  useEffect(() => {
    if (lesson) setLastLesson(lesson.id);
  }, [lesson, setLastLesson]);

  if (!lesson) return <ScreenHeader title="الدرس غير موجود" back />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={lesson.title} subtitle={getUnit(lesson.unitId)?.title} back />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.huge }}>
        {lesson.review.status === 'draft' && (
          <Text style={[textStyles.small, { color: colors.warning, marginBottom: Spacing.md }]}>
            ⚠ مسودة لم تُراجَع علمياً بعد
          </Text>
        )}
        <Card>
          <Text style={[textStyles.title, { color: colors.primary, marginBottom: Spacing.sm }]}>أهداف الدرس</Text>
          {lesson.objectives.map((o, i) => (
            <Text key={i} style={[textStyles.body, { color: colors.text }]}>• {o}</Text>
          ))}
        </Card>

        {lesson.blocks.map((b, i) => (
          <LessonBlockView key={i} block={b} />
        ))}

        <Text style={[textStyles.small, { color: colors.textLight, marginBottom: Spacing.md }]}>
          المصادر: {lesson.sources.map((s) => `${getBook(s.bookId)?.title ?? s.bookId}${s.ref ? ` (${s.ref})` : ''}`).join('، ')}
        </Text>

        <PrimaryButton label={`ابدأ الاختبار (${lesson.questions.length} أسئلة)`} onPress={() => router.push(`/quiz/${lesson.id}`)} />
      </ScrollView>
    </View>
  );
}
