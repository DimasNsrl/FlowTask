import { Session, User } from '@supabase/supabase-js';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Category,
  CategoryIconName,
  Priority,
  Task,
  TaskHistoryItem,
  TaskStatus,
  ThemeMode,
  UserProfile,
} from '../types';
import { useTheme } from './ThemeContext';

interface CreateTaskInput {
  title: string;
  description: string;
  category_id: string | null;
  priority: Priority;
  status: TaskStatus;
  deadline: string | null;
}

interface UpdateTaskInput extends Partial<CreateTaskInput> {}

interface AppContextValue {
  session: Session | null;
  user: User | null;
  authLoading: boolean;
  dataLoading: boolean;
  dataError: string | null;
  profile: UserProfile | null;
  categories: Category[];
  tasks: Task[];
  historyByTask: Record<string, TaskHistoryItem[]>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsConfirmation?: boolean }>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshData: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<{ task: Task | null; error: string | null }>;
  updateTask: (
    taskId: string,
    input: UpdateTaskInput
  ) => Promise<{ task: Task | null; error: string | null }>;
  changeTaskStatus: (
    taskId: string,
    newStatus: TaskStatus
  ) => Promise<{ error: string | null }>;
  deleteTask: (taskId: string) => Promise<{ error: string | null }>;
  createCategory: (
    name: string,
    color: string,
    icon: CategoryIconName
  ) => Promise<{ error: string | null }>;
  updateCategory: (
    id: string,
    name: string,
    color: string,
    icon: CategoryIconName
  ) => Promise<{ error: string | null }>;
  deleteCategory: (id: string) => Promise<{ error: string | null }>;
  updateProfile: (updates: {
    full_name?: string;
    avatar_id?: string;
    avatar_url?: string | null;
    theme_preference?: ThemeMode;
  }) => Promise<{ error: string | null }>;
  fetchTaskHistory: (taskId: string) => Promise<TaskHistoryItem[]>;
}

const AppContext = createContext<AppContextValue>({} as AppContextValue);

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setThemeMode } = useTheme();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [historyByTask, setHistoryByTask] = useState<Record<string, TaskHistoryItem[]>>({});

  const user = session?.user ?? null;

  const ensureUserDefaults = useCallback(async (u: User) => {
    const { data: existingProfile } = await supabase
      .from('tf_profiles')
      .select('*')
      .eq('id', u.id)
      .maybeSingle();

    if (!existingProfile) {
      const defaultName =
        (u.user_metadata?.full_name as string | undefined) ||
        u.email?.split('@')[0] ||
        'Alex';
      await supabase.from('tf_profiles').upsert({
        id: u.id,
        full_name: defaultName,
        email: u.email ?? '',
        avatar_id: 'avatar-1',
        theme_preference: 'light',
      });
    }

    const { data: existingCats } = await supabase
      .from('tf_categories')
      .select('id')
      .eq('user_id', u.id)
      .limit(1);

    if (existingCats && existingCats.length === 0) {
      await supabase.from('tf_categories').insert([
        { user_id: u.id, name: 'Work', color: '#FFD966', icon: 'briefcase' },
        { user_id: u.id, name: 'Design', color: '#F6B8DD', icon: 'palette' },
        { user_id: u.id, name: 'Personal', color: '#A7E3D6', icon: 'heart' },
        { user_id: u.id, name: 'Study', color: '#B9B2F0', icon: 'book' },
      ]);
    }
  }, []);

  const refreshData = useCallback(async () => {
    if (!session?.user) {
      setProfile(null);
      setCategories([]);
      setTasks([]);
      setHistoryByTask({});
      return;
    }

    setDataLoading(true);
    setDataError(null);
    try {
      await ensureUserDefaults(session.user);

      const [profileRes, catsRes, tasksRes, historyRes] = await Promise.all([
        supabase.from('tf_profiles').select('*').eq('id', session.user.id).maybeSingle(),
        supabase
          .from('tf_categories')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: true }),
        supabase
          .from('tf_tasks')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('tf_task_history')
          .select('*')
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(200),
      ]);

      const firstError =
        profileRes.error || catsRes.error || tasksRes.error || historyRes.error;
      if (firstError) {
        setDataError(firstError.message);
      } else {
        if (profileRes.data) {
          const p = profileRes.data as UserProfile;
          setProfile(p);
          if (
            p.theme_preference === 'light' ||
            p.theme_preference === 'dark' ||
            p.theme_preference === 'system'
          ) {
            setThemeMode(p.theme_preference);
          }
        }
        setCategories((catsRes.data as Category[]) ?? []);
        setTasks((tasksRes.data as Task[]) ?? []);

        const grouped: Record<string, TaskHistoryItem[]> = {};
        for (const item of (historyRes.data as TaskHistoryItem[]) ?? []) {
          if (!grouped[item.task_id]) grouped[item.task_id] = [];
          grouped[item.task_id].push(item);
        }
        setHistoryByTask(grouped);
      }
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setDataLoading(false);
    }
  }, [ensureUserDefaults, session?.user, setThemeMode]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session?.user) {
      refreshData();
    } else {
      setProfile(null);
      setCategories([]);
      setTasks([]);
      setHistoryByTask({});
    }
  }, [session?.user?.id]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUp = async (fullName: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: error.message };
    return { error: null, needsConfirmation: !data.session };
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error: error ? error.message : null };
  };

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error ? error.message : null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const recordHistory = async (
    taskId: string,
    action: string,
    fromStatus: TaskStatus | null,
    toStatus: TaskStatus | null
  ) => {
    if (!session?.user) return;
    const { data } = await supabase
      .from('tf_task_history')
      .insert({
        task_id: taskId,
        user_id: session.user.id,
        action,
        from_status: fromStatus,
        to_status: toStatus,
      })
      .select('*')
      .single();

    if (data) {
      const item = data as TaskHistoryItem;
      setHistoryByTask((prev) => ({
        ...prev,
        [taskId]: [item, ...(prev[taskId] ?? [])],
      }));
    }
  };

  const createTask = async (input: CreateTaskInput) => {
    if (!session?.user) return { task: null, error: 'Not authenticated' };
    const { data, error } = await supabase
      .from('tf_tasks')
      .insert({
        user_id: session.user.id,
        title: input.title.trim(),
        description: input.description.trim(),
        category_id: input.category_id,
        priority: input.priority,
        status: input.status,
        deadline: input.deadline,
      })
      .select('*')
      .single();

    if (error || !data) {
      return { task: null, error: error?.message ?? 'Failed to create task' };
    }

    const created = data as Task;
    setTasks((prev) => [created, ...prev]);
    await recordHistory(created.id, 'Task created', null, created.status);
    return { task: created, error: null };
  };

  const updateTask = async (taskId: string, input: UpdateTaskInput) => {
    if (!session?.user) return { task: null, error: 'Not authenticated' };
    const existing = tasks.find((t) => t.id === taskId);

    const { data, error } = await supabase
      .from('tf_tasks')
      .update({
        ...input,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId)
      .eq('user_id', session.user.id)
      .select('*')
      .single();

    if (error || !data) {
      return { task: null, error: error?.message ?? 'Failed to update task' };
    }

    const updated = data as Task;
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));

    if (existing && input.status && existing.status !== input.status) {
      await recordHistory(
        taskId,
        `Status changed to ${STATUS_LABELS[input.status]}`,
        existing.status,
        input.status
      );
    } else {
      await recordHistory(taskId, 'Task details updated', existing?.status ?? null, updated.status);
    }

    return { task: updated, error: null };
  };

  const changeTaskStatus = async (taskId: string, newStatus: TaskStatus) => {
    const existing = tasks.find((t) => t.id === taskId);
    if (!existing) return { error: 'Task not found' };
    if (existing.status === newStatus) return { error: null };

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: newStatus, updated_at: new Date().toISOString() } : t
      )
    );

    const { error } = await supabase
      .from('tf_tasks')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', taskId);

    if (error) {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? existing : t)));
      return { error: error.message };
    }

    await recordHistory(
      taskId,
      newStatus === 'done'
        ? 'Completed task'
        : `Moved to ${STATUS_LABELS[newStatus]}`,
      existing.status,
      newStatus
    );
    return { error: null };
  };

  const deleteTask = async (taskId: string) => {
    if (!session?.user) return { error: 'Not authenticated' };
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    const { error } = await supabase
      .from('tf_tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', session.user.id);

    if (error) {
      setTasks(prevTasks);
      return { error: error.message };
    }
    return { error: null };
  };

  const createCategory = async (name: string, color: string, icon: CategoryIconName) => {
    if (!session?.user) return { error: 'Not authenticated' };
    const { data, error } = await supabase
      .from('tf_categories')
      .insert({ user_id: session.user.id, name: name.trim(), color, icon })
      .select('*')
      .single();

    if (error || !data) return { error: error?.message ?? 'Failed to create category' };
    setCategories((prev) => [...prev, data as Category]);
    return { error: null };
  };

  const updateCategory = async (
    id: string,
    name: string,
    color: string,
    icon: CategoryIconName
  ) => {
    if (!session?.user) return { error: 'Not authenticated' };
    const { data, error } = await supabase
      .from('tf_categories')
      .update({ name: name.trim(), color, icon })
      .eq('id', id)
      .eq('user_id', session.user.id)
      .select('*')
      .single();

    if (error || !data) return { error: error?.message ?? 'Failed to update category' };
    setCategories((prev) => prev.map((c) => (c.id === id ? (data as Category) : c)));
    return { error: null };
  };

  const deleteCategory = async (id: string) => {
    if (!session?.user) return { error: 'Not authenticated' };
    const { error } = await supabase
      .from('tf_categories')
      .delete()
      .eq('id', id)
      .eq('user_id', session.user.id);
    if (error) return { error: error.message };
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) =>
      prev.map((t) => (t.category_id === id ? { ...t, category_id: null } : t))
    );
    return { error: null };
  };

  const updateProfile = async (updates: {
    full_name?: string;
    avatar_id?: string;
    avatar_url?: string | null;
    theme_preference?: ThemeMode;
  }) => {
    if (!session?.user) return { error: 'Not authenticated' };
    const { data, error } = await supabase
      .from('tf_profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', session.user.id)
      .select('*')
      .single();

    if (error || !data) return { error: error?.message ?? 'Failed to update profile' };
    setProfile(data as UserProfile);
    if (updates.theme_preference) {
      setThemeMode(updates.theme_preference);
    }
    return { error: null };
  };

  const fetchTaskHistory = async (taskId: string) => {
    const { data } = await supabase
      .from('tf_task_history')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: false });
    const items = (data as TaskHistoryItem[]) ?? [];
    setHistoryByTask((prev) => ({ ...prev, [taskId]: items }));
    return items;
  };

  return (
    <AppContext.Provider
      value={{
        session,
        user,
        authLoading,
        dataLoading,
        dataError,
        profile,
        categories,
        tasks,
        historyByTask,
        signIn,
        signUp,
        resetPassword,
        updatePassword,
        signOut,
        refreshData,
        createTask,
        updateTask,
        changeTaskStatus,
        deleteTask,
        createCategory,
        updateCategory,
        deleteCategory,
        updateProfile,
        fetchTaskHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
