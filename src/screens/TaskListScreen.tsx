import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  EmptyStateView,
  ErrorStateView,
  LoadingSkeleton,
  TaskCard,
} from '../components/CommonUI';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { MainTabParamList, Priority, RootStackParamList, Task, TaskStatus } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Tasks'>,
  NativeStackScreenProps<RootStackParamList>
>;

type StatusFilter = 'all' | TaskStatus;
type PriorityFilter = 'all' | Priority;

export const TaskListScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const {
    tasks,
    categories,
    dataLoading,
    dataError,
    refreshData,
    changeTaskStatus,
  } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [sortByDeadline, setSortByDeadline] = useState(true);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortByDeadline) {
      return [...list].sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0;
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      });
    }
    return list;
  }, [priorityFilter, query, sortByDeadline, statusFilter, tasks]);

  const handleToggleDone = async (task: Task) => {
    const next: TaskStatus = task.status === 'done' ? 'todo' : 'done';
    const { error } = await changeTaskStatus(task.id, next);
    if (error) showToast(error, 'error');
    else showToast(next === 'done' ? 'Task marked done!' : 'Moved to Todo');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <View style={styles.topArea}>
        <Text style={[styles.title, { color: theme.text }]}>
          My <Text style={styles.titleItalic}>tasks</Text>
        </Text>

        {/* Search bar with filter button */}
        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: theme.inputBg, borderColor: theme.border },
            ]}
          >
            <Search size={18} color={theme.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search tasks..."
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {!!query && (
              <TouchableOpacity onPress={() => setQuery('')}>
                <X size={16} color={theme.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setShowFilters((v) => !v)}
            style={[
              styles.filterBtn,
              {
                backgroundColor: showFilters ? COLORS.yellow : theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <SlidersHorizontal
              size={19}
              color={showFilters ? COLORS.ink : theme.text}
            />
          </TouchableOpacity>
        </View>

        {/* Status chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'todo', label: 'Todo' },
              { key: 'in_progress', label: 'In Progress' },
              { key: 'done', label: 'Done' },
            ] as { key: StatusFilter; label: string }[]
          ).map((item) => {
            const active = statusFilter === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => setStatusFilter(item.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? COLORS.ink : theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFFFFF' : theme.text },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Priority & sort drawer */}
        {showFilters && (
          <View
            style={[
              styles.filterDrawer,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.filterGroup}>
              <Text style={[styles.filterLabel, { color: theme.textMuted }]}>
                Priority:
              </Text>
              <View style={styles.priorityChips}>
                {(['all', 'high', 'medium', 'low'] as PriorityFilter[]).map((p) => {
                  const active = priorityFilter === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      onPress={() => setPriorityFilter(p)}
                      style={[
                        styles.miniChip,
                        {
                          backgroundColor: active ? COLORS.pink : theme.bg,
                          borderColor: theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.miniChipText,
                          { color: active ? COLORS.ink : theme.text },
                        ]}
                      >
                        {p.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setSortByDeadline((v) => !v)}
              style={[
                styles.sortBtn,
                {
                  backgroundColor: sortByDeadline ? COLORS.mint : theme.bg,
                  borderColor: theme.border,
                },
              ]}
            >
              <ArrowUpDown size={14} color={COLORS.ink} />
              <Text style={styles.sortText}>
                {sortByDeadline ? 'Sorted by deadline' : 'Newest first'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {dataError ? (
        <View style={{ paddingHorizontal: 20 }}>
          <ErrorStateView message={dataError} onRetry={refreshData} />
        </View>
      ) : dataLoading && tasks.length === 0 ? (
        <View style={{ paddingHorizontal: 20 }}>
          <LoadingSkeleton />
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              category={categories.find((c) => c.id === item.category_id) ?? null}
              onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
              onToggleDone={() => handleToggleDone(item)}
            />
          )}
          ListEmptyComponent={
            <EmptyStateView
              title="No matching tasks"
              subtitle="Try clearing filters or create a new task."
              actionLabel="Create Task"
              onAction={() => navigation.navigate('TaskForm')}
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topArea: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    gap: 12,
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
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 48,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 15,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1.4,
  },
  chipText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  filterDrawer: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 14,
    gap: 10,
  },
  filterGroup: {
    gap: 8,
  },
  filterLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  priorityChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  miniChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1.2,
  },
  miniChipText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1.2,
  },
  sortText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.ink,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 120,
  },
});
