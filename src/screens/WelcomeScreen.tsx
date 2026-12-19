import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowRight } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  BlobShape,
  FlowerBadge,
  StarburstShape,
  TaskFlowLogo,
} from '../components/Assets';
import { PriorityPill, StatusCircle } from '../components/Pills';
import { useTheme } from '../context/ThemeContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2400,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2400,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  const blobY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  const starRotate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '14deg'],
  });

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top brand bar */}
        <View style={styles.brandRow}>
          <TaskFlowLogo size={42} />
          <Text style={[styles.brandName, { color: theme.text }]}>TaskFlow</Text>
        </View>

        {/* Sticker playground & tilted preview cards */}
        <View style={styles.heroArt}>
          <Animated.View
            style={[styles.blobTopLeft, { transform: [{ translateY: blobY }] }]}
          >
            <BlobShape size={135} color={COLORS.pink} stroke />
          </Animated.View>

          <Animated.View
            style={[styles.starTopRight, { transform: [{ rotate: starRotate }] }]}
          >
            <StarburstShape size={70} color={COLORS.yellow} />
          </Animated.View>

          <View style={styles.flowerBottomLeft}>
            <FlowerBadge size={54} color={COLORS.mint} />
          </View>

          {/* Tilted sticker task card 1 */}
          <View style={[styles.previewCard, styles.cardOne]}>
            <View style={styles.cardTopRow}>
              <View style={styles.catBadge}>
                <Text style={styles.catBadgeText}>Design</Text>
              </View>
              <StatusCircle status="in_progress" size={22} />
            </View>
            <Text style={styles.previewTitle}>Finalize mobile UI kit</Text>
            <PriorityPill priority="high" compact />
          </View>

          {/* Tilted sticker task card 2 */}
          <View style={[styles.previewCard, styles.cardTwo]}>
            <View style={styles.cardTopRow}>
              <View style={[styles.catBadge, { backgroundColor: COLORS.lavender }]}>
                <Text style={styles.catBadgeText}>Work</Text>
              </View>
              <StatusCircle status="done" size={22} />
            </View>
            <Text style={styles.previewTitle}>Ship weekly sprint review</Text>
            <PriorityPill priority="low" compact />
          </View>
        </View>

        {/* Headline */}
        <View style={styles.copyBlock}>
          <Text style={[styles.headline, { color: theme.text }]}>
            Get things{' '}
            <Text style={styles.headlineItalic}>done</Text>, your way.
          </Text>
          <Text style={[styles.subcopy, { color: theme.textMuted }]}>
            Plan tasks with pastel clarity, track deadlines, and watch your
            progress stack up.
          </Text>
        </View>

        {/* CTA */}
        <View style={styles.ctaWrap}>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => navigation.navigate('Auth', { initialMode: 'login' })}
            style={styles.startBtn}
          >
            <Text style={styles.startText}>Start</Text>
            <View style={styles.arrowCircle}>
              <ArrowRight size={20} color={COLORS.ink} strokeWidth={2.5} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('Auth', { initialMode: 'register' })}
            style={styles.secondaryLink}
          >
            <Text style={[styles.secondaryText, { color: theme.textMuted }]}>
              New here?{' '}
              <Text style={[styles.secondaryBold, { color: theme.text }]}>
                Create an account
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 32,
    justifyContent: 'space-between',
    gap: 24,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandName: {
    fontFamily: FONTS.headingBold,
    fontSize: 22,
  },
  heroArt: {
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  blobTopLeft: {
    position: 'absolute',
    top: 8,
    left: 6,
  },
  starTopRight: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  flowerBottomLeft: {
    position: 'absolute',
    bottom: 6,
    left: 18,
  },
  previewCard: {
    width: '86%',
    borderRadius: RADII.card,
    borderWidth: 1.8,
    borderColor: COLORS.ink,
    padding: 16,
    gap: 10,
  },
  cardOne: {
    backgroundColor: COLORS.yellow,
    transform: [{ rotate: '-3deg' }],
    zIndex: 2,
  },
  cardTwo: {
    backgroundColor: COLORS.mint,
    transform: [{ rotate: '2.5deg' }],
    marginTop: -16,
    zIndex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catBadge: {
    backgroundColor: COLORS.pink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1.2,
    borderColor: COLORS.ink,
  },
  catBadgeText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    color: COLORS.ink,
  },
  previewTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  copyBlock: {
    gap: 12,
  },
  headline: {
    fontFamily: FONTS.headingBold,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -0.8,
  },
  headlineItalic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 46,
    fontStyle: 'italic',
  },
  subcopy: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
  },
  ctaWrap: {
    gap: 14,
  },
  startBtn: {
    backgroundColor: COLORS.ink,
    borderRadius: RADII.pill,
    height: 60,
    paddingLeft: 26,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  startText: {
    fontFamily: FONTS.headingBold,
    fontSize: 18,
    color: '#FFFFFF',
  },
  arrowCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  secondaryText: {
    fontFamily: FONTS.body,
    fontSize: 14,
  },
  secondaryBold: {
    fontFamily: FONTS.bodySemi,
    textDecorationLine: 'underline',
  },
});
