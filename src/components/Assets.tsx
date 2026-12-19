import {
  BookOpen,
  Briefcase,
  Code2,
  Dumbbell,
  Heart,
  Palette,
  ShoppingBag,
  Sparkles,
} from 'lucide-react-native';
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { COLORS } from '../theme/tokens';
import { CategoryIconName } from '../types';

export const TaskFlowLogo: React.FC<{ size?: number; bgColor?: string }> = ({
  size = 48,
  bgColor = COLORS.yellow,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M34.5 5.2C47.8 3.6 58.8 14.2 59.8 27.6C60.8 41.2 51.6 56.5 36.2 58.8C20.8 61.1 5.6 50.8 4.2 35.8C2.8 20.8 16.5 7.4 34.5 5.2Z"
      fill={bgColor}
      stroke={COLORS.ink}
      strokeWidth={3}
    />
    <Path
      d="M21 33L28.5 40.5L44 24"
      stroke={COLORS.ink}
      strokeWidth={4.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const BlobShape: React.FC<{
  size?: number;
  color?: string;
  stroke?: boolean;
}> = ({ size = 120, color = COLORS.pink, stroke = false }) => (
  <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
    <Path
      d="M65.6 10.4C86.9 7.8 106.5 22.1 111.2 43.2C115.9 64.3 105.7 92.2 84.3 103.6C62.9 115 30.3 109.9 16.5 91.1C2.7 72.3 7.7 39.8 22.3 24.4C36.9 9 44.3 13 65.6 10.4Z"
      fill={color}
      stroke={stroke ? COLORS.ink : 'none'}
      strokeWidth={stroke ? 2.5 : 0}
    />
  </Svg>
);

export const StarburstShape: React.FC<{
  size?: number;
  color?: string;
  stroke?: boolean;
}> = ({ size = 64, color = COLORS.yellow, stroke = true }) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Path
      d="M32 3L38.6 18.6L55.2 14.5L46.4 29.2L60.2 39.2L43.2 42.4L45.1 59.3L32 48.3L18.9 59.3L20.8 42.4L3.8 39.2L17.6 29.2L8.8 14.5L25.4 18.6L32 3Z"
      fill={color}
      stroke={stroke ? COLORS.ink : 'none'}
      strokeWidth={stroke ? 2.2 : 0}
      strokeLinejoin="round"
    />
  </Svg>
);

export const FlowerBadge: React.FC<{ size?: number; color?: string }> = ({
  size = 56,
  color = COLORS.lavender,
}) => (
  <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <Circle cx="32" cy="15" r="10" fill={color} stroke={COLORS.ink} strokeWidth={2} />
    <Circle cx="49" cy="27" r="10" fill={color} stroke={COLORS.ink} strokeWidth={2} />
    <Circle cx="42" cy="47" r="10" fill={color} stroke={COLORS.ink} strokeWidth={2} />
    <Circle cx="22" cy="47" r="10" fill={color} stroke={COLORS.ink} strokeWidth={2} />
    <Circle cx="15" cy="27" r="10" fill={color} stroke={COLORS.ink} strokeWidth={2} />
    <Circle cx="32" cy="32" r="10" fill={COLORS.yellow} stroke={COLORS.ink} strokeWidth={2} />
  </Svg>
);

export const RotatedSquare: React.FC<{ size?: number; color?: string }> = ({
  size = 44,
  color = COLORS.mint,
}) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <Rect
      x="11"
      y="11"
      width="26"
      height="26"
      rx="7"
      transform="rotate(18 24 24)"
      fill={color}
      stroke={COLORS.ink}
      strokeWidth={2.2}
    />
  </Svg>
);

export const AVATAR_PRESETS = [
  { id: 'avatar-1', bg: COLORS.yellow, accent: COLORS.pink, label: 'Sunny' },
  { id: 'avatar-2', bg: COLORS.pink, accent: COLORS.lavender, label: 'Berry' },
  { id: 'avatar-3', bg: COLORS.mint, accent: COLORS.yellow, label: 'Minty' },
  { id: 'avatar-4', bg: COLORS.lavender, accent: COLORS.sky, label: 'Dream' },
  { id: 'avatar-5', bg: COLORS.coral, accent: COLORS.cream, label: 'Coral' },
  { id: 'avatar-6', bg: COLORS.sky, accent: COLORS.sage, label: 'Cloud' },
];

export const AvatarIllustration: React.FC<{
  avatarId?: string;
  avatarUrl?: string | null;
  size?: number;
}> = ({ avatarId = 'avatar-1', avatarUrl, size = 48 }) => {
  if (avatarUrl) {
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: COLORS.ink,
        }}
      />
    );
  }

  const preset = AVATAR_PRESETS.find((a) => a.id === avatarId) ?? AVATAR_PRESETS[0];

  return (
    <View
      style={[
        styles.avatarWrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: preset.bg,
        },
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <Circle cx="32" cy="24" r="11" fill={preset.accent} stroke={COLORS.ink} strokeWidth={2.4} />
        <Path
          d="M14 54C16 42 23 38 32 38C41 38 48 42 50 54"
          fill={preset.accent}
          stroke={COLORS.ink}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <Circle cx="28" cy="23" r="1.8" fill={COLORS.ink} />
        <Circle cx="36" cy="23" r="1.8" fill={COLORS.ink} />
        <Path
          d="M28.5 28C30 30 34 30 35.5 28"
          stroke={COLORS.ink}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
};

export const EmptyIllustration: React.FC<{ size?: number }> = ({ size = 140 }) => (
  <Svg width={size} height={size} viewBox="0 0 140 140" fill="none">
    <Path
      d="M74 16C98 12 122 30 125 56C128 82 110 116 80 122C50 128 20 108 16 78C12 48 36 22 74 16Z"
      fill={COLORS.yellow}
      stroke={COLORS.ink}
      strokeWidth={2.5}
    />
    <Circle cx="56" cy="64" r="4" fill={COLORS.ink} />
    <Circle cx="84" cy="64" r="4" fill={COLORS.ink} />
    <Path
      d="M60 80C65 86 75 86 80 80"
      stroke={COLORS.ink}
      strokeWidth={3}
      strokeLinecap="round"
    />
    <Path
      d="M112 20L115 28L123 31L115 34L112 42L109 34L101 31L109 28Z"
      fill={COLORS.pink}
      stroke={COLORS.ink}
      strokeWidth={1.8}
    />
  </Svg>
);

export const ErrorIllustration: React.FC<{ size?: number }> = ({ size = 140 }) => (
  <Svg width={size} height={size} viewBox="0 0 140 140" fill="none">
    <Path
      d="M70 18L120 108H20L70 18Z"
      fill={COLORS.coral}
      stroke={COLORS.ink}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <Path d="M70 50V76" stroke={COLORS.ink} strokeWidth={5} strokeLinecap="round" />
    <Circle cx="70" cy="91" r="3.5" fill={COLORS.ink} />
  </Svg>
);

export const CategoryIcon: React.FC<{
  name: CategoryIconName | string;
  size?: number;
  color?: string;
}> = ({ name, size = 16, color = COLORS.ink }) => {
  switch (name) {
    case 'briefcase':
      return <Briefcase size={size} color={color} strokeWidth={2.2} />;
    case 'palette':
      return <Palette size={size} color={color} strokeWidth={2.2} />;
    case 'heart':
      return <Heart size={size} color={color} strokeWidth={2.2} />;
    case 'book':
      return <BookOpen size={size} color={color} strokeWidth={2.2} />;
    case 'code':
      return <Code2 size={size} color={color} strokeWidth={2.2} />;
    case 'shopping':
      return <ShoppingBag size={size} color={color} strokeWidth={2.2} />;
    case 'dumbbell':
      return <Dumbbell size={size} color={color} strokeWidth={2.2} />;
    default:
      return <Sparkles size={size} color={color} strokeWidth={2.2} />;
  }
};

const styles = StyleSheet.create({
  avatarWrap: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
