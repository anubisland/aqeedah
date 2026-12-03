// المصادر المعتمدة ومنهج التطبيق
import React from 'react';
import { ScrollView, View, Text, Linking } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getBooks, getLevels } from '../data';
import { ScreenHeader, Card, textStyles } from '../components/ui';
import { Spacing } from '../constants/theme';

export default function SourcesScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScreenHeader title="المصادر ومنهج التطبيق" back />
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        <Card>
          <Text style={[textStyles.body, { color: colors.text }]}>
            يعرض التطبيق أصول الإيمان على منهج أهل السنة والجماعة، مستمدّة من الكتاب والسنة وإجماع السلف. تُنقل نصوص المتون حرفياً، ويُكتب الشرح ملخّصاً مع الإحالة إلى الشروح المعتمدة. كل درس يمرّ بمراجعة علمية قبل اعتماده.
          </Text>
        </Card>
        {getLevels().map((lv) => (
          <Card key={lv.id}>
            <Text style={[textStyles.title, { color: lv.color, marginBottom: Spacing.sm }]}>{lv.title}</Text>
            {getBooks().filter((b) => b.level === lv.id).map((b) => (
              <Text
                key={b.id}
                style={[textStyles.body, { color: colors.text }]}
                onPress={b.shamelaId ? () => Linking.openURL(`https://shamela.ws/book/${b.shamelaId}`) : undefined}
              >
                • {b.title} — {b.author}
              </Text>
            ))}
          </Card>
        ))}
        <Text style={[textStyles.small, { color: colors.textLight }]}>
          النصوص من المكتبة الشاملة (shamela.ws)، والتخريج يُراجَع على الموسوعة العقدية في الدرر السنية (dorar.net).
        </Text>
      </ScrollView>
    </View>
  );
}
