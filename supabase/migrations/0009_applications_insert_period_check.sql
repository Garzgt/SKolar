-- ============================================================================
-- SKolar — enforce period eligibility at the database level, not just in
-- application code (submitApplication() in applicationService.js already
-- checks this, but nothing stopped a request sent straight to Supabase's
-- REST API, with a real user's own session, from inserting an application
-- against a closed period, a future period, a renewal period the user was
-- never approved for before, or - the other direction - a "New Applicants"
-- period after already being an approved scholar).
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run.
-- ============================================================================

drop policy if exists "applications_insert_own" on applications;
create policy "applications_insert_own"
  on applications for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and status in ('draft', 'pending_review')
    and exists (
      select 1 from application_periods ap
      where ap.id = period_id
        and current_date between ap.open_date and ap.close_date
        and (
          (
            ap.type = 'new'
            and not exists (
              select 1 from applications prior
              where prior.user_id = auth.uid() and prior.status = 'approved'
            )
          )
          or (
            ap.type = 'renewal'
            and exists (
              select 1 from applications prior
              where prior.user_id = auth.uid() and prior.status = 'approved'
            )
          )
        )
    )
  );
