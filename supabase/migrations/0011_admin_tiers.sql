-- ============================================================================
-- SKolar — add the SK Kagawad admin tier (Chairman stays "super_admin")
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run (uses IF NOT EXISTS / DROP ... IF EXISTS).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Allow a new role value. The DB string stays "kagawad" - the UI shows
--    "SK Chairman" / "SK Kagawad" / "Scholar", fully decoupled from this.
-- ----------------------------------------------------------------------------
alter table profiles drop constraint if exists profiles_role_check;
alter table profiles add constraint profiles_role_check
  check (role in ('applicant', 'super_admin', 'kagawad'));

-- ----------------------------------------------------------------------------
-- 2. Forced-password-change flag for freshly-invited Kagawad accounts.
--    Deliberately NOT added to the `grant update (...) to authenticated`
--    column list a few lines down - same lockdown pattern as `role` itself,
--    so only the service-role client can ever clear it.
-- ----------------------------------------------------------------------------
alter table profiles add column if not exists must_change_password boolean not null default false;

-- ----------------------------------------------------------------------------
-- 3. Admin-tier helper. Chairman is a strict superset of Kagawad everywhere
--    in this schema, so there's no separate is_kagawad() - only one function
--    is needed to express "Chairman or Kagawad" in a policy.
-- ----------------------------------------------------------------------------
create or replace function is_admin_tier()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('super_admin', 'kagawad')
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. Widen exactly the policies a Kagawad needs to review applications.
--    Everything else stays is_super_admin()-gated (see the closing comment).
-- ----------------------------------------------------------------------------

-- profiles: needed because the Applications list/detail pages embed
-- profiles(first_name, last_name) in the same query - without this, a
-- Kagawad would see every applicant's name render blank (RLS silently
-- nulls a blocked embed, it doesn't error).
drop policy if exists "profiles_select_own_or_admin" on profiles;
create policy "profiles_select_own_or_admin"
  on profiles for select
  to authenticated
  using (id = auth.uid() or is_admin_tier());

-- applications
drop policy if exists "applications_select_own_or_admin" on applications;
create policy "applications_select_own_or_admin"
  on applications for select
  to authenticated
  using (user_id = auth.uid() or is_admin_tier());

drop policy if exists "applications_update_own_or_admin" on applications;
create policy "applications_update_own_or_admin"
  on applications for update
  to authenticated
  using (user_id = auth.uid() or is_admin_tier())
  with check (user_id = auth.uid() or is_admin_tier());

-- Same trigger as before, just widened from "is not super admin" to "is not
-- admin tier" so a Kagawad's legitimate status/remarks/interview edits
-- aren't silently reverted the same way an applicant's would be.
create or replace function protect_application_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin_tier() then
    new.status := old.status;
    new.remarks := old.remarks;
    new.interview_at := old.interview_at;
    new.decided_at := old.decided_at;
    new.period_id := old.period_id;
  end if;
  return new;
end;
$$;

-- documents
drop policy if exists "documents_select_own_or_admin" on documents;
create policy "documents_select_own_or_admin"
  on documents for select
  to authenticated
  using (
    exists (
      select 1 from applications a
      where a.id = documents.application_id
        and (a.user_id = auth.uid() or is_admin_tier())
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
        and (a.user_id = auth.uid() or is_admin_tier())
    )
  )
  with check (
    exists (
      select 1 from applications a
      where a.id = documents.application_id
        and (a.user_id = auth.uid() or is_admin_tier())
    )
  );

create or replace function protect_document_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_admin_tier() then
    new.status := 'uploaded';
    new.admin_note := old.admin_note;
  end if;
  return new;
end;
$$;

-- storage: documents bucket SELECT only. A Kagawad reviewing an application
-- calls createSignedUrl() on each uploaded file using their own session -
-- without this, the documents list would show but every "view" link 403s,
-- which is the one thing "review applications" most concretely means.
-- INSERT/UPDATE/DELETE on this bucket stay untouched on purpose: a Kagawad
-- never writes or deletes an applicant's uploaded file.
drop policy if exists "documents_bucket_select" on storage.objects;
create policy "documents_bucket_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'documents'
    and ((storage.foldername(name))[1] = auth.uid()::text or is_admin_tier())
  );

-- ----------------------------------------------------------------------------
-- 5. Deliberately UNCHANGED (stays is_super_admin()-only = Chairman-only),
--    listed here so a future reader doesn't mistake these gaps for an
--    oversight. Matches the finalized Kagawad scope: Dashboard + Applications
--    + their own Profile, nothing else.
--      - application_periods: periods_admin_insert / _update / _delete
--      - disbursements: disbursements_admin_insert (no update policy exists
--        at all, by original design - only the service-role Xendit webhook
--        can flip a payout's status)
--      - announcements: announcements_admin_read_all / _insert / _update / _delete
--      - audit_logs: audit_logs_admin_read (a Kagawad must never be able to
--        read, let alone scrub, their own trail)
--      - storage.objects: documents_bucket_update / _delete, and every
--        public-assets_* policy
--      - profiles_update_own_or_admin: a Kagawad editing their OWN row is
--        already covered by that policy's `id = auth.uid()` branch; the
--        `is_super_admin()` branch is for Chairman editing *other* people's
--        rows, which a Kagawad never needs to do.
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- 6. PROMOTE AN ACCOUNT TO KAGAWAD MANUALLY — not normally needed, the
--    in-app "Manage Admins" invite flow does this automatically. Kept here
--    only as a manual escape hatch.
-- ----------------------------------------------------------------------------
-- update profiles set role = 'kagawad'
-- where id = (select id from auth.users where email = 'kagawad-email@example.com');
