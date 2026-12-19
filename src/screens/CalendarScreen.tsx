import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DottedLineChart, WeekDayItem, WeekDayPills } from '../components/Charts';
import { EmptyStateView, TaskCard } from '../components/CommonUI';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { MainTabParamList, RootStackParamList, Task } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Calendar'>,
  NativeStackScreenProps<RootStackParamList>
>;

const DAY_NAMES = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

const toDateKey = (d: Date) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getMonday = (ref: Date) => {
  const d = new Date(ref);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const CalendarScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { tasks, categories, changeTaskStatus } = useApp();

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(new Date()));

  const weekStart = useMemo(() => {
    const mon = getMonday(new Date());
    mon.setDate(mon.getDate() + weekOffset * 7);
    return mon;
  }, [weekOffset]);

  const weekDays: WeekDayItem[] = useMemo(() => {
    return DAY_NAMES.map((label, idx) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + idx);
      const key = toDateKey(d);
      const hasTasks = tasks.some(
        (t) => t.deadline && toDateKey(new Date(t.deadline)) === key
      );
      return {
        label,
        dateKey: key,
        dayNum: d.getDate(),
        hasTasks,
      };
    });
  }, [tasks, weekStart]);

  const monthLabel = useMemo(() => {
    const mid = new Date(weekStart);
    mid.setDate(weekStart.getDate() + 3);
    return mid.toLocaleDateString([], { month: 'long', year: 'numeric' });
  }, [weekStart]);

  const dayTasks = useMemo(() => {
    return tasks
      .filter(
        (t) => t.deadline && toDateKey(new Date(t.deadline)) === selectedDateKey
      )
      .sort(
        (a, b) =>
          new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime()
      );
  }, [selectedDateKey, tasks]);

  const completedCounts = useMemo(() => {
    return weekDays.map((wd) =>
      tasks.filter(
        (t) =>
          t.status === 'done' &&
          ((t.deadline && toDateKey(new Date(t.deadline)) === wd.dateKey) ||
            toDateKey(new Date(t.updated_at)) === wd.dateKey)
      ).length
    );
  }, [tasks, weekDays]);

  const highlightIdx = Math.max(
    0,
    weekDays.findIndex((d) => d.dateKey === selectedDateKey)
  );

  const handleToggleDone = async (task: Task) => {
    const next = task.status === 'done' ? 'todo' : 'done';
    const { error } = await changeTaskStatus(task.id, next);
    if (error) showToast(error, 'error');
    else showToast(next === 'done' ? 'Task completed!' : 'Moved to Todo');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>
            Calen<Text style={styles.titleItalic}>dar</Text>
          </Text>

          <View style={styles.monthNav}>
            <TouchableOpacity
              onPress={() => setWeekOffset((w) => w - 1)}
              style={[
                styles.arrowBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <ChevronLeft size={18} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.monthText, { color: theme.text }]}>
              {monthLabel}
            </Text>
            <TouchableOpacity
              onPress={() => setWeekOffset((w) => w + 1)}
              style={[
                styles.arrowBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <ChevronRight size={18} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        <WeekDayPills
          days={weekDays}
          selectedDateKey={selectedDateKey}
          onSelect={setSelectedDateKey}
        />

        {/* Selected day schedule */}
        <View style={styles.dayHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Schedule{' '}
            <Text style={styles.sectionSub}>({dayTasks.length})</Text>
          </Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('TaskForm', { defaultDate: selectedDateKey })
            }
            style={styles.addBtn}
          >
            <Plus size={14} color={COLORS.ink} />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {dayTasks.length === 0 ? (
          <EmptyStateView
            title="Free day!"
            subtitle="No tasks scheduled for this date."
            actionLabel="Schedule Task"
            onAction={() =>
              navigation.navigate('TaskForm', { defaultDate: selectedDateKey })
            }
          />
        ) : (
          <View style={{ gap: 12 }}>
            {dayTasks.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                category={categories.find((c) => c.id === t.category_id) ?? null}
                onPress={() => navigation.navigate('TaskDetail', { taskId: t.id })}
                onToggleDone={() => handleToggleDone(t)}
              />
            ))}
          </View>
        )}

        {/* Dotted line chart */}
        <DottedLineChart
          labels={DAY_NAMES}
          values={completedCounts}
          highlightIndex={highlightIdx}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 120,
    gap: 18,
  },
  header: {
    gap: 10,
  },
  title: {
    fontFamily: FONTS.headingBold,
    fontSize: 36,
  },
  titleItalic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 40,
    fontStyle: 'italic',
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrowBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthText: {
    fontFamily: FONTS.headingSemi,
    fontSize: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 20,
  },
  sectionSub: {
    fontFamily: FONTS.body,
    fontSize: 15,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.mint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1.3,
    borderColor: COLORS.ink,
  },
  addBtnText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.ink,
  },
});
