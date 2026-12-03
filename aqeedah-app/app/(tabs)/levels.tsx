// قائمة المستويات الثلاثة
import React from 'react';
import { ScrollView, View, Text } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getLevels } from '../../data';
import { levelCompletion } from '../../services/levelProgress';
import { ScreenHeader, Card, ProgressBar, textStyles } from '../../components/ui';
import { Spacing } from '../../constants/theme';

export default function LevelsScreen() {
  const { colors } = useTheme();
  const { isPassed } = useProgress();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="المستويات" subtitle="ثلاثة مستويات متدرجة" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        {getLevels().map((lv) => {
          const c = levelCompletion(lv.id, isPassed);
          return (
            <Card key={lv.id} onPress={() => router.push(`/level/${lv.id}`)} style={{ borderRightWidth: 5, borderRightColor: lv.color }}>
              <Text style={[textStyles.title, { color: lv.color }]}>{lv.order}. {lv.title}</Text>
              <Text style={[textStyles.body, { color: colors.textSecondary, marginVertical: Spacing.sm }]}>{lv.goal}</Text>
              <ProgressBar value={c.ratio} color={lv.color} />
              <Text style={[textStyles.small, { color: colors.textLight, marginTop: Spacing.xs }]}>
                {c.total ? `${c.done} من ${c.total} درساً` : 'المحتوى قيد الإعداد'}
              </Text>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}
