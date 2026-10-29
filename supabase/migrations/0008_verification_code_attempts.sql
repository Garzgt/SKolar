-- ============================================================================
-- SKolar — rate-limit verification code guesses
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run.
-- ============================================================================

-- verifyCode() used to look a row up BY the guessed code, so a wrong guess
-- just looked like "no matching code" - nothing tracked how many wrong
-- guesses had been made against the real pending code, making the 6-digit
-- code brute-forceable inside its 15-minute window. This column lets the
-- service lock a code out after a handful of wrong tries instead.
alter table email_verification_codes
  add column if not exists attempts integer not null default 0;
