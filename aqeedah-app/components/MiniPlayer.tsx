// شريط المشغّل المصغّر الثابت في أسفل التطبيق: يظهر عند تشغيل أي درس ويعمل في كل الشاشات
import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudio } from '../context/AudioContext';
import { useTheme } from '../context/ThemeContext';
import { getLesson, getLevelOfLesson } from '../data';
import { BorderRadius, Spacing, rtlRow } from '../constants/theme';
import { textStyles } from './ui';

function fmtTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function MiniPlayer() {
  const {
    currentLessonId,
    queue,
    queueIndex,
    isPlaying,
    isLoading,
    positionMs,
    durationMs,
    rate,
    error,
    togglePlayPause,
    next,
    prev,
    seekBy,
    cycleRate,
    stop,
  } = useAudio();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  if (!currentLessonId) return null;
  const lesson = getLesson(currentLessonId);
  if (!lesson) return null;

  const accent = getLevelOfLesson(currentLessonId)?.color ?? colors.primary;
  const ratio = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0;
  const hasPrev = queueIndex > 0 || positionMs > 5000;
  const hasNext = queueIndex >= 0 && queueIndex < queue.length - 1;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderTopColor: accent,
          paddingBottom: Platform.OS === 'web' ? Spacing.sm : Math.max(Spacing.sm, insets.bottom),
        },
      ]}
    >
      <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
        <View style={[styles.progressFill, { width: `${ratio * 100}%`, backgroundColor: accent }]} />
      </View>

      {!!error && (
        <Text style={[textStyles.small, { color: colors.error, paddingHorizontal: Spacing.md, paddingTop: 4 }]} numberOfLines={2}>
          {error}
        </Text>
      )}

      <View style={[styles.topRow, { flexDirection: rtlRow }]}>
        <TouchableOpacity
          onPress={() => router.push(`/lesson/${currentLessonId}`)}
          style={{ flex: 1 }}
          accessibilityLabel={`فتح درس ${lesson.title}`}
        >
          <Text style={[textStyles.small, { color: colors.text, fontWeight: '700' }]} numberOfLines={1}>
            {lesson.title}
          </Text>
          <Text style={[styles.meta, { color: colors.textLight }]} numberOfLines={1}>
            {fmtTime(positionMs)} / {fmtTime(durationMs)}
            {queue.length > 1 ? ` · ${queueIndex + 1} من ${queue.length}` : ''}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={cycleRate}
          style={[styles.ratePill, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}
          accessibilityLabel="تغيير سرعة الصوت"
        >
          <Text style={[styles.rateText, { color: accent }]}>{rate}×</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={stop} style={styles.iconBtn} accessibilityLabel="إغلاق المشغّل">
          <Ionicons name="close" size={20} color={colors.textLight} />
        </TouchableOpacity>
      </View>

      <View style={[styles.controlsRow, { flexDirection: rtlRow }]}>
        <TouchableOpacity
          onPress={prev}
          disabled={!hasPrev}
          style={[styles.iconBtn, !hasPrev && styles.disabled]}
          accessibilityLabel="الدرس السابق"
        >
          <Ionicons name="play-skip-forward" size={22} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => seekBy(-15000)} style={styles.iconBtn} accessibilityLabel="ترجيع 15 ثانية">
          <Ionicons name="play-back" size={20} color={colors.text} />
          <Text style={[styles.seekLabel, { color: colors.textLight }]}>15</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={togglePlayPause}
          style={[styles.playBtn, { backgroundColor: accent }]}
          accessibilityLabel={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#FFF" />
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => seekBy(15000)} style={styles.iconBtn} accessibilityLabel="تقديم 15 ثانية">
          <Ionicons name="play-forward" size={20} color={colors.text} />
          <Text style={[styles.seekLabel, { color: colors.textLight }]}>15</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={next}
          disabled={!hasNext}
          style={[styles.iconBtn, !hasNext && styles.disabled]}
          accessibilityLabel="الدرس التالي"
        >
          <Ionicons name="play-skip-back" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 2,
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  progressTrack: {
    height: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  topRow: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
    gap: Spacing.xs,
  },
  meta: {
    fontSize: 12,
  },
  controlsRow: {
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.xs,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  seekLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  ratePill: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  rateText: {
    fontSize: 12,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.3,
  },
});
