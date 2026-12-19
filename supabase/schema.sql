-- TaskFlow Supabase Schema & Row Level Security
-- Run this in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

-- 1. Profiles (prefixed with tf_ to avoid colliding with existing tables)
create table if not exists public.tf_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Alex',
  email text not null default '',
  avatar_id text not null default 'avatar-1',
  avatar_url text,
  theme_preference text not null default 'system' check (theme_preference in ('light', 'dark', 'system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tf_profiles enable row level security;

drop policy if exists "Users can view own tf_profile" on public.tf_profiles;
create policy "Users can view own tf_profile"
  on public.tf_profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own tf_profile" on public.tf_profiles;
create policy "Users can update own tf_profile"
  on public.tf_profiles for update
  using (auth.uid() = id);

drop policy if exists "Users can insert own tf_profile" on public.tf_profiles;
create policy "Users can insert own tf_profile"
  on public.tf_profiles for insert
  with check (auth.uid() = id);

-- 2. Categories
create table if not exists public.tf_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#FFD966',
  icon text not null default 'briefcase',
  created_at timestamptz not null default now()
);

alter table public.tf_categories enable row level security;

drop policy if exists "Users can manage own tf_categories" on public.tf_categories;
create policy "Users can manage own tf_categories"
  on public.tf_categories for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Tasks
create table if not exists public.tf_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.tf_categories(id) on delete set null,
  title text not null,
  description text not null default '',
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  deadline timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tf_tasks enable row level security;

drop policy if exists "Users can manage own tf_tasks" on public.tf_tasks;
create policy "Users can manage own tf_tasks"
  on public.tf_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Task History
create table if not exists public.tf_task_history (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tf_tasks(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  from_status text,
  to_status text,
  created_at timestamptz not null default now()
);

alter table public.tf_task_history enable row level security;

drop policy if exists "Users can manage own tf_task_history" on public.tf_task_history;
create policy "Users can manage own tf_task_history"
  on public.tf_task_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Auto-create profile + default categories on signup (error-safe)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  begin
    insert into public.tf_profiles (id, full_name, email, avatar_id)
    values (
      new.id,
      coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1), 'Alex'),
      coalesce(new.email, ''),
      'avatar-1'
    )
    on conflict (id) do nothing;

    insert into public.tf_categories (user_id, name, color, icon)
    values
      (new.id, 'Work', '#FFD966', 'briefcase'),
      (new.id, 'Design', '#F6B8DD', 'palette'),
      (new.id, 'Personal', '#A7E3D6', 'heart'),
      (new.id, 'Study', '#B9B2F0', 'book');
  exception when others then
    raise log 'TaskFlow handle_new_user warning: %', sqlerrm;
  end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
