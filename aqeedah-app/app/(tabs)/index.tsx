// الرئيسية: تابع التعلّم + إنجاز كل مستوى + المراجعة
import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getLevels, getUnit } from '../../data';
import { levelCompletion, nextLessonToRead } from '../../services/levelProgress';
import { Screen, ScreenHeader, Card, ProgressBar, PrimaryButton, textStyles } from '../../components/ui';
import { Spacing, rtlRow } from '../../constants/theme';

const HEADER_ICON = require('../../assets/images/header-icon-256.png');

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { isRead, mistakes, storageError } = useProgress();
  const next = nextLessonToRead(isRead);

  return (
    <Screen>
      <ScreenHeader title="دروس في العقيدة والتوحيد" subtitle="على منهج أهل السنة والجماعة" icon={HEADER_ICON} />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        {!!storageError && (
          <Card style={{ backgroundColor: colors.warningLight, borderColor: colors.warning }}>
            <Text style={[textStyles.body, { color: colors.text }]}>{storageError}</Text>
          </Card>
        )}
        <Card>
          <Text style={[textStyles.small, { color: colors.textLight }]}>{next ? 'تابع القراءة' : 'قرأت الدروس المتاحة كلها'}</Text>
          {next && (
            <>
              <Text style={[textStyles.title, { color: colors.text, marginVertical: Spacing.sm }]}>{next.title}</Text>
              <Text style={[textStyles.small, { color: colors.textLight }]}>{getUnit(next.unitId)?.title} · {next.estimatedMinutes} دقائق</Text>
              <PrimaryButton label="ابدأ الدرس" onPress={() => router.push(`/lesson/${next.id}`)} />
            </>
          )}
        </Card>

        {getLevels().map((lv) => {
          const c = levelCompletion(lv.id, isRead);
          return (
            <Card key={lv.id} onPress={() => router.push(`/level/${lv.id}`)} style={isDark ? undefined : { backgroundColor: lv.tint, borderColor: lv.color + '33' }}>
              <View style={{ flexDirection: rtlRow, alignItems: 'center', marginBottom: Spacing.sm }}>
                <Ionicons name={lv.icon as any} size={22} color={lv.color} />
                <Text style={[textStyles.title, { color: colors.text, marginStart: Spacing.sm, flex: 1 }]}>{lv.title}</Text>
                <Text style={[textStyles.small, { color: colors.textLight }]}>{c.done}/{c.total}</Text>
              </View>
              <ProgressBar value={c.ratio} color={lv.color} />
            </Card>
          );
        })}

        <Card onPress={() => router.push('/practice')}>
          <View style={{ flexDirection: rtlRow, alignItems: 'center' }}>
            <Ionicons name="help-circle" size={24} color="#B7791F" />
            <Text style={[textStyles.title, styles.flexText, { color: colors.text }]}>اختبر نفسك</Text>
            <Text style={[textStyles.small, { color: colors.textLight }]}>{mistakes.length ? `${mistakes.length} للمراجعة` : 'اختياري'}</Text>
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({ flexText: { flex: 1, marginStart: Spacing.sm } });
