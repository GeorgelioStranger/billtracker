-- BillTracker schema
-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Designed for a single account: every row is scoped to auth.uid() via RLS,
-- so even if the anon key leaks, data is unreadable without a valid session
-- for the one account you create in Authentication > Users.

create type transaction_type as enum ('income', 'expense');

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  type transaction_type not null,
  color text not null default '#64748B',
  icon text not null default 'ellipsis-horizontal',
  created_at timestamptz not null default now(),
  unique (user_id, name, type)
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type transaction_type not null,
  amount numeric(12, 2) not null check (amount > 0),
  category_id uuid references categories (id) on delete set null,
  description text,
  occurred_on date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_date_idx
  on transactions (user_id, occurred_on desc, created_at desc);

create index if not exists categories_user_type_idx
  on categories (user_id, type);

alter table categories enable row level security;
alter table transactions enable row level security;

create policy "categories: owner full access"
  on categories for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "transactions: owner full access"
  on transactions for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
