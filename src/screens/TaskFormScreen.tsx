import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, Plus } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FloatingInput } from '../components/CommonUI';
import { CategoryChip, PriorityPill, StatusCircle } from '../components/Pills';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { Priority, RootStackParamList, TaskStatus } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskForm'>;

const toInputDate = (iso?: string | null) => {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
};

export const TaskFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const editTaskId = route.params?.taskId;
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { tasks, categories, createTask, updateTask } = useApp();

  const existing = useMemo(
    () => tasks.find((t) => t.id === editTaskId),
    [editTaskId, tasks]
  );

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(
    existing?.category_id ?? categories[0]?.id ?? null
  );
  const [priority, setPriority] = useState<Priority>(existing?.priority ?? 'medium');
  const [status, setStatus] = useState<TaskStatus>(existing?.status ?? 'todo');
  const [deadlineText, setDeadlineText] = useState(
    existing
      ? existing.deadline
        ? toInputDate(existing.deadline)
        : ''
      : route.params?.defaultDate
      ? `${route.params.defaultDate} 17:00`
      : toInputDate(new Date(Date.now() + 3600 * 1000 * 3).toISOString())
  );
  const [saving, setSaving] = useState(false);

  const [errors, setErrors] = useState<{
    title?: string;
    category?: string;
    deadline?: string;
  }>({});

  const applyQuickDate = (daysAhead: number) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    d.setHours(17, 0, 0, 0);
    setDeadlineText(toInputDate(d.toISOString()));
    setErrors((e) => ({ ...e, deadline: undefined }));
  };

  const handleSave = async () => {
    const nextErrors: typeof errors = {};
    if (!title.trim()) {
      nextErrors.title = 'Task title is required.';
    }
    if (categories.length > 0 && !categoryId) {
      nextErrors.category = 'Please choose a category.';
    }

    let parsedDeadline: string | null = null;
    if (deadlineText.trim()) {
      const normalized = deadlineText.trim().replace(' ', 'T');
      const d = new Date(normalized);
      if (Number.isNaN(d.getTime())) {
        nextErrors.deadline = 'Use format YYYY-MM-DD HH:mm (e.g. 2026-12-20 17:00).';
      } else {
        parsedDeadline = d.toISOString();
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      if (existing) {
        const { error } = await updateTask(existing.id, {
          title,
          description,
          category_id: categoryId,
          priority,
          status,
          deadline: parsedDeadline,
        });
        if (error) showToast(error, 'error');
        else {
          showToast('Task updated!');
          navigation.goBack();
        }
      } else {
        const { error } = await createTask({
          title,
          description,
          category_id: categoryId,
          priority,
          status,
          deadline: parsedDeadline,
        });
        if (error) showToast(error, 'error');
        else {
          showToast('Task created!');
          navigation.goBack();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[
                styles.backBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <ArrowLeft size={20} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              {existing ? 'Edit' : 'New'}{' '}
              <Text style={styles.italic}>Task</Text>
            </Text>
            <View style={{ width: 44 }} />
          </View>

          <FloatingInput
            label="Title *"
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              if (errors.title) setErrors((e) => ({ ...e, title: undefined }));
            }}
            placeholder="e.g. Design TaskFlow dashboard"
            error={errors.title}
          />

          <FloatingInput
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Add notes, links, or checklist details..."
            multiline
          />

          {/* Category picker */}
          <View style={styles.fieldBlock}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: theme.text }]}>Category</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Categories')}
                style={styles.manageCatBtn}
              >
                <Plus size={14} color={theme.text} />
                <Text style={[styles.manageCatText, { color: theme.text }]}>
                  Manage
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.chipWrap}>
              {categories.map((c) => (
                <CategoryChip
                  key={c.id}
                  category={c}
                  selected={categoryId === c.id}
                  onPress={() => {
                    setCategoryId(c.id);
                    setErrors((e) => ({ ...e, category: undefined }));
                  }}
                />
              ))}
            </View>
            {!!errors.category && (
              <Text style={styles.errorText}>{errors.category}</Text>
            )}
          </View>

          {/* Priority picker */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.label, { color: theme.text }]}>Priority</Text>
            <View style={styles.rowGap}>
              {(['high', 'medium', 'low'] as Priority[]).map((p) => {
                const active = priority === p;
                return (
                  <TouchableOpacity
                    key={p}
                    onPress={() => setPriority(p)}
                    style={[
                      styles.pickerWrap,
                      active && styles.pickerActive,
                    ]}
                  >
                    <PriorityPill priority={p} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Deadline picker */}
          <View style={styles.fieldBlock}>
            <FloatingInput
              label="Deadline (YYYY-MM-DD HH:mm)"
              value={deadlineText}
              onChangeText={setDeadlineText}
              placeholder="2026-12-20 17:00"
              error={errors.deadline}
            />
            <View style={styles.quickDates}>
              {[
                { label: 'Today', days: 0 },
                { label: 'Tomorrow', days: 1 },
                { label: '+3 Days', days: 3 },
                { label: '+1 Week', days: 7 },
              ].map((q) => (
                <TouchableOpacity
                  key={q.label}
                  onPress={() => applyQuickDate(q.days)}
                  style={[
                    styles.quickBtn,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.quickBtnText, { color: theme.text }]}>
                    {q.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Status picker */}
          <View style={styles.fieldBlock}>
            <Text style={[styles.label, { color: theme.text }]}>Status</Text>
            <View style={styles.rowGap}>
              {(
                [
                  { key: 'todo', label: 'Todo' },
                  { key: 'in_progress', label: 'In Progress' },
                  { key: 'done', label: 'Done' },
                ] as { key: TaskStatus; label: string }[]
              ).map((s) => {
                const active = status === s.key;
                return (
                  <TouchableOpacity
                    key={s.key}
                    onPress={() => setStatus(s.key)}
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: active ? COLORS.yellow : theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <StatusCircle status={s.key} size={16} />
                    <Text
                      style={[
                        styles.statusText,
                        { color: active ? COLORS.ink : theme.text },
                      ]}
                    >
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleSave}
            disabled={saving}
            style={styles.saveBtn}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>
                {existing ? 'Save Changes' : 'Create Task'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 26,
  },
  italic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 29,
    fontStyle: 'italic',
  },
  fieldBlock: {
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  manageCatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  manageCatText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rowGap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerWrap: {
    borderRadius: RADII.pill,
    padding: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  pickerActive: {
    borderColor: COLORS.ink,
  },
  quickDates: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1.2,
  },
  quickBtnText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.pill,
    borderWidth: 1.4,
  },
  statusText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  errorText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    color: COLORS.danger,
  },
  saveBtn: {
    marginTop: 8,
    backgroundColor: COLORS.ink,
    height: 56,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: FONTS.headingBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
});
