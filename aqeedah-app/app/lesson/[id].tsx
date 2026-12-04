// شاشة الدرس: مادة جاهزة للقراءة أو للإلقاء في المسجد. الأسئلة اختيارية في آخره.
import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getBook, getLesson, getNextLesson, getUnit } from '../../data';
import { LessonBlockView } from '../../components/LessonBlockView';
import { Screen, ScreenHeader, Card, PrimaryButton, textStyles } from '../../components/ui';
import { BorderRadius, Spacing, rtlRow } from '../../constants/theme';

const KEEP_AWAKE_TAG = 'lesson-presenting';

/**
 * يُبقي الشاشة مضاءة طوال الإلقاء. المتصفح قد يرفض الطلب (بطارية منخفضة أو تبويب مخفي)،
 * فيبقى الدرس يعمل وإن لم تبقَ الشاشة مضاءة.
 */
function KeepAwake() {
  useEffect(() => {
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch((e) => console.warn('تعذّر إبقاء الشاشة مضاءة:', e));
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, []);
  return null;
}

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { setLastLesson, isRead, setRead } = useProgress();
  const [presenting, setPresenting] = useState(false);
  const lesson = getLesson(id);

  useEffect(() => {
    if (lesson) setLastLesson(lesson.id);
  }, [lesson, setLastLesson]);

  if (!lesson) return <ScreenHeader title="الدرس غير موجود" back />;
  const read = isRead(lesson.id);
  const next = getNextLesson(lesson.id);

  return (
    <Screen>
      {presenting && <KeepAwake />}
      <ScreenHeader title={lesson.title} subtitle={getUnit(lesson.unitId)?.title} back />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.huge }}>
        <View style={[styles.toolbar, { flexDirection: rtlRow }]}>
          <Text style={[textStyles.small, { color: colors.textLight, flex: 1 }]}>
            ⏱ مدة الإلقاء نحو {lesson.estimatedMinutes * 2} دقيقة
          </Text>
          <TouchableOpacity
            accessibilityRole="switch"
            accessibilityState={{ checked: presenting }}
            onPress={() => setPresenting((p) => !p)}
            style={[styles.chip, { flexDirection: rtlRow, backgroundColor: presenting ? colors.primary : colors.surface, borderColor: colors.primary }]}
          >
            <Ionicons name="easel" size={16} color={presenting ? '#FFF' : colors.primary} />
            <Text style={[textStyles.small, { color: presenting ? '#FFF' : colors.primary, marginStart: Spacing.xs }]}>وضع الإلقاء</Text>
          </TouchableOpacity>
        </View>

        {lesson.review.status === 'draft' && !presenting && (
          <Text style={[textStyles.small, { color: colors.warning, marginBottom: Spacing.md }]}>⚠ مسودة لم تُراجَع علمياً بعد</Text>
        )}

        {!presenting && (
          <Card>
            <Text style={[textStyles.title, { color: colors.primary, marginBottom: Spacing.sm }]}>عناصر الدرس</Text>
            {lesson.objectives.map((o, i) => (
              <Text key={i} style={[textStyles.body, { color: colors.text }]}>• {o}</Text>
            ))}
          </Card>
        )}

        {lesson.blocks.map((b, i) => (
          <LessonBlockView key={i} block={b} large={presenting} />
        ))}

        <Text style={[textStyles.small, { color: colors.textLight, marginBottom: Spacing.md }]}>
          المصادر: {lesson.sources.map((s) => `${getBook(s.bookId)?.title ?? s.bookId}${s.ref ? ` (${s.ref})` : ''}`).join('، ')}
        </Text>

        <PrimaryButton
          label={read ? '✓ قرأت هذا الدرس' : 'أتممت قراءة الدرس'}
          color={read ? colors.success : colors.primary}
          onPress={() => setRead(lesson.id, !read)}
        />
        {next && <PrimaryButton label={`الدرس التالي: ${next.title}`} color={colors.primaryDark} onPress={() => router.replace(`/lesson/${next.id}`)} />}
        <TouchableOpacity onPress={() => router.push(`/quiz/${encodeURIComponent(`lesson:${lesson.id}`)}`)} style={styles.quizLink}>
          <Text style={[textStyles.small, { color: colors.primary, textAlign: 'center' }]}>
            اختبر فهمك لهذا الدرس ({lesson.questions.length} أسئلة) — اختياري
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toolbar: { alignItems: 'center', marginBottom: Spacing.md },
  chip: { alignItems: 'center', borderWidth: 1, borderRadius: BorderRadius.full, paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md },
  quizLink: { paddingVertical: Spacing.md },
});
