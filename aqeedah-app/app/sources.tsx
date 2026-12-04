// توثيق المصادر: منهج النقل، ثم كتب كل مستوى ببيانات نشرها وطريقة استعمالها في التطبيق
import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getLevels } from '../data';
import { CLOSING_NOTE, SOURCES, SOURCE_METHOD, SourceRecord, SourceUse } from '../data/bibliography';
import { Screen, ScreenHeader, Card, textStyles } from '../components/ui';
import { BorderRadius, Spacing, rtlRow } from '../constants/theme';

const USE_COLOR: Record<SourceUse, string> = {
  'نص حرفي': '#0E5E3A',
  'تلخيص بالمعنى': '#1F6F8B',
  'مرجع للمراجعة': '#6B7280',
};

function BookCard({ book, tint }: { book: SourceRecord; tint?: string }) {
  const { colors } = useTheme();
  return (
    <Card style={tint ? { backgroundColor: tint } : undefined}>
      <Text style={[textStyles.title, { color: colors.text }]}>{book.title}</Text>
      <View style={[styles.chip, { backgroundColor: USE_COLOR[book.use] }]}>
        <Text style={[textStyles.small, styles.chipText]}>{book.use}</Text>
      </View>
      {book.card.split('\n').map((line, i) => (
        <Text key={i} style={[textStyles.small, { color: colors.textSecondary, lineHeight: 26 }]}>{line}</Text>
      ))}
      <Text style={[textStyles.small, { color: colors.text, marginTop: Spacing.sm }]}>طريقة الاستعمال: {book.how}</Text>
      <Text style={[textStyles.small, { color: colors.text }]}>يُستعمل في: {book.units}</Text>
      <TouchableOpacity
        accessibilityRole="link"
        onPress={() => Linking.openURL(`https://shamela.ws/book/${book.shamelaId}`)}
        style={[styles.link, { flexDirection: rtlRow }]}
      >
        <Ionicons name="open-outline" size={16} color={colors.info} />
        <Text style={[textStyles.small, { color: colors.info, marginStart: Spacing.xs }]}>
          المكتبة الشاملة، كتاب رقم {book.shamelaId}
        </Text>
      </TouchableOpacity>
    </Card>
  );
}

export default function SourcesScreen() {
  const { colors, isDark } = useTheme();
  return (
    <Screen>
      <ScreenHeader title="المصادر وتوثيقها" subtitle={`${SOURCES.length} كتاباً، وبيان طريقة النقل من كل كتاب`} back />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Spacing.huge }}>
        <Card>
          <Text style={[textStyles.heading, { color: colors.primary, marginBottom: Spacing.sm }]}>منهج النقل</Text>
          {SOURCE_METHOD.map((m, i) => (
            <Text key={i} style={[textStyles.body, { color: colors.text, marginBottom: Spacing.xs }]}>• {m}</Text>
          ))}
        </Card>

        {getLevels().map((lv) => (
          <View key={lv.id}>
            <Text style={[textStyles.heading, { color: lv.color, marginVertical: Spacing.md }]}>{lv.title}</Text>
            {SOURCES.filter((b) => b.level === lv.id).map((b) => (
              <BookCard key={b.shamelaId} book={b} tint={isDark ? undefined : lv.tint} />
            ))}
          </View>
        ))}

        <Card style={{ backgroundColor: colors.infoLight, borderColor: colors.info }}>
          <Text style={[textStyles.title, { color: colors.info, marginBottom: Spacing.xs }]}>تنبيه</Text>
          <Text style={[textStyles.body, { color: colors.text }]}>{CLOSING_NOTE}</Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start', borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, paddingVertical: 2, marginVertical: Spacing.sm },
  chipText: { color: '#FFF' },
  link: { alignItems: 'center', marginTop: Spacing.sm },
});
