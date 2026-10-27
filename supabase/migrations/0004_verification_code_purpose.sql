-- ============================================================================
-- SKolar — add a "purpose" column to email_verification_codes so the same
-- table can serve both signup confirmation and password reset codes
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- ============================================================================

alter table email_verification_codes
  add column if not exists purpose text not null default 'signup';

alter table email_verification_codes
  drop constraint if exists email_verification_codes_purpose_check;

alter table email_verification_codes
  add constraint email_verification_codes_purpose_check
  check (purpose in ('signup', 'reset'));

create index if not exists idx_email_verification_codes_email_purpose
  on email_verification_codes (email, purpose);
