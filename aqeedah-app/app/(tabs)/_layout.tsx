import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, View, Text, StyleSheet, TouchableOpacity, I18nManager } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Fonts, rtlRow } from '../../constants/theme';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MiniPlayer } from '../../components/MiniPlayer';

const TAB_CONFIG: { [key: string]: { title: string; icon: keyof typeof Ionicons.glyphMap; activeColor: string } } = {
  index: { title: 'الرئيسية', icon: 'home', activeColor: '#0E5E3A' },
  levels: { title: 'الدروس', icon: 'library', activeColor: '#0E5E3A' },
  practice: { title: 'اختبر نفسك', icon: 'help-circle', activeColor: '#B7791F' },
  more: { title: 'الإعدادات', icon: 'settings', activeColor: '#16A085' },
};

// أخضر أفتح من الترويسة وأغمق من خلفيات المستويات
const TAB_BAR_GREEN = '#2E7D52';

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();

  return (
    <View>
      <MiniPlayer aboveTabBar />
      <View
        style={[
          styles.tabBarContainer,
          {
            backgroundColor: TAB_BAR_GREEN,
            borderTopColor: '#D4AF37',
            flexDirection: rtlRow,
          },
        ]}
      >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const conf = TAB_CONFIG[route.name] || {
          title: route.name,
          icon: 'ellipse' as const,
          activeColor: colors.primary,
        };

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        // على الخلفية الخضراء: الذهبي للتبويب النشط، والكريمي الفاتح للبقية
        const activeColor = '#FFE08A';
        const inactiveColor = '#DCEFE3';

        return (
          <TouchableOpacity
            key={route.key}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={conf.title}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabItem}
          >
            <View
              style={[
                styles.iconContainer,
                isFocused && { backgroundColor: 'rgba(255, 255, 255, 0.16)' },
              ]}
            >
              <Ionicons
                name={conf.icon}
                size={20}
                color={isFocused ? activeColor : inactiveColor}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                {
                  color: isFocused ? activeColor : inactiveColor,
                  fontWeight: isFocused ? '900' : '600',
                  fontSize: isFocused ? 12 : 11,
                },
              ]}
            >
              {conf.title}
            </Text>
            {isFocused && (
              <View style={[styles.activeIndicator, { backgroundColor: activeColor }]} />
            )}
          </TouchableOpacity>
        );
      })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'الرئيسية' }} />
      <Tabs.Screen name="levels" options={{ title: 'الدروس' }} />
      <Tabs.Screen name="practice" options={{ title: 'اختبر نفسك' }} />
      <Tabs.Screen name="more" options={{ title: 'الإعدادات' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    height: Platform.OS === 'ios' ? 74 : 58,
    paddingBottom: Platform.OS === 'ios' ? 20 : 4,
    paddingTop: 4,
    borderTopWidth: 1,
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 1,
    height: '100%',
    position: 'relative',
  },
  iconContainer: {
    width: 38,
    height: 25,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabLabel: {
    marginTop: 1,
    textAlign: 'center',
  },
  activeIndicator: {
    width: 18,
    height: 2.5,
    borderRadius: 2,
    marginTop: 1,
  },
});
