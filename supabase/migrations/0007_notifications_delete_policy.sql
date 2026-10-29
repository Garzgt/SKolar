-- ============================================================================
-- SKolar — let a scholar delete their own notifications
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run.
-- ============================================================================

-- notifications previously had select/update policies for the owning user
-- but no delete policy, so RLS silently blocked every delete attempt. This
-- lets a user remove their own notification rows (single or bulk via
-- "id in (...)") - admins are not covered since they have no reason to
-- delete another user's notifications through the app.
drop policy if exists "notifications_delete_own" on notifications;
create policy "notifications_delete_own"
  on notifications for delete
  to authenticated
  using (user_id = auth.uid());
