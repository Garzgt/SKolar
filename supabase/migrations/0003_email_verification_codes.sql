-- ============================================================================
-- SKolar — app-controlled 6-digit email verification codes
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- ============================================================================

create table if not exists email_verification_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  code text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_email_verification_codes_email on email_verification_codes (email);

alter table email_verification_codes enable row level security;

-- No policies for anon/authenticated on purpose: only the service-role
-- client (which bypasses RLS) ever reads or writes this table, same
-- pattern as audit_logs.
