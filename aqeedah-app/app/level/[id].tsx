// خريطة المستوى: الوحدات ودروسها مع تشغيل صوتي للمستوى أو الوحدة أو الدرس وتنزيل بدون إنترنت
import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { getLevel, getUnitsOfLevel, getLesson, getReadyLessonsOfUnit } from '../../data';
import { Screen, ScreenHeader, Card, textStyles } from '../../components/ui';
import { BorderRadius, Spacing, rtlRow } from '../../constants/theme';

export default function LevelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();
  const { isRead } = useProgress();
  const {
    currentLessonId,
    isPlaying,
    playLevel,
    playUnit,
    togglePlayPause,
    offlineSupported,
    downloadedIds,
    downloading,
    downloadBatch,
    cancelDownload,
  } = useAudio();

  const level = getLevel(id);
  if (!level) return <ScreenHeader title="المستوى غير موجود" back />;

  const units = getUnitsOfLevel(level.id);
  const allLevelLessonIds = units.flatMap((u) => getReadyLessonsOfUnit(u.id).map((l) => l.id));
  const levelDownloadedCount = allLevelLessonIds.filter((lid) => downloadedIds.has(lid)).length;

  return (
    <Screen>
      <ScreenHeader title={level.title} subtitle={level.goal} back color={level.color} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>
        <View style={[styles.levelActions, { flexDirection: rtlRow }]}>
          <TouchableOpacity
            onPress={() => playLevel(level.id)}
            style={[styles.actionBtn, { flexDirection: rtlRow, backgroundColor: level.color }]}
          >
            <Ionicons name="headset" size={18} color="#FFF" />
            <Text style={[textStyles.small, { color: '#FFF', marginStart: Spacing.xs, fontWeight: '700' }]}>
              استمع للمستوى ({allLevelLessonIds.length})
            </Text>
          </TouchableOpacity>

          {offlineSupported && (
            <TouchableOpacity
              disabled={!!downloading && downloading.label !== level.title}
              onPress={() =>
                downloading?.label === level.title
                  ? cancelDownload()
                  : downloadBatch(allLevelLessonIds, level.title)
              }
              style={[
                styles.actionBtn,
                {
                  flexDirection: rtlRow,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: level.color,
                  opacity: downloading && downloading.label !== level.title ? 0.5 : 1,
                },
              ]}
            >
              <Ionicons
                name={
                  downloading?.label === level.title
                    ? 'close-circle-outline'
                    : levelDownloadedCount === allLevelLessonIds.length
                      ? 'checkmark-done'
                      : 'cloud-download-outline'
                }
                size={18}
                color={level.color}
              />
              <Text style={[textStyles.small, { color: level.color, marginStart: Spacing.xs }]}>
                {downloading?.label === level.title
                  ? `جارٍ التنزيل ${downloading.done}/${downloading.total}`
                  : levelDownloadedCount === allLevelLessonIds.length
                    ? 'محفوظ بدون نت'
                    : `تنزيل (${levelDownloadedCount}/${allLevelLessonIds.length})`}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {units.map((unit) => {
          const unitIds = getReadyLessonsOfUnit(unit.id).map((l) => l.id);
          const unitDownloaded = unitIds.filter((lid) => downloadedIds.has(lid)).length;
          return (
            <Card key={unit.id} style={isDark ? undefined : { backgroundColor: level.tint, borderColor: level.color + '33' }}>
              <View style={[styles.unitHeader, { flexDirection: rtlRow }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[textStyles.title, { color: colors.text }]}>{unit.order}. {unit.title}</Text>
                  <Text style={[textStyles.small, { color: colors.textLight, marginBottom: Spacing.sm }]}>{unit.description}</Text>
                </View>
                {unitIds.length > 0 && (
                  <View style={{ flexDirection: rtlRow, alignItems: 'center', gap: Spacing.xs }}>
                    <TouchableOpacity
                      onPress={() => playUnit(unit.id)}
                      style={[styles.unitBtn, { borderColor: level.color, backgroundColor: colors.surface }]}
                      accessibilityLabel={`استمع لوحدة ${unit.title}`}
                    >
                      <Ionicons name="play" size={15} color={level.color} />
                    </TouchableOpacity>
                    {offlineSupported && (
                      <TouchableOpacity
                        disabled={!!downloading || unitDownloaded === unitIds.length}
                        onPress={() => downloadBatch(unitIds, unit.title)}
                        style={[styles.unitBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
                        accessibilityLabel={`تنزيل وحدة ${unit.title}`}
                      >
                        <Ionicons
                          name={unitDownloaded === unitIds.length ? 'checkmark-done' : 'cloud-download-outline'}
                          size={15}
                          color={unitDownloaded === unitIds.length ? colors.success : colors.textSecondary}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>

              {unit.lessonIds.length === 0 && <Text style={[textStyles.small, { color: colors.warning }]}>دروس هذه الوحدة قيد الإعداد</Text>}
              {unit.lessonIds.map((lid, i) => {
                const lesson = getLesson(lid);
                const read = isRead(lid);
                const open = !!lesson;
                const isCurrent = currentLessonId === lid;
                const icon = !lesson ? 'time-outline' : read ? 'checkmark-circle' : 'book-outline';
                const tint = read ? colors.success : open ? level.color : colors.textLight;
                const isDl = downloadedIds.has(lid);
                return (
                  <View
                    key={lid}
                    style={[styles.row, { flexDirection: rtlRow, borderTopColor: colors.borderLight }]}
                  >
                    <TouchableOpacity
                      disabled={!open}
                      onPress={() => router.push(`/lesson/${lid}`)}
                      style={{ flex: 1, flexDirection: rtlRow, alignItems: 'center' }}
                    >
                      <Ionicons name={icon as any} size={22} color={tint} />
                      <Text style={[textStyles.body, { color: open ? colors.text : colors.textLight, flex: 1, marginStart: Spacing.sm }]}>
                        {lesson ? lesson.title : `${unit.plannedTitles?.[lid] ?? `الدرس ${i + 1}`} — قيد الإعداد`}
                      </Text>
                    </TouchableOpacity>
                    {open && (
                      <TouchableOpacity
                        onPress={() => (isCurrent ? togglePlayPause() : playUnit(unit.id, lid))}
                        style={[styles.lessonPlayBtn, isCurrent && { backgroundColor: level.color + '22' }]}
                        accessibilityLabel={`استمع لدرس ${lesson.title}`}
                      >
                        <Ionicons
                          name={isCurrent && isPlaying ? 'pause' : isDl ? 'volume-high' : 'headset-outline'}
                          size={19}
                          color={isCurrent ? level.color : isDl ? colors.success : colors.textSecondary}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  levelActions: { gap: Spacing.sm, marginBottom: Spacing.md, flexWrap: 'wrap' },
  actionBtn: { alignItems: 'center', paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full },
  unitHeader: { alignItems: 'flex-start', gap: Spacing.xs },
  unitBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  row: { alignItems: 'center', paddingVertical: Spacing.sm, borderTopWidth: 1 },
  lessonPlayBtn: { padding: 6, borderRadius: BorderRadius.full, marginStart: Spacing.xs },
});
