import { Flame, Leaf, SignalMedium } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { Category, Priority, TaskStatus } from '../types';
import { CategoryIcon } from './Assets';

export const StatusCircle: React.FC<{
  status: TaskStatus;
  size?: number;
  onPress?: () => void;
}> = ({ status, size = 24, onPress }) => {
  const content = (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {status === 'done' && (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={COLORS.ink} stroke={COLORS.ink} strokeWidth={2} />
          <Path
            d="M7.5 12.2L10.6 15.3L16.8 9"
            stroke="#FFFFFF"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {status === 'in_progress' && (
        <>
          <Circle cx="12" cy="12" r="10" fill="none" stroke={COLORS.ink} strokeWidth={2} />
          <Path d="M12 2A10 10 0 0 0 12 22V2Z" fill={COLORS.ink} />
        </>
      )}
      {status === 'todo' && (
        <Circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.4)" stroke={COLORS.ink} strokeWidth={2} />
      )}
    </Svg>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        activeOpacity={0.7}
      >
        {content}
      </TouchableOpacity>
    );
  }
  return content;
};

export const PriorityPill: React.FC<{ priority: Priority; compact?: boolean }> = ({
  priority,
  compact = false,
}) => {
  const config: Record<Priority, { label: string; bg: string; icon: React.ReactNode }> = {
    high: {
      label: 'High',
      bg: '#FFE0DC',
      icon: <Flame size={12} color={COLORS.ink} strokeWidth={2.3} />,
    },
    medium: {
      label: 'Medium',
      bg: '#FFF1C2',
      icon: <SignalMedium size={12} color={COLORS.ink} strokeWidth={2.3} />,
    },
    low: {
      label: 'Low',
      bg: '#DDF3E8',
      icon: <Leaf size={12} color={COLORS.ink} strokeWidth={2.3} />,
    },
  };

  const item = config[priority];

  return (
    <View style={[styles.pill, { backgroundColor: item.bg }, compact && styles.pillCompact]}>
      {item.icon}
      <Text style={styles.pillText}>{item.label}</Text>
    </View>
  );
};

export const StatusPill: React.FC<{ status: TaskStatus }> = ({ status }) => {
  const labels: Record<TaskStatus, string> = {
    todo: 'Todo',
    in_progress: 'In Progress',
    done: 'Done',
  };

  return (
    <View style={[styles.pill, { backgroundColor: 'rgba(255,255,255,0.65)' }]}>
      <StatusCircle status={status} size={14} />
      <Text style={styles.pillText}>{labels[status]}</Text>
    </View>
  );
};

export const CategoryChip: React.FC<{
  category?: Category | null;
  selected?: boolean;
  onPress?: () => void;
}> = ({ category, selected, onPress }) => {
  const name = category?.name ?? 'General';
  const color = category?.color ?? COLORS.sky;
  const icon = category?.icon ?? 'sparkles';

  const body = (
    <View
      style={[
        styles.catChip,
        { backgroundColor: color },
        selected && styles.catChipSelected,
      ]}
    >
      <CategoryIcon name={icon} size={13} color={COLORS.ink} />
      <Text style={styles.catChipText}>{name}</Text>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {body}
      </TouchableOpacity>
    );
  }
  return body;
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1.2,
    borderColor: COLORS.ink,
  },
  pillCompact: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    color: COLORS.ink,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1.4,
    borderColor: COLORS.ink,
  },
  catChipSelected: {
    borderWidth: 2.4,
  },
  catChipText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.ink,
  },
});
