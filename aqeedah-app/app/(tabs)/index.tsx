// الرئيسية: تابع التعلّم + إنجاز كل مستوى + المراجعة
import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getLevels, getUnit } from '../../data';
import { levelCompletion, nextLessonToStudy } from '../../services/levelProgress';
import { ScreenHeader, Card, ProgressBar, PrimaryButton, textStyles } from '../../components/ui';
import { Spacing, rtlRow } from '../../constants/theme';

const HEADER_ICON = require('../../assets/images/header-icon-256.png');

export default function HomeScreen() {
  const { colors } = useTheme();
  const { isPassed, mistakes, storageError } = useProgress();
  const next = nextLessonToStudy(isPassed);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="دروس في العقيدة والتوحيد" subtitle="على منهج أهل السنة والجماعة" icon={HEADER_ICON} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        {!!storageError && (
          <Card style={{ backgroundColor: colors.warningLight, borderColor: colors.warning }}>
            <Text style={[textStyles.body, { color: colors.text }]}>{storageError}</Text>
          </Card>
        )}
        <Card>
          <Text style={[textStyles.small, { color: colors.textLight }]}>{next ? 'تابع التعلّم' : 'أتممت الدروس المتاحة'}</Text>
          {next && (
            <>
              <Text style={[textStyles.title, { color: colors.text, marginVertical: Spacing.sm }]}>{next.title}</Text>
              <Text style={[textStyles.small, { color: colors.textLight }]}>{getUnit(next.unitId)?.title} · {next.estimatedMinutes} دقائق</Text>
              <PrimaryButton label="ابدأ الدرس" onPress={() => router.push(`/lesson/${next.id}`)} />
            </>
          )}
        </Card>

        {getLevels().map((lv) => {
          const c = levelCompletion(lv.id, isPassed);
          return (
            <Card key={lv.id} onPress={() => router.push(`/level/${lv.id}`)}>
              <View style={{ flexDirection: rtlRow, alignItems: 'center', marginBottom: Spacing.sm }}>
                <Ionicons name={lv.icon as any} size={22} color={lv.color} />
                <Text style={[textStyles.title, { color: colors.text, marginStart: Spacing.sm, flex: 1 }]}>{lv.title}</Text>
                <Text style={[textStyles.small, { color: colors.textLight }]}>{c.done}/{c.total}</Text>
              </View>
              <ProgressBar value={c.ratio} color={lv.color} />
            </Card>
          );
        })}

        <Card onPress={() => router.push('/review')}>
          <View style={{ flexDirection: rtlRow, alignItems: 'center' }}>
            <Ionicons name="refresh-circle" size={24} color="#B7791F" />
            <Text style={[textStyles.title, styles.flexText, { color: colors.text }]}>مراجعة الأخطاء</Text>
            <Text style={[textStyles.small, { color: colors.textLight }]}>{mistakes.length} سؤال</Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({ flexText: { flex: 1, marginStart: Spacing.sm } });
