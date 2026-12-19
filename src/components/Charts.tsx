import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  Path,
  Pattern,
  Rect,
} from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const CircularProgress: React.FC<{
  percentage: number;
  size?: number;
  strokeWidth?: number;
}> = ({ percentage, size = 96, strokeWidth = 10 }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const anim = useRef(new Animated.Value(0)).current;
  const [displayNum, setDisplayNum] = useState(0);

  useEffect(() => {
    anim.setValue(0);
    const id = anim.addListener(({ value }) => {
      setDisplayNum(Math.round(value));
    });
    Animated.timing(anim, {
      toValue: clamped,
      duration: 500,
      useNativeDriver: false,
    }).start();
    return () => anim.removeListener(id);
  }, [clamped]);

  const strokeDashoffset = anim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(27,27,31,0.16)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.ink}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={styles.ringText}>{displayNum}%</Text>
    </View>
  );
};

export interface WeekDayItem {
  label: string; // MO, TU, ...
  dateKey: string; // YYYY-MM-DD
  dayNum: number;
  hasTasks: boolean;
}

export const WeekDayPills: React.FC<{
  days: WeekDayItem[];
  selectedDateKey: string;
  onSelect: (dateKey: string) => void;
}> = ({ days, selectedDateKey, onSelect }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.weekRow}>
      {days.map((d) => {
        const active = d.dateKey === selectedDateKey;
        return (
          <TouchableOpacity
            key={d.dateKey}
            onPress={() => onSelect(d.dateKey)}
            activeOpacity={0.8}
            style={[
              styles.dayPill,
              {
                backgroundColor: active ? COLORS.yellow : theme.surface,
                borderColor: active ? COLORS.ink : theme.border,
              },
            ]}
          >
            <Text
              style={[
                styles.dayLabel,
                { color: active ? COLORS.ink : theme.textMuted },
              ]}
            >
              {d.label}
            </Text>
            <Text
              style={[
                styles.dayNum,
                { color: active ? COLORS.ink : theme.text },
              ]}
            >
              {d.dayNum}
            </Text>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: d.hasTasks
                    ? active
                      ? COLORS.ink
                      : COLORS.coral
                    : 'transparent',
                },
              ]}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export const DottedLineChart: React.FC<{
  labels: string[];
  values: number[];
  highlightIndex: number;
}> = ({ labels, values, highlightIndex }) => {
  const { theme } = useTheme();
  const width = 310;
  const height = 135;
  const padX = 20;
  const padTop = 18;
  const padBottom = 28;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;
  const maxVal = Math.max(4, ...values);

  const points = values.map((v, i) => {
    const x = padX + (i / Math.max(1, values.length - 1)) * chartW;
    const y = padTop + chartH - (v / maxVal) * chartH;
    return { x, y, v };
  });

  const pathData = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const hi = points[highlightIndex] ?? points[0];

  return (
    <View
      style={[
        styles.chartCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.chartHeader}>
        <Text style={[styles.chartTitle, { color: theme.text }]}>
          Completed this week
        </Text>
        <View style={styles.chartBadge}>
          <Text style={styles.chartBadgeText}>
            {values.reduce((a, b) => a + b, 0)} done
          </Text>
        </View>
      </View>

      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <Pattern
            id="hatch"
            width="6"
            height="6"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <Line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke={COLORS.ink}
              strokeWidth="2"
              strokeOpacity="0.28"
            />
          </Pattern>
        </Defs>

        {/* Horizontal guide lines */}
        {[0, 0.5, 1].map((r, idx) => {
          const y = padTop + chartH * r;
          return (
            <Line
              key={idx}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke={theme.isDark ? '#34343F' : '#E5DEC9'}
              strokeWidth={1}
              strokeDasharray="3 4"
            />
          );
        })}

        {/* Hatched highlight bar for selected day */}
        {hi && (
          <Rect
            x={hi.x - 14}
            y={padTop}
            width={28}
            height={chartH}
            rx={10}
            fill="url(#hatch)"
            stroke={COLORS.pink}
            strokeWidth={1.5}
          />
        )}

        {/* Dotted line */}
        <Path
          d={pathData}
          fill="none"
          stroke={theme.text}
          strokeWidth={2.5}
          strokeDasharray="4 5"
          strokeLinecap="round"
        />

        {/* Points */}
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={i === highlightIndex ? 6 : 4}
            fill={i === highlightIndex ? COLORS.yellow : COLORS.lavender}
            stroke={COLORS.ink}
            strokeWidth={2}
          />
        ))}
      </Svg>

      <View style={styles.chartLabels}>
        {labels.map((l, i) => (
          <Text
            key={l + i}
            style={[
              styles.chartLabelText,
              {
                color: i === highlightIndex ? theme.text : theme.textMuted,
                fontFamily: i === highlightIndex ? FONTS.bodyBold : FONTS.body,
              },
            ]}
          >
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  ringText: {
    position: 'absolute',
    fontFamily: FONTS.headingBold,
    fontSize: 22,
    color: COLORS.ink,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 3,
  },
  dayLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 10,
  },
  dayNum: {
    fontFamily: FONTS.headingBold,
    fontSize: 15,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 2,
  },
  chartCard: {
    borderRadius: RADII.card,
    borderWidth: 1.5,
    padding: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chartTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 16,
  },
  chartBadge: {
    backgroundColor: COLORS.mint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1.2,
    borderColor: COLORS.ink,
  },
  chartBadgeText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    color: COLORS.ink,
  },
  chartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: -12,
  },
  chartLabelText: {
    fontSize: 11,
  },
});
