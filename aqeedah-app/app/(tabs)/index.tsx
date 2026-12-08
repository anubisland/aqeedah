// الرئيسية: تابع التعلّم + إنجاز كل مستوى + المراجعة
import React from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { getAllReadyLessonsInOrder, getLesson, getLevelOfLesson, getLevels, getUnit } from '../../data';
import { levelCompletion } from '../../services/levelProgress';
import { Screen, ScreenHeader, Card, ProgressBar, PrimaryButton, textStyles } from '../../components/ui';
import { BorderRadius, Spacing, rtlRow } from '../../constants/theme';

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { isRead, mistakes, storageError, lastLessonId } = useProgress();
  const { lastAudio, resumeLastAudio, playLesson } = useAudio();
  // آخر درس فُتح، وإلا فأول درس في المستوى التأسيسي
  const last = lastLessonId ? getLesson(lastLessonId) : undefined;
  const next = last ?? getAllReadyLessonsInOrder()[0];
  const nextLevel = next ? getLevelOfLesson(next.id) : undefined;
  const lastAudioLesson = lastAudio ? getLesson(lastAudio.lessonId) : undefined;

  return (
    <Screen>
      <ScreenHeader hero title="دروس في العقيدة والتوحيد" subtitle="على منهج أهل السنة والجماعة" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>
        {!!storageError && (
          <Card style={{ backgroundColor: colors.warningLight, borderColor: colors.warning }}>
            <Text style={[textStyles.body, { color: colors.text }]}>{storageError}</Text>
          </Card>
        )}
        <Card>
          <Text style={[textStyles.small, { color: colors.textLight }]}>{last ? 'أكمل من حيث توقفت' : 'ابدأ القراءة'}</Text>
          {next && (
            <>
              <Text style={[textStyles.title, { color: colors.text, marginVertical: Spacing.sm }]}>{next.title}</Text>
              <Text style={[textStyles.small, { color: colors.textLight }]}>{nextLevel?.title} · {getUnit(next.unitId)?.title} · مدة الإلقاء نحو {next.estimatedMinutes * 2} دقيقة</Text>
              <PrimaryButton label={last ? 'أكمل' : 'ابدأ'} color={nextLevel?.color} onPress={() => router.push(`/lesson/${next.id}`)} />
              <TouchableOpacity
                onPress={() => (lastAudioLesson ? resumeLastAudio() : playLesson(next.id))}
                style={[styles.listenBtn, { flexDirection: rtlRow, borderColor: nextLevel?.color ?? colors.primary }]}
              >
                <Ionicons name="headset" size={18} color={nextLevel?.color ?? colors.primary} />
                <Text style={[textStyles.small, { color: nextLevel?.color ?? colors.primary, marginStart: Spacing.xs, fontWeight: '700' }]} numberOfLines={1}>
                  {lastAudioLesson ? `أكمل الاستماع: ${lastAudioLesson.title}` : 'استمع للدرس'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </Card>

        {getLevels().map((lv) => {
          const c = levelCompletion(lv.id, isRead);
          return (
            <Card key={lv.id} onPress={() => router.push(`/level/${lv.id}`)} style={isDark ? undefined : { backgroundColor: lv.tint, borderColor: lv.color + '33' }}>
              <View style={{ flexDirection: rtlRow, alignItems: 'center', marginBottom: Spacing.sm }}>
                <Ionicons name={lv.icon as any} size={22} color={lv.color} />
                <Text style={[textStyles.heading, { color: lv.color, marginStart: Spacing.sm, flex: 1 }]}>{lv.title}</Text>
                <Text style={[textStyles.small, { color: colors.textLight }]}>{c.done}/{c.total}</Text>
              </View>
              <ProgressBar value={c.ratio} color={lv.color} />
            </Card>
          );
        })}

        <Card onPress={() => router.push('/practice')}>
          <View style={{ flexDirection: rtlRow, alignItems: 'center' }}>
            <Ionicons name="help-circle" size={24} color="#B7791F" />
            <Text style={[textStyles.heading, styles.flexText, { color: '#B7791F' }]}>اختبر نفسك</Text>
            <Text style={[textStyles.small, { color: colors.textLight }]}>{mistakes.length ? `${mistakes.length} للمراجعة` : 'اختياري'}</Text>
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flexText: { flex: 1, marginStart: Spacing.sm },
  listenBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginTop: Spacing.xs,
  },
});
