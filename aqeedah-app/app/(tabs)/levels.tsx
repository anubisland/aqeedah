// قائمة المستويات الثلاثة
import React from 'react';
import { ScrollView, View, Text } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getLevels } from '../../data';
import { levelCompletion } from '../../services/levelProgress';
import { Screen, ScreenHeader, Card, ProgressBar, textStyles } from '../../components/ui';
import { Spacing } from '../../constants/theme';

export default function LevelsScreen() {
  const { colors, isDark } = useTheme();
  const { isRead } = useProgress();
  return (
    <Screen>
      <ScreenHeader title="الدروس" subtitle="ثلاثة مستويات متدرجة، والدروس كلها مفتوحة" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        {getLevels().map((lv) => {
          const c = levelCompletion(lv.id, isRead);
          return (
            <Card key={lv.id} onPress={() => router.push(`/level/${lv.id}`)} style={{ borderRightWidth: 5, borderRightColor: lv.color, ...(isDark ? null : { backgroundColor: lv.tint }) }}>
              <Text style={[textStyles.heading, { color: lv.color }]}>{lv.order}. {lv.title}</Text>
              <Text style={[textStyles.body, { color: colors.textSecondary, marginVertical: Spacing.sm }]}>{lv.goal}</Text>
              <ProgressBar value={c.ratio} color={lv.color} />
              <Text style={[textStyles.small, { color: colors.textLight, marginTop: Spacing.xs }]}>
                {c.total ? `قرأت ${c.done} من ${c.total} درساً` : 'المحتوى قيد الإعداد'}
              </Text>
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
