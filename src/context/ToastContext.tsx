import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme/tokens';

type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastState | null>(null);
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({ message, type });
      translateY.setValue(-80);
      opacity.setValue(0);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          friction: 6,
          tension: 90,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();

      timerRef.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -80,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 180,
            useNativeDriver: true,
          }),
        ]).start(() => setToast(null));
      }, 2600);
    },
    [opacity, translateY]
  );

  const bgColor =
    toast?.type === 'error'
      ? COLORS.coral
      : toast?.type === 'info'
      ? COLORS.sky
      : COLORS.mint;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.container,
            {
              top: Math.max(insets.top + 8, 20),
              transform: [{ translateY }],
              opacity,
            },
          ]}
        >
          <View style={[styles.pill, { backgroundColor: bgColor }]}>
            {toast.type === 'error' ? (
              <AlertCircle size={18} color={COLORS.ink} strokeWidth={2.4} />
            ) : toast.type === 'info' ? (
              <Info size={18} color={COLORS.ink} strokeWidth={2.4} />
            ) : (
              <CheckCircle2 size={18} color={COLORS.ink} strokeWidth={2.4} />
            )}
            <Text style={styles.text} numberOfLines={2}>
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 9999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    maxWidth: '100%',
  },
  text: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.ink,
    flexShrink: 1,
  },
});
