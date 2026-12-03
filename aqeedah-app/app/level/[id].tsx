// خريطة المستوى: الوحدات ودروسها مع حالة كل درس (مجتاز / مفتوح / مقفل / قيد الإعداد)
import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getLevel, getUnitsOfLevel, getLesson } from '../../data';
import { isLessonUnlocked } from '../../services/levelProgress';
import { ScreenHeader, Card, textStyles } from '../../components/ui';
import { Spacing, rtlRow } from '../../constants/theme';

export default function LevelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { isPassed } = useProgress();
  const level = getLevel(id);
  if (!level) return <ScreenHeader title="المستوى غير موجود" back />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title={level.title} subtitle={level.goal} back color={level.color} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        {getUnitsOfLevel(level.id).map((unit) => (
          <Card key={unit.id}>
            <Text style={[textStyles.title, { color: colors.text }]}>{unit.order}. {unit.title}</Text>
            <Text style={[textStyles.small, { color: colors.textLight, marginBottom: Spacing.sm }]}>{unit.description}</Text>
            {unit.lessonIds.length === 0 && <Text style={[textStyles.small, { color: colors.warning }]}>دروس هذه الوحدة قيد الإعداد</Text>}
            {unit.lessonIds.map((lid, i) => {
              const lesson = getLesson(lid);
              const passed = isPassed(lid);
              const open = !!lesson && isLessonUnlocked(lid, isPassed);
              const icon = !lesson ? 'time-outline' : passed ? 'checkmark-circle' : open ? 'play-circle' : 'lock-closed';
              const tint = passed ? colors.success : open ? level.color : colors.textLight;
              return (
                <TouchableOpacity
                  key={lid}
                  disabled={!open}
                  onPress={() => router.push(`/lesson/${lid}`)}
                  style={[styles.row, { flexDirection: rtlRow, borderTopColor: colors.borderLight }]}
                >
                  <Ionicons name={icon as any} size={22} color={tint} />
                  <Text style={[textStyles.body, { color: open || passed ? colors.text : colors.textLight, flex: 1, marginStart: Spacing.sm }]}>
                    {lesson ? lesson.title : `الدرس ${i + 1} — قيد الإعداد`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({ row: { alignItems: 'center', paddingVertical: Spacing.sm, borderTopWidth: 1 } });
