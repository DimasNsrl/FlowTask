import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Calendar, Clock, Edit3, Trash2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmDialog, formatDeadlineShort } from '../components/CommonUI';
import { CategoryChip, PriorityPill, StatusCircle } from '../components/Pills';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { RootStackParamList, TaskStatus } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;

const STATUS_OPTIONS: { key: TaskStatus; label: string }[] = [
  { key: 'todo', label: 'Todo' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export const TaskDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { taskId } = route.params;
  const { theme } = useTheme();
  const { showToast } = useToast();
  const {
    tasks,
    categories,
    historyByTask,
    changeTaskStatus,
    deleteTask,
    fetchTaskHistory,
  } = useApp();

  const [confirmOpen, setConfirmOpen] = useState(false);

  const task = tasks.find((t) => t.id === taskId);
  const category = categories.find((c) => c.id === task?.category_id) ?? null;
  const history = historyByTask[taskId] ?? [];

  useEffect(() => {
    fetchTaskHistory(taskId);
  }, [taskId]);

  if (!task) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.missingWrap}>
          <Text style={[styles.missingText, { color: theme.text }]}>
            Task not found.
          </Text>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backPill}
          >
            <Text style={styles.backPillText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleStatusChange = async (next: TaskStatus) => {
    const { error } = await changeTaskStatus(task.id, next);
    if (error) showToast(error, 'error');
    else showToast(next === 'done' ? 'Task completed!' : 'Status updated');
  };

  const handleDelete = async () => {
    setConfirmOpen(false);
    const { error } = await deleteTask(task.id);
    if (error) {
      showToast(error, 'error');
    } else {
      showToast('Task deleted', 'info');
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.iconBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ArrowLeft size={20} color={theme.text} />
          </TouchableOpacity>

          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('TaskForm', { taskId: task.id })}
              style={[
                styles.iconBtn,
                { backgroundColor: COLORS.yellow, borderColor: COLORS.ink },
              ]}
            >
              <Edit3 size={18} color={COLORS.ink} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setConfirmOpen(true)}
              style={[
                styles.iconBtn,
                { backgroundColor: COLORS.coral, borderColor: COLORS.ink },
              ]}
            >
              <Trash2 size={18} color={COLORS.ink} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Large colored header block */}
        <View
          style={[
            styles.heroCard,
            { backgroundColor: category?.color ?? COLORS.sky },
          ]}
        >
          <View style={styles.heroMetaRow}>
            <CategoryChip category={category} />
            <PriorityPill priority={task.priority} />
          </View>

          <Text style={styles.heroTitle}>{task.title}</Text>

          <View style={styles.deadlineRow}>
            <Calendar size={15} color={COLORS.ink} />
            <Text style={styles.deadlineText}>
              {formatDeadlineShort(task.deadline)}
            </Text>
          </View>

          {!!task.description && (
            <Text style={styles.heroDesc}>{task.description}</Text>
          )}
        </View>

        {/* Status segmented control */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Status
          </Text>
          <View
            style={[
              styles.segmentWrap,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {STATUS_OPTIONS.map((opt) => {
              const active = task.status === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => handleStatusChange(opt.key)}
                  style={[
                    styles.segmentBtn,
                    active && { backgroundColor: COLORS.yellow },
                  ]}
                >
                  <StatusCircle status={opt.key} size={16} />
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? COLORS.ink : theme.text },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Task History */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Task <Text style={styles.italic}>History</Text>
          </Text>

          {history.length === 0 ? (
            <View
              style={[
                styles.emptyHistory,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.emptyHistoryText, { color: theme.textMuted }]}>
                No activity recorded yet.
              </Text>
            </View>
          ) : (
            <View style={styles.historyList}>
              {history.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.historyItem,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <View style={styles.historyDot} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[styles.historyAction, { color: theme.text }]}>
                      {item.action}
                    </Text>
                    <View style={styles.historyTimeRow}>
                      <Clock size={12} color={theme.textMuted} />
                      <Text
                        style={[styles.historyTime, { color: theme.textMuted }]}
                      >
                        {new Date(item.created_at).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={confirmOpen}
        title="Delete task?"
        message={`"${task.title}" and its history will be permanently removed.`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 20,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topActions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: RADII.card,
    borderWidth: 1.8,
    borderColor: COLORS.ink,
    padding: 22,
    gap: 14,
  },
  heroMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  heroTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 28,
    lineHeight: 33,
    color: COLORS.ink,
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deadlineText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.ink,
  },
  heroDesc: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.ink,
    marginTop: 4,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 20,
  },
  italic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 23,
    fontStyle: 'italic',
  },
  segmentWrap: {
    flexDirection: 'row',
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RADII.pill,
  },
  segmentText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  historyList: {
    gap: 10,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    borderWidth: 1.4,
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.lavender,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
  },
  historyAction: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
  },
  historyTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  historyTime: {
    fontFamily: FONTS.body,
    fontSize: 12,
  },
  emptyHistory: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1.4,
    alignItems: 'center',
  },
  emptyHistoryText: {
    fontFamily: FONTS.body,
    fontSize: 13,
  },
  missingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  missingText: {
    fontFamily: FONTS.headingBold,
    fontSize: 20,
  },
  backPill: {
    backgroundColor: COLORS.ink,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADII.pill,
  },
  backPillText: {
    fontFamily: FONTS.bodySemi,
    color: '#FFFFFF',
  },
});
