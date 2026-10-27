-- ============================================================================
-- SKolar — initial database schema
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run (uses IF NOT EXISTS / DROP ... IF EXISTS / ON CONFLICT).
-- ============================================================================

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- profiles: one row per auth user (applicant or the SK Chairman / Super Admin)
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'applicant' check (role in ('applicant', 'super_admin')),
  full_name text,
  birthdate date,
  sex text,
  address text,
  contact_no text,
  photo_path text,
  guardian_name text,
  guardian_contact text,
  created_at timestamptz not null default now()
);

-- application_periods: one per semester (new applications or renewals)
create table if not exists application_periods (
  id uuid primary key default gen_random_uuid(),
  school_year text not null,
  semester text not null,
  type text not null check (type in ('new', 'renewal')),
  open_date date not null,
  close_date date not null,
  slots integer not null check (slots > 0),
  stipend_amount numeric(10, 2) not null check (stipend_amount >= 0),
  budget numeric(12, 2) not null check (budget >= 0),
  require_gwa boolean not null default false,
  min_gwa numeric(5, 2),
  created_at timestamptz not null default now(),
  constraint close_after_open check (close_date >= open_date),
  constraint min_gwa_required_when_on check (require_gwa = false or min_gwa is not null)
);

-- applications: one per applicant per period
create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  period_id uuid not null references application_periods (id) on delete cascade,
  school text,
  course text,
  year_level text,
  gwa numeric(5, 2),
  ewallet_type text check (ewallet_type in ('gcash', 'maya')),
  ewallet_name text,
  ewallet_number text,
  status text not null default 'draft' check (
    status in ('draft', 'pending_review', 'needs_reupload', 'for_interview', 'approved', 'rejected')
  ),
  submitted_at timestamptz,
  interview_at timestamptz,
  remarks text,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  constraint unique_application_per_period unique (user_id, period_id)
);

create index if not exists idx_applications_period on applications (period_id);
create index if not exists idx_applications_status on applications (status);

-- documents: uploaded files per application
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications (id) on delete cascade,
  doc_type text not null check (
    doc_type in (
      'valid_id', 'voter_cert', 'coe_cor', 'indigency', 'ewallet_qr', 'photo',
      'report_card', 'birth_cert', 'guardian_consent', 'guardian_id'
    )
  ),
  file_path text not null,
  status text not null default 'uploaded' check (status in ('uploaded', 'verified', 'needs_reupload')),
  admin_note text,
  uploaded_at timestamptz not null default now()
);

create index if not exists idx_documents_application on documents (application_id);

-- disbursements: stipend payouts per application
create table if not exists disbursements (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references applications (id) on delete cascade,
  amount numeric(10, 2) not null check (amount >= 0),
  xendit_reference text,
  status text not null default 'pending' check (status in ('pending', 'success', 'failed')),
  failure_reason text,
  released_at timestamptz,
  released_by uuid references profiles (id),
  created_at timestamptz not null default now()
);

create index if not exists idx_disbursements_application on disbursements (application_id);

-- announcements: posts from the SK Chairman
create table if not exists announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published boolean not null default false,
  published_at timestamptz,
  created_by uuid references profiles (id),
  created_at timestamptz not null default now()
);

-- notifications: in-app updates (mirrored by email via Brevo)
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on notifications (user_id);

-- audit_logs: tamper-proof record of every admin action
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles (id),
  action text not null,
  target_table text,
  target_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_actor on audit_logs (actor_id);

-- ============================================================================
-- 2. AUTO-CREATE A PROFILE ROW WHEN SOMEONE REGISTERS
-- ============================================================================

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================================
-- 3. ROLE-CHECK HELPER (security definer avoids recursive RLS on profiles)
-- ============================================================================

create or replace function is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$;

-- ============================================================================
-- 4. ENABLE ROW LEVEL SECURITY
-- ============================================================================

alter table profiles enable row level security;
alter table application_periods enable row level security;
alter table applications enable row level security;
alter table documents enable row level security;
alter table disbursements enable row level security;
alter table announcements enable row level security;
alter table notifications enable row level security;
alter table audit_logs enable row level security;

-- ============================================================================
-- 5. POLICIES
-- ============================================================================

-- ---------- profiles ----------
drop policy if exists "profiles_select_own_or_admin" on profiles;
create policy "profiles_select_own_or_admin"
  on profiles for select
  to authenticated
  using (id = auth.uid() or is_super_admin());

drop policy if exists "profiles_update_own_or_admin" on profiles;
create policy "profiles_update_own_or_admin"
  on profiles for update
  to authenticated
  using (id = auth.uid() or is_super_admin())
  with check (id = auth.uid() or is_super_admin());

-- Applicants (and even the Super Admin, through the app) can edit their own
-- details, but the `role` column can only ever be changed manually via SQL —
-- see the bottom of this file. This stops a user from promoting themselves.
revoke update on profiles from authenticated;
grant update (
  full_name, birthdate, sex, address, contact_no, photo_path, guardian_name, guardian_contact
) on profiles to authenticated;

-- ---------- application_periods ----------
drop policy if exists "periods_public_read" on application_periods;
create policy "periods_public_read"
  on application_periods for select
  to anon, authenticated
  using (true);

drop policy if exists "periods_admin_insert" on application_periods;
create policy "periods_admin_insert"
  on application_periods for insert
  to authenticated
  with check (is_super_admin());

drop policy if exists "periods_admin_update" on application_periods;
create policy "periods_admin_update"
  on application_periods for update
  to authenticated
  using (is_super_admin())
  with check (is_super_admin());

drop policy if exists "periods_admin_delete" on application_periods;
create policy "periods_admin_delete"
  on application_periods for delete
  to authenticated
  using (is_super_admin());

-- ---------- applications ----------
drop policy if exists "applications_select_own_or_admin" on applications;
create policy "applications_select_own_or_admin"
  on applications for select
  to authenticated
  using (user_id = auth.uid() or is_super_admin());

drop policy if exists "applications_insert_own" on applications;
create policy "applications_insert_own"
  on applications for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "applications_update_own_or_admin" on applications;
create policy "applications_update_own_or_admin"
  on applications for update
  to authenticated
  using (user_id = auth.uid() or is_super_admin())
  with check (user_id = auth.uid() or is_super_admin());

-- Applicants and the Super Admin share the same Postgres role ("authenticated"),
-- so column-level GRANT/REVOKE can't tell them apart. This trigger does instead:
-- it silently reverts status/remarks/interview_at/decided_at/period_id back to
-- their old values whenever the person making the change is not the Super Admin,
-- so an applicant can never self-approve, set their own interview date, or move
-- their application into a different (e.g. still-open) period.
create or replace function protect_application_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_super_admin() then
    new.status := old.status;
    new.remarks := old.remarks;
    new.interview_at := old.interview_at;
    new.decided_at := old.decided_at;
    new.period_id := old.period_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_application_admin_fields on applications;
create trigger trg_protect_application_admin_fields
  before update on applications
  for each row execute function protect_application_admin_fields();

-- ---------- documents ----------
drop policy if exists "documents_select_own_or_admin" on documents;
create policy "documents_select_own_or_admin"
  on documents for select
  to authenticated
  using (
    exists (
      select 1 from applications a
      where a.id = documents.application_id
        and (a.user_id = auth.uid() or is_super_admin())
    )
  );

drop policy if exists "documents_insert_own" on documents;
create policy "documents_insert_own"
  on documents for insert
  to authenticated
  with check (
    exists (
      select 1 from applications a
      where a.id = documents.application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "documents_update_own_or_admin" on documents;
create policy "documents_update_own_or_admin"
  on documents for update
  to authenticated
  using (
    exists (
      select 1 from applications a
      where a.id = documents.application_id
        and (a.user_id = auth.uid() or is_super_admin())
    )
  )
  with check (
    exists (
      select 1 from applications a
      where a.id = documents.application_id
        and (a.user_id = auth.uid() or is_super_admin())
    )
  );

-- Same idea as applications: an applicant re-uploading a file can't mark their
-- own document "verified" or edit the admin's note. Any re-upload automatically
-- resets the document to "uploaded" so it goes back into the review queue.
create or replace function protect_document_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_super_admin() then
    new.status := 'uploaded';
    new.admin_note := old.admin_note;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_document_admin_fields on documents;
create trigger trg_protect_document_admin_fields
  before update on documents
  for each row execute function protect_document_admin_fields();

-- ---------- disbursements ----------
drop policy if exists "disbursements_select_own_or_admin" on disbursements;
create policy "disbursements_select_own_or_admin"
  on disbursements for select
  to authenticated
  using (
    exists (
      select 1 from applications a
      where a.id = disbursements.application_id
        and (a.user_id = auth.uid() or is_super_admin())
    )
  );

drop policy if exists "disbursements_admin_insert" on disbursements;
create policy "disbursements_admin_insert"
  on disbursements for insert
  to authenticated
  with check (is_super_admin());

-- No UPDATE policy for "authenticated" on purpose: once a payout is created,
-- only the Xendit webhook route (using the service-role client, which bypasses
-- RLS) is allowed to flip it to success/failed.

-- ---------- announcements ----------
drop policy if exists "announcements_public_read_published" on announcements;
create policy "announcements_public_read_published"
  on announcements for select
  to anon, authenticated
  using (published = true);

drop policy if exists "announcements_admin_read_all" on announcements;
create policy "announcements_admin_read_all"
  on announcements for select
  to authenticated
  using (is_super_admin());

drop policy if exists "announcements_admin_insert" on announcements;
create policy "announcements_admin_insert"
  on announcements for insert
  to authenticated
  with check (is_super_admin());

drop policy if exists "announcements_admin_update" on announcements;
create policy "announcements_admin_update"
  on announcements for update
  to authenticated
  using (is_super_admin())
  with check (is_super_admin());

drop policy if exists "announcements_admin_delete" on announcements;
create policy "announcements_admin_delete"
  on announcements for delete
  to authenticated
  using (is_super_admin());

-- ---------- notifications ----------
drop policy if exists "notifications_select_own_or_admin" on notifications;
create policy "notifications_select_own_or_admin"
  on notifications for select
  to authenticated
  using (user_id = auth.uid() or is_super_admin());

drop policy if exists "notifications_update_own" on notifications;
create policy "notifications_update_own"
  on notifications for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- No INSERT policy for "authenticated": notifications are written by server
-- actions using the service-role client whenever a status/payment event fires.

-- ---------- audit_logs ----------
drop policy if exists "audit_logs_admin_read" on audit_logs;
create policy "audit_logs_admin_read"
  on audit_logs for select
  to authenticated
  using (is_super_admin());

-- No INSERT/UPDATE/DELETE policy for "authenticated" at all: entries are
-- written only by the service-role client on the server, and the log can
-- never be edited or deleted by anyone, including the Super Admin.

-- ============================================================================
-- 6. STORAGE BUCKETS
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('public-assets', 'public-assets', true)
on conflict (id) do nothing;

-- documents: private, folder-per-user — {user_id}/{application_id}/{doc_type}.pdf
drop policy if exists "documents_bucket_select" on storage.objects;
create policy "documents_bucket_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or is_super_admin())
  );

drop policy if exists "documents_bucket_insert" on storage.objects;
create policy "documents_bucket_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "documents_bucket_update" on storage.objects;
create policy "documents_bucket_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or is_super_admin())
  );

drop policy if exists "documents_bucket_delete" on storage.objects;
create policy "documents_bucket_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'documents' and is_super_admin());

-- public-assets: public read, Super Admin-only write (SK logo, landing page
-- images, the blank guardian consent form)
drop policy if exists "public_assets_select" on storage.objects;
create policy "public_assets_select"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'public-assets');

drop policy if exists "public_assets_insert" on storage.objects;
create policy "public_assets_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'public-assets' and is_super_admin());

drop policy if exists "public_assets_update" on storage.objects;
create policy "public_assets_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'public-assets' and is_super_admin());

drop policy if exists "public_assets_delete" on storage.objects;
create policy "public_assets_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'public-assets' and is_super_admin());

-- ============================================================================
-- 7. PROMOTE YOURSELF TO SUPER ADMIN (SK CHAIRMAN) — DO THIS MANUALLY, ONCE
-- ============================================================================
-- 1. Register a normal account through the app (or Supabase Auth > Add user).
-- 2. Come back here, uncomment the UPDATE below, swap in that account's email,
--    and run just this statement.
--
-- update profiles set role = 'super_admin'
-- where id = (select id from auth.users where email = 'your-email@example.com');
