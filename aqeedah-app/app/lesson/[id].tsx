// شاشة الدرس: مادة جاهزة للقراءة أو للإلقاء في المسجد. الأسئلة اختيارية في آخره.
import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { getBook, getLesson, getLevelOfLesson, getNextLesson, getUnit } from '../../data';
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
  const { colors, isDark } = useTheme();
  const { setLastLesson, isRead, setRead } = useProgress();
  const { currentLessonId, isPlaying, playLesson, togglePlayPause, offlineSupported, downloadedIds, downloading, downloadBatch } = useAudio();
  const [presenting, setPresenting] = useState(false);
  const lesson = getLesson(id);

  useEffect(() => {
    if (lesson) setLastLesson(lesson.id);
  }, [lesson, setLastLesson]);

  if (!lesson) return <ScreenHeader title="الدرس غير موجود" back />;
  const level = getLevelOfLesson(lesson.id);
  const accent = level?.color ?? colors.primary;
  const tint = !isDark && level ? level.tint : undefined;
  const read = isRead(lesson.id);
  const next = getNextLesson(lesson.id);
  const isThisLesson = currentLessonId === lesson.id;
  const isThisPlaying = isThisLesson && isPlaying;
  const isDownloaded = downloadedIds.has(lesson.id);

  const onListenPress = () => {
    if (isThisLesson) {
      togglePlayPause();
    } else {
      playLesson(lesson.id);
    }
  };

  return (
    <Screen>
      {presenting && <KeepAwake />}
      <ScreenHeader title={lesson.title} subtitle={`${level?.title ?? ''} · ${getUnit(lesson.unitId)?.title ?? ''}`} back color={accent} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.huge }}>
        <View style={[styles.toolbar, { flexDirection: rtlRow, flexWrap: 'wrap', gap: Spacing.xs }]}>
          <Text style={[textStyles.small, { color: colors.textLight, flex: 1 }]}>
            ⏱ مدة الإلقاء نحو {lesson.estimatedMinutes * 2} دقيقة
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={onListenPress}
            style={[styles.chip, { flexDirection: rtlRow, backgroundColor: isThisPlaying ? accent : colors.surface, borderColor: accent }]}
          >
            <Ionicons name={isThisPlaying ? 'pause' : 'headset'} size={16} color={isThisPlaying ? '#FFF' : accent} />
            <Text style={[textStyles.small, { color: isThisPlaying ? '#FFF' : accent, marginStart: Spacing.xs }]}>
              {isThisPlaying ? 'إيقاف مؤقت' : 'استمع للدرس'}
            </Text>
          </TouchableOpacity>
          {offlineSupported && !isDownloaded && (
            <TouchableOpacity
              accessibilityRole="button"
              disabled={!!downloading}
              onPress={() => downloadBatch([lesson.id], lesson.title)}
              style={[styles.chip, { flexDirection: rtlRow, backgroundColor: colors.surface, borderColor: colors.border, opacity: downloading ? 0.5 : 1 }]}
            >
              <Ionicons name="cloud-download-outline" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
          {offlineSupported && isDownloaded && (
            <View style={[styles.chip, { flexDirection: rtlRow, backgroundColor: colors.surfaceVariant, borderColor: colors.success }]}>
              <Ionicons name="checkmark-done" size={15} color={colors.success} />
            </View>
          )}
          <TouchableOpacity
            accessibilityRole="switch"
            accessibilityState={{ checked: presenting }}
            onPress={() => setPresenting((p) => !p)}
            style={[styles.chip, { flexDirection: rtlRow, backgroundColor: presenting ? accent : colors.surface, borderColor: accent }]}
          >
            <Ionicons name="easel" size={16} color={presenting ? '#FFF' : accent} />
            <Text style={[textStyles.small, { color: presenting ? '#FFF' : accent, marginStart: Spacing.xs }]}>وضع الإلقاء</Text>
          </TouchableOpacity>
        </View>


        {!presenting && (
          <Card style={tint ? { backgroundColor: tint, borderColor: accent + '33' } : undefined}>
            <Text style={[textStyles.title, { color: accent, marginBottom: Spacing.sm }]}>عناصر الدرس</Text>
            {lesson.objectives.map((o, i) => (
              <Text key={i} style={[textStyles.body, { color: colors.text }]}>• {o}</Text>
            ))}
          </Card>
        )}

        {lesson.blocks.map((b, i) => (
          <LessonBlockView key={i} block={b} large={presenting} accent={accent} tint={tint} />
        ))}

        <Text style={[textStyles.small, { color: colors.textLight, marginBottom: Spacing.md }]}>
          المصادر: {lesson.sources.map((s) => `${getBook(s.bookId)?.title ?? s.bookId}${s.ref ? ` (${s.ref})` : ''}`).join('، ')}
        </Text>

        <PrimaryButton
          label={read ? '✓ قرأت هذا الدرس' : 'أتممت قراءة الدرس'}
          color={read ? colors.success : accent}
          onPress={() => setRead(lesson.id, !read)}
        />
        {next && <PrimaryButton label={`الدرس التالي: ${next.title}`} color={getLevelOfLesson(next.id)?.color ?? accent} onPress={() => router.replace(`/lesson/${next.id}`)} />}
        <TouchableOpacity onPress={() => router.push(`/quiz/${encodeURIComponent(`lesson:${lesson.id}`)}`)} style={styles.quizLink}>
          <Text style={[textStyles.small, { color: accent, textAlign: 'center' }]}>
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
