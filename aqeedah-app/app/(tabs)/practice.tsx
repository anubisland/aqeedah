// «اختبر نفسك»: مكان الأسئلة كلها، اختيارياً لمن أراد التحقق من فهمه.
import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getLevels, getReadyLessonsOfUnit, getUnitsOfLevel } from '../../data';
import { RANDOM_COUNT } from '../../services/quizSets';
import { Screen, ScreenHeader, Card, textStyles } from '../../components/ui';
import { Spacing, rtlRow } from '../../constants/theme';

const openSet = (setId: string) => router.push(`/quiz/${encodeURIComponent(setId)}`);

/** strong: صفوف العناوين الرئيسية (العشوائية، والأخطاء، واختبارات المستويات) بخط أثقل من صفوف الوحدات والدروس. */
function Row({ icon, label, hint, onPress, color, strong }: { icon: string; label: string; hint?: string; onPress: () => void; color: string; strong?: boolean }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity onPress={onPress} style={[styles.row, { flexDirection: rtlRow, borderTopColor: colors.borderLight }]}>
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={[strong ? textStyles.title : textStyles.body, { color: strong ? color : colors.text, flex: 1, marginStart: Spacing.sm }]}>{label}</Text>
      {!!hint && <Text style={[textStyles.small, { color: colors.textLight }]}>{hint}</Text>}
    </TouchableOpacity>
  );
}

export default function PracticeScreen() {
  const { colors, isDark } = useTheme();
  const { mistakes } = useProgress();
  const [openUnit, setOpenUnit] = useState<string | null>(null);

  return (
    <Screen>
      <ScreenHeader title="اختبر نفسك" subtitle="أسئلة اختيارية للتحقق من الفهم" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>
        <Card>
          <Row strong icon="shuffle" label="أسئلة عشوائية من كل الدروس" hint={`${RANDOM_COUNT} أسئلة`} color={colors.primary} onPress={() => openSet('random')} />
          <Row
            strong
            icon="refresh-circle"
            label="مراجعة أخطائي"
            hint={`${mistakes.length} سؤال`}
            color="#B7791F"
            onPress={() => openSet('mistakes')}
          />
        </Card>

        {getLevels().map((lv) => {
          const units = getUnitsOfLevel(lv.id).filter((u) => getReadyLessonsOfUnit(u.id).length > 0);
          if (!units.length) return null;
          return (
            <Card key={lv.id} style={isDark ? undefined : { backgroundColor: lv.tint, borderColor: lv.color + '33' }}>
              <Row strong icon="layers" label={`اختبار ${lv.title}`} hint="20 سؤالاً" color={lv.color} onPress={() => openSet(`level:${lv.id}`)} />
              {units.map((u) => {
                const lessons = getReadyLessonsOfUnit(u.id);
                const expanded = openUnit === u.id;
                return (
                  <View key={u.id}>
                    <Row
                      icon={expanded ? 'chevron-down' : 'chevron-back'}
                      label={u.title}
                      hint={`${lessons.reduce((n, l) => n + l.questions.length, 0)} سؤالاً`}
                      color={colors.textLight}
                      onPress={() => setOpenUnit(expanded ? null : u.id)}
                    />
                    {expanded && (
                      <View style={{ paddingStart: Spacing.xl }}>
                        <Row icon="albums" label="أسئلة الوحدة كلها" color={lv.color} onPress={() => openSet(`unit:${u.id}`)} />
                        {lessons.map((l) => (
                          <Row key={l.id} icon="help-circle" label={l.title} hint={`${l.questions.length}`} color={lv.color} onPress={() => openSet(`lesson:${l.id}`)} />
                        ))}
                      </View>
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

const styles = StyleSheet.create({ row: { alignItems: 'center', paddingVertical: Spacing.md, borderTopWidth: 1 } });
