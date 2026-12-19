import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Bell, Calendar, Search, Tags } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AvatarIllustration } from '../components/Assets';
import { CircularProgress } from '../components/Charts';
import {
  EmptyStateView,
  ErrorStateView,
  LoadingSkeleton,
  PastelStatTile,
  StackedTiltedCards,
  formatDeadlineShort,
} from '../components/CommonUI';
import { PriorityPill } from '../components/Pills';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { MainTabParamList, RootStackParamList, Task } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

type ProgressScope = 'today' | 'week' | 'all';

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const {
    profile,
    tasks,
    categories,
    dataLoading,
    dataError,
    refreshData,
    changeTaskStatus,
  } = useApp();

  const [scope, setScope] = useState<ProgressScope>('today');

  const firstName = profile?.full_name?.split(' ')[0] || 'Alex';

  const todayTasks = useMemo(() => {
    const now = new Date();
    return tasks.filter((t) => {
      if (!t.deadline) return true;
      const d = new Date(t.deadline);
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    });
  }, [tasks]);

  const scopeTasks = useMemo(() => {
    if (scope === 'today') return todayTasks;
    if (scope === 'week') {
      const now = new Date();
      const weekAhead = new Date(now.getTime() + 7 * 86400000);
      return tasks.filter((t) => {
        if (!t.deadline) return true;
        const d = new Date(t.deadline);
        return d <= weekAhead;
      });
    }
    return tasks;
  }, [scope, tasks, todayTasks]);

  const progressPct = useMemo(() => {
    if (scopeTasks.length === 0) return 0;
    const doneCount = scopeTasks.filter((t) => t.status === 'done').length;
    return Math.round((doneCount / scopeTasks.length) * 100);
  }, [scopeTasks]);

  const stats = useMemo(() => {
    const now = Date.now();
    const in48h = now + 48 * 3600 * 1000;
    return {
      total: tasks.length,
      inProgress: tasks.filter((t) => t.status === 'in_progress').length,
      done: tasks.filter((t) => t.status === 'done').length,
      nearDeadline: tasks.filter((t) => {
        if (!t.deadline || t.status === 'done') return false;
        const time = new Date(t.deadline).getTime();
        return time >= now - 86400000 && time <= in48h;
      }).length,
    };
  }, [tasks]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => t.deadline && t.status !== 'done')
      .sort(
        (a, b) =>
          new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime()
      )
      .slice(0, 6);
  }, [tasks]);

  const handleToggleDone = async (task: Task) => {
    const next = task.status === 'done' ? 'todo' : 'done';
    const { error } = await changeTaskStatus(task.id, next);
    if (error) showToast(error, 'error');
    else showToast(next === 'done' ? 'Task completed!' : 'Moved back to Todo');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={dataLoading} onRefresh={refreshData} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Profile')}
            style={styles.userRow}
            activeOpacity={0.8}
          >
            <AvatarIllustration
              avatarId={profile?.avatar_id}
              avatarUrl={profile?.avatar_url}
              size={48}
            />
            <View>
              <Text style={[styles.greetingSub, { color: theme.textMuted }]}>
                Let&apos;s plan today
              </Text>
              <Text style={[styles.greeting, { color: theme.text }]}>
                Hello, <Text style={styles.greetingItalic}>{firstName}!</Text>
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Tasks')}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Search size={19} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Categories')}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Tags size={19} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                showToast(
                  `${stats.nearDeadline} task(s) near deadline`,
                  'info'
                )
              }
              style={[
                styles.iconBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Bell size={19} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        {dataError ? (
          <ErrorStateView message={dataError} onRetry={refreshData} />
        ) : dataLoading && tasks.length === 0 ? (
          <LoadingSkeleton />
        ) : (
          <>
            {/* Large pastel progress card */}
            <View style={styles.progressCard}>
              <View style={styles.progressLeft}>
                <View style={styles.scopeRow}>
                  {(['today', 'week', 'all'] as ProgressScope[]).map((s) => (
                    <TouchableOpacity
                      key={s}
                      onPress={() => setScope(s)}
                      style={[
                        styles.scopePill,
                        scope === s && styles.scopePillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.scopeText,
                          scope === s && { color: '#FFFFFF' },
                        ]}
                      >
                        {s === 'today' ? 'Today' : s === 'week' ? 'Week' : 'All'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.progressTitle}>
                  Plan it. <Text style={styles.progressItalic}>Do it.</Text> Done.
                </Text>
                <Text style={styles.progressSub}>
                  {scopeTasks.filter((t) => t.status === 'done').length} of{' '}
                  {scopeTasks.length} tasks completed
                </Text>
              </View>

              <CircularProgress percentage={progressPct} size={94} strokeWidth={10} />
            </View>

            {/* 2x2 Grid of pastel stat tiles */}
            <View style={styles.grid}>
              <View style={styles.gridRow}>
                <PastelStatTile
                  title="Total Tasks"
                  count={stats.total}
                  bgColor={COLORS.lavender}
                  onPress={() => navigation.navigate('Tasks')}
                />
                <PastelStatTile
                  title="In Progress"
                  count={stats.inProgress}
                  bgColor={COLORS.pink}
                  onPress={() => navigation.navigate('Tasks')}
                />
              </View>
              <View style={styles.gridRow}>
                <PastelStatTile
                  title="Done"
                  count={stats.done}
                  bgColor={COLORS.mint}
                  onPress={() => navigation.navigate('Tasks')}
                />
                <PastelStatTile
                  title="Near Deadline"
                  count={stats.nearDeadline}
                  bgColor={COLORS.coral}
                  onPress={() => navigation.navigate('Tasks')}
                />
              </View>
            </View>

            {/* Today's Tasks */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Today&apos;s <Text style={styles.sectionItalic}>Tasks</Text>
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Tasks')}>
                <Text style={[styles.seeAll, { color: theme.textMuted }]}>
                  See all
                </Text>
              </TouchableOpacity>
            </View>

            {todayTasks.length === 0 ? (
              <EmptyStateView
                title="No tasks for today"
                subtitle="Tap the + button below to add your first task."
                actionLabel="Create Task"
                onAction={() => navigation.navigate('TaskForm')}
              />
            ) : (
              <StackedTiltedCards
                tasks={todayTasks}
                categories={categories}
                onPressTask={(taskId) =>
                  navigation.navigate('TaskDetail', { taskId })
                }
                onToggleDone={handleToggleDone}
              />
            )}

            {/* Upcoming deadlines horizontal list */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Upcoming <Text style={styles.sectionItalic}>Deadlines</Text>
              </Text>
            </View>

            {upcomingTasks.length === 0 ? (
              <View
                style={[
                  styles.emptyInline,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.emptyInlineText, { color: theme.textMuted }]}>
                  No upcoming deadlines scheduled.
                </Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              >
                {upcomingTasks.map((t) => {
                  const cat = categories.find((c) => c.id === t.category_id);
                  return (
                    <TouchableOpacity
                      key={t.id}
                      onPress={() =>
                        navigation.navigate('TaskDetail', { taskId: t.id })
                      }
                      style={[
                        styles.upcomingCard,
                        { backgroundColor: cat?.color ?? COLORS.sky },
                      ]}
                      activeOpacity={0.88}
                    >
                      <PriorityPill priority={t.priority} compact />
                      <Text style={styles.upcomingTitle} numberOfLines={2}>
                        {t.title}
                      </Text>
                      <View style={styles.upcomingDateRow}>
                        <Calendar size={12} color={COLORS.ink} />
                        <Text style={styles.upcomingDate}>
                          {formatDeadlineShort(t.deadline)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 118,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  greetingSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
  },
  greeting: {
    fontFamily: FONTS.headingBold,
    fontSize: 22,
  },
  greetingItalic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 25,
    fontStyle: 'italic',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    backgroundColor: COLORS.yellow,
    borderRadius: RADII.card,
    borderWidth: 1.6,
    borderColor: COLORS.ink,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  progressLeft: {
    flex: 1,
    gap: 8,
  },
  scopeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  scopePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderWidth: 1,
    borderColor: COLORS.ink,
  },
  scopePillActive: {
    backgroundColor: COLORS.ink,
  },
  scopeText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
    color: COLORS.ink,
  },
  progressTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 22,
    color: COLORS.ink,
  },
  progressItalic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 24,
    fontStyle: 'italic',
  },
  progressSub: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.ink,
  },
  grid: {
    gap: 12,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 22,
  },
  sectionItalic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 25,
    fontStyle: 'italic',
  },
  seeAll: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    textDecorationLine: 'underline',
  },
  horizontalList: {
    gap: 12,
    paddingRight: 8,
  },
  upcomingCard: {
    width: 175,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    padding: 14,
    gap: 10,
    justifyContent: 'space-between',
  },
  upcomingTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  upcomingDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  upcomingDate: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    color: COLORS.ink,
  },
  emptyInline: {
    borderRadius: RADII.card,
    borderWidth: 1.5,
    padding: 18,
    alignItems: 'center',
  },
  emptyInlineText: {
    fontFamily: FONTS.body,
    fontSize: 13,
  },
});
