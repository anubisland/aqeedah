// Must stay first: wraps StyleSheet.create before any screen styles are created.
import { loadFontScale, useFontScale } from '../services/fontScale';
import React, { useEffect, useState } from 'react';
import { Stack, useSegments } from 'expo-router';
import Head from 'expo-router/head';
import { I18nManager, View, ActivityIndicator, Platform } from 'react-native';
import { useFonts } from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { ProgressProvider } from '../context/ProgressContext';
import { AudioProvider } from '../context/AudioContext';
import { MiniPlayer } from '../components/MiniPlayer';

const BASE = '/aqeedah';

/** GitHub Pages serves the app under /aqeedah; aqeedah.elwazir.org serves it at the root. */
function webBase() {
  if (typeof window === 'undefined') return '';
  const p = window.location.pathname;
  return p === BASE || p.startsWith(`${BASE}/`) ? BASE : '';
}
const PRIMARY = '#0E5E3A';

// Force RTL immediately at bundle evaluation time
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);
// Native-only: react-native-web's I18nManager has no swapLeftAndRightInRTL (crashes web with a blank page)
if (Platform.OS !== 'web') {
  I18nManager.swapLeftAndRightInRTL(true);
}

SplashScreen.preventAutoHideAsync().catch(() => {});

function useWebRtl() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    for (const el of [document.documentElement, document.body, document.getElementById('root')]) {
      if (!el) continue;
      el.setAttribute('dir', 'rtl');
      el.style.direction = 'rtl';
    }
    document.documentElement.setAttribute('lang', 'ar');
  }, []);
}

function useServiceWorker() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      const base = webBase();
      navigator.serviceWorker
        .register(`${base}/sw.js`, { scope: `${base}/` })
        .then((reg) => reg.update())
        .catch((err) => console.warn('Aqeedah ServiceWorker registration failed:', err));
    });
  }, []);
}

/** أيقونات شريط الحالة داكنة على الأبيض، وفاتحة على الأسود في الوضع الليلي. */
function AppStatusBar() {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={isDark ? '#000000' : '#FFFFFF'} translucent={false} />;
}

/** يعرض المشغّل أسفل الشاشة فقط خارج التبويبات، أما داخل التبويبات فيظهر فوق القائمة السفلية. */
function RootMiniPlayer() {
  const segments = useSegments();
  if (segments[0] === '(tabs)') return null;
  return <MiniPlayer />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
    Ionicons: require('../assets/fonts/Ionicons.ttf'),
    ionicons: require('../assets/fonts/Ionicons.ttf'),
    AmiriQuran: require('../assets/fonts/AmiriQuran.ttf'),
    Cairo: require('../assets/fonts/Cairo-Bold.ttf'),
    NotoNaskh: require('../assets/fonts/NotoNaskhArabic.ttf'),
    KFGQPC: require('../assets/fonts/KFGQPC-Hafs.otf'),
  });
  useWebRtl();
  useServiceWorker();

  const fontScale = useFontScale();
  const [fontScaleReady, setFontScaleReady] = useState(Platform.OS === 'web');
  useEffect(() => {
    loadFontScale().finally(() => setFontScaleReady(true));
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);

  if ((!fontsLoaded && !fontError) || !fontScaleReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: PRIMARY }}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  return (
    <>
      {Platform.OS === 'web' && (
        <Head>
          <title>دروس في العقيدة والتوحيد</title>
          <meta name="description" content="دروس متدرجة في العقيدة والتوحيد على منهج أهل السنة والجماعة" />
          <meta name="theme-color" content="#FFFFFF" />
          <link rel="manifest" href={`${webBase()}/manifest.json`} />
          <link rel="icon" type="image/png" href={`${webBase()}/favicon.png`} />
          <link rel="apple-touch-icon" href={`${webBase()}/icons/icon-192.png`} />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <meta name="apple-mobile-web-app-title" content="العقيدة" />
          <style>{`html, body, #root { direction: rtl !important; text-align: right !important; }`}</style>
        </Head>
      )}
      {/* key: remount screens so styles re-read the new text size (native) */}
      <ThemeProvider key={`font-scale-${fontScale}`}>
        <AppStatusBar />
        <ProgressProvider>
          <AudioProvider>
            <View style={{ flex: 1 }}>
              <View style={{ flex: 1 }}>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="level/[id]" />
                  <Stack.Screen name="lesson/[id]" />
                  <Stack.Screen name="quiz/[id]" />
                  <Stack.Screen name="sources" />
                </Stack>
              </View>
              <RootMiniPlayer />
            </View>
          </AudioProvider>
        </ProgressProvider>
      </ThemeProvider>
    </>
  );
}
