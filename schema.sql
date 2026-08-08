-- ============================================================
-- Eon8 ERP — Database Schema SQL Migration Script
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================

-- Enable UUID generation extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text not null,
    full_name text not null,
    avatar_url text,
    role text not null default 'employee' check (role in ('admin', 'employee')),
    department text,
    designation text,
    phone text,
    date_of_birth date,
    date_of_join date,
    is_active boolean not null default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. LEAVE BALANCES TABLE
create table public.leave_balances (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    leave_type text not null check (leave_type in ('casual', 'sick', 'earned')),
    total numeric not null default 0,
    used numeric not null default 0,
    year integer not null,
    unique(user_id, leave_type, year)
);

-- 3. LEAVE REQUESTS TABLE
create table public.leave_requests (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    leave_type text not null check (leave_type in ('casual', 'sick', 'earned')),
    start_date date not null,
    end_date date not null,
    days_count numeric not null,
    reason text not null,
    status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
    admin_remarks text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. WFH REQUESTS TABLE
create table public.wfh_requests (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    date date not null,
    reason text not null,
    status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
    admin_remarks text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. HOLIDAYS TABLE
create table public.holidays (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    date date not null unique,
    description text,
    is_active boolean not null default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. EVENTS TABLE
create table public.events (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    description text,
    event_type text not null check (event_type in ('meeting', 'training', 'celebration', 'team_outing', 'company_wide', 'other')),
    start_date timestamp with time zone not null,
    end_date timestamp with time zone not null,
    location text,
    is_all_day boolean not null default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. ANNOUNCEMENTS TABLE
create table public.announcements (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    content text not null,
    priority text not null check (priority in ('low', 'normal', 'high', 'urgent')),
    is_pinned boolean not null default false,
    user_id uuid references public.profiles(id) on delete cascade not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. WORK SCHEDULE TABLE (Company-wide settings)
create table public.work_schedule (
    id text primary key, -- '1' for Sunday, '2' for Monday...
    day_of_week integer not null unique check (day_of_week between 0 and 6),
    is_working boolean not null default true,
    start_time text,
    end_time text
);

-- 9. DATE OVERRIDES TABLE (Company-wide exceptions)
create table public.date_overrides (
    id uuid default gen_random_uuid() primary key,
    date date not null unique,
    is_working boolean not null,
    start_time text,
    end_time text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================================
-- INITIAL DATA SEEDING (Settings)
-- ============================================================

insert into public.work_schedule (id, day_of_week, is_working, start_time, end_time)
values
    ('1', 0, false, null, null),
    ('2', 1, true, '09:00', '18:00'),
    ('3', 2, true, '09:00', '18:00'),
    ('4', 3, true, '09:00', '18:00'),
    ('5', 4, true, '09:00', '18:00'),
    ('6', 5, true, '09:00', '18:00'),
    ('7', 6, false, null, null)
on conflict (day_of_week) do nothing;

-- ============================================================
-- SQL TRIGGERS & PROCEDURES
-- ============================================================

-- A. Auto-create profile & seed balances on signup
create or replace function public.handle_new_user()
returns trigger as $$
declare
    user_role text;
    current_yr integer;
begin
    user_role := coalesce(new.raw_user_meta_data->>'role', 'employee');
    current_yr := extract(year from now())::integer;

    insert into public.profiles (id, email, full_name, role, is_active)
    values (
        new.id,
        new.email,
        coalesce(new.raw_user_meta_data->>'full_name', 'Employee'),
        user_role,
        true
    );

    insert into public.leave_balances (user_id, leave_type, total, used, year)
    values 
        (new.id, 'casual', 12, 0, current_yr),
        (new.id, 'sick', 10, 0, current_yr),
        (new.id, 'earned', 15, 0, current_yr);

    return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();

-- B. Auto-update leave balance on leave request approval
create or replace function public.handle_leave_approval()
returns trigger as $$
begin
    if new.status = 'approved' and (old.status is null or old.status != 'approved') then
        update public.leave_balances
        set used = used + new.days_count
        where user_id = new.user_id 
          and leave_type = new.leave_type 
          and year = extract(year from new.start_date)::integer;
    end if;
    return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_leave_request_approved
    after update on public.leave_requests
    for each row execute procedure public.handle_leave_approval();

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.leave_balances enable row level security;
alter table public.leave_requests enable row level security;
alter table public.wfh_requests enable row level security;
alter table public.holidays enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.work_schedule enable row level security;
alter table public.date_overrides enable row level security;

-- Helper to check if current user is admin
create or replace function public.is_admin()
returns boolean as $$
begin
    return exists (
        select 1 from public.profiles
        where id = auth.uid() and role = 'admin'
    );
end;
$$ language plpgsql security definer;

-- 1. profiles policies
create policy "Allow read access to authenticated users" on public.profiles
    for select using (auth.role() = 'authenticated');

create policy "Allow update access to self or admin" on public.profiles
    for update using (auth.uid() = id or public.is_admin());

create policy "Allow write access to admin" on public.profiles
    for all using (public.is_admin());

-- 2. leave_balances policies
create policy "Allow read access to self or admin" on public.leave_balances
    for select using (auth.uid() = user_id or public.is_admin());

create policy "Allow write access to admin" on public.leave_balances
    for all using (public.is_admin());

-- 3. leave_requests policies
create policy "Allow read access to self or admin" on public.leave_requests
    for select using (auth.uid() = user_id or public.is_admin());

create policy "Allow request insertion to self" on public.leave_requests
    for insert with check (auth.uid() = user_id);

create policy "Allow update to self (pending requests only) or admin" on public.leave_requests
    for update using ((auth.uid() = user_id and status = 'pending') or public.is_admin());

create policy "Allow write access to admin" on public.leave_requests
    for all using (public.is_admin());

-- 4. wfh_requests policies
create policy "Allow read access to self or admin" on public.wfh_requests
    for select using (auth.uid() = user_id or public.is_admin());

create policy "Allow request insertion to self" on public.wfh_requests
    for insert with check (auth.uid() = user_id);

create policy "Allow update to self (pending requests only) or admin" on public.wfh_requests
    for update using ((auth.uid() = user_id and status = 'pending') or public.is_admin());

create policy "Allow write access to admin" on public.wfh_requests
    for all using (public.is_admin());

-- 5. holidays policies
create policy "Allow read access to authenticated users" on public.holidays
    for select using (auth.role() = 'authenticated');

create policy "Allow write access to admin" on public.holidays
    for all using (public.is_admin());

-- 6. events policies
create policy "Allow read access to authenticated users" on public.events
    for select using (auth.role() = 'authenticated');

create policy "Allow write access to admin" on public.events
    for all using (public.is_admin());

-- 7. announcements policies
create policy "Allow read access to authenticated users" on public.announcements
    for select using (auth.role() = 'authenticated');

create policy "Allow write access to admin" on public.announcements
    for all using (public.is_admin());

-- 8. work_schedule policies
create policy "Allow read access to authenticated users" on public.work_schedule
    for select using (auth.role() = 'authenticated');

create policy "Allow write access to admin" on public.work_schedule
    for all using (public.is_admin());

-- 9. date_overrides policies
create policy "Allow read access to authenticated users" on public.date_overrides
    for select using (auth.role() = 'authenticated');

create policy "Allow write access to admin" on public.date_overrides
    for all using (public.is_admin());
