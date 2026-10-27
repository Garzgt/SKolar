-- ============================================================================
-- SKolar — restrict the initial status an applicant can insert for their own
-- application. Without this, the existing "user_id = auth.uid()" insert
-- policy would let someone insert a new row with status='approved' directly.
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- ============================================================================

drop policy if exists "applications_insert_own" on applications;
create policy "applications_insert_own"
  on applications for insert
  to authenticated
  with check (user_id = auth.uid() and status in ('draft', 'pending_review'));
