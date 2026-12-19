import { ArrowUpRight, Calendar, Eye, EyeOff, RefreshCw } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { Category, Task } from '../types';
import { EmptyIllustration, ErrorIllustration } from './Assets';
import { CategoryChip, PriorityPill, StatusCircle } from './Pills';

export const formatDeadlineShort = (iso: string | null) => {
  if (!iso) return 'No deadline';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'No deadline';
  const today = new Date();
  const isToday =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();
  if (isToday) {
    return `Today, ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

export const PastelStatTile: React.FC<{
  title: string;
  count: number;
  bgColor: string;
  onPress?: () => void;
}> = ({ title, count, bgColor, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.85}
    onPress={onPress}
    style={[styles.statTile, { backgroundColor: bgColor }]}
  >
    <View style={styles.statTop}>
      <Text style={styles.statCount}>{count}</Text>
      <View style={styles.statArrow}>
        <ArrowUpRight size={16} color={COLORS.ink} strokeWidth={2.4} />
      </View>
    </View>
    <View style={styles.statBottom}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statCheck}>Check</Text>
    </View>
  </TouchableOpacity>
);

export const TaskCard: React.FC<{
  task: Task;
  category?: Category | null;
  onPress: () => void;
  onToggleDone: () => void;
  tiltDeg?: number;
}> = ({ task, category, onPress, onToggleDone, tiltDeg = 0 }) => {
  const bg = category?.color ?? COLORS.sky;
  const isDone = task.status === 'done';

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={[
        styles.taskCard,
        {
          backgroundColor: bg,
          transform: tiltDeg !== 0 ? [{ rotate: `${tiltDeg}deg` }] : undefined,
        },
      ]}
    >
      <View style={styles.taskHeader}>
        <CategoryChip category={category} />
        <StatusCircle status={task.status} size={26} onPress={onToggleDone} />
      </View>

      <Text
        style={[
          styles.taskTitle,
          isDone && { textDecorationLine: 'line-through', opacity: 0.65 },
        ]}
        numberOfLines={2}
      >
        {task.title}
      </Text>

      <View style={styles.taskFooter}>
        <PriorityPill priority={task.priority} compact />
        <View style={styles.deadlineRow}>
          <Calendar size={13} color={COLORS.ink} strokeWidth={2.2} />
          <Text style={styles.deadlineText}>{formatDeadlineShort(task.deadline)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const StackedTiltedCards: React.FC<{
  tasks: Task[];
  categories: Category[];
  onPressTask: (taskId: string) => void;
  onToggleDone: (task: Task) => void;
}> = ({ tasks, categories, onPressTask, onToggleDone }) => {
  const angles = [-1.4, 1.2, -0.8];
  const visible = tasks.slice(0, 3);

  return (
    <View style={styles.stackedWrap}>
      {visible.map((t, idx) => {
        const cat = categories.find((c) => c.id === t.category_id) ?? null;
        return (
          <View
            key={t.id}
            style={{
              marginTop: idx === 0 ? 0 : -10,
              zIndex: visible.length - idx,
            }}
          >
            <TaskCard
              task={t}
              category={cat}
              tiltDeg={angles[idx % angles.length]}
              onPress={() => onPressTask(t.id)}
              onToggleDone={() => onToggleDone(t)}
            />
          </View>
        );
      })}
    </View>
  );
};

export const FloatingInput: React.FC<{
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words';
  multiline?: boolean;
  editable?: boolean;
}> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  multiline = false,
  editable = true,
}) => {
  const { theme } = useTheme();
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));
  const shakeX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (error) {
      Animated.sequence([
        Animated.timing(shakeX, { toValue: -7, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 7, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: -4, duration: 55, useNativeDriver: true }),
        Animated.timing(shakeX, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]).start();
    }
  }, [error]);

  return (
    <Animated.View style={[styles.inputGroup, { transform: [{ translateX: shakeX }] }]}>
      <Text style={[styles.inputLabel, { color: theme.text }]}>{label}</Text>
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: editable ? theme.inputBg : theme.surfaceAlt,
            borderColor: error ? COLORS.danger : theme.border,
          },
          multiline && { minHeight: 96, alignItems: 'flex-start', paddingVertical: 12 },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          editable={editable}
          style={[
            styles.textInput,
            { color: theme.text },
            multiline && { textAlignVertical: 'top' },
          ]}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setHidden((v) => !v)} hitSlop={8}>
            {hidden ? (
              <Eye size={19} color={theme.textMuted} />
            ) : (
              <EyeOff size={19} color={theme.textMuted} />
            )}
          </TouchableOpacity>
        )}
      </View>
      {!!error && <Text style={styles.inputError}>{error}</Text>}
    </Animated.View>
  );
};

export const BottomSheet: React.FC<{
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ visible, onClose, title, children }) => {
  const { theme } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable
          style={[styles.sheetBox, { backgroundColor: theme.bg, borderColor: theme.border }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.sheetHandle} />
          <Text style={[styles.sheetTitle, { color: theme.text }]}>{title}</Text>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export const ConfirmDialog: React.FC<{
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = false,
  onCancel,
  onConfirm,
}) => {
  const { theme } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.dialogBackdrop} onPress={onCancel}>
        <Pressable
          style={[styles.dialogCard, { backgroundColor: theme.bg, borderColor: theme.border }]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.dialogTitle, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.dialogMessage, { color: theme.textMuted }]}>{message}</Text>
          <View style={styles.dialogActions}>
            <TouchableOpacity
              onPress={onCancel}
              style={[
                styles.dialogBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.dialogBtnText, { color: theme.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              style={[
                styles.dialogBtn,
                {
                  backgroundColor: destructive ? COLORS.coral : COLORS.ink,
                  borderColor: COLORS.ink,
                },
              ]}
            >
              <Text
                style={[
                  styles.dialogBtnText,
                  { color: destructive ? COLORS.ink : '#FFFFFF' },
                ]}
              >
                {confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export const LoadingSkeleton: React.FC = () => {
  const { theme } = useTheme();
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.9, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={{ gap: 14 }}>
      {[1, 2, 3].map((i) => (
        <Animated.View
          key={i}
          style={[
            styles.skeletonCard,
            {
              opacity: pulse,
              backgroundColor: theme.surfaceAlt,
              borderColor: theme.border,
            },
          ]}
        />
      ))}
    </View>
  );
};

export const EmptyStateView: React.FC<{
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.stateWrap}>
      <EmptyIllustration size={120} />
      <Text style={[styles.stateTitle, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.stateSub, { color: theme.textMuted }]}>{subtitle}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity onPress={onAction} style={styles.stateBtn}>
          <Text style={styles.stateBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export const ErrorStateView: React.FC<{
  message: string;
  onRetry: () => void;
}> = ({ message, onRetry }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.stateWrap}>
      <ErrorIllustration size={110} />
      <Text style={[styles.stateTitle, { color: theme.text }]}>Something went wrong</Text>
      <Text style={[styles.stateSub, { color: theme.textMuted }]}>{message}</Text>
      <TouchableOpacity onPress={onRetry} style={styles.stateBtn}>
        <RefreshCw size={15} color="#FFFFFF" />
        <Text style={styles.stateBtnText}>Try again</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  statTile: {
    flex: 1,
    borderRadius: RADII.tile,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    padding: 16,
    minHeight: 112,
    justifyContent: 'space-between',
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statCount: {
    fontFamily: FONTS.headingBold,
    fontSize: 30,
    color: COLORS.ink,
  },
  statArrow: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.65)',
    borderWidth: 1.2,
    borderColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  statTitle: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.ink,
    flexShrink: 1,
  },
  statCheck: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    color: COLORS.ink,
    textDecorationLine: 'underline',
  },
  taskCard: {
    borderRadius: RADII.card,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    padding: 18,
    gap: 12,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 19,
    color: COLORS.ink,
    lineHeight: 24,
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  deadlineText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.ink,
  },
  stackedWrap: {
    paddingVertical: 4,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.input,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    minHeight: 50,
    gap: 8,
  },
  textInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 15,
    paddingVertical: 10,
  },
  inputError: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.danger,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18,18,22,0.55)',
    justifyContent: 'flex-end',
  },
  sheetBox: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 2,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    padding: 22,
    paddingBottom: 34,
    gap: 16,
  },
  sheetHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#C5C0B4',
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 22,
  },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18,18,22,0.55)',
    justifyContent: 'center',
    padding: 24,
  },
  dialogCard: {
    borderRadius: RADII.card,
    borderWidth: 2,
    padding: 22,
    gap: 12,
  },
  dialogTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 20,
  },
  dialogMessage: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 20,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  dialogBtn: {
    flex: 1,
    height: 46,
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogBtnText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
  },
  skeletonCard: {
    height: 112,
    borderRadius: RADII.card,
    borderWidth: 1.5,
  },
  stateWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 10,
  },
  stateTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 20,
    textAlign: 'center',
  },
  stateSub: {
    fontFamily: FONTS.body,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  stateBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  stateBtnText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
