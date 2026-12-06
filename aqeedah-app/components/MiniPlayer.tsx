// شريط المشغّل المصغّر فائق النحافة (~44px، أصغر من القائمة السفلية): صف واحد بكل الأزرار + شريط سرعة قابل للفتح
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAudio } from '../context/AudioContext';
import { useTheme } from '../context/ThemeContext';
import { getLesson, getLevelOfLesson } from '../data';
import { BorderRadius, Spacing, rtlRow } from '../constants/theme';

function fmtTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function MiniPlayer({ aboveTabBar = false }: { aboveTabBar?: boolean }) {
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
    increaseRate,
    decreaseRate,
    resetRate,
    canIncreaseRate,
    canDecreaseRate,
    stop,
  } = useAudio();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [showSpeed, setShowSpeed] = useState(false);

  if (!currentLessonId) return null;
  const lesson = getLesson(currentLessonId);
  if (!lesson) return null;

  const accent = getLevelOfLesson(currentLessonId)?.color ?? colors.primary;
  const ratio = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0;
  const hasPrev = queueIndex > 0 || positionMs > 5000;
  const hasNext = queueIndex >= 0 && queueIndex < queue.length - 1;
  const bottomPad = aboveTabBar || Platform.OS === 'web' ? 3 : Math.max(4, insets.bottom);

  const barBg = isDark ? colors.secondaryLight : '#F5ECD7';
  const topBorder = colors.gold;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: barBg,
          borderTopColor: topBorder,
          paddingBottom: bottomPad,
        },
      ]}
    >
      <View style={[styles.progressTrack, { backgroundColor: isDark ? 'rgba(212,175,55,0.2)' : 'rgba(14,94,58,0.14)' }]}>
        <View style={[styles.progressFill, { width: `${ratio * 100}%`, backgroundColor: accent }]} />
      </View>

      {!!error && (
        <Text style={[styles.errorText, { color: colors.error }]} numberOfLines={1}>
          {error}
        </Text>
      )}

      {showSpeed && (
        <View style={[styles.speedDrawer, { flexDirection: rtlRow, borderBottomColor: colors.borderLight }]}>
          <Text style={[styles.speedLabel, { color: colors.textLight }]}>السرعة:</Text>
          <TouchableOpacity
            onPress={decreaseRate}
            disabled={!canDecreaseRate}
            style={[styles.speedBtn, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }, !canDecreaseRate && styles.disabled]}
            accessibilityLabel="تقليل سرعة الصوت"
          >
            <Text style={[styles.speedBtnText, { color: accent }]}>− أبطأ</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={resetRate}
            style={[styles.speedBtn, { borderColor: accent, backgroundColor: colors.surface }]}
            accessibilityLabel="سرعة طبيعية"
          >
            <Text style={[styles.speedBtnText, { color: accent }]}>{rate}×</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={increaseRate}
            disabled={!canIncreaseRate}
            style={[styles.speedBtn, { borderColor: colors.border, backgroundColor: colors.surfaceVariant }, !canIncreaseRate && styles.disabled]}
            accessibilityLabel="زيادة سرعة الصوت"
          >
            <Text style={[styles.speedBtnText, { color: accent }]}>+ أسرع</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* صف واحد فائق النحافة (~40px): العنوان + كل أزرار التحكم */}
      <View style={[styles.row, { flexDirection: rtlRow }]}>
        <TouchableOpacity
          onPress={() => router.push(`/lesson/${currentLessonId}`)}
          style={styles.titleWrap}
          accessibilityLabel={`فتح درس ${lesson.title}`}
        >
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {lesson.title}
          </Text>
          <Text style={[styles.meta, { color: colors.textLight }]} numberOfLines={1}>
            {fmtTime(positionMs)}/{fmtTime(durationMs)}
          </Text>
        </TouchableOpacity>

        {/* اليمين: التالي و +15 ثانية */}
        <TouchableOpacity
          onPress={next}
          disabled={!hasNext}
          style={[styles.iconBtn, !hasNext && styles.disabled]}
          accessibilityLabel="الدرس التالي"
        >
          <Ionicons name="play-skip-forward" size={16} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => seekBy(15000)}
          style={styles.seekBtn}
          accessibilityLabel="تقديم 15 ثانية"
        >
          <Ionicons name="play-forward" size={14} color={colors.text} />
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
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={15} color="#FFF" />
          )}
        </TouchableOpacity>

        {/* الشمال: -15 ثانية والسابق */}
        <TouchableOpacity
          onPress={() => seekBy(-15000)}
          style={styles.seekBtn}
          accessibilityLabel="ترجيع 15 ثانية"
        >
          <Text style={[styles.seekLabel, { color: colors.textLight }]}>15</Text>
          <Ionicons name="play-back" size={14} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={prev}
          disabled={!hasPrev}
          style={[styles.iconBtn, !hasPrev && styles.disabled]}
          accessibilityLabel="الدرس السابق"
        >
          <Ionicons name="play-skip-back" size={16} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowSpeed((v) => !v)}
            style={[
              styles.ratePill,
              {
                backgroundColor: showSpeed ? accent : colors.surface,
                borderColor: showSpeed ? accent : colors.gold,
              },
            ]}
          accessibilityLabel="التحكم في سرعة الصوت"
        >
          <Text style={[styles.rateText, { color: showSpeed ? '#FFF' : accent }]}>{rate}×</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={stop} style={styles.closeBtn} accessibilityLabel="إغلاق المشغّل">
          <Ionicons name="close" size={15} color={colors.textLight} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1.5,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  progressTrack: {
    height: 2,
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  errorText: {
    fontSize: 10,
    paddingHorizontal: Spacing.sm,
    paddingTop: 2,
  },
  speedDrawer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    gap: 6,
  },
  speedLabel: {
    fontSize: 11,
  },
  speedBtn: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  speedBtnText: {
    fontSize: 11,
    fontWeight: '700',
  },
  row: {
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingTop: 4,
    gap: 3,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
  },
  meta: {
    fontSize: 9,
    lineHeight: 11,
  },
  playBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seekBtn: {
    paddingHorizontal: 2,
    paddingVertical: 3,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 1,
  },
  closeBtn: {
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seekLabel: {
    fontSize: 9,
    fontWeight: '700',
  },
  ratePill: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  rateText: {
    fontSize: 10,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.3,
  },
});
