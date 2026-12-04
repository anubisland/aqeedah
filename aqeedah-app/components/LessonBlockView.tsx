// عرض عنصر واحد من عناصر الدرس حسب نوعه
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getBook, getEvidence } from '../data';
import { Evidence, LessonBlock } from '../data/types';
import { textStyles } from './ui';
import { BorderRadius, Fonts, Spacing, rtlText } from '../constants/theme';

type Big = typeof bigStyles;

const NOTE_LABEL = { tanbih: 'تنبيه', faida: 'فائدة', shubha: 'شبهة وجوابها' } as const;

function EvidenceView({ ev, note, big }: { ev: Evidence; note?: string; big?: Big }) {
  const { colors } = useTheme();
  const label =
    ev.kind === 'quran'
      ? `[${ev.surahName}: ${ev.ayahFrom}${ev.ayahTo ? `–${ev.ayahTo}` : ''}]`
      : ev.kind === 'hadith'
        ? `${ev.collection}${ev.number ? ` (${ev.number})` : ''}${ev.grade ? ` — ${ev.grade}` : ''}`
        : ev.attribution;
  return (
    <View style={[styles.box, { backgroundColor: colors.goldLight, borderColor: colors.gold }]}>
      <Text style={[styles.tag, { color: colors.secondary }]}>{ev.kind === 'quran' ? 'الدليل من القرآن' : ev.kind === 'hadith' ? 'الدليل من السنة' : 'الأثر'}</Text>
      <Text style={[ev.kind === 'quran' ? [styles.quran, big?.quran] : [textStyles.body, big?.body], { color: colors.text }]}>
        {ev.kind === 'quran' ? `﴿${ev.text}﴾` : ev.text}
      </Text>
      <Text style={[textStyles.small, { color: colors.textLight, marginTop: Spacing.xs }]}>{label}</Text>
      {!!note && <Text style={[textStyles.small, { color: colors.textSecondary, marginTop: Spacing.xs }]}>{note}</Text>}
    </View>
  );
}

/** في «وضع الإلقاء» يُكبَّر النص ليُقرأ من مسافة. */
export function LessonBlockView({ block, large, accent, tint }: { block: LessonBlock; large?: boolean; accent?: string; tint?: string }) {
  const big = large ? bigStyles : undefined;
  const { colors, isDark } = useTheme();
  // لون المستوى للمتن والتعريف والخلاصة، حتى يُعرف مستوى الدرس من لونه
  const main = accent ?? colors.primary;
  const soft = !isDark && tint ? tint : colors.primaryLight;
  switch (block.type) {
    case 'matn':
      return (
        <View style={[styles.box, { backgroundColor: soft, borderColor: main }]}>
          <Text style={[styles.tag, { color: main }]}>قال المصنف — {getBook(block.bookId)?.title}</Text>
          <Text style={[textStyles.matn, big?.matn, { color: colors.text }]}>{block.text}</Text>
        </View>
      );
    case 'explanation':
      return <Text style={[textStyles.body, big?.body, { color: colors.textSecondary, marginBottom: Spacing.lg }]}>{block.text}</Text>;
    case 'definition':
      return (
        <View style={[styles.box, { backgroundColor: colors.surface, borderColor: main }]}>
          <Text style={[textStyles.title, { color: main }]}>تعريف «{block.term}»</Text>
          {!!block.lughawi && <Text style={[textStyles.body, big?.body, { color: colors.text }]}>لغةً: {block.lughawi}</Text>}
          <Text style={[textStyles.body, big?.body, { color: colors.text }]}>اصطلاحاً: {block.istilahi}</Text>
        </View>
      );
    case 'evidence': {
      const ev = getEvidence(block.evidenceId);
      return ev ? <EvidenceView ev={ev} note={block.note} big={big} /> : null;
    }
    case 'note':
      return (
        <View style={[styles.box, { backgroundColor: colors.infoLight, borderColor: colors.info }]}>
          <Text style={[styles.tag, { color: colors.info }]}>{NOTE_LABEL[block.kind]}</Text>
          <Text style={[textStyles.body, big?.body, { color: colors.text }]}>{block.text}</Text>
        </View>
      );
    case 'summary':
      return (
        <View style={[styles.box, { backgroundColor: soft, borderColor: main }]}>
          <Text style={[styles.tag, { color: main }]}>{block.title ?? 'خلاصة الدرس'}</Text>
          {block.points.map((p, i) => (
            <Text key={i} style={[textStyles.body, big?.body, { color: colors.text }]}>• {p}</Text>
          ))}
        </View>
      );
  }
}

const styles = StyleSheet.create({
  box: { borderRadius: BorderRadius.lg, borderWidth: 1, borderRightWidth: 4, padding: Spacing.lg, marginBottom: Spacing.lg },
  tag: { fontFamily: Fonts.arabic.bold, fontSize: Fonts.sizes.sm, marginBottom: Spacing.sm, textAlign: rtlText },
  quran: { fontFamily: Fonts.arabic.hafs, fontSize: Fonts.sizes.xl, lineHeight: 46, textAlign: rtlText },
});

const bigStyles = StyleSheet.create({
  body: { fontSize: Fonts.sizes.xl, lineHeight: 40 },
  matn: { fontSize: Fonts.sizes.header, lineHeight: 64 },
  quran: { fontSize: Fonts.sizes.header, lineHeight: 66 },
});
