-- Clinic Appointment Booking, Supabase schema.
-- Run this once in the SQL editor of your own Supabase project.
-- It creates the bookings table the app reads and writes through
-- src/supabase.ts, and turns on row level security so a signed in patient
-- can only ever see and change their own bookings.
-- The live portfolio demo does not use this table. It runs in demo mode with
-- sample data in the browser until real keys are supplied through the
-- environment variables described in .env.example.

create table if not exists public.bookings (
  id bigint primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  doctor_id integer not null,
  doctor_name text not null,
  speciality text not null,
  chamber text not null,
  date_label text not null,
  date_value date not null,
  slot text not null,
  patient_name text not null,
  phone text not null,
  age text not null,
  visit_type text not null,
  reason text not null,
  fee integer not null check (fee >= 0),
  reference text not null unique,
  status text not null default 'Confirmed' check (status in ('Confirmed', 'Cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One confirmed booking per doctor, day and slot. Cancelled rows stay for
-- reference and do not block the slot, matching the rule in the app.
create unique index if not exists bookings_one_confirmed_per_slot
  on public.bookings (doctor_id, date_value, slot)
  where status = 'Confirmed';

create index if not exists bookings_owner_date_idx
  on public.bookings (owner_id, date_value);

alter table public.bookings enable row level security;

-- Row level security notes:
-- 1. Every policy compares owner_id with auth.uid(), the signed in user.
-- 2. There is no public read policy, so the anon key alone can read nothing.
-- 3. Clinic staff access would be a separate role with its own policies,
--    added deliberately, never by loosening these patient policies.
drop policy if exists "Patients read their own bookings" on public.bookings;
create policy "Patients read their own bookings"
  on public.bookings for select
  using (auth.uid() = owner_id);

drop policy if exists "Patients create their own bookings" on public.bookings;
create policy "Patients create their own bookings"
  on public.bookings for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Patients update their own bookings" on public.bookings;
create policy "Patients update their own bookings"
  on public.bookings for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Patients delete their own bookings" on public.bookings;
create policy "Patients delete their own bookings"
  on public.bookings for delete
  using (auth.uid() = owner_id);
