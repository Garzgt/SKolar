-- ============================================================================
-- SKolar — enable Realtime on the notifications table
-- Paste this entire file into Supabase: Project > SQL Editor > New query > Run
-- Safe to re-run.
-- ============================================================================

-- By default, Supabase only streams live changes for tables explicitly added
-- to the "supabase_realtime" publication. Without this, the scholar's
-- Notifications page and sidebar badge only update on the next page load
-- instead of instantly when an admin takes an action.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table notifications;
  end if;
end $$;
