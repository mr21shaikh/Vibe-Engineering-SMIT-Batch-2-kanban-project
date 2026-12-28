create table if not exists public.boards (
  user_id uuid primary key references auth.users (id) on delete cascade,
  columns jsonb not null,
  updated_at timestamptz not null default now(),
  constraint boards_columns_is_array check (jsonb_typeof(columns) = 'array')
);

alter table public.boards enable row level security;

create policy "Users can read their own board"
  on public.boards
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own board"
  on public.boards
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own board"
  on public.boards
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update on public.boards to authenticated;
revoke all on public.boards from anon;
