// عناصر واجهة مشتركة صغيرة: رأس الشاشة، شريط التقدّم، البطاقة
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, Platform, Image, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { Fonts, Spacing, BorderRadius, Shadows, rtlRow, rtlText } from '../constants/theme';
import IslamicPattern from './IslamicPattern';

const GOLD = '#D4AF37';
const HUB_URL = 'https://anubisland.github.io/sharia-sciences-hub/';
// أيقونة التطبيق تظهر في ترويسة كل الشاشات بجانب العنوان، والشعار العريض يحل محل عنوان الرئيسية
const APP_ICON = require('../assets/images/header-icon-256.png');
const HERO_BANNER = require('../assets/images/header-banner.png');

/** hero: ترويسة الشاشة الرئيسية، تعرض الشعار المصمّم بدلاً من العنوان النصي. */
export function ScreenHeader({ title, subtitle, back, color, icon = APP_ICON, hero }: { title: string; subtitle?: string; back?: boolean; color?: string; icon?: ImageSourcePropType; hero?: boolean }) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <>
    {/* شريط حالة الجهاز يبقى بلون محايد، لا يمتد إليه لون الترويسة */}
    <View style={{ height: insets.top, backgroundColor: isDark ? '#000' : '#FFF' }} />
    <View style={[styles.header, hero && styles.heroHeader, { backgroundColor: color ?? colors.primary, paddingTop: hero ? 8 : Spacing.md }]}>
      <IslamicPattern id="header-pattern" color={GOLD} opacity={0.32} tile={64} />
      {Platform.OS === 'web' && (
        <TouchableOpacity
          accessibilityLabel="العودة إلى بوابة العلوم الشرعية"
          onPress={() => {
            if (typeof window !== 'undefined') {
              (window.top || window).location.href = HUB_URL;
            }
          }}
          style={styles.hubBtn}
        >
          <Text style={styles.hubBtnText}>🏛️</Text>
        </TouchableOpacity>
      )}
      {hero ? (
        <View style={styles.heroWrap}>
          <Image
            source={HERO_BANNER}
            style={styles.heroBanner}
            resizeMode="contain"
            accessibilityLabel={title}
            accessibilityIgnoresInvertColors
          />
          {!!subtitle && <Text style={[styles.headerSub, styles.heroSub]}>{subtitle}</Text>}
        </View>
      ) : (
        <View style={{ flexDirection: rtlRow, alignItems: 'center' }}>
          {back && (
            <TouchableOpacity accessibilityLabel="رجوع" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.backBtn}>
              <Ionicons name="arrow-forward" size={24} color="#FFF" />
            </TouchableOpacity>
          )}
          {/* In RTL the first item in the row sits on the right, beside the title */}
          {icon && <Image source={icon} style={styles.headerIcon} resizeMode="contain" accessibilityIgnoresInvertColors />}
          {icon && <View style={styles.headerIconGap} />}
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>{title}</Text>
            {!!subtitle && <Text style={styles.headerSub}>{subtitle}</Text>}
          </View>
        </View>
      )}
    </View>
    </>
  );
}

/** خلفية الشاشات: لون كريمي مع الزخرفة الإسلامية خافتة جداً حتى لا تشغل عن النص. */
export function Screen({ children }: { children: React.ReactNode }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <IslamicPattern id="screen-pattern" color={isDark ? GOLD : colors.primary} opacity={isDark ? 0.07 : 0.09} tile={96} />
      {children}
    </View>
  );
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={[styles.track, { backgroundColor: colors.border }]}>
      <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color ?? colors.primary, alignSelf: Platform.OS === 'web' ? 'flex-start' : 'auto' }]} />
    </View>
  );
}

export function Card({ children, onPress, style }: { children: React.ReactNode; onPress?: () => void; style?: ViewStyle }) {
  const { colors } = useTheme();
  const body = <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>{children}</View>;
  return onPress ? <TouchableOpacity activeOpacity={0.8} onPress={onPress}>{body}</TouchableOpacity> : body;
}

export function PrimaryButton({ label, onPress, color, disabled }: { label: string; onPress: () => void; color?: string; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { backgroundColor: color ?? colors.primary, opacity: disabled ? 0.5 : 1 }]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </TouchableOpacity>
  );
}

export const textStyles = StyleSheet.create({
  title: { fontFamily: Fonts.arabic.bold, fontWeight: '700', fontSize: Fonts.sizes.lg, textAlign: rtlText },
  // عناوين الأقسام الكبرى كأسماء المستويات: أكبر وأثقل من العنوان العادي
  heading: { fontFamily: Fonts.arabic.bold, fontWeight: '800', fontSize: Fonts.sizes.xl, lineHeight: 36, textAlign: rtlText },
  body: { fontFamily: Fonts.arabic.regular, fontSize: Fonts.sizes.md, lineHeight: 30, textAlign: rtlText },
  small: { fontFamily: Fonts.arabic.regular, fontSize: Fonts.sizes.sm, textAlign: rtlText },
  matn: { fontFamily: Fonts.arabic.amiri, fontSize: Fonts.sizes.xl, lineHeight: 44, textAlign: rtlText },
});

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg, overflow: 'hidden', borderBottomWidth: 3, borderBottomColor: GOLD, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroHeader: { paddingHorizontal: Spacing.sm, paddingBottom: 8, borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  heroWrap: { alignItems: 'center', width: '100%' },
  heroBanner: { width: '96%', maxWidth: 340, height: 96 },
  heroSub: { textAlign: 'center', marginTop: 2, fontSize: 12, opacity: 0.92 },
  backBtn: { padding: Spacing.xs, marginEnd: Spacing.sm },
  headerIcon: { width: 52, height: 52 },
  headerIconGap: { width: Spacing.lg },
  headerTitle: { color: '#FFF', fontFamily: Fonts.arabic.bold, fontSize: Fonts.sizes.xxl, lineHeight: 40, textAlign: rtlText },
  hubBtn: {
    position: 'absolute',
    top: 12,
    left: 14,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(226, 194, 107, 0.6)',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubBtnText: { fontSize: 18 },
  // ذهبي فاتح مع توهج ذهبي حوله، أكبر خط في التطبيق
  heroTitle: {
    color: '#FFE08A',
    fontFamily: Fonts.arabic.bold,
    fontSize: Fonts.sizes.header,
    lineHeight: 52,
    textAlign: rtlText,
    textShadowColor: 'rgba(255, 215, 90, 0.75)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 14,
  },
  headerSub: { color: '#E2E8F0', fontFamily: Fonts.arabic.regular, fontSize: Fonts.sizes.sm, marginTop: 2, textAlign: rtlText },
  track: { height: 8, borderRadius: 4, overflow: 'hidden', width: '100%' },
  fill: { height: '100%', borderRadius: 4 },
  card: { borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md, ...Shadows.sm },
  button: { borderRadius: BorderRadius.md, paddingVertical: Spacing.md, alignItems: 'center', marginVertical: Spacing.sm },
  buttonText: { color: '#FFF', fontFamily: Fonts.arabic.bold, fontSize: Fonts.sizes.md },
});
