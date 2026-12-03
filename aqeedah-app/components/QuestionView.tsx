// سؤال واحد مع تغذية راجعة فورية بعد الإجابة. يُستعمل في الاختبار والمراجعة.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { getEvidence } from '../data';
import { Question } from '../data/types';
import { textStyles } from './ui';
import { BorderRadius, Spacing } from '../constants/theme';

export function optionsOf(q: Question): string[] {
  return q.type === 'mcq' ? q.options : ['صواب', 'خطأ'];
}

export function correctIndex(q: Question): number {
  return q.type === 'mcq' ? q.answer : q.answer ? 0 : 1;
}

export function QuestionView({ q, chosen, onChoose }: { q: Question; chosen: number | null; onChoose: (i: number) => void }) {
  const { colors } = useTheme();
  const right = correctIndex(q);
  const answered = chosen !== null;
  const ev = q.evidenceId ? getEvidence(q.evidenceId) : undefined;

  return (
    <View>
      <Text style={[textStyles.title, { color: colors.text, marginBottom: Spacing.lg }]}>{q.prompt}</Text>
      {optionsOf(q).map((opt, i) => {
        let bg = colors.surface;
        let border = colors.border;
        if (answered && i === right) { bg = colors.successLight; border = colors.success; }
        else if (answered && i === chosen) { bg = colors.errorLight; border = colors.error; }
        return (
          <TouchableOpacity
            key={i}
            disabled={answered}
            onPress={() => onChoose(i)}
            style={[styles.option, { backgroundColor: bg, borderColor: border }]}
          >
            <Text style={[textStyles.body, { color: colors.text }]}>{opt}</Text>
          </TouchableOpacity>
        );
      })}
      {answered && (
        <View style={[styles.feedback, { backgroundColor: chosen === right ? colors.successLight : colors.errorLight }]}>
          <Text style={[textStyles.title, { color: chosen === right ? colors.success : colors.error }]}>
            {chosen === right ? 'إجابة صحيحة' : `الصواب: ${optionsOf(q)[right]}`}
          </Text>
          {!!q.explanation && <Text style={[textStyles.body, { color: colors.text }]}>{q.explanation}</Text>}
          {ev && <Text style={[textStyles.small, { color: colors.textSecondary, marginTop: Spacing.xs }]}>الدليل: {ev.text.slice(0, 140)}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  option: { borderWidth: 1.5, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm },
  feedback: { borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.md },
});
