// الإعدادات: الوضع الليلي، حجم الخط، المصادر، إعادة ضبط التقدّم
import React from 'react';
import { ScrollView, View, Text, Switch, TouchableOpacity, Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { getAllReadyLessonsInOrder } from '../../data';
import { FONT_SCALES, setFontScale, useFontScale } from '../../services/fontScale';
import { Screen, ScreenHeader, Card, PrimaryButton, textStyles } from '../../components/ui';
import { BorderRadius, Spacing, rtlRow } from '../../constants/theme';

const APP_VERSION = '1.8.0';

export default function MoreScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { resetProgress } = useProgress();
  const { autoAdvance, toggleAutoAdvance, offlineSupported, downloadedIds, downloadedBytes, downloading, downloadBatch, cancelDownload, clearDownloads } = useAudio();
  const scale = useFontScale();
  const allLessonIds = getAllReadyLessonsInOrder().map((l) => l.id);
  const downloadedMb = (downloadedBytes / 1e6).toFixed(1);

  const confirmReset = () => {
    const msg = 'سيُحذف تقدّمك ونتائج اختباراتك من هذا الجهاز. هل أنت متأكد؟';
    if (Platform.OS === 'web') {
      if (window.confirm(msg)) resetProgress();
      return;
    }
    Alert.alert('إعادة ضبط التقدّم', msg, [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: resetProgress },
    ]);
  };

  return (
    <Screen>
      <ScreenHeader title="الإعدادات" />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>
        <Card>
          <View style={{ flexDirection: rtlRow, alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={[textStyles.title, { color: colors.text }]}>الوضع الليلي</Text>
            <Switch value={isDark} onValueChange={toggleTheme} />
          </View>
        </Card>
        <Card>
          <View style={{ flexDirection: rtlRow, alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, marginEnd: Spacing.sm }}>
              <Text style={[textStyles.title, { color: colors.text }]}>الانتقال التلقائي للدرس التالي</Text>
              <Text style={[textStyles.small, { color: colors.textLight }]}>إيقافها يتيح لك حلّ التمرين بهدوء بعد انتهاء الدرس</Text>
            </View>
            <Switch value={autoAdvance} onValueChange={toggleAutoAdvance} />
          </View>
        </Card>
        <Card>
          <Text style={[textStyles.title, { color: colors.text, marginBottom: Spacing.sm }]}>حجم الخط</Text>
          <View style={{ flexDirection: rtlRow, flexWrap: 'wrap', gap: Spacing.sm }}>
            {FONT_SCALES.map((f) => (
              <TouchableOpacity
                key={f.id}
                onPress={() => setFontScale(f.value)}
                style={{ paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: scale === f.value ? colors.primary : colors.surfaceVariant }}
              >
                <Text style={[textStyles.small, { color: scale === f.value ? '#FFF' : colors.text }]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
        {offlineSupported && (
          <Card>
            <Text style={[textStyles.title, { color: colors.text, marginBottom: Spacing.xs }]}>
              الاستماع بدون إنترنت
            </Text>
            <Text style={[textStyles.small, { color: colors.textLight, marginBottom: Spacing.sm }]}>
              المحفوظ على جهازك: {downloadedIds.size} من {allLessonIds.length} درساً ({downloadedMb} ميجا)
            </Text>
            {downloading ? (
              <PrimaryButton
                label={`إيقاف التنزيل (${downloading.done}/${downloading.total})`}
                color={colors.warning}
                onPress={cancelDownload}
              />
            ) : downloadedIds.size < allLessonIds.length ? (
              <PrimaryButton
                label={`تنزيل كل الدروس (${allLessonIds.length - downloadedIds.size} متبقٍ)`}
                color={colors.primary}
                onPress={() => downloadBatch(allLessonIds, 'المنهج كاملاً')}
              />
            ) : (
              <Text style={[textStyles.small, { color: colors.success, marginBottom: Spacing.sm }]}>
                ✓ كل الدروس محفوظة للاستماع بدون إنترنت
              </Text>
            )}
            {downloadedIds.size > 0 && !downloading && (
              <TouchableOpacity onPress={clearDownloads} style={{ paddingVertical: Spacing.xs }}>
                <Text style={[textStyles.small, { color: colors.error, textAlign: 'center' }]}>
                  حذف الصوتيات المحفوظة لتوفير المساحة
                </Text>
              </TouchableOpacity>
            )}
          </Card>
        )}
        <Card onPress={() => router.push('/sources')}>
          <Text style={[textStyles.title, { color: colors.text }]}>المصادر وتوثيقها</Text>
          <Text style={[textStyles.small, { color: colors.textLight }]}>الكتب التي أُخذ منها التطبيق، وطريقة النقل من كل كتاب</Text>
        </Card>
        <PrimaryButton label="إعادة ضبط التقدّم" color={colors.error} onPress={confirmReset} />
        <Text style={[textStyles.small, { color: colors.textLight, textAlign: 'center', marginTop: Spacing.lg }]}>
          دروس في العقيدة والتوحيد — الإصدار {APP_VERSION} — Anubisland
        </Text>
      </ScrollView>
    </Screen>
  );
}
