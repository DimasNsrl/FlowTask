export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type ThemeMode = 'light' | 'dark' | 'system';

export type CategoryIconName =
  | 'briefcase'
  | 'palette'
  | 'heart'
  | 'book'
  | 'code'
  | 'shopping'
  | 'dumbbell'
  | 'star';

export interface Category {
  id: string;
  user_id: string;
  name: string;
  color: string;
  icon: CategoryIconName;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  category_id: string | null;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskHistoryItem {
  id: string;
  task_id: string;
  user_id: string;
  action: string;
  from_status: TaskStatus | null;
  to_status: TaskStatus | null;
  created_at: string;
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_id: string;
  avatar_url: string | null;
  theme_preference: ThemeMode;
}

export type RootStackParamList = {
  Welcome: undefined;
  Auth: { initialMode?: 'login' | 'register' | 'forgot' } | undefined;
  MainTabs: undefined;
  TaskDetail: { taskId: string };
  TaskForm: { taskId?: string; defaultDate?: string } | undefined;
  Categories: undefined;
  Settings: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Tasks: undefined;
  CreatePlaceholder: undefined;
  Calendar: undefined;
  Profile: undefined;
};
