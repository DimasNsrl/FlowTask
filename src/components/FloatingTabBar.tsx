import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CalendarDays, CheckSquare, Home, Plus, User } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { COLORS, RADII } from '../theme/tokens';

interface FloatingTabBarProps extends BottomTabBarProps {
  onPressCreate: () => void;
}

const HIGHLIGHT_SIZE = 46;

export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  state,
  navigation,
  onPressCreate,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const plusRotate = useRef(new Animated.Value(0)).current;
  const plusScale = useRef(new Animated.Value(1)).current;

  const [tabLayouts, setTabLayouts] = useState<Record<number, { x: number; width: number }>>({});
  const translateX = useRef(new Animated.Value(0)).current;
  const stretchX = useRef(new Animated.Value(1)).current;
  const highlightOpacity = useRef(new Animated.Value(0)).current;
  const hasInitialized = useRef(false);

  const iconScales = useRef<Record<number, Animated.Value>>({}).current;
  const getIconScale = (idx: number) => {
    if (!iconScales[idx]) {
      iconScales[idx] = new Animated.Value(state.index === idx ? 1.12 : 1);
    }
    return iconScales[idx];
  };

  useEffect(() => {
    const activeLayout = tabLayouts[state.index];
    if (!activeLayout) return;

    const targetX = activeLayout.x + activeLayout.width / 2 - HIGHLIGHT_SIZE / 2;

    if (!hasInitialized.current) {
      hasInitialized.current = true;
      translateX.setValue(targetX);
      highlightOpacity.setValue(1);
    } else {
      Animated.parallel([
        Animated.spring(translateX, {
          toValue: targetX,
          damping: 15,
          stiffness: 180,
          mass: 0.8,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(stretchX, {
            toValue: 1.32,
            duration: 110,
            useNativeDriver: true,
          }),
          Animated.spring(stretchX, {
            toValue: 1,
            damping: 12,
            stiffness: 200,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }

    state.routes.forEach((route, idx) => {
      if (route.name === 'CreatePlaceholder') return;
      Animated.spring(getIconScale(idx), {
        toValue: state.index === idx ? 1.12 : 1,
        damping: 14,
        stiffness: 220,
        useNativeDriver: true,
      }).start();
    });
  }, [state.index, tabLayouts]);

  const handleTabLayout = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setTabLayouts((prev) => {
      const existing = prev[index];
      if (existing && Math.abs(existing.x - x) < 0.5 && Math.abs(existing.width - width) < 0.5) {
        return prev;
      }
      return { ...prev, [index]: { x, width } };
    });
  };

  const handleCreate = () => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(plusRotate, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(plusRotate, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(plusScale, {
          toValue: 0.9,
          duration: 90,
          useNativeDriver: true,
        }),
        Animated.spring(plusScale, {
          toValue: 1,
          damping: 10,
          stiffness: 240,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
    onPressCreate();
  };

  const spin = plusRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });

  const renderIcon = (routeName: string, color: string) => {
    switch (routeName) {
      case 'Home':
        return <Home size={21} color={color} strokeWidth={2.2} />;
      case 'Tasks':
        return <CheckSquare size={21} color={color} strokeWidth={2.2} />;
      case 'Calendar':
        return <CalendarDays size={21} color={color} strokeWidth={2.2} />;
      case 'Profile':
        return <User size={21} color={color} strokeWidth={2.2} />;
      default:
        return null;
    }
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 14) },
      ]}
    >
      <View
        style={[
          styles.pill,
          {
            backgroundColor: theme.tabBarBg,
            borderColor: theme.isDark ? COLORS.ink : 'transparent',
            borderWidth: theme.isDark ? 1.5 : 0,
          },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.flowingHighlight,
            {
              backgroundColor: theme.tabBarActiveCircle,
              opacity: highlightOpacity,
              transform: [{ translateX }, { scaleX: stretchX }],
            },
          ]}
        />

        {state.routes.map((route, index) => {
          if (route.name === 'CreatePlaceholder') {
            return (
              <View key={route.key} style={styles.centerSlot}>
                <View
                  style={[
                    styles.notchRing,
                    { backgroundColor: theme.bg },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleCreate}
                    style={[
                      styles.centerBtn,
                      {
                        backgroundColor: theme.centerBtnBg,
                        borderColor: COLORS.ink,
                      },
                    ]}
                  >
                    <Animated.View style={{ transform: [{ rotate: spin }, { scale: plusScale }] }}>
                      <Plus size={26} color={theme.centerBtnIcon} strokeWidth={2.6} />
                    </Animated.View>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }

          const isFocused = state.index === index;
          const iconColor = isFocused ? theme.tabBarActiveIcon : theme.tabBarIcon;
          const scaleAnim = getIconScale(index);

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onLayout={handleTabLayout(index)}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={styles.tabItem}
              activeOpacity={0.8}
            >
              <Animated.View
                style={[styles.iconCircle, { transform: [{ scale: scaleAnim }] }]}
              >
                {renderIcon(route.name, iconColor)}
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    height: 66,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    position: 'relative',
  },
  flowingHighlight: {
    position: 'absolute',
    left: 0,
    top: (66 - HIGHLIGHT_SIZE) / 2,
    width: HIGHLIGHT_SIZE,
    height: HIGHLIGHT_SIZE,
    borderRadius: HIGHLIGHT_SIZE / 2,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  iconCircle: {
    width: HIGHLIGHT_SIZE,
    height: HIGHLIGHT_SIZE,
    borderRadius: HIGHLIGHT_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerSlot: {
    width: 68,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  notchRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
  },
  centerBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
